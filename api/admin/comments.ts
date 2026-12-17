import {
  json,
  readObjectBody,
  requireAdmin,
  requireSameOrigin,
  serviceRequest,
} from '../_lib/admin.js';
import type { VercelRequest, VercelResponse } from '../_lib/admin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const env = await requireAdmin(req, res);
  if (!env) return res;

  if (req.method === 'GET') {
    try {
      const response = await serviceRequest(
        env,
        '/rest/v1/public_comments?select=id,name,message,date,avatar_url&order=created_at.desc'
      );
      return json(res, 200, { comments: await response.json() });
    } catch {
      return json(res, 503, { error: 'Impossible de charger les commentaires.' });
    }
  }

  if (req.method !== 'DELETE') return json(res, 405, { error: 'Méthode non autorisée.' });
  if (!requireSameOrigin(req, res)) return json(res, 403, { error: 'Origine non autorisée.' });
  const body = readObjectBody(req);
  const id = typeof body?.id === 'string' ? body.id : '';
  if (!id) return json(res, 400, { error: 'Identifiant manquant.' });

  try {
    await serviceRequest(env, `/rest/v1/public_comments?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return json(res, 200, { deleted: true });
  } catch {
    return json(res, 503, { error: 'Impossible de supprimer ce commentaire.' });
  }
}
