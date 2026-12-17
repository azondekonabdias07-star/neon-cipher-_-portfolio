import { getEnv, json, readObjectBody, requireSameOrigin, serviceRequest } from './_lib/admin.js';
import type { VercelRequest, VercelResponse } from './_lib/admin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Méthode non autorisée.' });
  if (!requireSameOrigin(req, res)) return json(res, 403, { error: 'Origine non autorisée.' });
  const env = getEnv();
  if (!env) return json(res, 503, { error: 'Le stockage des messages n’est pas configuré.' });

  const body = readObjectBody(req);
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const whatsapp = typeof body?.whatsapp === 'string' ? body.whatsapp.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!name || name.length > 100 || !whatsapp || whatsapp.length > 40 || !message || message.length > 4000) {
    return json(res, 400, { error: 'Les informations du message sont invalides.' });
  }

  try {
    await serviceRequest(env, '/rest/v1/contact_messages', {
      method: 'POST',
      body: JSON.stringify({ name, whatsapp, message }),
    });
    return json(res, 201, { saved: true });
  } catch {
    return json(res, 503, { error: 'Impossible d’enregistrer votre message.' });
  }
}
