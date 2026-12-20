export async function onRequestGet({ env }) {
  if (!env.DB) return Response.json({ error: 'Visitor counter is not configured.' }, { status: 503 });
  try {
    const row = await env.DB.prepare('SELECT total FROM site_stats WHERE id = 1').first();
    return Response.json({ total: Number(row?.total ?? 0) }, {
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return Response.json({ error: 'Unable to read visitor count.' }, { status: 500 });
  }
}
