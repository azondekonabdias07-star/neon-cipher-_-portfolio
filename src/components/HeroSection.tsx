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
  const [personCutoutUrl, setPersonCutoutUrl] = useState<string | null>(null);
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

  // Remove the solid pure-white studio backdrop from the generated person figure via border flood-fill
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = HERO_PERSON_PATH;

    img.onload = () => {
      if (cancelled) return;
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const { data, width, height } = imageData;
      const visited = new Uint8Array(width * height);
      const queue = new Int32Array(width * height);
      let head = 0;
      let tail = 0;

      const isBackdropWhite = (idx: number) => {
        const p = idx * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        return r >= 238 && g >= 238 && b >= 238 && maxC - minC <= 12;
      };

      const enqueue = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= width || y >= height) return;
        const idx = y * width + x;
        if (visited[idx]) return;
        if (isBackdropWhite(idx)) {
          visited[idx] = 1;
          queue[tail++] = idx;
        }
      };

      for (let x = 0; x < width; x++) {
        enqueue(x, 0);
        enqueue(x, height - 1);
      }
      for (let y = 0; y < height; y++) {
        enqueue(0, y);
        enqueue(width - 1, y);
      }

      while (head < tail) {
        const curr = queue[head++];
        data[curr * 4 + 3] = 0;
        const cx = curr % width;
        const cy = (curr - cx) / width;
        enqueue(cx + 1, cy);
        enqueue(cx - 1, cy);
        enqueue(cx, cy + 1);
        enqueue(cx, cy - 1);
      }

      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const idx = y * width + x;
          if (visited[idx]) continue;
          const touchesBg =
            visited[idx - 1] ||
            visited[idx + 1] ||
            visited[idx - width] ||
            visited[idx + width];
          if (touchesBg) {
            const p = idx * 4;
            const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
            if (lum > 215) {
              data[p + 3] = Math.round(data[p + 3] * 0.45);
            }
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);
      if (!cancelled) {
        setPersonCutoutUrl(canvas.toDataURL('image/png'));
      }
    };

    return () => {
      cancelled = true;
    };
  }, []);

  const triggerDoorwayEntrance = () => {
    if (isEntering) return;
    setIsEntering(true);
    window.setTimeout(() => {
      onExplore();
      window.setTimeout(() => setIsEntering(false), 750);
    }, 680);
  };

  // Scroll-driven portal opening progress (0 at top -> 1 at 480px scroll)
  const scrollProgress = Math.min(1, Math.max(0, scrollY / 480));
  const bgScale = 1 + scrollProgress * 0.14;
  const textRiseY = -scrollProgress * 95;
  const personShiftY = scrollProgress * 40;

  return (
    <section
      id="home"
      onClick={triggerDoorwayEntrance}
      role="button"
      tabIndex={0}
      aria-label={t.ariaDoorway}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerDoorwayEntrance();
        }
      }}
      className="relative min-h-screen min-h-[100svh] w-full overflow-hidden flex flex-col items-center justify-end bg-[#090c12] cursor-pointer focus-visible:outline-none"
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

      {/* Layer 2: Centered Person Standing in Front of the Mountain & Text (steps into the doorway on click) */}
      <motion.div
        initial={{ opacity: 0, y: 36 }}
        animate={
          isEntering
            ? { opacity: 0, y: 20, scale: 1.24 }
            : { opacity: 1 - scrollProgress * 0.4, y: personShiftY, scale: 1 }
        }
        transition={{ duration: isEntering ? 0.68 : 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-30 flex flex-col items-center justify-end pointer-events-none select-none mt-auto"
      >
        <div className="relative w-[215px] min-[380px]:w-[245px] sm:w-[300px] md:w-[350px] lg:w-[380px] aspect-[3/4] -mb-4">
          {personCutoutUrl ? (
            <img
              src={personCutoutUrl}
              alt={`${profile.displayName} face à la montagne`}
              className="w-full h-full object-contain object-bottom drop-shadow-[0_20px_40px_rgba(0,0,0,0.75)]"
              style={{
                maskImage: 'linear-gradient(to bottom, black 82%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, black 82%, transparent 100%)',
                filter: 'brightness(0.88) contrast(1.06)',
              }}
            />
          ) : (
            <img
              src={HERO_PERSON_PATH}
              alt={`${profile.displayName} face à la montagne`}
              onError={() => console.error(`Impossible de charger l’image du hero : ${HERO_PERSON_PATH}`)}
              className="w-full h-full object-contain object-bottom"
            />
          )}
        </div>
      </motion.div>

      {/* Layer 3: Expanding Dark-Blue Portal Vignette on Doorway Transition */}
      <motion.div
        aria-hidden="true"
        animate={
          isEntering
            ? { opacity: 1 }
            : { opacity: 0 }
        }
        transition={{ duration: 0.65, ease: 'easeInOut' }}
        className="absolute inset-0 z-30 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(9,12,18,0.65)_0%,rgba(9,12,18,0.98)_75%)]"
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
