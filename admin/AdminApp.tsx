import { FormEvent, useEffect, useState } from 'react';
import {
  Archive,
  Award,
  BookOpen,
  BriefcaseBusiness,
  Images,
  LogOut,
  Mail,
  MessageCircle,
  Save,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { getDefaultStore, PortfolioStoreData } from '../src/data/portfolioStore';

type Language = 'fr' | 'en';
type MfaStage = 'credentials' | 'enroll' | 'verify';
type ContentSection =
  | 'profile'
  | 'education'
  | 'experience'
  | 'projects'
  | 'certificates'
  | 'awards'
  | 'photos';
type AdminSection = ContentSection | 'messages' | 'comments';

interface AdminMessage {
  id: string;
  name: string;
  whatsapp: string;
  message: string;
  created_at: string;
  read: boolean;
}

interface AdminComment {
  id: string;
  name: string;
  message: string;
  date: string;
  avatar_url?: string | null;
}

const sections: Array<{
  id: AdminSection;
  label: string;
  icon: typeof UserRound;
}> = [
  { id: 'profile', label: 'Profil', icon: UserRound },
  { id: 'education', label: 'Formation', icon: BookOpen },
  { id: 'experience', label: 'Expérience', icon: BriefcaseBusiness },
  { id: 'projects', label: 'Projets', icon: Archive },
  { id: 'certificates', label: 'Certificats', icon: ShieldCheck },
  { id: 'awards', label: 'Récompenses', icon: Award },
  { id: 'photos', label: 'Galerie', icon: Images },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'comments', label: 'Commentaires', icon: MessageCircle },
];

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new Error(
      'Impossible de joindre /api. Vérifiez le domaine public, la protection Vercel et le déploiement des fonctions serveur.'
    );
  }
  if (!response.headers.get('content-type')?.includes('application/json')) {
    const responseUrl = new URL(response.url, window.location.href);
    if (response.redirected && responseUrl.hostname === 'vercel.com') {
      throw new Error('Ce déploiement est protégé par Vercel. Utilisez le domaine de production public.');
    }
    throw new Error(
      `L’API admin n’a pas répondu en JSON (HTTP ${response.status}). Vérifiez que les fonctions /api sont déployées et que le Root Directory Vercel contient le dossier api/.`
    );
  }
  const result = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    throw new Error(result.error ?? `Erreur de requête (${response.status}).`);
  }
  return result;
}

function isContentSection(section: AdminSection): section is ContentSection {
  return section !== 'messages' && section !== 'comments';
}

function currentValue(
  store: PortfolioStoreData,
  language: Language,
  section: ContentSection
): unknown {
  return language === 'fr' ? store[section] : store.english[section];
}

function sectionTitle(section: AdminSection): string {
  return sections.find((item) => item.id === section)?.label ?? 'Administration';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function fieldLabel(value: string): string {
  return value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/Url/g, 'URL')
    .replace(/^./, (letter) => letter.toUpperCase());
}

function emptyEntry(
  template: Record<string, unknown>,
  section: ContentSection,
  existing: unknown[]
) {
  const nextNumberId =
    Math.max(
      0,
      ...existing.flatMap((item) =>
        isRecord(item) && typeof item.id === 'number' ? [item.id] : []
      )
    ) + 1;
  return Object.fromEntries(
    Object.entries(template).map(([key, value]) => {
      if (key === 'id') {
        return [
          key,
          typeof value === 'number' ? nextNumberId : `${section}-${Date.now()}`,
        ];
      }
      if (Array.isArray(value)) return [key, []];
      if (typeof value === 'number') return [key, 0];
      if (typeof value === 'boolean') return [key, false];
      if (typeof value === 'string') return [key, ''];
      return [key, null];
    })
  );
}

