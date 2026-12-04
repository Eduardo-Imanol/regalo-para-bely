import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import giftData from "../config/giftData";

type YouTubePlayerInstance = {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
  loadVideoById: (videoId: string) => void;
  cueVideoById: (videoId: string) => void;
};

type YouTubeEvent = {
  target: YouTubePlayerInstance;
  data: number;
};

type YouTubeOptions = {
  videoId: string;
  playerVars?: Record<string, string | number>;
  events?: {
    onReady?: (event: YouTubeEvent) => void;
    onStateChange?: (event: YouTubeEvent) => void;
    onError?: (event: YouTubeEvent) => void;
  };
};

type YouTubeNamespace = {
  Player: new (element: HTMLElement | string, options: YouTubeOptions) => YouTubePlayerInstance;
};

declare global {
  interface Window {
    YT?: YouTubeNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YouTubeNamespace> | null = null;
let scriptRequested = false;

function loadYouTubeApi(): Promise<YouTubeNamespace> {
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YouTubeNamespace>((resolve, reject) => {
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }

    const previous = window.onYouTubeIframeAPIReady;
    let settled = false;
    const timeout = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error("YouTube API timeout"));
    }, 12000);

    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error("YouTube API unavailable"));
    };

    if (!scriptRequested) {
      scriptRequested = true;
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src="https://www.youtube.com/iframe_api"]',
      );
      if (!existing) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.head.appendChild(script);
      }
    }
  }).catch((error: unknown) => {
    apiPromise = null;
    scriptRequested = false;
    throw error;
  });

  return apiPromise;
}

type MusicActions = {
  start: () => void;
  toggle: () => void;
  toggleMute: () => void;
  next: () => void;
};

type MusicState = {
  isPlaying: boolean;
  isMuted: boolean;
  isReady: boolean;
  hasTrack: boolean;
  progress: number;
  trackIndex: number;
  trackTitle: string;
  trackArtist: string;
};

type MusicContextValue = MusicActions & MusicState;

const MusicActionsContext = createContext<MusicActions | null>(null);
const MusicStateContext = createContext<MusicState | null>(null);

