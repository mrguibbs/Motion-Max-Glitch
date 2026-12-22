#!/usr/bin/env node
// glitch.mjs - make a glitch video from a folder.
//
//   node glitch.mjs check                    what this computer has and what is missing
//   node glitch.mjs new my-video             create the folder with a starter video.json
//   node glitch.mjs look  videos/my-video    a picture of every scene (fast, look before you render)
//   node glitch.mjs draft videos/my-video    half-size video, for timing
//   node glitch.mjs make  videos/my-video    the final video, with sound
//
// The folder holds video.json plus your own clips and music. Scenes and options: docs/SCENES.md
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { soundtrack } from './glitch/sound.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url)), SIZES = { '9:16': [1080, 1920], '16:9': [1920, 1080], '1:1': [1080, 1080], '4:5': [1080, 1350] };
const die = (m) => { console.error('\n  ' + m + '\n'); process.exit(1); };
if (!process.env.CHROME_PATH && process.platform === 'win32') { const c = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean).map((d) => path.join(d, 'Google/Chrome/Application/chrome.exe')).find((p) => fs.existsSync(p)); if (c) process.env.CHROME_PATH = c; }
const run = (cmd, args, quiet) => { const r = spawnSync(cmd, args, { encoding: 'utf8', stdio: quiet ? 'pipe' : ['ignore', 'inherit', 'inherit'], maxBuffer: 1 << 28 }); if (r.error?.code === 'ENOENT') die(`${cmd} is not installed. Run: node glitch.mjs check`); if (r.status !== 0) die(`${cmd} failed.\n${(r.stderr || '').slice(-1500)}`); return r; };
const ff = (...a) => run('ffmpeg', ['-v', 'error', '-y', ...a], true);
const [cmd, target] = process.argv.slice(2);

if (cmd === 'check') check(); else if (cmd === 'new') create(); else if (['look', 'draft', 'make'].includes(cmd)) await build(); else { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 11).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(cmd ? 1 : 0); }

function check() {
  const v = (c, a) => { const r = spawnSync(c, a, { encoding: 'utf8' }); return r.status === 0 ? (r.stdout || r.stderr).split('\n')[0].trim() : null; }, major = +process.versions.node.split('.')[0];
  const chrome = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && fs.existsSync(p));
  const rows = [['Node.js 22 or newer', major >= 22 && process.version, 'https://nodejs.org'], ['FFmpeg', v('ffmpeg', ['-version'])?.split(' ')[2], 'https://ffmpeg.org/download.html'], ['Google Chrome', chrome && 'found', 'https://www.google.com/chrome  (or set CHROME_PATH)']];
  console.log(''); rows.forEach(([n, ok, how]) => console.log(`  ${ok ? 'ok     ' : 'MISSING'}  ${n.padEnd(22)} ${ok || how}`)); const all = rows.every((r) => r[1]); console.log(all ? '\n  Ready. Next: node glitch.mjs new my-video\n' : '\n  Install what is missing, then run this again.\n'); process.exit(all ? 0 : 1);
}

function create() {
  if (!target || !/^[\w-]+$/.test(target)) die('Give the video a simple name: node glitch.mjs new my-video'); const d = process.cwd() === ROOT ? path.join(ROOT, 'videos', target) : path.resolve(target), rel = path.relative(process.cwd(), d); if (fs.existsSync(d)) die(`${rel} already exists.`);
  fs.mkdirSync(d, { recursive: true }); fs.copyFileSync(path.join(ROOT, 'examples/starter/video.json'), path.join(d, 'video.json')); console.log(`\n  Created ${rel}/video.json\n  Edit it (or ask Claude to), then use: look ${rel}\n`);
}

