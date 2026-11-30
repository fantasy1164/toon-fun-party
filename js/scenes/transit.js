// 公車（生活區）與火車（跨區），司機和列車長都是噗噗，奇奇陪著。
// 公車：排隊、認公車號碼、刷卡、抓扶手、讓座給烏龜爺爺、到站按下車鈴、等公車開走再過馬路。
// 火車：刷卡進站、站在黃線後面、先下後上、看車票號碼找座位、車廂裡坐好小聲、到站小心月台空隙。
import { el, $, $$, wait, onTap } from '../core/dom.js';
import { sfx, playMusic } from '../core/audio.js';
import { speak } from '../core/voice.js';
import { phase } from '../core/clock.js';
import * as weather from '../core/weather.js';
import { busStreet, busSvg, BUS_COLORS, busInside, BUS_SCENERY, BELL, CARD_READER, STRAP, GRANDPA, BUNNY, TR, platformBack, TRAIN_SIDE, trainInside, trainScenery, seatSvg, ticketSvg, GATE } from '../art/transit.js';
import { makeScene, charDiv } from './party.js';
import { pickCard, tapOne, hardNow, giveReward, moveTo, kidNode, shuffle } from './kit.js';
import { passTurn, inTurnOrder } from '../core/turns.js';

// 公車螢幕上的站（圖）
const STOP_ICON = {
  park: '<rect x="44" y="56" width="12" height="34" fill="#8a5a2b"/><circle cx="50" cy="40" r="30" fill="#4caf50"/>',
  library: '<path d="M50 24Q30 12 10 18V84Q30 78 50 88Z" fill="#ff6b8a"/><path d="M50 24Q70 12 90 18V84Q70 78 50 88Z" fill="#ff8fa8"/>',
  theater: '<path d="M50 14l10 22h24l-19 15l7 24l-22 -14l-22 14l7 -24l-19 -15h24z" fill="#ffd34d"/>',
  market: '<path d="M14 24H26L36 66H78L86 36H30" fill="none" stroke="#3a7bd5" stroke-width="7" stroke-linejoin="round"/><circle cx="42" cy="80" r="7" fill="#3a7bd5"/><circle cx="72" cy="80" r="7" fill="#3a7bd5"/>',
  fire: '<path d="M50 10Q78 40 70 66Q64 88 50 88Q36 88 30 66Q22 40 50 10Z" fill="#ff6b3d"/><path d="M50 40Q64 56 58 72Q54 80 50 80Q44 80 42 72Q38 56 50 40Z" fill="#ffd34d"/>',
  clinic: '<rect x="38" y="14" width="24" height="72" rx="4" fill="#3fbf7f"/><rect x="14" y="38" width="72" height="24" rx="4" fill="#3fbf7f"/>',
  police: '<path d="M50 8L84 20V48Q84 76 50 92Q16 76 16 48V20Z" fill="#2b4c9b"/><path d="M50 26l6 13h14l-11 9l4 14l-13 -8l-13 8l4 -14l-11 -9h14z" fill="#ffd34d"/>',
};
const DESTS = Object.keys(STOP_ICON);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const icon = (k) => `<svg viewBox="0 0 100 100" width="44" height="44">${STOP_ICON[k] || STOP_ICON.park}</svg>`;

function common(ctl, profile, kids) {
  const { root, guard } = ctl;
  const who = (id) => $(`.p-char[data-who="${id}"]`, root);
  const kidEl = (id) => $(`.kt-kid[data-id="${id}"]`, root);
  const say = async (id, line) => { guard(); await speak(id, line, { name: profile.name, who: profile.id, node: who(id) }); guard(); };
  const box = $('.kt-cards', root);
  const call = () => ctl.call();
  const card = (host, right, wrongs, wrongLine) => pickCard(box, { right, wrongs, hard: hardNow(profile), call, onWrong: () => say(host, wrongLine), cleanups: ctl.cleanups });
  const tap = (node) => tapOne(node, { call, cleanups: ctl.cleanups });
  function thing(cls, html, [x, y]) {
    const n = el(`<button class="kt-thing ${cls}" style="left:${x}px;top:${y}px">${html}</button>`);
    $('.kt-things', root).appendChild(n);
    return n;
  }
  return { root, guard, who, kidEl, say, call, card, tap, thing };
}

