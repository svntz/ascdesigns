// Visitor counter. GET /api/visits reads the count, POST adds one.
// Stores a single number in D1 and nothing about the visitor. Every other address is a plain file.
const READ = "SELECT value FROM counters WHERE name = 'visits'";
// one atomic statement, so visits that arrive together are all counted
const ADD = `INSERT INTO counters (name, value) VALUES ('visits', 1)
  ON CONFLICT (name) DO UPDATE SET value = value + 1 RETURNING value`;

const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/visits') return reply({ error: 'Not found' }, 404);
    if (request.method !== 'GET' && request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
    const add = request.method === 'POST';
    // only this site's own page may add a visit
    if (add && request.headers.get('Sec-Fetch-Site') !== 'same-origin') return reply({ error: 'Forbidden' }, 403);
    try {
      return reply({ visits: (await env.DB.prepare(add ? ADD : READ).first('value')) ?? 0 });
    } catch (error) {
      console.error('visits', error);
      return reply({ error: 'Counter is unavailable' }, 503);
    }
  },
};
