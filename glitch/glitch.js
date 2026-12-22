/* Motion Max Glitch: scenes and glitch effects, authored on the motionmaxxing runtime (engine/runtime/motion.js).
   Everything visible is a pure function of time: no Math.random, no Date, no CSS animation. The page is built from
   window.VIDEO (video.json) by glitch.mjs. Units: frames for time, u = 1/1080 of the short side for size. */
(() => {
gsap.config({ force3D: false });                                     // one flat paint: no half-painted layers in a capture
const V = window.VIDEO, FPS = 30, [W, H] = V.size, u = Math.min(W, H) / 1080, tall = H > W;
const $el = (parent, cls, css = '', html = '') => { const e = document.createElement('div'); e.className = cls; e.style.cssText = css; e.innerHTML = html; parent.appendChild(e); return e; };
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const main = document.getElementById('main'); main.style.width = W + 'px'; main.style.height = H + 'px';

/* seeded noise: the same video.json always gives the same film */
let seed = (V.seed || 20260) >>> 0; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const pick = (a) => a[Math.floor(rnd() * a.length)];

/* colours */
const T = { accent: '#FF6A3D', ink: '#F3F1EC', ground: '#06070A', ...V.theme }, root = document.documentElement.style;
const mix = (hex, to, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, '0')).join('');
root.setProperty('--accent', T.accent); root.setProperty('--accent-hi', mix(T.accent, 255, .34)); root.setProperty('--accent-lo', mix(T.accent, 0, .14)); root.setProperty('--ink', T.ink); root.setProperty('--ground', T.ground);
const COL = { blue: '#3E8BFF', white: '#F4F5F7', grey: '#9097A3', red: '#FF4A4A', amber: '#FFA21F', green: '#38E08A', mag: '#FF3FD2', yel: '#FFE347' }, SPLIT = ['#37D6FF', '#FF3A55', '#E6EAF2'];

/* reading time: 3 frames per word plus a base, unless the scene says how many seconds it wants */
const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const LEN = { title: (s) => 48 + 9 * words(s.text), scan: () => 126, versus: (s) => 84 + 7 * words(s.before + ' ' + s.after), number: () => 78, words: (s) => phrases(s).reduce((a, p) => a + 16 + 9 * words(p), 0), clip: () => 150, end: () => 72 };
const phrases = (s) => (Array.isArray(s.text) ? s.text : String(s.text).split('|')).map((x) => x.trim()).filter(Boolean);
let at = 0; const plan = V.scenes.map((s, i) => { if (!LEN[s.type]) throw new Error(`scene ${i + 1}: unknown type "${s.type}"`); const n = Math.max(24, 2 * Math.round((s.seconds ? s.seconds * FPS : LEN[s.type](s)) / 2)); const o = { ...s, a: at, b: at + n, n, i }; at += n; return o; });
const END = at, M = Motion.film({ fps: FPS, duration: END / FPS, width: W, height: H, clock: 'smooth' });

/* ---------------------------------------------------------------- glitch vocabulary */
let layer;                                                            // glitch layer of the scene being built
function tear(el, f, len, rows, cap = 1e9) {                         // coloured slices of the element, displaced sideways
  if (f >= cap) return; const n = rows || 2 + Math.floor(rnd() * 2);
  for (let i = 0; i < n; i++) { const g = el.cloneNode(true), y = rnd() * 78, h = 9 + rnd() * 20; g.classList.add('ghost'); g.removeAttribute('id'); g.style.color = SPLIT[i % 3]; g.style.opacity = .9;
    g.style.clipPath = `inset(${y.toFixed(1)}% -20% ${Math.max(0, 100 - y - h).toFixed(1)}% -20%)`; g.style.translate = `${Math.round((rnd() < .5 ? -1 : 1) * (24 + rnd() * 90) * u)}px 0`; layer.appendChild(g); M.show(g, f, Math.min(cap, f + len)); }
}
function blocks(f, n, len = 2) {                                     // codec macroblocks
  const c = 16 * u; for (let i = 0; i < n; i++) { const k = rnd(), e = $el(layer, 'blk', `left:${Math.floor(rnd() * W / c) * c}px;top:${Math.floor(rnd() * H / c) * c}px;width:${c * (2 + Math.floor(rnd() * 9))}px;height:${c / 2 * (1 + Math.floor(rnd() * 6))}px;background:${k < .5 ? 'rgba(205,212,226,.2)' : k < .74 ? 'rgba(205,212,226,.4)' : k < .9 ? 'rgba(0,0,0,.62)' : k < .96 ? '#37D6FF66' : '#FF3A5566'}`); M.show(e, f, f + len); }
}
function burst(els, f, power = 1, cap = 1e9) {                       // a full hit: 8 stepped frames, held two by two
  els = [].concat(els); M.mark(f, 'glitch', 'power ' + power); [0, 2, 4, 6].forEach((d, i) => { if (f + d >= cap) return; if (i < 3) els.forEach((e) => tear(e, f + d, 2, 2 + (i === 0), cap)); blocks(f + d, Math.round([14, 10, 6, 3][i] * power * (tall ? 1.3 : 1)), Math.min(2, cap - f - d)); });
}
const twitch = (el, f, cap) => { if (f + 2 < cap) { M.mark(f, 'tick', 'twitch'); tear(el, f, 2, 2, cap); blocks(f, 2); } };

/* ---------------------------------------------------------------- type: fit a line to the frame */
const ctx = document.createElement('canvas').getContext('2d');
function fit(text, max, cap, dull) { ctx.font = dull ? '400 100px "Times New Roman"' : '720 100px Inter'; ctx.letterSpacing = dull ? '0px' : '-5px'; return Math.min(cap, 100 * max / ctx.measureText(text).width); }
function wrapLines(text) {                                           // "|" breaks a line by hand; long text breaks itself
  const manual = String(text).split('|').map((s) => s.trim()).filter(Boolean); if (String(text).includes('|')) return manual;
  const w = String(text).trim().split(/\s+/), max = tall ? 8 : 16, out = ['']; w.forEach((x) => { const c = out[out.length - 1]; if (c && (c + ' ' + x).length > max) out.push(x); else out[out.length - 1] = (c ? c + ' ' : '') + x; }); return out;
}
const isHot = (line, s) => s.accent && String(line).toLowerCase().includes(String(s.accent).toLowerCase());
function stack(parent, lines, o = {}) {                              // centred lines, each as large as the frame allows
  const max = W * (o.w || .88), cap = (o.cap || (tall ? 400 : 330)) * u, sizes = lines.map((l) => fit(l, max, cap, o.dull)), lh = .94, tot = sizes.reduce((a, b) => a + b * lh, 0); let k = Math.min(1, H * (o.h || .62) / tot), y = H * (o.y || .48) - tot * k / 2;
  return lines.map((l, i) => { const fs = sizes[i] * k, e = $el(parent, 'line' + (o.dull ? ' dull' : ''), `top:${y}px;font-size:${fs}px;line-height:${fs * lh}px`, `<span class="${o.dull ? '' : isHot(l, o) ? 'hot' : 'steel'}">${esc(l)}</span>`); y += fs * lh; e._fs = fs; return e; });
}
const slam = (e, f, i = 0) => { M.mark(f, 'slam'); M.enter(e, { at: f, frames: 13, ease: i % 2 ? 'softLand' : 'snapSettle', from: i % 2 ? { x: 240 * u, blur: 12 } : { scale: 2.1, blur: 14 }, smear: { axis: 'x', px: 40 * u, frames: 3 } }); };

/* ---------------------------------------------------------------- shared ground */
const bars_ = [];                                                     // side bars: position looked up from the frame number
const moveBars = (f) => { for (const { e, k } of bars_) { let x = 0; for (const [at_, v] of k) { if (at_ > f) break; x = v; } e.style.transform = `translateX(${x}px)`; } };
function ground(sc, s, flat) {
  if (flat) { $el(sc, 'fill flat'); return; } $el(sc, 'fill rich'); const S = Math.max(W, H);
  const A = $el(sc, 'light', `left:${-.3 * W}px;top:${-.3 * H}px;width:${S}px;height:${S * .8}px;background:radial-gradient(closest-side,rgba(176,200,240,.46),rgba(140,166,214,.17) 48%,transparent)`), B = $el(sc, 'light', `left:${.35 * W}px;top:${.45 * H}px;width:${S * .85}px;height:${S * .7}px;background:radial-gradient(closest-side,${T.accent}88,${T.accent}2c 50%,transparent)`);
  M.kf(A, 'x', [[s.a, 0], [s.b, 70 * u]], { ease: 'cruise' }); M.kf(B, 'x', [[s.a, 0], [s.b, -60 * u]], { ease: 'cruise' }); $el(sc, 'fill mottle');
  // a damaged signal behind the type: columns of codec blocks that jump every 4 frames, denser at the edges
  const c = 24 * u, bars = 26; for (let i = 0; i < bars; i++) { const y = Math.floor((i + rnd()) / bars * H / c) * c, side = rnd() < .5, w = c * (2 + Math.floor(rnd() * rnd() * 22)), hot = rnd() < .16, e = $el(sc, 'blk', `${side ? 'left' : 'right'}:0;top:${y}px;width:${w}px;height:${c * (rnd() < .3 ? 2 : .5)}px;background:${hot ? T.accent : 'rgb(178,196,228)'};opacity:${hot ? .3 : (.05 + rnd() * .13).toFixed(2)}`), k = [[s.a, 0]]; for (let f = s.a + 4; f < s.b; f += 4 + 4 * Math.floor(rnd() * 5)) k.push([f, (side ? -1 : 1) * c * Math.floor(rnd() * 9)]); bars_.push({ e, k }); }
}

/* ---------------------------------------------------------------- measuring overlays */
const f1 = (n) => (+n).toFixed(1), ln = (x1, y1, x2, y2, c, w = 2, d = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${f1(w * 1.3 * u)}"${d ? ` stroke-dasharray="${d}"` : ''}/>`;
const tip = (x, y, a, c, s = 13 * u) => { const dx = Math.cos(a), dy = Math.sin(a), bx = x - dx * s * 1.7, by = y - dy * s * 1.7; return `<polygon points="${f1(x)},${f1(y)} ${f1(bx - dy * s * .62)},${f1(by + dx * s * .62)} ${f1(bx + dy * s * .62)},${f1(by - dx * s * .62)}" fill="${c}"/>`; };
function svg(p, inner) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'svg'); s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.innerHTML = inner; p.appendChild(s); return s; }
const draw = (p, inner, f, n, off, dir) => { const s = svg(p, inner); M.kf(s, 'clipPath', [[f, 100], [f + n, 0]], { step: 2, fmt: (v) => dir === 'y' ? `inset(0 0 ${v}% 0)` : `inset(0 ${v}% 0 0)` }); M.show(s, f, off); };
const label = (p, t, x, y, f, off, c = COL.white, o = {}) => { M.mark(f, 'tick', 'reading'); [].concat(t).forEach((txt, i, all) => { const e = $el(p, 'lab', `left:${f1(x)}px;top:${f1(y)}px;font-size:${f1((o.size || 40) * u)}px;color:${c};transform:translate(${o.a === 'r' ? '-100%' : o.a === 'l' ? '0' : '-50%'},-50%);${o.box ? `box-shadow:inset 0 0 0 ${3 * u}px ${c}` : ''}`); e.textContent = txt; M.show(e, f + 2 * i, i === all.length - 1 ? off : f + 2 * i + 2); }); };

