const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const SIZE_LIMIT = 5 * 1024 * 1024; // 5 MB

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });

    const country = req.cf?.country;
    if (country && country !== 'IN') {
      return new Response('Forbidden', { status: 403, headers: CORS });
    }

    const { pathname } = new URL(req.url);
    if ((req.method === 'GET' || req.method === 'HEAD') && (pathname === '/' || pathname === '/health')) {
      return new Response(req.method === 'HEAD' ? null : 'ok', { headers: CORS });
    }

    const m = pathname.match(/^\/sync\/([0-9]{6})$/);
    if (!m) return new Response('Not found', { status: 404, headers: CORS });

    const key = m[1];

    if (req.method === 'POST') {
      const body = await req.text();
      if (body.length > SIZE_LIMIT) return new Response('Too large', { status: 413, headers: CORS });
      await env.SIGNALS.put(key, body, { expirationTtl: 300 });
      return new Response('ok', { headers: CORS });
    }

    if (req.method === 'GET') {
      const v = await env.SIGNALS.get(key);
      if (!v) return new Response('Not found', { status: 404, headers: CORS });
      return new Response(v, { headers: { ...CORS, 'Content-Type': 'text/plain' } });
    }

    return new Response('Method not allowed', { status: 405, headers: CORS });
  },
};