// ======================= 公車 =======================
export function mountBus(stage, { profile, onExit, dest = 'theater', trip = false }) {
  const kids = profile.members;
  const ph = phase();
  const inner = `
    <div class="bt-inside"><div class="bt-view"><div class="bt-strip">${BUS_SCENERY}${BUS_SCENERY}</div></div>${busInside()}<div class="bt-disp"></div></div>
    <div class="bt-goal"><svg viewBox="0 0 100 100" width="90" height="90">${STOP_ICON[dest] || STOP_ICON.park}</svg></div>
    <div class="bt-bus"></div><div class="bt-bus b2"></div>
    <div class="bt-gp">${GRANDPA}</div>
    <div class="kt-things"></div>
    ${charDiv('kiki', 470, 640, 0.52)}
    ${charDiv('pupu', 20, 420, 0.6)}
    ${kids.map((id, i) => kidNode(id, 270 + i * 120, 870)).join('')}
    <div class="kt-cards hidden"></div>`;
  const ctl = makeScene(stage, profile, onExit, inner, 'pupu', { cls: 'kit transit bus', back: busStreet(ph, weather.current()) });
  const { root, guard, who, kidEl, say, card, tap, thing, call } = common(ctl, profile, kids);
  const { pause } = ctl;
  const busEl = $('.bt-bus', root);
  const goal = $('.bt-goal', root);

  const bus2 = $('.bt-bus.b2', root);
  const els = [busEl, bus2];
  // 公車進站：一台停在站牌前；兩台一起來時並排（縮小一點）
  async function busIn(group) {
    root.classList.toggle('two-bus', group.length > 1);
    group.forEach((b, i) => {
      const e = els[i];
      e.innerHTML = busSvg(b.num, b.color, STOP_ICON[b.dest]);
      e.style.transition = 'none';
      e.style.left = '1300px';
      e.classList.remove('glow', 'away');
    });
    els.slice(group.length).forEach((e) => e.classList.add('away'));
    await pause(30);
    sfx('horn');
    group.forEach((b, i) => {
      const e = els[i];
      e.style.transition = `left ${1.4 + i * 0.25}s cubic-bezier(.2,.7,.3,1)`;
      e.style.left = `${group.length > 1 ? 40 + i * 580 : 300}px`;
    });
    await pause(1450 + (group.length - 1) * 250);
  }
  async function busOut() {
    for (const e of els) { e.style.transition = 'left 1.3s ease-in'; e.style.left = '-760px'; }
    await pause(1300);
  }

  // 11/30 加強：每次坐的公車不一樣。奇奇只用說的（畫面不提示），小孩要聽、要記、要判斷
  //   3 歲：顏色＋一位數號碼（干擾：同顏色不同號、同號不同顏色）
  //   6 歲：兩位數號碼（干擾：12 和 21、差一號）或只說要去哪裡（看車頭的圖）；有時兩台一起進站
  function planBuses(hard) {
    const COLORS = Object.keys(BUS_COLORS);
    const others = (x) => DESTS.filter((d) => d !== x);
    if (!hard) {
      const t = { num: rnd(1, 9), color: pickOne(COLORS), dest: pickOne(DESTS), line: '' };
      t.line = `bus_tc_${t.color}_${t.num}`;
      const n2 = pickOne([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => n !== t.num));
      const c2 = pickOne(COLORS.filter((c) => c !== t.color));
      const ds = shuffle([
        { num: n2, color: t.color },
        { num: t.num, color: c2 },
        { num: pickOne([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => n !== t.num && n !== n2)), color: pickOne(COLORS.filter((c) => c !== t.color)) },
      ]).map((d) => ({ ...d, dest: pickOne(DESTS) }));
      return { mode: 'numc', t, groups: placeTarget(ds.map((d) => [d]), t, false) };
    }
    const mode = Math.random() < 0.35 ? 'dest' : 'num';
    if (mode === 'dest') {
      const t = { num: rnd(10, 39), color: pickOne(COLORS), dest: pickOne(DESTS.filter((d) => d !== dest)) };
      t.line = `bus_td_${t.dest}`;
      const ds = shuffle(others(t.dest)).slice(0, 4).map((d, i) => ({ num: rnd(10, 39), color: i === 0 ? t.color : pickOne(COLORS), dest: d }));
      return { mode, t, groups: placeTarget(pairUp(ds), t, true) };
    }
    const t = { num: rnd(10, 39), color: pickOne(COLORS), dest: pickOne(DESTS) };
    t.line = `bus_tn_${t.num}`;
    const near = new Set();
    const sw = (t.num % 10) * 10 + Math.floor(t.num / 10);
    if (sw !== t.num && sw >= 10 && sw <= 39) near.add(sw);
    [t.num + 1, t.num - 1, t.num + 2, t.num + 10, t.num - 10].forEach((n) => { if (n >= 10 && n <= 39) near.add(n); });
    const ds = shuffle([...near]).slice(0, 4).map((n) => ({ num: n, color: pickOne(COLORS), dest: pickOne(DESTS) }));
    return { mode, t, groups: placeTarget(pairUp(ds), t, true) };
  }
  // 6 歲：其中一次兩台一起進站
  function pairUp(ds) {
    const g = ds.map((d) => [d]);
    if (g.length >= 3) { const i = rnd(1, g.length - 2); g.splice(i, 2, [g[i][0], g[i + 1][0]]); }
    return g;
  }
  // 要坐的那台不會第一台就來（要先看過幾台別的）；6 歲有一半機會跟別台一起進站
  function placeTarget(groups, t, hard) {
    const at = rnd(1, groups.length - 1);
    const pair = groups.findIndex((g) => g.length === 1);
    if (hard && Math.random() < 0.5 && pair >= 1) { groups[pair] = shuffle([groups[pair][0], t]); return groups; }
    groups.splice(at, 0, [t]);
    return groups;
  }

  async function waitBus() {
    const hard = hardNow(profile);
    const plan = planBuses(hard);
    const { t } = plan;
    const kiki = who('kiki');
    await say('kiki', 'bus_line');
    await say('kiki', 'bus_listen');
    await say('kiki', t.line);
    await say('kiki', 'bus_wave');
    // 忘記了可以點奇奇再聽一次
    let talking = false;
    const again = () => { if (talking) return; talking = true; sfx('pop'); say('kiki', t.line).catch(() => {}).finally(() => { talking = false; }); };
    onTap(kiki, again);
    kiki.classList.add('ask');
    ctl.cleanups.push(() => kiki.classList.remove('ask'));
    await call();
    let hint = false;    // 3 歲選錯或錯過一次：之後要坐的那台發亮
    const queue = [...plan.groups];
    while (queue.length) {
      const group = queue.shift();
      await busIn(group);
      guard();
      const ti = group.indexOf(t);
      window.__bus = { ti, n: group.length, line: t.line, mode: plan.mode, seq: (window.__bus?.seq || 0) + 1 };   // 測試用
      if (ti >= 0 && hint) els[ti].classList.add('glow');
      // 等小孩點（招手）：點對的就上車，點錯說哪裡不一樣，再聽一次
      const tapped = await new Promise((resolve) => {
        const timer = setTimeout(() => resolve(-1), hard ? 4200 : 5200);
        group.forEach((_, i) => { els[i].onpointerdown = (e) => { e.preventDefault(); clearTimeout(timer); resolve(i); }; });
        ctl.cleanups.push(() => { clearTimeout(timer); resolve(-2); });
      });
      els.forEach((e) => { e.onpointerdown = null; });
      guard();
      if (tapped >= 0 && group[tapped] === t) {
        passTurn();
        els.forEach((e) => e.classList.remove('glow'));
        if (group.length > 1) { els[1 - tapped].style.transition = 'left 1.2s ease-in'; els[1 - tapped].style.left = '-760px'; }
        sfx('fanfare');
        await say('kiki', 'bus_ok');
        root.classList.remove('two-bus');
        if (tapped === 1) { busEl.innerHTML = bus2.innerHTML; busEl.style.transition = 'none'; busEl.style.left = '300px'; bus2.classList.add('away'); }
        return;
      }
      if (tapped >= 0) {
        sfx('wrong');
        const w = group[tapped];
        const why = plan.mode === 'dest' ? 'bus_not_dest' : plan.mode === 'numc' && w.color !== t.color ? 'bus_not_color' : 'bus_not_num';
        await say('kiki', why);
        if (!hard) hint = true;
        await busOut();
        await say('kiki', t.line);
      } else {
        await busOut();
      }
      // 要坐的公車開走了：再等下一班
      if (ti >= 0 && tapped !== ti) {
        await say('kiki', 'bus_miss');
        if (!hard) hint = true;
        queue.push([t]);
      }
    }
  }

  async function board() {
    await say('pupu', 'bus_welcome');
    const rd = thing('bt-reader', CARD_READER, [560, 520]);
    for (let i = 0; i < kids.length; i++) {
      await tap(rd);
      guard();
      sfx('ding');
      kidEl(kids[i]).classList.add('away');
    }
    rd.remove();
    who('kiki').classList.add('away');
    await pause(300);
    root.classList.add('inside');
    who('kiki').classList.remove('away');
    who('pupu').classList.remove('away');
    await Promise.all(kids.map((id, i) => moveTo(kidEl(id), [500 + i * 130, 760], 10)));
    kids.forEach((id) => kidEl(id).classList.remove('away'));
    await moveTo(who('kiki'), [1040, 760], 10);
  }

  async function ride() {
    await say('pupu', 'bus_hold');
    const st = thing('bt-strap', STRAP, [600, 150]);
    await say('pupu', 'bus_strap_tap');
    await tap(st);
    guard();
    st.remove();
    sfx('pop');
    root.classList.add('moving');
    await say('pupu', 'bus_go');
    // 讓座
    const gp = $('.bt-gp', root);
    gp.classList.add('in');
    await pause(1200);
    await say('kiki', 'bus_gp');
    await say('pupu', 'bus_gp_q');
    await card('pupu', TR.giveSeat, [TR.keepSeat], 'bus_seat_wrong');
    gp.classList.add('sit');
    sfx('sparkle');
    await say('kiki', 'bus_gp_thanks');
  }

  // 11/30 加強：聽廣播下車。站數、站名每次不一樣；6 歲有時改成「坐幾站」，要自己數
  async function bell() {
    const disp = $('.bt-disp', root);
    const hard = hardNow(profile);
    const n = hard ? rnd(2, 4) : rnd(1, 3);
    const others = shuffle(DESTS.filter((k) => k !== dest)).slice(0, n);
    const count = hard && Math.random() < 0.5;
    const b = thing('bt-bell', BELL, [1020, 420]);
    if (!hard) goal.classList.add('show');
    await say('pupu', count ? `bus_cnt_${n + 1}` : `bus_where_${dest}`);
    await call();
    let at = null;
    let early = false;
    const pressed = new Promise((resolve) => {
      onTap(b, () => {
        if (at === dest) { resolve(); return; }
        if (!early) { early = true; sfx('wrong'); say('pupu', 'bus_bell_early2').catch(() => {}).finally(() => { early = false; }); }
      });
      ctl.cleanups.push(() => resolve());
    });
    for (const k of [...others, dest]) {
      at = null;
      disp.innerHTML = '';
      await Promise.race([pause(1500), pressed]);
      guard();
      at = k;
      window.__busAt = { at: k, dest };   // 測試用
      disp.innerHTML = icon(k);
      sfx('ding');
      await say('pupu', `bus_next_${k}`);
      if (k === dest) break;
      await Promise.race([pause(1800), pressed]);
      guard();
    }
    // 到了：3 歲等一下就發亮，6 歲久一點再提醒
    const hintT = setTimeout(() => {
      b.classList.add('glow');
      if (hard) say('pupu', 'bus_bell_hint').catch(() => {});
    }, hard ? 6000 : 2500);
    ctl.cleanups.push(() => clearTimeout(hintT));
    await pressed;
    clearTimeout(hintT);
    guard();
    passTurn();
    b.classList.remove('glow');
    goal.classList.remove('show');
    sfx('ding');
    root.classList.remove('moving');
    await say('pupu', 'bus_stop');
    b.remove();
  }

  async function getOff() {
    root.classList.remove('inside');
    $('.bt-gp', root).classList.add('away');
    await Promise.all(kids.map((id, i) => moveTo(kidEl(id), [820 + i * 110, 860], 10)));
    await moveTo(who('kiki'), [700, 800], 10);
    busEl.style.transition = 'none';
    busEl.style.left = '300px';
    await say('kiki', 'bus_cross');
    await card('pupu', TR.waitBus, [TR.runFront], 'bus_cross_wrong');
    sfx('horn');
    await busOut();
    await say('kiki', 'bus_cross_ok');
    await Promise.all(kids.map((id, i) => moveTo(kidEl(id), [1060 + i * 60, 640], 1000)));
  }

  (async () => {
    playMusic('car');
    await wait(400);
    try {
      ctl.mode = 'act';
      who('pupu').classList.add('away');
      await say('kiki', 'bus_hello');
      await waitBus();
      await board();
      await ride();
      await bell();
      await getOff();
      await say('pupu', 'dn_bus');   // 說出做到了什麼
      await giveReward({ root, kids, reward: 'bus', series: 'pupu', say: (l) => say('pupu', l) });
      ctl.mode = 'done';
      if (trip) { await pause(300); ctl.leave('arrive'); return; }
      if (ctl.timeUp) ctl.goodbye();
    } catch (e) {
      if (e.message !== 'scene-closed') throw e;
    }
  })();
  return ctl.api;
}