/* ---------------------------------------------------------------- scenes */
const clips = [];
const SCENES = {
  /* one idea, as big as the frame */
  title(sc, st, s) { ground(sc, s); const L = stack(st, wrapLines(s.text), s); L.forEach((e, i) => slam(e, s.a + 5 * i, i)); burst(L, s.a, 1.2); const c = s.b - 8; for (let f = s.a + 30; f < c - 6; f += 22 + 2 * Math.floor(rnd() * 6)) twitch(pick(L), f, c); burst(L, s.b - 6, 1.3, s.b); },

  /* the word gets measured: real metrics of the letters on screen, then a verdict */
  scan(sc, st, s) { ground(sc, s); const word = String(s.word || s.text), fs = fit(word, W * (tall ? .86 : .56), (tall ? 330 : 300) * u), base = H * .5 + fs * .2, e = $el(st, 'line', `top:${base - fs * .86}px;font-size:${fs}px;line-height:${fs}px`, `<span class="steel">${esc(word)}</span>`);
    ctx.font = `720 ${fs}px Inter`; ctx.letterSpacing = -.05 * fs + 'px'; const wd = ctx.measureText(word).width - .05 * fs, x0 = (W - wd) / 2, x1 = x0 + wd, m = (t) => ctx.measureText(t); ctx.letterSpacing = '0px'; const asc = base - m('b').actualBoundingBoxAscent, xh = base - m('x').actualBoundingBoxAscent, desc = base + m('p').actualBoundingBoxDescent, off = s.b - 6, pad = tall ? W * .035 : W * .06, xa = Math.max(W * .02, x0 - pad), xb = Math.min(W * .98, x1 + pad), a = s.a;
    slam(e, a, 0); burst(e, a, 1); [asc, xh, base, desc].forEach((y, i) => draw(st, ln(xa, y, xb, y, COL.blue), a + 12 + 2 * i, 6, off));
    const zones = [['', asc, xh], ['', xh, base], ['', base, desc]], z0 = xh - asc || 1; zones.forEach(([, y1, y2], i) => { const x = xb - 18 * u; draw(st, ln(x, y1 + 12 * u, x, y2 - 12 * u, COL.blue) + tip(x, y1, -Math.PI / 2, COL.blue, 10 * u) + tip(x, y2, Math.PI / 2, COL.blue, 10 * u), a + 22 + 3 * i, 4, off, 'y'); });
    draw(st, ln(W / 2, asc - 170 * u, W / 2, desc + 60 * u, COL.grey, 2, `${10 * u} ${8 * u}`), a + 18, 6, off, 'y'); label(st, ['17 px', '4 px', '0 px'], W / 2, asc - 200 * u, a + 22, off, '#C9CED8');
    label(st, ['?', '1.0 : ' + ((base - xh) / z0).toFixed(1)], x0 + wd * .22, asc - 74 * u, a + 32, off, COL.blue);
    const vx = x0 + fs * .06, ang = Math.atan2(base - asc, wd) * 180 / Math.PI, r = wd * .3; draw(st, ln(vx, base, x1, base, COL.white, 2.4) + ln(vx, base, x1, asc, COL.white, 2.4) + `<path d="M${f1(vx + r)} ${f1(base)} A${f1(r)} ${f1(r)} 0 0 0 ${f1(vx + r * Math.cos(ang * Math.PI / 180))} ${f1(base - r * Math.sin(ang * Math.PI / 180))}" fill="none" stroke="${COL.white}" stroke-width="${2.6 * u}"/>`, a + 40, 8, off); label(st, ['0.0°', ang.toFixed(1) + '°'], x0 + wd * .78, asc - 74 * u, a + 46, off);
    const labs = (s.labels || []).slice(0, 4), cs = [COL.green, COL.amber, COL.mag, COL.yel]; labs.forEach((t, i) => { const x = labs.length > 1 ? W * (tall ? .24 : .3) + (W * (tall ? .52 : .4)) * (i % 2) : W / 2, y = desc + (100 + 130 * Math.floor(i / 2)) * u, tx = Math.max(x0 + 20 * u, Math.min(x1 - 20 * u, x)), f = a + 54 + 6 * i; if (i < 2) { const g = svg(st, ln(tx, desc + 60 * u, tx, desc + 26 * u, cs[i], 3) + tip(tx, desc + 8 * u, -Math.PI / 2, cs[i])); M.show(g, f, off); } label(st, t, x, y, f + 2, off, cs[i], { size: 42 }); });
    if (s.verdict) { const f = Math.min(a + 84, off - 24); label(st, ['...', s.verdict], W / 2, desc + (labs.length > 2 ? 400 : labs.length ? 280 : 170) * u, f, off, COL.green, { size: 76, box: true }); M.mark(f + 2, 'slam'); blocks(f + 2, 5); }
    burst(e, s.b - 6, 1.3, s.b); },

  /* dull version, then the cut */
  versus(sc, st, s) { const c = s.a + 2 * Math.round(s.n * .2), f0 = $el(sc, 'fill'); ground(f0, s, true); const f1_ = $el(sc, 'fill'); ground(f1_, s); sc.appendChild(st); M.show(f0, s.a, c); M.show(f1_, c, s.b);
    const A = stack(st, wrapLines(s.before), { dull: true, cap: tall ? 170 : 150, w: .8 }), B = stack(st, wrapLines(s.after), s); A.forEach((e) => { M.show(e, s.a, c); M.kf(e, 'x', [[s.a, -8 * u], [c, 8 * u]], { ease: 'cruise' }); }); A.forEach((e) => { tear(e, c - 6, 2, 2, c); tear(e, c - 4, 2, 3, c); tear(e, c - 2, 2, 4, c); }); blocks(c - 6, 8); blocks(c - 4, 14); blocks(c - 2, 18); B.forEach((e, i) => slam(e, c + 4 * i, i)); burst(B, c, 1.5); flash.push(c); for (let f = c + 28; f < s.b - 14; f += 26) twitch(pick(B), f, s.b - 8); burst(B, s.b - 6, 1.3, s.b); },

  /* a number that jumps, never eases, and lands */
  number(sc, st, s) { ground(sc, s); const goal = +s.value, fmt = (v) => (s.prefix || '') + Math.round(v).toLocaleString(V.locale || 'en-US') + (s.suffix || ''), t = fmt(goal), fs = fit(t, W * .88, (tall ? 460 : 430) * u), top = H * (s.label ? .44 : .5) - fs / 2, e = $el(st, 'line', `top:${top}px;font-size:${fs}px;line-height:${fs}px;font-variant-numeric:tabular-nums`, `<span class="hot">${esc(t)}</span>`), last = 26; e.style.visibility = 'hidden';
    const steps = [.08, .31, .22, .57, .49, .78, .71, .9, .86, .96, .985]; steps.forEach((k, i) => { const g = e.cloneNode(true); g.style.visibility = ''; g.firstChild.textContent = fmt(goal * k); st.appendChild(g); M.show(g, s.a + 2 * i + 2, s.a + 2 * i + 4); if (!(i % 2)) M.mark(s.a + 2 * i + 2, 'tick', 'count'); }); e.style.visibility = ''; slam(e, s.a + last - 2, 0); burst(e, s.a, .8); burst(e, s.a + last - 2, 1.2);
    if (s.label) { const l = stack(st, [String(s.label)], { cap: 92, w: .78, y: (top + fs) / H + 80 * u / H }); M.enter(l[0], { at: s.a + last + 8, frames: 12, from: { y: 50 * u, blur: 8, opacity: 0 }, smear: { axis: 'y', px: 20 * u, frames: 2 } }); } twitch(e, s.a + last + 24, s.b - 8); burst(e, s.b - 6, 1.2, s.b); },

  /* short phrases, one after the other, cut on motion */
  words(sc, st, s) { ground(sc, s); const P = phrases(s), sum = P.reduce((a, p) => a + 16 + 9 * words(p), 0); let f = s.a; P.forEach((p, i) => { const n = i === P.length - 1 ? s.b - f : 2 * Math.round(s.n * (16 + 9 * words(p)) / sum / 2), L = stack(st, wrapLines(p), s); L.forEach((e, k) => { slam(e, f + 4 * k, i + k); M.hide(e, f + n); }); burst(L, f, .8, f + n); if (n > 40) twitch(pick(L), f + 28, f + n); f += n; }); },

  /* your own footage: torn, split and captioned. Frames are extracted by glitch.mjs */
  clip(sc, st, s) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; st.appendChild(cv); $el(st, 'bright'); const hits = new Map(), H_ = (f, p) => { [0, 2, 4, 6].forEach((d, i) => { for (const g of [f + d, f + d + 1]) if (g >= s.a && g < s.b) hits.set(g, { k: f + d, p: p * [1, .8, .5, .25][i] }); }); };
    H_(s.a, 1); M.mark(s.a, 'glitch', 'clip'); blocks(s.a, 10); (s.captions || []).forEach((c, i, all) => { const a = s.a + 2 * Math.round((c.at ?? i * s.n / all.length / FPS) * FPS / 2), b = i < all.length - 1 && all[i + 1].at !== undefined ? s.a + 2 * Math.round(all[i + 1].at * FPS / 2) : i === all.length - 1 ? s.b : s.a + Math.round((i + 1) * s.n / all.length); if (a >= s.b) return; const big = c.big, txt = esc(c.text), size = (big ? 128 : 82) * u, e = $el(st, 'cap', `bottom:${H * (tall ? .24 : .1)}px;font-size:${size}px`, isHot(c.text, c) ? txt.replace(new RegExp(esc(c.accent).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), (x) => `<span style="color:${T.accent}">${x}</span>`) : txt); M.enter(e, { at: a, frames: 9, from: { y: 36 * u, scale: big ? 1.4 : 1.06, blur: 8 }, smear: { axis: 'y', px: 18 * u, frames: 2 } }); M.hide(e, Math.min(b, s.b)); tear(e, a + 2, 2, 2, Math.min(b, s.b)); if (big) { H_(a, .9); M.mark(a, 'glitch', 'caption'); blocks(a, 8); } else M.mark(a, 'tick', 'caption'); });
    (s.glitches || []).forEach((t) => { const f = s.a + 2 * Math.round(t * FPS / 2); H_(f, 1); M.mark(f, 'glitch', 'cue'); blocks(f, 10); }); H_(s.b - 6, 1.1); M.mark(s.b - 6, 'glitch', 'out'); blocks(s.b - 4, 14); clips.push({ s, cv, g: cv.getContext('2d'), hits }); },

  /* name, and one line. Short on purpose */
  end(sc, st, s) { ground(sc, s); const L = stack(st, [String(s.name)], { cap: 230, y: s.line ? .45 : .5, w: .84, accent: s.name }); slam(L[0], s.a, 0); burst(L, s.a, 1.4); if (s.line) { const l = stack(st, [String(s.line)], { cap: 74, w: .8, y: .45 + (L[0]._fs * .5 + 90 * u) / H }); M.enter(l[0], { at: s.a + 14, frames: 12, from: { y: 44 * u, blur: 8, opacity: 0 }, smear: { axis: 'y', px: 20 * u, frames: 2 } }); } twitch(L[0], s.a + 38, s.b); M.kf(st, 'scale', [[s.a, 1.03], [s.b, 1, 'softLand']]); },
};
const flash = [];

