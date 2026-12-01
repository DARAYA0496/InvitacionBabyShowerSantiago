import { useEffect, useRef, useState } from 'react';

export default function CustomVideoPlayer({
  videoSrc,
  startSeconds = 0,
  skipFromSeconds = null,
  skipToSeconds = null,
  posterImage,
  autoPlay,
}) {
  const videoRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(startSeconds);

  const hasSkipWindow =
    skipFromSeconds != null &&
    skipToSeconds != null &&
    skipToSeconds > skipFromSeconds;

  // Reproducción automática desde startSeconds (0:00) al abrir el sobre
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!autoPlay) {
      video.pause();
      if (video.readyState >= 1) {
        video.currentTime = startSeconds;
      }
      setCurrentTime(startSeconds);
      setIsPlaying(false);
      return;
    }

    let cancelled = false;

    const startPlayback = async () => {
      if (video.readyState >= 1 && video.currentTime < startSeconds) {
        video.currentTime = startSeconds;
      }
      try {
        video.muted = false;
        await video.play();
        if (!cancelled) {
          setIsMuted(false);
          setIsPlaying(true);
        }
      } catch {
        try {
          video.muted = true;
          await video.play();
          if (!cancelled) {
            setIsMuted(true);
            setIsPlaying(true);
          }
        } catch {
          if (!cancelled) {
            setIsPlaying(false);
          }
        }
      }
    };

    startPlayback();

    return () => {
      cancelled = true;
    };
  }, [autoPlay, startSeconds]);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      try {
        await video.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleTimeUpdate = (e) => {
    const vid = e.currentTarget;
    const time = vid.currentTime || 0;
    if (hasSkipWindow && time >= skipFromSeconds && time < skipToSeconds) {
      vid.currentTime = skipToSeconds;
      setCurrentTime(skipToSeconds);
      return;
    }
    setCurrentTime(time);
  };

  return (
    <section className="inv-section video-section reveal-item" aria-label="Video especial de la invitación">
      <p className="inv-kicker">Un momento especial</p>
      <h2 className="section-heading">Nuestra Historia Comienza</h2>

      <div
        className={`cinema-frame ${isPlaying ? 'is-playing' : ''}`}
        onClick={togglePlay}
        role="button"
        tabIndex={0}
        aria-label={isPlaying ? 'Pausar video' : 'Reproducir video'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            togglePlay();
          }
        }}
      >
        <div className="cinema-ambient-glow" aria-hidden="true" />

        <div className="cinema-media-feather">
          <video
            ref={videoRef}
            className="cinema-native-video"
            src={encodeURI(videoSrc)}
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => {
              const vid = e.currentTarget;
              if (startSeconds > 0 && vid.currentTime < startSeconds) {
                vid.currentTime = startSeconds;
                setCurrentTime(startSeconds);
              }
            }}
            onTimeUpdate={handleTimeUpdate}
            onEnded={(e) => {
              const vid = e.currentTarget;
              vid.currentTime = startSeconds;
              setCurrentTime(startSeconds);
              vid.play().catch(() => {});
            }}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />

          {/* Portada suave visible solo cuando el video está pausado */}
          <div className={`cinema-poster ${isPlaying ? 'is-hidden' : ''}`}>
            {posterImage && (
              <img
                src={posterImage}
                alt=""
                className="cinema-poster-art"
                aria-hidden="true"
              />
            )}
            <div className="cinema-poster-scrim" aria-hidden="true" />
            <div className="cinema-play-wrap">
              <span className="cinema-play-btn" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              </span>
              <span className="cinema-play-label">
                {currentTime > 0 ? 'Continuar video' : 'Reproducir video'}
              </span>
            </div>
          </div>
        </div>

        {/* Botón destacado para activar audio si el navegador inició silenciado */}
        {isPlaying && isMuted && (
          <button
            type="button"
            className="cinema-unmute-pill"
            onClick={toggleMute}
            aria-label="Activar sonido del video"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
            <span>Activar sonido</span>
          </button>
        )}
      </div>
    </section>
  );
}
