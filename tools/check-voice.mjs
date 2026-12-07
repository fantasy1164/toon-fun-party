// 語音盤點（12/07）：node tools/check-voice.mjs
// 1. 程式裡每個 speak(角色, 台詞)（含 say/host 這類包裝）解析出角色與台詞代號，檢查：
//    角色有沒有這句、叫名字的台詞有沒有傳 who、語音檔在不在
// 2. 資料表裡的台詞（say(s.line) 之類）：這個檔會說話的角色至少有一個有語音
// 3. 語音檔做好之後台詞又改過（檔案是舊的）
// 4. 沒有用到的舊語音檔
// 解析不出來的呼叫（角色或台詞是變數）會列在 --verbose；玩的時候遇到的缺檔另外記在家長頁「測試」分頁
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { LINES } = await import('file://' + ROOT + '/js/data/lines.js');
const { CHARACTERS, GUESTS } = await import('file://' + ROOT + '/js/config.js');
const ALLC = new Set([...Object.keys(CHARACTERS), ...Object.keys(GUESTS)]);
const files = new Set(JSON.parse(fs.readFileSync(ROOT + '/assets/voice/manifest.json')).files.map((f) => f.replace(/\.(mp3|wav)$/, '')));
const KEYS = Object.keys(LINES);
const text = (id, c) => { const l = LINES[id]; return typeof l === 'string' ? l : l?.[c]; };
const hasName = (id, c) => (text(id, c) || '').includes('{name}');

function splitArgs(s) {
  const out = []; let d = 0, cur = '', q = null;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { cur += ch; if (ch === q && s[i - 1] !== '\\') q = null; continue; }
    if (ch === "'" || ch === '"' || ch === '`') { q = ch; cur += ch; continue; }
    if ('([{'.includes(ch)) d++;
    if (')]}'.includes(ch)) d--;
    if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
// 從 "(" 後面讀到對應的 ")"
function readCall(src, i) {
  let d = 1, q = null, j = i;
  for (; j < src.length; j++) {
    const ch = src[j];
    if (q) { if (ch === q && src[j - 1] !== '\\') q = null; continue; }
    if (ch === "'" || ch === '"' || ch === '`') { q = ch; continue; }
    if (ch === '(') d++;
    if (ch === ')') { d--; if (!d) break; }
  }
  return src.slice(i, j);
}
function resolve(expr, env, kind) {
  expr = expr.trim();
  if (!expr) return null;
  let m;
  if ((m = expr.match(/^'([^']*)'$|^"([^"]*)"$/))) return [m[1] ?? m[2]];
  if (expr.startsWith('`') && expr.endsWith('`')) {
    const body = expr.slice(1, -1);
    if (!body.includes('${')) return [body];
    const rx = new RegExp('^' + body.split(/\$\{[^}]*\}/).map((p) => p.replace(/[.*+?^$()|[\]\\]/g, '\\$&')).join('[\\w]*') + '$');
    const hits = kind === 'char' ? [...ALLC].filter((k) => rx.test(k)) : KEYS.filter((k) => rx.test(k));
    const fixed = body.replace(/\$\{[^}]*\}/g, '').length;
    if (kind !== 'char' && (body.startsWith('${') || fixed < 3 || hits.length > 60)) return ['?TEMPLATE ' + expr];
    return hits.length ? hits.map((h) => (hits.length > 1 ? '~' + h : h)) : ['?TEMPLATE(無符合) ' + expr];
  }
  if ((m = expr.match(/^pick\(\[(.*)\]\)$/))) return splitArgs(m[1]).flatMap((a) => resolve(a, env, kind) || []);
  // a ? b : c  （只處理最外層）
  const t = topTernary(expr);
  if (t) return [...(resolve(t[1], env, kind) || []), ...(resolve(t[2], env, kind) || [])];
  if (/^[A-Za-z_$][\w$]*$/.test(expr) && env[expr] !== undefined) return env[expr];
  return null;
}
function topTernary(s) {
  let d = 0, q = null, qi = -1, ci = -1;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { if (ch === q) q = null; continue; }
    if (ch === "'" || ch === '"' || ch === '`') { q = ch; continue; }
    if ('([{'.includes(ch)) d++;
    if (')]}'.includes(ch)) d--;
    if (d === 0 && ch === '?' && s[i + 1] !== '.' && s[i + 1] !== '?' && qi < 0) qi = i;
    else if (d === 0 && ch === ':' && qi >= 0) { ci = i; }
  }
  if (qi < 0 || ci < 0) return null;
  return [s.slice(0, qi), s.slice(qi + 1, ci), s.slice(ci + 1)];
}

