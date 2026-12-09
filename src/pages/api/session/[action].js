const API = process.env.AUTH_SERVICE_URL || 'http://localhost:8080';
const COOKIE = 'rah_session';

function cookie(req) {
  const raw = (req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith(`${COOKIE}=`));
  return raw ? raw.slice(COOKIE.length + 1) : '';
}
function setCookie(res, token, maxAge) {
  const secure = process.env.COOKIE_SECURE === 'true' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`);
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const { action } = req.query;
  if (req.method === 'POST' && req.headers.origin !== process.env.APP_ORIGIN) return res.status(403).json({ error: 'Invalid origin' });
  if (action === 'logout' && req.method === 'POST') {
    setCookie(res, '', 0);
    return res.status(204).end();
  }
  if (action === 'me' && req.method === 'GET') {
    const token = cookie(req);
    if (!token) return res.status(401).json({ error: 'Not signed in' });
    try {
      const upstream = await fetch(`${API}/api/v1/auth/me`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(5000) });
      if (!upstream.ok) return res.status(upstream.status === 401 || upstream.status === 403 ? 401 : 502).json({ error: 'Session unavailable' });
      return res.status(200).json(await upstream.json());
    } catch { return res.status(502).json({ error: 'Authentication unavailable' }); }
  }
  if (!['login', 'register'].includes(action) || req.method !== 'POST') return res.status(404).end();
  try {
    const endpoint = action === 'login' ? 'authenticate' : 'register';
    const upstream = await fetch(`${API}/api/v1/auth/${endpoint}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req.body), signal: AbortSignal.timeout(5000) });
    if (!upstream.ok) return res.status(upstream.status >= 500 ? 502 : upstream.status).json({ error: 'Unable to sign in or register' });
    const { token } = await upstream.json();
    if (typeof token !== 'string' || !/^[A-Za-z0-9._-]+$/.test(token)) return res.status(502).json({ error: 'Invalid authentication response' });
    setCookie(res, token, 3600);
    return res.status(200).json({ username: req.body.username });
  } catch { return res.status(502).json({ error: 'Authentication unavailable' }); }
}
