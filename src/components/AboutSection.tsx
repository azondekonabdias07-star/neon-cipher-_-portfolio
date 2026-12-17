import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  FileText,
  ChevronRight,
  Briefcase,
  Sparkles,
} from 'lucide-react';
import {
  TimelineItem,
  UserProfile,
} from '../data/portfolioData';
import { Language, TRANSLATIONS } from '../data/i18n';
import { SITE_IMAGES } from '../data/siteImages';
import { PortfolioTab } from './PortfolioSection';

interface AboutSectionProps {
  profile: UserProfile;
  education: TimelineItem[];
  experience: TimelineItem[];
  projectsCount: number;
  certificatesCount: number;
  awardsCount: number;
  lang: Language;
  onOpenCV: () => void;
  onJumpToPortfolio: (tab: PortfolioTab) => void;
  onOpenCategoryPage: (tab: PortfolioTab) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  profile,
  education,
  experience,
  projectsCount,
  certificatesCount,
  awardsCount,
  lang,
  onOpenCV,
  onJumpToPortfolio,
  onOpenCategoryPage,
}) => {
  const t = TRANSLATIONS[lang].about;
  const portraitRef = useRef<HTMLDivElement>(null);
  const expScrollRef = useRef<HTMLDivElement>(null);
  const [activeExpIndex, setActiveExpIndex] = useState(1);
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 42,
    active: false,
  });
  const [spiderLocked, setSpiderLocked] = useState(false);

  const handleExpScroll = () => {
    const container = expScrollRef.current;
    if (!container) return;
    const center = container.scrollTop + container.clientHeight / 2;
    const children = Array.from(container.querySelectorAll<HTMLElement>('[data-exp-idx]'));
    let closestIdx = 0;
    let minDiff = Infinity;
    children.forEach((child, idx) => {
      const childCenter = child.offsetTop + child.offsetHeight / 2;
      const diff = Math.abs(childCenter - center);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = idx;
      }
    });
    setActiveExpIndex(closestIdx);
  };

  const scrollToExpItem = (idx: number) => {
    const container = expScrollRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(`[data-exp-idx="${idx}"]`);
    if (target) {
      const top = target.offsetTop - container.clientHeight / 2 + target.offsetHeight / 2;
      container.scrollTo({ top, behavior: 'smooth' });
      setActiveExpIndex(idx);
    }
  };

  const updateSpotFromEvent = (clientX: number, clientY: number) => {
    if (!portraitRef.current) return;
    const rect = portraitRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setSpot({ x, y, active: true });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updateSpotFromEvent(e.clientX, e.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches[0]) {
      updateSpotFromEvent(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handleToggleSpider = (e: React.MouseEvent<HTMLDivElement>) => {
    updateSpotFromEvent(e.clientX, e.clientY);
    setSpiderLocked((prev) => !prev);
  };

  return (
    <section
      id="about"
      className="relative topo-dark text-white pt-20 sm:pt-24 pb-20 sm:pb-28 px-4 sm:px-8 overflow-x-clip"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10 sm:mb-16"
        >
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
            {t.heading}
          </h2>
        </motion.div>

        {/* 3-Column Hero Bio Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 sm:gap-10 lg:gap-6 mb-16 sm:mb-24">
          {/* Left: Identity & View CV */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-4 text-center lg:text-left order-2 lg:order-1"
          >
            <p className="font-display text-2xl sm:text-3xl font-bold text-blue-500 mb-1">
              {t.hiIm}
            </p>
            <h3 className="font-display text-3xl sm:text-4xl xl:text-5xl font-extrabold tracking-tight text-white leading-[1.08] mb-2 text-balance">
              {profile.fullName}
            </h3>
            <p className="text-sm sm:text-base font-mono font-bold text-blue-400 tracking-wide mb-2">
              {profile.displayName}
            </p>
            <p className="text-xs sm:text-sm text-slate-300 font-medium mb-6">
              {profile.role}
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={onOpenCV}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-[0_8px_24px_rgba(37,99,235,0.35)] transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <FileText className="w-4 h-4" />
                <span>{t.viewCv}</span>
              </button>
            </div>
          </motion.div>

          {/* Center: User Portrait with Blue Glow & Interactive Spider-Man Mask/Suit Reveal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-4 flex flex-col items-center order-1 lg:order-2"
          >
            <div
              ref={portraitRef}
              role="button"
              tabIndex={0}
              aria-label={t.spiderAria}
              aria-pressed={spiderLocked}
              onPointerMove={handlePointerMove}
              onPointerDown={(e) => updateSpotFromEvent(e.clientX, e.clientY)}
              onPointerLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
              onTouchMove={handleTouchMove}
              onClick={handleToggleSpider}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSpiderLocked((prev) => !prev);
                }
              }}
              className="relative w-64 min-[380px]:w-72 sm:w-80 aspect-square flex items-end justify-center select-none cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-3xl"
            >
              {/* Ambient Electric Blue / Crimson Glow Behind Portrait */}
              <div
                className="absolute inset-4 rounded-full blur-3xl transition-all duration-300 pointer-events-none"
                style={{
                  opacity: spiderLocked || spot.active ? 0.95 : 0.78,
                  background: spiderLocked
                    ? 'radial-gradient(circle at 50% 45%, rgba(220, 38, 38, 0.75), rgba(37, 99, 235, 0.45) 58%, transparent 80%)'
                    : 'radial-gradient(circle at 50% 45%, rgba(37, 99, 235, 0.78), rgba(14, 165, 233, 0.28) 55%, transparent 78%)',
                }}
              />

              {/* Portrait Container */}
              <div
                className="relative w-full h-full rounded-3xl overflow-hidden border border-white/10 bg-slate-900/70 shadow-2xl"
                style={{
                  maskImage: 'linear-gradient(to bottom, black 82%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, black 82%, transparent 100%)',
                }}
              >
                {/* Base Real Photo */}
                <img
                  src={profile.avatarUrl}
                  alt={`Portrait de ${profile.fullName} (${profile.displayName})`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />

                {/* Interactive Spider-Man Mask & Suit Layer (aligned 1:1 with user's portrait) */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none transition-[opacity,clip-path] duration-300 ease-out"
                  style={{
                    opacity: spiderLocked || spot.active ? 1 : 0,
                    WebkitMaskImage: spiderLocked
                      ? 'radial-gradient(circle 520px at 50% 50%, black 98%, transparent 100%)'
                      : `radial-gradient(circle 96px at ${spot.x}% ${spot.y}%, black 58%, rgba(0,0,0,0.45) 82%, transparent 100%)`,
                    maskImage: spiderLocked
                      ? 'radial-gradient(circle 520px at 50% 50%, black 98%, transparent 100%)'
                      : `radial-gradient(circle 96px at ${spot.x}% ${spot.y}%, black 58%, rgba(0,0,0,0.45) 82%, transparent 100%)`,
                  }}
                >
                  <SpiderManPortraitOverlay />
                </div>

                {/* Subtle red/blue spotlight rim around cursor when hovering */}
                {!spiderLocked && spot.active && (
                  <div
                    aria-hidden="true"
                    className="absolute pointer-events-none w-36 h-36 sm:w-48 sm:h-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-red-400/50 shadow-[0_0_28px_rgba(239,68,68,0.45)]"
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  />
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSpiderLocked((prev) => !prev)}
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400 hover:text-blue-300 transition-colors"
            >
              <Sparkles className="w-3 h-3 text-red-400" />
              <span>
                {spiderLocked ? t.spiderActive : t.spiderHint}
              </span>
            </button>
          </motion.div>

          {/* Right: Bio Prose & View Projects */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-4 text-center lg:text-left order-3"
          >
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6 max-w-md mx-auto lg:mx-0">
              {profile.bio}
            </p>
            <button
              type="button"
              onClick={() => onJumpToPortfolio('projects')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-[0_8px_24px_rgba(37,99,235,0.35)] transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <ChevronRight className="w-4 h-4" />
              <span>{t.viewProjects}</span>
            </button>
          </motion.div>
        </div>

        {/* 2-Column Education & Experience Timelines (exact video drum/wheel layout) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-12 lg:gap-16 mb-16 sm:mb-24 items-start">
          {/* Education (clean unboxed vertical timeline with academic crests) */}
          <div className="lg:sticky lg:top-28">
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-6">
              {t.education}
            </h3>
            <div className="relative pl-8 sm:pl-10 space-y-8 sm:space-y-10 pt-2">
              {/* Vertical hairline connecting 1 and 2 */}
              <div
                className="absolute left-3 sm:left-3.5 top-5 bottom-8 w-px bg-white/15"
                aria-hidden="true"
              />

              {education.map((item, idx) => (
                <div key={item.id} className="relative group">
                  {/* Numbered circular node */}
                  <span className="absolute -left-8 sm:-left-10 top-2 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#131924] border border-white/15 group-hover:border-blue-400/60 text-[11px] sm:text-xs font-mono font-semibold text-slate-300 group-hover:text-white flex items-center justify-center tabular-nums transition-colors">
                    {item.id}
                  </span>

                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-4">
                    <div className="flex items-start gap-3 sm:gap-3.5 min-w-0">
                      {/* Custom Academic Crest Emblem */}
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0 mt-0.5 overflow-hidden">
                        {idx === 0 ? (
                          <svg viewBox="0 0 40 40" className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true">
                            <circle cx="20" cy="20" r="16" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1.5" />
                            <circle cx="20" cy="20" r="10" fill="none" stroke="#facc15" strokeWidth="1.2" />
                            <path d="M20 11 L24 18 L20 27 L16 18 Z" fill="#facc15" />
                          </svg>
                        ) : (
                          <svg viewBox="0 0 40 40" className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true">
                            <path
                              d="M20 5 L33 10 V20 C33 28 27 33 20 36 C13 33 7 28 7 20 V10 Z"
                              fill="#0f172a"
                              stroke="#38bdf8"
                              strokeWidth="1.5"
                            />
                            <path d="M14 20 L20 13 L26 20 L20 27 Z" fill="#38bdf8" />
                          </svg>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <span className="sm:hidden inline-block text-[11px] font-mono text-blue-300/90 tabular-nums mb-0.5">
                          {item.period}
                        </span>
                        <p className="text-sm sm:text-base font-medium text-slate-200 leading-snug">
                          {item.subtitle}
                        </p>
                        <h4 className="font-display font-extrabold text-base sm:text-xl text-white leading-tight mt-1">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-400 mt-1.5">{item.meta}</p>
                        <p className="text-xs text-slate-400/90 leading-relaxed mt-2 max-w-md">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <span className="hidden sm:inline-block text-xs font-mono text-slate-400 whitespace-nowrap shrink-0 tabular-nums pt-1">
                      {item.period}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Experience (3D Vertical Drum / Perspective Fade Wheel 1..7) */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {t.experience}
              </h3>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {String(Math.min(activeExpIndex + 1, Math.max(1, experience.length))).padStart(2, '0')} /{' '}
                {String(experience.length).padStart(2, '0')}
              </span>
            </div>

            <div className="relative">
              {/* Top & Bottom Fade Mask matching the video's wheel */}
              <div
                ref={expScrollRef}
                onScroll={handleExpScroll}
                className="relative h-[340px] sm:h-[370px] overflow-y-auto custom-scrollbar snap-y snap-mandatory pl-8 sm:pl-10 pr-1.5 sm:pr-2 py-20 sm:py-24 space-y-6 sm:space-y-7"
                style={{
                  maskImage:
                    'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 16%, black 34%, black 66%, rgba(0,0,0,0.45) 84%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 16%, black 34%, black 66%, rgba(0,0,0,0.45) 84%, transparent 100%)',
                }}
              >
                {/* Continuous vertical timeline line */}
                <div
                  className="absolute left-3 sm:left-3.5 top-6 bottom-6 w-px bg-white/15 pointer-events-none"
                  aria-hidden="true"
                />

                {experience.map((item, idx) => {
                  const distance = Math.abs(idx - activeExpIndex);
                  const isFocused = distance === 0;
                  const opacity = isFocused ? 1 : distance === 1 ? 0.56 : 0.25;
                  const scale = isFocused ? 1 : distance === 1 ? 0.96 : 0.91;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-exp-idx={idx}
                      onClick={() => scrollToExpItem(idx)}
                      style={{
                        opacity,
                        transform: `scale(${scale})`,
                        transformOrigin: 'left center',
                        transition: 'opacity 220ms ease, transform 220ms ease',
                      }}
                      className="relative w-full text-left snap-center block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-xl py-1"
                    >
                      {/* Numbered circular node */}
                      <span
                        className={`absolute -left-8 sm:-left-10 top-2 w-6 h-6 sm:w-7 sm:h-7 rounded-full border text-[11px] sm:text-xs font-mono font-semibold flex items-center justify-center tabular-nums transition-colors ${
                          isFocused
                            ? 'bg-blue-600/25 border-blue-400/70 text-white'
                            : 'bg-[#131924] border-white/15 text-slate-400'
                        }`}
                      >
                        {item.id}
                      </span>

                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 sm:gap-4">
                        <div className="flex items-start gap-3 sm:gap-3.5 min-w-0">
                          <div
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                              isFocused
                                ? 'bg-blue-600/20 border-blue-400/40 text-blue-300'
                                : 'bg-white/[0.05] border-white/10 text-slate-400'
                            }`}
                          >
                            <Briefcase className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="sm:hidden inline-block text-[11px] font-mono text-blue-300/90 tabular-nums mb-0.5">
                              {item.period}
                            </span>
                            <p className="text-xs sm:text-sm font-medium text-slate-300 leading-snug line-clamp-2 sm:truncate">
                              {item.subtitle}
                            </p>
                            <h4 className="font-display font-extrabold text-sm sm:text-lg text-white leading-tight mt-0.5">
                              {item.title}
                            </h4>
                            <p className="text-xs text-slate-400 mt-1">{item.meta}</p>
                          </div>
                        </div>

                        <span className="hidden sm:inline-block text-xs font-mono text-slate-400 whitespace-nowrap shrink-0 tabular-nums pt-1">
                          {item.period}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 3 Interactive 3D Frosted-Glass Folder Cards (exact video replica) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pt-6 sm:pt-10 max-w-[360px] mx-auto sm:max-w-none">
          {/* Folder 1: 6 Projects */}
          <FolderCard
            count={projectsCount}
            label={t.projectsFolder}
            onClick={() => onOpenCategoryPage('projects')}
            items={[
              {
                restTransform: 'translate(-54px, 14px) rotate(-14deg)',
                hoverTransform: 'translate(-78px, -36px) rotate(-20deg)',
                content: (
                  <div className="w-full h-full bg-slate-950 rounded-xl overflow-hidden border border-emerald-400/35 shadow-lg">
                    <img
                      src={SITE_IMAGES.projectSenditLocal}
                      alt="SendiT"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                ),
              },
              {
                restTransform: 'translate(-26px, 6px) rotate(-7deg)',
                hoverTransform: 'translate(-38px, -48px) rotate(-10deg)',
                content: (
                  <div className="w-full h-full bg-slate-900 rounded-xl overflow-hidden border border-rose-300/40 shadow-lg">
                    <img
                      src={SITE_IMAGES.projectMjciBeauty}
                      alt="MJCI Beauty Center"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                ),
              },
              {
                restTransform: 'translate(0px, 2px) rotate(0deg)',
                hoverTransform: 'translate(0px, -54px) rotate(0deg) scale(1.04)',
                content: (
                  <div className="w-full h-full bg-slate-900 rounded-xl overflow-hidden border border-white/25 shadow-xl">
                    <img
                      src={SITE_IMAGES.brandVisual}
                      alt="ABDIAS_X404"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ),
              },
              {
                restTransform: 'translate(26px, 6px) rotate(7deg)',
                hoverTransform: 'translate(38px, -48px) rotate(10deg)',
                content: (
                  <div className="w-full h-full bg-slate-950 rounded-xl overflow-hidden border border-violet-400/40 shadow-lg">
                    <img
                      src={SITE_IMAGES.projectIplaysPwa}
                      alt="iPlays"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                ),
              },
              {
                restTransform: 'translate(54px, 14px) rotate(14deg)',
                hoverTransform: 'translate(78px, -36px) rotate(20deg)',
                content: (
                  <div className="w-full h-full bg-slate-950 rounded-xl overflow-hidden border border-blue-400/35 shadow-lg">
                    <img
                      src={SITE_IMAGES.projectPortfolio}
                      alt="Portfolio personnel"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                ),
              },
            ]}
          />

          {/* Folder 2: Certificates */}
          <FolderCard
            count={certificatesCount}
            label={t.certificatesFolder}
            onClick={() => onOpenCategoryPage('certificates')}
            items={[
              {
                restTransform: 'translate(-48px, 12px) rotate(-14deg)',
                hoverTransform: 'translate(-72px, -36px) rotate(-20deg)',
                content: (
                  <div className="w-full h-full bg-slate-900 rounded-xl overflow-hidden border border-blue-300/35 shadow-lg">
                    <img
                      src={SITE_IMAGES.certPentest}
                      alt="Certificat Cybersécurité & Pentesting"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                ),
              },
              {
                restTransform: 'translate(-16px, 4px) rotate(-5deg)',
                hoverTransform: 'translate(-24px, -50px) rotate(-7deg)',
                content: (
                  <div className="w-full h-full bg-slate-950 rounded-xl overflow-hidden border border-sky-400/35 shadow-lg">
                    <img
                      src={SITE_IMAGES.certSocDefense}
                      alt="Certification Analyste SOC & SIEM"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                ),
              },
              {
                restTransform: 'translate(16px, 4px) rotate(5deg)',
                hoverTransform: 'translate(24px, -50px) rotate(7deg)',
                content: (
                  <div className="w-full h-full bg-white rounded-xl overflow-hidden border border-indigo-200 shadow-xl">
                    <img
                      src={SITE_IMAGES.certAppsecOwasp}
                      alt="Attestation Sécurité Applicative OWASP"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                ),
              },
              {
                restTransform: 'translate(48px, 12px) rotate(14deg)',
                hoverTransform: 'translate(72px, -36px) rotate(20deg)',
                content: (
                  <div className="w-full h-full bg-slate-900 rounded-xl overflow-hidden border border-sky-400/35 shadow-lg">
                    <img
                      src={SITE_IMAGES.galleryCyberAudit}
                      alt="Certificat Python & Sécurité"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                ),
              },
            ]}
          />

          {/* Folder 3: Awards */}
          <div className="sm:col-span-2 sm:max-w-[360px] sm:mx-auto sm:w-full lg:col-span-1 lg:max-w-none">
            <FolderCard
              count={awardsCount}
              label={t.awardsFolder}
              onClick={() => onOpenCategoryPage('awards')}
              items={[
                {
                  restTransform: 'translate(-48px, 12px) rotate(-14deg)',
                  hoverTransform: 'translate(-72px, -36px) rotate(-20deg)',
                  content: (
                    <div className="w-full h-full bg-slate-950 rounded-xl overflow-hidden border border-amber-400/35 shadow-lg">
                      <img
                        src={SITE_IMAGES.awardCtfTrophy}
                        alt="Trophée 1er Prix CTF CyberDefense"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  ),
                },
                {
                  restTransform: 'translate(-16px, 4px) rotate(-5deg)',
                  hoverTransform: 'translate(-24px, -50px) rotate(-7deg)',
                  content: (
                    <div className="w-full h-full bg-slate-950 rounded-xl overflow-hidden border border-amber-400/45 shadow-xl">
                      <img
                        src={SITE_IMAGES.awardHackathonTrophy}
                        alt="Trophée Lauréat Hackathon AppSec"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  ),
                },
                {
                  restTransform: 'translate(16px, 4px) rotate(5deg)',
                  hoverTransform: 'translate(24px, -50px) rotate(7deg)',
                  content: (
                    <div className="w-full h-full bg-slate-950 rounded-xl overflow-hidden border border-blue-400/40 shadow-xl">
                      <img
                        src={SITE_IMAGES.awardSocMedal}
                        alt="Médaille Défense SOC"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  ),
                },
                {
                  restTransform: 'translate(48px, 12px) rotate(14deg)',
                  hoverTransform: 'translate(72px, -36px) rotate(20deg)',
                  content: (
                    <div className="w-full h-full bg-slate-950 rounded-xl overflow-hidden border border-blue-400/35 shadow-lg">
                      <img
                        src={SITE_IMAGES.galleryCtfArena}
                        alt="Distinction CyberDefense Arena"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

/* Precision 1:1 Spider-Man Mask & Suit SVG Overlay calibrated to the user's portrait */
const SpiderManPortraitOverlay: React.FC = () => (
  <svg viewBox="0 0 400 400" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
    <defs>
      {/* 3D Studio-lit Crimson Red Mask & Suit Gradient */}
      <radialGradient id="spideyHeadGrad" cx="48%" cy="38%" r="54%">
        <stop offset="0%" stopColor="#ef4444" />
        <stop offset="55%" stopColor="#b91c1c" />
        <stop offset="88%" stopColor="#7f1d1d" />
        <stop offset="100%" stopColor="#450a0a" />
      </radialGradient>

      <linearGradient id="spideySuitBlue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1e40af" />
        <stop offset="55%" stopColor="#172554" />
        <stop offset="100%" stopColor="#090d1a" />
      </linearGradient>

      <linearGradient id="spideyChestRed" x1="0.5" y1="0" x2="0.5" y2="1">
        <stop offset="0%" stopColor="#dc2626" />
        <stop offset="65%" stopColor="#991b1b" />
        <stop offset="100%" stopColor="#450a0a" />
      </linearGradient>

      <linearGradient id="eyeLensGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="70%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#94a3b8" />
      </linearGradient>

      {/* Subtle fabric hex micro-texture */}
      <pattern id="spideyMesh" width="8" height="8" patternUnits="userSpaceOnUse">
        <path
          d="M0 4 L4 0 L8 4 L4 8 Z"
          fill="none"
          stroke="#000000"
          strokeOpacity="0.16"
          strokeWidth="0.6"
        />
      </pattern>

      <clipPath id="spideyHeadClip">
        <path d="M198 52 C142 52 103 92 103 152 C103 206 132 276 198 292 C264 276 293 206 293 152 C293 92 254 52 198 52 Z" />
      </clipPath>

      <clipPath id="spideyTorsoClip">
        <path d="M0 400 L0 356 Q56 322 132 308 L138 274 L258 274 L264 308 Q340 322 400 356 L400 400 Z" />
      </clipPath>
    </defs>

    {/* Ambient dark studio backdrop blend behind suit */}
    <rect width="400" height="400" fill="#1b1c20" fillOpacity="0.35" />

    {/* Torso / Shoulders Spider-Man Suit */}
    <g clipPath="url(#spideyTorsoClip)">
      {/* Deep navy-blue outer suit shoulders */}
      <rect x="0" y="270" width="400" height="135" fill="url(#spideySuitBlue)" />
      {/* Crimson red chest & neck */}
      <path
        d="M126 270 L270 270 L282 325 L254 400 L142 400 L114 325 Z"
        fill="url(#spideyChestRed)"
      />
      {/* Red shoulder piping */}
      <path
        d="M126 308 Q64 326 14 366 L32 400 L142 400 Z"
        fill="url(#spideySuitBlue)"
        stroke="#dc2626"
        strokeWidth="3"
      />
      <path
        d="M270 308 Q336 326 386 366 L368 400 L254 400 Z"
        fill="url(#spideySuitBlue)"
        stroke="#dc2626"
        strokeWidth="3"
      />

      {/* Fabric honeycomb mesh */}
      <rect x="0" y="270" width="400" height="135" fill="url(#spideyMesh)" />

      {/* Chest web lines */}
      <g stroke="#111827" strokeWidth="1.6" strokeOpacity="0.85" fill="none">
        <line x1="198" y1="274" x2="198" y2="400" />
        <line x1="198" y1="316" x2="120" y2="338" />
        <line x1="198" y1="316" x2="276" y2="338" />
        <line x1="198" y1="330" x2="132" y2="398" />
        <line x1="198" y1="330" x2="264" y2="398" />
        <path d="M134 316 Q198 336 262 316" />
        <path d="M124 352 Q198 378 272 352" />
        <path d="M136 388 Q198 408 260 388" />
      </g>

      {/* Open Navy Suit Blazer Lapels (matching the video's suit-over-Spiderman look!) */}
      <path
        d="M0 356 Q56 324 134 306 L168 400 L0 400 Z"
        fill="#0f172a"
        stroke="#1e293b"
        strokeWidth="1.5"
      />
      <path
        d="M134 306 L154 345 L138 358 L168 400 L132 400 L108 320 Z"
        fill="#1e293b"
      />
      <path
        d="M400 356 Q344 324 264 306 L230 400 L400 400 Z"
        fill="#0f172a"
        stroke="#1e293b"
        strokeWidth="1.5"
      />
      <path
        d="M264 306 L244 345 L260 358 L230 400 L266 400 L290 320 Z"
        fill="#1e293b"
      />

      {/* Sharp Black Spider Emblem on Chest */}
      <g transform="translate(198, 362)" fill="#090d14" stroke="#fca5a5" strokeOpacity="0.35" strokeWidth="0.6">
        <ellipse cx="0" cy="-6" rx="4.5" ry="6" />
        <ellipse cx="0" cy="6" rx="6.5" ry="9.5" />
        {/* 4 Left Legs */}
        <path d="M-4 -8 L-15 -22 L-19 -34" fill="none" stroke="#090d14" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-5 -4 L-20 -10 L-26 -24" fill="none" stroke="#090d14" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-5 2 L-22 10 L-25 26" fill="none" stroke="#090d14" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-4 7 L-15 22 L-17 36" fill="none" stroke="#090d14" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        {/* 4 Right Legs */}
        <path d="M4 -8 L15 -22 L19 -34" fill="none" stroke="#090d14" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5 -4 L20 -10 L26 -24" fill="none" stroke="#090d14" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5 2 L22 10 L25 26" fill="none" stroke="#090d14" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 7 L15 22 L17 36" fill="none" stroke="#090d14" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>

    {/* Ears / Mask Sides */}
    <ellipse cx="101" cy="164" rx="9" ry="20" fill="#7f1d1d" />
    <ellipse cx="295" cy="164" rx="9" ry="20" fill="#7f1d1d" />

    {/* Neck Mask */}
    <path d="M138 250 L258 250 L264 316 L132 316 Z" fill="#991b1b" />
    <g stroke="#111827" strokeWidth="1.4" strokeOpacity="0.8" fill="none">
      <line x1="198" y1="255" x2="198" y2="316" />
      <line x1="168" y1="260" x2="156" y2="316" />
      <line x1="228" y1="260" x2="240" y2="316" />
      <path d="M136 292 Q198 308 260 292" />
    </g>

    {/* Spider-Man Head Mask */}
    <g clipPath="url(#spideyHeadClip)">
      <rect x="95" y="48" width="206" height="250" fill="url(#spideyHeadGrad)" />
      <rect x="95" y="48" width="206" height="250" fill="url(#spideyMesh)" />

      {/* Radial Web Lines from Nose Bridge (198, 160) */}
      <g stroke="#111827" strokeWidth="1.65" strokeOpacity="0.88" fill="none">
        <line x1="198" y1="160" x2="198" y2="48" />
        <line x1="198" y1="160" x2="156" y2="54" />
        <line x1="198" y1="160" x2="240" y2="54" />
        <line x1="198" y1="160" x2="112" y2="86" />
        <line x1="198" y1="160" x2="284" y2="86" />
        <line x1="198" y1="160" x2="96" y2="142" />
        <line x1="198" y1="160" x2="300" y2="142" />
        <line x1="198" y1="160" x2="98" y2="198" />
        <line x1="198" y1="160" x2="298" y2="198" />
        <line x1="198" y1="160" x2="122" y2="258" />
        <line x1="198" y1="160" x2="274" y2="258" />
        <line x1="198" y1="160" x2="162" y2="292" />
        <line x1="198" y1="160" x2="234" y2="292" />
        <line x1="198" y1="160" x2="198" y2="296" />

        {/* Concentric Spider-Web Rings */}
        <circle cx="198" cy="160" r="24" />
        <circle cx="198" cy="160" r="46" />
        <circle cx="198" cy="160" r="70" />
        <circle cx="198" cy="160" r="95" />
        <circle cx="198" cy="160" r="120" />
      </g>

      {/* Nose bridge contour shading */}
      <ellipse cx="198" cy="164" rx="8" ry="18" fill="#000000" fillOpacity="0.16" />

      {/* Left Angular Spider-Man Eye Lens */}
      <path
        d="M126 130 Q154 134 180 156 Q168 176 144 172 Q124 166 126 130 Z"
        fill="#090d14"
      />
      <path
        d="M132 137 Q154 140 172 155 Q163 169 146 166 Q131 161 132 137 Z"
        fill="url(#eyeLensGrad)"
      />

      {/* Right Angular Spider-Man Eye Lens */}
      <path
        d="M270 130 Q242 134 216 156 Q228 176 252 172 Q272 166 270 130 Z"
        fill="#090d14"
      />
      <path
        d="M264 137 Q242 140 224 155 Q233 169 250 166 Q265 161 264 137 Z"
        fill="url(#eyeLensGrad)"
      />
    </g>

    {/* Soft Rim Highlight on Head */}
    <path
      d="M198 52 C142 52 103 92 103 152 C103 206 132 276 198 292 C264 276 293 206 293 152 C293 92 254 52 198 52 Z"
      fill="none"
      stroke="#fca5a5"
      strokeOpacity="0.22"
      strokeWidth="1.5"
    />
  </svg>
);

interface FolderDocItem {
  restTransform: string;
  hoverTransform: string;
  content: React.ReactNode;
}

interface FolderCardProps {
  count: number;
  label: string;
  items: FolderDocItem[];
  onClick: () => void;
}

const FolderCard: React.FC<FolderCardProps> = ({ count, label, items, onClick }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="group relative w-full text-left pt-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-3xl"
    >
      <div className="relative h-56 sm:h-60 w-full transition-transform duration-300 group-hover:-translate-y-1">
        {/* Backplate: Exact macOS-style curved folder silhouette */}
        <svg
          viewBox="0 0 360 225"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full drop-shadow-[0_18px_36px_rgba(0,0,0,0.55)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="folderBackGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2b313c" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#12161f" stopOpacity="0.96" />
            </linearGradient>
          </defs>
          <path
            d="M 22 4 L 122 4 C 136 4, 144 12, 154 24 C 160 31, 168 34, 180 34 L 336 34 C 349 34, 358 43, 358 56 L 358 201 C 358 214, 349 223, 336 223 L 24 223 C 11 223, 2 214, 2 201 L 2 26 C 2 13, 11 4, 22 4 Z"
            fill="url(#folderBackGrad)"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1.5"
          />
        </svg>

        {/* Fanned Miniature Documents / Files Inside the Folder Pocket */}
        <div
          className="absolute inset-x-3 top-6 bottom-6 flex items-center justify-center pointer-events-none scale-[0.82] min-[380px]:scale-[0.9] sm:scale-95 lg:scale-100 origin-center"
          aria-hidden="true"
        >
          {items.map((doc, idx) => (
            <div
              key={idx}
              style={{
                transform: hovered ? doc.hoverTransform : doc.restTransform,
                zIndex: idx + 1,
                transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="absolute w-28 sm:w-32 h-32 sm:h-36 origin-bottom will-change-transform"
            >
              {doc.content}
            </div>
          ))}
        </div>

        {/* Smoked Translucent Frosted Glass Front Flap (documents faintly visible behind it) */}
        <div
          className="absolute inset-x-0 bottom-0 h-[56%] z-20 rounded-[22px] overflow-hidden border border-white/15 border-t-white/25 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_12px_30px_rgba(0,0,0,0.5)] px-6 py-5 flex items-end justify-between"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.11) 0%, rgba(28,33,44,0.68) 38%, rgba(12,15,22,0.88) 100%)',
          }}
        >
          <div>
            <div className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums leading-none mb-1">
              {count}
            </div>
            <div className="text-sm font-medium text-slate-200">{label}</div>
          </div>

          {/* Video-accurate 3-circle pill indicator */}
          <span
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-white/20 bg-white/[0.04] group-hover:border-blue-400/50 transition-colors"
            aria-hidden="true"
          >
            <span className="w-1.5 h-1.5 rounded-full border border-white/70" />
            <span className="w-1.5 h-1.5 rounded-full border border-white/70" />
            <span className="w-1.5 h-1.5 rounded-full border border-white/70" />
          </span>
        </div>
      </div>
    </button>
  );
};
