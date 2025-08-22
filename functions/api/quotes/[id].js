export async function onRequestDelete({ env, params, request }){
  if (!isAuthorized(request, env)) {
    return new Response('Unauthorized', { status: 401, headers: corsHeaders(request) });
  }
  await initSchema(env);
  const id = Number(params.id);
  if(!id) return new Response('Bad id', { status: 400, headers: corsHeaders(request) });
  await env.DB.prepare(`DELETE FROM quotes WHERE id = ?`).bind(id).run();
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

function isAuthorized(request, env){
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
