import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, Sparkles, Quote, MailOpen } from 'lucide-react';
import gsap from 'gsap';
import { SITE_CONFIG } from '../config/site';
import { getLetterContent, getHopesList, PRAYERS_LIST } from '../data/messages';
import { playEnvelopeOpen, playSoftTap } from '../utils/soundFx';

function LetterTab() {
  const wrapRef = useRef(null);
  const itemsRef = useRef([]);
  const [showSecret, setShowSecret] = useState(false);
  const content = getLetterContent();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(wrapRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out' });
      tl.fromTo(
        itemsRef.current.filter(Boolean),
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, stagger: 0.08, duration: 0.45, ease: 'power2.out' },
        '-=0.22'
      );
    }, wrapRef);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      role="tabpanel"
      className="soft-scroll"
      style={{
        background: 'linear-gradient(175deg, rgba(255, 255, 255, 0.94) 0%, rgba(238, 247, 255, 0.96) 100%)',
        padding: '18px 16px',
        borderRadius: 20,
        border: '1.5px solid rgba(126, 183, 245, 0.34)',
        maxHeight: '45vh',
        overflowY: 'auto',
        lineHeight: 1.72,
        fontSize: '0.82rem',
        color: 'var(--ink-soft)',
        position: 'relative',
      }}
    >
      {/* Cute Nailong Heart Keepsake Sticker */}
      <div
        ref={(el) => (itemsRef.current[0] = el)}
        className="nailong-frame"
        style={{
          float: 'right',
          marginLeft: 12,
          marginBottom: 8,
          width: 78,
          height: 82,
          borderRadius: 16,
          transform: 'rotate(5deg)',
          background: '#ffffff',
        }}
      >
        <img src={SITE_CONFIG.gifs.heart} alt="Nailong memeluk hati pink" />
      </div>

      {/* Salutation */}
      <div ref={(el) => (itemsRef.current[1] = el)} style={{ marginBottom: 14 }}>
        <h3
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.9rem',
            fontWeight: 700,
            color: 'var(--sky-blue-500)',
            lineHeight: 1.12,
            marginBottom: 4,
            letterSpacing: '0.04em',
          }}
        >
          {content.salutation}
        </h3>
        <p style={{ fontSize: '0.84rem', color: 'var(--ink-deep)', fontWeight: 600 }}>
          {content.opening}
        </p>
      </div>

      {content.paragraphsBeforeQuote.map((para, idx) => (
        <p key={idx} ref={(el) => (itemsRef.current[2 + idx] = el)} style={{ marginBottom: 14 }}>
          {para}
        </p>
      ))}

      {/* Highlight Quote */}
      <div
        ref={(el) => (itemsRef.current[4] = el)}
        style={{
          margin: '16px 0',
          padding: '14px 15px',
          borderRadius: 16,
          background: 'linear-gradient(135deg, rgba(220, 239, 255, 0.72), rgba(255, 248, 222, 0.72))',
          borderLeft: '3px solid var(--sky-blue-400)',
          clear: 'both',
        }}
      >
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <Quote size={16} color="#4f96e8" style={{ flexShrink: 0, marginTop: 4 }} />
          <p
            className="text-serif-italic"
            style={{
              fontSize: '1.08rem',
              color: 'var(--ink-deep)',
              lineHeight: 1.55,
              fontWeight: 500,
            }}
          >
            {content.quote}
          </p>
        </div>
      </div>

      {content.paragraphsAfterQuote.map((para, idx) => (
        <p key={idx} ref={(el) => (itemsRef.current[5 + idx] = el)} style={{ marginBottom: 14 }}>
          {para}
        </p>
      ))}

      {/* Sign-off */}
      <div
        ref={(el) => (itemsRef.current[7] = el)}
        style={{
          textAlign: 'center',
          paddingTop: 14,
          borderTop: '1px solid rgba(126, 183, 245, 0.25)',
        }}
      >
        <p
          style={{
            fontFamily: 'var(--font-script)',
            fontSize: '1.52rem',
            color: 'var(--sky-blue-500)',
            marginBottom: 12,
          }}
        >
          {content.signOff}
        </p>

        {!showSecret ? (
          <button
            type="button"
            onClick={() => setShowSecret(true)}
            style={{
              background: 'rgba(255, 243, 196, 0.58)',
              border: '1px dashed rgba(230, 169, 46, 0.58)',
              color: '#8a5d00',
              padding: '7px 14px',
              borderRadius: 999,
              fontSize: '0.72rem',
              fontWeight: 600,
              letterSpacing: '0.03em',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <MailOpen size={12} /> Ada satu catatan kecil lagi…
          </button>
        ) : (
          <div
            style={{
              marginTop: 4,
              padding: '12px 14px',
              borderRadius: 14,
              background: 'rgba(255, 246, 212, 0.8)',
              border: '1px solid rgba(230, 169, 46, 0.38)',
              fontSize: '0.78rem',
              color: '#6b4700',
              fontStyle: 'italic',
              lineHeight: 1.6,
            }}
          >
            {content.secretNote}
          </div>
        )}
      </div>
    </div>
  );
}

