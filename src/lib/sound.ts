// Comical Web Audio SFX — fully synthetic, no assets. Safe on server (no-ops).
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function note(ac: AudioContext, freq: number, t: number, dur: number, type: OscillatorType, vol: number) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
  return osc;
}

/** Classic cartoon BOING — pitch sweeps up then wobbles down. */
export function playBoing() {
  const ac = getCtx();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(130, t);
  osc.frequency.exponentialRampToValueAtTime(560, t + 0.07);
  osc.frequency.exponentialRampToValueAtTime(300, t + 0.16);
  osc.frequency.exponentialRampToValueAtTime(420, t + 0.24);
  osc.frequency.exponentialRampToValueAtTime(240, t + 0.34);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.45);
}

/** Little "pop!" blip. */
export function playPop() {
  const ac = getCtx();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(320, t);
  osc.frequency.exponentialRampToValueAtTime(950, t + 0.06);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.14, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.15);
}

/** Ta-daa! bright rising arpeggio for success / approval. */
export function playTada() {
  const ac = getCtx();
  if (!ac) return;
  const t = ac.currentTime;
  const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  freqs.forEach((f, i) => {
    note(ac, f, t + i * 0.085, i === freqs.length - 1 ? 0.5 : 0.18, "triangle", 0.12);
    note(ac, f * 2, t + i * 0.085, 0.15, "sine", 0.05);
  });
}

/** Wah-wah-wah… sad trombone for rejection. */
export function playWahWah() {
  const ac = getCtx();
  if (!ac) return;
  const t = ac.currentTime;
  const freqs = [392, 370, 349.23]; // G4 F#4 F4
  freqs.forEach((f, i) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1200;
    osc.type = "sawtooth";
    const start = t + i * 0.22;
    osc.frequency.setValueAtTime(f, start);
    osc.frequency.linearRampToValueAtTime(f * 0.97, start + 0.2);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.09, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.21);
    osc.connect(filter).connect(gain).connect(ac.destination);
    osc.start(start);
    osc.stop(start + 0.25);
  });
  // last "waaaah" slides down
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1000;
  osc.type = "sawtooth";
  const last = t + 0.66;
  osc.frequency.setValueAtTime(311.13, last); // D#4
  osc.frequency.linearRampToValueAtTime(260, last + 0.5);
  gain.gain.setValueAtTime(0.0001, last);
  gain.gain.linearRampToValueAtTime(0.09, last + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, last + 0.55);
  osc.connect(filter).connect(gain).connect(ac.destination);
  osc.start(last);
  osc.stop(last + 0.6);
}

/** Whoosh — for something flying away. */
export function playWhoosh() {
  const ac = getCtx();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 1.2;
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(180, t);
  osc.frequency.exponentialRampToValueAtTime(1400, t + 0.28);
  filter.frequency.setValueAtTime(300, t);
  filter.frequency.exponentialRampToValueAtTime(3200, t + 0.28);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.07, t + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  osc.connect(filter).connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.4);
}
