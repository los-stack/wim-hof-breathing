import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Generates the soft, meditation-style phase cues used by useSessionCues.
 * All tones are warm singing-bowl/chime voices with slow attacks, low-passed
 * harmonics and gentle breath-like air layers — no sharp electronic beeps.
 *
 * Run: node scripts/generate-sound-cues.mjs
 */

const SAMPLE_RATE = 22050;
const OUTPUT_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  'assets',
  'sounds',
);

function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createBuffer(seconds) {
  return new Float32Array(Math.ceil(seconds * SAMPLE_RATE));
}

// Warm bowl partials: slightly detuned pair for slow beating, quiet upper
// partials that decay faster than the fundamental.
const BOWL_PARTIALS = [
  { ratio: 1, gain: 1, decayScale: 1 },
  { ratio: 1.004, gain: 0.32, decayScale: 0.95 },
  { ratio: 2, gain: 0.16, decayScale: 0.55 },
  { ratio: 2.76, gain: 0.045, decayScale: 0.32 },
  { ratio: 4.02, gain: 0.018, decayScale: 0.22 },
];

function addBowl(
  buffer,
  { start = 0, freq, duration, amp = 1, attack = 0.035, decay = 0.5 },
) {
  const startIndex = Math.round(start * SAMPLE_RATE);
  const maxLength = Math.min(
    buffer.length - startIndex,
    Math.round(duration * SAMPLE_RATE),
  );
  const attackSamples = Math.max(1, Math.round(attack * SAMPLE_RATE));
  const fadeSamples = Math.max(1, Math.round(Math.min(0.18, duration * 0.35) * SAMPLE_RATE));

  for (let i = 0; i < maxLength; i++) {
    const t = i / SAMPLE_RATE;
    const attackEnv =
      i < attackSamples
        ? 0.5 - 0.5 * Math.cos((Math.PI * i) / attackSamples)
        : 1;
    const remaining = maxLength - i;
    const fadeEnv =
      remaining < fadeSamples
        ? 0.5 - 0.5 * Math.cos((Math.PI * remaining) / fadeSamples)
        : 1;

    let sample = 0;
    for (const partial of BOWL_PARTIALS) {
      const partialFreq = freq * partial.ratio;
      if (partialFreq >= SAMPLE_RATE / 2) continue;
      const decayEnv = Math.exp(-t / (decay * partial.decayScale));
      sample +=
        partial.gain *
        decayEnv *
        Math.sin(2 * Math.PI * partialFreq * t);
    }

    buffer[startIndex + i] += sample * amp * attackEnv * fadeEnv;
  }
}

function addAirSwell(
  buffer,
  { start = 0, duration, amp = 0.07, peakPosition = 0.5, seed = 1 },
) {
  const startIndex = Math.round(start * SAMPLE_RATE);
  const maxLength = Math.min(
    buffer.length - startIndex,
    Math.round(duration * SAMPLE_RATE),
  );
  const random = mulberry32(seed);

  const lowPassAlpha = 1 - Math.exp((-2 * Math.PI * 1100) / SAMPLE_RATE);
  const highPassAlpha =
    Math.exp((-2 * Math.PI * 140) / SAMPLE_RATE);
  let low1 = 0;
  let low2 = 0;
  let previousInput = 0;
  let high = 0;

  for (let i = 0; i < maxLength; i++) {
    const white = random() * 2 - 1;
    low1 += lowPassAlpha * (white - low1);
    low2 += lowPassAlpha * (low1 - low2);
    high = highPassAlpha * (high + low2 - previousInput);
    previousInput = low2;

    const u = i / Math.max(1, maxLength - 1);
    const env =
      u < peakPosition
        ? 0.5 - 0.5 * Math.cos((Math.PI * u) / peakPosition)
        : 0.5 +
          0.5 * Math.cos((Math.PI * (u - peakPosition)) / (1 - peakPosition));

    buffer[startIndex + i] += high * env * amp;
  }
}

function applyLowPass(buffer, cutoffHz) {
  const alpha = 1 - Math.exp((-2 * Math.PI * cutoffHz) / SAMPLE_RATE);
  let value = 0;
  for (let i = 0; i < buffer.length; i++) {
    value += alpha * (buffer[i] - value);
    buffer[i] = value;
  }
}

function normalize(buffer, targetPeak) {
  let peak = 0;
  for (const sample of buffer) {
    peak = Math.max(peak, Math.abs(sample));
  }
  if (peak === 0) return buffer;
  const scale = targetPeak / peak;
  for (let i = 0; i < buffer.length; i++) {
    buffer[i] *= scale;
  }
  return buffer;
}

