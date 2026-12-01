interface Env {
  DB?: D1Database;
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  if (!env.DB) {
    return json({ mode: 'static', visits: 1 });
  }
  try {
    const row = await env.DB.prepare('SELECT value FROM site_stats WHERE key = ?')
      .bind('visits')
      .first<{ value: number }>();
    return json({ mode: 'd1', visits: row?.value ?? 1 });
  } catch {
    return json({ mode: 'static', visits: 1 });
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ env }) => {
  if (!env.DB) {
    return json({ mode: 'static', visits: 1 });
  }
  try {
    await env.DB.prepare(
      `INSERT INTO site_stats (key, value) VALUES ('visits', 1)
       ON CONFLICT(key) DO UPDATE SET value = value + 1`,
    ).run();
    const row = await env.DB.prepare('SELECT value FROM site_stats WHERE key = ?')
      .bind('visits')
      .first<{ value: number }>();
    return json({ mode: 'd1', visits: row?.value ?? 1 });
  } catch {
    return json({ mode: 'static', visits: 1 });
  }
};
