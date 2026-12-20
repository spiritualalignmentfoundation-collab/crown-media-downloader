export async function onRequestPost({ env }) {
  if (!env.DB) return Response.json({ error: 'Visitor counter is not configured.' }, { status: 503 });
  try {
    await env.DB.prepare(
      'INSERT INTO site_stats (id, total) VALUES (1, 1) ON CONFLICT(id) DO UPDATE SET total = total + 1'
    ).run();
    const row = await env.DB.prepare('SELECT total FROM site_stats WHERE id = 1').first();
    return Response.json({ total: Number(row?.total ?? 0) }, {
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return Response.json({ error: 'Unable to update visitor count.' }, { status: 500 });
  }
}
