import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Archive,
  Award,
  Bell,
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  Clock3,
  Code2,
  Folder,
  FolderKanban,
  GraduationCap,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  MessageSquareText,
  Plus,
  Search,
  Save,
  Settings,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { getDefaultStore, PortfolioStoreData } from '../src/data/portfolioStore';
import { SITE_IMAGES } from '../src/data/siteImages';
import './admin.css';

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
type AdminSection = ContentSection | 'messages' | 'comments' | 'dashboard';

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

const sidebarItems: Array<{
  id: string;
  label: string;
  section: AdminSection;
  icon: typeof UserRound;
  group: 'main' | 'content' | 'admin';
}> = [
  { id: 'dashboard', label: 'Tableau de bord', section: 'dashboard', icon: LayoutDashboard, group: 'main' },
  { id: 'projects', label: 'Projets', section: 'projects', icon: FolderKanban, group: 'main' },
  { id: 'education', label: 'Formations', section: 'education', icon: GraduationCap, group: 'main' },
  { id: 'experience', label: 'Expériences', section: 'experience', icon: BriefcaseBusiness, group: 'main' },
  { id: 'messages', label: 'Messages', section: 'messages', icon: Mail, group: 'main' },
  { id: 'profile', label: 'Profil', section: 'profile', icon: UserRound, group: 'content' },
  { id: 'certificates', label: 'Certificats', section: 'certificates', icon: ShieldCheck, group: 'content' },
  { id: 'awards', label: 'Récompenses', section: 'awards', icon: Award, group: 'content' },
  { id: 'photos', label: 'Galerie', section: 'photos', icon: Images, group: 'content' },
  { id: 'comments', label: 'Commentaires', section: 'comments', icon: MessageCircle, group: 'content' },
  { id: 'settings', label: 'Paramètres', section: 'profile', icon: Settings, group: 'admin' },
  { id: 'security', label: 'Sécurité', section: 'dashboard', icon: ShieldCheck, group: 'admin' },
];

const chartValues = [2, 6, 9, 10, 14, 11, 9];
const chartLabels = ['11/12', '12/12', '13/12', '14/12', '15/12', '16/12', '17/12'];

