// 검사 항목 설명에 쓸 1초 간격 프레임(검은 화면, 멈춘 화면 앞뒤)을 뽑는다.
import * as MB from './node_modules/mediabunny/dist/bundles/mediabunny.mjs';
const out = { ok: false, files: [] };
try {
  const blob = await (await fetch('/out/demo-60s.mp4')).blob();
  const input = new MB.Input({ source: new MB.BlobSource(blob), formats: MB.ALL_FORMATS });
  const vt = await input.getPrimaryVideoTrack();
  const ts = [8.5, 9.5, 10.5, 11.5, 12.5, 13.5, 23.5, 24.5, 25.5, 26.5, 27.5, 28.5];
  const sink = new MB.CanvasSink(vt, { width: 216, height: 384, fit: 'fill' });
  let i = 0;
  for await (const wc of sink.canvasesAtTimestamps(ts)) {
    const name = `demo-detail-${String(ts[i]).replace('.', '_')}.webp`;
    const b = wc.canvas.convertToBlob ? await wc.canvas.convertToBlob({ type: 'image/webp', quality: 0.82 }) : await new Promise((r) => wc.canvas.toBlob(r, 'image/webp', 0.82));
    await fetch('/out/' + name, { method: 'PUT', body: b });
    out.files.push(name); i++;
  }
  input.dispose(); out.ok = true;
} catch (e) { out.error = String(e && e.stack || e).slice(0, 600); }
window.__det = out; window.__done = true;
