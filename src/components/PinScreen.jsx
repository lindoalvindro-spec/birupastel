import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Lock, AlertCircle, Delete } from 'lucide-react';
import gsap from 'gsap';
import { SITE_CONFIG } from '../config/site';
import { playSoftTap, playLotusShimmer } from '../utils/soundFx';

export default function PinScreen({ onUnlock }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const correctPin = SITE_CONFIG.pin;
  const cardRef = useRef(null);
  const dotsRef = useRef([]);
  const badgeRef = useRef(null);
  const verifyTimerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(
        cardRef.current,
        { opacity: 0, y: 26, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out' }
      );
      tl.fromTo(
        badgeRef.current,
        { scale: 0.6, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2)' },
        '-=0.35'
      );
    }, cardRef);

    return () => {
      ctx.revert();
      if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
    };
  }, []);

  const verify = useCallback(
    (value) => {
      if (value === correctPin) {
        setUnlocking(true);
        playLotusShimmer();
        gsap.to(badgeRef.current, {
          scale: 1.12,
          duration: 0.28,
          ease: 'back.out(2)',
        });
        verifyTimerRef.current = setTimeout(() => {
          onUnlock();
        }, 320);
      } else {
        setError(true);
        setPin('');
        gsap.fromTo(
          cardRef.current,
          { x: 0 },
          {
            keyframes: [
              { x: -11, duration: 0.06 },
              { x: 11, duration: 0.07 },
              { x: -8, duration: 0.07 },
              { x: 8, duration: 0.07 },
              { x: -4, duration: 0.06 },
              { x: 0, duration: 0.06 },
            ],
            ease: 'power2.out',
          }
        );
      }
    },
    [correctPin, onUnlock]
  );

  const press = useCallback(
    (num) => {
      if (unlocking) return;
      setPin((prev) => {
        if (prev.length >= 6) return prev;
        playSoftTap();
        const next = prev + num;
        setError(false);

        const dot = dotsRef.current[next.length - 1];
        if (dot) {
          gsap.fromTo(dot, { scale: 0.65 }, { scale: 1, duration: 0.22, ease: 'back.out(3)' });
        }

        if (next.length === 6) {
          if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
          verifyTimerRef.current = setTimeout(() => verify(next), 180);
        }
        return next;
      });
    },
    [unlocking, verify]
  );

  const erase = useCallback(() => {
    if (unlocking) return;
    if (verifyTimerRef.current) {
      clearTimeout(verifyTimerRef.current);
      verifyTimerRef.current = null;
    }
    playSoftTap();
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  }, [unlocking]);

  const clear = useCallback(() => {
    if (unlocking) return;
    if (verifyTimerRef.current) {
      clearTimeout(verifyTimerRef.current);
      verifyTimerRef.current = null;
    }
    playSoftTap();
    setPin('');
    setError(false);
  }, [unlocking]);

  // Support physical keyboard input for desktop users
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        press(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        erase();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        clear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [press, erase, clear]);

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'del'];

  return (
    <div className="stage">
      <div
        ref={cardRef}
        className="glass"
        style={{
          width: '100%',
          maxWidth: 348,
          padding: '24px 20px 20px',
          opacity: 0,
        }}
      >
        {/* Cute Nailong + Lock Badge */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
          <div ref={badgeRef} style={{ position: 'relative' }}>
            <div
              className="nailong-frame nailong-frame--circle"
              style={{ width: 76, height: 76 }}
            >
              <img src={SITE_CONFIG.gifs.smile} alt="Nailong menunggu PIN rahasia" />
            </div>
            <div
              style={{
                position: 'absolute',
                right: -4,
                bottom: -2,
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #74b9ff, #4790e4)',
                border: '2px solid #ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                boxShadow: '0 4px 12px rgba(63, 135, 216, 0.35)',
              }}
            >
              <Lock size={13} strokeWidth={2.2} />
            </div>
          </div>
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.95rem',
            fontWeight: 600,
            color: 'var(--ink-deep)',
            textAlign: 'center',
            lineHeight: 1.1,
            marginBottom: 6,
          }}
        >
          Halaman Pribadi
        </h1>

        <p
          style={{
            fontSize: '0.77rem',
            color: 'var(--ink-muted)',
            textAlign: 'center',
            marginBottom: 16,
            letterSpacing: '0.01em',
          }}
        >
          Masukkan 6 angka khusus untuk membukanya
        </p>

        {/* PIN Star Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 9, marginBottom: 10 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const filled = pin.length > i;
            return (
              <div
                key={i}
                ref={(el) => (dotsRef.current[i] = el)}
                style={{
                  width: 36,
                  height: 40,
                  borderRadius: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: filled
                    ? 'linear-gradient(150deg, #e5f3ff, #fff7d6)'
                    : 'rgba(255, 255, 255, 0.65)',
                  border: filled
                    ? '1.5px solid #5ea6f2'
                    : '1.5px solid rgba(126, 183, 245, 0.32)',
                  boxShadow: filled ? '0 4px 12px rgba(94, 166, 242, 0.24)' : 'none',
                  transition: 'all 0.2s ease',
                  color: '#3f87d8',
                  fontSize: '0.92rem',
                }}
              >
                {filled ? '✦' : ''}
              </div>
            );
          })}
        </div>

        {/* Reserved Error Slot */}
        <div
          style={{
            minHeight: 34,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 10,
          }}
        >
          {error && (
            <div
              role="alert"
              style={{
                background: 'rgba(255, 214, 230, 0.65)',
                color: '#9c2d56',
                padding: '6px 12px',
                borderRadius: 10,
                fontSize: '0.72rem',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                border: '1px solid rgba(217, 107, 147, 0.42)',
                width: '100%',
              }}
            >
              <AlertCircle size={13} /> Belum tepat, coba ulangi pelan-pelan lagi ya.
            </div>
          )}
        </div>

        {/* Keypad */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
          }}
        >
          {keys.map((k) => {
            const isAction = k === 'C' || k === 'del';
            return (
              <button
                key={k}
                type="button"
                disabled={unlocking}
                className="keypad-btn"
                onClick={() => {
                  if (k === 'C') clear();
                  else if (k === 'del') erase();
                  else press(k);
                }}
                aria-label={k === 'del' ? 'Hapus satu angka' : k === 'C' ? 'Hapus semua' : `Angka ${k}`}
                style={{
                  border: isAction
                    ? '1.5px solid rgba(230, 169, 46, 0.34)'
                    : '1.5px solid rgba(126, 183, 245, 0.28)',
                  background: isAction
                    ? 'rgba(255, 243, 196, 0.65)'
                    : 'rgba(255, 255, 255, 0.78)',
                  color: isAction ? '#8f6000' : 'var(--ink-deep)',
                  fontFamily: isAction ? 'var(--font-body)' : 'var(--font-display)',
                  fontSize: isAction ? '0.82rem' : '1.5rem',
                  fontWeight: 600,
                }}
              >
                {k === 'del' ? <Delete size={17} strokeWidth={1.9} /> : k}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
