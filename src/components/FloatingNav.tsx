import React from 'react';
import { motion } from 'motion/react';
import { Language, TRANSLATIONS } from '../data/i18n';

export type NavSection = 'home' | 'about' | 'portfolio' | 'contact';

interface FloatingNavProps {
  activeSection: NavSection;
  isLightSurface: boolean;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onNavigate: (section: NavSection) => void;
}

export const FloatingNav: React.FC<FloatingNavProps> = ({
  activeSection,
  isLightSurface,
  lang,
  onChangeLang,
  onNavigate,
}) => {
  const t = TRANSLATIONS[lang].nav;

  const navItems: { id: NavSection; label: string }[] = [
    { id: 'home', label: t.home },
    { id: 'about', label: t.about },
    { id: 'portfolio', label: t.portfolio },
    { id: 'contact', label: t.contact },
  ];

  return (
    <header className="fixed top-7 sm:top-5 left-0 right-0 z-50 flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-4 pointer-events-none">
      <nav
        aria-label={t.ariaLabel}
        className={`pointer-events-auto relative flex items-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 rounded-full border backdrop-blur-xl transition-colors duration-300 max-w-full ${
          isLightSurface
            ? 'bg-white/85 border-slate-200/90 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.16)]'
            : 'bg-slate-900/65 border-white/15 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.55)]'
        }`}
      >
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative px-2.5 min-[380px]:px-3 sm:px-5 py-1.5 sm:py-2 rounded-full text-[11px] min-[380px]:text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isActive
                  ? 'text-white'
                  : isLightSurface
                    ? 'text-slate-700 hover:text-slate-950'
                    : 'text-slate-200 hover:text-white'
              }`}
            >
              {isActive && (
                <>
                  {/* Cute perched mascot character sliding with the active tab */}
                  <motion.div
                    layoutId="nav-mascot"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute -top-5 sm:-top-6 left-1/2 -translate-x-1/2 pointer-events-none select-none"
                    aria-hidden="true"
                  >
                    <motion.svg
                      width="30"
                      height="26"
                      viewBox="0 0 36 30"
                      fill="none"
                      animate={{ y: [0, -2, 0] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-6 h-5 sm:w-[30px] sm:h-[26px] drop-shadow-[0_4px_8px_rgba(0,0,0,0.35)]"
                    >
                      <circle cx="18" cy="4" r="2.2" fill="#FFFFFF" />
                      <rect x="17" y="5" width="2" height="4" rx="1" fill="#FFFFFF" />
                      <rect
                        x="4"
                        y="7"
                        width="28"
                        height="20"
                        rx="10"
                        fill="#FFFFFF"
                        stroke={isLightSurface ? '#CBD5E1' : '#E2E8F0'}
                        strokeWidth="1.2"
                      />
                      <ellipse cx="9" cy="26.5" rx="3.2" ry="2" fill="#FFFFFF" />
                      <ellipse cx="27" cy="26.5" rx="3.2" ry="2" fill="#FFFFFF" />
                      <motion.ellipse
                        cx="13"
                        cy="16.5"
                        rx="2.3"
                        ry="2.8"
                        fill="#0F172A"
                        animate={{ scaleY: [1, 1, 0.15, 1, 1] }}
                        transition={{ duration: 3.6, repeat: Infinity, times: [0, 0.45, 0.5, 0.55, 1] }}
                        style={{ transformOrigin: '13px 16.5px' }}
                      />
                      <motion.ellipse
                        cx="23"
                        cy="16.5"
                        rx="2.3"
                        ry="2.8"
                        fill="#0F172A"
                        animate={{ scaleY: [1, 1, 0.15, 1, 1] }}
                        transition={{ duration: 3.6, repeat: Infinity, times: [0, 0.45, 0.5, 0.55, 1] }}
                        style={{ transformOrigin: '23px 16.5px' }}
                      />
                      <path
                        d="M16 20.5C16.7 21.3 19.3 21.3 20 20.5"
                        stroke="#0F172A"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </motion.svg>
                  </motion.div>

                  {/* Active blue capsule */}
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-blue-600 shadow-[0_6px_18px_rgba(37,99,235,0.48)]"
                    aria-hidden="true"
                  />
                </>
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Compact Bilingual FR / EN Switcher */}
      <div
        role="group"
        aria-label="Language switcher"
        className={`pointer-events-auto flex items-center gap-0.5 p-1 rounded-full border backdrop-blur-xl transition-colors duration-300 shrink-0 ${
          isLightSurface
            ? 'bg-white/85 border-slate-200/90 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.16)]'
            : 'bg-slate-900/65 border-white/15 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.55)]'
        }`}
      >
        {(['fr', 'en'] as const).map((code) => {
          const active = lang === code;
          return (
            <button
              key={code}
              type="button"
              onClick={() => onChangeLang(code)}
              aria-pressed={active}
              className={`px-2 sm:px-2.5 py-1.5 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                active
                  ? 'bg-blue-600 text-white shadow-xs'
                  : isLightSurface
                    ? 'text-slate-600 hover:text-slate-950'
                    : 'text-slate-300 hover:text-white'
              }`}
            >
              {code.toUpperCase()}
            </button>
          );
        })}
      </div>
    </header>
  );
};
