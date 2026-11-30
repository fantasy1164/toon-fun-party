// 詩詞複習（11/30 John：咕咕老師的學堂新增詩詞複習）
// 九首詩（data/poems.js），每一句一張圖，小孩不用認字。兩個小孩都能玩（3 歲比較簡單）。
// 一天新學一首：聽老師念（一句一張圖跳出來）→ 說意思 → 跟著念（老師念一句，小孩跟著念、點圖）
//   → 接下一句（老師念一句，選下一句的圖）→ 6 歲排順序 → 一起念一次 → 再快速複習一首學過的
//   → 說原因、給獎 → 回家念給爸媽聽。同一天再進來只複習。
// 家長頁可以指定下一次念哪一首（學校正在教的），也可以標記「會背了」。
import { el, $, $$, wait, onTap, burst, centerOf } from '../core/dom.js';
import { sfx, playMusic } from '../core/audio.js';
import { speak } from '../core/voice.js';
import { phase, dateKey } from '../core/clock.js';
import { state, save, recordHabit } from '../core/store.js';
import * as weather from '../core/weather.js';
import { classroomBack } from '../art/school.js';
import { POEMS, POEM_BY, POEM_ORDER, POEM_ZY } from '../data/poems.js';
import { POEM_ART, poemPic, zyText } from '../art/poems.js';
import { makeScene, charDiv } from './party.js';
import { turnsOn, passTurn } from '../core/turns.js';
import { pickCard, tapOne, giveReward, kidNode, hardNow, shuffle } from './kit.js';

const HOST = 'gugu';

// ---------- 進度（每個小孩各自）----------
export function poemState(id) {
  const p = state.profiles[id];
  if (!p.poems) p.poems = { learned: [], day: null, rec: {} };
  return p.poems;
}
function rec(id, pid) {
  const s = poemState(id);
  return s.rec[pid] || (s.rec[pid] = { n: 0, ok: 0, miss: 0, last: null });
}
// 還不熟的先複習：家長沒標會背、練習次數少、答錯多、很久沒念
function weakness(ids, pid) {
  let w = 0;
  for (const id of ids) {
    const r = poemState(id).rec[pid] || { n: 0, ok: 0, miss: 0 };
    w += (r.known ? -5 : 0) - r.n + r.miss * 2 - r.ok * 0.5;
    if (r.last) w += Math.min(10, (Date.parse(dateKey()) - Date.parse(r.last)) / 86400000) * 0.3;
  }
  return w + Math.random() * 0.2;
}
// 今天要念哪一首：家長指定的優先；再來是還沒學過的（照順序）；都學過就挑最不熟的
export function planToday(ids) {
  const today = dateKey();
  const fresh = ids.some((id) => poemState(id).day !== today);
  const learnedAll = (pid) => ids.every((id) => poemState(id).learned.includes(pid));
  const pick = state.settings.poemNext && POEM_BY[state.settings.poemNext] ? state.settings.poemNext : null;
  const learnedAny = POEM_ORDER.filter((pid) => ids.some((id) => poemState(id).learned.includes(pid)));
  const weakestOf = (list, not = null) => [...list].filter((p) => p !== not).sort((a, b) => weakness(ids, b) - weakness(ids, a))[0] || null;
  if (!fresh) return { fresh, main: pick || weakestOf(learnedAny.length ? learnedAny : POEM_ORDER), review: null, isNew: false };
  const fresh1 = pick || POEM_ORDER.find((pid) => !learnedAll(pid));
  if (fresh1) return { fresh, main: fresh1, review: weakestOf(learnedAny, fresh1), isNew: !learnedAll(fresh1) };
  return { fresh, main: weakestOf(POEM_ORDER), review: null, isNew: false };
}

