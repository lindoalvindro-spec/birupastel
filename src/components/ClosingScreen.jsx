import React, { useRef, useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import gsap from 'gsap';
import { SITE_CONFIG } from '../config/site';

function PastelLineArtLotus() {
  return (
    <svg
      viewBox="0 0 220 140"
      width="136"
      height="86"
      aria-hidden="true"
      style={{ filter: 'drop-shadow(0 6px 14px rgba(94, 166, 242, 0.25))' }}
    >
      <defs>
        <linearGradient id="pastelStrokeOuter" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9dd0ff" />
          <stop offset="55%" stopColor="#5ea6f2" />
          <stop offset="100%" stopColor="#3576c4" />
        </linearGradient>
        <linearGradient id="pastelStrokeMid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="52%" stopColor="#8cc5ff" />
          <stop offset="100%" stopColor="#4f93e0" />
        </linearGradient>
        <linearGradient id="pastelStrokeCenter" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff8dc" />
          <stop offset="50%" stopColor="#ffd76a" />
          <stop offset="100%" stopColor="#d99a1e" />
        </linearGradient>
        <radialGradient id="pastelCenterGlow" cx="50%" cy="62%" r="45%">
          <stop offset="0%" stopColor="#ffe492" stopOpacity="0.68" />
          <stop offset="55%" stopColor="#b4dcff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#d6ebff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="110" cy="82" r="54" fill="url(#pastelCenterGlow)" />
      <ellipse cx="110" cy="120" rx="68" ry="6" fill="none" stroke="rgba(94, 166, 242, 0.35)" strokeWidth="1" />
      <ellipse cx="110" cy="120" rx="42" ry="4" fill="none" stroke="rgba(230, 169, 46, 0.45)" strokeWidth="0.9" />
      {/* Mint sepals */}
      <path d="M110 112 C60 118, 34 106, 24 90 C54 88, 86 100, 110 112 Z" fill="rgba(128, 206, 198, 0.32)" stroke="#5fa8a3" strokeWidth="1.1" />
      <path d="M110 112 C160 118, 186 106, 196 90 C166 88, 134 100, 110 112 Z" fill="rgba(128, 206, 198, 0.32)" stroke="#5fa8a3" strokeWidth="1.1" />
      {/* Sky-blue outer petals */}
      <path d="M110 110 C64 108, 38 86, 34 62 C62 66, 88 86, 110 110 Z" fill="rgba(142, 197, 252, 0.28)" stroke="url(#pastelStrokeOuter)" strokeWidth="1.3" />
      <path d="M110 110 C156 108, 182 86, 186 62 C158 66, 132 86, 110 110 Z" fill="rgba(142, 197, 252, 0.28)" stroke="url(#pastelStrokeOuter)" strokeWidth="1.3" />
      {/* Soft baby-blue mid petals */}
      <path d="M110 110 C78 94, 62 60, 68 32 C88 48, 102 76, 110 110 Z" fill="rgba(217, 238, 255, 0.52)" stroke="url(#pastelStrokeMid)" strokeWidth="1.3" />
      <path d="M110 110 C142 94, 158 60, 152 32 C132 48, 118 76, 110 110 Z" fill="rgba(217, 238, 255, 0.52)" stroke="url(#pastelStrokeMid)" strokeWidth="1.3" />
      {/* Butter-gold center petal */}
      <path d="M110 110 C92 80, 92 36, 110 14 C128 36, 128 80, 110 110 Z" fill="rgba(255, 240, 186, 0.45)" stroke="url(#pastelStrokeCenter)" strokeWidth="1.4" />
      <circle cx="110" cy="80" r="4.5" fill="#ffd76a" />
    </svg>
  );
}

export default function ClosingScreen({ onRestart }) {
  const cardRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 24, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out' }
      );
    }, cardRef);
    return () => ctx.revert();
  }, []);

  return (
    <div className="stage">
      <div
        ref={cardRef}
        className="glass"
        style={{
          width: '100%',
          maxWidth: 368,
          padding: '22px 20px 20px',
          textAlign: 'center',
          opacity: 0,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            marginBottom: 8,
          }}
        >
          <div className="anim-float">
            <PastelLineArtLotus />
          </div>
          <div
            className="nailong-frame nailong-frame--circle"
            style={{ width: 78, height: 78, flexShrink: 0 }}
          >
            <img src={SITE_CONFIG.gifs.music} alt="Nailong menikmati musik di langit biru pastel" />
          </div>
        </div>

        <p
          className="text-serif-italic"
          style={{
            fontSize: '0.94rem',
            color: 'var(--sky-blue-500)',
            marginBottom: 2,
            fontWeight: 600,
          }}
        >
          A quiet bloom under the pastel sky
        </p>

        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2rem',
            fontWeight: 600,
            color: 'var(--ink-deep)',
            marginBottom: 12,
          }}
        >
          Teratai Langit Biru
        </h2>

        {/* Flower Meaning Card */}
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 16,
            background: 'linear-gradient(135deg, rgba(217, 238, 255, 0.65), rgba(255, 248, 218, 0.65))',
            border: '1px solid rgba(126, 183, 245, 0.36)',
            marginBottom: 14,
          }}
        >
          <div
            style={{
              fontSize: '0.58rem',
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: 'var(--sky-blue-500)',
              marginBottom: 4,
            }}
          >
            Makna Pastel Lotus
          </div>
          <p
            className="text-serif-italic"
            style={{ fontSize: '1rem', color: 'var(--ink-deep)', lineHeight: 1.48 }}
          >
            “Teratai tumbuh tenang di atas air dan tetap mekar bersih saat waktunya tiba — simbol ketenangan, keceriaan, dan awal baru yang manis di usia {SITE_CONFIG.ageWord}.”
          </p>
        </div>

        <p
          style={{
            fontSize: '0.79rem',
            lineHeight: 1.65,
            color: 'var(--ink-soft)',
            marginBottom: 14,
          }}
        >
          Bunga di awal tadi tidak akan layu — sama seperti doa baik yang hari ini dititipkan untukmu. Selamat memasuki usia {SITE_CONFIG.age} tahun, {SITE_CONFIG.recipientName}. Semoga hal-hal baik datang tepat pada waktunya, dan mekar dengan cara yang paling indah.
        </p>

        <div className="pastel-divider" style={{ marginBottom: 12 }} />

        <p
          style={{
            fontFamily: 'var(--font-script)',
            fontSize: '1.3rem',
            color: 'var(--sky-blue-500)',
            marginBottom: 16,
          }}
        >
          — {SITE_CONFIG.senderSignOff}
        </p>

        <button type="button" className="btn-ghost" onClick={onRestart} style={{ width: '100%' }}>
          <RotateCcw size={14} /> Ulangi dari Awal
        </button>
      </div>
    </div>
  );
}
