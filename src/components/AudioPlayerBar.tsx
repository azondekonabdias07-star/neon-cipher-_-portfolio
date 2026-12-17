import React, { useEffect, useRef } from 'react';
import { Language, TRANSLATIONS } from '../data/i18n';

export const SPOTIFY_EMBED_URL =
  'https://open.spotify.com/embed/artist/7bXgB6jMjp9ATFy66eO08Z?utm_source=generator&theme=0&autoplay=1';

const SpotifyBrandIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#1DB954" />
    <path
      d="M16.95 16.45a.68.68 0 0 1-.94.23c-2.57-1.57-5.81-1.93-9.62-1.06a.69.69 0 0 1-.3-1.34c4.17-.95 7.75-.54 10.63 1.22.33.2.43.62.23.95Zm1.34-2.98a.86.86 0 0 1-1.18.28c-2.94-1.81-7.42-2.33-10.9-1.27a.86.86 0 0 1-.5-1.64c3.97-1.21 8.91-.62 12.29 1.46.4.25.53.78.29 1.17Zm.12-3.1c-3.53-2.1-9.36-2.29-12.73-1.27a1.03 1.03 0 1 1-.6-1.97c3.87-1.17 10.3-.95 14.37 1.47a1.03 1.03 0 0 1-1.04 1.77Z"
      fill="#121212"
    />
  </svg>
);

export const AudioPlayerBar: React.FC<{ lang: Language }> = ({ lang }) => {
  const t = TRANSLATIONS[lang].audio;
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const lastScrollYRef = useRef(0);
  const lastUserInputAtRef = useRef(0);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const markUserInput = () => {
      lastUserInputAtRef.current = performance.now();
    };

    const preventAutomaticScrollToPlayer = () => {
      const iframe = iframeRef.current;
      if (!iframe) return;

      const currentScrollY = window.scrollY;
      const previousScrollY = lastScrollYRef.current;
      const scrollDelta = currentScrollY - previousScrollY;
      const { top, bottom } = iframe.getBoundingClientRect();
      const previousTop = top + scrollDelta;
      const previousBottom = bottom + scrollDelta;
      const scrollingTowardOffscreenPlayer =
        (scrollDelta > 0 && previousTop >= window.innerHeight) ||
        (scrollDelta < 0 && previousBottom <= 0);

      if (
        scrollingTowardOffscreenPlayer &&
        performance.now() - lastUserInputAtRef.current > 1500
      ) {
        window.scrollTo({ top: previousScrollY, behavior: 'instant' });
        return;
      }

      lastScrollYRef.current = currentScrollY;
    };

    const userInputEvents = [
      'wheel',
      'touchstart',
      'touchmove',
      'pointerdown',
      'pointermove',
      'keydown',
    ];
    userInputEvents.forEach((event) =>
      window.addEventListener(event, markUserInput, { passive: true })
    );
    window.addEventListener('scroll', preventAutomaticScrollToPlayer, { passive: true });

    return () => {
      userInputEvents.forEach((event) => window.removeEventListener(event, markUserInput));
      window.removeEventListener('scroll', preventAutomaticScrollToPlayer);
    };
  }, []);

  return (
    <div className="bg-[#121212] text-white border-t border-white/10">
      {/* Spotify Brand Header */}
      <div className="flex items-center gap-2.5 px-3.5 py-2.5 sm:px-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <SpotifyBrandIcon />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{t.spotifyTitle}</div>
            <div className="text-[11px] text-neutral-400 truncate">{t.spotifySubtitle}</div>
          </div>
        </div>
      </div>

      {/* Official Spotify Artist & Tracks Embed */}
      <div className="px-2.5 pb-2.5 sm:px-3 sm:pb-3">
        <iframe
          ref={iframeRef}
          title={t.spotifyIframeTitle}
          src={SPOTIFY_EMBED_URL}
          width="100%"
          height="352"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="eager"
          className="w-full h-[352px] border-0 rounded-xl bg-[#181818] block"
        />
      </div>
    </div>
  );
};
