'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { DEFAULT_CMS_STATE } from '@/lib/cms-defaults';
import { subscribeCmsUpdates } from '@/lib/cms-client';
import {
  fetchPublicSiteContent,
  subscribePublicSiteContent,
} from '@/lib/cms-firestore';
import type { AudioLectureItem, CmsState } from '@/lib/cms-types';
import { sanitizeHref, sanitizeStreamCode } from '@/lib/url-safety';

interface ScholarContextValue {
  // Live CMS state synced with /admin
  cms: CmsState;
  refreshCms: () => Promise<void>;

  // Study theme mode
  isDark: boolean;
  toggleTheme: () => void;

  // Global search palette
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  // Shared Audio Player state across section + persistent mini-player
  activeTrack: AudioLectureItem;
  isPlaying: boolean;
  isBuffering: boolean;
  audioError: boolean;
  useEmbedFallback: boolean;
  currentTime: number;
  durationSec: number;
  playbackRate: 1 | 1.25 | 1.5;
  voiceNarration: boolean;
  miniPlayerDismissed: boolean;
  favoriteAudioIds: string[];
  selectTrack: (lecture: AudioLectureItem) => void;
  togglePlay: () => void;
  stepTrack: (dir: 'prev' | 'next') => void;
  seekTo: (sec: number) => void;
  cycleRate: () => void;
  toggleNarration: () => void;
  dismissMiniPlayer: () => void;
  toggleFavoriteAudio: (id: string) => void;
}

const ScholarContext = createContext<ScholarContextValue | null>(null);

