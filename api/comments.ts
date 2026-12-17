import { getEnv, json, readObjectBody, requireSameOrigin, serviceRequest } from './_lib/admin.js';
import type { VercelRequest, VercelResponse } from './_lib/admin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const env = getEnv();
  if (!env) return json(res, 503, { error: 'Le stockage des commentaires n’est pas configuré.' });

  if (req.method === 'GET') {
    try {
      const response = await serviceRequest(
        env,
        '/rest/v1/public_comments?select=id,name,message,date,avatar_url&order=created_at.desc'
      );
      const rows = (await response.json()) as Array<{
        id: string;
        name: string;
        message: string;
        date: string;
        avatar_url: string | null;
      }>;
      return json(res, 200, {
        comments: rows.map(({ avatar_url, ...comment }) => ({
          ...comment,
          avatarUrl: avatar_url ?? undefined,
        })),
      });
    } catch {
      return json(res, 503, { error: 'Impossible de charger les commentaires.' });
    }
  }

  if (req.method !== 'POST') return json(res, 405, { error: 'Méthode non autorisée.' });
  if (!requireSameOrigin(req, res)) return json(res, 403, { error: 'Origine non autorisée.' });
  const body = readObjectBody(req);
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  const avatarUrl = typeof body?.avatarUrl === 'string' ? body.avatarUrl : '';
  if (!name || name.length > 100 || !message || message.length > 2000) {
    return json(res, 400, { error: 'Le nom ou le commentaire est invalide.' });
  }
  if (avatarUrl && (!/^https:\/\//i.test(avatarUrl) || avatarUrl.length > 2000)) {
    return json(res, 400, { error: 'La photo doit être une URL publique valide.' });
  }

  const date = new Date().toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  try {
    const response = await serviceRequest(env, '/rest/v1/public_comments', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        name,
        message,
        date,
        avatar_url: avatarUrl || null,
      }),
    });
    const rows = (await response.json()) as Array<{
      id: string;
      name: string;
      message: string;
      date: string;
      avatar_url: string | null;
    }>;
    const saved = rows[0];
    return json(res, 201, {
      comment: {
        id: saved.id,
        name: saved.name,
        message: saved.message,
        date: saved.date,
        avatarUrl: saved.avatar_url ?? undefined,
      },
    });
  } catch {
    return json(res, 503, { error: 'Impossible d’enregistrer le commentaire.' });
  }
}
