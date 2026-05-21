const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });

    const m = new URL(req.url).pathname.match(/^\/signal\/([0-9]{6})\/(offer|answer)$/);
    if (!m) return new Response('Not found', { status: 404, headers: CORS });

    const key = `${m[1]}:${m[2]}`;

    if (req.method === 'POST') {
      const body = await req.text();
      if (body.length > 65536) return new Response('Too large', { status: 413, headers: CORS });
      await env.SIGNALS.put(key, body, { expirationTtl: 300 });
      return new Response('ok', { headers: CORS });
    }

    if (req.method === 'GET') {
      const v = await env.SIGNALS.get(key);
      return v
        ? new Response(v, { headers: { ...CORS, 'Content-Type': 'application/json' } })
        : new Response('null', { status: 404, headers: CORS });
    }

    return new Response('Method not allowed', { status: 405, headers: CORS });
  },
};
