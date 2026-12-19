// 파일 하나를 브라우저 안에서 검사한다. 결과는 window.__result에 둔다.
import * as MB from './node_modules/mediabunny/dist/bundles/mediabunny.mjs';

const STEP = 0.1;          // 프레임 샘플 간격(초)
const WIN = 0.05;          // 오디오 창(초)
const file = new URLSearchParams(location.search).get('file');
const res = { file, ua: navigator.userAgent, webcodecs: { VideoDecoder: typeof VideoDecoder !== 'undefined', AudioDecoder: typeof AudioDecoder !== 'undefined' }, ms: {}, status: {} };

function segments(samples, pred, step, minDur) {
  const out = []; let start = null, last = null;
  const close = () => { if (start !== null && last - start + step >= minDur - 1e-6) out.push([+start.toFixed(2), +(last + step).toFixed(2)]); start = null; };
  for (const s of samples) { if (s && pred(s)) { if (start === null) start = s.t; last = s.t; } else close(); }
  close();
  return out;
}

async function run() {
  const T0 = performance.now();
  const blob = await (await fetch(file)).blob();
  const input = new MB.Input({ source: new MB.BlobSource(blob), formats: MB.ALL_FORMATS });
  res.format = (await input.getFormat()).name;
  res.duration = +(await input.computeDuration()).toFixed(3);
  const vt = await input.getPrimaryVideoTrack();
  const at = await input.getPrimaryAudioTrack();
  if (vt) res.video = { codec: await vt.getCodec(), codecString: await vt.getCodecParameterString(), w: await vt.getDisplayWidth(), h: await vt.getDisplayHeight(), rotation: vt.rotation, canDecode: await vt.canDecode() };
  if (at) res.audio = { codec: await at.getCodec(), sampleRate: at.sampleRate, channels: at.numberOfChannels, canDecode: await at.canDecode() };
  res.ms.meta = Math.round(performance.now() - T0);

  // 영상: 작게 줄인 프레임을 0.1초마다 뽑는다.
  if (!vt) res.status.video = 'no-track';
  else if (!res.video.canDecode) res.status.video = 'cannot-decode';
  else {
    const t1 = performance.now();
    const long = 64, w = res.video.w >= res.video.h ? long : Math.max(1, Math.round(long * res.video.w / res.video.h));
    const h = res.video.w >= res.video.h ? Math.max(1, Math.round(long * res.video.h / res.video.w)) : long;
    const sink = new MB.CanvasSink(vt, { width: w, height: h, fit: 'fill' });
    const first = await vt.getFirstTimestamp();
    const ts = []; for (let t = first; t < res.duration; t += STEP) ts.push(+t.toFixed(3));
    const samples = []; let prev = null, nulls = 0;
    for await (const wc of sink.canvasesAtTimestamps(ts)) {
      if (!wc) { samples.push(null); nulls++; continue; }
      const data = wc.canvas.getContext('2d').getImageData(0, 0, w, h).data;
      const n = w * h, luma = new Float32Array(n); let dark = 0, diff = 0, chg = 0;
      for (let i = 0; i < n; i++) {
        const y = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255;
        luma[i] = y; if (y <= 0.10) dark++; if (prev) { const dd = Math.abs(y - prev[i]); diff += dd; if (dd > 0.02) chg++; }
      }
      samples.push({ t: wc.timestamp, dark: dark / n, diff: prev ? diff / n : null, chg: prev ? chg / n : null }); if (wc.timestamp >= 23.9 && wc.timestamp <= 29.1) (res.debugDiff ||= []).push([+wc.timestamp.toFixed(2), prev ? +(diff / n).toFixed(5) : null]);
      prev = luma;
    }
    res.video.samples = samples.length; res.video.nullSamples = nulls;
    res.black = segments(samples, s => s.dark >= 0.98, STEP, 2.0);
    res.freeze = segments(samples, s => s.diff !== null && s.diff <= 0.001, STEP, 2.0);
    res.freeze2 = segments(samples, s => s.chg !== null && s.chg <= 0.0005 && s.dark < 0.98, STEP, 2.0);
    const moving = samples.filter(s => s && s.chg !== null && s.dark < 0.98 && !(s.t > 25 && s.t < 28.05)).map(s => s.chg).sort((a, b) => a - b);
    res.movingChg = { min: moving[0], p5: moving[Math.floor(moving.length * 0.05)], median: moving[Math.floor(moving.length / 2)] };
    res.status.video = nulls === samples.length ? 'no-frames' : 'ok';
    res.ms.video = Math.round(performance.now() - t1);
  }

  // 오디오: 50ms 창마다 RMS, 0dBFS에 닿은 샘플 수.
  if (!at) res.status.audio = 'no-track';
  else if (!res.audio.canDecode) res.status.audio = 'cannot-decode';
  else {
    const t2 = performance.now();
    const sink = new MB.AudioBufferSink(at);
    const pow = [], cnt = []; let clipped = 0, peak = 0, total = 0;
    const clipWins = new Set();
    for await (const { buffer, timestamp } of sink.buffers()) {
      const sr = buffer.sampleRate, ch = buffer.numberOfChannels;
      const chans = []; for (let c = 0; c < ch; c++) chans.push(buffer.getChannelData(c));
      for (let i = 0; i < buffer.length; i++) {
        const b = Math.floor((timestamp + i / sr) / WIN);
        let p = 0;
        for (let c = 0; c < ch; c++) { const x = chans[c][i], ax = Math.abs(x); p += x * x; if (ax > peak) peak = ax; if (ax >= 0.999) { clipped++; clipWins.add(b); } }
        pow[b] = (pow[b] || 0) + p / ch; cnt[b] = (cnt[b] || 0) + 1; total++;
      }
    }
    const wins = []; for (let b = 0; b < pow.length; b++) if (cnt[b]) wins.push({ t: b * WIN, db: 10 * Math.log10(pow[b] / cnt[b] + 1e-12) });
    res.silence = segments(wins, s => s.db < -60, WIN, 2.0);
    res.clipping = { samples: clipped, peak: +peak.toFixed(4), regions: segments(wins, s => clipWins.has(Math.round(s.t / WIN)), WIN, 0) };
    res.audio.decodedSamples = total;
    res.status.audio = total ? 'ok' : 'no-samples';
    res.ms.audio = Math.round(performance.now() - t2);
  }
  res.ms.total = Math.round(performance.now() - T0);
  input.dispose();
}

run().catch(e => { res.error = String(e && e.stack || e).slice(0, 600); }).finally(() => { window.__result = res; });
