// Basic auth for the private pages:
//   /mellemvangen  the renovation dashboard
//   /besog         the visits dashboard and its data at /api/besog
// Credentials are Vercel environment variables:
//   MELLEMVANGEN_USER and MELLEMVANGEN_PASS
//   BESOG_USER and BESOG_PASS (optional: without them /besog is open, only hidden by noindex)
// If the Mellemvangen ones are missing, that page stays locked.

export const config = {
  matcher: ['/mellemvangen', '/mellemvangen/:path*', '/besog', '/besog/:path*', '/api/besog'],
};

function deny(message, realm) {
  return new Response(message, {
    status: 401,
    headers: {
      'WWW-Authenticate': `Basic realm="${realm}", charset="UTF-8"`,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export default function middleware(request) {
  const path = new URL(request.url).pathname;
  const besog = path.startsWith('/besog') || path.startsWith('/api/besog');
  const realm = besog ? 'Stillwork besog' : 'Mellemvangen';
  const user = besog ? process.env.BESOG_USER : process.env.MELLEMVANGEN_USER;
  const pass = besog ? process.env.BESOG_PASS : process.env.MELLEMVANGEN_PASS;
  if (besog && (!user || !pass)) return; // Anders asked for /besog without a login.
  if (!user || !pass) return deny('Locked.', realm);

  const header = request.headers.get('authorization') || '';
  const [scheme, encoded] = header.split(' ');
  if (scheme !== 'Basic' || !encoded) return deny('Login required.', realm);

  let decoded = '';
  try {
    decoded = atob(encoded);
  } catch {
    return deny('Login required.', realm);
  }
  const i = decoded.indexOf(':');
  const u = decoded.slice(0, i);
  const p = decoded.slice(i + 1);
  if (i < 0 || !safeEqual(u, user) || !safeEqual(p, pass)) return deny('Login required.', realm);

  // Authorized: let the request continue.
}
