// 警察局（11/30 John 新增；新角色斑馬 斑斑警官，奇奇陪著）
// 走失了怎麼辦（站在原地、找警察或穿制服的店員，不跟陌生人走；爸媽名字電話請爸媽教）
// → 110、119 打哪一個（壞人、走丟打 110；失火、受傷打 119；不可以亂打）
// → 奇奇撿到錢包想留著（提醒奇奇、交給警察）→ 6 歲：陌生人叫你保密（大聲說不要、告訴爸媽）
// → 按警笛，路上的車讓路 → 按指紋 → 說原因、給獎 → 回家請爸媽教背名字和電話。
import { el, $, $$, wait, burst, centerOf, onTap } from '../core/dom.js';
import { sfx, playMusic } from '../core/audio.js';
import { speak } from '../core/voice.js';
import { phase } from '../core/clock.js';
import { recordHabit } from '../core/store.js';
import { policeBack, PHONE, dialBtn, CASE, PL, INKPAD, printCard, POLICE_CAR, carSvg, SIREN_BTN, ROAD, WALLET } from '../art/police.js';
import { makeScene, charDiv } from './party.js';
import { pickCard, tapOne, hardNow, giveReward, moveTo, kidNode, shuffle } from './kit.js';
import { passTurn, inTurnOrder, turnsOn, setTurn } from '../core/turns.js';

const HOST = 'banban';