// ======================= 火車 =======================
export function mountTrain(stage, { profile, onExit, to = 'suburb' }) {
  const kids = profile.members;
  const ph = phase();
  const inner = `
    <div class="tr-inside"><div class="tr-view"><div class="tr-strip">${trainScenery(to)}${trainScenery(to)}</div></div>${trainInside()}
      <div class="tr-seats">${[5, 6, 7, 8].map((n) => `<button class="tr-seat" data-n="${n}">${seatSvg(n)}</button>`).join('')}</div></div>
    <div class="tr-gate">${GATE}</div>
    <div class="tr-train">${TRAIN_SIDE}</div>
    <div class="tr-bunny b1">${BUNNY('#fff')}</div><div class="tr-bunny b2">${BUNNY('#f4e2d8')}</div>
    <div class="tr-ticket hidden">${ticketSvg(7)}</div>
    <div class="kt-things"></div>
    ${charDiv('kiki', 560, 640, 0.52)}
    ${charDiv('pupu', 980, 560, 0.62)}
    ${kids.map((id, i) => kidNode(id, 300 + i * 120, 870)).join('')}
    <div class="kt-cards hidden"></div>`;
  const ctl = makeScene(stage, profile, onExit, inner, 'pupu', { cls: 'kit transit train', back: platformBack(ph) });
  const { root, guard, who, kidEl, say, card, tap, call } = common(ctl, profile, kids);
  const { pause } = ctl;
  const train = $('.tr-train', root);

  async function gate() {
    await say('pupu', 'tr_gate');
    const g = $('.tr-gate', root);
    for (const id of inTurnOrder(kids)) {
      await tap(g);
      guard();
      sfx('ding');
      g.classList.add('open');
      await moveTo(kidEl(id), [500 + kids.indexOf(id) * 120, 760], 700);
      g.classList.remove('open');
    }
    await moveTo(who('kiki'), [760, 800], 600);
  }

  async function platform() {
    await say('pupu', 'tr_line');
    await card('pupu', TR.behindLine, [TR.atEdge], 'tr_line_wrong');
    await say('pupu', 'tr_line_ok');
    sfx('horn');
    train.classList.add('in');
    await pause(2300);
    train.classList.add('open');
    sfx('pop');
    // 奇奇想衝進去，要先讓車上的人下車
    await moveTo(who('kiki'), [660, 640], 500);
    await say('pupu', 'tr_kiki_rush');
    const k = who('kiki');
    k.classList.add('glow-c');
    await ctl.tapOnce(k);
    guard();
    k.classList.remove('glow-c');
    await say('kiki', 'tr_kiki_sorry');
    await moveTo(k, [860, 800], 500);
    $$('.tr-bunny', root).forEach((b) => b.classList.add('out'));
    await pause(1800);
    await say('pupu', 'tr_board');
    kids.forEach((id) => kidEl(id).classList.add('away'));
    k.classList.add('away');
    await pause(400);
  }

  async function seat() {
    root.classList.add('inside');
    who('pupu').classList.add('away');
    const tk = $('.tr-ticket', root);
    tk.classList.remove('hidden');
    await say('pupu', 'tr_seat');
    const right = $('.tr-seat[data-n="7"]', root);
    if (!hardNow(profile)) right.classList.add('glow');
    await call();
    await new Promise((resolve) => {
      $$('.tr-seat', root).forEach((b) => onTap(b, () => {
        if (b === right) { resolve(); return; }
        sfx('wrong');
        b.classList.add('nope');
        setTimeout(() => b.classList.remove('nope'), 400);
        say('pupu', 'tr_seat_wrong').catch(() => {});
      }));
      ctl.cleanups.push(() => resolve());
    });
    guard();
    passTurn();
    right.classList.remove('glow');
    tk.classList.add('hidden');
    sfx('fanfare');
    const r = right.getBoundingClientRect();
    void r;
    await Promise.all(kids.map((id, i) => moveTo(kidEl(id), [640 + i * 120, 820], 10)));
    kids.forEach((id) => kidEl(id).classList.remove('away'));
    await say('pupu', 'tr_seat_ok');
  }

  async function ride() {
    root.classList.add('moving');
    sfx('horn');
    const k = who('kiki');
    await moveTo(k, [300, 800], 10);
    k.classList.remove('away');
    k.classList.add('running');
    await say('kiki', 'tr_kiki_run');
    await say('pupu', 'tr_run_tap');
    k.classList.add('glow-c');
    await ctl.tapOnce(k);
    guard();
    k.classList.remove('glow-c', 'running');
    await say('kiki', 'tr_kiki_ok');
    await say('pupu', `tr_view_${to}`);
    await pause(1500);
    root.classList.remove('moving');
    await say('pupu', `tr_arrive_${to}`);
  }

  (async () => {
    playMusic('car');
    await wait(400);
    try {
      ctl.mode = 'act';
      await say('pupu', 'tr_hello');
      await say('kiki', `tr_where_${to}`);
      await gate();
      await platform();
      await seat();
      await ride();
      await say('pupu', 'dn_train');   // 說出做到了什麼
      await giveReward({ root, kids, reward: 'train', series: 'pupu', say: (l) => say('pupu', l) });
      ctl.mode = 'done';
      await pause(300);
      ctl.leave('arrive');
    } catch (e) {
      if (e.message !== 'scene-closed') throw e;
    }
  })();
  return ctl.api;
}