export function ScholarProvider({ children }: { children: React.ReactNode }) {
  const [cms, setCms] = useState<CmsState>(DEFAULT_CMS_STATE);
  const [isDark, setIsDark] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [activeTrack, setActiveTrack] = useState<AudioLectureItem>(
    DEFAULT_CMS_STATE.audioLectures[0]
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [useProxySource, setUseProxySource] = useState(false);
  const [useEmbedFallback, setUseEmbedFallback] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [durationSec, setDurationSec] = useState(
    DEFAULT_CMS_STATE.audioLectures[0].durationSec
  );
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [voiceNarration, setVoiceNarration] = useState(false);
  const [miniPlayerDismissed, setMiniPlayerDismissed] = useState(false);
  const [favoriteAudioIds, setFavoriteAudioIds] = useState<string[]>([]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const shouldResumeAfterFallbackRef = useRef(false);
  const intendedPlayingRef = useRef(false);
  const switchingTrackRef = useRef(false);

  const refreshCms = useCallback(async () => {
    const latest = await fetchPublicSiteContent();
    setCms(latest);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchPublicSiteContent().then((latest) => {
      if (!cancelled) setCms(latest);
    });
    const unsubFirestore = subscribePublicSiteContent((latest) => {
      if (!cancelled) setCms(latest);
    });
    const unsubLocal = subscribeCmsUpdates(() => {
      void refreshCms();
    });
    return () => {
      cancelled = true;
      unsubFirestore();
      unsubLocal();
    };
  }, [refreshCms]);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  }, []);

  // Keyboard shortcut Cmd/Ctrl+K for global archive search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const safeStreamCode = sanitizeStreamCode(activeTrack.streamCode);
  const safeDirectStreamUrl = sanitizeHref(activeTrack.streamUrl, '');
  const resolvedAudioSrc =
    useProxySource && safeStreamCode
      ? `/api/audio?code=${encodeURIComponent(safeStreamCode)}`
      : safeDirectStreamUrl || undefined;

  // Keep playbackRate synced on the HTMLAudioElement
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // If proxy fallback kicks in while user wanted playback, reload and resume
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (shouldResumeAfterFallbackRef.current) {
      shouldResumeAfterFallbackRef.current = false;
      audio.load();
      audio.playbackRate = playbackRate;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsBuffering(false);
          setIsPlaying(false);
        });
      }
    }
  }, [resolvedAudioSrc, playbackRate]);

  // Arabic speech synthesis summary readout (independent of MP3 playback)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (voiceNarration) {
      const text = `${activeTrack.title}. ${activeTrack.summary}`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = playbackRate;
      utterance.onend = () => setVoiceNarration(false);
      utterance.onerror = () => setVoiceNarration(false);
      window.speechSynthesis.speak(utterance);
    }
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [voiceNarration, activeTrack, playbackRate]);

  const startPlaybackOnElement = useCallback(
    (track: AudioLectureItem, resetTime: boolean) => {
      const audio = audioRef.current;
      if (!audio) return;
      intendedPlayingRef.current = true;
      const safeCode = sanitizeStreamCode(track.streamCode);
      const safeDirect = sanitizeHref(track.streamUrl, '');
      const targetSrc =
        safeDirect ||
        (safeCode ? `/api/audio?code=${encodeURIComponent(safeCode)}` : '');
      if (!targetSrc) {
        switchingTrackRef.current = false;
        intendedPlayingRef.current = false;
        setIsBuffering(false);
        setIsPlaying(false);
        setAudioError(true);
        setUseEmbedFallback(true);
        return;
      }
      if (audio.getAttribute('src') !== targetSrc) {
        switchingTrackRef.current = true;
        audio.setAttribute('src', targetSrc);
        audio.load();
      }
      if (resetTime) {
        audio.currentTime = 0;
      }
      audio.playbackRate = playbackRate;
      setIsBuffering(true);
      setAudioError(false);
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          switchingTrackRef.current = false;
          setIsBuffering(false);
        });
      }
    },
    [playbackRate]
  );

  const selectTrack = useCallback(
    (lecture: AudioLectureItem) => {
      setMiniPlayerDismissed(false);
      setUseEmbedFallback(false);
      setUseProxySource(false);
      setAudioError(false);

      const audio = audioRef.current;
      if (activeTrack.id === lecture.id) {
        if (isPlaying) {
          intendedPlayingRef.current = false;
          audio?.pause();
          setIsPlaying(false);
          setIsBuffering(false);
        } else {
          setIsPlaying(true);
          startPlaybackOnElement(lecture, false);
        }
        return;
      }

      setActiveTrack(lecture);
      setCurrentTime(0);
      setDurationSec(lecture.durationSec);
      setIsPlaying(true);
      startPlaybackOnElement(lecture, true);
    },
    [activeTrack.id, isPlaying, startPlaybackOnElement]
  );

  const togglePlay = useCallback(() => {
    setMiniPlayerDismissed(false);
    const audio = audioRef.current;
    if (isPlaying) {
      intendedPlayingRef.current = false;
      audio?.pause();
      setIsPlaying(false);
      setIsBuffering(false);
      return;
    }
    setIsPlaying(true);
    startPlaybackOnElement(activeTrack, false);
  }, [activeTrack, isPlaying, startPlaybackOnElement]);

  const stepTrack = useCallback(
    (dir: 'prev' | 'next') => {
      setMiniPlayerDismissed(false);
      setUseEmbedFallback(false);
      setUseProxySource(false);
      setAudioError(false);

      const list = cms.audioLectures;
      if (list.length === 0) return;
      const idx = list.findIndex((item) => item.id === activeTrack.id);
      const safeIdx = idx === -1 ? 0 : idx;
      const nextIndex =
        dir === 'next'
          ? (safeIdx + 1) % list.length
          : (safeIdx - 1 + list.length) % list.length;
      const nextLecture = list[nextIndex];
      setActiveTrack(nextLecture);
      setCurrentTime(0);
      setDurationSec(nextLecture.durationSec);
      setIsPlaying(true);
      startPlaybackOnElement(nextLecture, true);
    },
    [activeTrack.id, cms.audioLectures, startPlaybackOnElement]
  );

  const seekTo = useCallback((sec: number) => {
    setCurrentTime(sec);
    if (audioRef.current && Number.isFinite(sec)) {
      audioRef.current.currentTime = sec;
    }
  }, []);

  const cycleRate = useCallback(() => {
    setPlaybackRate((prev) => (prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1));
  }, []);

  const toggleNarration = useCallback(() => {
    setVoiceNarration((prev) => {
      const next = !prev;
      if (next && audioRef.current && !audioRef.current.paused) {
        intendedPlayingRef.current = false;
        audioRef.current.pause();
        setIsPlaying(false);
      }
      return next;
    });
  }, []);

  const dismissMiniPlayer = useCallback(() => {
    intendedPlayingRef.current = false;
    audioRef.current?.pause();
    setIsPlaying(false);
    setIsBuffering(false);
    setMiniPlayerDismissed(true);
  }, []);

  const toggleFavoriteAudio = useCallback((id: string) => {
    setFavoriteAudioIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  return (
    <ScholarContext.Provider
      value={{
        cms,
        refreshCms,
        isDark,
        toggleTheme,
        searchOpen,
        setSearchOpen,
        activeTrack,
        isPlaying,
        isBuffering,
        audioError,
        useEmbedFallback,
        currentTime,
        durationSec,
        playbackRate,
        voiceNarration,
        miniPlayerDismissed,
        favoriteAudioIds,
        selectTrack,
        togglePlay,
        stepTrack,
        seekTo,
        cycleRate,
        toggleNarration,
        dismissMiniPlayer,
        toggleFavoriteAudio,
      }}
    >
      <audio
        ref={audioRef}
        src={resolvedAudioSrc}
        preload="metadata"
        playsInline
        className="hidden"
        onLoadStart={() => {
          if (isPlaying) setIsBuffering(true);
        }}
        onWaiting={() => setIsBuffering(true)}
        onCanPlay={() => {
          switchingTrackRef.current = false;
          setIsBuffering(false);
        }}
        onPlaying={() => {
          switchingTrackRef.current = false;
          setIsPlaying(true);
          setIsBuffering(false);
          setAudioError(false);
        }}
        onPause={() => {
          if (switchingTrackRef.current) return;
          intendedPlayingRef.current = false;
          setIsBuffering(false);
          setIsPlaying(false);
        }}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) {
            setDurationSec(Math.round(d));
          }
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(Math.floor(e.currentTarget.currentTime));
        }}
        onEnded={() => {
          intendedPlayingRef.current = false;
          switchingTrackRef.current = false;
          setIsPlaying(false);
          setIsBuffering(false);
          setCurrentTime(0);
        }}
        onError={() => {
          switchingTrackRef.current = false;
          setIsBuffering(false);
          if (!useProxySource) {
            shouldResumeAfterFallbackRef.current = intendedPlayingRef.current;
            setUseProxySource(true);
            return;
          }
          intendedPlayingRef.current = false;
          setIsPlaying(false);
          setAudioError(true);
          setUseEmbedFallback(true);
        }}
      />
      {children}
    </ScholarContext.Provider>
  );
}

export function useScholar() {
  const ctx = useContext(ScholarContext);
  if (!ctx) {
    throw new Error('useScholar must be used inside ScholarProvider');
  }
  return ctx;
}
