import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

// Warm, dreamy music-box & soft pad chord progression (Fmaj7 -> Dm7 -> Bbmaj7 -> Csus4/C)
const PROGRESSION = [
  {
    pad: [174.61, 220.0, 261.63, 329.63], // Fmaj7
    melody: [523.25, 659.25, 783.99, 659.25, 880.0, 659.25],
  },
  {
    pad: [146.83, 220.0, 261.63, 349.23], // Dm7
    melody: [587.33, 698.46, 880.0, 698.46, 659.25, 523.25],
  },
  {
    pad: [116.54, 174.61, 220.0, 293.66], // Bbmaj7
    melody: [587.33, 659.25, 783.99, 880.0, 783.99, 587.33],
  },
  {
    pad: [130.81, 196.0, 261.63, 349.23], // Csus4 -> C
    melody: [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25],
  },
];

function createSoftReverb(ctx: AudioContext): ConvolverNode {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * 3.2;
  const impulse = ctx.createBuffer(2, length, sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i += 1) {
      const decay = Math.pow(1 - i / length, 2.6);
      data[i] = (Math.random() * 2 - 1) * decay;
    }
  }
  const convolver = ctx.createConvolver();
  convolver.buffer = impulse;
  return convolver;
}

export function AmbientMusic() {
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const reverbRef = useRef<ConvolverNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const chordIdxRef = useRef(0);
  const stepIdxRef = useRef(0);
  const userMutedRef = useRef(false);
  const playingRef = useRef(false);

  const playPadChord = useCallback((freqs: number[]) => {
    const ctx = ctxRef.current;
    const dest = reverbRef.current ?? masterGainRef.current;
    if (!ctx || !dest || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    freqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.032, now + 1.4);
      gain.gain.exponentialRampToValueAtTime(0.022, now + 4.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 6.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc.start(now);
      osc.stop(now + 6.4);
    });
  }, []);

  const playBellNote = useCallback((freq: number, volume = 0.045) => {
    const ctx = ctxRef.current;
    const dest = reverbRef.current ?? masterGainRef.current;
    if (!ctx || !dest || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmGain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

    harmGain.gain.setValueAtTime(0.0001, now);
    harmGain.gain.exponentialRampToValueAtTime(volume * 0.25, now + 0.02);
    harmGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

    osc.connect(gain);
    harmonic.connect(harmGain);
    gain.connect(dest);
    harmGain.connect(dest);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 2.9);
    harmonic.stop(now + 1.2);
  }, []);

  const scheduleStep = useCallback(() => {
    if (!playingRef.current) return;
    const chord = PROGRESSION[chordIdxRef.current];
    if (stepIdxRef.current === 0) {
      playPadChord(chord.pad);
    }
    const note = chord.melody[stepIdxRef.current];
    playBellNote(note, stepIdxRef.current === 0 ? 0.052 : 0.038);

    stepIdxRef.current += 1;
    if (stepIdxRef.current >= chord.melody.length) {
      stepIdxRef.current = 0;
      chordIdxRef.current = (chordIdxRef.current + 1) % PROGRESSION.length;
    }

    timerRef.current = window.setTimeout(scheduleStep, 920);
  }, [playBellNote, playPadChord]);

  const ensureAudio = useCallback(() => {
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.72;
      master.connect(ctx.destination);

      const reverb = createSoftReverb(ctx);
      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.65;
      reverb.connect(wetGain);
      wetGain.connect(master);

      ctxRef.current = ctx;
      masterGainRef.current = master;
      reverbRef.current = reverb;
    }
    return ctxRef.current;
  }, []);

  const startMusic = useCallback(async () => {
    const ctx = ensureAudio();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    if (playingRef.current) return;
    playingRef.current = true;
    setPlaying(true);
    scheduleStep();
  }, [ensureAudio, scheduleStep]);

  const stopMusic = useCallback(() => {
    playingRef.current = false;
    setPlaying(false);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current && ctxRef.current.state === 'running') {
      void ctxRef.current.suspend().catch(() => {});
    }
  }, []);

  const handleToggle = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      if (playingRef.current) {
        userMutedRef.current = true;
        stopMusic();
      } else {
        userMutedRef.current = false;
        void startMusic();
      }
    },
    [startMusic, stopMusic]
  );

  // Gently auto-start on the first user interaction (respects browser autoplay policy)
  useEffect(() => {
    const onFirstGesture = () => {
      if (userMutedRef.current || playingRef.current) return;
      void startMusic();
    };
    window.addEventListener('pointerdown', onFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
    };
  }, [startMusic]);

  useEffect(() => {
    return () => {
      playingRef.current = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={playing ? 'Mute background music' : 'Play background music'}
      title={playing ? 'Mute music' : 'Play music'}
      className="fixed right-4 top-3.5 z-50 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E8C98A]/50 bg-[#0D1024]/82 px-3.5 py-2 text-xs font-medium tracking-[0.14em] text-[#E8C98A] uppercase shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-[#E8C98A] hover:text-[#141024] sm:right-6"
    >
      {playing ? (
        <>
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Music On</span>
          <span aria-hidden="true" className="flex items-end gap-[2px] h-3">
            <span className="w-[2px] h-2 rounded-full bg-current animate-pulse" />
            <span
              style={{ animationDelay: '0.2s' }}
              className="w-[2px] h-3 rounded-full bg-current animate-pulse"
            />
            <span
              style={{ animationDelay: '0.4s' }}
              className="w-[2px] h-1.5 rounded-full bg-current animate-pulse"
            />
          </span>
        </>
      ) : (
        <>
          <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Play Music</span>
        </>
      )}
    </button>
  );
}
