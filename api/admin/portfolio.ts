import {
  json,
  readObjectBody,
  requireAdmin,
  requireSameOrigin,
  serviceRequest,
} from '../_lib/admin.js';
import type { VercelRequest, VercelResponse } from '../_lib/admin.js';

function isPortfolioContent(value: Record<string, unknown>): boolean {
  return (
    Boolean(value.profile) &&
    typeof value.profile === 'object' &&
    ['education', 'experience', 'projects', 'certificates', 'awards', 'photos'].every(
      (key) => Array.isArray(value[key])
    )
  );
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const env = await requireAdmin(req, res);
  if (!env) return res;

  if (req.method === 'GET') {
    try {
      const response = await serviceRequest(
        env,
        '/rest/v1/portfolio_content?id=eq.main&select=data'
      );
      const rows = (await response.json()) as Array<{ data: Record<string, unknown> }>;
      return json(res, 200, { data: rows[0]?.data ?? null });
    } catch {
      return json(res, 503, { error: 'Impossible de charger le contenu.' });
    }
  }

  if (req.method !== 'PUT') return json(res, 405, { error: 'Méthode non autorisée.' });
  if (!requireSameOrigin(req, res)) return json(res, 403, { error: 'Origine non autorisée.' });
  const body = readObjectBody(req);
  const data = body?.data;
  if (!data || typeof data !== 'object' || Array.isArray(data) || !isPortfolioContent(data as Record<string, unknown>)) {
    return json(res, 400, { error: 'Le contenu reçu est incomplet ou invalide.' });
  }

  try {
    await serviceRequest(env, '/rest/v1/portfolio_content?on_conflict=id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ id: 'main', data }),
    });
    return json(res, 200, { saved: true });
  } catch {
    return json(res, 503, { error: 'Impossible d’enregistrer le contenu.' });
  }
}
