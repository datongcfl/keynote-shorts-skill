import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outDir = join(root, "public", "keynote-shorts", "sfx");
mkdirSync(outDir, { recursive: true });

const SAMPLE_RATE = 48000;

/**
 * Write mono 16-bit PCM WAV from normalized Float32 samples (-1..1).
 */
function writeWav(filePath, samples) {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  buffer.writeUInt16LE(2, 32); // block align
  buffer.writeUInt16LE(16, 34); // bits per sample
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  writeFileSync(filePath, buffer);
}

/** Deterministic PRNG so generated SFX are 100% reproducible */
function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return (state / 0xffffffff) * 2 - 1;
  };
}

/**
 * 1. Soft airy transition whoosh (0.26s) — smooth low-passed air sweep
 */
function buildWhoosh() {
  const duration = 0.26;
  const len = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(len);
  const rng = createRng(4201);
  let lp1 = 0;
  let lp2 = 0;

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const p = t / duration;
    const env = Math.sin(Math.PI * p) ** 1.7;
    const cutoff = 320 + Math.sin(Math.PI * p) * 1450;
    const alpha = Math.min(0.45, (2 * Math.PI * cutoff) / SAMPLE_RATE);

    const noise = rng();
    lp1 += alpha * (noise - lp1);
    lp2 += alpha * (lp1 - lp2);

    // Subtle warm harmonic swell underneath
    const tone = Math.sin(2 * Math.PI * (160 + p * 120) * t) * 0.14;
    out[i] = (lp2 * 1.35 + tone) * env * 0.42;
  }
  return out;
}

/**
 * 2. Crisp editorial pop (0.13s) — clean rising marimba/droplet tap
 */
function buildPop() {
  const duration = 0.13;
  const len = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(len);
  let phase = 0;

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 34);
    const freq = 420 + 280 * Math.exp(-t * 28);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const harmonic = Math.sin(phase * 2) * 0.18 * Math.exp(-t * 48);
    out[i] = (Math.sin(phase) + harmonic) * env * 0.48;
  }
  return out;
}

/**
 * 3. Gentle Keynote focus chime (0.24s) — two-tone glassy lock-on ping
 */
function buildFocus() {
  const duration = 0.24;
  const len = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(len);

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const env1 = Math.min(1, t / 0.005) * Math.exp(-t * 18);
    const t2 = Math.max(0, t - 0.045);
    const env2 = t >= 0.045 ? Math.min(1, t2 / 0.005) * Math.exp(-t2 * 16) : 0;

    const note1 = Math.sin(2 * Math.PI * 880 * t) * env1 * 0.32;
    const note2 = Math.sin(2 * Math.PI * 1318.5 * t2) * env2 * 0.28;
    const shimmer = Math.sin(2 * Math.PI * 1760 * t2) * env2 * 0.08;
    out[i] = note1 + note2 + shimmer;
  }
  return out;
}

/**
 * 4. Subtle keynote deep hit (0.42s) — refined warm sub-thump for Quote & BigStat
 */
function buildHit() {
  const duration = 0.42;
  const len = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(len);
  let phase = 0;

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.006);
    const decay = Math.exp(-t * 9.5);
    const freq = 58 + 86 * Math.exp(-t * 22);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;

    const sub = Math.sin(phase) * 0.72;
    const body = Math.sin(2 * Math.PI * 220 * t) * Math.exp(-t * 28) * 0.22;
    out[i] = (sub + body) * attack * decay * 0.58;
  }
  return out;
}

writeWav(join(outDir, "whoosh.wav"), buildWhoosh());
writeWav(join(outDir, "pop.wav"), buildPop());
writeWav(join(outDir, "focus.wav"), buildFocus());
writeWav(join(outDir, "hit.wav"), buildHit());

console.log(`Generated Keynote Shorts SFX in ${outDir}`);
