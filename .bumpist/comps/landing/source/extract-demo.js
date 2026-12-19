// 데모 쇼츠에서 소개 페이지에 쓸 프레임과 파형을 뽑는다.
import * as MB from './node_modules/mediabunny/dist/bundles/mediabunny.mjs';

const put = (name, body) => fetch('/out/' + name, { method: 'PUT', body });
async function toBlob(canvas, type, quality) {
  if (canvas.convertToBlob) return canvas.convertToBlob({ type, quality });
  return new Promise((r) => canvas.toBlob(r, type, quality));
}

const out = { ok: false, thumbs: [], frames: [] };
try {
  const blob = await (await fetch('/out/demo-60s.mp4')).blob();
  const input = new MB.Input({ source: new MB.BlobSource(blob), formats: MB.ALL_FORMATS });
  const vt = await input.getPrimaryVideoTrack(), at = await input.getPrimaryAudioTrack();
  out.duration = +(await input.computeDuration()).toFixed(3);

  const thumbTs = []; for (let i = 0; i < 30; i++) thumbTs.push(+(0.5 + i * 2).toFixed(2));
  const small = new MB.CanvasSink(vt, { width: 216, height: 384, fit: 'fill' });
  let i = 0;
  for await (const wc of small.canvasesAtTimestamps(thumbTs)) {
    const name = `demo-thumb-${String(i).padStart(2, '0')}.webp`;
    await put(name, await toBlob(wc.canvas, 'image/webp', 0.82));
    out.thumbs.push({ t: thumbTs[i], file: name }); i++;
  }
  const frameTs = [6, 11.5, 26.5, 35, 52];
  const big = new MB.CanvasSink(vt, { width: 540, height: 960, fit: 'fill' });
  i = 0;
  for await (const wc of big.canvasesAtTimestamps(frameTs)) {
    const name = `demo-frame-${String(frameTs[i]).replace('.', '_')}.webp`;
    await put(name, await toBlob(wc.canvas, 'image/webp', 0.86));
    out.frames.push({ t: frameTs[i], file: name }); i++;
  }

  const BINS = 600, peak = new Float32Array(BINS), sum = new Float64Array(BINS), cnt = new Uint32Array(BINS);
  const sink = new MB.AudioBufferSink(at);
  for await (const { buffer, timestamp } of sink.buffers()) {
    const sr = buffer.sampleRate, ch = buffer.numberOfChannels, chans = [];
    for (let c = 0; c < ch; c++) chans.push(buffer.getChannelData(c));
    for (let k = 0; k < buffer.length; k++) {
      const b = Math.min(BINS - 1, Math.floor(((timestamp + k / sr) / out.duration) * BINS));
      let m = 0; for (let c = 0; c < ch; c++) m += chans[c][k]; m /= ch;
      const a = Math.abs(m); if (a > peak[b]) peak[b] = a; sum[b] += m * m; cnt[b]++;
    }
  }
  out.wave = { bins: BINS, peak: Array.from(peak, (x) => +x.toFixed(3)), rms: Array.from(sum, (s, b) => +(cnt[b] ? Math.sqrt(s / cnt[b]) : 0).toFixed(3)) };
  input.dispose();
  out.ok = true;
} catch (e) { out.error = String(e && e.stack || e).slice(0, 800); }
window.__ex = out; window.__done = true;
