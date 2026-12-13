// 溪頭大學池（山區，12/13 John 提出）：小猴子跳跳帶路，奇奇陪著。坐噗噗的車來（地圖第一次是汽車場景）。
// 山上冷穿外套 → 晨霧把竹橋藏起來，手指撥開霧 → 找水裡竹橋的倒影 → 池邊規矩（奇奇想丟石頭；水邊牽大人的手；6 歲：不餵魚）
// → 竹拱橋排隊一個一個走、扶著欄杆（奇奇在橋上跳要提醒；6 歲：不停在橋中間擋人）
// → 空中走廊（8 層樓高：扶欄杆慢慢走、怕高看遠方）→ 安靜聽，找白耳畫眉、冠羽畫眉、赤腹松鼠 → 銀杏葉（照現實季節），撿落葉不摘花
import { el, $, $$, wait, burst, centerOf } from '../core/dom.js';
import { sfx, playMusic } from '../core/audio.js';
import { speak } from '../core/voice.js';
import { phase, now } from '../core/clock.js';
import { turnsOn, setTurn, inTurnOrder } from '../core/turns.js';
import {
  xitouBack, skywalkBack, bridgePoint, ginkgoSeason, ginkgoLeaf, leafCard,
  FOG, FOG_SPOTS, STONE, HAND, SKY_CRITTERS, CRITTER_SPOTS, LEAVES, XT,
} from '../art/xitou.js';
import { makeScene, charDiv } from './party.js';
import { pickCard, tapOne, tapEach, hardNow, giveReward, moveTo, kidNode } from './kit.js';

const HOST = 'tiaotiao';
const KID_X = (i) => 200 + i * 130;   // 一開始站在近岸（kidNode 的 x 是左邊）
const KID_FOOT = 880;

