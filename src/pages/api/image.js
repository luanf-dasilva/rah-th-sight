export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const token = (req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith('rah_session='))?.slice('rah_session='.length);
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  try {
    const query = new URLSearchParams();
    for (const key of ['user_id', 'system_name', 'prop_type', 'position']) {
      if (typeof req.query[key] === 'string') query.set(key, req.query[key]);
    }
    const response = await fetch(`${process.env.IMAGE_SERVICE_URL || 'http://localhost:8000'}/image?${query}`, { headers, signal: AbortSignal.timeout(10000) });
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (!response.ok) return res.status(response.status).end();
    const type = response.headers.get('content-type');
    if (!['image/jpeg', 'image/png'].includes(type)) return res.status(502).end();
    res.setHeader('Content-Type', type);
    return res.status(200).send(Buffer.from(await response.arrayBuffer()));
  } catch { return res.status(502).end(); }
}
