import React, { useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import {
  FolderKanban,
  Award,
  Trophy,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
} from 'lucide-react';
import {
  UserProfile,
  ProjectItem,
  CertificateItem,
  AwardItem,
  CollagePhoto,
} from '../data/portfolioData';
import { Language, TRANSLATIONS } from '../data/i18n';

export type PortfolioTab = 'projects' | 'certificates' | 'awards';

interface PortfolioSectionProps {
  profile: UserProfile;
  projects: ProjectItem[];
  certificates: CertificateItem[];
  awards: AwardItem[];
  photos: CollagePhoto[];
  activeTab: PortfolioTab;
  lang: Language;
  onTabChange: (tab: PortfolioTab) => void;
  onOpenCategoryPage: (tab: PortfolioTab) => void;
  onSelectProject: (project: ProjectItem) => void;
  onSelectCertificate: (cert: CertificateItem) => void;
  onSelectAward: (award: AwardItem) => void;
  onSelectPhoto: (photo: CollagePhoto) => void;
}

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({
  profile,
  projects,
  certificates,
  awards,
  photos,
  activeTab,
  lang,
  onTabChange,
  onOpenCategoryPage,
  onSelectProject,
  onSelectCertificate,
  onSelectAward,
  onSelectPhoto,
}) => {
  const t = TRANSLATIONS[lang].portfolio;
  const [carouselIndex, setCarouselIndex] = useState<Record<PortfolioTab, number>>({
    projects: 0,
    certificates: 0,
    awards: 0,
  });

  const handleTabSwitch = (tab: PortfolioTab) => {
    onTabChange(tab);
  };

  const stepCarousel = (tab: PortfolioTab, total: number, delta: number) => {
    if (total <= 0) return;
    setCarouselIndex((prev) => {
      const next = (prev[tab] + delta + total) % total;
      return { ...prev, [tab]: next };
    });
  };

  const getVisibleItems = <T,>(items: T[], startIndex: number, count = 3): T[] => {
    if (items.length === 0) return [];
    const result: T[] = [];
    for (let i = 0; i < Math.min(count, items.length); i++) {
      result.push(items[(startIndex + i) % items.length]);
    }
    return result;
  };

  const currentIdx = carouselIndex[activeTab];

  // Video-exact scroll zoom portal (00:25 -> 00:27):
  // Leaving the folders, PORTFOLIO zooms massively toward the camera while dark topo transitions into the light page.
  const zoomPortalRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: portalProgress } = useScroll({
    target: zoomPortalRef,
    offset: ['start start', 'end end'],
  });

  const portfolioScale = useTransform(portalProgress, [0, 0.25, 0.72, 0.95], [0.9, 1.15, 6.2, 8.5]);
  const portfolioOpacity = useTransform(portalProgress, [0, 0.42, 0.74], [1, 1, 0]);
  const lightCurtainOpacity = useTransform(portalProgress, [0.35, 0.68], [0, 1]);
  const lightCurtainScale = useTransform(portalProgress, [0.35, 0.75], [0.92, 1]);

  // Video-exact scroll-linked choreography for scattered photo showcase (00:34 -> 00:35)
  const collageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: collageProgress } = useScroll({
    target: collageRef,
    offset: ['start end', 'center center'],
  });
  const collageSpread = useTransform(collageProgress, [0.1, 0.9], [0, 1]);

  return (
    <section id="portfolio" className="relative overflow-x-clip">
      {/* STAGE 1: Scroll-Zoom Portal Transition ("PORTFOLIO" zooms in & turns into light page, 00:25-00:27) */}
      <div ref={zoomPortalRef} className="relative h-[165vh] topo-dark">
        <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
          {/* Light topographic target page fading/scaling in through the zoom */}
          <motion.div
            style={{ opacity: lightCurtainOpacity, scale: lightCurtainScale }}
            className="absolute inset-0 topo-light pointer-events-none will-change-transform"
            aria-hidden="true"
          />

          {/* Giant PORTFOLIO Wordmark zooming forward through the viewport */}
          <motion.div
            style={{ scale: portfolioScale, opacity: portfolioOpacity }}
            className="absolute inset-0 z-20 flex items-center justify-center px-4 pointer-events-none select-none will-change-transform"
          >
            <h2 className="font-display font-black uppercase tracking-tighter text-white leading-[0.82] text-[clamp(2.5rem,14vw,13rem)] text-center whitespace-nowrap drop-shadow-[0_12px_40px_rgba(0,0,0,0.6)]">
              PORTFOLIO
            </h2>
          </motion.div>
        </div>
      </div>

      {/* STAGE 2: Dedicated Light-Topographic Showcase Page for Projects, Certificates, Awards (00:27-00:33) */}
      <div
        id="portfolio-showcase"
        className="topo-light text-slate-900 px-4 sm:px-8 border-t border-slate-200/70"
      >
        <div className="max-w-6xl mx-auto min-h-screen flex flex-col justify-center py-16 sm:py-24">
          {/* 3-Tab Segmented Switcher */}
          <div className="flex justify-center mb-8 sm:mb-12">
            <div
              role="tablist"
              aria-label={t.ariaTabs}
              className="max-w-full inline-flex items-center justify-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded-2xl bg-white border border-slate-200 shadow-sm"
            >
              {(
                [
                  { id: 'projects', label: t.tabs.projects, icon: FolderKanban },
                  { id: 'certificates', label: t.tabs.certificates, icon: Award },
                  { id: 'awards', label: t.tabs.awards, icon: Trophy },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    role="tab"
                    aria-selected={isActive}
                    type="button"
                    onClick={() => handleTabSwitch(id)}
                    className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 min-[380px]:px-3.5 sm:px-6 py-2 sm:py-2.5 rounded-xl text-[11px] min-[380px]:text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-[0_6px_18px_rgba(37,99,235,0.35)]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content Carousel */}
          <div className="relative">
            {/* Left Arrow */}
            <button
              type="button"
              aria-label={t.prevItem}
              onClick={() =>
                stepCarousel(
                  activeTab,
                  activeTab === 'projects'
                    ? projects.length
                    : activeTab === 'certificates'
                      ? certificates.length
                      : awards.length,
                  -1
                )
              }
              className="hidden md:flex absolute md:-left-3 lg:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-500 text-white items-center justify-center shadow-lg transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Right Arrow */}
            <button
              type="button"
              aria-label={t.nextItem}
              onClick={() =>
                stepCarousel(
                  activeTab,
                  activeTab === 'projects'
                    ? projects.length
                    : activeTab === 'certificates'
                      ? certificates.length
                      : awards.length,
                  1
                )
              }
              className="hidden md:flex absolute md:-right-3 lg:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-500 text-white items-center justify-center shadow-lg transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <AnimatePresence mode="wait">
              {activeTab === 'projects' && (
                <motion.div
                  key={`projects-${currentIdx}-${projects.length}-${lang}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 max-w-md mx-auto md:max-w-none [&>*:nth-child(3)]:md:col-span-2 [&>*:nth-child(3)]:md:max-w-md [&>*:nth-child(3)]:md:mx-auto [&>*:nth-child(3)]:md:w-full lg:[&>*:nth-child(3)]:col-span-1 lg:[&>*:nth-child(3)]:max-w-none"
                >
                  {getVisibleItems(projects, currentIdx, 3).map((project) => (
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
                        <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                          {project.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed mb-5 flex-1">
                          {project.description}
                        </p>
                        <div className="flex items-center justify-between pt-2">
                          <button
                            type="button"
                            onClick={() => onSelectProject(project)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                          >
                            <span>{t.details}</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-600 transition-colors"
                          >
                            <span>{t.code}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}
                </motion.div>
              )}

              {activeTab === 'certificates' && (
                <motion.div
                  key={`certificates-${currentIdx}-${lang}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 max-w-md mx-auto md:max-w-none [&>*:nth-child(3)]:md:col-span-2 [&>*:nth-child(3)]:md:max-w-md [&>*:nth-child(3)]:md:mx-auto [&>*:nth-child(3)]:md:w-full lg:[&>*:nth-child(3)]:col-span-1 lg:[&>*:nth-child(3)]:max-w-none"
                >
                  {getVisibleItems(certificates, currentIdx, 3).map((cert) => (
                    <article
                      key={cert.id}
                      className="group bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 p-4 flex flex-col"
                    >
                      <CertificateCardPreview
                        cert={{ ...cert, recipient: `${profile.fullName} · ${profile.displayName}` }}
                        lang={lang}
                        onOpen={() =>
                          onSelectCertificate({
                            ...cert,
                            recipient: `${profile.fullName} · ${profile.displayName}`,
                          })
                        }
                      />
                      <div className="pt-4 px-1 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-display font-bold text-sm text-slate-900 truncate">
                            {cert.title}
                          </h3>
                          <p className="text-xs text-slate-500 truncate">
                            {cert.issuer} · {cert.date}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onSelectCertificate({
                              ...cert,
                              recipient: `${profile.fullName} · ${profile.displayName}`,
                            })
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{t.viewCertificate}</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </motion.div>
              )}

              {activeTab === 'awards' && (
                <motion.div
                  key={`awards-${currentIdx}-${lang}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 max-w-md mx-auto md:max-w-none [&>*:nth-child(3)]:md:col-span-2 [&>*:nth-child(3)]:md:max-w-md [&>*:nth-child(3)]:md:mx-auto [&>*:nth-child(3)]:md:w-full lg:[&>*:nth-child(3)]:col-span-1 lg:[&>*:nth-child(3)]:max-w-none">
                    {getVisibleItems(awards, currentIdx, 3).map((award) => (
                      <article
                        key={award.id}
                        className="group bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 p-4 flex flex-col"
                      >
                        <AwardCardPreview
                          award={{ ...award, recipient: `${profile.fullName} · ${profile.displayName}` }}
                          lang={lang}
                          onOpen={() =>
                            onSelectAward({
                              ...award,
                              recipient: `${profile.fullName} · ${profile.displayName}`,
                            })
                          }
                        />
                        <div className="pt-4 px-1 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-display font-bold text-sm text-slate-900 truncate">
                              {award.title}
                            </h3>
                            <p className="text-xs text-slate-500 truncate">
                              {award.event} · {award.year}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onSelectAward({
                                ...award,
                                recipient: `${profile.fullName} · ${profile.displayName}`,
                              })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{t.viewAward}</span>
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Mobile/Desktop Carousel Controls + Pagination Dots */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                type="button"
                aria-label={t.prevShort}
                onClick={() =>
                  stepCarousel(
                    activeTab,
                    activeTab === 'projects'
                      ? projects.length
                      : activeTab === 'certificates'
                        ? certificates.length
                        : awards.length,
                    -1
                  )
                }
                className="md:hidden w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center shadow"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2">
                {(activeTab === 'projects'
                  ? projects
                  : activeTab === 'certificates'
                    ? certificates
                    : awards
                ).map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`${t.gotoItem} ${idx + 1}`}
                    onClick={() =>
                      setCarouselIndex((prev) => ({ ...prev, [activeTab]: idx }))
                    }
                    className={`h-2 rounded-full transition-all duration-200 ${
                      currentIdx === idx ? 'w-6 bg-blue-600' : 'w-2 bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                aria-label={t.nextShort}
                onClick={() =>
                  stepCarousel(
                    activeTab,
                    activeTab === 'projects'
                      ? projects.length
                      : activeTab === 'certificates'
                        ? certificates.length
                        : awards.length,
                    1
                  )
                }
                className="md:hidden w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center shadow"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Open dedicated full page link */}
            <div className="flex justify-center mt-6">
              <button
                type="button"
                onClick={() => onOpenCategoryPage(activeTab)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-blue-600 text-xs font-semibold shadow-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span>{t.openPage[activeTab]}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* STAGE 3: Animated Photo Gallery Burst like a Video (00:34-00:35) */}
      <div
        ref={collageRef}
        className="topo-light text-slate-900 border-t border-slate-200/50 px-4 sm:px-8"
      >
        <div className="max-w-6xl mx-auto min-h-screen flex flex-col items-center justify-center py-16 sm:py-24">
          <motion.div
            style={{ scale: useTransform(collageSpread, [0, 1], [0.88, 1]) }}
            className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-4 sm:gap-8 w-full max-w-sm sm:max-w-none mx-auto py-4 sm:py-6 will-change-transform"
          >
            {photos.map((photo, idx) => {
              const offsetFromCenter = idx - Math.floor(photos.length / 2);
              const isOddLastOnMobile = photos.length % 2 === 1 && idx === photos.length - 1;
              return (
                <motion.button
                  key={photo.id}
                  type="button"
                  onClick={() => onSelectPhoto(photo)}
                  initial={{
                    opacity: 0,
                    y: 90,
                    x: -offsetFromCenter * 24,
                    scale: 0.72,
                    rotate: 0,
                  }}
                  whileInView={{
                    opacity: 1,
                    y: idx % 2 === 0 ? -10 : 12,
                    x: 0,
                    scale: 1,
                    rotate: photo.rotation,
                  }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{
                    type: 'spring',
                    stiffness: 170,
                    damping: 18,
                    delay: idx * 0.1,
                  }}
                  whileHover={{
                    rotate: 0,
                    scale: 1.09,
                    y: -18,
                    zIndex: 30,
                  }}
                  className={`group relative aspect-[3/3.6] rounded-2xl overflow-hidden bg-white p-1.5 shadow-[0_18px_42px_rgba(15,23,42,0.16)] hover:shadow-[0_28px_60px_rgba(15,23,42,0.24)] border border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 will-change-transform ${
                    isOddLastOnMobile
                      ? 'col-span-2 w-[calc(50%-0.5rem)] max-w-[172px] justify-self-center sm:w-52 sm:max-w-none'
                      : 'w-full sm:w-52'
                  }`}
                >
                  <motion.div
                    animate={{ y: [0, idx % 2 === 0 ? -5 : 5, 0] }}
                    transition={{
                      duration: 4.2 + idx * 0.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="w-full h-full rounded-xl overflow-hidden bg-slate-900 relative"
                  >
                    <CollageThumbnail photo={photo} profile={profile} lang={lang} />
                    <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-left opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
                      <div className="text-[11px] sm:text-xs font-semibold text-white truncate">
                        {photo.title}
                      </div>
                      <div className="text-[10px] sm:text-[11px] text-slate-300 font-mono">{photo.year}</div>
                    </div>
                  </motion.div>
                </motion.button>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export const ProjectThumbnail: React.FC<{ project: ProjectItem }> = ({ project }) => {
  if (project.imageUrl) {
    return (
      <img
        src={project.imageUrl}
        alt={project.title}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
      />
    );
  }

  if (project.id === 'mjci-beauty') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-rose-950 via-[#2d1222] to-slate-900 p-4 flex flex-col justify-between text-white">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="text-rose-200 font-semibold">MJCI BEAUTY · Institut</span>
          <span className="text-emerald-300 font-bold">WEB SÉCURISÉ</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[10px]">
          <div className="rounded-lg bg-white/10 border border-rose-200/15 p-2">
            <div className="text-rose-100 font-semibold">Pédicure</div>
            <div className="text-rose-200/80 text-[9px] mt-0.5">&amp; Soins des pieds</div>
          </div>
          <div className="rounded-lg bg-white/10 border border-rose-200/15 p-2">
            <div className="text-rose-100 font-semibold">Manucure</div>
            <div className="text-rose-200/80 text-[9px] mt-0.5">&amp; Beauté des ongles</div>
          </div>
        </div>
        <div className="flex items-center justify-between text-[9px] font-mono text-rose-200/80">
          <span>Soins esthétiques &amp; réservation</span>
          <span className="text-emerald-300">PHP / OWASP</span>
        </div>
      </div>
    );
  }

  if (project.id === 'iplays-pwa') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-blue-600 to-indigo-900 p-4 flex items-end justify-center gap-3">
        <div className="w-28 h-36 bg-white rounded-t-2xl shadow-lg p-2.5 flex flex-col justify-between">
          <div>
            <div className="h-2 w-10 bg-blue-600 rounded mb-1.5" />
            <div className="text-[10px] font-bold text-slate-900">iPlays PWA</div>
            <div className="text-[8px] font-mono text-emerald-600">OFFLINE READY</div>
          </div>
          <div className="space-y-1.5">
            <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full w-2/3 bg-blue-600 rounded-full" />
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="w-2 h-2 rounded-full bg-slate-300" />
              <span className="w-4 h-4 rounded-full bg-blue-600" />
              <span className="w-2 h-2 rounded-full bg-slate-300" />
            </div>
          </div>
        </div>
        <div className="w-24 h-40 bg-slate-950 rounded-t-2xl shadow-xl p-2.5 flex flex-col justify-between border border-white/15">
          <div className="h-2 w-12 bg-emerald-400 rounded" />
          <div className="flex items-end gap-1 h-12">
            {[35, 70, 50, 90, 65, 85, 45].map((h, i) => (
              <div key={i} style={{ height: `${h}%` }} className="flex-1 bg-sky-400 rounded-t-sm" />
            ))}
          </div>
          <div className="text-[8px] font-mono text-sky-200">Capacitor</div>
        </div>
      </div>
    );
  }

  if (project.id === 'sendit-local') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-slate-950 via-[#0d1526] to-slate-900 p-4 flex flex-col justify-between font-mono">
        <div className="flex items-center justify-between text-[10px] text-slate-400">
          <span className="text-sky-400 font-semibold">SendiT · Réseau Local</span>
          <span className="text-emerald-400">LAN SYNC</span>
        </div>
        <div className="space-y-1.5 text-[10px] leading-tight">
          <div className="flex items-center justify-between bg-white/[0.04] px-2.5 py-1 rounded">
            <span className="text-slate-200">PC ↔ Smartphone Wi-Fi</span>
            <span className="text-emerald-400">DIRECT</span>
          </div>
          <div className="flex items-center justify-between bg-white/[0.04] px-2.5 py-1 rounded">
            <span className="text-slate-200">Connexion Internet</span>
            <span className="text-sky-400">0 DATA</span>
          </div>
          <div className="flex items-center justify-between bg-white/[0.04] px-2.5 py-1 rounded">
            <span className="text-slate-200">Node.js Local Hub</span>
            <span className="text-emerald-300">READY</span>
          </div>
        </div>
        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
          <div className="h-full w-4/5 bg-emerald-400 rounded-full" />
        </div>
      </div>
    );
  }

  if (project.id === 'portfolio-personnel') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 p-4 flex flex-col justify-between text-white">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="text-sky-300 font-semibold">ABDIAS_X404</span>
          <span className="text-emerald-400">FR / EN</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
            <div className="text-[9px] text-slate-300 font-mono">PROFIL</div>
            <div className="text-xs font-bold text-white mt-0.5">Full-Stack</div>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
            <div className="text-[9px] text-slate-300 font-mono">SPÉCIALITÉ</div>
            <div className="text-xs font-bold text-emerald-300 mt-0.5">Cybersécurité</div>
          </div>
        </div>
        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
          <div className="h-full w-5/6 bg-blue-500 rounded-full" />
        </div>
      </div>
    );
  }

  if (project.mockupTheme === 'scanner') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-slate-950 via-[#0d1526] to-slate-900 p-4 flex flex-col justify-between font-mono">
        <div className="flex items-center justify-between text-[10px] text-slate-400">
          <span className="text-sky-400 font-semibold truncate">{project.title}</span>
          <span className="text-emerald-400 shrink-0">ACTIVE</span>
        </div>
        <div className="space-y-1.5 text-[10px] leading-tight">
          <div className="flex items-center justify-between bg-white/[0.04] px-2.5 py-1 rounded">
            <span className="text-slate-200">{project.stack[0] ?? 'Node.js'}</span>
            <span className="text-emerald-400">OK</span>
          </div>
          <div className="flex items-center justify-between bg-white/[0.04] px-2.5 py-1 rounded">
            <span className="text-slate-200">{project.stack[1] ?? 'Web'}</span>
            <span className="text-sky-400">VERIFIED</span>
          </div>
        </div>
        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
          <div className="h-full w-4/5 bg-emerald-400 rounded-full" />
        </div>
      </div>
    );
  }

  if (project.mockupTheme === 'soc') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-sky-50 to-blue-100 p-4 flex flex-col justify-between">
        <div className="bg-white rounded-xl p-3 shadow-sm border border-sky-200/70">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-slate-900 truncate">{project.title}</span>
            <span className="text-[9px] font-mono font-bold text-emerald-600">ACTIVE</span>
          </div>
          <div className="flex items-end gap-1 h-8">
            {[28, 45, 32, 85, 42, 30, 64, 92, 48, 35, 58, 25].map((v, i) => (
              <div
                key={i}
                style={{ height: `${v}%` }}
                className={`flex-1 rounded-t-sm ${v > 80 ? 'bg-blue-600' : 'bg-sky-400/75'}`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (project.mockupTheme === 'appsec') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-4 flex flex-col justify-between text-white">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="text-sky-300 truncate">{project.title}</span>
          <span className="text-emerald-300 font-bold shrink-0">OWASP</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[10px]">
          <div className="rounded-lg bg-white/10 border border-white/10 p-2">
            <div className="text-slate-300">CSP & HSTS</div>
            <div className="font-mono font-bold text-emerald-300 mt-0.5">ENFORCED</div>
          </div>
          <div className="rounded-lg bg-white/10 border border-white/10 p-2">
            <div className="text-slate-300">SQLi / XSS</div>
            <div className="font-mono font-bold text-sky-300 mt-0.5">PATCHED</div>
          </div>
        </div>
        <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
          <div className="h-full w-[94%] bg-sky-400 rounded-full" />
        </div>
      </div>
    );
  }

  if (project.mockupTheme === 'vault') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-slate-100 to-blue-50 p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-900 truncate">{project.title}</span>
          <span className="text-[10px] font-mono font-bold text-blue-600 shrink-0">{project.year}</span>
        </div>
        <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-600">
            <span>{project.category}</span>
            <span className="text-emerald-600 font-bold">OK</span>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full w-5/6 bg-blue-600 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (project.mockupTheme === 'mobile') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-blue-600 to-indigo-800 p-4 flex items-end justify-center gap-3">
        <div className="w-24 h-36 bg-white rounded-t-2xl shadow-lg p-2.5 flex flex-col gap-2">
          <div className="h-2 w-10 bg-blue-600 rounded" />
          <div className="text-[9px] font-bold text-slate-900 truncate">{project.title}</div>
          <div className="h-6 bg-blue-50 rounded-lg" />
          <div className="h-6 bg-slate-100 rounded-lg" />
        </div>
        <div className="w-24 h-40 bg-slate-950 rounded-t-2xl shadow-xl p-2.5 flex flex-col gap-2 border border-white/15">
          <div className="h-2 w-12 bg-emerald-400 rounded" />
          <div className="h-10 bg-blue-600/30 rounded-lg border border-blue-400/30" />
          <div className="h-6 bg-white/10 rounded-lg" />
          <div className="h-6 bg-white/10 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 p-4 flex flex-col justify-between text-white">
      <div className="flex items-center justify-between text-[10px] font-mono">
        <span className="text-sky-300 truncate">{project.title}</span>
        <span className="text-emerald-400 shrink-0">{project.year}</span>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
          <div className="text-[9px] text-slate-300 font-mono">STACK</div>
          <div className="text-xs font-bold text-white mt-0.5 truncate">{project.stack[0] ?? 'Web'}</div>
        </div>
        <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
          <div className="text-[9px] text-slate-300 font-mono">FOCUS</div>
          <div className="text-xs font-bold text-emerald-300 mt-0.5 truncate">{project.stack[1] ?? 'App'}</div>
        </div>
      </div>
      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
        <div className="h-full w-3/4 bg-blue-500 rounded-full" />
      </div>
    </div>
  );
};

export const CertificateCardPreview: React.FC<{
  cert: CertificateItem;
  lang?: Language;
  onOpen?: () => void;
}> = ({ cert, lang = 'fr', onOpen }) => {
  const t = TRANSLATIONS[lang].portfolio;
  if (cert.imageUrl) {
    return (
      <div
        onClick={onOpen}
        className="relative aspect-[4/2.7] rounded-xl bg-slate-900 border border-slate-200 overflow-hidden cursor-pointer select-none"
      >
        <img
          src={cert.imageUrl}
          alt={cert.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      onClick={onOpen}
      className="relative aspect-[4/2.7] rounded-xl bg-gradient-to-br from-slate-50 via-white to-blue-50/60 border border-slate-200 p-3.5 sm:p-5 flex flex-col justify-between overflow-hidden cursor-pointer select-none"
    >
      <div
        className="absolute -right-8 -top-8 w-28 h-28 rounded-full opacity-15"
        style={{ backgroundColor: cert.accentColor }}
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-widest text-slate-500 truncate">
          {t.officialCert}
        </span>
        <span className="text-[9px] sm:text-[10px] font-mono text-slate-400 tabular-nums shrink-0">
          {cert.credentialId}
        </span>
      </div>

      <div className="my-auto py-1.5 sm:py-2">
        <p className="text-[10px] sm:text-[11px] text-slate-500 mb-0.5">{t.awardedTo}</p>
        <p className="font-display text-base sm:text-lg font-extrabold text-slate-900 tracking-tight mb-0.5 sm:mb-1 truncate">
          {cert.recipient}
        </p>
        <p className="text-[11px] sm:text-xs font-semibold text-blue-700 line-clamp-2">{cert.title}</p>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-1.5 sm:pt-2 text-[9px] sm:text-[10px] text-slate-500">
        <span className="truncate">{cert.issuer}</span>
        <span className="font-mono shrink-0">{cert.date}</span>
      </div>
    </div>
  );
};

export const AwardCardPreview: React.FC<{
  award: AwardItem;
  lang?: Language;
  onOpen?: () => void;
}> = ({ award, lang = 'fr', onOpen }) => {
  const t = TRANSLATIONS[lang].portfolio;
  if (award.imageUrl) {
    return (
      <div
        onClick={onOpen}
        className="relative aspect-[4/2.7] rounded-xl bg-slate-950 border border-slate-800 overflow-hidden cursor-pointer select-none"
      >
        <img
          src={award.imageUrl}
          alt={award.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      onClick={onOpen}
      className="relative aspect-[4/2.7] rounded-xl bg-gradient-to-br from-[#0f172a] via-[#131d33] to-[#1e293b] text-white border border-slate-800 p-3.5 sm:p-5 flex flex-col justify-between overflow-hidden cursor-pointer select-none"
    >
      <div
        className="absolute -right-10 -bottom-10 w-32 h-32 rounded-full opacity-25 blur-xl"
        style={{ backgroundColor: award.accentColor }}
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-widest text-blue-300 truncate">
          {award.rank}
        </span>
        <span className="text-[9px] sm:text-[10px] font-mono text-slate-400 tabular-nums shrink-0">{award.year}</span>
      </div>

      <div className="my-auto py-1.5 sm:py-2">
        <p className="text-[10px] sm:text-[11px] text-slate-400 mb-0.5 truncate">{award.event}</p>
        <p className="font-display text-sm sm:text-base font-extrabold text-white tracking-tight mb-0.5 sm:mb-1 line-clamp-2">
          {award.title}
        </p>
        <p className="text-[11px] sm:text-xs font-medium text-sky-300 truncate">{award.recipient}</p>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-1.5 sm:pt-2 text-[9px] sm:text-[10px] text-slate-400">
        <span className="truncate">{t.verifiedAward}</span>
        <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      </div>
    </div>
  );
};

const CollageThumbnail: React.FC<{
  photo: CollagePhoto;
  profile: UserProfile;
  lang: Language;
}> = ({ photo, profile, lang }) => {
  const t = TRANSLATIONS[lang].portfolio;
  if (photo.imageUrl) {
    return (
      <img
        src={photo.variant === 'portrait' ? profile.avatarUrl : photo.imageUrl}
        alt={photo.title}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center"
      />
    );
  }

  if (photo.variant === 'code') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-slate-950 via-[#0b1324] to-slate-900 p-4 flex flex-col justify-between text-emerald-300 font-mono">
        <div className="text-[10px] text-sky-400">NETGUARD · PYTHON</div>
        <div className="space-y-1 text-[10px] leading-tight text-slate-200">
          <div>$ python netguard.py</div>
          <div className="text-emerald-400">[+] 443/TCP TLS 1.3 OK</div>
          <div className="text-sky-300">[+] Report exported</div>
        </div>
        <div className="text-[10px] text-slate-400">{profile.displayName}</div>
      </div>
    );
  }

  if (photo.variant === 'studio') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-4 flex flex-col justify-between text-white">
        <div className="text-[10px] font-mono text-blue-300">AEGISSOC · BLUE TEAM</div>
        <div className="flex items-end gap-1 h-20">
          {[30, 70, 45, 95, 60, 80, 35, 90, 50, 75, 40].map((v, idx) => (
            <div
              key={idx}
              style={{ height: `${v}%` }}
              className="flex-1 bg-sky-400/80 rounded-full"
            />
          ))}
        </div>
        <div className="text-xs font-bold">{profile.fullName}</div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-900 p-4 flex flex-col justify-between text-white">
      <div className="text-[10px] font-mono text-amber-300">CYBERDEFENSE 2026</div>
      <div className="space-y-1.5">
        <div className="text-sm font-display font-bold leading-snug">
          {t.firstPrizeCli}
        </div>
        <div className="text-[11px] text-slate-300">Pentest & Forensics</div>
      </div>
      <div className="text-[10px] font-mono text-slate-300">{profile.displayName}</div>
    </div>
  );
};
