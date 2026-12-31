import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, ArrowRight, Check } from 'lucide-react';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { SITE_CONFIG } from '../config/site';
import { CONSTELLATION_STARS } from '../data/messages';
import { playStarChime, playSparkleChord } from '../utils/soundFx';

const STARS = CONSTELLATION_STARS;

export default function ConstellationScreen({ onComplete }) {
  const [litOrder, setLitOrder] = useState([]);
  const [solved, setSolved] = useState(false);
  const cardRef = useRef(null);
  const letterRefs = useRef({});
  const starDotRefs = useRef({});
  const lineRefs = useRef({});
  const solveTimerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 26, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out' }
      );
    }, cardRef);

    return () => {
      ctx.revert();
      if (solveTimerRef.current) clearTimeout(solveTimerRef.current);
    };
  }, []);

  const celebrateSolved = () => {
    setSolved(true);
    playSparkleChord();
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.55 },
      colors: ['#74b9ff', '#b4dcff', '#ffd76a', '#fff4c2', '#ffd6e6'],
      gravity: 0.72,
      scalar: 0.85,
    });
  };

  const popLetter = (id, delay = 0) => {
    const el = letterRefs.current[id];
    if (!el) return;
    gsap.fromTo(
      el,
      { scale: 0.82, y: 4 },
      { scale: 1.18, y: -3, duration: 0.24, delay, yoyo: true, repeat: 1, ease: 'power2.out' }
    );
  };

  const tapStar = (id) => {
    if (solved || litOrder.includes(id)) return;
    const next = [...litOrder, id];
    setLitOrder(next);
    playStarChime(next.length - 1);

    const starEl = starDotRefs.current[id];
    if (starEl) {
      gsap.fromTo(
        starEl,
        { attr: { r: 5 } },
        { attr: { r: 9.5 }, duration: 0.24, yoyo: true, repeat: 1, ease: 'power2.out' }
      );
    }

    popLetter(id);

    if (next.length >= 2) {
      const segIdx = next.length - 1;
      requestAnimationFrame(() => {
        const line = lineRefs.current[segIdx];
        if (line && line.getTotalLength) {
          const len = line.getTotalLength();
          gsap.fromTo(
            line,
            { strokeDasharray: len, strokeDashoffset: len },
            { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' }
          );
        }
      });
    }

    if (next.length === STARS.length) {
      if (solveTimerRef.current) clearTimeout(solveTimerRef.current);
      solveTimerRef.current = setTimeout(celebrateSolved, 300);
    }
  };

  const revealAll = () => {
    if (solved) return;
    setLitOrder(STARS.map((s) => s.id));
    STARS.forEach((s, idx) => popLetter(s.id, idx * 0.07));
    requestAnimationFrame(() => {
      for (let idx = 1; idx < STARS.length; idx++) {
        const line = lineRefs.current[idx];
        if (line && line.getTotalLength) {
          const len = line.getTotalLength();
          gsap.fromTo(
            line,
            { strokeDasharray: len, strokeDashoffset: len },
            { strokeDashoffset: 0, duration: 0.35, delay: (idx - 1) * 0.06, ease: 'power2.out' }
          );
        }
      }
    });
    if (solveTimerRef.current) clearTimeout(solveTimerRef.current);
    solveTimerRef.current = setTimeout(celebrateSolved, 420);
  };

  const progress = litOrder.length;

  return (
    <div className="stage">
      <div
        ref={cardRef}
        className="glass"
        style={{
          width: '100%',
          maxWidth: 374,
          padding: '22px 18px 20px',
          opacity: 0,
          textAlign: 'center',
        }}
      >
        <div className="chip" style={{ marginBottom: 10 }}>
          <Sparkles size={11} /> Interlude
        </div>

        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.95rem',
            fontWeight: 600,
            color: 'var(--ink-deep)',
            lineHeight: 1.1,
            marginBottom: 6,
          }}
        >
          Rangkai Bintangmu
        </h2>

        <p
          style={{
            fontSize: '0.78rem',
            color: 'var(--ink-soft)',
            lineHeight: 1.5,
            marginBottom: 14,
          }}
        >
          {solved
            ? `Rasi kecilmu sudah menyala di atas nama ${SITE_CONFIG.recipientName}!`
            : `Ketuk titik-titik cahaya untuk menyalakan huruf ${SITE_CONFIG.recipientName}`}
        </p>

        {/* Interactive Pastel Sky Constellation Canvas */}
        <div
          style={{
            position: 'relative',
            borderRadius: 22,
            border: '1.5px solid rgba(110, 173, 240, 0.36)',
            background:
              'radial-gradient(circle at 50% 42%, #8cc6ff 0%, #5da1ec 52%, #3a7ac7 100%)',
            padding: '6px 6px 12px',
            marginBottom: 14,
            overflow: 'hidden',
            boxShadow: 'inset 0 2px 18px rgba(255, 255, 255, 0.35)',
          }}
        >
          {/* Per-star Illuminated Letters: F · E · M · A · S */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              paddingTop: 34,
              pointerEvents: 'none',
              zIndex: 1,
            }}
          >
            {STARS.map((s) => {
              const isLit = litOrder.includes(s.id);
              return (
                <span
                  key={s.id}
                  ref={(el) => (letterRefs.current[s.id] = el)}
                  style={{
                    display: 'inline-block',
                    fontFamily: 'var(--font-display)',
                    fontSize: '2.75rem',
                    fontWeight: 700,
                    lineHeight: 1,
                    color: isLit ? '#fff9d6' : 'rgba(255, 255, 255, 0.24)',
                    textShadow: isLit
                      ? solved
                        ? '0 0 24px rgba(255, 230, 128, 1), 0 0 42px rgba(255, 215, 106, 0.8), 0 2px 10px rgba(29, 76, 140, 0.35)'
                        : '0 0 18px rgba(255, 230, 128, 0.95), 0 2px 8px rgba(29, 76, 140, 0.3)'
                      : 'none',
                    transition: 'color 0.35s ease, text-shadow 0.4s ease',
                  }}
                >
                  {s.letter}
                </span>
              );
            })}
          </div>

          <svg
            viewBox="0 0 320 188"
            style={{ width: '100%', height: 'auto', display: 'block', position: 'relative', zIndex: 2 }}
          >
            <path
              d="M 46 108 L 96 54 L 160 34 L 224 56 L 274 110"
              fill="none"
              stroke="rgba(255, 255, 255, 0.34)"
              strokeWidth="1.2"
              strokeDasharray="4 6"
            />

            {litOrder.slice(1).map((id, idx) => {
              const prev = STARS[litOrder[idx]];
              const curr = STARS[id];
              return (
                <line
                  key={`${prev.id}-${curr.id}`}
                  ref={(el) => (lineRefs.current[idx + 1] = el)}
                  x1={prev.x}
                  y1={prev.y}
                  x2={curr.x}
                  y2={curr.y}
                  stroke="#fff3b8"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  style={{ filter: 'drop-shadow(0 0 6px rgba(255, 215, 106, 0.95))' }}
                />
              );
            })}

            {solved && (
              <>
                <defs>
                  <linearGradient id="pastelShootGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                    <stop offset="100%" stopColor="#fff7cc" />
                  </linearGradient>
                </defs>
                <line x1="20" y1="22" x2="88" y2="54" stroke="url(#pastelShootGrad)" strokeWidth="2" strokeLinecap="round">
                  <animate attributeName="x1" values="-40;320" dur="1.1s" fill="freeze" />
                  <animate attributeName="x2" values="10;370" dur="1.1s" fill="freeze" />
                  <animate attributeName="y1" values="10;96" dur="1.1s" fill="freeze" />
                  <animate attributeName="y2" values="24;110" dur="1.1s" fill="freeze" />
                  <animate attributeName="opacity" values="0;1;1;0" dur="1.1s" fill="freeze" />
                </line>
              </>
            )}

            {STARS.map((s) => {
              const isLit = litOrder.includes(s.id);
              return (
                <g
                  key={s.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Nyalakan huruf ${s.letter} — ${s.word}`}
                  onClick={() => tapStar(s.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      tapStar(s.id);
                    }
                  }}
                  style={{ cursor: solved ? 'default' : 'pointer', outline: 'none' }}
                >
                  <circle cx={s.x} cy={s.y} r="24" fill="transparent" />

                  {!isLit && (
                    <circle
                      cx={s.x}
                      cy={s.y}
                      r="11"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.72)"
                      strokeWidth="1.2"
                    >
                      <animate attributeName="r" values="9;16;9" dur="2.4s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.75;0.2;0.75" dur="2.4s" repeatCount="indefinite" />
                    </circle>
                  )}

                  {isLit && (
                    <circle cx={s.x} cy={s.y} r="16" fill="rgba(255, 234, 152, 0.38)" />
                  )}

                  <circle
                    ref={(el) => (starDotRefs.current[s.id] = el)}
                    cx={s.x}
                    cy={s.y}
                    r={isLit ? 6.5 : 5}
                    fill={isLit ? '#ffe680' : '#ffffff'}
                    style={{
                      filter: isLit
                        ? 'drop-shadow(0 0 10px rgba(255, 230, 128, 1))'
                        : 'drop-shadow(0 0 5px rgba(255, 255, 255, 0.9))',
                    }}
                  />
                </g>
              );
            })}
          </svg>

          {/* Word chips: Baik, Tulus, Kuat, Hebat, Berharga */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 4,
              marginTop: 4,
              flexWrap: 'nowrap',
            }}
          >
            {STARS.map((s) => {
              const isLit = litOrder.includes(s.id);
              return (
                <span
                  key={s.id}
                  style={{
                    fontSize: '0.57rem',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    padding: '4px 6px',
                    borderRadius: 999,
                    whiteSpace: 'nowrap',
                    border: isLit
                      ? '1px solid rgba(255, 240, 178, 0.85)'
                      : '1px solid rgba(255, 255, 255, 0.28)',
                    background: isLit
                      ? 'rgba(255, 244, 198, 0.26)'
                      : 'rgba(255, 255, 255, 0.1)',
                    color: isLit ? '#fff9d6' : 'rgba(255, 255, 255, 0.65)',
                    transition: 'all 0.35s ease',
                  }}
                >
                  {isLit ? s.word : '· ·'}
                </span>
              );
            })}
          </div>
        </div>

        {/* Bottom action + Cute Nailong cheering reaction when solved */}
        {solved ? (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                padding: '8px 12px',
                borderRadius: 16,
                background: 'rgba(255, 248, 218, 0.72)',
                border: '1px solid rgba(230, 169, 46, 0.32)',
                marginBottom: 12,
              }}
            >
              <div className="nailong-frame nailong-frame--circle" style={{ width: 42, height: 42, flexShrink: 0 }}>
                <img src={SITE_CONFIG.gifs.hug} alt="Nailong ikut senang" />
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.76rem',
                  color: '#7a5200',
                  fontWeight: 600,
                }}
              >
                <Check size={14} /> Yeay! Nama {SITE_CONFIG.recipientName} sudah menyala.
              </div>
            </div>
            <button type="button" className="btn-primary" onClick={onComplete} style={{ width: '100%' }}>
              Buka Suratnya <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', letterSpacing: '0.06em', fontWeight: 500 }}>
              {progress} / {STARS.length} bintang tersambung
            </span>
            <button type="button" className="btn-ghost" onClick={revealAll} style={{ width: '100%' }}>
              Nyalakan Semua Langsung
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
