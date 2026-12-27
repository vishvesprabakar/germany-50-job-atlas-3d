import { useCallback, useEffect, useRef, useState } from 'react';

// Subtle Web Audio API generative ambient chord & tactile UI click synthesis.
// Starts muted by default to respect browser autoplay policies.
const CHAPTER_FREQS = [
  [110.0, 164.81, 220.0], // A2 open fifth + octave
  [98.0, 146.83, 196.0],  // G2 calm ground
  [110.0, 164.81, 246.94], // A2 sus2 architectural
  [123.47, 185.0, 246.94], // B2 cool digital
  [92.5, 138.59, 185.0],   // F#2 warm industrial
  [110.0, 164.81, 261.63], // A2 luminous resolve
];

export function useAudioEngine(activeChapter) {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef(null);
  const masterRef = useRef(null);
  const oscsRef = useRef([]);
  const filterRef = useRef(null);
  const lfoRef = useRef(null);

  const initContext = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.0;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 1.2;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 110;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const baseFreqs = CHAPTER_FREQS[0];
    const oscs = baseFreqs.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 1 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1) * 3.5;

      const gain = ctx.createGain();
      gain.gain.value = idx === 0 ? 0.34 : 0.16;

      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      return osc;
    });

    filter.connect(master);
    master.connect(ctx.destination);

    ctxRef.current = ctx;
    masterRef.current = master;
    oscsRef.current = oscs;
    filterRef.current = filter;
    lfoRef.current = lfo;
    return ctx;
  }, []);

  const toggle = useCallback(() => {
    const ctx = initContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    setEnabled((prev) => {
      const next = !prev;
      const now = ctx.currentTime;
      masterRef.current.gain.cancelScheduledValues(now);
      masterRef.current.gain.setTargetAtTime(next ? 0.085 : 0.0, now, 0.45);
      return next;
    });
  }, [initContext]);

  const playTick = useCallback(
    (pitch = 680, volume = 0.032) => {
      if (!enabled || !ctxRef.current) return;
      const ctx = ctxRef.current;
      if (ctx.state !== 'running') return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.72, now + 0.07);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    },
    [enabled]
  );

  useEffect(() => {
    if (!ctxRef.current || !oscsRef.current.length) return;
    const freqs = CHAPTER_FREQS[Math.min(Math.max(activeChapter, 0), CHAPTER_FREQS.length - 1)];
    const now = ctxRef.current.currentTime;
    oscsRef.current.forEach((osc, i) => {
      osc.frequency.setTargetAtTime(freqs[i], now, 1.1);
    });
  }, [activeChapter]);

  useEffect(() => {
    return () => {
      if (lfoRef.current) {
        try { lfoRef.current.stop(); } catch {}
      }
      oscsRef.current.forEach((osc) => {
        try { osc.stop(); } catch {}
      });
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return { enabled, toggle, playTick };
}
