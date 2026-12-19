// demo-results.json의 파형 최댓값 600칸을 소개 페이지 시안이 읽는 assets/wave.js로 옮긴다.
const fs = require('fs'), path = require('path');
const r = JSON.parse(fs.readFileSync(path.join(__dirname, 'demo-results.json'), 'utf8'));
const w = r.extract.wave;
fs.writeFileSync(path.join(__dirname, '..', 'assets', 'wave.js'), `window.DEMO_WAVE = ${JSON.stringify({ seconds: 60, peak: w.peak })};\n`);
console.log('bins', w.peak.length);
