export default async function handler(req, res) {
  const baseUrl = process.env.APPS_SCRIPT_URL;
  const secret = process.env.API_SECRET;

  if (!baseUrl || !secret) {
    return res.status(500).json({
      ok: false,
      error: { code: 'ENV_MISSING', message: 'Set APPS_SCRIPT_URL and API_SECRET in Vercel.' }
    });
  }

  try {
    if (req.method === 'GET') {
      const params = new URLSearchParams(req.query || {});
      params.set('token', secret);
      const response = await fetch(`${baseUrl}?${params.toString()}`, { method: 'GET', redirect: 'follow' });
      const text = await response.text();
      res.setHeader('Content-Type', 'application/json');
      return res.status(200).send(text);
    }

    if (req.method === 'POST') {
      const incoming = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const payload = { ...incoming, token: secret };
      const response = await fetch(baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        redirect: 'follow'
      });
      const text = await response.text();
      res.setHeader('Content-Type', 'application/json');
      return res.status(200).send(text);
    }

    return res.status(405).json({ ok: false, error: { code: 'METHOD', message: 'Method not allowed' } });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: { code: 'PROXY_ERROR', message: err.message || 'Failed to reach Apps Script' }
    });
  }
}