export function mountXitou(stage, { profile, onExit }) {
  const kids = profile.members;
  const ph = phase();
  const season = ginkgoSeason(now().getMonth() + 1);
  const inner = `
    <div class="xt-sky">${skywalkBack(ph)}
      <div class="xt-ginkgo">${[[300, 600], [520, 610], [880, 604], [1040, 612]].map(([x, y], i) => `<span style="left:${x}px;top:${y - 40}px;transform:rotate(${i * 37 - 40}deg)">${ginkgoLeaf(season, 54)}</span>`).join('')}</div>
    </div>
    <div class="kt-things">
      ${Object.entries(CRITTER_SPOTS).map(([k, [x, y]]) => `<button class="kt-thing xt-critter" data-k="${k}" style="left:${x}px;top:${y}px">${SKY_CRITTERS[k]}<span class="xt-leaves">${LEAVES}</span></button>`).join('')}
      <button class="kt-thing xt-refl" style="left:380px;top:612px;width:440px;height:150px" aria-label="倒影"></button>
      ${FOG_SPOTS.map(([x, y], i) => `<button class="kt-thing xt-fog" data-i="${i}" style="left:${x - 210}px;top:${y - 100}px">${FOG}</button>`).join('')}
    </div>
    ${charDiv('kiki', 340, 664, 0.5)}
    ${charDiv(HOST, 960, 590, 0.62)}
    ${kids.map((id, i) => kidNode(id, KID_X(i), KID_FOOT)).join('')}
    <div class="kt-cards hidden"></div>`;
  const ctl = makeScene(stage, profile, onExit, inner, HOST, { cls: `kit xitou season-${season}`, back: xitouBack(ph, season) });
  const { root, guard, pause } = ctl;
  const who = (id) => $(`.p-char[data-who="${id}"]`, root);
  const kidEl = (id) => $(`.kt-kid[data-id="${id}"]`, root);
  const say = async (id, line) => { guard(); await speak(id, line, { name: profile.name, who: profile.id, node: who(id) }); guard(); };
  const host = (line) => say(HOST, line);
  const box = $('.kt-cards', root);
  const call = () => ctl.call();
  const hard = () => hardNow(profile);
  const card = (right, wrongs, wrongLine) => pickCard(box, { right, wrongs, hard: hard(), call, onWrong: () => host(wrongLine), cleanups: ctl.cleanups });
  const tap = (node) => tapOne(node, { call, cleanups: ctl.cleanups });
  const tapKiki = async () => {
    const k = who('kiki');
    k.classList.add('glow-c');
    await ctl.tapOnce(k);
    guard();
    k.classList.remove('glow-c');
  };
  function thing(cls, html, [x, y]) {
    const n = el(`<button class="kt-thing ${cls}" style="left:${x}px;top:${y}px">${html}</button>`);
    $('.kt-things', root).appendChild(n);
    return n;
  }
  // 角色（.p-char）的腳底移到 [x, y]
  const charTo = (id, p, ms = 700) => moveTo(who(id), p, ms);
  // 小孩沿著竹橋走（t 從 a 到 b），腳踩在橋面上
  async function walkBridge(id, a, b, ms = 1400) {
    const n = kidEl(id);
    const steps = 6;
    for (let i = 1; i <= steps; i++) {
      const [x, y] = bridgePoint(a + ((b - a) * i) / steps);
      sfx('tap');
      await moveTo(n, [x, y + 6], ms / steps);
      guard();
    }
  }

  // 1. 山上冷：穿外套
  async function arrive() {
    await host('xt_hello');
    await host('xt_cold');
    await card(XT.jacket, [XT.tank], 'xt_cold_wrong');
    await host('xt_cold_ok');
  }

  // 2. 晨霧：手指把霧撥開 → 找竹橋的倒影
  async function fog() {
    root.classList.add('foggy');
    await host('xt_fog');
    const nodes = $$('.xt-fog', root);
    await tapEach(nodes, async (n) => {
      sfx('whoosh');
      n.classList.add('gone');
    }, { call, cleanups: ctl.cleanups, alive: () => ctl.alive });
    guard();
    root.classList.remove('foggy');
    sfx('sparkle');
    await host('xt_fog_ok');
    await host('xt_reflect');
    if (hard()) {
      await host('xt_reflect_q');
      await card(XT.refl_ok, [XT.refl_bad], 'xt_reflect_wrong');
    } else {
      await host('xt_reflect_tap');
      const r = $('.xt-refl', root);
      await tap(r);
      guard();
      const c = centerOf(r);
      burst(c.x, c.y, { n: 12, kind: 'star', spread: 160 });
    }
    root.classList.add('shimmer');
    await host('xt_reflect_ok');
  }

  // 3. 池邊規矩
  async function pond() {
    await charTo('kiki', [470, 820], 700);
    const stone = thing('xt-stone', STONE, [500, 700]);
    await say('kiki', 'xt_kiki_stone');
    await host('xt_stone_tap');
    await tapKiki();
    stone.classList.add('down');
    await say('kiki', 'xt_kiki_stone_sorry');
    stone.remove();
    await host('xt_edge_q');
    await card(XT.hold, [XT.run], 'xt_edge_wrong');
    await host('xt_edge_ok');
    if (hard()) {
      await host('xt_fish_q');
      await card(XT.eye, [XT.bread], 'xt_fish_wrong');
      await host('xt_fish_ok');
    }
  }

  // 4. 竹拱橋：排隊一個一個走、扶著欄杆；奇奇在橋上跳要提醒
  async function bridge() {
    await host('xt_bridge');
    if (hard()) {
      await host('xt_mid_q');
      await card(XT.go_on, [XT.stop_mid], 'xt_mid_wrong');
      await host('xt_mid_ok');
    }
    // 大家先排到橋頭（近岸左邊的步道上）
    await Promise.all(kids.map((id, i) => moveTo(kidEl(id), [300 - i * 110, 700 + i * 40], 900)));
    const hand = thing('xt-hand', HAND, [250, 470]);
    let kikiDone = false;
    const order = inTurnOrder(kids);
    for (let i = 0; i < order.length; i++) {
      const id = order[i];
      if (turnsOn()) setTurn(id);
      await host(i ? 'xt_bridge_next' : 'xt_bridge_go');
      await tap(hand);
      guard();
      hand.classList.add('hide');
      await walkBridge(id, 0, 0.5);
      if (!kikiDone) {
        kikiDone = true;
        // 奇奇跟在後面上橋，在橋上跳
        const [kx, ky] = bridgePoint(0.18);
        await charTo('kiki', [kx, ky + 4], 700);
        root.classList.add('shake');
        sfx('boing');
        await say('kiki', 'xt_kiki_jump');
        await host('xt_jump_tap');
        await tapKiki();
        root.classList.remove('shake');
        await say('kiki', 'xt_kiki_jump_sorry');
      }
      await walkBridge(id, 0.5, 1);
      await Promise.all([moveTo(kidEl(id), [940 - i * 130, 800], 700), i ? null : charTo('kiki', [800, 760], 1400)]);
      guard();
      hand.classList.remove('hide');
    }
    hand.remove();
    sfx('sparkle');
    await host('xt_bridge_ok');
  }

  // 5. 空中走廊：扶欄杆慢慢走、怕高看遠方 → 安靜聽，找樹上的小動物 → 銀杏葉
  async function skywalk() {
    sfx('whoosh');
    root.classList.add('sky');
    await Promise.all([
      ...kids.map((id, i) => moveTo(kidEl(id), [380 + i * 150, 600], 10)),
      charTo('kiki', [700, 600], 10),
      charTo(HOST, [900, 600], 10),
    ]);
    await pause(900);
    await host('xt_sky');
    await say('kiki', 'xt_kiki_scared');
    await host('xt_scared');
    await card(XT.slow, [XT.jump], 'xt_walk_wrong');
    await host('xt_walk_ok');
    await say('kiki', 'xt_kiki_brave');
    // 聽鳥叫
    await host('xt_listen');
    root.classList.add('quiet');
    sfx('bird');
    await pause(900);
    sfx('bird');
    await pause(700);
    root.classList.add('peek');
    await host('xt_look');
    await tapEach($$('.xt-critter', root), async (n) => {
      sfx(n.dataset.k === 'squirrel' ? 'squeak' : 'bird');
      n.classList.add('seen');
      const c = centerOf(n);
      burst(c.x, c.y, { n: 8, kind: 'star', spread: 80 });
      await host(`xt_see_${n.dataset.k}`).catch(() => {});
    }, { call, cleanups: ctl.cleanups, alive: () => ctl.alive });
    guard();
    root.classList.remove('quiet');
    await host('xt_look_ok');
    // 銀杏葉（照現實季節）
    root.classList.add('leaves');
    await host(`xt_leaf_${season}`);
    await host('xt_take_q');
    await card(leafCard(season), [XT.flower], 'xt_take_wrong');
    await host('xt_take_ok');
  }

  (async () => {
    playMusic('xitou');
    await wait(400);
    try {
      ctl.mode = 'act';
      await arrive();
      await fog();
      await pond();
      await bridge();
      await skywalk();
      sfx('fanfare');
      await host('dn_xitou');   // 說出做到了什麼
      await giveReward({ root, kids, reward: 'xitou', series: HOST, say: host });
      await host('xt_mission');
      ctl.mode = 'done';
      if (ctl.timeUp) ctl.goodbye();
    } catch (e) {
      if (e.message !== 'scene-closed') throw e;
    }
  })();
  return ctl.api;
}
