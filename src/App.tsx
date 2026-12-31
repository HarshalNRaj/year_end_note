/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, Lock } from 'lucide-react';
import { fetchCapsule, fetchStatus } from './api';
import { AmbientMagic } from './components/AmbientMagic';
import { AmbientMusic } from './components/AmbientMusic';
import { AnimatedPhotoFrame } from './components/AnimatedPhotoFrame';
import { FireworksCanvas } from './components/FireworksCanvas';
import { StarfieldCanvas } from './components/StarfieldCanvas';
import { TapSparkles } from './components/TapSparkles';
import { UnlockTransition } from './components/UnlockTransition';
import {
  DEFAULT_MAIN_WISH_FALLBACK,
  HERO_SKY_IMAGE,
  UNLOCK_EPOCH_MS,
  UNLOCK_ISO_IST,
} from './data/constants';
import type { CapsuleData, CapsuleStatus } from './types';

const FALLBACK_PHOTO = './assets/aistudio/IMG-20261218-WA0003_a5f940c9.jpg';

function toRelativeAsset(url: string): string {
  if (url.startsWith('/assets/')) return `.${url}`;
  return url;
}

function splitDuration(ms: number) {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return { days, hours, minutes, seconds };
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export default function App() {
  const [status, setStatus] = useState<CapsuleStatus | null>(null);
  const [capsule, setCapsule] = useState<CapsuleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Simple 2-page state: 'sealed' (Page 1) -> 'revealed' (Page 2)
  const [page, setPage] = useState<'sealed' | 'revealed'>('sealed');
  const [showTransition, setShowTransition] = useState(false);

  const clockOffsetRef = useRef(0);
  const [remainingMs, setRemainingMs] = useState(Math.max(0, UNLOCK_EPOCH_MS - Date.now()));
  const galleryRef = useRef<HTMLElement | null>(null);
  const [showScrollHint, setShowScrollHint] = useState(true);
  const [lockNotice, setLockNotice] = useState(false);
  const isStaticModeRef = useRef(false);
  const lockNoticeTimerRef = useRef<number | null>(null);

  const loadState = useCallback(async () => {
    try {
      const latestStatus = await fetchStatus();
      isStaticModeRef.current = false;
      clockOffsetRef.current = latestStatus.serverNowMs - Date.now();
      setStatus(latestStatus);
      setRemainingMs(Math.max(0, latestStatus.unlockEpochMs - latestStatus.serverNowMs));

      if (latestStatus.unlocked) {
        const data = await fetchCapsule(null, false);
        setCapsule(data);
      } else {
        setCapsule(null);
      }
      setError('');
    } catch {
      // Static hosting fallback (e.g., GitHub Pages where no backend API runs)
      isStaticModeRef.current = true;
      const now = Date.now();
      const remaining = Math.max(0, UNLOCK_EPOCH_MS - now);
      clockOffsetRef.current = 0;
      setStatus({
        unlocked: remaining <= 0,
        timezone: 'Asia/Kolkata',
        serverNowMs: now,
        serverNowIst: new Date(now).toISOString(),
        unlockEpochMs: UNLOCK_EPOCH_MS,
        unlockIso: UNLOCK_ISO_IST,
        unlockIst: 'January 1, 2027, 12:00 AM IST',
        totalFriends: 1,
        capsuleTitle: 'The 12:00 Time Capsule',
        adminConfigured: false,
        envAdminOverride: false,
      });
      setRemainingMs(remaining);
      setCapsule(null);
      setError('');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadState();
    return () => {
      if (lockNoticeTimerRef.current) {
        window.clearTimeout(lockNoticeTimerRef.current);
      }
    };
  }, [loadState]);

  useEffect(() => {
    if (!status || page !== 'sealed') return;
    let refreshedAtZero = false;
    const tick = () => {
      const estimatedNow = Date.now() + clockOffsetRef.current;
      const nextRemaining = Math.max(0, status.unlockEpochMs - estimatedNow);
      setRemainingMs(nextRemaining);
      if (nextRemaining <= 0 && !status.unlocked && !refreshedAtZero) {
        refreshedAtZero = true;
        if (isStaticModeRef.current) {
          setStatus((prev) => (prev ? { ...prev, unlocked: true, serverNowMs: estimatedNow } : prev));
        } else {
          void loadState();
        }
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [status, page, loadState]);

  useEffect(() => {
    if (page !== 'revealed') {
      setShowScrollHint(true);
      return;
    }
    const handleScroll = () => {
      setShowScrollHint(window.scrollY < 260);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [page]);

  const isUnlocked = Boolean(status?.unlocked && remainingMs <= 0);

  const handleReveal = () => {
    if (!isUnlocked) {
      setLockNotice(true);
      if (lockNoticeTimerRef.current) {
        window.clearTimeout(lockNoticeTimerRef.current);
      }
      lockNoticeTimerRef.current = window.setTimeout(() => {
        setLockNotice(false);
      }, 3600);
      return;
    }
    setLockNotice(false);
    setShowTransition(true);
    setPage('revealed');
    setShowScrollHint(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleBack = () => {
    setShowTransition(false);
    setPage('sealed');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleScrollToPhotos = () => {
    galleryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (loading) {
    return (
      <div className="midnight-nebula flex min-h-screen items-center justify-center px-6">
        <p className="animate-gentle-glow font-display text-2xl text-[#E8C98A]">
          The 12:00 Time Capsule
        </p>
      </div>
    );
  }

  if (error && !status) {
    return (
      <div className="midnight-nebula flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-3xl text-[#F8F5F0]">The 12:00 Time Capsule</h1>
        <p className="mt-3 max-w-md text-sm text-[#F8F5F0]/72">{error}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void loadState();
          }}
          className="mt-6 cursor-pointer rounded-lg border border-[#E8C98A]/45 px-5 py-2.5 text-sm font-medium text-[#E8C98A] hover:bg-[#E8C98A]/12"
        >
          Try Again
        </button>
      </div>
    );
  }

  const person = capsule?.friends?.[0];
  const photoUrl = toRelativeAsset(person?.photo_url || FALLBACK_PHOTO);
  const letterText = capsule?.mainWish?.trim() || DEFAULT_MAIN_WISH_FALLBACK;
  const paragraphs = letterText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const { days, hours, minutes, seconds } = splitDuration(remainingMs);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#080B1A] text-[#F8F5F0]">
      {/* Shared midnight-plum & subtle crimson-gold sky */}
      <img
        src={HERO_SKY_IMAGE}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_55%_at_70%_20%,rgba(130,30,44,0.22)_0%,transparent_60%),radial-gradient(ellipse_80%_55%_at_25%_0%,rgba(33,22,56,0.72)_0%,rgba(8,11,26,0.92)_68%,#080B1A_100%)]"
      />
      <StarfieldCanvas density={185} />
      {/* Drifting aurora nebula & diagonal shooting stars across the midnight sky */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-aurora-drift absolute -left-[10%] top-[6%] h-[42vh] w-[55vw] rounded-full bg-[radial-gradient(circle,rgba(232,201,138,0.12)_0%,transparent_70%)] blur-3xl" />
        <div
          style={{ animationDelay: '-5.5s' }}
          className="animate-aurora-drift absolute -right-[8%] bottom-[8%] h-[46vh] w-[52vw] rounded-full bg-[radial-gradient(circle,rgba(186,44,54,0.18)_0%,rgba(66,34,92,0.16)_45%,transparent_72%)] blur-3xl"
        />
        {[
          { top: '12%', left: '84%', delay: '0.6s', dur: '6.8s', w: '130px' },
          { top: '28%', left: '96%', delay: '3.4s', dur: '8.2s', w: '105px' },
          { top: '8%', left: '48%', delay: '5.9s', dur: '9.1s', w: '115px' },
          { top: '46%', left: '92%', delay: '2.1s', dur: '10.4s', w: '95px' },
        ].map((star, i) => (
          <span
            key={i}
            style={{
              top: star.top,
              left: star.left,
              width: star.w,
              animationDelay: star.delay,
              animationDuration: star.dur,
            }}
            className="animate-shooting-star absolute h-[1.5px] rounded-full bg-[linear-gradient(90deg,rgba(255,247,224,0.95)_0%,rgba(232,201,138,0.45)_40%,transparent_100%)] shadow-[0_0_8px_rgba(255,244,209,0.75)]"
          />
        ))}
      </div>
      <AmbientMagic />
      <AmbientMusic />
      <TapSparkles />

      {showTransition && (
        <UnlockTransition onComplete={() => setShowTransition(false)} />
      )}

      {/* PAGE 1: Sealed Surprise + Live Countdown */}
      {page === 'sealed' && (
        <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center justify-center overflow-hidden px-6 py-12 text-center">
          {/* Soft distant fireworks sparkling in the background on home page */}
          <div className="pointer-events-none fixed inset-0 z-0 opacity-35">
            <FireworksCanvas active intensity="ambient" />
          </div>
          {/* Drifting floating golden orbs/lanterns rising softly in the background */}
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
            {[
              { left: '8%', size: 12, delay: '0s', dur: '13s', color: 'rgba(232,201,138,0.55)' },
              { left: '16%', size: 6, delay: '5.1s', dur: '11.5s', color: 'rgba(255,244,209,0.6)' },
              { left: '22%', size: 8, delay: '3.2s', dur: '16s', color: 'rgba(243,198,184,0.48)' },
              { left: '38%', size: 14, delay: '6.5s', dur: '15s', color: 'rgba(232,201,138,0.42)' },
              { left: '50%', size: 7, delay: '10.2s', dur: '15.5s', color: 'rgba(255,244,209,0.45)' },
              { left: '64%', size: 10, delay: '1.8s', dur: '14s', color: 'rgba(255,244,209,0.5)' },
              { left: '72%', size: 6, delay: '7.4s', dur: '12.2s', color: 'rgba(232,201,138,0.62)' },
              { left: '78%', size: 16, delay: '4.5s', dur: '18s', color: 'rgba(202,94,104,0.4)' },
              { left: '86%', size: 11, delay: '2.6s', dur: '14.8s', color: 'rgba(243,198,184,0.46)' },
              { left: '90%', size: 9, delay: '8s', dur: '13.5s', color: 'rgba(232,201,138,0.52)' },
            ].map((orb, i) => (
              <span
                key={i}
                style={{
                  left: orb.left,
                  bottom: '-6vh',
                  width: `${orb.size}px`,
                  height: `${orb.size}px`,
                  animationDelay: orb.delay,
                  animationDuration: orb.dur,
                  background: `radial-gradient(circle, ${orb.color} 0%, transparent 72%)`,
                  boxShadow: `0 0 ${orb.size * 2}px ${orb.color}`,
                }}
                className="animate-lantern-rise absolute rounded-full"
              />
            ))}
          </div>

          <p
            style={{ animationDelay: '0.05s' }}
            className="animate-fade-in-up text-xs font-medium tracking-[0.26em] text-[#E8C98A]/85 uppercase"
          >
            The 12:00 Time Capsule
          </p>

          {/* Top Live Countdown to Jan 1, 2027, 12:00 AM IST */}
          <div
            style={{ animationDelay: '0.12s' }}
            className="animate-fade-in-up relative mt-4 flex flex-col items-center"
          >
            <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] text-[#E8C98A]/90 uppercase sm:text-xs">
              <Lock className="h-3.5 w-3.5 shrink-0 animate-gentle-glow" aria-hidden="true" />
              <span>Opens only after 12:00 AM · January 1, 2027 (IST)</span>
            </p>
            <div className="relative">
              <div
                aria-hidden="true"
                className="animate-gentle-glow pointer-events-none absolute -inset-3 rounded-2xl bg-[radial-gradient(ellipse_at_center,rgba(232,201,138,0.2)_0%,transparent_72%)] blur-xl"
              />
              <div
                aria-live="polite"
                className="shimmer-overlay animate-glow-border-pulse glass-midnight relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-xl px-5 py-3.5 sm:gap-7 sm:px-8 sm:py-4"
              >
                {[
                  { label: 'Days', value: pad2(days), tick: false },
                  { label: 'Hours', value: pad2(hours), tick: false },
                  { label: 'Minutes', value: pad2(minutes), tick: false },
                  { label: 'Seconds', value: pad2(seconds), tick: true },
                ].map((unit, idx) => (
                  <div key={unit.label} className="flex items-center gap-3 sm:gap-7">
                    <div className="flex min-w-[2.8rem] flex-col items-center sm:min-w-[4rem]">
                      <span
                        key={unit.tick ? `${unit.label}-${unit.value}` : unit.label}
                        className={`font-display tabular-nums text-[clamp(1.7rem,4.2vw,2.85rem)] font-medium leading-none text-[#F8F5F0] ${
                          unit.tick ? 'animate-second-tick inline-block' : ''
                        }`}
                      >
                        {unit.value}
                      </span>
                      <span className="mt-1.5 text-[10px] font-medium tracking-[0.2em] text-[#E8C98A]/80 uppercase">
                        {unit.label}
                      </span>
                    </div>
                    {idx < 3 && (
                      <span
                        aria-hidden="true"
                        className="animate-gentle-glow font-display -mt-3.5 text-2xl text-[#E8C98A]/55 sm:text-3xl"
                      >
                        :
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <h1
            style={{ animationDelay: '0.24s' }}
            className="animate-fade-in-up font-display text-balance mt-9 text-[clamp(2.2rem,5vw,3.8rem)] font-medium leading-[1.08] text-[#F8F5F0]"
          >
            <span className="animate-headline-breath inline-block">
              Before the year changes, there’s something I want you to know...
            </span>
          </h1>

          <div
            style={{ animationDelay: '0.36s' }}
            className="animate-fade-in-up mt-4 max-w-xl"
          >
            <p className="inline-flex items-center justify-center gap-3">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="animate-twinkle-corner h-5 w-5 shrink-0 text-[#FFF4D1] drop-shadow-[0_0_10px_rgba(232,201,138,0.9)]"
              >
                <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
              </svg>
              <span className="animate-gold-shimmer font-handwritten text-[2.15rem] leading-tight sm:text-[2.7rem]">
                To my sweet Amruthaaaaaaa jiiii
              </span>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                style={{ animationDelay: '1.3s' }}
                className="animate-twinkle-corner h-5 w-5 shrink-0 text-[#E8C98A] drop-shadow-[0_0_10px_rgba(232,201,138,0.9)]"
              >
                <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
              </svg>
            </p>
            <p className="mt-1.5 text-sm text-[#F8F5F0]/74 sm:text-base">
              The kind soul who was the very first person I met at college.
            </p>
          </div>

          {/* Sealed Wax Envelope with Orbiting Constellation Ring & Triple Pulse Halos */}
          <div
            style={{ animationDelay: '0.48s' }}
            className="animate-fade-in-up relative my-12 flex items-center justify-center sm:my-14"
          >
            {/* Outer slow rotating orbital star ring */}
            <svg
              viewBox="0 0 420 420"
              aria-hidden="true"
              className="animate-orbit-slow pointer-events-none absolute h-[320px] w-[320px] opacity-60 sm:h-[395px] sm:w-[395px]"
            >
              <circle
                cx="210"
                cy="210"
                r="190"
                fill="none"
                stroke="rgba(232,201,138,0.34)"
                strokeWidth="0.8"
                strokeDasharray="3 9"
              />
              <circle cx="210" cy="20" r="3.5" fill="#FFF4D1" />
              <circle cx="400" cy="210" r="2.8" fill="#E8C98A" />
              <circle cx="210" cy="400" r="3.2" fill="#F3C6B8" />
              <circle cx="20" cy="210" r="2.6" fill="#FFF4D1" />
            </svg>
            {/* Inner counter-rotating constellation ring */}
            <svg
              viewBox="0 0 360 360"
              aria-hidden="true"
              className="animate-orbit-reverse pointer-events-none absolute h-[255px] w-[255px] opacity-45 sm:h-[310px] sm:w-[310px]"
            >
              <circle
                cx="180"
                cy="180"
                r="165"
                fill="none"
                stroke="rgba(243,198,184,0.28)"
                strokeWidth="0.7"
                strokeDasharray="2 12"
              />
              <circle cx="180" cy="15" r="2.4" fill="#E8C98A" />
              <circle cx="345" cy="180" r="2.6" fill="#FFF4D1" />
              <circle cx="180" cy="345" r="2.2" fill="#F3C6B8" />
              <circle cx="15" cy="180" r="2.5" fill="#E8C98A" />
            </svg>

            {/* Triple pulsing golden halo rings */}
            <span
              aria-hidden="true"
              className="animate-ring-expand pointer-events-none absolute h-48 w-76 rounded-sm border border-[#E8C98A]/30 sm:h-56 sm:w-96"
            />
            <span
              aria-hidden="true"
              style={{ animationDelay: '0.45s' }}
              className="animate-ring-expand pointer-events-none absolute h-48 w-76 rounded-sm border border-[#E8C98A]/22 sm:h-56 sm:w-96"
            />
            <span
              aria-hidden="true"
              style={{ animationDelay: '0.9s' }}
              className="animate-ring-expand pointer-events-none absolute h-48 w-76 rounded-sm border border-[#E8C98A]/14 sm:h-56 sm:w-96"
            />

            {/* Breathing crimson-gold backlight */}
            <div
              aria-hidden="true"
              className="animate-gentle-glow pointer-events-none absolute h-64 w-84 rounded-full bg-[radial-gradient(circle,rgba(186,44,54,0.32),rgba(232,201,138,0.22)_52%,transparent_76%)] blur-3xl"
            />

            {/* Four corner twinkling sparkles */}
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="animate-twinkle-corner pointer-events-none absolute -left-7 -top-6 z-20 h-6 w-6 text-[#FFF4D1] drop-shadow-[0_0_10px_rgba(232,201,138,0.95)]"
            >
              <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
            </svg>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              style={{ animationDelay: '0.6s' }}
              className="animate-twinkle-corner pointer-events-none absolute -right-7 -top-5 z-20 h-5 w-5 text-[#F3C6B8] drop-shadow-[0_0_10px_rgba(243,198,184,0.9)]"
            >
              <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
            </svg>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              style={{ animationDelay: '1.2s' }}
              className="animate-twinkle-corner pointer-events-none absolute -bottom-5 -left-6 z-20 h-5 w-5 text-[#E8C98A] drop-shadow-[0_0_10px_rgba(232,201,138,0.9)]"
            >
              <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
            </svg>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              style={{ animationDelay: '1.8s' }}
              className="animate-twinkle-corner pointer-events-none absolute -bottom-4 -right-6 z-20 h-6 w-6 text-[#FFF4D1] drop-shadow-[0_0_10px_rgba(232,201,138,0.95)]"
            >
              <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
            </svg>

            {/* Drifting stardust rising off envelope */}
            <span
              aria-hidden="true"
              className="animate-sparkle-float-up pointer-events-none absolute left-[10%] top-[8%] z-20 h-1.5 w-1.5 rounded-full bg-[#FFF3D1] shadow-[0_0_8px_#E8C98A]"
            />
            <span
              aria-hidden="true"
              style={{ animationDelay: '0.8s' }}
              className="animate-sparkle-float-up pointer-events-none absolute left-[48%] -top-3 z-20 h-1.5 w-1.5 rounded-full bg-[#F3C6B8] shadow-[0_0_8px_#F3C6B8]"
            />
            <span
              aria-hidden="true"
              style={{ animationDelay: '1.4s' }}
              className="animate-sparkle-float-up pointer-events-none absolute right-[12%] top-[16%] z-20 h-2 w-2 rounded-full bg-[#E8C98A] shadow-[0_0_10px_#E8C98A]"
            />
            <span
              aria-hidden="true"
              style={{ animationDelay: '2.0s' }}
              className="animate-sparkle-float-up pointer-events-none absolute left-[24%] bottom-[4%] z-20 h-1.5 w-1.5 rounded-full bg-[#FFF4D1] shadow-[0_0_8px_#FFF4D1]"
            />

            <button
              type="button"
              onClick={handleReveal}
              aria-label="Tap to reveal your surprise"
              className="shimmer-overlay animate-envelope-float group relative flex h-48 w-76 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-sm border border-[#E8C98A]/55 bg-[linear-gradient(155deg,rgba(48,22,42,0.94)_0%,rgba(16,17,36,0.98)_65%)] shadow-[0_28px_72px_rgba(0,0,0,0.68),0_0_44px_rgba(232,201,138,0.16)] transition-all duration-300 hover:scale-[1.04] hover:border-[#E8C98A] hover:shadow-[0_32px_80px_rgba(0,0,0,0.72),0_0_56px_rgba(232,201,138,0.34)] sm:h-56 sm:w-96"
            >
              <svg
                viewBox="0 0 380 220"
                aria-hidden="true"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
              >
                <path
                  d="M0 0 L190 118 L380 0"
                  fill="rgba(232,201,138,0.06)"
                  stroke="rgba(232,201,138,0.4)"
                  strokeWidth="1"
                />
                <path d="M0 220 L138 108" stroke="rgba(232,201,138,0.18)" strokeWidth="0.9" />
                <path d="M380 220 L242 108" stroke="rgba(232,201,138,0.18)" strokeWidth="0.9" />
              </svg>

              <div className="animate-seal-pulse relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-[#F5E0B4]/65 bg-[radial-gradient(circle_at_35%_30%,#F2D89D_0%,#C99F52_62%,#8D692C_100%)] text-[#1D1527] transition-transform duration-300 group-hover:scale-115">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>

              <span className="font-display relative z-10 mt-4 text-2xl text-[#F8F5F0]">
                A Surprise Inside
              </span>
              <span className="font-handwritten relative z-10 mt-1 text-xl text-[#E8C98A]/95">
                {isUnlocked ? 'Tap to reveal' : 'Sealed until 12:00 AM'}
              </span>
            </button>

            {lockNotice && !isUnlocked && (
              <p
                role="status"
                aria-live="polite"
                className="animate-fade-in-up absolute -bottom-12 left-1/2 z-30 w-max max-w-[90vw] -translate-x-1/2 rounded-full border border-[#E8C98A]/50 bg-[#121026]/92 px-4 py-2 text-xs font-medium tracking-[0.06em] text-[#FFF4D1] shadow-[0_10px_30px_rgba(0,0,0,0.55)] backdrop-blur-md sm:text-sm"
              >
                Patience ✨ Opens right at 12:00 AM IST on Jan 1, 2027
              </p>
            )}
          </div>
        </main>
      )}

      {/* PAGE 2: Revealed Photo + Letter + 3 Attached Photos + Fireworks */}
      {page === 'revealed' && (
        <div className="relative z-10 min-h-screen">
          {/* Gentle ambient fireworks & rising golden orbs across the revealed page */}
          {!showTransition && (
            <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-60">
              <FireworksCanvas active intensity="gentle" />
              {[
                { left: '10%', size: 10, delay: '0.5s', dur: '14s', color: 'rgba(232,201,138,0.5)' },
                { left: '28%', size: 7, delay: '4.2s', dur: '16s', color: 'rgba(243,198,184,0.45)' },
                { left: '54%', size: 9, delay: '2.0s', dur: '13s', color: 'rgba(255,244,209,0.46)' },
                { left: '76%', size: 12, delay: '6.4s', dur: '17s', color: 'rgba(232,201,138,0.42)' },
                { left: '92%', size: 8, delay: '8.5s', dur: '15s', color: 'rgba(243,198,184,0.48)' },
              ].map((orb, i) => (
                <span
                  key={i}
                  style={{
                    left: orb.left,
                    bottom: '-6vh',
                    width: `${orb.size}px`,
                    height: `${orb.size}px`,
                    animationDelay: orb.delay,
                    animationDuration: orb.dur,
                    background: `radial-gradient(circle, ${orb.color} 0%, transparent 72%)`,
                    boxShadow: `0 0 ${orb.size * 2}px ${orb.color}`,
                  }}
                  className="animate-lantern-rise absolute rounded-full"
                />
              ))}
            </div>
          )}

          {/* Simple Sticky Bar with Prominent Left Back Arrow */}
          <header className="sticky top-0 z-30 border-b border-[#E8C98A]/14 bg-[#080B1A]/85 backdrop-blur-md">
            <div className="mx-auto flex max-w-5xl items-center justify-start px-5 py-3.5 sm:px-8">
              <button
                type="button"
                onClick={handleBack}
                aria-label="Go back"
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E8C98A]/55 bg-[#E8C98A]/14 px-4 py-2 text-sm font-medium text-[#E8C98A] transition-colors hover:bg-[#E8C98A] hover:text-[#141024]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back</span>
              </button>
            </div>
          </header>

          <main className="relative z-10 mx-auto max-w-5xl px-6 py-12 sm:px-10 sm:py-16">
            {/* Revealed Polaroid + Staggered Handwritten New Year Letter */}
            <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-12">
              <div className="relative mx-auto w-full max-w-[300px] lg:sticky lg:top-24 lg:col-span-5 lg:max-w-none">
                <AnimatedPhotoFrame
                  eyebrow="Saved Forever"
                  name="2026 → 2027"
                  photoUrl={photoUrl}
                  caption={person?.polaroid_caption || 'My favourite moment from 2026.'}
                  rotation={-2}
                  objectPositionClass="object-[55%_39%]"
                  delayMs={180}
                  direction="left"
                  floatClass="animate-float-slow"
                  immediate
                />
              </div>

              <div className="lg:col-span-7">
                <p
                  style={{ animationDelay: '0.1s' }}
                  className="animate-fade-in-up text-xs font-medium tracking-[0.24em] text-[#E8C98A]/85 uppercase"
                >
                  Just For You
                </p>
                <h1
                  style={{ animationDelay: '0.2s' }}
                  className="animate-fade-in-up font-display text-balance mt-2 text-[clamp(2.3rem,4.5vw,3.4rem)] font-medium leading-[1.08] text-[#F8F5F0]"
                >
                  A note before the new year begins
                </h1>

                <div className="relative mt-7">
                  {/* Soft breathing golden aura behind the letter */}
                  <div
                    aria-hidden="true"
                    className="animate-gentle-glow pointer-events-none absolute -inset-4 rounded-2xl bg-[radial-gradient(ellipse_at_center,rgba(232,201,138,0.22)_0%,transparent_72%)] blur-2xl"
                  />
                  {/* Corner twinkling stars around the letter */}
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="animate-twinkle-corner pointer-events-none absolute -left-3.5 -top-3.5 z-20 h-6 w-6 text-[#FFF4D1] drop-shadow-[0_0_10px_rgba(232,201,138,0.95)]"
                  >
                    <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
                  </svg>
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    style={{ animationDelay: '1.1s' }}
                    className="animate-twinkle-corner pointer-events-none absolute -bottom-3 -right-3 z-20 h-6 w-6 text-[#E8C98A] drop-shadow-[0_0_10px_rgba(232,201,138,0.95)]"
                  >
                    <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
                  </svg>

                  <article
                    style={{ animationDelay: '0.28s' }}
                    className="animate-letter-unfold letter-paper relative rounded-xl p-6 sm:p-10"
                  >
                    <div className="space-y-4 font-handwritten text-[1.42rem] leading-[1.46] text-[#2A1F1B] sm:text-[1.6rem]">
                      {paragraphs.map((para, idx) => {
                        const isSignature = para.includes('From Harshal');
                        return (
                          <div key={idx}>
                            {isSignature && (
                              <div
                                aria-hidden="true"
                                style={{ animationDelay: `${0.4 + idx * 0.14}s` }}
                                className="animate-fade-in-up mb-3 flex items-center gap-3 pt-2"
                              >
                                <span className="h-px flex-1 bg-gradient-to-r from-[#C99F52]/55 to-transparent" />
                                <svg
                                  viewBox="0 0 24 24"
                                  className="animate-twinkle-corner h-3.5 w-3.5 text-[#A57A34]"
                                >
                                  <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
                                </svg>
                              </div>
                            )}
                            <p
                              style={{ animationDelay: `${0.42 + idx * 0.14}s` }}
                              className={`animate-fade-in-up ${
                                idx === 0
                                  ? 'text-[1.8rem] font-semibold text-[#1F1714] sm:text-[2rem]'
                                  : para.includes('Happy New Year 2027!')
                                    ? 'font-display pt-2 text-2xl font-semibold italic text-[#7A5622] sm:text-3xl'
                                    : isSignature
                                      ? 'text-right'
                                      : ''
                              }`}
                            >
                              {isSignature ? (
                                <span className="animate-signature-glow text-[1.85rem] font-semibold text-[#7A5220] sm:text-[2.1rem]">
                                  {para}
                                </span>
                              ) : (
                                para
                              )}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </article>
                </div>
              </div>
            </div>

            {/* 3-Frame Photo Spread with scroll-triggered developing entrances & twinkling sparkles */}
            <section ref={galleryRef} className="mt-20 border-t border-[#E8C98A]/14 pt-16 sm:mt-24 sm:pt-20">
              <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-3 md:gap-8">
                <AnimatedPhotoFrame
                  eyebrow="01 · Grace"
                  name="Always Smiling"
                  photoUrl="./assets/aistudio/IMG20261212171752_8d41d5ad.jpg"
                  caption="A moment worth keeping."
                  rotation={-2.2}
                  objectPositionClass="object-[50%_18%]"
                  delayMs={120}
                  direction="left"
                  floatClass="animate-float-gentle"
                />
                <div className="md:-translate-y-4">
                  <AnimatedPhotoFrame
                    eyebrow="02 · Golden"
                    name="Timeless Glow"
                    photoUrl="./assets/aistudio/IMG_20261231_150550_35826b60.jpg"
                    caption="That smile that stayed with me."
                    rotation={1.2}
                    objectPositionClass="object-[50%_22%]"
                    delayMs={420}
                    direction="right"
                    floatClass="animate-float-delayed"
                  />
                </div>
                <AnimatedPhotoFrame
                  eyebrow="03 · Candid"
                  name="Ordinary Days"
                  photoUrl="./assets/aistudio/IMG20260224183245_b1907ee0.jpg"
                  caption="Some memories never fade."
                  rotation={2.4}
                  objectPositionClass="object-[76%_42%]"
                  delayMs={720}
                  direction="left"
                  floatClass="animate-float-slow"
                />
              </div>
            </section>
          </main>

          {/* Simple Closing Celebration with Fireworks */}
          <footer className="relative z-10 mt-16 overflow-hidden border-t border-[#E8C98A]/14 bg-[#070916]/75">
            <FireworksCanvas active intensity="celebration" />
            <div className="relative z-10 mx-auto flex min-h-[300px] max-w-3xl flex-col items-center justify-center px-6 py-20 text-center">
              <h2 className="animate-gentle-glow font-display text-balance text-[clamp(2rem,4.4vw,3.2rem)] font-medium leading-[1.12] text-[#F8F5F0]">
                New year. New memories. Same special person.
              </h2>
              <button
                type="button"
                onClick={handleBack}
                className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E8C98A]/45 bg-[#121026]/60 px-5 py-2.5 text-sm font-medium text-[#E8C98A] backdrop-blur-md transition-colors hover:bg-[#E8C98A] hover:text-[#141024]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Envelope</span>
              </button>
            </div>
          </footer>

          {/* Corner Scroll Down Hint (auto-hides once she scrolls down to the photos) */}
          {!showTransition && showScrollHint && (
            <div className="animate-fade-in-up fixed bottom-5 right-5 z-40 sm:bottom-7 sm:right-7">
              <button
                type="button"
                onClick={handleScrollToPhotos}
                aria-label="Scroll down to see more memories"
                className="animate-glow-border-pulse inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E8C98A]/65 bg-[#0D1024]/90 px-4 py-2.5 text-xs font-medium tracking-[0.14em] text-[#FFF4D1] uppercase backdrop-blur-md transition-transform duration-300 hover:scale-105 hover:bg-[#E8C98A] hover:text-[#141024]"
              >
                <span>Scroll down</span>
                <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