/* ---------------------------------------------------------------- the clip canvas: RGB split and displaced bands */
const cache = new Map(); const load = (src) => { if (!cache.has(src)) { const im = new Image(); im.src = src; cache.set(src, im.decode().then(() => im)); if (cache.size > 12) cache.delete(cache.keys().next().value); } return cache.get(src); };
const off = document.createElement('canvas'); off.width = W; off.height = H; const og = off.getContext('2d');
const hash = (n) => { let x = Math.imul(n ^ 0x9E3779B9, 0x85EBCA6B); x ^= x >>> 13; x = Math.imul(x, 0xC2B2AE35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
async function paint(f) { for (const c of clips) { if (f < c.s.a || f >= c.s.b) continue; const im = await load(`${c.s.frames}/${String(Math.min(c.s.count, f - c.s.a + 1)).padStart(5, '0')}.jpg`), g = c.g, h = c.hits.get(f); g.globalCompositeOperation = 'source-over'; g.drawImage(im, 0, 0, W, H); if (!h) continue; const k = h.k, d = (8 + 22 * hash(k)) * h.p * u;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); [['#FF0000', -d], ['#00FF00', 0], ['#0000FF', d]].forEach(([col, dx]) => { og.globalCompositeOperation = 'source-over'; og.drawImage(im, dx, 0, W, H); og.globalCompositeOperation = 'multiply'; og.fillStyle = col; og.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.drawImage(off, 0, 0); });
  g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 7; i++) { const y = hash(k * 31 + i) * H, bh = (14 + 120 * hash(k * 17 + i)) * u, dx = (hash(k * 7 + i) - .5) * 460 * h.p * u; g.drawImage(im, 0, y * im.height / H, im.width, bh * im.height / H, dx, y, W, bh); } } }

