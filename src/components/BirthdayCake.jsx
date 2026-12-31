import React, { useState, useRef, useEffect } from 'react';
import { Flame, ArrowRight, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { SITE_CONFIG } from '../config/site';
import { playSparkleChord } from '../utils/soundFx';

export default function BirthdayCake({ onNext }) {
  const [lit, setLit] = useState(true);
  const [blown, setBlown] = useState(false);
  const cardRef = useRef(null);
  const cakeRef = useRef(null);
  const flamesRef = useRef([]);
  const glowsRef = useRef([]);
  const smokeRef = useRef([]);
  const blowTimerRef = useRef(null);

  const digits = String(SITE_CONFIG.age).split('');

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 26, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out' }
      );

      flamesRef.current.forEach((el, i) => {
        if (!el) return;
        gsap.to(el, {
          scaleY: 1.18,
          scaleX: 0.9,
          rotation: i % 2 === 0 ? -3 : 3,
          duration: 0.36 + i * 0.08,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      glowsRef.current.forEach((el, i) => {
        if (!el) return;
        gsap.to(el, {
          scale: 1.24,
          opacity: 0.9,
          duration: 0.75 + i * 0.12,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });
    }, cardRef);

    return () => {
      ctx.revert();
      if (blowTimerRef.current) clearTimeout(blowTimerRef.current);
    };
  }, []);

  const blowCandles = () => {
    if (!lit || blown) return;
    setBlown(true);

    flamesRef.current.forEach((flame, i) => {
      const glow = glowsRef.current[i];
      const smoke = smokeRef.current[i];

      if (glow) gsap.to(glow, { opacity: 0, scale: 0.2, duration: 0.25 });
      if (flame) {
        gsap.to(flame, {
          scaleY: 0,
          scaleX: 0.2,
          y: -14,
          opacity: 0,
          duration: 0.35,
          delay: i * 0.12,
          ease: 'power2.in',
        });
      }
      if (smoke) {
        gsap.fromTo(
          smoke,
          { opacity: 0, y: 0, scale: 0.5 },
          {
            opacity: 0.75,
            y: -36,
            scale: 1.4,
            duration: 0.9,
            delay: i * 0.12 + 0.18,
            ease: 'power1.out',
            onComplete: () => gsap.to(smoke, { opacity: 0, y: -52, duration: 0.5 }),
          }
        );
      }
    });

    gsap.to(cakeRef.current, { y: 4, duration: 0.14, yoyo: true, repeat: 1 });

    blowTimerRef.current = setTimeout(() => {
      setLit(false);
      playSparkleChord();
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.58 },
        colors: ['#74b9ff', '#b4dcff', '#ffd76a', '#fff4c2', '#ffd6e6'],
        gravity: 0.72,
        scalar: 0.85,
      });
    }, 520);
  };

  return (
    <div className="stage" style={{ position: 'relative' }}>
      {/* Soft warm candle aura overlay contained cleanly inside stage */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          background: lit
            ? 'radial-gradient(circle at 50% 42%, rgba(255, 224, 130, 0.26) 0%, rgba(162, 206, 255, 0.16) 56%, transparent 100%)'
            : 'radial-gradient(circle at 50% 42%, rgba(135, 196, 255, 0.22) 0%, transparent 65%)',
          transition: 'all 0.9s ease',
        }}
      />

      <div
        ref={cardRef}
        className="glass"
        style={{
          width: '100%',
          maxWidth: 368,
          padding: '26px 20px 22px',
          textAlign: 'center',
          opacity: 0,
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div className="chip" style={{ marginBottom: 12 }}>
          <Sparkles size={11} /> Make a Wish
        </div>

        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.1rem',
            fontWeight: 600,
            color: 'var(--ink-deep)',
            lineHeight: 1.1,
            marginBottom: 8,
          }}
        >
          {lit ? 'Buat Satu Permohonan' : 'Yeay! Selamat Ulang Tahun!'}
        </h2>

        <p
          style={{
            fontSize: '0.8rem',
            color: lit ? 'var(--sky-blue-500)' : 'var(--ink-soft)',
            lineHeight: 1.5,
            marginBottom: 16,
            minHeight: 36,
            fontWeight: lit ? 600 : 400,
          }}
        >
          {lit
            ? 'Pejamkan mata sebentar, lalu ketuk lilinnya'
            : 'Semoga setiap doa baikmu diam-diam mulai bekerja.'}
        </p>

        {/* Celebration Nailong Dancing GIF revealed when candles are blown out! */}
        {!lit ? (
          <div style={{ marginBottom: 16 }}>
            <div
              className="nailong-frame"
              style={{
                width: 196,
                height: 186,
                margin: '0 auto 12px',
                borderRadius: 24,
              }}
            >
              <img src={SITE_CONFIG.gifs.dance} alt="Nailong berjoget merayakan ulang tahun" />
            </div>
            <div className="chip chip--butter">
              Lilin ke-{SITE_CONFIG.age} sudah padam ✦
            </div>
          </div>
        ) : (
          /* Pastel Sky-Blue & Whipped Cream Cake */
          <div
            ref={cakeRef}
            role="button"
            tabIndex={0}
            aria-label={`Tiup lilin ulang tahun ke-${SITE_CONFIG.age}`}
            onClick={blowCandles}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                blowCandles();
              }
            }}
            style={{
              position: 'relative',
              width: 248,
              height: 224,
              margin: '0 auto 18px',
              cursor: 'pointer',
            }}
          >
            {/* Warm candle glow aura */}
            <div
              style={{
                position: 'absolute',
                top: -36,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 210,
                height: 150,
                borderRadius: '50%',
                background:
                  'radial-gradient(circle, rgba(255, 224, 130, 0.5) 0%, rgba(255, 198, 92, 0.14) 48%, transparent 74%)',
                pointerEvents: 'none',
              }}
            />

            {/* Numeral Candles */}
            <div
              style={{
                position: 'absolute',
                top: 2,
                left: 0,
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                gap: 22,
                zIndex: 8,
              }}
            >
              {digits.map((digit, i) => (
                <div
                  key={`${digit}-${i}`}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  {/* Smoke puff */}
                  <div
                    ref={(el) => (smokeRef.current[i] = el)}
                    style={{
                      position: 'absolute',
                      top: -12,
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      background: 'rgba(130, 174, 224, 0.55)',
                      filter: 'blur(4px)',
                      opacity: 0,
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Flame halo */}
                  <div
                    ref={(el) => (glowsRef.current[i] = el)}
                    style={{
                      position: 'absolute',
                      top: -8,
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      background:
                        'radial-gradient(circle, rgba(255, 214, 112, 0.85) 0%, rgba(255, 165, 64, 0.25) 55%, transparent 100%)',
                      filter: 'blur(4px)',
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Flame */}
                  <div
                    ref={(el) => (flamesRef.current[i] = el)}
                    style={{
                      height: 28,
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                      transformOrigin: 'center bottom',
                      marginBottom: 2,
                    }}
                  >
                    <div
                      style={{
                        width: 13,
                        height: 22,
                        borderRadius: '50% 50% 50% 50% / 68% 68% 32% 32%',
                        background:
                          'radial-gradient(circle at 50% 72%, #fffbe6 0%, #ffd26a 42%, #ff8b2c 88%, transparent 100%)',
                        boxShadow: '0 0 14px rgba(255, 186, 66, 0.9)',
                      }}
                    />
                  </div>

                  {/* Wick */}
                  <div style={{ width: 2, height: 6, background: '#a07834', borderRadius: 2 }} />

                  {/* Butter-Gold Numeral Candle */}
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '2.9rem',
                      fontWeight: 700,
                      lineHeight: 0.84,
                      background: 'linear-gradient(180deg, #ffe792 0%, #f0b429 60%, #c68612 100%)',
                      color: 'transparent',
                      WebkitBackgroundClip: 'text',
                      backgroundClip: 'text',
                      filter: 'drop-shadow(0 3px 6px rgba(130, 88, 12, 0.3))',
                      userSelect: 'none',
                    }}
                  >
                    {digit}
                  </div>
                </div>
              ))}
            </div>

            {/* Top Tier (Pastel Sky Blue Velvet) */}
            <div
              style={{
                position: 'absolute',
                top: 82,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 158,
                height: 48,
                borderRadius: '18px 18px 10px 10px',
                background: 'linear-gradient(180deg, #9dd0ff 0%, #74b9ff 58%, #5aa3ef 100%)',
                border: '1.5px solid rgba(255, 255, 255, 0.85)',
                boxShadow: 'inset 0 4px 10px rgba(255, 255, 255, 0.45), 0 8px 18px rgba(64, 124, 196, 0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 14,
                zIndex: 5,
              }}
            >
              <span style={{ color: '#fff8d6', fontSize: '0.72rem' }}>✦</span>
              <span style={{ color: '#ffffff', fontSize: '0.56rem' }}>•</span>
              <span style={{ color: '#fff8d6', fontSize: '0.72rem' }}>✦</span>
              <span style={{ color: '#ffffff', fontSize: '0.56rem' }}>•</span>
              <span style={{ color: '#fff8d6', fontSize: '0.72rem' }}>✦</span>
            </div>

            {/* Cloud Whipped Cream Frosting Drips */}
            <div
              style={{
                position: 'absolute',
                top: 122,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 156,
                display: 'flex',
                justifyContent: 'space-evenly',
                zIndex: 6,
                pointerEvents: 'none',
              }}
            >
              {[9, 14, 10, 16, 11, 13, 9].map((h, i) => (
                <div
                  key={i}
                  style={{
                    width: 11,
                    height: h,
                    borderRadius: '0 0 6px 6px',
                    background: 'linear-gradient(180deg, #ffffff 0%, #eef7ff 100%)',
                    boxShadow: '0 2px 5px rgba(72, 131, 201, 0.2)',
                  }}
                />
              ))}
            </div>

            {/* Bottom Tier (Creamy Vanilla & Navy Script) */}
            <div
              style={{
                position: 'absolute',
                top: 126,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 214,
                height: 68,
                borderRadius: '18px 18px 14px 14px',
                background: 'linear-gradient(180deg, #ffffff 0%, #f3f9ff 65%, #dceeff 100%)',
                border: '1.5px solid rgba(157, 207, 255, 0.55)',
                boxShadow: 'inset 0 3px 10px rgba(255, 255, 255, 0.9), 0 12px 24px rgba(64, 124, 196, 0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                paddingTop: 6,
                zIndex: 3,
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-script)',
                  fontSize: '1.36rem',
                  fontWeight: 700,
                  color: '#24528a',
                  letterSpacing: '0.01em',
                }}
              >
                Happy {SITE_CONFIG.age}th, {SITE_CONFIG.recipientName}
              </span>
            </div>

            {/* Butter-Gold Cake Stand Plate */}
            <div
              style={{
                position: 'absolute',
                bottom: 20,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 244,
                height: 15,
                borderRadius: '0 0 50% 50% / 0 0 100% 100%',
                background: 'linear-gradient(180deg, #ffe9a3 0%, #dfb04c 100%)',
                boxShadow: '0 8px 18px rgba(130, 96, 28, 0.24)',
                zIndex: 2,
              }}
            />

            {/* Soft sky shadow */}
            <div
              style={{
                position: 'absolute',
                bottom: 8,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 200,
                height: 12,
                borderRadius: '50%',
                background: 'rgba(64, 124, 196, 0.22)',
                filter: 'blur(6px)',
                zIndex: 1,
              }}
            />
          </div>
        )}

        {lit ? (
          <button type="button" className="btn-primary" onClick={blowCandles} style={{ width: '100%' }}>
            <Flame size={16} /> Tiup Lilin
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={onNext} style={{ width: '100%' }}>
            Buka 4 Amplop Kecil <ArrowRight size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
