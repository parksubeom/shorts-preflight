// 소개 페이지용 합성 데모 쇼츠. 글자 없는 모션 그래픽과 음악형 오디오에 결함 4개를 알려진 시각에 넣는다.
import * as MB from './node_modules/mediabunny/dist/bundles/mediabunny.mjs';

const W = 720, H = 1280, FPS = 30, DUR = 60, SR = 48000;
const DEF = { black: [10, 13], freeze: [25, 28], silence: [40, 43], clip: [50, 51] };
const SCENES = [
  { from: 0, bg: '#14213D', a: '#F28482', b: '#F6BD60', ring: '#FDF0D5' },
  { from: 13, bg: '#0F4C5C', a: '#E36414', b: '#FB8B24', ring: '#F2E9E4' },
  { from: 31, bg: '#3D1E6D', a: '#FF6F91', b: '#FFC75F', ring: '#F7F3FF' },
  { from: 46, bg: '#1B4332', a: '#95D5B2', b: '#F4A261', ring: '#F1FAEE' },
];
const inRange = (t, r) => t >= r[0] && t < r[1];

function synth() {
  const N = SR * DUR, L = new Float32Array(N), R = new Float32Array(N);
  const beat = 0.5;
  const roots = [55, 43.65, 65.41, 49];
  const chords = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]];
  let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };
  let kickPhase = 0, lastBeat = -1, prevN = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, bi = Math.floor(t / beat), bt = t - bi * beat, bar = Math.floor(t / 2) % 4;
    if (bi !== lastBeat) { kickPhase = 0; lastBeat = bi; }
    const kf = 45 + 75 * Math.exp(-bt * 30); kickPhase += 2 * Math.PI * kf / SR;
    const kick = Math.sin(kickPhase) * Math.exp(-bt * 9) * 0.9;
    const n = rnd();
    const snare = bi % 2 === 1 ? n * Math.exp(-bt * 22) * 0.35 : 0;
    const ht = t % 0.25, hp = n - prevN; prevN = n;
    const hat = hp * Math.exp(-ht * 60) * 0.08;
    const bass = Math.sin(2 * Math.PI * roots[bar] * t) * 0.28 * (0.55 + 0.45 * Math.exp(-bt * 4));
    let pad = 0; for (const f of chords[bar]) pad += Math.sin(2 * Math.PI * f * t) * 0.05;
    const pan = Math.sin(2 * Math.PI * 0.1 * t) * 0.3;
    const m = kick + snare + bass + pad * 0.9;
    L[i] = m + hat * (1 - pan) + pad * 0.1 * (1 + pan);
    R[i] = m + hat * (1 + pan) + pad * 0.1 * (1 - pan);
  }
  let pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  const g = 0.72 / pk;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    let l = L[i] * g, r = R[i] * g;
    if (inRange(t, DEF.silence)) { l = 0; r = 0; }
    if (inRange(t, DEF.clip)) { l = Math.max(-1, Math.min(1, l * 2.6)); r = Math.max(-1, Math.min(1, r * 2.6)); }
    L[i] = l; R[i] = r;
  }
  const per = SR / FPS, energy = new Float32Array(FPS * DUR); let emax = 0;
  for (let f = 0; f < energy.length; f++) {
    let p = 0; for (let i = f * per; i < (f + 1) * per; i++) p += (L[i] * L[i] + R[i] * R[i]) / 2;
    energy[f] = Math.sqrt(p / per); emax = Math.max(emax, energy[f]);
  }
  for (let f = 0; f < energy.length; f++) energy[f] = Math.min(1, energy[f] / emax);
  return { L, R, energy };
}

function grainTiles() {
  const tiles = [];
  let seed = 3; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let k = 0; k < 8; k++) {
    const c = new OffscreenCanvas(256, 256), x = c.getContext('2d'), img = x.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) { const v = Math.floor(rnd() * 255); img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
    x.putImageData(img, 0, 0); tiles.push(c);
  }
  return tiles;
}

