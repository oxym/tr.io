import Meyda from 'meyda';

// Live, mutable feature bus the scene reads every frame. Values are auto-gained to ~0..1.
export const features = {
  rms: 0,
  low: 0,
  mid: 0,
  high: 0,
  centroid: 0,
  onset: 0, // decaying pulse, spikes on a detected hit
  started: false,
};

let ctx = null;
let analyzer = null;
let source = null;

let prevSpec = null;
const fluxHist = [];
let lastOnset = 0;

// running maxima for auto-gain (decay slowly so they adapt to the track)
let maxLow = 1e-3, maxMid = 1e-3, maxHigh = 1e-3, maxRms = 1e-3;
const norm = (v, max) => Math.min(1, v / max);

function onFeatures(f) {
  if (!f) return;

  const rawRms = f.rms || 0;
  maxRms = Math.max(maxRms * 0.9995, rawRms);
  features.rms = norm(rawRms, maxRms);

  features.centroid = Math.min(1, (f.spectralCentroid || 0) / 120);

  const spec = f.loudness && f.loudness.specific;
  if (spec && spec.length >= 24) {
    let lo = 0, mi = 0, hi = 0;
    for (let i = 0; i < 6; i++) lo += spec[i];
    for (let i = 6; i < 16; i++) mi += spec[i];
    for (let i = 16; i < 24; i++) hi += spec[i];
    lo /= 6; mi /= 10; hi /= 8;
    maxLow = Math.max(maxLow * 0.9995, lo);
    maxMid = Math.max(maxMid * 0.9995, mi);
    maxHigh = Math.max(maxHigh * 0.9995, hi);
    features.low = norm(lo, maxLow);
    features.mid = norm(mi, maxMid);
    features.high = norm(hi, maxHigh);
  }

  // spectral flux (half-wave rectified) -> adaptive peak pick -> onset pulse
  const amp = f.amplitudeSpectrum;
  if (amp) {
    let flux = 0;
    if (prevSpec) {
      for (let i = 0; i < amp.length; i++) {
        const d = amp[i] - prevSpec[i];
        if (d > 0) flux += d;
      }
    }
    prevSpec = Float32Array.from(amp);
    fluxHist.push(flux);
    if (fluxHist.length > 43) fluxHist.shift();
    const mean = fluxHist.reduce((a, b) => a + b, 0) / fluxHist.length;
    const now = ctx.currentTime;
    if (flux > mean * 1.4 && flux > 0.01 && now - lastOnset > 0.11) {
      features.onset = 1;
      lastOnset = now;
    }
  }
}

export async function startAudio(url) {
  if (features.started) return;
  features.started = true;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') await ctx.resume();

  const res = await fetch(url);
  const buf = await ctx.decodeAudioData(await res.arrayBuffer());

  source = ctx.createBufferSource();
  source.buffer = buf;
  source.loop = true;
  source.connect(ctx.destination);

  analyzer = Meyda.createMeydaAnalyzer({
    audioContext: ctx,
    source,
    bufferSize: 512,
    featureExtractors: ['rms', 'spectralCentroid', 'loudness', 'amplitudeSpectrum'],
    callback: onFeatures,
  });

  source.start();
  analyzer.start();
}

// call each frame to decay the onset pulse
export function tickAudio(dt) {
  features.onset = Math.max(0, features.onset - dt * 5.0);
}