/* ---------------------------------------------------------------- build */
window.__ready = (async () => {
  await Promise.all([document.fonts.load('720 100px Inter'), document.fonts.load('600 40px Inter')]); await Motion.loaded();
  plan.forEach((s) => { const sc = $el(main, 'scene'), st = document.createElement('div'); st.className = 'stage'; layer = document.createElement('div'); layer.className = 'stage'; const lay = layer; sc.appendChild(st); SCENES[s.type](sc, st, s); sc.appendChild(st); sc.appendChild(lay); if (s.type !== 'end') M.kf(st, 'scale', [[s.a, 1], [s.b, 1.035]], { ease: 'cruise' }); M.show(sc, s.a, s.i === plan.length - 1 ? undefined : s.b); if (s.i) M.mark(s.a, 'cut', s.type); });
  const fl = $el(main, 'fill flash'); const cuts = [...plan.slice(1).map((s) => s.a), ...flash]; const flashAt = (f) => { fl.style.opacity = cuts.some((c) => f >= c && f < c + 2) ? .13 : 0; };
  $el(main, 'fill scan'); const bh = H * .22, band = $el(main, 'sband', `top:${-bh}px;height:${bh}px`), keys = [[0, 0]]; for (let f = 0; f < END; f += 110) keys.push([f, 0], [Math.min(END, f + 110), (H + bh) * Math.min(1, (END - f) / 110)]); M.kf(band, 'y', keys.slice(1), { step: 3 }); $el(main, 'fill vig');
  const seek = window.__seek; seek(M.duration / 2); seek(0);           // prime frame 0: GSAP skips the first render when the time is already 0
  const frame = (t) => Math.min(END - 1, Math.floor(t * FPS + 1e-4)); moveBars(0); flashAt(0);
  window.__seek = clips.length ? async (t) => { seek(t); moveBars(frame(t)); flashAt(frame(t)); await paint(frame(t)); } : (t) => { seek(t); moveBars(frame(t)); flashAt(frame(t)); };
  window.__plan = plan.map(({ type, a, b }) => ({ type, from: a / FPS, to: b / FPS }));
  if (/selftest/.test(location.search)) window.__result = Motion.selfTest(M, { samples: 24 });
})();
})();
