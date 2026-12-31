import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import gsap from 'gsap';
import { SITE_CONFIG } from '../config/site';
import { playLotusShimmer, playHeartDive } from '../utils/soundFx';

function PastelLotusFallbackSvg() {
  return (
    <svg viewBox="0 0 240 200" width="220" height="184" aria-hidden="true">
      <defs>
        <radialGradient id="pastelLotusCore" cx="50%" cy="60%" r="48%">
          <stop offset="0%" stopColor="#ffe496" stopOpacity="0.95" />
          <stop offset="65%" stopColor="#8ec5fc" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#d6ebff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="120" cy="112" r="82" fill="url(#pastelLotusCore)" />
      {[-58, -32, 0, 32, 58].map((rot, idx) => (
        <ellipse
          key={idx}
          cx="120"
          cy="102"
          rx={idx === 2 ? 22 : 20}
          ry="52"
          fill="rgba(255, 255, 255, 0.9)"
          stroke="rgba(94, 166, 242, 0.65)"
          strokeWidth="1.2"
          transform={`rotate(${rot} 120 142)`}
        />
      ))}
      <circle cx="120" cy="128" r="14" fill="#ffd76a" />
    </svg>
  );
}

export default function PastelLotusScreen({ onNext }) {
  const canvasWrapRef = useRef(null);
  const controllerRef = useRef(null);
  const captionRef = useRef(null);
  const nextWrapRef = useRef(null);
  const diveVeilRef = useRef(null);
  const fallbackTimerRef = useRef(null);
  const [bloomDone, setBloomDone] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let active = true;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        captionRef.current,
        { opacity: 0, y: 10 },
        { opacity: 0.96, y: 0, duration: 1.5, delay: 4.4, ease: 'power2.out' }
      );
      gsap.fromTo(
        nextWrapRef.current,
        { opacity: 0, y: 12 },
        { opacity: 0.85, y: 0, duration: 1.1, delay: 2.4, ease: 'power2.out' }
      );
    });

    import('../three/createPastelLotus.js')
      .then(({ createPastelLotus }) => {
        if (!active || !canvasWrapRef.current) return;
        try {
          controllerRef.current = createPastelLotus(canvasWrapRef.current, {
            onContextLost: () => {
              if (active) setWebglError(true);
            },
            onBloomComplete: () => {
              if (!active) return;
              setBloomDone(true);
              if (nextWrapRef.current) {
                gsap.to(nextWrapRef.current, {
                  opacity: 1,
                  scale: 1,
                  duration: 0.85,
                  ease: 'power2.out',
                });
              }
            },
          });
        } catch {
          if (active) setWebglError(true);
        }
      })
      .catch(() => {
        if (active) setWebglError(true);
      });

    return () => {
      active = false;
      ctx.revert();
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
      if (controllerRef.current) {
        controllerRef.current.dispose();
        controllerRef.current = null;
      }
    };
  }, []);

  const handleReplay = () => {
    if (exiting) return;
    setBloomDone(false);
    if (controllerRef.current) {
      controllerRef.current.restart();
    }
    if (captionRef.current) {
      gsap.fromTo(
        captionRef.current,
        { opacity: 0, y: 8 },
        { opacity: 0.96, y: 0, duration: 1.3, delay: 4.0, ease: 'power2.out', overwrite: true }
      );
    }
  };

  const handleNext = () => {
    if (exiting) return;
    setExiting(true);
    playHeartDive();

    if (captionRef.current) {
      gsap.to(captionRef.current, { opacity: 0, y: 8, duration: 0.35, ease: 'power2.in' });
    }
    if (nextWrapRef.current) {
      gsap.to(nextWrapRef.current, { opacity: 0, scale: 0.94, duration: 0.25, ease: 'power2.in' });
    }
    if (diveVeilRef.current) {
      gsap.to(diveVeilRef.current, {
        opacity: 1,
        duration: 0.72,
        delay: 0.14,
        ease: 'power2.in',
      });
    }

    if (controllerRef.current && controllerRef.current.diveIntoHeart) {
      controllerRef.current.diveIntoHeart(() => onNext());
    } else {
      fallbackTimerRef.current = setTimeout(onNext, 650);
    }
  };

  return (
    <div
      className="stage stage--fullbleed"
      style={{
        position: 'relative',
        overflow: 'hidden',
        padding: '0 0 max(30px, env(safe-area-inset-bottom))',
      }}
    >
      {/* Full-stage 3D Pastel Sky Lotus Canvas */}
      <div
        ref={canvasWrapRef}
        onPointerDown={() => {
          if (!exiting) playLotusShimmer();
        }}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          touchAction: 'manipulation',
          cursor: 'pointer',
        }}
        aria-label="Animasi bunga 3D Pastel Lotus mekar perlahan"
      >
        {webglError && <PastelLotusFallbackSvg />}
      </div>

      {/* Dreamy Pastel Sunlight-Dive Transition Veil */}
      <div
        ref={diveVeilRef}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 20,
          opacity: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(circle at 50% 48%, rgba(255, 250, 224, 0.98) 0%, rgba(214, 236, 255, 0.88) 48%, rgba(162, 210, 255, 0.92) 100%)',
        }}
      />

      {/* Top right replay trigger */}
      <div
        style={{
          position: 'relative',
          zIndex: 4,
          width: '100%',
          display: 'flex',
          justifyContent: 'flex-end',
          padding: 'max(16px, env(safe-area-inset-top)) 16px 0',
        }}
      >
        <button
          type="button"
          className="icon-pill-btn"
          onClick={handleReplay}
          aria-label="Putar ulang animasi mekar"
          title="Mekarkan ulang"
          style={{ color: 'var(--sky-blue-500)' }}
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {/* Quiet caption + pastel Next button with soft airy sky scrim */}
      <div
        style={{
          position: 'relative',
          zIndex: 4,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          padding: '46px 24px 58px',
          background:
            'linear-gradient(0deg, rgba(214, 236, 255, 0.95) 0%, rgba(214, 236, 255, 0.65) 55%, transparent 100%)',
          pointerEvents: 'none',
        }}
      >
        <p
          ref={captionRef}
          className="text-serif-italic"
          style={{
            opacity: 0,
            fontSize: '1.14rem',
            fontWeight: 600,
            color: 'var(--ink-deep)',
            textAlign: 'center',
            letterSpacing: '0.02em',
            textShadow: '0 2px 14px rgba(255, 255, 255, 0.95)',
          }}
        >
          Untukmu, yang mekar indah di usia {SITE_CONFIG.ageWord}.
        </p>

        <div ref={nextWrapRef} style={{ opacity: 0, pointerEvents: 'auto' }}>
          <button
            type="button"
            onClick={handleNext}
            disabled={exiting}
            className={bloomDone ? 'btn-primary' : 'btn-ghost'}
            style={{
              padding: '9px 22px',
              fontSize: '0.76rem',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Lanjut <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
