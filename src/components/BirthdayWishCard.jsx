import React, { useRef, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { SITE_CONFIG } from '../config/site';

export default function BirthdayWishCard({ onNext }) {
  const cardRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.05 });
      tl.fromTo(
        cardRef.current,
        { opacity: 0, y: 18, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.52, ease: 'power3.out' }
      );
      tl.fromTo(
        '.wish-reveal',
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, stagger: 0.06, duration: 0.42, ease: 'power2.out' },
        '-=0.3'
      );
    }, cardRef);

    const timer = setTimeout(() => {
      confetti({
        particleCount: 70,
        spread: 85,
        origin: { y: 0.5 },
        colors: ['#74b9ff', '#b4dcff', '#ffd76a', '#fff4c2', '#ffd6e6'],
        gravity: 0.65,
        scalar: 0.8,
      });
    }, 600);

    return () => {
      ctx.revert();
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="stage">
      <div ref={cardRef} style={{ width: '100%', maxWidth: 366, opacity: 0 }}>
        {/* Keepsake Card Outer Frame */}
        <div
          className="glass"
          style={{
            padding: 10,
            borderRadius: 28,
            border: '1.5px solid rgba(110, 173, 240, 0.46)',
            marginBottom: 14,
          }}
        >
          {/* Inner Editorial Pastel Border */}
          <div
            style={{
              borderRadius: 20,
              border: '1.5px dashed rgba(126, 183, 245, 0.48)',
              padding: '22px 18px 20px',
              textAlign: 'center',
              position: 'relative',
              background:
                'radial-gradient(circle at 50% 0%, rgba(217, 238, 255, 0.85) 0%, rgba(255, 255, 255, 0.96) 56%, rgba(242, 249, 255, 0.98) 100%)',
              overflow: 'hidden',
            }}
          >
            {/* Corner tiny pastel stars */}
            <span style={{ position: 'absolute', top: 12, left: 14, color: '#74b9ff', fontSize: '0.72rem' }}>✦</span>
            <span style={{ position: 'absolute', top: 12, right: 14, color: '#f0b429', fontSize: '0.72rem' }}>✦</span>
            <span style={{ position: 'absolute', bottom: 12, left: 14, color: '#f0b429', fontSize: '0.72rem' }}>✦</span>
            <span style={{ position: 'absolute', bottom: 12, right: 14, color: '#74b9ff', fontSize: '0.72rem' }}>✦</span>

            {/* Nailong Heart Sticker Medallion */}
            <div
              className="wish-reveal anim-float"
              style={{
                position: 'relative',
                width: 108,
                height: 108,
                margin: '0 auto 14px',
              }}
            >
              <div
                className="nailong-frame nailong-frame--circle"
                style={{ width: '100%', height: '100%', background: '#ffffff' }}
              >
                <img src={SITE_CONFIG.gifs.heart} alt="Nailong memeluk hati" />
              </div>
              <span
                style={{
                  position: 'absolute',
                  bottom: -2,
                  right: -6,
                  padding: '3px 9px',
                  borderRadius: 999,
                  background: 'linear-gradient(135deg, #fff5c8, #ffd76a)',
                  border: '2px solid #ffffff',
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  color: '#6b4700',
                  boxShadow: '0 4px 10px rgba(186, 134, 24, 0.25)',
                }}
              >
                {SITE_CONFIG.recipientInitial} · {SITE_CONFIG.year}
              </span>
            </div>

            <p
              className="wish-reveal"
              style={{
                fontSize: '0.62rem',
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'var(--sky-blue-500)',
                marginBottom: 4,
              }}
            >
              Happy New Year {SITE_CONFIG.year}
            </p>

            <h1
              className="wish-reveal"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2.35rem',
                fontWeight: 700,
                color: 'var(--ink-deep)',
                lineHeight: 1.02,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                marginBottom: 12,
              }}
            >
              {SITE_CONFIG.recipientName}
            </h1>

            <div className="wish-reveal pastel-divider" style={{ marginBottom: 14 }} />

            <p
              className="wish-reveal text-serif-italic"
              style={{
                fontSize: '1.03rem',
                lineHeight: 1.56,
                color: 'var(--ink-soft)',
                marginBottom: 16,
                padding: '0 2px',
              }}
            >
              “Selamat tahun baru sayangku cintaku, semoga langkahmu di tahun depan selalu disertai dengan kebahagiaan, kesehatan, hari yang menyenangkan, hari yang penuh ketenangan, mimpi-mimpi yang perlahan menemukan jalannya dan kebahagiaan yang tak kunjung usai.”
            </p>

            <div className="wish-reveal">
              <p
                style={{
                  fontSize: '0.66rem',
                  letterSpacing: '0.04em',
                  color: 'var(--ink-muted)',
                  marginBottom: 6,
                  lineHeight: 1.45,
                }}
              >
                Dari aku yang selalu mendoakan hal-hal baik untuk kamu
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-script)',
                  fontSize: '1.42rem',
                  color: 'var(--sky-blue-500)',
                }}
              >
                Selamat tahun baru sayangku cintaku
              </p>
            </div>
          </div>
        </div>

        <button type="button" className="btn-primary" onClick={onNext} style={{ width: '100%', padding: '13px 24px' }}>
          Lihat Penutup <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
