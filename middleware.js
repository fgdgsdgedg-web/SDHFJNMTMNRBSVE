import { rewrite, next } from '@vercel/functions';

const PROBE = /^\/(admin|administrator|baban|банан|uwuadmin|uwu-admin|wp-admin|wp-login|login|dashboard|panel|backend|cpanel|phpmyadmin|manager|console|secret|private|_p|manage|control|auth|signin|setup|config|\.env|sql|backup|db|api\/admin|nedorogo|_uwu|uwu_panel|staff|moderator|root|shell|cmd|exec)(\/|$|\.)/i;
const HONEYPOT = /^\/(baban\d*|admin\d*|panel\d*|uwu\d*|банан|менеджер|админ|control-panel|wp-config|\.git|\.env|env\.js|config\.js|vendor|cgi-bin|\.well-known\/security\.txt)(\/|$)/i;
const BLOCKED_Q = new Set(['cmd', 'exec', 'command', 'shell', 'run', 'system', 'eval', 'admin', 'password', 'token']);

function decodePath(p) {
  try {
    return decodeURIComponent(p);
  } catch {
    return p;
  }
}

function normPath(p) {
  return decodePath(p).replace(/\/+$/, '') || '/';
}

function adminSlug() {
  return (process.env.ADMIN_PATH || 'бананынедорого2837_uwu').replace(/^\/+/, '').replace(/\/+$/, '');
}

function isAdminUrl(pathname) {
  const slug = adminSlug();
  if (!slug) return false;
  const target = '/' + slug;
  const n = normPath(pathname);
  if (n === target) return true;
  const enc = '/' + slug.split('/').map(s => encodeURIComponent(s)).join('/');
  return pathname === enc || pathname === enc + '/';
}

function looksLikeAdminGuess(pathname) {
  const low = decodePath(pathname).toLowerCase();
  if (isAdminUrl(pathname)) return false;
  if (low.includes('admin')) return true;
  if (low.includes('банан') || low.includes('baban') || low.includes('nedorogo')) return true;
  if (low.includes('_p') || low.includes('_uwu') || /\/uwu[^/]*admin/i.test(low)) return true;
  if (/\d{4,}.*uwu|uwu.*\d{4,}/i.test(low)) return true;
  return false;
}

export default function middleware(request) {
  const url = new URL(request.url);
  const path = url.pathname;

  for (const [k] of url.searchParams.entries()) {
    if (BLOCKED_Q.has(k.toLowerCase())) {
      return new Response('Not Found', { status: 404 });
    }
  }

  if (path.startsWith('/_p/') || path === '/_p') {
    return new Response('Not Found', { status: 404 });
  }

  if (!isAdminUrl(path)) {
    const low = decodePath(path).toLowerCase();
    if (PROBE.test(low) || PROBE.test(path.toLowerCase()) || HONEYPOT.test(low) || looksLikeAdminGuess(path)) {
      return rewrite(new URL('/404.html', request.url));
    }
  }

  if (isAdminUrl(path)) {
    return rewrite(new URL('/_p/index.html', request.url));
  }

  return next();
}

export const config = {
  matcher: ['/((?!api|_next|favicon|images|js|status|404\\.html|500\\.html|robots\\.txt).*)']
};
