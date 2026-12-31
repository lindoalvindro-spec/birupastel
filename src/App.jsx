import React, { useState, useRef, useMemo, Suspense, lazy, Component } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import gsap from 'gsap';
import { SITE_CONFIG } from './config/site';
import { unlockSfx, setSfxMuted } from './utils/soundFx';
import SplashScreen from './components/SplashScreen';
import PinScreen from './components/PinScreen';
import ConstellationScreen from './components/ConstellationScreen';
import LoveLetter from './components/LoveLetter';
import BirthdayCake from './components/BirthdayCake';
import OpenWhenScreen from './components/OpenWhenScreen';
import BirthdayWishCard from './components/BirthdayWishCard';
import ClosingScreen from './components/ClosingScreen';
import MusicPlayer from './components/MusicPlayer';

const PastelLotusScreen = lazy(() => import('./components/PastelLotusScreen'));

const STAGES = [
  'splash',
  'pin',
  'lotus',
  'constellation',
  'letter',
  'cake',
  'openwhen',
  'wishcard',
  'closing',
];

class StageErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="stage" style={{ textAlign: 'center', gap: 14 }}>
          <div className="glass" style={{ padding: '24px 20px', maxWidth: 320 }}>
            <p style={{ fontSize: '0.9rem', color: 'var(--ink-deep)', marginBottom: 14 }}>
              Ups, halaman ini sempat tersendat.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                this.setState({ hasError: false });
                if (this.props.onReset) this.props.onReset();
              }}
            >
              Muat Ulang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function PastelSkyBackdrop() {
  const stars = useMemo(
    () =>
      Array.from({ length: 44 }, (_, i) => {
        const seed = (i * 9301 + 49297) % 233280;
        const r1 = seed / 233280;
        const r2 = ((seed * 3 + 17) % 233280) / 233280;
        const r3 = ((seed * 7 + 53) % 233280) / 233280;
        const isButter = i % 5 === 0;
        return {
          id: i,
          left: `${(r1 * 96 + 2).toFixed(2)}%`,
          top: `${(r2 * 94 + 2).toFixed(2)}%`,
          size: isButter ? 4 : 2 + r3 * 2.4,
          dur: `${(3.0 + r3 * 4.2).toFixed(2)}s`,
          delay: `${(r1 * 5.0).toFixed(2)}s`,
          isButter,
          minOp: (0.22 + r2 * 0.16).toFixed(2),
          maxOp: (0.72 + r3 * 0.28).toFixed(2),
        };
      }),
    []
  );

  return (
    <div className="sky-backdrop" aria-hidden="true">
      <div className="sky-sun-glow" />
      {/* Soft drifting pastel clouds */}
      <div
        className="sky-cloud"
        style={{ top: '7%', left: '-12%', width: 220, height: 64, '--cloud-dur': '26s' }}
      />
      <div
        className="sky-cloud"
        style={{ top: '26%', right: '-14%', width: 200, height: 56, opacity: 0.52, '--cloud-dur': '32s' }}
      />
      <div
        className="sky-cloud"
        style={{ bottom: '12%', left: '10%', width: 250, height: 72, opacity: 0.45, '--cloud-dur': '30s' }}
      />
      <div className="sky-stars">
        {stars.map((s) => (
          <span
            key={s.id}
            className={`sky-star${s.isButter ? ' sky-star--butter' : ''}`}
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              '--twinkle-dur': s.dur,
              '--twinkle-delay': s.delay,
              '--min-op': s.minOp,
              '--max-op': s.maxOp,
            }}
          />
        ))}
        <div className="shooting-star" />
      </div>
    </div>
  );
}

function ChapterBar({ stage }) {
  const chapterStages = STAGES.slice(1);
  const chapterIdx = chapterStages.indexOf(stage);
  if (stage === 'splash' || stage === 'lotus' || chapterIdx < 0) return null;

  return (
    <div className="chapter-bar" aria-label={`Bagian ${chapterIdx + 1} dari ${chapterStages.length}`}>
      {chapterStages.map((s, i) => {
        const cls =
          i === chapterIdx
            ? 'chapter-dot chapter-dot--active'
            : i < chapterIdx
            ? 'chapter-dot chapter-dot--done'
            : 'chapter-dot';
        return <span key={s} className={cls} />;
      })}
    </div>
  );
}