export function MusicProvider({ children }: { children: ReactNode }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayerInstance | null>(null);
  const wantedRef = useRef(false);
  const trackIndexRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [trackIndex, setTrackIndex] = useState(0);

  const tracks = giftData.music.tracks;
  const activeTrack = tracks[trackIndex] ?? tracks[0];
  const hasTrack = tracks.some((t) => t.youtubeVideoId);

  useEffect(() => {
    trackIndexRef.current = trackIndex;
  }, [trackIndex]);

  const findNextPlayable = useCallback(
    (from: number) => {
      for (let i = 1; i <= tracks.length; i += 1) {
        const idx = (from + i) % tracks.length;
        if (tracks[idx]?.youtubeVideoId) return idx;
      }
      return -1;
    },
    [tracks],
  );

  const playTrack = useCallback((idx: number) => {
    const track = tracks[idx];
    const player = playerRef.current;
    if (!track?.youtubeVideoId || !player) return;
    trackIndexRef.current = idx;
    setTrackIndex(idx);
    setProgress(0);
    try {
      player.loadVideoById(track.youtubeVideoId);
    } catch {
      /* noop */
    }
  }, [tracks]);

  const createPlayer = useCallback(() => {
    if (playerRef.current) return true;
    const YT = window.YT;
    const mount = mountRef.current;
    if (!YT?.Player || !mount) return false;
    const initial = tracks.find((t) => t.youtubeVideoId);
    const initialIndex = initial ? tracks.indexOf(initial) : -1;
    if (!initial || initialIndex < 0) return false;

    const host = document.createElement("div");
    host.setAttribute("aria-hidden", "true");
    mount.appendChild(host);

    try {
      const player = new YT.Player(host, {
        videoId: initial.youtubeVideoId,
        playerVars: {
          autoplay: 1,
          playsinline: 1,
          controls: 0,
          rel: 0,
          modestbranding: 1,
          disablekb: 1,
          fs: 0,
        },
        events: {
          onReady: (event) => {
            setIsReady(true);
            trackIndexRef.current = initialIndex;
            setTrackIndex(initialIndex);
            if (wantedRef.current) {
              try {
                event.target.playVideo();
              } catch {
                /* noop */
              }
            }
          },
          onStateChange: (event) => {
            if (event.data === 1) setIsPlaying(true);
            if (event.data === 2) setIsPlaying(false);
            if (event.data === 0) {
              const nextIdx = findNextPlayable(trackIndexRef.current);
              if (nextIdx >= 0) playTrack(nextIdx);
            }
          },
          onError: () => {
            const nextIdx = findNextPlayable(trackIndexRef.current);
            if (nextIdx >= 0) playTrack(nextIdx);
          },
        },
      });
      playerRef.current = player;
      return true;
    } catch {
      return false;
    }
  }, [findNextPlayable, playTrack, tracks]);

  const start = useCallback(() => {
    wantedRef.current = true;
    if (!hasTrack) return;
    if (playerRef.current) {
      try {
        playerRef.current.playVideo();
      } catch {
        /* noop */
      }
      return;
    }
    if (window.YT?.Player) {
      createPlayer();
      return;
    }
    void loadYouTubeApi()
      .then(() => {
        createPlayer();
      })
      .catch(() => {
        /* non-blocking */
      });
  }, [createPlayer, hasTrack]);

  const toggle = useCallback(() => {
    const player = playerRef.current;
    if (!player) {
      start();
      return;
    }
    try {
      if (isPlaying) {
        player.pauseVideo();
      } else {
        player.playVideo();
      }
    } catch {
      start();
    }
  }, [isPlaying, start]);

  const toggleMute = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (player.isMuted()) {
        player.unMute();
        setIsMuted(false);
      } else {
        player.mute();
        setIsMuted(true);
      }
    } catch {
      /* noop */
    }
  }, []);

  const next = useCallback(() => {
    if (!playerRef.current) return;
    const nextIdx = findNextPlayable(trackIndexRef.current);
    if (nextIdx >= 0) playTrack(nextIdx);
  }, [findNextPlayable, playTrack]);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const duration = player.getDuration();
        const current = player.getCurrentTime();
        if (duration > 0) setProgress(Math.min(1, Math.max(0, current / duration)));
      } catch {
        /* noop */
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      const player = playerRef.current;
      playerRef.current = null;
      try {
        player?.destroy();
      } catch {
        /* noop */
      }
    };
  }, []);

  const actions = useMemo<MusicActions>(
    () => ({ start, toggle, toggleMute, next }),
    [start, toggle, toggleMute, next],
  );

  const state = useMemo<MusicState>(
    () => ({
      isPlaying,
      isMuted,
      isReady,
      hasTrack,
      progress,
      trackIndex,
      trackTitle: activeTrack?.title ?? "",
      trackArtist: activeTrack?.artist ?? "",
    }),
    [isPlaying, isMuted, isReady, hasTrack, progress, trackIndex, activeTrack?.title, activeTrack?.artist],
  );

  return (
    <MusicActionsContext.Provider value={actions}>
      <MusicStateContext.Provider value={state}>
        {children}
        <div
          aria-hidden
          className="music-mount"
        >
          <div ref={mountRef} />
        </div>
      </MusicStateContext.Provider>
    </MusicActionsContext.Provider>
  );
}

export function useMusicActions(): MusicActions {
  const context = useContext(MusicActionsContext);
  if (!context) throw new Error("useMusicActions must be used within MusicProvider");
  return context;
}

export function useMusic(): MusicContextValue {
  const actions = useContext(MusicActionsContext);
  const state = useContext(MusicStateContext);
  if (!actions || !state) throw new Error("useMusic must be used within MusicProvider");
  return { ...actions, ...state };
}
