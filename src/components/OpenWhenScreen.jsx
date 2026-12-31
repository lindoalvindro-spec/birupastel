import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowRight, Mail, MailOpen, X } from 'lucide-react';
import gsap from 'gsap';
import { SITE_CONFIG } from '../config/site';
import { OPEN_WHEN_ENVELOPES } from '../data/messages';
import { playEnvelopeOpen } from '../utils/soundFx';

export default function OpenWhenScreen({ onNext }) {
  const [active, setActive] = useState(null);
  const [openedIds, setOpenedIds] = useState([]);
  const wrapRef = useRef(null);
  const modalRef = useRef(null);
  const closingRef = useRef(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrapRef.current,
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.72, ease: 'power3.out' }
      );
    }, wrapRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!active || !modalRef.current) return;
    closingRef.current = false;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        modalRef.current,
        { opacity: 0, y: 20, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: 'back.out(1.4)' }
      );
    }, modalRef);
    return () => ctx.revert();
  }, [active]);

  const closeModal = useCallback(() => {
    if (closingRef.current) return;
    if (modalRef.current) {
      closingRef.current = true;
      gsap.to(modalRef.current, {
        opacity: 0,
        y: 12,
        scale: 0.95,
        duration: 0.2,
        ease: 'power2.in',
        onComplete: () => {
          closingRef.current = false;
          setActive(null);
        },
      });
    } else {
      setActive(null);
    }
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, closeModal]);

  const openEnvelope = (env) => {
    playEnvelopeOpen();
    setActive(env);
    if (!openedIds.includes(env.id)) {
      setOpenedIds((prev) => [...prev, env.id]);
    }
  };

  return (
    <div className="stage">
      <div ref={wrapRef} style={{ width: '100%', maxWidth: 374, opacity: 0 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div className="chip" style={{ marginBottom: 10 }}>
            Open When · 4 Amplop
          </div>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.95rem',
              fontWeight: 600,
              color: 'var(--ink-deep)',
              lineHeight: 1.12,
              marginBottom: 6,
            }}
          >
            Empat Amplop untuk Nanti
          </h2>
          <p style={{ fontSize: '0.76rem', color: 'var(--ink-soft)', lineHeight: 1.5 }}>
            Simpan halaman ini, dan buka saat kamu membutuhkannya.
          </p>
        </div>

        {/* 2x2 Grid of Pastel Envelopes */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
            marginBottom: 14,
          }}
        >
          {OPEN_WHEN_ENVELOPES.map((env) => {
            const opened = openedIds.includes(env.id);
            return (
              <button
                key={env.id}
                type="button"
                className="envelope-tile"
                onClick={() => openEnvelope(env)}
                style={{
                  textAlign: 'left',
                  padding: '14px 12px 13px',
                  borderRadius: 20,
                  border: opened
                    ? '1.5px solid rgba(94, 166, 242, 0.72)'
                    : '1.5px solid rgba(126, 183, 245, 0.36)',
                  background: opened
                    ? 'linear-gradient(155deg, rgba(255, 251, 232, 0.94), rgba(226, 242, 255, 0.94))'
                    : 'linear-gradient(155deg, rgba(255, 255, 255, 0.88), rgba(235, 246, 255, 0.88))',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  boxShadow: 'var(--shadow-card)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: 132,
                  color: 'inherit',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.98rem',
                      fontWeight: 700,
                      color: opened ? '#9a6800' : 'var(--sky-blue-500)',
                      letterSpacing: '0.08em',
                    }}
                  >
                    {env.num}
                  </span>
                  <div
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      border: opened
                        ? '1px solid rgba(230, 169, 46, 0.5)'
                        : '1px solid rgba(126, 183, 245, 0.42)',
                      background: opened
                        ? 'rgba(255, 230, 145, 0.52)'
                        : 'rgba(217, 238, 255, 0.72)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: opened ? '#8a5d00' : 'var(--sky-blue-500)',
                    }}
                  >
                    {opened ? <MailOpen size={14} /> : <Mail size={14} />}
                  </div>
                </div>

                <div style={{ marginTop: 16 }}>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.02rem',
                      fontWeight: 700,
                      color: 'var(--ink-deep)',
                      lineHeight: 1.24,
                      letterSpacing: '0.03em',
                      textTransform: 'uppercase',
                      marginBottom: 6,
                    }}
                  >
                    {env.label}
                  </div>
                  <div style={{ fontSize: '0.67rem', color: 'var(--ink-muted)', lineHeight: 1.4 }}>
                    {opened ? 'Sudah dibuka · ketuk lagi' : 'Ketuk untuk membuka'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p
          style={{
            textAlign: 'center',
            fontSize: '0.72rem',
            color: 'var(--ink-muted)',
            marginBottom: 14,
            letterSpacing: '0.04em',
            fontWeight: 500,
          }}
        >
          {openedIds.length} / {OPEN_WHEN_ENVELOPES.length} amplop sudah dibuka
        </p>

        <button type="button" className="btn-primary" onClick={onNext} style={{ width: '100%' }}>
          Lihat Kartu Ucapan <ArrowRight size={15} />
        </button>
      </div>

      {/* Accessible Modal with Nailong Hug GIF */}
      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="openwhen-modal-title"
          onClick={closeModal}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            background: 'rgba(130, 174, 224, 0.42)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 22,
          }}
        >
          <div
            ref={modalRef}
            onClick={(e) => e.stopPropagation()}
            className="glass"
            style={{
              width: '100%',
              maxWidth: 356,
              padding: '24px 20px 22px',
              position: 'relative',
              background: 'linear-gradient(165deg, rgba(255, 255, 255, 0.97) 0%, rgba(235, 246, 255, 0.98) 100%)',
              border: '1.5px solid rgba(110, 173, 240, 0.5)',
              textAlign: 'center',
            }}
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Tutup amplop"
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                width: 30,
                height: 30,
                borderRadius: '50%',
                border: '1px solid rgba(126, 183, 245, 0.4)',
                background: 'rgba(217, 238, 255, 0.5)',
                color: 'var(--ink-deep)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={15} />
            </button>

            <div
              className="nailong-frame nailong-frame--circle"
              style={{ width: 72, height: 72, margin: '0 auto 12px' }}
            >
              <img src={SITE_CONFIG.gifs.hug} alt="Nailong memberi pelukan hangat" />
            </div>

            <div className="chip" style={{ marginBottom: 10 }}>
              Amplop {active.num}
            </div>
            <h3
              id="openwhen-modal-title"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.46rem',
                fontWeight: 700,
                color: 'var(--ink-deep)',
                lineHeight: 1.2,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                marginBottom: 4,
              }}
            >
              {active.label}
            </h3>
            <p style={{ fontSize: '0.73rem', color: 'var(--ink-muted)', marginBottom: 14 }}>
              {active.subtitle}
            </p>

            <div className="pastel-divider" style={{ marginBottom: 14 }} />

            <p
              className="text-serif-italic"
              style={{
                fontSize: '1.12rem',
                lineHeight: 1.62,
                color: 'var(--ink-deep)',
                marginBottom: 20,
                padding: '0 4px',
              }}
            >
              “{active.message}”
            </p>

            <button type="button" className="btn-ghost" onClick={closeModal} style={{ width: '100%' }}>
              Simpan kembali
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
