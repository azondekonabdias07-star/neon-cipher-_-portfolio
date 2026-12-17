import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { UserProfile } from '../data/portfolioData';
import { Language, TRANSLATIONS } from '../data/i18n';
import { SITE_IMAGES } from '../data/siteImages';

interface HeroSectionProps {
  profile: UserProfile;
  lang: Language;
  onExplore: () => void;
}

const HERO_BG_PATH = SITE_IMAGES.heroBackground;
const HERO_PERSON_PATH = SITE_IMAGES.heroPersonCutout;

export const HeroSection: React.FC<HeroSectionProps> = ({ profile, lang, onExplore }) => {
  const t = TRANSLATIONS[lang].hero;
  const [scrollY, setScrollY] = useState(0);
  const [isEntering, setIsEntering] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
      if (window.scrollY < 40 && isEntering) {
        setIsEntering(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isEntering]);

  const triggerDoorwayEntrance = () => {
    if (isEntering) return;
    setIsEntering(true);
    window.setTimeout(() => {
      onExplore();
    }, 680);
  };

  // Scroll-driven portal opening progress (0 at top -> 1 at 480px scroll)
  const scrollProgress = Math.min(1, Math.max(0, scrollY / 480));
  const bgScale = 1 + scrollProgress * 0.14;
  const textRiseY = -scrollProgress * 95;

  return (
    <section
      id="home"
      className="relative min-h-screen min-h-[100svh] w-full overflow-hidden flex flex-col items-center justify-end bg-[#090c12]"
    >
      {/* Layer 0: Mountain + Trees Backdrop (zooms inward like a video doorway on click/scroll) */}
      <motion.div
        animate={
          isEntering
            ? { scale: 1.26, opacity: 0.15, filter: 'blur(6px)' }
            : { scale: bgScale, opacity: 1, filter: 'blur(0px)' }
        }
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 z-0 will-change-transform"
      >
        <img
          src={HERO_BG_PATH}
          alt="Paysage alpin au crépuscule encadré d'arbres"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-slate-950/15 to-[#090c12]/90" />
      </motion.div>

      {/* Doorway Split Wings: Left & Right Tree Framing Curtains that part open like doors */}
      <motion.div
        aria-hidden="true"
        animate={
          isEntering
            ? { x: '-42%', scale: 1.28, opacity: 0 }
            : { x: `${-scrollProgress * 22}%`, scale: 1 + scrollProgress * 0.1, opacity: 1 - scrollProgress * 0.65 }
        }
        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-y-0 left-0 w-[26%] sm:w-[34%] z-20 pointer-events-none overflow-hidden"
        style={{
          maskImage: 'linear-gradient(to right, black 55%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, black 55%, transparent 100%)',
        }}
      >
        <img
          src={HERO_BG_PATH}
          alt=""
          className="h-full w-[300%] max-w-none object-cover object-left brightness-90"
        />
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={
          isEntering
            ? { x: '42%', scale: 1.28, opacity: 0 }
            : { x: `${scrollProgress * 22}%`, scale: 1 + scrollProgress * 0.1, opacity: 1 - scrollProgress * 0.65 }
        }
        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-y-0 right-0 w-[26%] sm:w-[34%] z-20 pointer-events-none overflow-hidden"
        style={{
          maskImage: 'linear-gradient(to left, black 55%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to left, black 55%, transparent 100%)',
        }}
      >
        <img
          src={HERO_BG_PATH}
          alt=""
          className="h-full w-[300%] max-w-none object-cover object-right ml-[-200%] brightness-90"
        />
      </motion.div>

      {/* Layer 1: Bold White Display Text "WELCOME TO MY PORTFOLIO" rising behind the person */}
      <motion.div
        initial={{ opacity: 0, y: 72 }}
        animate={
          isEntering
            ? { opacity: 0, y: -90, scale: 1.14 }
            : { opacity: 1 - scrollProgress * 0.5, y: textRiseY, scale: 1 }
        }
        transition={{ duration: isEntering ? 0.65 : 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 text-center px-4 mb-auto mt-[18svh] sm:mt-[17vh] select-none pointer-events-none"
      >
        <p className="text-[10px] sm:text-xs font-semibold tracking-[0.22em] sm:tracking-[0.28em] uppercase text-blue-100/90 mb-1.5 drop-shadow">
          {profile.fullName} · {profile.displayName}
        </p>
        <p className="text-[10px] sm:text-xs font-mono tracking-[0.16em] uppercase text-sky-300/90 mb-2.5 drop-shadow">
          {t.subtitleRole}
        </p>
        <h1 className="font-display font-black uppercase tracking-tight text-white leading-[0.94] sm:leading-[0.9] text-[clamp(1.95rem,8vw,6.8rem)] drop-shadow-[0_14px_38px_rgba(0,0,0,0.65)] max-w-5xl mx-auto text-balance">
          {t.line1}
          <br />
          {t.line2}
        </h1>
      </motion.div>

      {/* Layer 2: Static person portrait in front of the mountain and text */}
      <div
        className="relative z-30 flex flex-col items-center justify-end pointer-events-none select-none mt-auto"
      >
        <div className="relative w-[215px] min-[380px]:w-[245px] sm:w-[300px] md:w-[350px] lg:w-[380px] aspect-[3/4] -mb-4">
          <img
            src={HERO_PERSON_PATH}
            alt={`${profile.displayName} face à la montagne`}
            className="w-full h-full object-contain object-bottom drop-shadow-[0_20px_40px_rgba(0,0,0,0.75)]"
          />
        </div>
      </div>

      {/* Layer 3: Expanding Dark-Blue Portal Vignette on Doorway Transition */}
      <motion.div
        aria-hidden="true"
        animate={
          isEntering
            ? { opacity: 1 }
            : { opacity: 0 }
        }
        transition={{ duration: 0.65, ease: 'easeInOut' }}
        className="absolute inset-0 z-10 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(9,12,18,0.65)_0%,rgba(9,12,18,0.98)_75%)]"
      />

      {/* Bottom Seamless Blend into About Me */}
      <div
        className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#090c12] via-[#090c12]/75 to-transparent z-30 pointer-events-none"
        aria-hidden="true"
      />

      {/* Click / Scroll Doorway Trigger */}
      <div className="absolute bottom-5 sm:bottom-6 left-1/2 -translate-x-1/2 z-40">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            triggerDoorwayEntrance();
          }}
          className="group flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900/75 hover:bg-blue-600 border border-white/20 hover:border-blue-400 backdrop-blur-md text-xs font-semibold text-white whitespace-nowrap transition-all duration-200 shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <span>{t.enterCta}</span>
          <ArrowDown className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-y-0.5" />
        </button>
      </div>
    </section>
  );
};