function blob(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(0.55, color + 'B0'); g.addColorStop(1, color + '00');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function makeDraw(ctx, energy, tiles) {
  const sceneAt = (t) => { let s = SCENES[0]; for (const x of SCENES) if (t >= x.from) s = x; return s; };
  return (t) => {
    if (inRange(t, DEF.black)) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
    const tt = inRange(t, DEF.freeze) ? DEF.freeze[0] : t;
    const s = sceneAt(tt), fi = Math.min(energy.length - 1, Math.round(tt * FPS)), e = energy[fi];
    ctx.globalAlpha = 1; ctx.fillStyle = s.bg; ctx.fillRect(0, 0, W, H);
    blob(ctx, W * (0.3 + 0.16 * Math.sin(tt * 0.6)), H * (0.3 + 0.08 * Math.cos(tt * 0.45)), W * 0.62, s.a);
    blob(ctx, W * (0.74 + 0.12 * Math.cos(tt * 0.5)), H * (0.6 + 0.1 * Math.sin(tt * 0.38)), W * 0.66, s.b);
    ctx.save(); ctx.translate(W / 2, H * 0.45); ctx.rotate(tt * 0.4);
    ctx.strokeStyle = s.ring; ctx.globalAlpha = 0.9; ctx.lineWidth = 12; ctx.setLineDash([70, 30]);
    ctx.beginPath(); ctx.arc(0, 0, W * 0.27 * (1 + 0.06 * e), 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 0.95; ctx.fillStyle = s.ring;
    ctx.beginPath(); ctx.arc(0, 0, W * (0.05 + 0.025 * e), 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const bars = 28, bw = (W * 0.8) / bars, base = H * 0.86;
    ctx.globalAlpha = 0.92; ctx.fillStyle = s.ring;
    for (let i = 0; i < bars; i++) {
      const shape = 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + tt * 3.1) * Math.cos(i * 0.6 - tt * 1.3));
      const h = 8 + H * 0.12 * e * shape;
      ctx.beginPath(); ctx.roundRect(W * 0.1 + i * bw + bw * 0.2, base - h, bw * 0.6, h, 4); ctx.fill();
    }
    ctx.globalAlpha = 0.35; ctx.fillStyle = s.ring; ctx.fillRect(0, 0, W, 6);
    ctx.globalAlpha = 1; ctx.fillRect(0, 0, W * (tt / DUR), 6);
    ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = 'overlay';
    const tile = tiles[fi % tiles.length], ox = (fi * 37) % 256, oy = (fi * 91) % 256;
    for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(tile, x, y);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  };
}

const result = { ok: false };
try {
  const T0 = performance.now();
  const { L, R, energy } = synth();
  const canvas = new OffscreenCanvas(W, H), ctx = canvas.getContext('2d');
  const draw = makeDraw(ctx, energy, grainTiles());
  const output = new MB.Output({ format: new MB.Mp4OutputFormat(), target: new MB.BufferTarget() });
  const vs = new MB.CanvasSource(canvas, { codec: 'avc', bitrate: MB.QUALITY_HIGH, keyFrameInterval: 2 });
  output.addVideoTrack(vs, { frameRate: FPS });
  const as = new MB.AudioBufferSource({ codec: 'aac', bitrate: MB.QUALITY_HIGH });
  output.addAudioTrack(as);
  await output.start();
  for (let sec = 0; sec < DUR; sec++) {
    for (let f = 0; f < FPS; f++) { const t = sec + f / FPS; draw(t); await vs.add(t, 1 / FPS); }
    const buf = new AudioBuffer({ length: SR, numberOfChannels: 2, sampleRate: SR });
    buf.copyToChannel(L.subarray(sec * SR, (sec + 1) * SR), 0);
    buf.copyToChannel(R.subarray(sec * SR, (sec + 1) * SR), 1);
    await as.add(buf);
  }
  await output.finalize();
  const bytes = output.target.buffer;
  await fetch('/out/demo-60s.mp4', { method: 'PUT', body: bytes });
  Object.assign(result, { ok: true, ms: Math.round(performance.now() - T0), bytes: bytes.byteLength, defects: DEF });
} catch (e) { result.error = String(e && e.stack || e).slice(0, 800); }
window.__gen = result; window.__done = true;