export function mountPolice(stage, { profile, onExit }) {
  const kids = profile.members;
  const two = kids.length > 1;
  const ph = phase();
  const inner = `
    <div class="pl-phone hidden"><div class="pl-case"></div><div class="pl-set">${PHONE}<div class="pl-btns">
      <button class="pl-dial" data-n="110">${dialBtn('110')}</button><button class="pl-dial" data-n="119">${dialBtn('119')}</button></div></div></div>
    <div class="pl-road hidden"><div class="pl-asphalt">${ROAD}</div>
      ${['#e5734f', '#5fa8e8', '#3fbf7f'].map((c, i) => `<div class="pl-car" data-i="${i}" style="left:${330 + i * 280}px">${carSvg(c)}</div>`).join('')}
      <div class="pl-pcar">${POLICE_CAR}</div></div>
    <div class="pl-print hidden"><button class="pl-ink">${INKPAD}</button><div class="pl-cards">${kids.map((id) => `<button class="pl-card" data-id="${id}">${printCard(false)}</button>`).join('')}</div></div>
    <div class="kt-things"></div>
    ${charDiv('kiki', 180, 600, 0.52)}
    ${charDiv(HOST, 830, 300, 0.9)}
    ${kids.map((id, i) => kidNode(id, 400 + i * 130, 870)).join('')}
    <div class="kt-cards hidden"></div>`;
  const ctl = makeScene(stage, profile, onExit, inner, HOST, { cls: 'kit police', back: policeBack(ph) });
  const { root, guard, pause } = ctl;
  const who = (id) => $(`.p-char[data-who="${id}"]`, root);
  const say = async (id, line) => { guard(); await speak(id, line, { name: profile.name, who: profile.id, node: who(id) }); guard(); };
  const host = (line) => say(HOST, line);
  const box = $('.kt-cards', root);
  const call = () => ctl.call();
  const card = (right, wrongs, wrongLine) => pickCard(box, { right, wrongs, hard: hardNow(profile), call, onWrong: () => host(wrongLine), cleanups: ctl.cleanups });
  const tap = (node) => tapOne(node, { call, cleanups: ctl.cleanups });
  function thing(cls, html, [x, y]) {
    const n = el(`<button class="kt-thing ${cls}" style="left:${x}px;top:${y}px">${html}</button>`);
    $('.kt-things', root).appendChild(n);
    return n;
  }
  const anyHard = kids.includes('yh');

  // 走失了怎麼辦
  async function lost() {
    await host('pl_lost');
    await card(PL.stay, [PL.run], 'pl_lost_wrong');
    await host('pl_lost_ok');
    await host('pl_help');
    await card(PL.police, [PL.stranger, PL.run], 'pl_help_wrong');
    await host('pl_help_ok');
    await host('pl_phone');
  }

  // 110、119 打哪一個
  async function dial() {
    const ph2 = $('.pl-phone', root);
    const caseBox = $('.pl-case', ph2);
    const num = $('.pl-num', ph2);
    ph2.classList.remove('hidden');
    await host('pl_call_intro');
    const cases = anyHard ? shuffle(['fire', 'hurt', 'lost']) : shuffle(['fire', 'lost']);
    for (const c of cases) {
      const right = c === 'lost' ? '110' : '119';
      caseBox.innerHTML = CASE[c];
      caseBox.classList.add('in');
      num.textContent = '';
      await host(`pl_q_${c}`);
      await call();
      const hard = hardNow(profile);
      const btns = $$('.pl-dial', ph2);
      if (!hard) btns.forEach((b) => b.classList.toggle('glow', b.dataset.n === right));
      await new Promise((resolve) => {
        let busy = false;
        btns.forEach((b) => { b.onpointerdown = async (e) => {
          e.preventDefault();
          if (busy) return;
          busy = true;
          num.textContent = b.dataset.n;
          sfx('beep');
          if (b.dataset.n !== right) {
            sfx('wrong');
            await host('pl_q_wrong');
            num.textContent = '';
            btns.forEach((x) => x.classList.toggle('glow', x.dataset.n === right));
            busy = false;
            return;
          }
          resolve();
        }; });
        ctl.cleanups.push(() => resolve());
      });
      guard();
      btns.forEach((b) => { b.onpointerdown = null; b.classList.remove('glow'); });
      passTurn();
      sfx('ding');
      await host(`pl_ok_${right}`);
      caseBox.classList.remove('in');
    }
    await host('pl_noprank');
    ph2.classList.add('hidden');
  }

  // 奇奇撿到錢包，想自己留著
  async function wallet() {
    const ki = who('kiki');
    const w = thing('pl-wallet', WALLET, [300, 770]);
    await moveTo(ki, [300, 640], 500);
    await moveTo(w, [340, 560], 400);
    await say('kiki', 'pl_wallet_kiki');
    await host('pl_wallet_tap');
    ki.classList.add('glow-c');
    await tap(ki);
    guard();
    ki.classList.remove('glow-c');
    await host('pl_wallet_q');
    await card(PL.give, [PL.keep], 'pl_wallet_wrong');
    await say('kiki', 'pl_wallet_give');
    await Promise.all([moveTo(ki, [720, 640], 700), moveTo(w, [760, 560], 700)]);
    w.remove();
    sfx('sparkle');
    await host('pl_wallet_ok');
    await moveTo(ki, [240, 640], 700);
  }

  // 6 歲：陌生人叫你跟他走、不要告訴媽媽
  async function secret() {
    await host('pl_secret_q');
    await card(PL.sayNo, [PL.follow], 'pl_secret_wrong');
    await host('pl_secret_ok');
  }

  // 按警笛：路上的車讓路
  async function siren() {
    const road = $('.pl-road', root);
    road.classList.remove('hidden');
    await pause(300);
    await host('pl_siren');
    const btn = el(`<button class="kt-thing pl-siren" style="left:calc(var(--bleed, 0px) + 40px);top:60px">${SIREN_BTN}</button>`);
    road.appendChild(btn);
    await tap(btn);
    guard();
    btn.remove();
    sfx('police');
    road.classList.add('go');
    await pause(1200);
    $$('.pl-car', road).forEach((c, i) => setTimeout(() => c.classList.add('aside'), i * 200));
    await pause(2600);
    await host('pl_siren_ok');
    road.classList.add('hidden');
    road.classList.remove('go');
  }

  // 按指紋：先按印泥，再按在卡片上（一起玩一人一張）
  async function prints() {
    const pr = $('.pl-print', root);
    pr.classList.remove('hidden');
    await host('pl_print');
    const ink = $('.pl-ink', pr);
    for (const id of inTurnOrder(kids)) {
      if (two && turnsOn()) { setTurn(id); await call(); }
      await tapOne(ink, { cleanups: ctl.cleanups, free: true });
      guard();
      sfx('pop');
      const cardEl = $(`.pl-card[data-id="${id}"]`, pr);
      cardEl.classList.add('glow');
      await new Promise((resolve) => { onTap(cardEl, () => resolve()); ctl.cleanups.push(() => resolve()); });
      guard();
      passTurn();
      cardEl.classList.remove('glow');
      cardEl.innerHTML = printCard(true);
      sfx('sparkle');
      const c = centerOf(cardEl);
      burst(c.x, c.y, { n: 10, kind: 'star', spread: 120 });
    }
    await host('pl_print_ok');
    pr.classList.add('hidden');
  }

  (async () => {
    playMusic('police');
    await wait(400);
    try {
      ctl.mode = 'act';
      sfx('whistle');
      await host('pl_hello');
      await say('kiki', 'pl_kiki');
      await host('pl_later');
      await lost();
      await dial();
      await wallet();
      if (anyHard) await secret();
      await siren();
      await prints();
      await host('dn_police');
      recordHabit(kids, 'police');
      await giveReward({ root, kids, reward: 'police', series: HOST, say: host });
      await host('pl_mission');
      ctl.mode = 'done';
      if (ctl.timeUp) ctl.goodbye();
    } catch (e) {
      if (e.message !== 'scene-closed') throw e;
    }
  })();
  return ctl.api;
}
