/* Online counter, product sort/stats, reviews carousel, review submit */
(function () {
  let shopStats = {};
  let shopReviews = [];
  let productSort = 'popular';

  function tr(k) {
    return (window.UwuI18n && UwuI18n.t(k)) || k;
  }

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function nickLabel(r) {
    return r.nick && !r.anonymous ? r.nick : (tr('review_anon') || 'Anonymous');
  }

  function updateOnline(n, enabled) {
    const el = document.getElementById('onlineCount');
    if (!el) return;
    if (enabled === false || n == null) { el.style.display = 'none'; return; }
    el.style.display = '';
    el.textContent = '● ' + n + ' ' + (tr('online_lbl') || 'online');
  }

  async function refreshOnline() {
    try {
      const fp = window.UwuFp?.get?.() || '';
      const hdrs = fp ? { 'X-Uwu-Fp': fp } : {};
      const r = await fetch('/api/prices', { headers: hdrs, cache: 'no-store' });
      if (!r.ok) return;
      const j = await r.json();
      updateOnline(j.onlineCount, j.onlineEnabled);
      if (j.productStats) {
        shopStats = j.productStats;
        if (typeof window.renderProductsGrid === 'function') window.renderProductsGrid();
      }
      if (j.reviews) {
        shopReviews = j.reviews;
        renderReviewsMarquee();
      }
    } catch { /* */ }
  }

  function getProductMeta(pid) {
    const s = shopStats[pid] || {};
    return {
      sales: s.sales,
      reviews: s.reviews,
      showSales: s.showSales,
      showReviews: s.showReviews
    };
  }

  window.UwuShopStats = {
    get: getProductMeta,
    getSort: () => productSort,
    setStats: (stats, reviews) => {
      if (stats) shopStats = stats;
      if (reviews) shopReviews = reviews;
    },
    refreshUI: () => {
      ensureSortBar();
      ensureReviewsMarquee();
      renderReviewsMarquee();
      if (typeof window.renderProductsGrid === 'function') window.renderProductsGrid();
    }
  };

  function sortProducts(list) {
    const arr = list.slice();
    if (productSort === 'price_asc') arr.sort((a, b) => (a.price || 0) - (b.price || 0));
    else if (productSort === 'price_desc') arr.sort((a, b) => (b.price || 0) - (a.price || 0));
    else if (productSort === 'popular') {
      arr.sort((a, b) => {
        const sa = (getProductMeta(a.id).sales || 0) + (getProductMeta(a.id).reviews || 0) * 2;
        const sb = (getProductMeta(b.id).sales || 0) + (getProductMeta(b.id).reviews || 0) * 2;
        return sb - sa;
      });
    }
    return arr;
  }

  window.UwuSortProducts = sortProducts;

  function ensureSortBar() {
    const grid = document.getElementById('productsGrid');
    if (!grid || document.getElementById('shopSortBar')) return;
    const bar = document.createElement('div');
    bar.id = 'shopSortBar';
    bar.className = 'shop-sort';
    bar.innerHTML =
      '<label>' + esc(tr('sort_lbl') || 'Sort') + '</label>' +
      '<select id="shopSortSelect">' +
      '<option value="popular">' + esc(tr('sort_popular') || 'Popular') + '</option>' +
      '<option value="price_asc">' + esc(tr('sort_price_low') || 'Price ↑') + '</option>' +
      '<option value="price_desc">' + esc(tr('sort_price_high') || 'Price ↓') + '</option>' +
      '</select>';
    grid.parentNode.insertBefore(bar, grid);
    document.getElementById('shopSortSelect').addEventListener('change', e => {
      productSort = e.target.value;
      if (typeof window.renderProductsGrid === 'function') window.renderProductsGrid();
    });
  }

  function renderReviewsMarquee() {
    const wrap = document.getElementById('userReviewsMarquee');
    if (!wrap || !shopReviews.length) return;
    const cards = shopReviews.map(r => {
      const stars = '★'.repeat(r.stars || 5) + '☆'.repeat(5 - (r.stars || 5));
      const img = r.image && r.image.startsWith('data:')
        ? '<img src="' + r.image + '" alt="" class="ur-img">'
        : '';
      return '<article class="ur-card"><div class="ur-stars">' + stars + '</div>' +
        (img || '') +
        '<p class="ur-text">' + esc(r.text) + '</p>' +
        '<span class="ur-nick">' + esc(nickLabel(r)) + '</span>' +
        (r.productId ? '<span class="ur-pid">' + esc(r.productId) + '</span>' : '') +
        '</article>';
    }).join('');
    wrap.innerHTML = '<div class="ur-track">' + cards + cards + '</div>';
  }

  function ensureReviewsMarquee() {
    const sec = document.getElementById('reviewsSection');
    if (!sec || document.getElementById('userReviewsMarquee')) return;
    const h3 = document.createElement('h3');
    h3.style.cssText = 'font-size:14px;margin:20px 0 10px;color:var(--text)';
    h3.setAttribute('data-i18n', 'user_reviews_title');
    h3.textContent = tr('user_reviews_title') || 'Buyer reviews';
    sec.appendChild(h3);
    const box = document.createElement('div');
    box.id = 'userReviewsMarquee';
    box.className = 'user-reviews-marquee';
    sec.appendChild(box);
    renderReviewsMarquee();
  }

  async function submitUserReview(order) {
    const stars = parseInt(document.getElementById('reviewStars')?.value, 10) || 5;
    const text = (document.getElementById('reviewText')?.value || '').trim();
    const nick = (document.getElementById('reviewNick')?.value || '').trim();
    const prev = document.getElementById('reviewPhotoPreview');
    const image = (prev?.src && prev.style.display !== 'none') ? prev.src : '';
    if (text.length < 3) { alert(tr('review_text_req') || 'Write a review'); return; }
    const r = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: order.orderId, stars, text, nick, image })
    });
    const j = await r.json();
    if (!r.ok) { alert(j.error || 'Error'); return; }
    order.reviewSubmitted = true;
    if (typeof saveOrders === 'function') saveOrders();
    alert(tr('review_thanks') || 'Thank you!');
    if (typeof showStatusScreen === 'function') showStatusScreen();
    refreshOnline();
  }

  window.UwuReviewForm = {
    render(order) {
      const box = document.getElementById('reviewFormBlock');
      if (!box) return;
      if (!order || order.status !== 'confirmed' || order.reviewSubmitted) {
        box.style.display = 'none';
        box.innerHTML = '';
        return;
      }
      box.style.display = '';
      box.innerHTML =
        '<h3 style="font-size:12px;color:var(--purple);margin-bottom:10px">' + esc(tr('review_title') || 'Leave a review') + '</h3>' +
        '<label style="font-size:10px;color:var(--muted)">' + esc(tr('review_stars') || 'Stars') + '</label>' +
        '<select id="reviewStars" style="width:100%;margin:6px 0 10px;padding:8px;border-radius:8px;border:1px solid var(--border);background:var(--bg3);color:var(--text)">' +
        [5, 4, 3, 2, 1].map(n => '<option value="' + n + '">' + n + ' ★</option>').join('') +
        '</select>' +
        '<label style="font-size:10px;color:var(--muted)">' + esc(tr('review_nick') || 'Nickname (optional)') + '</label>' +
        '<input id="reviewNick" type="text" maxlength="48" placeholder="' + esc(tr('review_anon_hint') || 'Anonymous if empty') + '" style="width:100%;margin:6px 0 10px;padding:8px;border-radius:8px;border:1px solid var(--border);background:var(--bg3);color:var(--text)">' +
        '<label style="font-size:10px;color:var(--muted)">' + esc(tr('review_text') || 'Review') + '</label>' +
        '<textarea id="reviewText" rows="3" style="width:100%;margin:6px 0 10px;padding:8px;border-radius:8px;border:1px solid var(--border);background:var(--bg3);color:var(--text)"></textarea>' +
        '<input type="file" id="reviewPhotoFile" accept="image/*" style="margin-bottom:8px">' +
        '<img id="reviewPhotoPreview" style="max-width:100%;max-height:120px;display:none;border-radius:8px;margin-bottom:8px" alt="">' +
        '<button type="button" class="btn-secondary" id="btnSubmitReview" style="width:100%">' + esc(tr('review_send') || 'Send review') + '</button>';
      document.getElementById('reviewPhotoFile')?.addEventListener('change', e => {
        const f = e.target.files?.[0];
        const p = document.getElementById('reviewPhotoPreview');
        if (!f || !p) return;
        const rd = new FileReader();
        rd.onload = () => { p.src = rd.result; p.style.display = 'block'; };
        rd.readAsDataURL(f);
      });
      document.getElementById('btnSubmitReview')?.addEventListener('click', () => submitUserReview(order));
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    ensureSortBar();
    ensureReviewsMarquee();
    refreshOnline();
    setInterval(refreshOnline, 45000);
  });
})();
