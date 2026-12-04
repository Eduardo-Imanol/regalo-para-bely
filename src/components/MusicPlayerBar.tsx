import giftData from "../config/giftData";
import { useMusic } from "../hooks/useMusic";
import { HeartIcon, PauseIcon, PlayIcon, SkipIcon, SpeakerIcon, SpeakerMutedIcon } from "./Icons";

const bars = [
  { height: 7, duration: 0.9 },
  { height: 12, duration: 1.15 },
  { height: 9, duration: 0.75 },
  { height: 14, duration: 1.3 },
];

export default function MusicPlayerBar() {
  const { isPlaying, isMuted, progress, toggle, toggleMute, next, trackTitle, trackArtist, hasTrack } =
    useMusic();
  const { music } = giftData;

  if (!hasTrack) return null;

  return (
    <div className="music-bar" aria-label="Reproductor de música">
      <div className="music-bar__inner">
        <button
          type="button"
          onClick={toggle}
          aria-label={isPlaying ? music.pauseLabel : music.playLabel}
          className="music-bar__btn music-bar__btn--play"
        >
          {isPlaying ? <PauseIcon size={17} /> : <PlayIcon size={17} className="music-bar__play-icon" />}
        </button>

        <div className="music-bar__meta">
          <div className="music-bar__title-row">
            <span className="music-bar__eq" aria-hidden>
              {bars.map((bar, index) => (
                <span
                  key={bar.height}
                  className={`music-bar__eq-bar${isPlaying && !isMuted ? " is-active" : ""}`}
                  style={{
                    height: bar.height,
                    animationDuration: `${bar.duration}s`,
                    animationDelay: `${index * 0.12}s`,
                    transform: isPlaying && !isMuted ? undefined : "scaleY(0.35)",
                    opacity: isPlaying && !isMuted ? 1 : 0.55,
                  }}
                />
              ))}
            </span>
            <p className="music-bar__title">{trackTitle}</p>
            <HeartIcon
              size={10}
              className={`music-bar__heart${isPlaying && !isMuted ? " is-active" : ""}`}
              fill={isPlaying && !isMuted ? "currentColor" : "none"}
            />
          </div>
          <div className="music-bar__progress-row">
            <div className="music-bar__progress-track">
              <div
                className="music-bar__progress-fill"
                style={{ transform: `scaleX(${Math.max(progress, 0.015)})` }}
              />
            </div>
            <span className="music-bar__artist">{trackArtist}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Siguiente canción"
          className="music-bar__btn music-bar__btn--small"
        >
          <SkipIcon size={15} />
        </button>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? music.unmuteLabel : music.muteLabel}
          className="music-bar__btn music-bar__btn--small"
        >
          {isMuted ? <SpeakerMutedIcon size={17} /> : <SpeakerIcon size={17} />}
        </button>
      </div>
    </div>
  );
}
