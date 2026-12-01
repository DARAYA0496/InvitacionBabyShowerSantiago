import { useEffect, useRef, useState } from 'react';

function formatTime(seconds) {
  if (!seconds || Number.isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export default function CustomVideoPlayer({
  videoSrc,
  startSeconds = 0,
  posterImage,
  autoPlay,
}) {
  const videoRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(startSeconds);
  const [duration, setDuration] = useState(0);

  // Reproducción automática desde startSeconds (ej. 1:25) al abrir el sobre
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

  const handleSeek = (e) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    video.currentTime = ratio * duration;
    setCurrentTime(video.currentTime);
  };

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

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
        <video
          ref={videoRef}
          className="cinema-native-video"
          src={encodeURI(videoSrc)}
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => {
            const vid = e.currentTarget;
            setDuration(vid.duration || 0);
            if (startSeconds > 0 && vid.currentTime < startSeconds) {
              vid.currentTime = startSeconds;
              setCurrentTime(startSeconds);
            }
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
          onEnded={(e) => {
            const vid = e.currentTarget;
            vid.currentTime = startSeconds;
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

        {/* Controles propios minimalistas con barra de progreso real */}
        <div
          className="cinema-controls is-visible"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="cinema-ctrl-btn"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
          >
            {isPlaying ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
            )}
          </button>

          <div
            className="cinema-progress"
            onClick={handleSeek}
            role="slider"
            aria-label="Progreso del video"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            tabIndex={0}
          >
            <div className="cinema-progress-fill" style={{ width: `${progress}%` }} />
          </div>

          <span className="cinema-time">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>

          <button
            type="button"
            className="cinema-ctrl-btn"
            onClick={toggleMute}
            aria-label={isMuted ? 'Activar sonido del video' : 'Silenciar video'}
          >
            {isMuted ? (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
