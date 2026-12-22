// sound.mjs - every sound is synthesised here, from the film's own events. No samples, no API, no licence to check.
import fs from 'node:fs';
const SR = 48000;
export function soundtrack(events, seconds, file) {
  const n = Math.ceil(seconds * SR), L = new Float32Array(n), R = new Float32Array(n); let s = 7; const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296 * 2 - 1;
  const put = (t, len, fn, gain, pan = 0) => { const a = Math.round(t * SR), m = Math.round(len * SR); for (let i = 0; i < m && a + i < n; i++) { if (a + i < 0) continue; const v = fn(i / SR, i) * gain * Math.min(1, i / 60, (m - i) / 400); L[a + i] += v * (1 - Math.max(0, pan)); R[a + i] += v * (1 + Math.min(0, pan)); } };
  const glitch = (t, p) => { [0, 1, 2, 3].forEach((k) => { const hold = 6 + Math.floor(Math.abs(rnd()) * 60), f = 300 + 2400 * Math.abs(rnd()); let h = 0; put(t + k / 15, .055, (x, i) => { if (i % hold === 0) h = rnd(); return (h * .7 + Math.sign(Math.sin(6.283 * f * x)) * .3) * Math.exp(-x * 22); }, [.34, .26, .17, .09][k] * p, rnd() * .6); }); };
  const slam = (t) => { put(t, .42, (x) => Math.sin(6.283 * (46 * x + 9 * (1 - Math.exp(-x * 30)) / 3)) * Math.exp(-x * 9), .62); put(t, .03, () => rnd(), .16); };
  const tick = (t, q) => put(t, .022, (x) => Math.sin(6.283 * q * x) * Math.exp(-x * 190), .2, rnd() * .4);
  let lastSlam = -1; events.forEach((e) => { if (e.type === 'glitch') glitch(e.t, Math.min(1.3, parseFloat(String(e.label).replace(/[^\d.]/g, '')) || 1)); if (e.type === 'slam' && e.t - lastSlam > .12) { slam(e.t); lastSlam = e.t; } if (e.type === 'tick') tick(e.t, 1500 + 700 * Math.abs(rnd())); });
  // a quiet electric room tone, so the film never drops to digital silence
  let b = 0; for (let i = 0; i < n; i++) { b += (rnd() - b) * .02; const v = (b * .05 + Math.sin(6.283 * 55 * i / SR) * .006) * Math.min(1, i / 2000, (n - i) / 4000); L[i] += v; R[i] += v; }
  let pk = 0; for (let i = 0; i < n; i++) { L[i] = Math.tanh(L[i]); R[i] = Math.tanh(R[i]); pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); } const g = .7 / (pk || 1), buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { buf.writeInt16LE(Math.round(L[i] * g * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * g * 32767), 46 + i * 4); } fs.writeFileSync(file, buf);
}
