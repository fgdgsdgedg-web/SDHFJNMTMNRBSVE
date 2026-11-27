/* UwU Virus Run — spaced spawns, real AV logos */
(function () {
  const canvas = document.getElementById('uwuGameCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const wrap = canvas.parentElement;
  const SCORE_CAP = 1000000;
  const GROUND_H = 32;
  const PLAYER_H = 26;
  const PLAYER_W = 24;
  const DUCK_H = 16;

  const AV_BRANDS = [
    { slug: 'windowsdefender', color: '0078D4', label: 'Defender' },
    { slug: 'kaspersky', color: '00A88F', label: 'Kaspersky' },
    { slug: 'norton', color: 'FFE200', label: 'Norton' },
    { slug: 'avast', color: 'FF7800', label: 'Avast' },
    { slug: 'bitdefender', color: 'ED1C24', label: 'Bitdefender' },
    { slug: 'eset', color: '00AEEF', label: 'ESET' },
    { slug: 'malwarebytes', color: '0D47A1', label: 'Malwarebytes' },
    { slug: 'mcafee', color: 'C01818', label: 'McAfee' }
  ];

  let avSprites = [];
  let W = 640, H = 180, dpr = 1;
  let running = false, started = false, dead = false;
  let score = 0, frame = 0;
  let vy = 0, py = 0, ground = 0, ducking = false;
  const obstacles = [];
  const birds = [];
  let best = parseInt(localStorage.getItem('uwu_game_best') || '0', 10);
  let groundOff = 0;
  let gapMeters = 0;
  let birdGapMeters = 0;

  function loadSprites() {
    avSprites = AV_BRANDS.map(b => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = 'https://cdn.simpleicons.org/' + b.slug + '/' + b.color;
      return { ...b, img, ready: false };
    });
    avSprites.forEach(s => {
      s.img.onload = () => { s.ready = true; };
      s.img.onerror = () => { s.ready = false; };
    });
  }

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.min(720, wrap.clientWidth || 640);
    H = Math.round(W * 0.36);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ground = H - GROUND_H;
    if (!started) py = ground - PLAYER_H;
  }

  function speedNow() {
    return 3.2 + Math.min(score / 280, 5);
  }

  function minGapPx() {
    return 300 + Math.min(score * 0.8, 80);
  }

  function rightmostEntity() {
    let mx = 0;
    obstacles.forEach(o => { if (o.x > mx) mx = o.x; });
    birds.forEach(b => { if (b.x > mx) mx = b.x; });
    return mx;
  }

  function nearestObstacleAhead() {
    let bestX = Infinity;
    obstacles.forEach(o => {
      if (o.x > 50 && o.x < W + 50 && o.x < bestX) bestX = o.x;
    });
    return bestX === Infinity ? null : bestX;
  }

  function canSpawnObstacle() {
    if (obstacles.length === 0 && birds.length === 0) return true;
    const rm = rightmostEntity();
    if (rm > W - 40) return false;
    const near = nearestObstacleAhead();
    if (near !== null && near < minGapPx()) return false;
    return gapMeters <= 0;
  }

  function canSpawnBird() {
    if (score < 120) return false;
    if (birdGapMeters > 0) return false;
    if (rightmostEntity() > W - 60) return false;
    const near = nearestObstacleAhead();
    if (near !== null && near < 200) return false;
    return obstacles.length > 0;
  }

  function drawBg() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#12121a');
    g.addColorStop(0.55, '#0a0a0f');
    g.addColorStop(1, '#050507');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(167,139,250,.06)';
    for (let i = 0; i < 6; i++) {
      const x = ((i * 137 + frame * 0.3) % (W + 80)) - 40;
      ctx.beginPath();
      ctx.arc(x, 24 + (i % 3) * 12, 28 + i * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    groundOff = (groundOff + speedNow() * 0.6) % 24;
    ctx.strokeStyle = 'rgba(167,139,250,.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, ground);
    for (let x = 0; x <= W; x += 12) {
      ctx.lineTo(x, ground + Math.sin((x + groundOff) * 0.08) * 2);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(167,139,250,.04)';
    ctx.fillRect(0, ground, W, GROUND_H);
  }

  function drawVirus(x, y, duck) {
    const h = duck ? DUCK_H : PLAYER_H;
    const cy = y + h / 2;
    ctx.save();
    ctx.translate(x + PLAYER_W / 2, cy);
    const pulse = 1 + Math.sin(frame * 0.12) * 0.04;
    ctx.scale((duck ? 0.82 : 1) * pulse, (duck ? 0.65 : 1) * pulse);
    const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, 16);
    rg.addColorStop(0, '#f5d0fe');
    rg.addColorStop(0.45, '#c4b5fd');
    rg.addColorStop(1, '#7c3aed');
    ctx.fillStyle = rg;
    ctx.shadowColor = 'rgba(167,139,250,.55)';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + frame * 0.06;
      ctx.strokeStyle = 'rgba(233,213,255,.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
      ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#0c0c10';
    ctx.beginPath();
    ctx.arc(-4, -1, 2.5, 0, Math.PI * 2);
    ctx.arc(4, -1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#faf5ff';
    ctx.font = 'bold 8px Inter,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UwU', 0, 4);
    ctx.restore();
  }

  function drawAvObstacle(o) {
    const size = 36;
    const x = o.x;
    const y = ground - size;
    ctx.save();
    ctx.fillStyle = 'rgba(16,16,22,.92)';
    ctx.strokeStyle = 'rgba(255,255,255,.08)';
    ctx.lineWidth = 1;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(x - 2, y - 4, size + 4, size + 8, 8);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(x - 2, y - 4, size + 4, size + 8);
    }
    const spr = o.brand;
    if (spr?.ready) {
      ctx.drawImage(spr.img, x, y, size, size);
    } else {
      ctx.fillStyle = '#' + (spr?.color || 'a78bfa');
      ctx.fillRect(x + 4, y + 4, size - 8, size - 8);
      ctx.fillStyle = '#fff';
      ctx.font = '600 7px Inter,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(spr?.label?.slice(0, 6) || 'AV', x + size / 2, y + size / 2 + 2);
    }
    ctx.restore();
  }

  function drawBird(b) {
    const wing = Math.sin(frame * 0.2) * 5;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.fillStyle = 'rgba(167,139,250,.75)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,240,244,.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -wing);
    ctx.lineTo(-18, -wing - 7);
    ctx.moveTo(10, -wing);
    ctx.lineTo(18, -wing - 7);
    ctx.stroke();
    ctx.restore();
  }

  function spawnObstacle() {
    const brand = avSprites[Math.floor(Math.random() * avSprites.length)];
    obstacles.push({ x: W + 30, w: 36, h: 36, brand });
    gapMeters = minGapPx() + 80 + Math.random() * 100;
    birdGapMeters = Math.max(birdGapMeters, 180);
  }

  function spawnBird() {
    const high = Math.random() > 0.55;
    birds.push({ x: W + 50, y: high ? ground - 58 : ground - 40, high, w: 32, h: 14 });
    birdGapMeters = 320 + Math.random() * 180;
    gapMeters = Math.max(gapMeters, 200);
  }

  function playerHitbox() {
    const h = ducking ? DUCK_H : PLAYER_H;
    const pad = 6;
    return {
      x: 34 + pad,
      y: py + (PLAYER_H - h) + pad,
      w: PLAYER_W - pad * 2,
      h: h - pad * 2
    };
  }

  function hit(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function resetGame() {
    dead = false;
    started = false;
    score = 0;
    vy = 0;
    ducking = false;
    obstacles.length = 0;
    birds.length = 0;
    gapMeters = 0;
    birdGapMeters = 400;
    py = ground - PLAYER_H;
    document.getElementById('uwuGameScore').textContent = '0';
    document.getElementById('uwuGameHint')?.classList.remove('hide');
  }

  function die() {
    dead = true;
    const s = Math.floor(score);
    if (s > best) {
      best = s;
      localStorage.setItem('uwu_game_best', String(best));
      document.getElementById('uwuGameBest').textContent = String(best);
    }
  }

  function loop() {
    if (!running) return;
    frame++;
    drawBg();

    if (started && !dead) {
      const spd = speedNow();
      score += 0.1 * spd;
      if (Math.floor(score) >= SCORE_CAP) {
        score = 0;
        obstacles.length = 0;
        birds.length = 0;
        gapMeters = 0;
      }
      document.getElementById('uwuGameScore').textContent = String(Math.floor(score));

      gapMeters -= spd;
      birdGapMeters -= spd;

      if (canSpawnObstacle()) spawnObstacle();
      else if (canSpawnBird() && Math.random() < 0.012) spawnBird();

      vy += 0.36;
      py += vy;
      const floorY = ground - PLAYER_H;
      if (py >= floorY) {
        py = floorY;
        vy = 0;
      }

      const p = playerHitbox();

      for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.x -= spd;
        drawAvObstacle(o);
        const box = { x: o.x + 4, y: ground - o.h, w: o.w - 6, h: o.h };
        if (o.x + o.w < 0) obstacles.splice(i, 1);
        else if (hit(p, box)) die();
      }

      for (let i = birds.length - 1; i >= 0; i--) {
        const b = birds[i];
        b.x -= spd + 0.35;
        drawBird(b);
        if (b.x < -50) birds.splice(i, 1);
        else {
          const bb = { x: b.x - 12, y: b.y - 10, w: 32, h: 18 };
          if (b.high) {
            if (!ducking && hit(p, bb)) die();
          } else if (py >= floorY - 3 && hit(p, bb)) {
            die();
          }
        }
      }
    }

    drawVirus(30, py, ducking);

    if (dead) {
      ctx.fillStyle = 'rgba(5,5,7,.82)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f0f0f4';
      ctx.font = '600 13px Inter,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Пойман антивирусом — Space / тап', W / 2, H / 2 - 6);
      ctx.font = '11px Inter,sans-serif';
      ctx.fillStyle = 'rgba(240,240,244,.55)';
      ctx.fillText('Птица сверху — ↓ пригнуться · снизу — прыжок', W / 2, H / 2 + 12);
    }

    requestAnimationFrame(loop);
  }

  function jump() {
    if (!started) {
      started = true;
      gapMeters = 180;
      birdGapMeters = 500;
      document.getElementById('uwuGameHint')?.classList.add('hide');
    }
    if (dead) {
      resetGame();
      return;
    }
    if (py >= ground - PLAYER_H - 2) {
      vy = -11;
      ducking = false;
    }
  }

  function setDuck(on) {
    if (!started || dead) return;
    ducking = on;
  }

  loadSprites();
  resize();
  window.addEventListener('resize', resize);
  canvas.addEventListener('pointerdown', jump);
  function isTypingTarget(e) {
    const t = e.target;
    if (!t) return false;
    const tag = t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (t.isContentEditable) return true;
    return !!t.closest('.overlay.open, .uwu-overlay, .wizard, .gateway, .status-screen, .lightbox.open');
  }

  document.addEventListener('keydown', e => {
    if (isTypingTarget(e)) return;
    const r = document.getElementById('uwuGameSection')?.getBoundingClientRect();
    if (!r || r.bottom <= 0 || r.top >= window.innerHeight) return;
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      jump();
    }
    if (e.code === 'ArrowDown') {
      e.preventDefault();
      setDuck(true);
    }
  });
  document.addEventListener('keyup', e => {
    if (e.code === 'ArrowDown') setDuck(false);
  });

  const obs = new IntersectionObserver(entries => {
    running = entries[0]?.isIntersecting;
    if (running) requestAnimationFrame(loop);
  }, { threshold: 0.12 });
  obs.observe(wrap);
  document.getElementById('uwuGameBest').textContent = String(best);
})();
