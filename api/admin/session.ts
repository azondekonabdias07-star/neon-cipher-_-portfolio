import {
  clearPendingSessionCookie,
  clearSessionCookie,
  getEnv,
  getPendingSessionToken,
  hasAal2Session,
  json,
  readObjectBody,
  requireAdmin,
  requireSameOrigin,
  setPendingSessionCookie,
  setSessionCookie,
} from '../_lib/admin.js';
import type { VercelRequest, VercelResponse } from '../_lib/admin.js';

interface SupabaseFactor {
  id: string;
  factor_type: string;
  status: string;
}

interface SupabaseUser {
  email?: string;
  factors?: SupabaseFactor[];
}

interface SupabaseSession {
  access_token?: string;
  expires_in?: number;
}

async function authRequest(
  env: NonNullable<ReturnType<typeof getEnv>>,
  path: string,
  token: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('apikey', env.anonKey);
  headers.set('Authorization', `Bearer ${token}`);
  if (init.body) headers.set('Content-Type', 'application/json');
  return fetch(`${env.supabaseUrl}/auth/v1${path}`, { ...init, headers });
}

async function getSupabaseUser(
  env: NonNullable<ReturnType<typeof getEnv>>,
  token: string
): Promise<SupabaseUser | null> {
  const response = await authRequest(env, '/user', token);
  if (!response.ok) return null;
  return (await response.json()) as SupabaseUser;
}

