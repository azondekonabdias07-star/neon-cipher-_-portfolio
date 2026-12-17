import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ExternalLink,
  FolderKanban,
  Github,
  Trophy,
} from 'lucide-react';
import {
  AwardItem,
  CertificateItem,
  ProjectItem,
  UserProfile,
} from '../data/portfolioData';
import { Language, TRANSLATIONS } from '../data/i18n';
import {
  AwardCardPreview,
  CertificateCardPreview,
  PortfolioTab,
  ProjectThumbnail,
} from './PortfolioSection';

export type PortfolioPageRoute =
  | { kind: 'category'; tab: PortfolioTab }
  | { kind: 'project'; project: ProjectItem }
  | { kind: 'certificate'; cert: CertificateItem }
  | { kind: 'award'; award: AwardItem };

interface PortfolioPageProps {
  route: PortfolioPageRoute;
  profile: UserProfile;
  projects: ProjectItem[];
  certificates: CertificateItem[];
  awards: AwardItem[];
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onBack: () => void;
  onNavigateRoute: (route: PortfolioPageRoute) => void;
}

export const PortfolioPage: React.FC<PortfolioPageProps> = ({
  route,
  profile,
  projects,
  certificates,
  awards,
  lang,
  onChangeLang,
  onBack,
  onNavigateRoute,
}) => {
  const t = TRANSLATIONS[lang].page;
  const pt = TRANSLATIONS[lang].portfolio;

  const activeTab: PortfolioTab =
    route.kind === 'category'
      ? route.tab
      : route.kind === 'project'
        ? 'projects'
        : route.kind === 'certificate'
          ? 'certificates'
          : 'awards';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen w-full topo-light text-slate-900 flex flex-col"
    >
      {/* Top Page Bar (Clean 3-Zone Contract on Desktop, Balanced 2-Row on Mobile) */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/90">
        <div className="max-w-6xl mx-auto px-3 sm:px-8 py-2.5 md:py-0 md:h-16 flex flex-wrap md:flex-nowrap items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={onBack}
            className="order-1 inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.back}</span>
          </button>

          {/* Category Switcher Tabs */}
          <div
            role="tablist"
            aria-label={pt.ariaTabs}
            className="order-3 md:order-2 w-full md:w-auto flex md:inline-flex items-center justify-center gap-1 p-1 rounded-2xl bg-slate-100 border border-slate-200/80"
          >
            {(
              [
                { id: 'projects', label: pt.tabs.projects, icon: FolderKanban },
                { id: 'certificates', label: pt.tabs.certificates, icon: Award },
                { id: 'awards', label: pt.tabs.awards, icon: Trophy },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id && route.kind === 'category';
              return (
                <button
                  key={id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => onNavigateRoute({ kind: 'category', tab: id })}
                  className={`flex-1 md:flex-initial justify-center inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 rounded-xl text-[11px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive || (route.kind !== 'category' && activeTab === id)
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="order-2 md:order-3 flex items-center gap-3 shrink-0">
            <div
              role="group"
              aria-label="Language switcher"
              className="flex items-center gap-0.5 p-1 rounded-full bg-slate-100 border border-slate-200/80"
            >
              {(['fr', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  aria-pressed={lang === code}
                  className={`px-2 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
                    lang === code
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
            <span className="hidden lg:inline-block font-display font-bold text-sm text-slate-800 whitespace-nowrap">
              {profile.fullName} · {profile.displayName}
            </span>
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-16">
        {route.kind === 'category' && route.tab === 'projects' && (
          <div>
            <div className="mb-10">
              <p className="text-xs font-mono text-blue-600 uppercase tracking-wider mb-1">
                {projects.length} {t.projectsSub}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
                {pt.tabs.projects}
              </h1>
            </div>

            <div
              className={
                projects.length <= 4
                  ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
                  : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              }
            >
              {projects.map((project) => (
                <article
                  key={project.id}
                  className="group bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-video bg-slate-100 overflow-hidden border-b border-slate-100">
                    <ProjectThumbnail project={project} />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="text-xs font-medium text-slate-500 mb-1.5 flex items-center gap-1.5">
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{project.year}</span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900 mb-2">
                      {project.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed mb-5 flex-1">
                      {project.description}
                    </p>
                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => onNavigateRoute({ kind: 'project', project })}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>{pt.details}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-600 transition-colors"
                      >
                        <span>{pt.code}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {route.kind === 'category' && route.tab === 'certificates' && (
          <div>
            <div className="mb-10">
              <p className="text-xs font-mono text-blue-600 uppercase tracking-wider mb-1">
                {certificates.length} {t.certificatesSub}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
                {pt.tabs.certificates}
              </h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {certificates.map((cert) => (
                <article
                  key={cert.id}
                  className="group bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 p-4 flex flex-col"
                >
                  <CertificateCardPreview
                    cert={{ ...cert, recipient: `${profile.fullName} · ${profile.displayName}` }}
                    lang={lang}
                    onOpen={() =>
                      onNavigateRoute({
                        kind: 'certificate',
                        cert: { ...cert, recipient: `${profile.fullName} · ${profile.displayName}` },
                      })
                    }
                  />
                  <div className="pt-4 px-1 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="font-display font-bold text-sm text-slate-900 truncate">
                        {cert.title}
                      </h2>
                      <p className="text-xs text-slate-500 truncate">
                        {cert.issuer} · {cert.date}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigateRoute({
                          kind: 'certificate',
                          cert: { ...cert, recipient: `${profile.fullName} · ${profile.displayName}` },
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0 transition-colors"
                    >
                      <span>{pt.viewCertificate}</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {route.kind === 'category' && route.tab === 'awards' && (
          <div>
            <div className="mb-10">
              <p className="text-xs font-mono text-blue-600 uppercase tracking-wider mb-1">
                {awards.length} {t.awardsSub}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
                {pt.tabs.awards}
              </h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {awards.map((award) => (
                <article
                  key={award.id}
                  className="group bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 p-4 flex flex-col"
                >
                  <AwardCardPreview
                    award={{ ...award, recipient: `${profile.fullName} · ${profile.displayName}` }}
                    lang={lang}
                    onOpen={() =>
                      onNavigateRoute({
                        kind: 'award',
                        award: { ...award, recipient: `${profile.fullName} · ${profile.displayName}` },
                      })
                    }
                  />
                  <div className="pt-4 px-1 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="font-display font-bold text-sm text-slate-900 truncate">
                        {award.title}
                      </h2>
                      <p className="text-xs text-slate-500 truncate">
                        {award.event} · {award.year}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigateRoute({
                          kind: 'award',
                          award: { ...award, recipient: `${profile.fullName} · ${profile.displayName}` },
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0 transition-colors"
                    >
                      <span>{pt.viewAward}</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {route.kind === 'project' && (
          <div className="space-y-10">
            <button
              type="button"
              onClick={() => onNavigateRoute({ kind: 'category', tab: 'projects' })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-500 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.allProjects}</span>
            </button>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="aspect-video max-h-[540px] w-full bg-slate-100 border-b border-slate-200 overflow-hidden">
                <ProjectThumbnail project={route.project} />
              </div>
              <div className="p-6 sm:p-10 space-y-6">
                <div>
                  <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-2 mb-2">
                    <span className="text-blue-600 font-semibold">{route.project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{route.project.year}</span>
                    <span aria-hidden="true">·</span>
                    <span>{route.project.stack.join(' · ')}</span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
                    {route.project.title}
                  </h1>
                </div>

                <p className="text-base text-slate-700 leading-relaxed max-w-3xl">
                  {route.project.longDescription}
                </p>

                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    {t.highlightsTitle}
                  </h2>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {route.project.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
                  <a
                    href={route.project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{t.viewProject}</span>
                  </a>
                  <a
                    href={route.project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    <span>{t.sourceCode}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {route.kind === 'certificate' && (
          <div className="space-y-8 max-w-3xl mx-auto">
            <button
              type="button"
              onClick={() => onNavigateRoute({ kind: 'category', tab: 'certificates' })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-500 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.allCertificates}</span>
            </button>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-6">
              <div>
                <p className="text-xs font-mono text-blue-600 mb-1">
                  {route.cert.category} · {route.cert.date}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {route.cert.title}
                </h1>
              </div>

              <CertificateCardPreview
                cert={{ ...route.cert, recipient: `${profile.fullName} · ${profile.displayName}` }}
                lang={lang}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600 pt-3 border-t border-slate-100">
                <span>
                  {t.issuedBy} <strong className="text-slate-900">{route.cert.issuer}</strong>
                </span>
                <span className="font-mono text-xs tabular-nums">
                  {t.idLabel} {route.cert.credentialId}
                </span>
              </div>
            </div>
          </div>
        )}

        {route.kind === 'award' && (
          <div className="space-y-8 max-w-3xl mx-auto">
            <button
              type="button"
              onClick={() => onNavigateRoute({ kind: 'category', tab: 'awards' })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-500 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.allAwards}</span>
            </button>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-6">
              <div>
                <p className="text-xs font-mono text-blue-600 mb-1">
                  {route.award.rank} · {route.award.year}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {route.award.title}
                </h1>
              </div>

              <AwardCardPreview
                award={{ ...route.award, recipient: `${profile.fullName} · ${profile.displayName}` }}
                lang={lang}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600 pt-3 border-t border-slate-100">
                <span>
                  {t.eventLabel} <strong className="text-slate-900">{route.award.event}</strong>
                </span>
                <span className="font-mono text-xs tabular-nums">
                  {route.award.rank} · {route.award.year}
                </span>
              </div>
            </div>
          </div>
        )}
      </main>
    </motion.div>
  );
};