function WishesListTab() {
  const wrapRef = useRef(null);
  const itemsRef = useRef([]);
  const hopes = getHopesList();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(wrapRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4 });
      tl.fromTo(
        itemsRef.current.filter(Boolean),
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, stagger: 0.08, duration: 0.42, ease: 'power2.out' },
        '-=0.22'
      );
    }, wrapRef);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      role="tabpanel"
      className="soft-scroll"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxHeight: '46vh',
        overflowY: 'auto',
        paddingRight: 2,
      }}
    >
      {hopes.map((item, i) => (
        <div
          key={item.num}
          ref={(el) => (itemsRef.current[i] = el)}
          style={{
            background: 'rgba(255, 255, 255, 0.88)',
            borderRadius: 18,
            padding: '14px 15px',
            border: '1.5px solid rgba(126, 183, 245, 0.28)',
          }}
        >
          <div
            style={{
              fontSize: '0.6rem',
              letterSpacing: '0.15em',
              color: 'var(--sky-blue-500)',
              fontWeight: 700,
              marginBottom: 4,
            }}
          >
            {item.num}
          </div>
          <h4
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.35rem',
              fontWeight: 600,
              color: 'var(--ink-deep)',
              marginBottom: 4,
            }}
          >
            {item.title}
          </h4>
          <p style={{ fontSize: '0.8rem', color: 'var(--ink-soft)', lineHeight: 1.58 }}>
            {item.text}
          </p>
        </div>
      ))}
    </div>
  );
}

