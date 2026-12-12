// audio.js — every sound in Saltspire is synthesized with WebAudio at play
// time: card snaps, hits, blocks, coins and the deep bell. No audio files,
// no network. A mute toggle in the top bar silences the whole spire.

let audioContext = null;
let muted = false;

function ensureContext() {
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone({ frequency, endFrequency, duration, type = 'sine', gain = 0.12, delay = 0 }) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const envelope = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
  envelope.gain.setValueAtTime(gain, start);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function noiseBurst({ duration = 0.12, gain = 0.1, delay = 0, filterFrequency = 1200 }) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFrequency;
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(gain, start);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(envelope).connect(ctx.destination);
  source.start(start);
}

const sfx = {
  cardPlay() {
    noiseBurst({ duration: 0.08, gain: 0.06, filterFrequency: 3000 });
    tone({ frequency: 520, endFrequency: 760, duration: 0.09, type: 'triangle', gain: 0.05 });
  },
  hit() {
    noiseBurst({ duration: 0.14, gain: 0.16, filterFrequency: 900 });
    tone({ frequency: 160, endFrequency: 70, duration: 0.16, type: 'sawtooth', gain: 0.08 });
  },
  block() {
    tone({ frequency: 240, endFrequency: 180, duration: 0.12, type: 'square', gain: 0.05 });
    tone({ frequency: 480, duration: 0.08, type: 'triangle', gain: 0.04, delay: 0.02 });
  },
  poison() {
    tone({ frequency: 300, endFrequency: 140, duration: 0.25, type: 'sine', gain: 0.07 });
  },
  coin() {
    tone({ frequency: 1180, duration: 0.09, type: 'square', gain: 0.04 });
    tone({ frequency: 1560, duration: 0.14, type: 'square', gain: 0.04, delay: 0.07 });
  },
  heal() {
    tone({ frequency: 440, endFrequency: 660, duration: 0.22, type: 'sine', gain: 0.06 });
    tone({ frequency: 660, endFrequency: 880, duration: 0.22, type: 'sine', gain: 0.05, delay: 0.1 });
  },
  bell() {
    tone({ frequency: 196, duration: 1.4, type: 'sine', gain: 0.16 });
    tone({ frequency: 294, duration: 1.0, type: 'sine', gain: 0.08 });
    tone({ frequency: 98, duration: 1.8, type: 'sine', gain: 0.12 });
  },
  victory() {
    [523, 659, 784, 1046].forEach((f, i) =>
      tone({ frequency: f, duration: 0.3, type: 'triangle', gain: 0.08, delay: i * 0.13 }));
  },
  defeat() {
    [392, 330, 262, 196].forEach((f, i) =>
      tone({ frequency: f, duration: 0.4, type: 'triangle', gain: 0.08, delay: i * 0.18 }));
  },
  turnStart() {
    tone({ frequency: 700, endFrequency: 900, duration: 0.08, type: 'triangle', gain: 0.04 });
  },
};

function toggleMute() {
  muted = !muted;
  return muted;
}

function isMuted() {
  return muted;
}
