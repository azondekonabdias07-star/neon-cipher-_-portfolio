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
        '/rest/v1/contact_messages?select=id,name,whatsapp,message,created_at,read&order=created_at.desc'
      );
      return json(res, 200, { messages: await response.json() });
    } catch {
      return json(res, 503, { error: 'Impossible de charger les messages.' });
    }
  }

  if (!requireSameOrigin(req, res)) return json(res, 403, { error: 'Origine non autorisée.' });
  const body = readObjectBody(req);
  const id = typeof body?.id === 'string' ? body.id : '';
  if (!id) return json(res, 400, { error: 'Identifiant manquant.' });

  try {
    if (req.method === 'PATCH') {
      if (typeof body?.read !== 'boolean') return json(res, 400, { error: 'État de lecture invalide.' });
      await serviceRequest(env, `/rest/v1/contact_messages?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ read: body.read }),
      });
      return json(res, 200, { updated: true });
    }
    if (req.method === 'DELETE') {
      await serviceRequest(env, `/rest/v1/contact_messages?id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      return json(res, 200, { deleted: true });
    }
    return json(res, 405, { error: 'Méthode non autorisée.' });
  } catch {
    return json(res, 503, { error: 'Impossible de modifier ce message.' });
  }
}
