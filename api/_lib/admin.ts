import type { IncomingMessage, ServerResponse } from 'node:http';

export interface VercelRequest extends IncomingMessage {
  body?: unknown;
  method?: string;
}

export interface VercelResponse extends ServerResponse {
  status(statusCode: number): VercelResponse;
  json(value: unknown): VercelResponse;
}

type AdminEnv = {
  supabaseUrl: string;
  anonKey: string;
  serviceKey: string;
  adminEmail: string;
};

function getEnv(): AdminEnv | null {
  const { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAIL } =
    process.env;
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_ROLE_KEY || !ADMIN_EMAIL) {
    return null;
  }
  return {
    supabaseUrl: SUPABASE_URL.replace(/\/$/, ''),
    anonKey: SUPABASE_ANON_KEY,
    serviceKey: SUPABASE_SERVICE_ROLE_KEY,
    adminEmail: ADMIN_EMAIL.toLowerCase(),
  };
}

export function json(
  res: VercelResponse,
  status: number,
  value: unknown
): VercelResponse {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(value);
}

export function readObjectBody(req: VercelRequest): Record<string, unknown> | null {
  if (typeof req.body === 'string') {
    try {
      const parsed: unknown = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }
  return req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? (req.body as Record<string, unknown>)
    : null;
}

export function requireSameOrigin(req: VercelRequest, res: VercelResponse): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = req.headers['x-forwarded-host'] ?? req.headers.host;
  if (typeof host !== 'string') return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function getCookie(req: VercelRequest, name: string): string | null {
  const cookie = req.headers.cookie;
  if (!cookie) return null;
  const pair = cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  if (!pair) return null;
  try {
    return decodeURIComponent(pair.slice(name.length + 1));
  } catch {
    return null;
  }
}

function appendCookie(res: VercelResponse, cookie: string): void {
  const existing = res.getHeader('Set-Cookie');
  const cookies = Array.isArray(existing)
    ? existing.map(String)
    : existing
      ? [String(existing)]
      : [];
  res.setHeader('Set-Cookie', [...cookies, cookie]);
}

function sessionCookie(token: string, maxAge: number, name: string): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${name}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}`;
}

export function setSessionCookie(res: VercelResponse, token: string, maxAge: number): void {
  appendCookie(res, sessionCookie(token, maxAge, 'portfolio_admin'));
}

export function setPendingSessionCookie(res: VercelResponse, token: string): void {
  appendCookie(res, sessionCookie(token, 300, 'portfolio_admin_pending'));
}

export function getPendingSessionToken(req: VercelRequest): string | null {
  return getCookie(req, 'portfolio_admin_pending');
}

export function clearPendingSessionCookie(res: VercelResponse): void {
  appendCookie(res, sessionCookie('', 0, 'portfolio_admin_pending'));
}

export function clearSessionCookie(res: VercelResponse): void {
  appendCookie(res, sessionCookie('', 0, 'portfolio_admin'));
  clearPendingSessionCookie(res);
}

export function hasAal2Session(token: string): boolean {
  const payload = token.split('.')[1];
  if (!payload) return false;
  try {
    const claims: unknown = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Boolean(
      claims &&
        typeof claims === 'object' &&
        'aal' in claims &&
        claims.aal === 'aal2'
    );
  } catch {
    return false;
  }
}

export async function requireAdmin(req: VercelRequest, res: VercelResponse) {
  const env = getEnv();
  if (!env) {
    json(res, 503, { error: 'Le serveur admin n’est pas encore configuré.' });
    return null;
  }
  const token = getCookie(req, 'portfolio_admin');
  if (!token) {
    json(res, 401, { error: 'Connexion requise.' });
    return null;
  }

  try {
    const response = await fetch(`${env.supabaseUrl}/auth/v1/user`, {
      headers: { apikey: env.anonKey, Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      json(res, 401, { error: 'Session expirée. Veuillez vous reconnecter.' });
      return null;
    }
    const user = (await response.json()) as {
      email?: string;
      factors?: Array<{ status?: string }> | null;
    };
    if (user.email?.toLowerCase() !== env.adminEmail) {
      json(res, 403, { error: 'Ce compte n’a pas accès à l’administration.' });
      return null;
    }
    const factors = user.factors ?? [];
    if (!Array.isArray(factors)) {
      json(res, 503, { error: 'Impossible de vérifier les facteurs de sécurité.' });
      return null;
    }
    const hasVerifiedFactor = factors.some((factor) => factor.status === 'verified');
    if (hasVerifiedFactor && !hasAal2Session(token)) {
      json(res, 401, { error: 'Connexion requise avec double authentification.' });
      return null;
    }
    return env;
  } catch {
    json(res, 503, { error: 'Impossible de vérifier la session admin.' });
    return null;
  }
}

export async function serviceRequest(
  env: AdminEnv,
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('apikey', env.serviceKey);
  headers.set('Authorization', `Bearer ${env.serviceKey}`);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const response = await fetch(`${env.supabaseUrl}${path}`, { ...init, headers });
  if (!response.ok) {
    throw new Error(`Supabase request failed (${response.status})`);
  }
  return response;
}

export async function getPortfolioData(env: AdminEnv): Promise<Record<string, unknown> | null> {
  const response = await serviceRequest(
    env,
    '/rest/v1/portfolio_content?id=eq.main&select=data'
  );
  const rows = (await response.json()) as Array<{ data: Record<string, unknown> }>;
  return rows[0]?.data ?? null;
}

export { getEnv };
