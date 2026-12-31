import React, { useRef, useEffect } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { SITE_CONFIG } from '../config/site';

export default function SplashScreen({ onStart }) {
  const wrapRef = useRef(null);
  const itemsRef = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        itemsRef.current.filter(Boolean),
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
          delay: 0.1,
        }
      );
      gsap.to('.splash-orbit', {
        rotation: 360,
        duration: 48,
        repeat: -1,
        ease: 'none',
      });
    }, wrapRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapRef} className="stage" style={{ paddingTop: 40, paddingBottom: 42, textAlign: 'center' }}>
      {/* Cute Nailong Waving Emblem + Floating Age Badge */}
      <div
        ref={(el) => (itemsRef.current[0] = el)}
        style={{
          position: 'relative',
          width: 214,
          height: 214,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 18,
          opacity: 0,
        }}
      >
        {/* Rotating pastel sky orbit ring */}
        <svg
          className="splash-orbit"
          viewBox="0 0 220 220"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          aria-hidden="true"
        >
          <circle
            cx="110"
            cy="110"
            r="98"
            fill="none"
            stroke="rgba(94, 166, 242, 0.36)"
            strokeWidth="1.2"
            strokeDasharray="4 7"
          />
          <circle
            cx="110"
            cy="110"
            r="84"
            fill="none"
            stroke="rgba(255, 255, 255, 0.82)"
            strokeWidth="1.2"
          />
          <circle cx="110" cy="12" r="4" fill="#ffd76a" style={{ filter: 'drop-shadow(0 0 6px #f0b429)' }} />
          <circle cx="208" cy="110" r="3" fill="#74b9ff" />
          <circle cx="28" cy="162" r="3.2" fill="#ffd6e6" />
        </svg>

        {/* Cute Waving Nailong GIF inside circular cloud frame */}
        <div
          className="nailong-frame nailong-frame--circle anim-float"
          style={{
            width: 146,
            height: 146,
            position: 'relative',
            zIndex: 2,
            background: '#ffffff',
          }}
        >
          <img src={SITE_CONFIG.gifs.wave} alt="Nailong melambai menyapa" />
        </div>

        {/* Floating Age Medallion Pill */}
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            right: 16,
            zIndex: 4,
            padding: '5px 12px',
            borderRadius: 999,
            background: 'linear-gradient(135deg, #fff8d6 0%, #ffe07d 100%)',
            border: '2px solid #ffffff',
            boxShadow: '0 8px 18px rgba(212, 154, 34, 0.28)',
            display: 'flex',
            alignItems: 'baseline',
            gap: 4,
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.35rem',
              fontWeight: 700,
              lineHeight: 1,
              color: '#5c3c00',
            }}
          >
            {SITE_CONFIG.age}
          </span>
          <span
            style={{
              fontSize: '0.56rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#8a5d00',
            }}
          >
            {SITE_CONFIG.recipientInitial} · {SITE_CONFIG.ageRoman}
          </span>
        </div>
      </div>

      {/* Chapter Chip */}
      <div ref={(el) => (itemsRef.current[1] = el)} className="chip" style={{ opacity: 0, marginBottom: 14 }}>
        <Sparkles size={11} /> Chapter {SITE_CONFIG.age} · Pastel Sky
      </div>

      {/* Eyebrow & Name */}
      <div ref={(el) => (itemsRef.current[2] = el)} style={{ opacity: 0, marginBottom: 14 }}>
        <p
          style={{
            fontSize: '0.73rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'var(--ink-muted)',
            marginBottom: 6,
            fontWeight: 600,
          }}
        >
          Sebuah kejutan kecil di bawah langit biru untuk
        </p>
        <h1
          className="pastel-shimmer-text"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '3.5rem',
            fontWeight: 700,
            lineHeight: 1.0,
            letterSpacing: '0.02em',
          }}
        >
          {SITE_CONFIG.recipientName}
        </h1>
      </div>

      {/* Divider */}
      <div ref={(el) => (itemsRef.current[3] = el)} style={{ opacity: 0, width: '100%', marginBottom: 16 }}>
        <div className="pastel-divider" />
      </div>

      {/* Quote Card */}
      <div
        ref={(el) => (itemsRef.current[4] = el)}
        className="glass"
        style={{
          opacity: 0,
          maxWidth: 326,
          marginBottom: 14,
          padding: '15px 18px',
          borderRadius: 22,
        }}
      >
        <p
          className="text-serif-italic"
          style={{
            fontSize: '1.14rem',
            lineHeight: 1.54,
            color: 'var(--ink-deep)',
          }}
        >
          “Selamat sampai di usia {SITE_CONFIG.ageWord}, {SITE_CONFIG.recipientName}. Ambil waktumu sebentar — halaman biru pastel ini dibuat pelan-pelan khusus untukmu.”
        </p>
      </div>

      {/* Tagline */}
      <p
        ref={(el) => (itemsRef.current[5] = el)}
        style={{
          opacity: 0,
          fontSize: '0.75rem',
          color: 'var(--ink-soft)',
          letterSpacing: '0.02em',
          marginBottom: 22,
        }}
      >
        Buka perlahan, ditemani Nailong dan bunga pastel.
      </p>

      {/* CTA */}
      <div ref={(el) => (itemsRef.current[6] = el)} style={{ opacity: 0 }}>
        <button type="button" className="btn-primary" onClick={onStart}>
          Buka Halaman <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