function Sparkline({ color, values }: { color: string; values: number[] }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100;
      const y = 42 - ((value - min) / (max - min || 1)) * 34;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg className="sparkline" viewBox="0 0 100 48" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function activityTime(value?: string): string {
  if (!value) return 'Contenu publié';
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return value;
  const hours = Math.max(0, Math.floor((Date.now() - date.getTime()) / 3_600_000));
  if (hours < 1) return 'À l’instant';
  if (hours < 24) return `Il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  return `Il y a ${days} j`;
}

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
  return (
    section !== 'messages' &&
    section !== 'comments' &&
    section !== 'dashboard'
  );
}

function currentValue(
  store: PortfolioStoreData,
  language: Language,
  section: ContentSection
): unknown {
  return language === 'fr' ? store[section] : store.english[section];
}

function sectionTitle(section: AdminSection): string {
  if (section === 'dashboard') return 'Tableau de bord';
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
  const [section, setSection] = useState<AdminSection>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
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

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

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

  const goToSection = (nextSection: AdminSection) => {
    setSection(nextSection);
    setError(null);
    setNotice(null);
    setSidebarOpen(false);
  };
  const unreadMessageCount = messages.filter((message) => !message.read).length;
  const activityItems: Array<{
    id: string;
    type: 'message' | 'comment' | 'project' | 'education';
    title: string;
    detail: string;
    time: string;
  }> = [
    ...messages.slice(0, 2).map((message) => ({
      id: `message-${message.id}`,
      type: 'message' as const,
      title: `Message de ${message.name}`,
      detail: message.message,
      time: activityTime(message.created_at),
    })),
    ...comments.slice(0, 2).map((comment) => ({
      id: `comment-${comment.id}`,
      type: 'comment' as const,
      title: `Commentaire de ${comment.name}`,
      detail: comment.message,
      time: activityTime(comment.date),
    })),
  ].slice(0, 4);
  if (activityItems.length < 4) {
    activityItems.push({
      id: 'projects-summary',
      type: 'project',
      title: `${store.projects.length} projets dans le portfolio`,
      detail: 'Contenu publié sur votre site',
      time: 'Projets',
    });
  }
  if (activityItems.length < 4) {
    activityItems.push({
      id: 'education-summary',
      type: 'education',
      title: `${store.education.length} formations renseignées`,
      detail: 'Contenu publié sur votre site',
      time: 'Formations',
    });
  }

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
    <div className={`admin-shell admin-scroll-container${sidebarOpen ? ' is-sidebar-open' : ''}`}>
      <button
        type="button"
        className="admin-mobile-overlay"
        aria-label="Fermer le menu"
        onClick={() => setSidebarOpen(false)}
      />
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-mark">
            <ShieldCheck className="h-8 w-8" />
          </span>
          <span className="admin-brand-name text-sm font-bold tracking-wide">ABDIAS_X404</span>
          <span className="admin-brand-subtitle text-[11px] text-slate-400">Admin Panel</span>
        </div>
        <nav className="admin-sidebar-nav" aria-label="Navigation de l’administration">
          {(['main', 'content', 'admin'] as const).map((group) => (
            <div key={group} className="mb-2">
              <p className="admin-sidebar-group-label mb-2 px-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                {group === 'main' ? 'Menu' : group === 'content' ? 'Contenu du site' : 'Administration'}
              </p>
              <div className="space-y-1">
                {sidebarItems.filter((item) => item.group === group).map(({ id, label, section: target, icon: Icon }) => {
                  const active = id === (section === 'dashboard' ? 'dashboard' : section);
                  return (
                    <button
                      key={id}
                      type="button"
                      title={label}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => {
                        goToSection(target);
                        if (id === 'security') {
                          requestAnimationFrame(() =>
                            document.getElementById('admin-security-card')?.scrollIntoView({ behavior: 'smooth' })
                          );
                        }
                      }}
                      className="admin-sidebar-link text-xs font-medium"
                    >
                      <Icon className="h-[17px] w-[17px] shrink-0" />
                      <span className="admin-nav-label flex-1">{label}</span>
                      {id === 'messages' && unreadMessageCount > 0 && (
                        <span className="admin-nav-badge rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                          {unreadMessageCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <ShieldCheck className="mx-auto mb-2 h-5 w-5 text-violet-400" />
          <p className="text-[11px] font-semibold text-slate-100">Portfolio Sécurisé</p>
          <p className="admin-sidebar-footer-copy mt-1 text-[9px] leading-4 text-slate-400">
            Accès réservé à l’administrateur
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="admin-sidebar-link mb-4 mx-3 !w-auto text-xs font-medium text-slate-400 hover:text-white"
        >
          <LogOut className="h-[17px] w-[17px] shrink-0" />
          <span className="admin-nav-label">Déconnexion</span>
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-hamburger"
            aria-label="Ouvrir le menu"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <label className="admin-search">
            <Search className="h-4 w-4 shrink-0" />
            <input
              ref={searchRef}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' || !searchQuery.trim()) return;
                const match = sidebarItems.find((item) =>
                  item.label.toLocaleLowerCase('fr').includes(searchQuery.trim().toLocaleLowerCase('fr'))
                );
                if (match) goToSection(match.section);
              }}
              placeholder="Rechercher..."
              aria-label="Rechercher une section"
            />
            <kbd className="hidden shrink-0 rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-slate-500 sm:inline">
              Ctrl + K
            </kbd>
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => goToSection('messages')}
              aria-label={unreadMessageCount ? `${unreadMessageCount} messages non lus` : 'Messages'}
              className="relative grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition hover:bg-white/[0.08]"
            >
              <Bell className="h-[17px] w-[17px]" />
              {unreadMessageCount > 0 && (
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-red-500" />
              )}
            </button>
            <button
              type="button"
              onClick={() => goToSection('profile')}
              className="flex items-center gap-2 text-left"
            >
              <img
                src={SITE_IMAGES.profileAvatar}
                alt=""
                className="h-9 w-9 rounded-full border border-violet-500 object-cover"
              />
              <span className="admin-topbar-user-name">
                <span className="block text-xs font-semibold">ABDIAS_X404</span>
                <span className="block text-[10px] text-slate-400">Administrateur</span>
              </span>
              <ChevronDown className="admin-topbar-user-name h-3.5 w-3.5 text-slate-500" />
            </button>
          </div>
        </header>

        <div className="admin-content">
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

          {section === 'dashboard' ? (
            <section aria-label="Tableau de bord" className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
                    Espace d’administration
                  </p>
                  <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                    👋 Bonjour, ABDIAS_X404 !
                  </h1>
                  <p className="mt-1 text-sm text-slate-400">
                    Bienvenue sur votre espace d’administration
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-300">
                  <CalendarDays className="h-4 w-4 text-violet-300" />
                  {new Intl.DateTimeFormat('fr-FR', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  }).format(new Date())}
                </div>
              </div>

              <div className="admin-stats-grid">
                {[
                  {
                    label: 'Projets total',
                    value: store.projects.length,
                    detail: 'Dans le portfolio',
                    icon: Folder,
                    color: 'admin-stat-purple',
                    iconColor: 'text-violet-300',
                    line: '#a78bfa',
                    values: [2, 4, 3, 5, 4, 7],
                  },
                  {
                    label: 'Formations',
                    value: store.education.length,
                    detail: 'Parcours renseigné',
                    icon: GraduationCap,
                    color: 'admin-stat-blue',
                    iconColor: 'text-sky-300',
                    line: '#38bdf8',
                    values: [1, 2, 2, 4, 3, 5],
                  },
                  {
                    label: 'Messages',
                    value: messages.length,
                    detail: unreadMessageCount ? `${unreadMessageCount} non lu${unreadMessageCount > 1 ? 's' : ''}` : 'Boîte de réception',
                    icon: MessageSquareText,
                    color: 'admin-stat-pink',
                    iconColor: 'text-pink-300',
                    line: '#f472b6',
                    values: [1, 3, 2, 5, 4, 6],
                  },
                  {
                    label: 'Sécurité',
                    value: 'OK',
                    detail: 'Session administrateur',
                    icon: ShieldCheck,
                    color: 'admin-stat-green',
                    iconColor: 'text-emerald-300',
                    line: '#34d399',
                    values: [3, 4, 3, 5, 4, 6],
                  },
                ].map(({ label, value, detail, icon: Icon, color, iconColor, line, values }) => (
                  <article
                    key={label}
                    id={label === 'Sécurité' ? 'admin-security-card' : undefined}
                    className={`admin-stat-card ${color}`}
                  >
                    <div className="relative z-10 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-medium text-slate-400">{label}</p>
                        <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
                        <p className="mt-1 truncate text-[10px] text-slate-500">{detail}</p>
                      </div>
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.06] ${iconColor}`}>
                        <Icon className="h-[18px] w-[18px]" />
                      </span>
                    </div>
                    <Sparkline color={line} values={values} />
                  </article>
                ))}
              </div>

              <div className="admin-dashboard-grid">
                <section className="admin-panel p-4 sm:p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold">Statistiques</h2>
                      <p className="mt-1 text-[11px] text-slate-500">Activité des 7 derniers jours</p>
                    </div>
                    <span className="rounded-lg border border-white/10 px-2.5 py-1.5 text-[10px] text-slate-400">
                      11/12 — 17/12
                    </span>
                  </div>
                  <svg
                    className="admin-chart"
                    viewBox="0 0 560 210"
                    role="img"
                    aria-label="Graphique d’activité sur sept jours"
                  >
                    <defs>
                      <linearGradient id="adminChartFill" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity=".32" />
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {[0, 5, 10, 15].map((value) => {
                      const y = 160 - value * 9.2;
                      return (
                        <g key={value}>
                          <line x1="42" x2="550" y1={y} y2={y} stroke="rgba(167,139,250,.12)" strokeDasharray="3 5" />
                          <text x="0" y={y + 4}>{value}</text>
                        </g>
                      );
                    })}
                    <path
                      d={`M ${chartValues.map((value, index) => `${42 + index * 82},${160 - value * 9.2}`).join(' L ')} L 534,160 L 42,160 Z`}
                      fill="url(#adminChartFill)"
                    />
                    <path
                      d={`M ${chartValues.map((value, index) => `${42 + index * 82},${160 - value * 9.2}`).join(' L ')}`}
                      fill="none"
                      stroke="#a78bfa"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {chartValues.map((value, index) => (
                      <circle
                        key={chartLabels[index]}
                        cx={42 + index * 82}
                        cy={160 - value * 9.2}
                        r="3.5"
                        fill="#c4b5fd"
                        stroke="#17112f"
                        strokeWidth="2"
                      />
                    ))}
                    {chartLabels.map((label, index) => (
                      <text key={label} x={42 + index * 82} y="190" textAnchor="middle">{label}</text>
                    ))}
                  </svg>
                </section>

                <section className="admin-panel p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold">Actions rapides</h2>
                      <p className="mt-1 text-[11px] text-slate-500">Accès direct à vos outils</p>
                    </div>
                    <Activity className="h-4 w-4 text-violet-300" />
                  </div>
                  <div className="admin-quick-actions">
                    {[
                      { label: 'Ajouter un projet', icon: Plus, section: 'projects' as const, tone: 'text-violet-300' },
                      { label: 'Ajouter une formation', icon: BookOpen, section: 'education' as const, tone: 'text-sky-300' },
                      { label: 'Gérer les paramètres', icon: Settings, section: 'profile' as const, tone: 'text-pink-300' },
                    ].map(({ label, icon: Icon, section: target, tone }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => goToSection(target)}
                        className="flex min-h-[76px] items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3 text-left transition hover:border-violet-400/30 hover:bg-violet-500/[0.07]"
                      >
                        <Icon className={`h-4 w-4 shrink-0 ${tone}`} />
                        <span className="text-[11px] font-medium leading-4">{label}</span>
                        <ArrowRight className="ml-auto h-3.5 w-3.5 shrink-0 text-slate-600" />
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => document.getElementById('admin-activity')?.scrollIntoView({ behavior: 'smooth' })}
                      className="flex min-h-[76px] items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3 text-left transition hover:border-violet-400/30 hover:bg-violet-500/[0.07]"
                    >
                      <Clock3 className="h-4 w-4 shrink-0 text-emerald-300" />
                      <span className="text-[11px] font-medium leading-4">Voir les logs</span>
                      <ArrowRight className="ml-auto h-3.5 w-3.5 shrink-0 text-slate-600" />
                    </button>
                  </div>
                </section>
              </div>

              <div className="admin-dashboard-lower">
                <section id="admin-activity" className="admin-panel p-4 sm:p-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold">Dernières activités</h2>
                      <p className="mt-1 text-[11px] text-slate-500">Messages, commentaires et contenu du site</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToSection(messages.length ? 'messages' : 'comments')}
                      className="text-[11px] font-medium text-violet-300 hover:text-violet-200"
                    >
                      Voir tout
                    </button>
                  </div>
                  <div>
                    {activityItems.map((item) => {
                      const Icon = item.type === 'message'
                        ? Mail
                        : item.type === 'comment'
                          ? MessageCircle
                          : item.type === 'project'
                            ? FolderKanban
                            : GraduationCap;
                      const tone = item.type === 'message'
                        ? 'text-pink-300 bg-pink-400/10'
                        : item.type === 'comment'
                          ? 'text-violet-300 bg-violet-400/10'
                          : item.type === 'project'
                            ? 'text-sky-300 bg-sky-400/10'
                            : 'text-emerald-300 bg-emerald-400/10';
                      return (
                        <article key={item.id} className="admin-activity-row flex items-center gap-3 py-3">
                          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone}`}>
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium">{item.title}</p>
                            <p className="mt-1 truncate text-[10px] text-slate-500">{item.detail}</p>
                          </div>
                          <span className="shrink-0 text-[9px] text-slate-500">{item.time}</span>
                        </article>
                      );
                    })}
                  </div>
                </section>

                <section className="admin-panel admin-profile-card flex flex-col items-center justify-center p-5 text-center sm:p-6">
                  <span className="rounded-full border-2 border-violet-500 p-1 shadow-[0_0_26px_rgba(124,58,237,.25)]">
                    <img
                      src={SITE_IMAGES.profileAvatar}
                      alt="Portrait d’Abdias"
                      className="h-[76px] w-[76px] rounded-full object-cover"
                    />
                  </span>
                  <h2 className="mt-3 text-base font-bold">ABDIAS_X404</h2>
                  <p className="mt-1 text-xs text-slate-400">Administrateur</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/15 bg-emerald-400/[0.08] px-2.5 py-1 text-[10px] font-medium text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    En ligne
                  </span>
                  <div className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-violet-400/20 bg-violet-500/[0.08] px-3 py-3 text-[10px] font-semibold tracking-wide text-violet-200">
                    <Code2 className="h-4 w-4" />
                    Développer. Innover. Sécuriser.
                  </div>
                  <a href="/" className="mt-4 text-[11px] text-slate-500 transition hover:text-violet-300">
                    Voir le portfolio <ArrowRight className="ml-1 inline h-3 w-3" />
                  </a>
                </section>
              </div>
            </section>
          ) : (
            <>
              <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-300">
                    ABDIAS_X404 · Administration
                  </p>
                  <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{sectionTitle(section)}</h1>
                </div>
                <a href="/" className="text-xs text-slate-400 transition hover:text-white">
                  Voir le site →
                </a>
              </header>

        {isContentSection(section) && (
          <section className="admin-workspace max-w-5xl p-4 sm:p-6">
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
              <p className="admin-workspace p-6 text-sm text-slate-400">
                Aucun message reçu.
              </p>
            )}
            {messages.map((message) => (
              <article key={message.id} className="admin-workspace p-5">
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
              <p className="admin-workspace p-6 text-sm text-slate-400">
                Aucun commentaire reçu.
              </p>
            )}
            {comments.map((comment) => (
              <article key={comment.id} className="admin-workspace p-5">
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
            </>
          )}
        </div>
      </main>
    </div>
  );
}
