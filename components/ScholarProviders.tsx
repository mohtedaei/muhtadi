'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { AUDIO_LECTURES, type AudioLecture } from '@/lib/scholar-data';

interface ScholarContextValue {
  // Study theme mode
  isDark: boolean;
  toggleTheme: () => void;

  // Global search palette
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  // Shared Audio Player state across section + persistent mini-player
  activeTrack: AudioLecture;
  isPlaying: boolean;
  currentTime: number;
  playbackRate: 1 | 1.25 | 1.5;
  voiceNarration: boolean;
  miniPlayerDismissed: boolean;
  favoriteAudioIds: string[];
  selectTrack: (lecture: AudioLecture) => void;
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
  const [isDark, setIsDark] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [activeTrack, setActiveTrack] = useState<AudioLecture>(AUDIO_LECTURES[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [voiceNarration, setVoiceNarration] = useState(false);
  const [miniPlayerDismissed, setMiniPlayerDismissed] = useState(false);
  const [favoriteAudioIds, setFavoriteAudioIds] = useState<string[]>([]);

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

  // Audio timer progression
  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = Math.round(1000 / playbackRate);
    const id = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= activeTrack.durationSec) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isPlaying, playbackRate, activeTrack.durationSec]);

  // Arabic speech synthesis summary readout
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (isPlaying && voiceNarration) {
      const text = `${activeTrack.title}. ${activeTrack.summary}`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = playbackRate;
      window.speechSynthesis.speak(utterance);
    }
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isPlaying, voiceNarration, activeTrack, playbackRate]);

  const selectTrack = useCallback(
    (lecture: AudioLecture) => {
      setMiniPlayerDismissed(false);
      if (activeTrack.id === lecture.id) {
        setIsPlaying((prev) => !prev);
        return;
      }
      setActiveTrack(lecture);
      setCurrentTime(0);
      setIsPlaying(true);
    },
    [activeTrack.id]
  );

  const togglePlay = useCallback(() => {
    setMiniPlayerDismissed(false);
    setIsPlaying((prev) => !prev);
  }, []);

  const stepTrack = useCallback(
    (dir: 'prev' | 'next') => {
      setMiniPlayerDismissed(false);
      const idx = AUDIO_LECTURES.findIndex((item) => item.id === activeTrack.id);
      if (idx === -1) return;
      const nextIndex =
        dir === 'next'
          ? (idx + 1) % AUDIO_LECTURES.length
          : (idx - 1 + AUDIO_LECTURES.length) % AUDIO_LECTURES.length;
      setActiveTrack(AUDIO_LECTURES[nextIndex]);
      setCurrentTime(0);
      setIsPlaying(true);
    },
    [activeTrack.id]
  );

  const seekTo = useCallback((sec: number) => {
    setCurrentTime(sec);
  }, []);

  const cycleRate = useCallback(() => {
    setPlaybackRate((prev) => (prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1));
  }, []);

  const toggleNarration = useCallback(() => {
    setVoiceNarration((prev) => !prev);
  }, []);

  const dismissMiniPlayer = useCallback(() => {
    setIsPlaying(false);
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
        isDark,
        toggleTheme,
        searchOpen,
        setSearchOpen,
        activeTrack,
        isPlaying,
        currentTime,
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