export default function AdminApp() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaStage, setMfaStage] = useState<MfaStage>('credentials');
  const [factorId, setFactorId] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [section, setSection] = useState<AdminSection>('profile');
  const [language, setLanguage] = useState<Language>('fr');
  const [store, setStore] = useState<PortfolioStoreData>(() => getDefaultStore());
  const [editorValue, setEditorValue] = useState<unknown>(null);
  const [editorText, setEditorText] = useState('');
  const [advancedMode, setAdvancedMode] = useState(false);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const reload = async () => {
    const [portfolio, messageResult, commentResult] = await Promise.all([
      request<{ data: Partial<PortfolioStoreData> | null }>('/api/admin/portfolio'),
      request<{ messages: AdminMessage[] }>('/api/admin/messages'),
      request<{ comments: AdminComment[] }>('/api/admin/comments'),
    ]);
    if (!Array.isArray(messageResult.messages) || !Array.isArray(commentResult.comments)) {
      throw new Error('La réponse de l’API admin est invalide.');
    }
    if (portfolio.data) {
      const defaults = getDefaultStore();
      const next = {
        ...defaults,
        ...portfolio.data,
        english: {
          ...defaults.english,
          ...(portfolio.data.english ?? {}),
        },
      };
      setStore(next);
    } else {
      setStore(getDefaultStore());
    }
    setMessages(messageResult.messages);
    setComments(commentResult.comments);
  };

  useEffect(() => {
    document.title = 'Administration · ABDIAS_X404';
    request<{ authenticated: boolean }>('/api/admin/session')
      .then(async (session) => {
        if (!session.authenticated) throw new Error('Connexion requise.');
        await reload();
        setAuthenticated(true);
      })
      .catch((cause: unknown) => {
        if (cause instanceof Error && !cause.message.includes('Connexion requise')) {
          setError(cause.message);
        }
      })
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (isContentSection(section)) {
      const value = currentValue(store, language, section);
      setEditorValue(value);
      setEditorText(JSON.stringify(value, null, 2));
      setAdvancedMode(false);
    }
  }, [store, language, section]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const session = await request<{
        authenticated: boolean;
        stage?: 'enroll' | 'verify';
        factorId?: string;
        qrCode?: string;
        secret?: string;
      }>('/api/admin/session', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (session.authenticated) {
        setPassword('');
        await reload();
        setAuthenticated(true);
        return;
      }
      if (!session.factorId || !session.stage) {
        throw new Error('La réponse de connexion est invalide.');
      }
      setPassword('');
      setFactorId(session.factorId);
      setQrCode(session.qrCode ?? '');
      setSecret(session.secret ?? '');
      setVerificationCode('');
      setMfaStage(session.stage);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Connexion impossible.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyMfa = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const session = await request<{ authenticated: boolean }>('/api/admin/session', {
        method: 'POST',
        body: JSON.stringify({
          action: 'verify',
          factorId,
          code: verificationCode,
        }),
      });
      if (!session.authenticated) throw new Error('La double authentification n’a pas été confirmée.');
      setVerificationCode('');
      await reload();
      setAuthenticated(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Vérification impossible.');
    } finally {
      setBusy(false);
    }
  };

  const cancelMfa = async () => {
    try {
      await request('/api/admin/session', { method: 'DELETE' });
      setMfaStage('credentials');
      setFactorId('');
      setQrCode('');
      setSecret('');
      setVerificationCode('');
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Annulation impossible.');
    }
  };

  const handleLogout = async () => {
    try {
      await request('/api/admin/session', { method: 'DELETE' });
      setAuthenticated(false);
      setStore(getDefaultStore());
      setMfaStage('credentials');
      setFactorId('');
      setQrCode('');
      setSecret('');
      setVerificationCode('');
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Déconnexion impossible.');
    }
  };

  const saveContent = async () => {
    if (!isContentSection(section)) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const parsed: unknown = advancedMode ? JSON.parse(editorText) : editorValue;
      if (section === 'profile') {
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('Le profil doit être un objet JSON.');
        }
      } else if (!Array.isArray(parsed)) {
        throw new Error('Cette section doit contenir une liste JSON.');
      }

      const next: PortfolioStoreData =
        language === 'fr'
          ? { ...store, [section]: parsed } as PortfolioStoreData
          : {
              ...store,
              english: { ...store.english, [section]: parsed },
            };
      const data = {
        profile: next.profile,
        education: next.education,
        experience: next.experience,
        projects: next.projects,
        certificates: next.certificates,
        awards: next.awards,
        photos: next.photos,
        english: next.english,
      };
      await request('/api/admin/portfolio', {
        method: 'PUT',
        body: JSON.stringify({ data }),
      });
      setStore(next);
      setNotice('Modifications enregistrées et publiées sur le site.');
      setAdvancedMode(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Enregistrement impossible.');
    } finally {
      setBusy(false);
    }
  };

  const updateMessage = async (id: string, action: 'read' | 'delete') => {
    setBusy(true);
    setError(null);
    try {
      await request('/api/admin/messages', {
        method: action === 'delete' ? 'DELETE' : 'PATCH',
        body: JSON.stringify(action === 'delete' ? { id } : { id, read: true }),
      });
      await reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Action impossible.');
    } finally {
      setBusy(false);
    }
  };

  const deleteComment = async (id: string) => {
    setBusy(true);
    setError(null);
    try {
      await request('/api/admin/comments', {
        method: 'DELETE',
        body: JSON.stringify({ id }),
      });
      setComments((previous) => previous.filter((comment) => comment.id !== id));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Suppression impossible.');
    } finally {
      setBusy(false);
    }
  };

  if (checking) {
    return (
      <main className="min-h-screen bg-slate-950 text-white grid place-items-center">
        <p className="text-sm text-slate-400">Vérification de la session…</p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="admin-scroll-container bg-[radial-gradient(ellipse_at_top,_#1e3a8a_0%,_#0f172a_45%,_#020617_100%)] px-4 py-10 text-white flex justify-center">
        <form
          onSubmit={mfaStage === 'credentials' ? handleLogin : handleVerifyMfa}
          className="my-auto w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/90 p-7 shadow-2xl sm:p-9"
        >
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-300">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">
            ABDIAS_X404
          </p>
          <h1 className="mt-2 text-3xl font-bold">Administration</h1>
          {mfaStage === 'credentials' ? (
            <>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Connectez-vous avec le compte administrateur Supabase autorisé.
              </p>
              <label className="mt-7 block text-sm font-medium text-slate-300" htmlFor="admin-email">
                Adresse e-mail
              </label>
              <input
                id="admin-email"
                autoComplete="username"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />
              <label className="mt-4 block text-sm font-medium text-slate-300" htmlFor="admin-password">
                Mot de passe
              </label>
              <input
                id="admin-password"
                autoComplete="current-password"
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />
            </>
          ) : (
            <>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {mfaStage === 'enroll'
                  ? 'Scannez ce QR code avec votre application d’authentification, puis saisissez le code généré.'
                  : 'Saisissez le code à six chiffres affiché dans votre application d’authentification.'}
              </p>
              {mfaStage === 'enroll' && qrCode && (
                <div className="mt-6 rounded-xl bg-white p-4 text-center">
                  <img className="mx-auto max-h-56 max-w-full" src={qrCode} alt="QR code TOTP" />
                </div>
              )}
              {mfaStage === 'enroll' && secret && (
                <p className="mt-4 break-all text-xs text-slate-400">
                  Si vous ne pouvez pas scanner le QR code, saisissez cette clé dans l’application :{' '}
                  <code className="select-all text-slate-200">{secret}</code>
                </p>
              )}
              <label className="mt-6 block text-sm font-medium text-slate-300" htmlFor="admin-totp">
                Code de vérification
              </label>
              <input
                id="admin-totp"
                autoComplete="one-time-code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                type="text"
                required
                value={verificationCode}
                onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, ''))}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center font-mono tracking-[0.4em] text-white outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />
            </>
          )}
          {error && (
            <p role="alert" className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-wait disabled:opacity-60"
          >
            {busy
              ? 'Vérification…'
              : mfaStage === 'credentials'
                ? 'Se connecter'
                : mfaStage === 'enroll'
                  ? 'Activer la double authentification'
                  : 'Vérifier le code'}
          </button>
          {mfaStage !== 'credentials' && (
            <button
              type="button"
              onClick={() => void cancelMfa()}
              className="mt-3 w-full rounded-xl border border-slate-700 px-4 py-3 text-sm text-slate-300 transition hover:bg-white/5"
            >
              Annuler
            </button>
          )}
          <a href="/" className="mt-5 block text-center text-sm text-slate-400 hover:text-white">
            Retour au portfolio
          </a>
        </form>
      </main>
    );
  }

  return (
    <div className="admin-scroll-container bg-slate-950 text-slate-100 lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-white/10 bg-slate-900/80 p-4 lg:min-h-screen lg:border-b-0 lg:border-r lg:p-5">
        <div className="flex items-center justify-between lg:block">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500/15 text-blue-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <div className="font-bold">ABDIAS_X404</div>
              <div className="text-xs text-slate-400">Espace administrateur</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
          >
            <LogOut className="h-4 w-4" /> Quitter
          </button>
        </div>
        <nav className="mt-5 flex gap-2 overflow-x-auto pb-1 lg:mt-8 lg:block lg:space-y-1">
          {sections.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setSection(id);
                setError(null);
                setNotice(null);
              }}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition lg:w-full ${
                section === id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
              {id === 'messages' && messages.some((message) => !message.read) && (
                <span className="ml-auto h-2 w-2 rounded-full bg-amber-400" />
              )}
            </button>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="mt-8 hidden w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-400 hover:bg-white/5 hover:text-white lg:flex"
        >
          <LogOut className="h-4 w-4" /> Déconnexion
        </button>
      </aside>

      <main className="min-w-0 p-4 sm:p-7 lg:p-10">
        <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">
              Tableau de bord
            </p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{sectionTitle(section)}</h1>
          </div>
          <a href="/" className="text-sm text-slate-400 hover:text-white">
            Voir le site →
          </a>
        </header>

        {error && (
          <p role="alert" className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            {notice}
          </p>
        )}

        {isContentSection(section) && (
          <section className="max-w-5xl rounded-2xl border border-white/10 bg-slate-900/70 p-4 shadow-xl sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Contenu du site</h2>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Modifiez les champs JSON pour ajouter, modifier ou supprimer les éléments de cette section.
                  Utilisez une URL d’image publique pour les photos.
                </p>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-300">
                Langue
                <select
                  value={language}
                  onChange={(event) => setLanguage(event.target.value as Language)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                >
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                </select>
              </label>
            </div>
            {advancedMode ? (
              <textarea
                aria-label={`JSON ${sectionTitle(section)} en ${language}`}
                spellCheck={false}
                value={editorText}
                onChange={(event) => setEditorText(event.target.value)}
                className="min-h-[55vh] w-full resize-y rounded-xl border border-slate-700 bg-slate-950 p-4 font-mono text-xs leading-6 text-emerald-100 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 sm:text-sm"
              />
            ) : section === 'profile' && isRecord(editorValue) ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {Object.entries(editorValue).map(([key, value]) => (
                  <label key={key} className="block text-xs font-medium text-slate-300">
                    {fieldLabel(key)}
                    {typeof value === 'string' && (key === 'bio' || key.toLowerCase().includes('description')) ? (
                      <textarea
                        rows={5}
                        value={value}
                        onChange={(event) =>
                          setEditorValue({ ...editorValue, [key]: event.target.value })
                        }
                        className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-400"
                      />
                    ) : (
                      <input
                        type={typeof value === 'number' ? 'number' : 'text'}
                        value={String(value ?? '')}
                        onChange={(event) =>
                          setEditorValue({
                            ...editorValue,
                            [key]: typeof value === 'number' ? Number(event.target.value) : event.target.value,
                          })
                        }
                        className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-400"
                      />
                    )}
                  </label>
                ))}
              </div>
            ) : Array.isArray(editorValue) ? (
              <div className="space-y-4">
                {editorValue.map((item, index) => {
                  if (!isRecord(item)) return null;
                  return (
                    <article
                      key={typeof item.id === 'string' || typeof item.id === 'number' ? item.id : index}
                      className="rounded-xl border border-white/10 bg-slate-950/60 p-4 sm:p-5"
                    >
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <h3 className="font-semibold">{fieldLabel(section)} #{index + 1}</h3>
                        <button
                          type="button"
                          onClick={() =>
                            setEditorValue(editorValue.filter((_, itemIndex) => itemIndex !== index))
                          }
                          className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-200 hover:bg-red-500/10"
                        >
                          Retirer
                        </button>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {Object.entries(item).map(([key, value]) => (
                          <label key={key} className="block text-xs font-medium text-slate-300">
                            {fieldLabel(key)}
                            {Array.isArray(value) && value.every((part) => typeof part === 'string') ? (
                              <textarea
                                rows={3}
                                value={value.join('\n')}
                                onChange={(event) => {
                                  const next = [...editorValue];
                                  next[index] = {
                                    ...item,
                                    [key]: event.target.value.split('\n').filter(Boolean),
                                  };
                                  setEditorValue(next);
                                }}
                                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 font-mono text-xs text-white outline-none focus:border-blue-400"
                              />
                            ) : typeof value === 'string' &&
                              ['description', 'longDescription', 'caption', 'meta'].includes(key) ? (
                              <textarea
                                rows={4}
                                value={value}
                                onChange={(event) => {
                                  const next = [...editorValue];
                                  next[index] = { ...item, [key]: event.target.value };
                                  setEditorValue(next);
                                }}
                                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-400"
                              />
                            ) : typeof value === 'boolean' ? (
                              <input
                                type="checkbox"
                                checked={value}
                                onChange={(event) => {
                                  const next = [...editorValue];
                                  next[index] = { ...item, [key]: event.target.checked };
                                  setEditorValue(next);
                                }}
                                className="ml-3 mt-3 accent-blue-500"
                              />
                            ) : (
                              <input
                                type={typeof value === 'number' ? 'number' : 'text'}
                                value={String(value ?? '')}
                                onChange={(event) => {
                                  const next = [...editorValue];
                                  next[index] = {
                                    ...item,
                                    [key]: typeof value === 'number' ? Number(event.target.value) : event.target.value,
                                  };
                                  setEditorValue(next);
                                }}
                                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-400"
                              />
                            )}
                          </label>
                        ))}
                      </div>
                    </article>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    const template = editorValue.find(isRecord);
                    if (!template) {
                      setError('Impossible de créer un élément : aucun modèle disponible.');
                      return;
                    }
                    setEditorValue([
                      ...editorValue,
                      emptyEntry(template, section, editorValue),
                    ]);
                  }}
                  className="rounded-xl border border-dashed border-blue-400/40 px-4 py-3 text-sm font-medium text-blue-200 hover:bg-blue-500/10"
                >
                  + Ajouter un élément
                </button>
              </div>
            ) : (
              <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
                Aucun contenu éditable dans cette section.
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  if (advancedMode) {
                    try {
                      setEditorValue(JSON.parse(editorText));
                      setAdvancedMode(false);
                      setError(null);
                    } catch {
                      setError('Le JSON n’est pas valide.');
                    }
                  } else {
                    setEditorText(JSON.stringify(editorValue, null, 2));
                    setAdvancedMode(true);
                  }
                }}
                className="text-xs text-slate-400 underline underline-offset-4 hover:text-white"
              >
                {advancedMode ? 'Revenir aux champs' : 'Mode JSON avancé'}
              </button>
              <div className="flex items-center gap-3">
                <span className="hidden text-xs text-slate-500 sm:inline">
                  Publié pour tous les visiteurs
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void saveContent()}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold hover:bg-blue-500 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {busy ? 'Enregistrement…' : 'Enregistrer et publier'}
                </button>
              </div>
            </div>
          </section>
        )}

        {section === 'messages' && (
          <section className="max-w-5xl space-y-3">
            {messages.length === 0 && (
              <p className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 text-sm text-slate-400">
                Aucun message reçu.
              </p>
            )}
            {messages.map((message) => (
              <article key={message.id} className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{message.name}</h2>
                    <p className="mt-1 text-sm text-blue-300">WhatsApp : {message.whatsapp}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(message.created_at).toLocaleString()}
                      {!message.read && <span className="ml-2 text-amber-300">· Non lu</span>}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {!message.read && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void updateMessage(message.id, 'read')}
                        className="rounded-lg border border-white/10 px-3 py-2 text-xs hover:bg-white/5"
                      >
                        Marquer lu
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void updateMessage(message.id, 'delete')}
                      className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-200 hover:bg-red-500/10"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-300">
                  {message.message}
                </p>
              </article>
            ))}
          </section>
        )}

        {section === 'comments' && (
          <section className="max-w-5xl space-y-3">
            {comments.length === 0 && (
              <p className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 text-sm text-slate-400">
                Aucun commentaire reçu.
              </p>
            )}
            {comments.map((comment) => (
              <article key={comment.id} className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-semibold">{comment.name}</h2>
                    <p className="mt-1 text-xs text-slate-500">{comment.date}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void deleteComment(comment.id)}
                    className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-200 hover:bg-red-500/10"
                  >
                    Supprimer
                  </button>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-300">
                  {comment.message}
                </p>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
