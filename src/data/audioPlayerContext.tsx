import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AudioTrack, getAudioPlaylist } from './audioPlaylist';

interface AudioPlayerContextValue {
  tracks: AudioTrack[];
  trackIndex: number;
  currentTrack: AudioTrack;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isRepeat: boolean;
  eqLevels: number[];
  togglePlay: () => void;
  playNext: () => void;
  playPrev: () => void;
  seek: (seconds: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  toggleRepeat: () => void;
  selectTrack: (index: number) => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

export const AudioPlayerProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const tracks = useMemo(() => getAudioPlaylist(), []);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(tracks[0]?.durationSec || 0);
  const [volume, setVolumeState] = useState(0.65);
  const [isMuted, setIsMuted] = useState(false);
  const [isRepeat, setIsRepeat] = useState(true);
  const [eqLevels, setEqLevels] = useState<number[]>([22, 36, 26, 44, 30, 38, 24, 32]);

  const currentTrack = tracks[trackIndex] ?? tracks[0];
  const isFileTrack = Boolean(currentTrack?.src);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const userPausedRef = useRef(false);
  const isRepeatRef = useRef(isRepeat);
  isRepeatRef.current = isRepeat;
  const trackIndexRef = useRef(trackIndex);
  trackIndexRef.current = trackIndex;

  // Web Audio synth fallback refs (only used if src/audio/ has no files)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const stepTimerRef = useRef<number | null>(null);
  const progressTimerRef = useRef<number | null>(null);
  const chordStepRef = useRef(0);

  const ensureAudioEl = useCallback(() => {
    if (!audioElRef.current) {
      const audio = new Audio();
      audio.preload = 'auto';
      audio.crossOrigin = 'anonymous';
      audioElRef.current = audio;
    }
    return audioElRef.current;
  }, []);

  const ensureSynthContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = isMuted ? 0 : volume * 0.25;
      master.connect(ctx.destination);
      audioCtxRef.current = ctx;
      masterGainRef.current = master;
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, [isMuted, volume]);