async function beginLogin(
  req: VercelRequest,
  res: VercelResponse,
  env: NonNullable<ReturnType<typeof getEnv>>
) {
  const body = readObjectBody(req);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!email || !password || email !== env.adminEmail) {
    return json(res, 401, { error: 'Adresse e-mail ou mot de passe incorrect.' });
  }

  const response = await fetch(`${env.supabaseUrl}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: env.anonKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    return json(res, 401, { error: 'Adresse e-mail ou mot de passe incorrect.' });
  }

  const session = (await response.json()) as SupabaseSession;
  if (!session.access_token) {
    return json(res, 401, { error: 'Connexion Supabase invalide.' });
  }

  const user = await getSupabaseUser(env, session.access_token);
  if (!user || user.email?.toLowerCase() !== env.adminEmail || !Array.isArray(user.factors)) {
    return json(res, 503, { error: 'Impossible de vérifier les facteurs de sécurité.' });
  }

  const totpFactors = user.factors.filter((factor) => factor.factor_type === 'totp');
  const verifiedFactor = totpFactors.find((factor) => factor.status === 'verified');
  let factorId: string;
  let enrollment: { qr_code?: string; secret?: string } | null = null;

  if (verifiedFactor) {
    factorId = verifiedFactor.id;
  } else {
    for (const factor of totpFactors.filter((item) => item.status === 'unverified')) {
      const deleteResponse = await authRequest(
        env,
        `/factors/${encodeURIComponent(factor.id)}`,
        session.access_token,
        { method: 'DELETE' }
      );
      if (!deleteResponse.ok) {
        return json(res, 503, { error: 'Impossible de reprendre la configuration TOTP.' });
      }
    }

    const enrollResponse = await authRequest(env, '/factors', session.access_token, {
      method: 'POST',
      body: JSON.stringify({
        factor_type: 'totp',
        friendly_name: 'ABDIAS_X404 admin',
      }),
    });
    if (!enrollResponse.ok) {
      return json(res, 503, { error: 'Impossible de démarrer la configuration TOTP.' });
    }
    const factor = (await enrollResponse.json()) as {
      id?: string;
      totp?: { qr_code?: string; secret?: string };
    };
    if (!factor.id || !factor.totp?.qr_code || !factor.totp.secret) {
      return json(res, 503, { error: 'La réponse de configuration TOTP est invalide.' });
    }
    factorId = factor.id;
    enrollment = factor.totp;
  }

  setPendingSessionCookie(res, session.access_token);
  return json(res, 200, {
    authenticated: false,
    stage: enrollment ? 'enroll' : 'verify',
    factorId,
    ...(enrollment
      ? { qrCode: enrollment.qr_code, secret: enrollment.secret }
      : {}),
  });
}

async function verifyTotp(
  req: VercelRequest,
  res: VercelResponse,
  env: NonNullable<ReturnType<typeof getEnv>>
) {
  const token = getPendingSessionToken(req);
  const body = readObjectBody(req);
  const factorId = typeof body?.factorId === 'string' ? body.factorId : '';
  const code = typeof body?.code === 'string' ? body.code.trim() : '';
  if (!token) return json(res, 401, { error: 'La session de vérification a expiré. Reconnectez-vous.' });
  if (!factorId || !/^\d{6}$/.test(code)) {
    return json(res, 400, { error: 'Entrez le code à six chiffres de votre application.' });
  }

  const user = await getSupabaseUser(env, token);
  if (!user || user.email?.toLowerCase() !== env.adminEmail) {
    return json(res, 401, { error: 'La session de vérification a expiré. Reconnectez-vous.' });
  }
  const factor = user.factors?.find(
    (item) => item.id === factorId && item.factor_type === 'totp'
  );
  if (!factor || !['verified', 'unverified'].includes(factor.status)) {
    return json(res, 401, { error: 'Facteur TOTP invalide. Reconnectez-vous.' });
  }

  const challengeResponse = await authRequest(
    env,
    `/factors/${encodeURIComponent(factorId)}/challenge`,
    token,
    { method: 'POST', body: JSON.stringify({}) }
  );
  if (!challengeResponse.ok) {
    return json(res, 503, { error: 'Impossible de vérifier le code TOTP. Réessayez.' });
  }
  const challenge = (await challengeResponse.json()) as { id?: string };
  if (!challenge.id) {
    return json(res, 503, { error: 'La réponse de vérification TOTP est invalide.' });
  }

  const verifyResponse = await authRequest(
    env,
    `/factors/${encodeURIComponent(factorId)}/verify`,
    token,
    {
      method: 'POST',
      body: JSON.stringify({ challenge_id: challenge.id, code }),
    }
  );
  if (!verifyResponse.ok) {
    return json(res, 401, { error: 'Code incorrect ou expiré. Vérifiez votre application et réessayez.' });
  }
  const verifiedSession = (await verifyResponse.json()) as SupabaseSession;
  const accessToken = verifiedSession.access_token;
  if (!accessToken || !hasAal2Session(accessToken)) {
    return json(res, 401, { error: 'La double authentification n’a pas été confirmée.' });
  }

  const verifiedUser = await getSupabaseUser(env, accessToken);
  if (verifiedUser?.email?.toLowerCase() !== env.adminEmail) {
    return json(res, 403, { error: 'Ce compte n’a pas accès à l’administration.' });
  }

  const maxAge = Math.max(60, Math.min(verifiedSession.expires_in ?? 3600, 3600));
  setSessionCookie(res, accessToken, maxAge);
  clearPendingSessionCookie(res);
  return json(res, 200, { authenticated: true });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const env = await requireAdmin(req, res);
    return env ? json(res, 200, { authenticated: true }) : res;
  }

  if (req.method === 'DELETE') {
    if (!requireSameOrigin(req, res)) return json(res, 403, { error: 'Origine non autorisée.' });
    clearSessionCookie(res);
    return json(res, 200, { authenticated: false });
  }

  if (req.method !== 'POST') return json(res, 405, { error: 'Méthode non autorisée.' });
  if (!requireSameOrigin(req, res)) return json(res, 403, { error: 'Origine non autorisée.' });
  const env = getEnv();
  if (!env) return json(res, 503, { error: 'Le serveur admin n’est pas encore configuré.' });

  try {
    const body = readObjectBody(req);
    return body?.action === 'verify'
      ? await verifyTotp(req, res, env)
      : await beginLogin(req, res, env);
  } catch {
    return json(res, 503, { error: 'Impossible de contacter le service de connexion.' });
  }
}