function writeWav(filename, buffer) {
  const dataSize = buffer.length * 2;
  const wav = Buffer.alloc(44 + dataSize);

  wav.write('RIFF', 0, 'ascii');
  wav.writeUInt32LE(36 + dataSize, 4);
  wav.write('WAVE', 8, 'ascii');
  wav.write('fmt ', 12, 'ascii');
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); // PCM
  wav.writeUInt16LE(1, 22); // mono
  wav.writeUInt32LE(SAMPLE_RATE, 24);
  wav.writeUInt32LE(SAMPLE_RATE * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36, 'ascii');
  wav.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < buffer.length; i++) {
    const clamped = Math.max(-1, Math.min(1, buffer[i]));
    wav.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  writeFileSync(join(OUTPUT_DIR, filename), wav);
}

function describe(filename, buffer) {
  let peak = 0;
  let sumSquares = 0;
  for (const sample of buffer) {
    peak = Math.max(peak, Math.abs(sample));
    sumSquares += sample * sample;
  }
  const rms = Math.sqrt(sumSquares / buffer.length);
  console.log(
    `${filename}: ${(buffer.length / SAMPLE_RATE).toFixed(2)} s, peak ${peak.toFixed(3)}, rms ${rms.toFixed(3)}`,
  );
}

const cues = {
  // Soft rising breath + warm A4 bowl.
  'cue-inhale.wav': () => {
    const buffer = createBuffer(0.8);
    addBowl(buffer, { freq: 440, duration: 0.8, amp: 0.9, attack: 0.04, decay: 0.34 });
    addAirSwell(buffer, {
      duration: 0.78,
      amp: 0.075,
      peakPosition: 0.72,
      seed: 11,
    });
    applyLowPass(buffer, 3200);
    return normalize(buffer, 0.15);
  },
  // Soft falling breath + lower E4 bowl (descending fifth from inhale).
  'cue-exhale.wav': () => {
    const buffer = createBuffer(0.95);
    addBowl(buffer, { freq: 329.63, duration: 0.95, amp: 0.85, attack: 0.05, decay: 0.42 });
    addAirSwell(buffer, {
      duration: 0.92,
      amp: 0.085,
      peakPosition: 0.2,
      seed: 23,
    });
    applyLowPass(buffer, 3000);
    return normalize(buffer, 0.14);
  },
  // Deep grounding bowl for the open-ended exhale retention.
  'cue-hold.wav': () => {
    const buffer = createBuffer(3);
    addBowl(buffer, { freq: 220, duration: 3, amp: 0.85, attack: 0.05, decay: 0.9 });
    addBowl(buffer, {
      start: 0.05,
      freq: 329.63,
      duration: 2.6,
      amp: 0.16,
      attack: 0.06,
      decay: 0.65,
    });
    applyLowPass(buffer, 3000);
    return normalize(buffer, 0.19);
  },
  // Gentle rising fifth to guide the recovery inhale.
  'cue-recovery.wav': () => {
    const buffer = createBuffer(2.2);
    addBowl(buffer, {
      freq: 329.63,
      duration: 1.7,
      amp: 0.55,
      attack: 0.045,
      decay: 0.48,
    });
    addBowl(buffer, {
      start: 0.18,
      freq: 440,
      duration: 2.02,
      amp: 0.6,
      attack: 0.05,
      decay: 0.58,
    });
    applyLowPass(buffer, 3200);
    return normalize(buffer, 0.17);
  },
  // Warm resolving A-major bowl chord to close the session.
  'cue-complete.wav': () => {
    const buffer = createBuffer(3.6);
    addBowl(buffer, { freq: 220, duration: 3.6, amp: 0.55, attack: 0.055, decay: 1 });
    addBowl(buffer, {
      start: 0.05,
      freq: 329.63,
      duration: 3.35,
      amp: 0.48,
      attack: 0.05,
      decay: 0.88,
    });
    addBowl(buffer, {
      start: 0.12,
      freq: 440,
      duration: 3.1,
      amp: 0.5,
      attack: 0.055,
      decay: 0.8,
    });
    addBowl(buffer, {
      start: 0.2,
      freq: 554.37,
      duration: 2.8,
      amp: 0.26,
      attack: 0.06,
      decay: 0.7,
    });
    applyLowPass(buffer, 3400);
    return normalize(buffer, 0.2);
  },
};

mkdirSync(OUTPUT_DIR, { recursive: true });
for (const [filename, create] of Object.entries(cues)) {
  const buffer = create();
  writeWav(filename, buffer);
  describe(filename, buffer);
}
