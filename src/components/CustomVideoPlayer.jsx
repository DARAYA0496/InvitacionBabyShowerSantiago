import { useEffect, useRef, useState } from 'react';

let ytApiPromise = null;

function loadYouTubeApi() {
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (!ytApiPromise) {
    ytApiPromise = new Promise((resolve) => {
      const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevCallback === 'function') prevCallback();
        resolve(window.YT);
      };
      if (!existing) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        document.head.appendChild(tag);
      }
    });
  }
  return ytApiPromise;
}

function formatTime(seconds) {
  if (!seconds || Number.isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export default function CustomVideoPlayer({ videoId, posterImage }) {
  const hostRef = useRef(null);
  const playerRef = useRef(null);

  const [shouldLoadPlayer, setShouldLoadPlayer] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!shouldLoadPlayer) return undefined;

    let mounted = true;
    let playerInstance = null;

    loadYouTubeApi().then((YT) => {
      if (!mounted || !hostRef.current) return;

      playerInstance = new YT.Player(hostRef.current, {
        videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          iv_load_policy: 3,
          fs: 0,
          disablekb: 1,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (!mounted) return;
            playerRef.current = event.target;
            setDuration(event.target.getDuration() || 0);
            setIsReady(true);
            event.target.playVideo();
          },
          onStateChange: (event) => {
            if (!mounted) return;
            if (event.data === YT.PlayerState.PLAYING) {
              setIsPlaying(true);
              setHasStarted(true);
              setDuration(event.target.getDuration() || 0);
            } else if (
              event.data === YT.PlayerState.PAUSED ||
              event.data === YT.PlayerState.ENDED
            ) {
              setIsPlaying(false);
              if (event.data === YT.PlayerState.ENDED) {
                setHasStarted(false);
              }
            }
          },
        },
      });
    });

    return () => {
      mounted = false;
      if (playerInstance && typeof playerInstance.destroy === 'function') {
        playerInstance.destroy();
      }
      playerRef.current = null;
    };
  }, [shouldLoadPlayer, videoId]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const interval = setInterval(() => {
      const player = playerRef.current;
      if (player && typeof player.getCurrentTime === 'function') {
        setCurrentTime(player.getCurrentTime() || 0);
      }
    }, 300);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const togglePlay = () => {
    if (!shouldLoadPlayer) {
      setShouldLoadPlayer(true);
      setHasStarted(true);
      return;
    }
    const player = playerRef.current;
    if (!player || !isReady) return;
    if (isPlaying) {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    const player = playerRef.current;
    if (!player || !isReady) return;
    if (isMuted) {
      player.unMute();
      setIsMuted(false);
    } else {
      player.mute();
      setIsMuted(true);
    }
  };

  const handleSeek = (e) => {
    e.stopPropagation();
    const player = playerRef.current;
    if (!player || !isReady || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const nextTime = ratio * duration;
    player.seekTo(nextTime, true);
    setCurrentTime(nextTime);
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
        {/* Capa de video montada solo al reproducir, sin interfaz de YouTube */}
        <div className="cinema-video-viewport">
          <div className="cinema-iframe-scale">
            <div ref={hostRef} />
          </div>
        </div>

        {/* Portada personalizada antes de reproducir o al pausar */}
        <div className={`cinema-poster ${hasStarted && isPlaying ? 'is-hidden' : ''}`}>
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
              {hasStarted ? 'Continuar video' : 'Reproducir video'}
            </span>
          </div>
        </div>

        {/* Controles propios minimalistas */}
        <div
          className={`cinema-controls ${hasStarted ? 'is-visible' : ''}`}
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