  const triggerChord = useCallback((freqs: number[]) => {
    const ctx = audioCtxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    const dur = 2.4;

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(950, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.28 : 0.16, now + 0.25);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(master);

      osc.start(now + idx * 0.04);
      osc.stop(now + dur + 0.05);
    });
  }, []);

  // Sync HTMLAudioElement source, listeners, and auto-play on mount / track change
  useEffect(() => {
    if (!isFileTrack || !currentTrack?.src) return;
    const audio = ensureAudioEl();

    if (audio.src !== new URL(currentTrack.src, window.location.href).href) {
      audio.src = currentTrack.src;
      audio.load();
      setCurrentTime(0);
      setDuration(currentTrack.durationSec || 0);
    }

    audio.volume = isMuted ? 0 : volume;
    audio.muted = isMuted;

    const handleLoadedMeta = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      if (tracks.length === 1) {
        if (isRepeatRef.current) {
          audio.currentTime = 0;
          audio.play().catch(() => {});
        } else {
          setIsPlaying(false);
        }
        return;
      }
      const nextIdx = (trackIndexRef.current + 1) % tracks.length;
      if (nextIdx === 0 && !isRepeatRef.current) {
        setIsPlaying(false);
        return;
      }
      userPausedRef.current = false;
      setTrackIndex(nextIdx);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMeta);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    const attemptAutoPlay = async () => {
      if (userPausedRef.current) return;
      try {
        await audio.play();
      } catch {
        // Navigateur bloque l'autoplay sans interaction : attendre le premier geste utilisateur
      }
    };
    void attemptAutoPlay();

    const unlockOnGesture = () => {
      if (userPausedRef.current) return;
      if (audio.paused) {
        audio.play().catch(() => {});
      }
    };

    window.addEventListener('pointerdown', unlockOnGesture, { once: true, passive: true });
    window.addEventListener('touchstart', unlockOnGesture, { once: true, passive: true });
    window.addEventListener('keydown', unlockOnGesture, { once: true });

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMeta);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('touchstart', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };
  }, [currentTrack, ensureAudioEl, isFileTrack, tracks.length]);

  // Keep volume & mute synced immediately
  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.volume = isMuted ? 0 : volume;
      audioElRef.current.muted = isMuted;
    }
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        isMuted ? 0 : volume * 0.25,
        audioCtxRef.current.currentTime,
        0.04
      );
    }
  }, [volume, isMuted]);

  // Animate equalizer while playing
  useEffect(() => {
    if (!isPlaying) {
      setEqLevels([20, 32, 24, 38, 28, 34, 22, 26]);
      return;
    }
    const timer = window.setInterval(() => {
      setEqLevels(Array.from({ length: 8 }, () => Math.floor(25 + Math.random() * 72)));
    }, 220);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  // Fallback Web Audio synth playback if src/audio/ has zero files
  useEffect(() => {
    if (isFileTrack || !currentTrack?.chords || !currentTrack.bpm) return;
    if (!isPlaying) {
      if (stepTimerRef.current) window.clearInterval(stepTimerRef.current);
      if (progressTimerRef.current) window.clearInterval(progressTimerRef.current);
      return;
    }

    ensureSynthContext();
    triggerChord(currentTrack.chords[chordStepRef.current % currentTrack.chords.length]);
    const chordIntervalMs = Math.round((60 / currentTrack.bpm) * 4 * 1000);

    stepTimerRef.current = window.setInterval(() => {
      if (!currentTrack.chords) return;
      chordStepRef.current = (chordStepRef.current + 1) % currentTrack.chords.length;
      triggerChord(currentTrack.chords[chordStepRef.current]);
    }, chordIntervalMs);

    progressTimerRef.current = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 0.25 >= currentTrack.durationSec) {
          if (isRepeatRef.current && tracks.length === 1) return 0;
          setTrackIndex((i) => (i + 1) % tracks.length);
          return 0;
        }
        return prev + 0.25;
      });
    }, 250);

    return () => {
      if (stepTimerRef.current) window.clearInterval(stepTimerRef.current);
      if (progressTimerRef.current) window.clearInterval(progressTimerRef.current);
    };
  }, [isFileTrack, isPlaying, currentTrack, tracks.length, ensureSynthContext, triggerChord]);

  // First-gesture start for fallback synth if no files exist in src/audio/
  useEffect(() => {
    if (isFileTrack) return;
    const unlockSynth = () => {
      if (!userPausedRef.current) {
        setIsPlaying(true);
      }
    };
    window.addEventListener('pointerdown', unlockSynth, { once: true, passive: true });
    window.addEventListener('keydown', unlockSynth, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockSynth);
      window.removeEventListener('keydown', unlockSynth);
    };
  }, [isFileTrack]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const togglePlay = useCallback(() => {
    if (isFileTrack && audioElRef.current) {
      if (audioElRef.current.paused) {
        userPausedRef.current = false;
        audioElRef.current.play().catch(() => {});
      } else {
        userPausedRef.current = true;
        audioElRef.current.pause();
      }
      return;
    }
    setIsPlaying((prev) => {
      userPausedRef.current = prev;
      return !prev;
    });
  }, [isFileTrack]);

  const selectTrack = useCallback((index: number) => {
    const safeIdx = ((index % tracks.length) + tracks.length) % tracks.length;
    userPausedRef.current = false;
    chordStepRef.current = 0;
    setCurrentTime(0);
    setTrackIndex(safeIdx);
    if (!isFileTrack) {
      setDuration(tracks[safeIdx]?.durationSec || 0);
      setIsPlaying(true);
    }
  }, [tracks, isFileTrack]);

  const playNext = useCallback(() => {
    if (tracks.length === 1 && isFileTrack && audioElRef.current) {
      audioElRef.current.currentTime = 0;
      userPausedRef.current = false;
      audioElRef.current.play().catch(() => {});
      return;
    }
    selectTrack(trackIndex + 1);
  }, [tracks.length, isFileTrack, selectTrack, trackIndex]);

  const playPrev = useCallback(() => {
    if (tracks.length === 1 && isFileTrack && audioElRef.current) {
      audioElRef.current.currentTime = 0;
      userPausedRef.current = false;
      audioElRef.current.play().catch(() => {});
      return;
    }
    selectTrack(trackIndex - 1);
  }, [tracks.length, isFileTrack, selectTrack, trackIndex]);

  const seek = useCallback(
    (seconds: number) => {
      const clamped = Math.max(0, Math.min(seconds, duration || seconds));
      setCurrentTime(clamped);
      if (isFileTrack && audioElRef.current) {
        audioElRef.current.currentTime = clamped;
      }
    },
    [duration, isFileTrack]
  );

  const setVolume = useCallback((vol: number) => {
    setVolumeState(vol);
    if (vol > 0) setIsMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((m) => !m);
  }, []);

  const toggleRepeat = useCallback(() => {
    setIsRepeat((r) => !r);
  }, []);

  return (
    <AudioPlayerContext.Provider
      value={{
        tracks,
        trackIndex,
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        isRepeat,
        eqLevels,
        togglePlay,
        playNext,
        playPrev,
        seek,
        setVolume,
        toggleMute,
        toggleRepeat,
        selectTrack,
      }}
    >
      {children}
    </AudioPlayerContext.Provider>
  );
};

export function useAudioPlayer(): AudioPlayerContextValue {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) {
    throw new Error('useAudioPlayer must be used within AudioPlayerProvider');
  }
  return ctx;
}