const realProblems = [];
const maybe = [];
const perFile = {};
const unresolved = [];
let total = 0;
function walk(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => d.isDirectory() ? walk(path.join(dir, d.name)) : d.name.endsWith('.js') ? [path.join(dir, d.name)] : []); }
for (const f of walk(ROOT + '/js')) {
  if (f.endsWith('voice.js') || f.endsWith('lines.js')) continue;
  const src = fs.readFileSync(f, 'utf8');
  const rel = path.relative(ROOT, f);
  const lineNo = (i) => src.slice(0, i).split('\n').length;
  // 常數：const HOST = 'gugu'
  const consts = {};
  for (const m of src.matchAll(/(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*([^;\n]+);/g)) {
    let e = m[2].trim();
    if (/^(chosen \|\| )?nextCharacter\(\)$/.test(e)) { consts[m[1]] = ['dudu', 'kiki']; continue; }
    const r = resolve(e, {}, 'char');
    if (r && r.length && r.every((c) => ALLC.has(c))) consts[m[1]] = r;
  }
  // 包裝函式：const NAME = (params) => ... speak(c, l, opts)
  const wrappers = {};
  for (const m of src.matchAll(/(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:\([^)]*\)\s*=>\s*)?(?:async\s*)?\(([^)]*)\)\s*=>\s*\{?[^\n]*?\bspeak\(/g)) {
    const at = m.index + m[0].length;
    const args = splitArgs(readCall(src, at));
    (wrappers[m[1]] ||= []).push({ at: m.index, params: m[2].split(',').map((p) => p.trim().split('=')[0].trim()), defaults: Object.fromEntries(m[2].split(',').filter((p) => p.includes('=')).map((p) => [p.split('=')[0].trim(), p.split('=')[1].trim()])), c: args[0], l: args[1], o: args[2] || '' });
  }
  // 包裝的包裝：const host = (line) => say(HOST, line)
  for (let round = 0; round < 3; round++) {
    for (const [w, defs] of Object.entries({ ...wrappers })) {
      for (const m of src.matchAll(new RegExp(`(?:const|let)\\s+([A-Za-z_$][\\w$]*)\\s*=\\s*(?:async\\s*)?\\(([^)]*)\\)\\s*=>\\s*\\{?[^\\n]*?(?<![\\w.$])${w}\\(`, 'g'))) {
        if (m[1] === w || wrappers[m[1]]?.some((d) => d.at === m.index)) continue;
        const def = [...defs].reverse().find((d) => d.at < m.index) || defs[0];
        const args = splitArgs(readCall(src, m.index + m[0].length));
        const sub = (e) => { const i = def.params.indexOf(e); return i >= 0 ? (args[i] ?? def.defaults[e] ?? e) : e; };
        (wrappers[m[1]] ||= []).push({ at: m.index, params: m[2].split(',').map((p) => p.trim().split('=')[0].trim()), defaults: {}, c: sub(def.c), l: sub(def.l), o: def.o });
      }
    }
  }
  const PF = (perFile[rel] = { speakers: new Set(), checked: new Set(), src });
  const check = (chars, ids, opts, where, raw) => {
    total++;
    (chars || []).forEach((c) => PF.speakers.add(c));
    (ids || []).forEach((i) => PF.checked.add(i));
    if (!chars || !ids) { unresolved.push(`${where}  ${raw.replace(/\s+/g, ' ').slice(0, 110)}`); return; }
    const noWho = !/who\s*:|\bwho\b(?!\s*\()/.test(opts) || /who:\s*''/.test(opts);
    for (let id of ids) {
      if (id.startsWith('?')) { unresolved.push(`${where}  ${id}`); continue; }
      const guess = id.startsWith('~');
      if (guess) id = id.slice(1);
      const problems = guess ? maybe : realProblems;
      if (!LINES[id]) { problems.push(`${where}  [沒有這句台詞] ${id}`); continue; }
      for (const c of chars) {
        if (!ALLC.has(c) && !['santa', 'kidgirl', 'kidboy'].includes(c)) continue;
        const t = text(id, c);
        if (typeof LINES[id] === 'object' && !LINES[id][c]) { problems.push(`${where}  [${c} 沒有這句，會借別人的字用電腦念] ${id}「${Object.values(LINES[id])[0].slice(0, 30)}」`); continue; }
        if (hasName(id, c)) {
          if (noWho) problems.push(`${where}  [有名字但沒傳 who，找不到檔] ${c}/${id}「${t.slice(0, 30)}」`);
          else if (!['yh', 'xz', 'both'].every((w) => files.has(`${c}/${id}.${w}`))) problems.push(`${where}  [缺名字版本檔] ${c}/${id}`);
        } else if (!files.has(`${c}/${id}`)) problems.push(`${where}  [缺檔] ${c}/${id}「${(t || '').slice(0, 30)}」`);
      }
    }
  };
  // 直接 speak(
  for (const m of src.matchAll(/\bspeak\(/g)) {
    if (/function\s+speak|import/.test(src.slice(m.index - 40, m.index))) continue;
    const inner = readCall(src, m.index + 6);
    const a = splitArgs(inner);
    // 包裝函式本身的 speak 跳過（參數是變數，呼叫處處理）
    const lineStart = src.lastIndexOf('\n', m.index);
    const ln = src.slice(lineStart, m.index);
    const wname = Object.keys(wrappers).find((w) => new RegExp(`(const|let)\\s+${w}\\s*=`).test(ln));
    if (wname) continue;
    check(resolve(a[0], consts, 'char'), resolve(a[1], consts, 'line'), a[2] || '', `${rel}:${lineNo(m.index)}`, `speak(${inner})`);
  }
  // 包裝函式的呼叫
  for (const [w, defs] of Object.entries(wrappers)) {
    for (const m of src.matchAll(new RegExp(`(?<![\\w.$])${w.replace('$', '\\$')}\\(`, 'g'))) {
      const def = [...defs].reverse().find((d) => d.at < m.index) || defs[0];
      const before = src.slice(Math.max(0, m.index - 30), m.index);
      if (/(const|let)\s+$/.test(before)) continue;
      const inner = readCall(src, m.index + w.length + 1);
      const a = splitArgs(inner);
      const env = { ...consts };
      def.params.forEach((p, i) => { const v = a[i] ?? def.defaults[p]; if (v !== undefined) env[p] = resolve(v, consts, i === def.params.indexOf(def.c) ? 'char' : 'line'); });
      const chars = resolve(def.c, env, 'char');
      const ids = resolve(def.l, env, 'line');
      check(chars, ids, def.o, `${rel}:${lineNo(m.index)}`, `${w}(${inner})`);
    }
  }
}
// 資料表裡的台詞（say(s.line) 之類）：檔案裡出現的台詞代號，至少要有一個會在這檔說話的角色有語音
const orphan = [];
for (const [rel, PF] of Object.entries(perFile)) {
  if (!PF.speakers.size) continue;   // 美術、資料檔：台詞由別的檔的角色說
  for (const m of PF.src.matchAll(/'([a-z][a-z0-9_]*)'/g)) {
    const id = m[1];
    if (/sfx\($|playMusic\($/.test(PF.src.slice(Math.max(0, m.index - 10), m.index))) continue;
    if (!LINES[id] || PF.checked.has(id) || ALLC.has(id)) continue;
    const ok = [...PF.speakers, 'santa', 'kidgirl', 'kidboy'].some((c) => files.has(`${c}/${id}`) || files.has(`${c}/${id}.yh`));
    if (!ok) orphan.push(`${rel}  ${id}  說話的角色：${[...PF.speakers].join(',')}  台詞有：${typeof LINES[id] === 'string' ? '(字串)' : Object.keys(LINES[id]).join(',')}`);
  }
}
console.log('\n=== 資料表台詞：這個檔的角色都沒有語音 ===\n' + [...new Set(orphan)].join('\n'));
console.log(`呼叫 ${total} 處；問題 ${realProblems.length}；樣板展開可能有問題 ${maybe.length}（--verbose 看）；無法靜態解析 ${unresolved.length}`);
console.log('\n=== 問題 ===\n' + [...new Set(realProblems)].join('\n'));
if (process.argv.includes('--verbose')) console.log('\n=== 樣板展開（`en_${x}` 這種，要人工確認） ===\n' + [...new Set(maybe)].join('\n'));
if (process.argv.includes('--verbose')) console.log('\n=== 解析不出來（要人工看） ===\n' + unresolved.join('\n'));

// ---------- 3. 檔案做好之後台詞又改過 ----------
{
  const log = execSync('git log --name-only --format=@@%H -- assets/voice', { cwd: ROOT, maxBuffer: 1 << 28 }).toString().split('\n');
  const latest = new Map(); let cur = null;
  for (const l of log) { if (l.startsWith('@@')) cur = l.slice(2); else if (l.endsWith('.mp3') && !latest.has(l)) latest.set(l, cur); }
  const tmp = fs.mkdtempSync('/tmp/tfp-lines-');
  const cache = new Map();
  const linesAt = async (c) => {
    if (cache.has(c)) return cache.get(c);
    const dir = `${tmp}/${c}`;
    fs.mkdirSync(dir + '/js/data', { recursive: true });
    for (const f of ['js/data/lines.js', 'js/data/poems.js']) {
      try { fs.writeFileSync(`${dir}/${f}`, execSync(`git show ${c}:${f}`, { cwd: ROOT, maxBuffer: 1 << 26, stdio: ['pipe', 'pipe', 'ignore'] })); } catch { /* 那時還沒有 */ }
    }
    let L = null;
    try { L = (await import('file://' + dir + '/js/data/lines.js')).LINES; } catch { L = null; }
    cache.set(c, L); return L;
  };
  const stale = [];
  for (const [f, c] of latest) {
    const m = f.match(/^assets\/voice\/(\w+)\/(\w+?)(?:\.(yh|xz|both))?\.mp3$/);
    if (!m || !fs.existsSync(ROOT + '/' + f)) continue;
    const now = text(m[2], m[1]);
    if (now === undefined) continue;
    const then = (() => { const l = cache.get(c)?.[m[2]]; return typeof l === 'string' ? l : l?.[m[1]]; });
    await linesAt(c);
    const t = then();
    if (t !== undefined && t !== now) stale.push(`${f.replace('assets/voice/', '')}\n    檔案：${t}\n    現在：${now}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`\n=== 台詞改過、語音檔是舊的（刪掉檔案再 node tools/gen-voice.mjs）：${stale.length} 個 ===\n` + stale.join('\n'));
}
// ---------- 4. 沒用到的語音檔 ----------
{
  const orphan = [];
  for (const k of files) {
    const m = k.match(/^(\w+)\/(\w+?)(?:\.(yh|xz|both))?$/);
    if (!m) continue;
    const t = text(m[2], m[1]);
    if (t === undefined) { orphan.push(k + '（沒有這句台詞）'); continue; }
    if (t.includes('{name}') && !m[3]) orphan.push(k + '（現在要叫名字，用 .yh/.xz/.both）');
    if (!t.includes('{name}') && m[3]) orphan.push(k + '（現在不叫名字）');
  }
  console.log(`\n=== 沒用到的語音檔：${orphan.length} 個 ===\n` + orphan.join('\n'));
}
