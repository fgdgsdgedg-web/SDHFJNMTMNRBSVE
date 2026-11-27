export async function postDiscord(embeds, content) {
  const url = process.env.DISCORD_WEBHOOK_URL;
  if (!url) return { ok: false, reason: 'no_webhook' };
  const body = { embeds };
  if (content) body.content = content;
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return { ok: r.ok || r.status === 204 };
  } catch {
    return { ok: false, reason: 'network' };
  }
}

export function clip(s, max = 1024) {
  const t = String(s || '-').trim() || '-';
  return t.length > max ? t.slice(0, max - 3) + '...' : t;
}
