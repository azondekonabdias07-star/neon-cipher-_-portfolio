import { getEnv, getPortfolioData, json } from './_lib/admin.js';
import type { VercelRequest, VercelResponse } from './_lib/admin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Méthode non autorisée.' });
  const env = getEnv();
  if (!env) return json(res, 503, { error: 'Le stockage du portfolio n’est pas configuré.' });

  try {
    const data = await getPortfolioData(env);
    const publicKeys = [
      'profile',
      'education',
      'experience',
      'projects',
      'certificates',
      'awards',
      'photos',
      'english',
    ];
    const publicData = data
      ? Object.fromEntries(publicKeys.flatMap((key) => (key in data ? [[key, data[key]]] : [])))
      : null;
    return json(res, 200, { data: publicData });
  } catch {
    return json(res, 503, { error: 'Impossible de charger le portfolio.' });
  }
}