export default function App() {
  const [stage, setStage] = useState('splash');
  const [audioAvailable, setAudioAvailable] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);

  const shellRef = useRef(null);
  const stageRef = useRef(null);
  const audioRef = useRef(null);
  const transitioningRef = useRef(false);

  const toggleAllAudioMute = () => {
    setAudioMuted((prev) => {
      const next = !prev;
      setSfxMuted(next);
      if (audioRef.current) {
        audioRef.current.muted = next;
      }
      return next;
    });
  };

  const startAudioFromGesture = () => {
    const audio = audioRef.current;
    if (!audio || audio.error) return;
    audio.muted = audioMuted;
    audio
      .play()
      .then(() => {
        setAudioAvailable(true);
        setAudioPlaying(true);
      })
      .catch(() => {
        setAudioPlaying(false);
      });
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || audio.error) return;
    if (audioPlaying) {
      audio.pause();
      setAudioPlaying(false);
    } else {
      audio
        .play()
        .then(() => {
          setAudioAvailable(true);
          setAudioPlaying(true);
        })
        .catch(() => setAudioPlaying(false));
    }
  };

  const transitionTo = (next) => {
    if (transitioningRef.current) return;
    if (!stageRef.current) {
      setStage(next);
      return;
    }

    transitioningRef.current = true;
    gsap.killTweensOf(stageRef.current);

    gsap.to(stageRef.current, {
      opacity: 0,
      y: 14,
      duration: 0.34,
      ease: 'power2.in',
      onComplete: () => {
        setStage(next);
        if (shellRef.current) shellRef.current.scrollTop = 0;
        window.scrollTo(0, 0);

        requestAnimationFrame(() => {
          if (stageRef.current) {
            gsap.fromTo(
              stageRef.current,
              { opacity: 0, y: -10 },
              {
                opacity: 1,
                y: 0,
                duration: 0.5,
                ease: 'power2.out',
                onComplete: () => {
                  transitioningRef.current = false;
                },
              }
            );
          } else {
            transitioningRef.current = false;
          }
        });
      },
    });
  };

  const showPlayer = stage !== 'splash' && stage !== 'pin';

  return (
    <div className="app-shell">
      <PastelSkyBackdrop />

      {/* Shared Audio Element — silently hides player if /bgm.mp3 isn't added yet */}
      <audio
        ref={audioRef}
        src={SITE_CONFIG.audio.src}
        preload="metadata"
        loop
        onCanPlay={() => setAudioAvailable(true)}
        onError={() => {
          setAudioAvailable(false);
          setAudioPlaying(false);
        }}
        onEnded={() => setAudioPlaying(false)}
      />

      <ChapterBar stage={stage} />

      {/* Unified mute toggle for SFX + BGM */}
      {stage !== 'splash' && (
        <button
          type="button"
          className="icon-pill-btn"
          onClick={toggleAllAudioMute}
          aria-label={audioMuted ? 'Nyalakan suara' : 'Bisukan suara'}
          title={audioMuted ? 'Suara mati' : 'Suara aktif'}
          style={{
            position: 'absolute',
            top: 'max(16px, env(safe-area-inset-top))',
            left: 16,
            zIndex: 55,
            color: audioMuted ? 'var(--ink-muted)' : 'var(--sky-blue-500)',
          }}
        >
          {audioMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>
      )}

      <div ref={shellRef} className="app-shell__scroll">
        <div ref={stageRef} className="app-shell__stage-wrap">
          <StageErrorBoundary onReset={() => setStage('splash')}>
            {stage === 'splash' && (
              <SplashScreen
                onStart={() => {
                  unlockSfx();
                  transitionTo('pin');
                }}
              />
            )}

            {stage === 'pin' && (
              <PinScreen
                onUnlock={() => {
                  startAudioFromGesture();
                  transitionTo('lotus');
                }}
              />
            )}

            {stage === 'lotus' && (
              <Suspense
                fallback={
                  <div className="stage" style={{ color: 'var(--ink-soft)', fontSize: '0.84rem' }}>
                    <span className="text-serif-italic" style={{ fontSize: '1.15rem' }}>
                      Menyiapkan bunga pastel…
                    </span>
                  </div>
                }
              >
                <PastelLotusScreen onNext={() => transitionTo('constellation')} />
              </Suspense>
            )}

            {stage === 'constellation' && (
              <ConstellationScreen onComplete={() => transitionTo('letter')} />
            )}

            {stage === 'letter' && (
              <LoveLetter onNext={() => transitionTo('cake')} />
            )}

            {stage === 'cake' && (
              <BirthdayCake onNext={() => transitionTo('openwhen')} />
            )}

            {stage === 'openwhen' && (
              <OpenWhenScreen onNext={() => transitionTo('wishcard')} />
            )}

            {stage === 'wishcard' && (
              <BirthdayWishCard onNext={() => transitionTo('closing')} />
            )}

            {stage === 'closing' && (
              <ClosingScreen onRestart={() => transitionTo('splash')} />
            )}
          </StageErrorBoundary>
        </div>
      </div>

      <MusicPlayer
        audioRef={audioRef}
        playing={audioPlaying}
        muted={audioMuted}
        onToggleMute={toggleAllAudioMute}
        onTogglePlay={togglePlay}
        visible={showPlayer}
        available={audioAvailable}
      />
    </div>
  );
}
