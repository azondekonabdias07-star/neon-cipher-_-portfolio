# Espace d’administration

L’administration est disponible sur `/abdi4s-x404-panel-2026`. L’ancienne route `/admin` renvoie une page 404. Elle est séparée du portfolio et nécessite un compte Supabase autorisé. Les clés privées ne doivent jamais être ajoutées au code client.

## Configuration initiale

1. Créez un projet Supabase et exécutez `admin/supabase/schema.sql` dans l’éditeur SQL.
2. Dans **Authentication → Users**, créez un utilisateur avec votre adresse e-mail administrateur et un mot de passe solide. Désactivez l’inscription publique si elle est activée.
3. Déployez le site sur Vercel et ajoutez ces variables dans **Project Settings → Environment Variables** :
   - `SUPABASE_URL` : URL du projet Supabase.
   - `SUPABASE_ANON_KEY` : clé publique anon du projet.
   - `SUPABASE_SERVICE_ROLE_KEY` : clé service role; serveur uniquement, jamais préfixée par `VITE_`.
   - `ADMIN_EMAIL` : l’adresse exacte du compte administrateur autorisé.
4. Redéployez le site, puis ouvrez `https://votre-domaine/abdi4s-x404-panel-2026`.

La page d’administration possède son propre manifeste PWA et peut être installée depuis le navigateur mobile. L’URL secrète ne remplace pas l’authentification Supabase et la double authentification.

Le compte administrateur doit être créé dans Supabase; aucune inscription n’est proposée sur le site. À la première connexion, l’admin demande de configurer une application d’authentification TOTP (Google Authenticator, Microsoft Authenticator, 1Password, etc.); les connexions suivantes exigent le code à six chiffres. Les routes serveur refusent les sessions qui n’ont pas atteint le niveau Supabase `aal2`. Les sessions sont conservées dans un cookie `HttpOnly`, `SameSite=Strict`, et les écritures passent par les fonctions serveur Vercel. Les tables Supabase sont protégées par RLS et accessibles uniquement par la clé serveur.

Si l’application d’authentification est perdue, un administrateur du projet Supabase doit supprimer le facteur TOTP de l’utilisateur dans **Authentication → Users**, puis l’utilisateur pourra configurer un nouveau facteur à sa prochaine connexion. Une configuration TOTP inachevée est remplacée au prochain essai de connexion.

## Développement local

Les fonctions API ne sont pas exécutées par `vite --host`. En production, Vercel doit utiliser la racine du dépôt comme **Root Directory**, avec `npm run build` comme commande de build et `dist` comme dossier de sortie. Les fichiers `api/**/*.ts` sont les fonctions serveur Vercel. Ajoutez les quatre variables Supabase/Admin ci-dessus pour l’environnement **Production**, puis redéployez. Si l’URL de déploiement est protégée par Vercel Authentication, utilisez le domaine de production public ou ajustez **Deployment Protection** : cette protection peut bloquer les appels `/api` depuis le navigateur.

Pour le développement local, utilisez l’outil Vercel CLI après avoir connecté le projet et configuré les variables locales, puis lancez `vercel dev`. Les secrets locaux peuvent être placés dans `.env.local` (fichier à ne pas committer).

L’éditeur admin gère les champs du profil, la formation, l’expérience, les projets, les certificats, les récompenses et la galerie en français et en anglais. Les images doivent pour le moment être référencées par URL publique. Les messages et commentaires reçus peuvent être consultés et supprimés depuis l’administration.
