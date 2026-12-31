import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import gsap from 'gsap';
import { SITE_CONFIG } from '../config/site';

function NailongMusicCover({ size = 36, spinning = false }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        flexShrink: 0,
        position: 'relative',
        overflow: 'hidden',
        border: '2px solid #ffffff',
        boxShadow: '0 4px 12px rgba(64, 124, 196, 0.28)',
      }}
    >
      <img
        src={SITE_CONFIG.gifs.music}
        alt="Nailong mendengarkan musik"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: spinning ? 'scale(1.14)' : 'scale(1.08)',
          transition: 'transform 0.3s ease',
        }}
      />
    </div>
  );
}

export default function MusicPlayer({
  audioRef,
  playing,
  muted,
  onToggleMute,
  onTogglePlay,
  visible = false,
  available = false,
}) {
  const [expanded, setExpanded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const widgetRef = useRef(null);
  const pillRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const sync = () => {
      const cur = audio.currentTime || 0;
      const tot = Number.isFinite(audio.duration) ? audio.duration : 0;
      setCurrentTime(cur);
      setDuration(tot);
      setProgress(tot ? (cur / tot) * 100 : 0);
    };

    sync();
    audio.addEventListener('timeupdate', sync);
    audio.addEventListener('loadedmetadata', sync);
    return () => {
      audio.removeEventListener('timeupdate', sync);
      audio.removeEventListener('loadedmetadata', sync);
    };
  }, [audioRef]);

  useEffect(() => {
    if (expanded && widgetRef.current) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          widgetRef.current,
          { opacity: 0, scale: 0.92, y: 16 },
          { opacity: 1, scale: 1, y: 0, duration: 0.32, ease: 'power3.out' }
        );
      }, widgetRef);
      return () => ctx.revert();
    } else if (!expanded && pillRef.current && visible && available) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          pillRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' }
        );
      }, pillRef);
      return () => ctx.revert();
    }
  }, [expanded, visible, available]);

  if (!visible || !available) return null;

  const formatTime = (time) => {
    if (!time || Number.isNaN(time)) return '0:00';
    const m = Math.floor(time / 60);
    const s = Math.floor(time % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const seekToRatio = (ratio) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    audio.currentTime = Math.max(0, Math.min(1, ratio)) * duration;
  };

  const handleSeekClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    seekToRatio((e.clientX - rect.left) / rect.width);
  };

  const handleSeekKey = (e) => {
    if (!duration) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      seekToRatio((currentTime + 5) / duration);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      seekToRatio((currentTime - 5) / duration);
    }
  };

  const handleRestart = (e) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    if (!playing) onTogglePlay();
  };

  const minimize = () => {
    if (widgetRef.current) {
      gsap.to(widgetRef.current, {
        opacity: 0,
        scale: 0.92,
        y: 14,
        duration: 0.2,
        ease: 'power2.in',
        onComplete: () => setExpanded(false),
      });
    } else {
      setExpanded(false);
    }
  };

  return (
    <div className="player-anchor">
      {!expanded ? (
        <div
          ref={pillRef}
          style={{
            background: 'rgba(255, 255, 255, 0.88)',
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
            border: '1.5px solid rgba(126, 183, 245, 0.45)',
            borderRadius: 999,
            padding: '5px 10px 5px 6px',
            boxShadow: '0 10px 26px rgba(64, 124, 196, 0.22)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            userSelect: 'none',
          }}
        >
          <button
            type="button"
            onClick={() => setExpanded(true)}
            aria-label="Perbesar pemutar musik"
            style={{
              background: 'none',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
              padding: 0,
              textAlign: 'left',
            }}
          >
            <NailongMusicCover size={34} spinning={playing} />

            <div style={{ paddingRight: 4, minWidth: 0 }}>
              <div
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  color: 'var(--ink-deep)',
                  lineHeight: 1.15,
                  whiteSpace: 'nowrap',
                }}
              >
                {SITE_CONFIG.audio.title}
              </div>
              <div
                style={{
                  fontSize: '0.62rem',
                  color: 'var(--sky-blue-500)',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  marginTop: 2,
                }}
              >
                {playing ? (
                  <span style={{ display: 'inline-flex', alignItems: 'flex-end', gap: 2, height: 10 }}>
                    {[0, 0.18, 0.34].map((d, i) => (
                      <span
                        key={i}
                        style={{
                          width: 2,
                          borderRadius: 2,
                          background: 'var(--sky-blue-400)',
                          animation: `eqBar 0.9s ${d}s ease-in-out infinite`,
                        }}
                      />
                    ))}
                  </span>
                ) : null}
                <span>{playing ? 'Memutar' : 'Dijeda'}</span>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={playing ? 'Jeda lagu' : 'Putar lagu'}
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              border: 'none',
              background: 'linear-gradient(135deg, #74b9ff, #4790e4)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            {playing ? <Pause size={12} fill="#ffffff" /> : <Play size={12} fill="#ffffff" style={{ marginLeft: 1 }} />}
          </button>

          <button
            type="button"
            onClick={() => setExpanded(true)}
            aria-label="Buka panel pemutar musik"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--ink-muted)',
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              padding: 2,
            }}
          >
            <ChevronUp size={15} />
          </button>
        </div>
      ) : (
        <div
          ref={widgetRef}
          style={{
            width: '100%',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(22px)',
            WebkitBackdropFilter: 'blur(22px)',
            border: '1.5px solid rgba(110, 173, 240, 0.5)',
            borderRadius: 24,
            padding: '14px 16px',
            boxShadow: '0 20px 44px rgba(56, 114, 184, 0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            position: 'relative',
          }}
        >
          <button
            type="button"
            onClick={minimize}
            aria-label="Kecilkan pemutar lagu"
            style={{
              position: 'absolute',
              top: 10,
              right: 10,
              width: 26,
              height: 26,
              borderRadius: '50%',
              border: '1px solid rgba(126, 183, 245, 0.36)',
              background: 'rgba(217, 238, 255, 0.5)',
              color: 'var(--ink-soft)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <ChevronDown size={14} />
          </button>

          <NailongMusicCover size={62} spinning={playing} />

          <div style={{ flex: 1, minWidth: 0, paddingRight: 20 }}>
            <div
              style={{
                fontSize: '0.86rem',
                fontWeight: 700,
                color: 'var(--ink-deep)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {SITE_CONFIG.audio.title}
            </div>
            <div
              style={{
                fontSize: '0.7rem',
                color: 'var(--ink-muted)',
                marginBottom: 8,
              }}
            >
              {SITE_CONFIG.audio.artist}
            </div>

            {/* Accessible Seek Bar */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Posisi lagu"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(currentTime)}
              onClick={handleSeekClick}
              onKeyDown={handleSeekKey}
              style={{
                height: 5,
                background: 'rgba(126, 183, 245, 0.25)',
                borderRadius: 99,
                cursor: 'pointer',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${progress}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #74b9ff, #ffd76a)',
                  borderRadius: 99,
                  transition: 'width 0.1s linear',
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.62rem',
                color: 'var(--ink-muted)',
                marginTop: 4,
              }}
            >
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 6,
              }}
            >
              <button
                type="button"
                onClick={handleRestart}
                aria-label="Ulangi lagu"
                style={{ background: 'none', border: 'none', color: 'var(--ink-soft)', cursor: 'pointer', padding: 4 }}
              >
                <RotateCcw size={15} />
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={playing ? 'Jeda lagu' : 'Putar lagu'}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border: 'none',
                  background: 'linear-gradient(135deg, #74b9ff, #4790e4)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                {playing ? <Pause size={15} fill="#ffffff" /> : <Play size={15} fill="#ffffff" style={{ marginLeft: 1 }} />}
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
                style={{
                  background: 'none',
                  border: 'none',
                  color: muted ? 'var(--butter-warm)' : 'var(--ink-soft)',
                  cursor: 'pointer',
                  padding: 4,
                }}
              >
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
