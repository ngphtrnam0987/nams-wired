interface Env {
  DB?: D1Database;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  GUESTBOOK_AUTO_APPROVE?: string;
}

const ALLOWED_AVATARS = new Set(['terminal', 'star', 'sakura', 'cd', 'cat']);
const RATE_LIMIT_SECONDS = 60;

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function sanitizeText(input: string, maxLen: number): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function validateWebsite(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.href.slice(0, 160);
  } catch {
    return null;
  }
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function verifyTurnstile(secret: string, token: string, ip: string): Promise<boolean> {
  if (!token) return false;
  const form = new URLSearchParams({
    secret,
    response: token,
    remoteip: ip,
  });
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: form,
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  if (!env.DB || !env.TURNSTILE_SITE_KEY || !env.TURNSTILE_SECRET_KEY) {
    return jsonResponse({
      configured: false,
      reason: 'D1 binding (DB) and Turnstile keys are required for live submissions.',
      entries: [],
    });
  }

  try {
    const { results } = await env.DB.prepare(
      `SELECT id, nickname, website, avatar, message, created_at
       FROM guestbook_entries
       WHERE status = 'approved'
       ORDER BY id DESC
       LIMIT 50`,
    ).all();

    return jsonResponse({
      configured: true,
      turnstileSiteKey: env.TURNSTILE_SITE_KEY,
      entries: results ?? [],
    });
  } catch {
    return jsonResponse({
      configured: false,
      reason: 'Guestbook table not initialized. Apply db/schema.sql to D1.',
      entries: [],
    });
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB || !env.TURNSTILE_SITE_KEY || !env.TURNSTILE_SECRET_KEY) {
    return jsonResponse({ error: 'Guestbook backend is not configured.' }, 503);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400);
  }

  const nickname = sanitizeText(String(body.nickname ?? ''), 32);
  const message = sanitizeText(String(body.message ?? ''), 500);
  const rawWebsite = String(body.website ?? '');
  const website = validateWebsite(rawWebsite);
  const rawAvatar = String(body.avatar ?? 'terminal');
  const avatar = ALLOWED_AVATARS.has(rawAvatar) ? rawAvatar : 'terminal';
  const turnstileToken = String(body.turnstileToken ?? '');

  if (nickname.length < 2) {
    return jsonResponse({ error: 'Nickname must be at least 2 characters.' }, 400);
  }
  if (message.length < 3) {
    return jsonResponse({ error: 'Message must be at least 3 characters.' }, 400);
  }
  if (rawWebsite.trim() && !website) {
    return jsonResponse({ error: 'Website must be a valid http(s) URL.' }, 400);
  }

  const clientIp = request.headers.get('CF-Connecting-IP') ?? '0.0.0.0';
  const turnstileOk = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, turnstileToken, clientIp);
  if (!turnstileOk) {
    return jsonResponse({ error: 'Turnstile verification failed.' }, 403);
  }

  const ipHash = await sha256Hex(clientIp);
  const nowEpoch = Math.floor(Date.now() / 1000);

  const existingLimit = await env.DB.prepare(
    'SELECT last_post_epoch FROM guestbook_rate_limits WHERE ip_hash = ?',
  )
    .bind(ipHash)
    .first<{ last_post_epoch: number }>();

  if (existingLimit && nowEpoch - existingLimit.last_post_epoch < RATE_LIMIT_SECONDS) {
    return jsonResponse({ error: 'Rate limit exceeded. Please wait 60 seconds between posts.' }, 429);
  }

  await env.DB.prepare(
    `INSERT INTO guestbook_rate_limits (ip_hash, last_post_epoch, post_count_window)
     VALUES (?, ?, 1)
     ON CONFLICT(ip_hash) DO UPDATE SET
       last_post_epoch = excluded.last_post_epoch,
       post_count_window = post_count_window + 1`,
  )
    .bind(ipHash, nowEpoch)
    .run();

  const status = env.GUESTBOOK_AUTO_APPROVE === 'true' ? 'approved' : 'pending';

  await env.DB.prepare(
    `INSERT INTO guestbook_entries (nickname, website, avatar, message, status, ip_hash)
     VALUES (?, ?, ?, ?, ?, ?)`,
  )
    .bind(nickname, website, avatar, message, status, ipHash)
    .run();

  return jsonResponse({ ok: true, status }, 201);
};