async function build() {
  if (!target) die(`Which folder? For example: node glitch.mjs ${cmd} videos/my-video`); const dir = path.resolve(target), file = path.join(dir, 'video.json'); if (!fs.existsSync(file)) die(`No video.json in ${target}`);
  let v; try { v = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { die(`video.json has a typo: ${e.message}`); } if (!Array.isArray(v.scenes) || !v.scenes.length) die('video.json needs at least one scene.');
  v.size = SIZES[v.format || '9:16'] || /^\d{3,4}x\d{3,4}$/.test(v.format) && v.format.split('x').map((n) => 2 * Math.round(n / 2)); if (!v.size) die(`Unknown format "${v.format}". Use ${Object.keys(SIZES).join(', ')}, or a size such as 1600x500.`); for (const c of Object.values(v.theme || {})) if (!/^#[0-9a-f]{6}$/i.test(c)) die(`Theme colours look like "#FF6A3D". Found "${c}".`);
  const NEED = { title: 'text', versus: 'before', number: 'value', words: 'text', clip: 'file', end: 'name' }; v.scenes.forEach((s, i) => { if (NEED[s.type] && s[NEED[s.type]] === undefined) die(`Scene ${i + 1} (${s.type}) needs "${NEED[s.type]}".`); if (s.type === 'scan' && !s.word) die(`Scene ${i + 1} (scan) needs "word".`); if (s.type === 'versus' && !s.after) die(`Scene ${i + 1} (versus) needs "after".`); });
  const B = path.join(dir, 'build'), [W, H] = v.size; fs.mkdirSync(B, { recursive: true });
  // your clips become frames, so every render is identical
  v.scenes.forEach((s, i) => { if (s.type !== 'clip') return; const src = path.resolve(dir, s.file); if (!fs.existsSync(src)) die(`Scene ${i + 1}: I can't find ${s.file} in ${target}`); s.start ??= 0;
    const len = parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], true).stdout); s.seconds ??= Math.min(20, len - s.start); if (s.start + s.seconds > len + .05) die(`Scene ${i + 1}: ${s.file} is ${len.toFixed(1)} s long, but the scene asks for ${s.start}-${s.start + s.seconds} s.`);
    const key = [fs.statSync(src).mtimeMs, src, s.start, s.seconds, s.focus, W].join('|'), out = path.join(B, `clip${i + 1}`), mark = path.join(out, 'key.txt'); if (!fs.existsSync(mark) || fs.readFileSync(mark, 'utf8') !== key) { console.log(`  reading ${s.file}`); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out); const fx = Math.min(1, Math.max(0, s.focus ?? .5)); ff('-ss', String(s.start), '-t', String(s.seconds), '-i', src, '-vf', `fps=30,scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H}:(iw-ow)*${fx}:(ih-oh)/2`, '-q:v', '3', path.join(out, '%05d.jpg')); fs.writeFileSync(mark, key); }
    s.frames = pathToFileURL(out).href; s.count = fs.readdirSync(out).filter((f) => f.endsWith('.jpg')).length; });
  const u = (p) => pathToFileURL(path.join(ROOT, p)).href, html = path.join(B, 'index.html');
  fs.writeFileSync(html, `<!doctype html><html lang="${v.lang || 'en'}"><meta charset="utf-8"><title>${path.basename(dir)}</title><link rel="stylesheet" href="${u('engine/runtime/fonts.css')}"><link rel="stylesheet" href="${u('glitch/glitch.css')}"><body><div id="main"></div>\n<script>window.VIDEO = ${JSON.stringify(v).replace(/</g, '\\u003c')};</script>\n<script src="${u('engine/runtime/vendor/gsap.min.js')}"></script><script src="${u('engine/runtime/motion.js')}"></script><script src="${u('glitch/glitch.js')}"></script></body></html>\n`);
  const render = (...a) => run(process.execPath, [path.join(ROOT, 'engine/scripts/render.mjs'), html, ...a], true), fail = (r) => { const bad = (r.stderr + r.stdout).split('\n').filter((l) => /exception|console\.error|image failed/.test(l)); if (bad.length) die('The page reported a problem:\n  ' + bad.slice(0, 4).join('\n  ')); };
  // scene times, from the page itself
  const probe = path.join(B, 'probe'); fail(render('--still', '0', probe)); const ev = JSON.parse(fs.readFileSync(path.join(probe, 'events.json'), 'utf8')), cuts = [0, ...ev.filter((e) => e.type === 'cut').map((e) => e.t)];
  if (cmd === 'look') { const L = path.join(dir, 'look'); fs.rmSync(L, { recursive: true, force: true }); const next = (i) => cuts[i + 1], at = cuts.map((c, i) => (next(i) !== undefined ? c + (next(i) - c) * .74 : c + 1.2).toFixed(2)); fail(render('--still', at.join(','), L)); const st = fs.readdirSync(L).filter((f) => /^still_/.test(f)).sort((a, b) => parseFloat(a.slice(6)) - parseFloat(b.slice(6))), inp = st.flatMap((f) => ['-i', path.join(L, f)]), h = H > W ? 640 : 360; ff(...inp, '-filter_complex', st.map((_, i) => `[${i}]scale=-2:${h}[s${i}]`).join(';') + ';' + st.map((_, i) => `[s${i}]`).join('') + (st.length > 1 ? `hstack=inputs=${st.length}` : 'null'), '-frames:v', '1', path.join(L, 'sheet.jpg')); console.log(`\n  Look at ${path.relative(process.cwd(), path.join(L, 'sheet.jpg'))}\n`); return; }
  const draft = cmd === 'draft', out = path.join(dir, draft ? 'draft.mp4' : 'final.mp4'), silent = path.join(B, 'silent.mp4'); console.log('  rendering (a few minutes for a 15 second video)'); fail(render(silent, ...(draft ? ['--scale', '0.5', '--crf', '24'] : ['--crf', '17'])));
  const events = JSON.parse(fs.readFileSync(silent + '.events.json', 'utf8')), secs = parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', silent], true).stdout), fxw = path.join(B, 'effects.wav'); soundtrack(events, secs, fxw);
  const inputs = ['-i', silent, '-i', fxw], voices = []; let chain = '', n = 2; v.scenes.forEach((s, i) => { if (s.type !== 'clip' || s.mute) return; const src = path.resolve(dir, s.file); if (!run('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', src], true).stdout.trim()) return; inputs.push('-ss', String(s.start), '-t', String(s.seconds), '-i', src); chain += `[${n}:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-2,aresample=48000,adelay=${Math.round(cuts[i] * 1000)}:all=1[v${n}];`; voices.push(`[v${n}]`); n++; });
  const mixIn = [`[fx]`]; chain += `[1:a]volume=${voices.length ? .4 : v.effects ?? 1}[fx];`; let bed = ''; if (v.music) { const m = path.resolve(dir, v.music); if (!fs.existsSync(m)) die(`I can't find ${v.music} in ${target}`); inputs.push('-stream_loop', '-1', '-i', m); chain += `[${n}:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=${voices.length ? -29 : -18}:TP=-3,aresample=48000,atrim=0:${secs}[mu];`; mixIn.push('[mu]'); bed = 1; } mixIn.push(...voices);
  const master = voices.length || bed ? ',loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000' : ''; chain += `${mixIn.join('')}amix=inputs=${mixIn.length}:duration=longest:normalize=0,atrim=0:${secs},apad=whole_dur=${secs}${master},alimiter=limit=0.84:level=0[a]`;
  ff(...inputs, '-filter_complex', chain, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(secs), '-movflags', '+faststart', out); console.log(`\n  Done: ${path.relative(process.cwd(), out)}  (${secs.toFixed(1)} s)\n`);
}