function PrayersTab() {
  const wrapRef = useRef(null);
  const itemsRef = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(wrapRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4 });
      tl.fromTo(
        itemsRef.current.filter(Boolean),
        { opacity: 0, x: -10 },
        { opacity: 1, x: 0, stagger: 0.08, duration: 0.42, ease: 'power2.out' },
        '-=0.2'
      );
    }, wrapRef);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      role="tabpanel"
      className="soft-scroll"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxHeight: '46vh',
        overflowY: 'auto',
        paddingRight: 2,
      }}
    >
      {PRAYERS_LIST.map((text, i) => (
        <div
          key={i}
          ref={(el) => (itemsRef.current[i] = el)}
          style={{
            display: 'flex',
            gap: 12,
            alignItems: 'flex-start',
            padding: '13px 14px',
            borderRadius: 16,
            background: 'rgba(255, 255, 255, 0.88)',
            border: '1.5px solid rgba(126, 183, 245, 0.28)',
          }}
        >
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              flexShrink: 0,
              border: '1px solid rgba(94, 166, 242, 0.42)',
              background: 'rgba(217, 238, 255, 0.8)',
              color: 'var(--sky-blue-500)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '0.92rem',
              marginTop: 1,
            }}
          >
            {i + 1}
          </span>
          <p style={{ fontSize: '0.81rem', color: 'var(--ink-soft)', lineHeight: 1.6, flex: 1 }}>
            {text}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function LoveLetter({ onNext }) {
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [tab, setTab] = useState('letter');
  const envelopeRef = useRef(null);
  const flapRef = useRef(null);
  const sheetRef = useRef(null);
  const letterRef = useRef(null);
  const sealRef = useRef(null);

  useEffect(() => {
    const target = opened ? letterRef.current : envelopeRef.current;
    if (!target) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        target,
        { opacity: 0, y: 24, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.62, ease: 'power3.out' }
      );
    });
    return () => ctx.revert();
  }, [opened]);

  const openEnvelope = () => {
    if (opened || opening) return;
    setOpening(true);
    playEnvelopeOpen();

    const tl = gsap.timeline({
      onComplete: () => setOpened(true),
    });

    tl.to(sealRef.current, {
      scale: 1.22,
      opacity: 0,
      y: -10,
      duration: 0.28,
      ease: 'power2.in',
    });

    tl.to(
      flapRef.current,
      {
        rotationX: -168,
        duration: 0.52,
        ease: 'power2.inOut',
        transformPerspective: 900,
        onStart: () => {
          if (flapRef.current) flapRef.current.style.zIndex = '1';
        },
      },
      '-=0.06'
    );

    tl.to(
      sheetRef.current,
      {
        y: -86,
        opacity: 1,
        scale: 1.03,
        duration: 0.52,
        ease: 'power3.out',
      },
      '-=0.18'
    );

    tl.to(
      envelopeRef.current,
      {
        y: 24,
        opacity: 0,
        scale: 0.95,
        duration: 0.34,
        ease: 'power2.in',
      },
      '+=0.08'
    );
  };

  const tabs = [
    { id: 'letter', label: 'Surat' },
    { id: 'hopes', label: '4 Harapan' },
    { id: 'prayers', label: '5 Doa' },
  ];

  return (
    <div className="stage">
      {!opened ? (
        <div
          ref={envelopeRef}
          role="button"
          tabIndex={0}
          aria-label={`Buka surat tahun baru untuk ${SITE_CONFIG.recipientName}`}
          onClick={openEnvelope}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openEnvelope();
            }
          }}
          style={{
            width: '100%',
            maxWidth: 344,
            opacity: 0,
            cursor: opening ? 'default' : 'pointer',
            textAlign: 'center',
            perspective: '960px',
            paddingTop: 28,
          }}
        >
          {/* Pastel Sky-Blue 3D Envelope */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 214,
              margin: '0 auto 24px',
            }}
          >
            {/* Inner envelope back wall */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 20,
                background: 'linear-gradient(180deg, #98caf9 0%, #7bb8f5 100%)',
                border: '1.5px solid rgba(255, 255, 255, 0.85)',
                boxShadow: '0 22px 48px rgba(64, 124, 196, 0.24)',
              }}
            />

            {/* Cream Letter Sheet rising out on open */}
            <div
              ref={sheetRef}
              style={{
                position: 'absolute',
                left: '7%',
                right: '7%',
                top: 18,
                bottom: 16,
                borderRadius: 14,
                background: 'linear-gradient(180deg, #ffffff 0%, #f5faff 100%)',
                border: '1px solid rgba(126, 183, 245, 0.45)',
                boxShadow: '0 10px 24px rgba(56, 114, 184, 0.16)',
                zIndex: 2,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '14px 18px',
                opacity: 0.98,
              }}
            >
              <span
                style={{
                  fontSize: '0.56rem',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'var(--sky-blue-500)',
                  marginBottom: 4,
                }}
              >
                New Year {SITE_CONFIG.year}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.55rem',
                  fontWeight: 700,
                  color: 'var(--ink-deep)',
                  lineHeight: 1.1,
                  letterSpacing: '0.04em',
                }}
              >
                Untuk {SITE_CONFIG.recipientName}
              </span>
              <div style={{ width: 42, height: 1.5, background: '#ffd76a', margin: '8px 0' }} />
              <div style={{ width: '76%', height: 2.5, borderRadius: 2, background: 'rgba(94, 166, 242, 0.24)', marginBottom: 5 }} />
              <div style={{ width: '60%', height: 2.5, borderRadius: 2, background: 'rgba(94, 166, 242, 0.18)' }} />
            </div>

            {/* Front pastel-blue pocket overlay */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 20,
                overflow: 'hidden',
                zIndex: 3,
                pointerEvents: 'none',
              }}
            >
              <svg viewBox="0 0 344 214" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
                <polygon points="0,0 172,118 0,214" fill="#c7e4ff" />
                <polygon points="344,0 172,118 344,214" fill="#badcff" />
                <polygon points="0,214 172,102 344,214" fill="#d8edff" />
                <polyline points="0,214 172,102 344,214" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" />
                <line x1="0" y1="0" x2="172" y2="112" stroke="rgba(255,255,255,0.65)" strokeWidth="1" />
                <line x1="344" y1="0" x2="172" y2="112" stroke="rgba(255,255,255,0.65)" strokeWidth="1" />
              </svg>
            </div>

            {/* 3D Hinged Top Flap */}
            <div
              ref={flapRef}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: 122,
                transformOrigin: 'top center',
                zIndex: 4,
                pointerEvents: 'none',
              }}
            >
              <svg viewBox="0 0 344 122" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="pastelFlapGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a7d4ff" />
                    <stop offset="100%" stopColor="#85bffa" />
                  </linearGradient>
                </defs>
                <polygon
                  points="0,0 344,0 172,118"
                  fill="url(#pastelFlapGrad)"
                  stroke="rgba(255, 255, 255, 0.85)"
                  strokeWidth="1.5"
                />
              </svg>
            </div>

            {/* Nailong Butter-Gold Wax Seal */}
            <div
              ref={sealRef}
              className={opening ? '' : 'anim-breathe'}
              style={{
                position: 'absolute',
                top: 78,
                left: '50%',
                marginLeft: -36,
                width: 72,
                height: 72,
                borderRadius: '50%',
                zIndex: 6,
                background: 'radial-gradient(circle at 35% 30%, #fff4bf 0%, #ffd562 56%, #e0a324 100%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow:
                  '0 10px 24px rgba(186, 134, 24, 0.34), inset 0 -2px 6px rgba(128, 86, 8, 0.28)',
                border: '2.5px solid #ffffff',
                color: '#5a3a00',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.55rem',
                  fontWeight: 700,
                  lineHeight: 0.9,
                }}
              >
                {SITE_CONFIG.recipientInitial}
              </span>
              <span style={{ fontSize: '0.5rem', fontWeight: 700, letterSpacing: '0.14em', marginTop: 2 }}>
                {SITE_CONFIG.year}
              </span>
            </div>
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2.15rem',
              fontWeight: 700,
              color: 'var(--ink-deep)',
              marginBottom: 4,
              letterSpacing: '0.04em',
            }}
          >
            Untuk {SITE_CONFIG.recipientName}
          </h2>
          <p
            className="text-serif-italic"
            style={{ fontSize: '1.08rem', color: 'var(--ink-soft)', marginBottom: 18 }}
          >
            Pada awal perjalanan kita di tahun {SITE_CONFIG.year}
          </p>

          <span className="chip">{opening ? 'Membuka surat…' : 'Ketuk segel untuk membuka'}</span>
        </div>
      ) : (
        <div
          ref={letterRef}
          className="glass"
          style={{
            width: '100%',
            maxWidth: 382,
            padding: '20px 16px 18px',
            opacity: 0,
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 12 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
              <Sparkles size={12} color="#e6a92e" />
              <span
                style={{
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: 'var(--sky-blue-500)',
                }}
              >
                Catatan Spesial
              </span>
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.72rem',
                fontWeight: 600,
                color: 'var(--ink-deep)',
                lineHeight: 1.15,
                marginBottom: 3,
              }}
            >
              Selamat Tahun Baru {SITE_CONFIG.year}, {SITE_CONFIG.recipientName}
            </h1>
            <p style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
              Beberapa kata hangat yang dititipkan di bawah langit biru
            </p>
          </div>

          {/* Accessible Segmented Tab Bar */}
          <div
            role="tablist"
            aria-label="Pilihan bagian surat"
            style={{
              display: 'flex',
              background: 'rgba(199, 227, 255, 0.45)',
              padding: 4,
              borderRadius: 999,
              marginBottom: 12,
              border: '1px solid rgba(126, 183, 245, 0.34)',
              gap: 4,
            }}
          >
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    playSoftTap();
                    setTab(t.id);
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 6px',
                    borderRadius: 999,
                    border: 'none',
                    background: active
                      ? 'linear-gradient(135deg, #74b9ff, #4790e4)'
                      : 'transparent',
                    color: active ? '#ffffff' : 'var(--ink-soft)',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: active ? '0 4px 12px rgba(63, 135, 216, 0.25)' : 'none',
                    transition: 'all 0.25s ease',
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {tab === 'letter' && <LetterTab />}
          {tab === 'hopes' && <WishesListTab />}
          {tab === 'prayers' && <PrayersTab />}

          <button type="button" className="btn-primary" onClick={onNext} style={{ width: '100%', marginTop: 14 }}>
            Lanjut ke Lilin Harapan <ArrowRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
