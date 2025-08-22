export async function onRequestGet({ env, request }) {
  // Auth required (Basic 123/123) for reading
  if (!isAuthorized(request, env)) {
    return new Response('Unauthorized', { status: 401, headers: corsHeaders(request) });
  }
  await initSchema(env);
  const { results } = await env.DB.prepare(`SELECT id, created_at, name, email, phone, company, website, plan, message FROM quotes ORDER BY created_at DESC`).all();
  return json({ items: results || [] }, request);
}

export async function onRequestPost({ env, request, cf }) {
  await initSchema(env);
  let data;
  try {
    data = await request.json();
  } catch {
    return new Response('Invalid JSON', { status: 400, headers: corsHeaders(request) });
  }
  const now = new Date().toISOString();
  const name = (data.name || '').toString().slice(0, 200);
  const email = (data.email || '').toString().slice(0, 200);
  const phone = (data.phone || '').toString().slice(0, 100);
  const company = (data.company || '').toString().slice(0, 200);
  const website = (data.website || '').toString().slice(0, 300);
  const plan = (data.plan || '').toString().slice(0, 100);
  const message = (data.message || '').toString().slice(0, 5000);
  if (!name || !email || !message) {
    return new Response('Missing required fields', { status: 400, headers: corsHeaders(request) });
  }
  const ip = request.headers.get('cf-connecting-ip') || '';
  const ua = request.headers.get('user-agent') || '';
  const result = await env.DB.prepare(
    `INSERT INTO quotes (created_at, name, email, phone, company, website, plan, message, ip, ua) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(now, name, email, phone, company, website, plan, message, ip, ua).run();

  return json({ ok: true, id: result.lastRowId }, request);
}

// Helpers
function b64(s){ return btoa(s) }
function isAuthorized(request, env){
  // Env vars ADMIN_USER / ADMIN_PASS override, else default 123/123
  const auth = request.headers.get('authorization') || '';
  if(!auth.startsWith('Basic ')) return false;
  const decoded = atob(auth.slice(6));
  const [u, p] = decoded.split(':', 2);
  const user = (env.ADMIN_USER || '123');
  const pass = (env.ADMIN_PASS || '123');
  return (u === user && p === pass);
}

async function initSchema(env){
  await env.DB.exec(`
    CREATE TABLE IF NOT EXISTS quotes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      company TEXT,
      website TEXT,
      plan TEXT,
      message TEXT NOT NULL,
      ip TEXT,
      ua TEXT
    );
  `);
}

function json(obj, request){
  return new Response(JSON.stringify(obj), {
    status: 200,
    headers: {
      ...corsHeaders(request),
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    }
  });
}

function corsHeaders(request){
  const origin = request.headers.get('origin') || '*';
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-headers': 'authorization, content-type',
    'access-control-allow-methods': 'GET,POST,DELETE,OPTIONS'
  };
}

export function onRequestOptions({ request }) {
  return new Response(null, { headers: corsHeaders(request) });
}