export function mountPoem(stage, { profile, onExit }) {
  const kids = profile.members;
  const ph = phase();
  const inner = `
    <div class="po-board"></div>
    <div class="po-read"></div>
    <div class="po-tray"></div>
    ${charDiv(HOST, 30, 410, 0.62)}
    ${kids.map((id, i) => kidNode(id, 130 + i * 120, 890)).join('')}
    <div class="kt-cards hidden"></div>`;
  const ctl = makeScene(stage, profile, onExit, inner, HOST, { cls: 'kit poem', back: classroomBack(ph, weather.current()) });
  const { root, guard, pause } = ctl;
  const who = (id) => $(`.p-char[data-who="${id}"]`, root);
  const say = async (id, line) => { guard(); await speak(id, line, { name: profile.name, who: profile.id, node: who(id) }); guard(); };
  const host = (line) => say(HOST, line);
  const board = $('.po-board', root);
  const tray = $('.po-tray', root);
  const box = $('.kt-cards', root);
  const call = () => ctl.call();
  // 6 歲（有妍卉）：圖下面放詩句，國字旁邊有注音（11/30 John：妍卉學到結合韻，可以自己照著念）
  const showText = () => kids.includes('yh');
  const read = $('.po-read', root);
  let curPid = null;
  // 下面的大字條：老師念到哪一句就放大哪一句（which：句子編號的陣列；全部時兩句一排）
  function strip(which) {
    if (!showText() || !which?.length) { read.classList.remove('show'); return; }
    const P = POEM_BY[curPid];
    const Z = POEM_ZY[curPid];
    const one = (i) => `<span class="po-ln" data-i="${i}">${zyText(P.lines[i], Z.lines[i])}</span>`;
    read.innerHTML = which.length === 4
      ? `<div class="po-rr">${one(0)}${one(1)}</div><div class="po-rr">${one(2)}${one(3)}</div>`
      : `<div class="po-rr">${which.map(one).join('')}</div>`;
    read.classList.toggle('all', which.length === 4);
    read.classList.add('show');
  }

  // 黑板上四格（一句一格）；先空著，念到哪一句跳出哪一句
  function setBoard(pid, revealed = false) {
    const P = POEM_BY[pid];
    const Z = POEM_ZY[pid];
    curPid = pid;
    board.innerHTML = `<div class="po-title">${showText() ? `<b>${zyText(P.title, Z.title)}</b><i>${zyText(P.author, Z.author)}</i>` : ''}</div>
      <div class="po-row">${P.lines.map((ln, i) => `<button class="po-frame${revealed ? ' in' : ''}" data-i="${i}">${poemPic(pid, i, 190)}${showText() ? `<span>${zyText(ln, Z.lines[i])}</span>` : ''}</button>`).join('')}</div>`;
    board.classList.add('show');
  }
  const frame = (i) => $(`.po-frame[data-i="${i}"]`, board);

  // 聽老師念：一句一張圖跳出來
  async function listen(pid) {
    await host(`po_${pid}_t`);
    for (let i = 0; i < 4; i += 1) {
      const f = frame(i);
      f.classList.add('in', 'on');
      sfx('pop');
      strip([i]);
      await host(`po_${pid}_${i + 1}`);
      f.classList.remove('on');
    }
    strip(null);
  }
  // 跟著念：老師念一句，小孩跟著念，念完點那張圖（一起玩一人一句）
  async function echo(pid) {
    await host('po_echo');
    for (let i = 0; i < 4; i += 1) {
      const f = frame(i);
      f.classList.add('on');
      strip([i]);
      await host(`po_${pid}_${i + 1}`);
      await tapOne(f, { call, cleanups: ctl.cleanups });
      guard();
      f.classList.remove('on');
      sfx('sparkle');
      const c = centerOf(f);
      burst(c.x, c.y, { n: 8, kind: 'star', spread: 100 });
      await pause(250);
    }
    strip(null);
    await host('po_echo_ok');
  }
  // 接下一句：老師念一句，選下一句的圖（3 歲兩張、對的發亮；6 歲三張，都是同一首詩的）
  async function nextLine(pid, rounds) {
    const starts = shuffle([0, 1, 2]).slice(0, rounds);
    for (const i of starts) {
      board.classList.add('quiz');
      frame(i).classList.add('on');
      await host('po_next_q');
      await host(`po_${pid}_${i + 1}`);
      const hard = hardNow(profile);
      const others = [0, 1, 2, 3].filter((k) => k !== i && k !== i + 1);
      const wrongs = hard
        ? shuffle(others).map((k) => POEM_ART[pid][k])
        : [POEM_ART[shuffle(POEMS.filter((p) => p.id !== pid))[0].id][i + 1]];
      let missed = false;
      await pickCard(box, {
        right: `${POEM_ART[pid][i + 1]}<g class="po-ok"></g>`, wrongs, hard, call, cleanups: ctl.cleanups,
        onWrong: async () => { missed = true; await host('po_next_wrong'); await host(`po_${pid}_${i + 2}`); },
      });
      guard();
      kids.forEach((id) => { const r = rec(id, pid); if (missed) r.miss += 1; else r.ok += 1; });
      frame(i).classList.remove('on');
      board.classList.remove('quiz');
      await host(`po_${pid}_${i + 2}`);
    }
  }
  // 排順序（6 歲）：四張圖打亂放在下面，照順序點，點對的飛回黑板、老師念那一句
  async function order(pid) {
    $$('.po-frame', board).forEach((f) => f.classList.remove('in'));
    const idx = shuffle([0, 1, 2, 3]);
    tray.innerHTML = idx.map((i) => `<button class="po-pick" data-i="${i}">${poemPic(pid, i, 150)}</button>`).join('');
    tray.classList.add('show');
    await host('po_order');
    for (let want = 0; want < 4; want += 1) {
      await call();
      window.__poWant = want;   // 測試用
      const hard = hardNow(profile);
      if (!hard) $(`.po-pick[data-i="${want}"]`, tray).classList.add('glow');
      let miss = 0;
      await new Promise((resolve) => {
        $$('.po-pick:not(.used)', tray).forEach((b) => onTap(b, () => {
          if (b.classList.contains('used')) return;
          if (+b.dataset.i !== want) {
            sfx('wrong');
            b.classList.add('nope');
            setTimeout(() => b.classList.remove('nope'), 400);
            miss += 1;
            if (miss >= 2) $(`.po-pick[data-i="${want}"]`, tray).classList.add('glow');
            return;
          }
          resolve();
        }));
        ctl.cleanups.push(() => resolve());
      });
      guard();
      const b = $(`.po-pick[data-i="${want}"]`, tray);
      b.classList.remove('glow');
      b.classList.add('used');
      // 換一個新的點擊（舊的點擊還掛著，不要讓它們再觸發）
      $$('.po-pick:not(.used)', tray).forEach((x) => x.replaceWith(x.cloneNode(true)));
      passTurn();
      frame(want).classList.add('in', 'on');
      sfx('sparkle');
      kids.forEach((id) => { const r = rec(id, pid); if (miss) r.miss += 1; else r.ok += 1; });
      await host(`po_${pid}_${want + 1}`);
      frame(want).classList.remove('on');
    }
    tray.classList.remove('show');
    tray.innerHTML = '';
    await host('po_order_ok');
  }

  (async () => {
    playMusic('study');
    await wait(400);
    try {
      ctl.mode = 'act';
      const plan = planToday(kids);
      const anyHard = kids.some((id) => id === 'yh');
      await host(plan.fresh ? 'po_hello' : 'po_done_today');
      // 主要的這一首
      const pid = plan.main;
      setBoard(pid, false);
      await listen(pid);
      await host(`po_${pid}_m`);
      await echo(pid);
      await nextLine(pid, anyHard ? 2 : 1);
      if (anyHard) await order(pid);
      await host('po_together');
      $$('.po-frame', board).forEach((f) => f.classList.add('in'));
      board.classList.add('all-on');
      strip([0, 1, 2, 3]);
      await host(`po_${pid}_all`);
      strip(null);
      board.classList.remove('all-on');
      kids.forEach((id) => {
        const s = poemState(id);
        const r = rec(id, pid);
        r.n += 1; r.last = dateKey();
        if (!s.learned.includes(pid)) s.learned.push(pid);
      });
      if (state.settings.poemNext === pid) delete state.settings.poemNext;
      // 快速複習一首學過的
      if (plan.review) {
        const rv = plan.review;
        await host('po_review');
        setBoard(rv, true);
        await host(`po_${rv}_t`);
        await nextLine(rv, 1);
        board.classList.add('all-on');
        strip([0, 1, 2, 3]);
        await host(`po_${rv}_all`);
        strip(null);
        board.classList.remove('all-on');
        kids.forEach((id) => { const r = rec(id, rv); r.n += 1; r.last = dateKey(); });
      }
      if (plan.fresh) kids.forEach((id) => { poemState(id).day = dateKey(); });
      save();
      board.classList.remove('show');
      await host(plan.isNew ? 'dn_poem' : 'dn_poem_rv');
      recordHabit(kids, 'poem');
      await giveReward({ root, kids, reward: 'poem', series: HOST, say: host });
      await host('po_mission');
      ctl.mode = 'done';
      if (ctl.timeUp) ctl.goodbye();
    } catch (e) {
      if (e.message !== 'scene-closed') throw e;
    }
  })();
  return ctl.api;
}
