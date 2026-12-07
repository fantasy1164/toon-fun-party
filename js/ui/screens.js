// 開場、選人、休息／睡覺畫面、陳列櫃。
import { PROFILES, CHARACTERS } from '../config.js';
import { el, $, $$, onTap, wait, pick, burst, centerOf } from '../core/dom.js';
import { sfx, playMusic, stopMusic } from '../core/audio.js';
import { tgIcon } from '../art/together.js';
import { speak, hush, cheer } from '../core/voice.js';
import { opBack, CURTAIN_L, CURTAIN_R, START_STAR, logoSvg, DECOR, POPPER, opCast, OP_SND, confettiRain } from '../art/opening.js';
import { phase, now } from '../core/clock.js';
import * as weather from '../core/weather.js';
import * as fest from '../core/festival.js';
import { NIGHTCAP } from '../art/characters.js';
import { TREE_ICON } from '../art/xmas.js';
import { state, save, restUntil, isResting, canPlay } from '../core/store.js';
import { characterSvg, avatarSvg } from '../art/characters.js';
import { SERIES, itemSvg } from '../art/items.js';
import { cardHtml } from './stamps.js';
import { ensureInkFilter } from '../art/stamps.js';

const ICON = {
  play: `<svg viewBox="0 0 100 100" width="130" height="130"><path d="M34 20L82 50L34 80Z" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/></svg>`,
  home: `<svg viewBox="0 0 100 100" width="60" height="60"><path d="M50 14L12 48H24V84H42V60H58V84H76V48H88Z" fill="#ff7fa8"/></svg>`,
  cab: `<svg viewBox="0 0 100 100" width="62" height="62"><rect x="14" y="12" width="72" height="76" rx="10" fill="#b9824f"/><path d="M14 50H86" stroke="#8a5a2b" stroke-width="8"/><path d="M50 18l5 10l11 1l-8 8l2 11l-10-6l-10 6l2-11l-8-8l11-1Z" fill="#ffd34d"/><circle cx="36" cy="70" r="9" fill="#6cc7ea"/><circle cx="64" cy="70" r="9" fill="#ff7fa8"/></svg>`,
  close: `<svg viewBox="0 0 100 100" width="56" height="56"><path d="M24 24L76 76M76 24L24 76" stroke="#ff6b5c" stroke-width="14" stroke-linecap="round"/></svg>`,
  lock: `<svg viewBox="0 0 100 100" width="44" height="44"><rect x="24" y="44" width="52" height="40" rx="8" fill="#8a7a66"/><path d="M34 46V34a16 16 0 0 1 32 0V46" fill="none" stroke="#8a7a66" stroke-width="9"/></svg>`,
};
export { ICON };

// ---------- 開場：布幕關著，點中間的大星星拉開派對（瀏覽器規定要有觸碰才能出聲） ----------
export function showSplash(stage) {
  return new Promise((resolve) => {
    const node = el(`
      <div class="screen opening splash closed">
        <div class="op-back">${opBack()}</div>
        <div class="op-curtain l">${CURTAIN_L}</div><div class="op-curtain r">${CURTAIN_R}</div>
        <button class="op-start" aria-label="start">${START_STAR}</button>
      </div>`);
    stage.replaceChildren(node);
    let done = false;
    onTap(node, () => {
      if (done) return;
      done = true;
      resolve();
    });
  });
}

// ---------- 家長鎖：長按 3 秒 ----------
export function lockButton(onOpen) {
  const b = el(`<button class="round-btn lock" aria-label="parent">
    <svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42"/></svg>${ICON.lock}</button>`);
  let timer = null;
  const cancel = () => { clearTimeout(timer); timer = null; b.classList.remove('holding'); };
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    b.classList.add('holding');
    timer = setTimeout(() => { cancel(); onOpen(); }, 3000);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => b.addEventListener(t, cancel));
  return b;
}

// ---------- 選人（首頁派對）----------
// 打開 app 第一次：布幕拉開 → 小朋友喊「明星總動員！歡樂派對！耶！」→ 派對布置一樣一樣彈出來
// → 十位明星一位一位進場 → 奇奇歡迎 → 三個頭像飄上來。點畫面可以跳過。
// 之後回到首頁（休息完、從房子回來）：短版，布置和明星都在，奇奇說一句。
let introDone = false;
// 頭像上的休息標示：月亮＋小時鐘（黃色是還要休息多久，跟休息畫面一樣從現在的長針開始）
function restTag(id) {
  const ids = id === 'both' ? ['yh', 'xz'].filter((k) => isResting(k)) : [id];
  const end = Math.max(...ids.map((k) => restUntil(k)));
  const t = now();
  const a0 = (t.getMinutes() + t.getSeconds() / 60) * 6;
  const span = Math.min(359.99, Math.max(0, (end - Date.now()) / 3600000) * 360);
  const pt = (deg, r = 30) => { const a = (deg - 90) * Math.PI / 180; return `${(40 + r * Math.cos(a)).toFixed(1)} ${(40 + r * Math.sin(a)).toFixed(1)}`; };
  const pie = span >= 359.9 ? '<circle cx="40" cy="40" r="30" fill="#ffd34d"/>'
    : `<path d="M40 40L${pt(a0)}A30 30 0 ${span > 180 ? 1 : 0} 1 ${pt(a0 + span)}Z" fill="#ffd34d"/>`;
  return `<svg viewBox="0 0 80 80" width="96" height="96"><circle cx="40" cy="40" r="37" fill="#fff" stroke="#e0a800" stroke-width="5"/>${pie}
    <path d="M40 40L${pt(a0, 27)}" stroke="#7a5230" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="40" r="4" fill="#7a5230"/></svg>
    <svg class="moon" viewBox="0 0 60 60" width="70" height="70"><path d="M40 8A24 24 0 1 0 52 40A19 19 0 1 1 40 8Z" fill="#ffe27a" stroke="#c9a227" stroke-width="3"/><text x="40" y="26" font-size="15" font-weight="900" fill="#5a6bd8">z</text><text x="48" y="14" font-size="11" font-weight="900" fill="#5a6bd8">z</text></svg>`;
}

export function showProfiles(stage, { onParent }) {
  return new Promise((resolve) => {
    const full = !introDone;
    introDone = true;
    const node = el(`
      <div class="screen opening profiles ${full ? 'closed intro' : 'quick'}">
        <div class="op-back">${opBack()}</div>
        <div class="op-rain">${confettiRain()}</div>
        ${DECOR.map((d, i) => `<div class="op-decor ${d.cls}" data-i="${i}" style="left:${d.pos[0]}px;top:${d.pos[1]}px;width:${d.pos[2]}px;height:${d.pos[3]}px">${d.svg}</div>`).join('')}
        <div class="op-logo">${logoSvg()}</div>
        <div class="op-popper l">${POPPER(false)}</div><div class="op-popper r">${POPPER(true)}</div>
        <div class="op-cast">${opCast()}</div>
        <button class="who" data-id="yh">${avatarSvg('yh')}</button>
        <button class="who" data-id="both">${avatarSvg('both')}</button>
        <button class="who" data-id="xz">${avatarSvg('xz')}</button>
        <div class="op-curtain l">${CURTAIN_L}</div><div class="op-curtain r">${CURTAIN_R}</div>
      </div>`);
    node.appendChild(lockButton(onParent));
    stage.replaceChildren(node);
    playMusic('opening');
    let chosen = false;
    let skipped = !full;
    const alive = () => !chosen && node.isConnected;
    const kiki = () => $('.op-char[data-id="kiki"] .op-dance', node);
    const popAt = (n, k = 'star', count = 14) => { const c = centerOf(n); burst(c.x, c.y, { n: count, kind: k, spread: 170 }); };
    // 跳過：全部直接到位
    const finish = () => {
      skipped = true;
      hush();
      node.classList.remove('closed');
      node.classList.add('logo-on', 'avs-on');
      $$('.op-decor, .op-char', node).forEach((n) => n.classList.add('in'));
    };
    // 11/30：休息各自算。在休息的人（一起玩：有人在休息）頭像變灰、蓋上月亮和小時鐘，點了奇奇說在休息
    const markRest = () => {
      if (!node.isConnected) { clearInterval(restTimer); return; }
      node.querySelectorAll('.who').forEach((b) => {
        const id = b.dataset.id;
        const off = !canPlay(id);
        b.classList.toggle('resting', off);
        b.querySelector('.rest-tag')?.remove();
        if (off) b.insertAdjacentHTML('beforeend', `<span class="rest-tag">${restTag(id)}</span>`);
      });
    };
    markRest();
    const restTimer = setInterval(markRest, 5000);
    node.querySelectorAll('.who').forEach((b) => onTap(b, async () => {
      if (chosen || !node.classList.contains('avs-on')) return;
      if (!canPlay(b.dataset.id)) {
        sfx('snore');
        const id = b.dataset.id;
        const one = id === 'both' ? ['yh', 'xz'].find((k) => isResting(k)) : id;
        if (id === 'both') speak('kiki', 'pk_rest_both', { name: PROFILES[one].name, who: one });
        else speak('kiki', 'pk_rest', { name: PROFILES[id].name, who: id });
        return;
      }
      chosen = true;
      clearInterval(restTimer);
      hush();
      b.classList.add('chosen');
      sfx('fanfare');
      popAt(b, 'star', 12);
      await wait(700);
      resolve(PROFILES[b.dataset.id]);
    }));
    onTap(node, () => { if (!skipped) finish(); });

    (async () => {
      if (!full) {
        node.classList.add('logo-on');
        $$('.op-decor', node).forEach((n) => n.classList.add('in'));
        $$('.op-char', node).forEach((n, i) => setTimeout(() => n.classList.add('in'), i * 60));
        await wait(500);
        node.classList.add('avs-on');
        if (!alive()) return;
        await speak(pick(['kidgirl', 'kidboy']), 'op_go');
        if (alive()) await speak('kiki', pick(['op_again1', 'op_again2', 'op_again3']), { node: kiki() });
        return;
      }
      // 1. 拉開布幕
      await wait(150);
      sfx('whoosh');
      node.classList.remove('closed');
      await wait(900);
      if (skipped || !alive()) return;
      // 2. 標題一個字一個字跳出來，小朋友大喊
      node.classList.add('logo-on');
      sfx('sparkle');
      await speak('kidgirl', 'op_title1');
      if (skipped || !alive()) return;
      await speak('kidboy', 'op_title2');
      if (skipped || !alive()) return;
      cheer('kidgirl', 'op_yeah');
      cheer('kidboy', 'op_yeah');
      $$('.op-popper', node).forEach((p) => { p.classList.add('fire'); popAt(p, 'star', 22); });
      sfx('pop');
      await wait(700);
      // 3. 派對布置一樣一樣彈出來
      for (const d of $$('.op-decor', node)) {
        if (skipped || !alive()) return;
        d.classList.add('in');
        sfx('pop');
        popAt(d, 'star', 6);
        await wait(190);
      }
      // 4. 明星一位一位進場
      for (const c of $$('.op-char', node)) {
        if (skipped || !alive()) return;
        c.classList.add('in');
        sfx(OP_SND[c.dataset.id] || 'pop');
        await wait(300);
      }
      await wait(400);
      if (skipped || !alive()) return;
      // 5. 奇奇歡迎，頭像飄上來
      node.classList.add('avs-on');
      skipped = true;
      await speak('kiki', 'op_welcome', { node: kiki() });
    })();
  });
}

// ---------- 休息／睡覺 ----------
// 休息時鐘（11/28 John：要顯示現在的真實時間）：指針是現在幾點幾分；
// 黃色扇形從長針開始，到休息結束的位置，長針走到黃色的尾巴就可以再玩（像計時器，小孩不用看懂數字）
function restRing() {
  const t = now();
  const m = t.getMinutes() + t.getSeconds() / 60;
  const h = (t.getHours() % 12) + m / 60;
  // 兩個人都在休息才會看到這個畫面：先休息好的那個人就可以玩了
  const leftMs = Math.max(0, Math.min(restUntil('yh'), restUntil('xz')) - Date.now());
  const span = Math.min(359.99, (leftMs / 3600000) * 360);
  const R = 74;
  const pt = (deg, r = R) => {
    const a = (deg - 90) * Math.PI / 180;
    return `${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`;
  };
  const a0 = m * 6;
  const pie = span < 0.5 ? '' : span >= 359.9
    ? `<circle cx="100" cy="100" r="${R}" fill="#ffd34d"/>`
    : `<path d="M100 100L${pt(a0)}A${R} ${R} 0 ${span > 180 ? 1 : 0} 1 ${pt(a0 + span)}Z" fill="#ffd34d"/>`;
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const big = i % 5 === 0;
    return `<path d="M${pt(i * 6, 86)}L${pt(i * 6, big ? 76 : 81)}" stroke="#7a5230" stroke-width="${big ? 4 : 1.5}" stroke-linecap="round"/>`;
  }).join('');
  const nums = Array.from({ length: 12 }, (_, i) => {
    const n = i + 1;
    const [x, y] = pt(n * 30, 64).split(' ');
    return `<text x="${x}" y="${y}" dy=".35em" text-anchor="middle" font-size="17" font-weight="800" fill="#5a3a1c">${n}</text>`;
  }).join('');
  return `<svg class="rest-ring" viewBox="0 0 200 200" width="230" height="230">
    <circle cx="100" cy="100" r="96" fill="#fff" stroke="#e0a800" stroke-width="7"/>
    ${pie}${ticks}${nums}
    <path d="M100 100L${pt(h * 30, 44)}" stroke="#5a3a1c" stroke-width="9" stroke-linecap="round"/>
    <path d="M100 100L${pt(a0, 70)}" stroke="#7a5230" stroke-width="5.5" stroke-linecap="round"/>
    <circle cx="100" cy="100" r="8" fill="#5a3a1c"/></svg>`;
}

// 角色下班：白天天氣好就在公園玩；晚上或下雨在客廳沙發休息。角色是醒著的。
function restArt(ph) {
  const outside = ph !== 'night' && !['rain', 'storm'].includes(weather.current().kind);
  if (outside) {
    const skyTop = ph === 'dusk' ? '#ff9f6b' : ph === 'dawn' ? '#ffb38a' : '#6ec6ff';
    return { cls: 'park', svg: `
      <defs><linearGradient id="rsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset="1" stop-color="#e6f7ff"/></linearGradient></defs>
      <rect width="1200" height="900" fill="url(#rsky)"/>
      <circle class="sun" cx="980" cy="150" r="60" fill="#ffd34d"/>
      <g class="cloud" fill="#fff"><ellipse cx="260" cy="130" rx="70" ry="28"/><ellipse cx="300" cy="112" rx="44" ry="30"/></g>
      <path d="M0 560Q300 500 600 540T1200 520V900H0Z" fill="#8fd67a"/>
      <rect x="120" y="360" width="30" height="220" fill="#8a5a2b"/><circle cx="135" cy="330" r="110" fill="#4caf50"/><circle cx="80" cy="380" r="60" fill="#43a047"/>
      <g transform="translate(860 330)"><rect x="0" y="0" width="16" height="250" fill="#e5484d"/><rect x="90" y="0" width="16" height="250" fill="#e5484d"/>
        ${[40, 90, 140, 190].map((y) => `<rect x="0" y="${y}" width="106" height="10" fill="#e5484d"/>`).join('')}
        <path d="M106 10L300 240H270L96 40Z" fill="#ffd34d"/></g>
      ${characterSvg('kiki', { x: 380, y: 430, s: 1.0 })}
      ${characterSvg('dudu', { x: 600, y: 440, s: 0.95 })}` };
  }
  return { cls: 'lounge', svg: `
    <rect width="1200" height="900" fill="${ph === 'night' ? '#3b3f6b' : '#f7dcc0'}"/>
    <rect y="680" width="1200" height="220" fill="${ph === 'night' ? '#2c2f55' : '#c8915a'}"/>
    <rect x="80" y="80" width="260" height="200" rx="16" fill="${ph === 'night' ? '#16224f' : '#9fb3c8'}" stroke="#fff" stroke-width="12"/>
    <path d="M210 80V280M80 180H340" stroke="#fff" stroke-width="8"/>
    <circle cx="1040" cy="300" r="70" fill="#ffd34d" opacity=".35"/><path d="M1000 320H1080L1060 250H1020Z" fill="#ffe9a8"/><rect x="1034" y="320" width="12" height="300" fill="#7a5230"/>
    <rect x="220" y="470" width="760" height="230" rx="60" fill="#e5734f"/><rect x="260" y="420" width="680" height="140" rx="50" fill="#f08a6a"/>
    ${characterSvg('dudu', { x: 300, y: 330, s: 0.95 })}
    ${characterSvg('kiki', { x: 640, y: 330, s: 0.95 })}
    <rect x="460" y="560" width="120" height="80" rx="8" fill="#5fc3e8" transform="rotate(-8 520 600)"/>` };
}

// 起床後到 21:00：睡覺／休息畫面右下角有英文複習的入口（棉棉＋ABC）
function englishEntry(node, onEnglish) {
  if (!onEnglish) return;
  const b = el(`<button class="round-btn en-entry">${tgIcon('abc', 150)}<div class="mini"><svg viewBox="-40 -20 320 360">${characterSvg('mian')}</svg></div></button>`);
  node.appendChild(b);
  onTap(b, (e) => { e?.stopPropagation?.(); sfx('tap'); onEnglish(); });
}

export function showClosed(stage, { reason, onParent, onEnglish = null }) {
  const ph = phase();
  if (reason === 'rest') return showRest(stage, { onParent, ph, onEnglish });
  const eveNight = fest.isDecember() && fest.day() === 24;
  const stars = Array.from({ length: 14 }, (_, i) =>
    `<circle class="star" style="animation-delay:${(i % 5) * 0.3}s" cx="${80 + (i * 83) % 1080}" cy="${60 + (i * 137) % 360}" r="${3 + (i % 3)}" fill="#fff"/>`).join('');
  const node = el(`
    <div class="screen closed asleep">
      <svg class="art" viewBox="0 0 1200 900">
        ${stars}<circle cx="980" cy="170" r="70" fill="#fff6c8"/><circle cx="1012" cy="150" r="62" fill="#17255e"/>
        <rect y="640" width="1200" height="260" fill="#16224f"/>
        ${characterSvg('dudu', { x: 250, y: 420, s: 1.2, extra: eveNight ? NIGHTCAP.dudu : '' })}
        ${characterSvg('kiki', { x: 660, y: 420, s: 1.2, extra: eveNight ? NIGHTCAP.kiki : '' })}
      </svg>
      ${fest.isDecember() && fest.day() <= 25 ? `<div class="closed-tree">${TREE_ICON}</div>` : ''}
    </div>`);
  node.appendChild(lockButton(onParent));
  englishEntry(node, onEnglish);
  stage.replaceChildren(node);
  stopMusic();
  let last = 0;
  onTap(node, () => {
    const t = Date.now();
    if (t - last < 5000) return;
    last = t;
    sfx('snore');
    // 嘟嘟那句有叫名字（妍卉、向澤也去睡覺吧），要用兩個人的名字版本，不然找不到語音檔（12/07）
    speak(pick(['dudu', 'kiki']), eveNight ? 'sleeping_eve' : 'sleeping', { name: PROFILES.both.name, who: 'both' });
  });
  return node;
}

// 角色下班休息中：角色醒著在玩或休息，右上角的餅乾越來越小，吃完就可以再玩
function showRest(stage, { onParent, ph, onEnglish = null }) {
  const art = restArt(ph);
  const node = el(`
    <div class="screen closed resting ${art.cls}">
      <svg class="art" viewBox="0 0 1200 900">${art.svg}</svg>
      <div class="rest-clock">${restRing()}</div>
      ${fest.isDecember() && fest.day() <= 25 ? `<div class="closed-tree">${TREE_ICON}</div>` : ''}
    </div>`);
  node.appendChild(lockButton(onParent));
  englishEntry(node, onEnglish);
  stage.replaceChildren(node);
  stopMusic();
  const tick = setInterval(() => {
    if (!node.isConnected) { clearInterval(tick); return; }
    $('.rest-clock', node).innerHTML = restRing();
  }, 5000);
  let last = 0;
  onTap(node, () => {
    const t = Date.now();
    if (t - last < 5000) return;
    last = t;
    sfx('tap');
    speak(pick(['dudu', 'kiki']), art.cls === 'park' && weather.niceOutside(ph) ? 'resting_sunny' : 'resting', { name: PROFILES.both.name, who: 'both' });
  });
  return node;
}

// ---------- 陳列櫃 ----------
// 陳列櫃（11/30 改版）：獎品太多放不下 → 一個角色一頁。
// 左邊（兩人時在中間）一排角色頭像當分頁，點誰就看誰的那一系列；
// 還沒拿到的顯示灰色剪影，收集滿一整套分頁上會有金星星。
const FACE_VB = { dudu: '20 10 200 200', kiki: '20 10 200 200' };
function cabTabs() {
  const chars = ['dudu', 'kiki', 'bobo', 'mian', 'gugu', 'pupu', 'doudou', 'tiaotiao', 'yuanyuan', 'lili', 'yongyong', 'gaogao', 'sensen', 'lulu', 'banban'];
  const tabs = chars.filter((c) => SERIES[c]).map((c) => ({ key: c, items: SERIES[c], icon: `<svg viewBox="${FACE_VB[c] || '20 10 200 200'}" width="64" height="64">${characterSvg(c)}</svg>` }));
  const it = (id) => itemSvg(id, 60);
  tabs.push({ key: 'plush', items: SERIES.plush, icon: it('zp_panda') });
  tabs.push({ key: 'fig', items: Object.keys(SERIES).filter((k) => k.startsWith('fig_')).flatMap((k) => SERIES[k]), icon: it('fig_beluga') });
  // 節日、生日卡：拿到過才出現（不先劇透）
  tabs.push({ key: 'newyear', items: SERIES.newyear, icon: it('ny_lantern'), seasonal: true });
  tabs.push({ key: 'special', items: SERIES.special, icon: it('xmas_globe'), seasonal: true });
  return tabs;
}

export function openCabinet(root, memberIds) {
  ensureInkFilter();
  const two = memberIds.length > 1;
  const owns = (id, item) => (state.profiles[id].collection[item] || 0) > 0;
  const tabs = cabTabs();
  // 生日卡、其他不在系列裡的東西（例如兄弟姊妹做的卡片）
  const known = new Set(tabs.flatMap((t) => t.items));
  const extra = [...new Set(memberIds.flatMap((id) => Object.keys(state.profiles[id].collection).filter((k) => owns(id, k) && !known.has(k))))];
  if (extra.length) tabs.push({ key: 'cards', items: extra, icon: itemSvg(extra[0], 60), seasonal: true, ownedOnly: true });
  const shown = tabs.filter((t) => !t.seasonal || memberIds.some((id) => t.items.some((x) => owns(id, x))));
  // 先翻到最新拿到的那一系列
  const last = memberIds.map((id) => state.profiles[id].lastItem).find(Boolean);
  let cur = shown.find((t) => last && t.items.includes(last)) || shown[0];

  const full = (t) => memberIds.every((id) => t.items.every((x) => owns(id, x)));
  const railHtml = () => shown.map((t) => `<button class="cab-tab${t === cur ? ' on' : ''}${full(t) ? ' full' : ''}" data-k="${t.key}">${t.icon}</button>`).join('');
  const unitHtml = (id) => {
    const col = state.profiles[id].collection;
    const list = cur.ownedOnly ? cur.items.filter((x) => owns(id, x)) : cur.items;
    const lastMine = state.profiles[id].lastItem;
    const slots = list.map((item) => {
      const n = col[item] || 0;
      const dots = n > 1 ? `<span class="dots">${'<i></i>'.repeat(Math.min(n, 5))}</span>` : '';
      return `<button class="slot ${n ? 'have' : 'empty'}${item === lastMine ? ' new' : ''}" data-item="${item}"><div class="thing">${itemSvg(item, 96)}</div>${dots}</button>`;
    }).join('');
    const card = state.profiles[id].stamp ? `<div class="card-row">${cardHtml(id, two ? 17 : 40)}</div>` : '';
    const cols = list.length > 6 ? (two ? 3 : 4) : 3;
    return `<div class="unit" data-id="${id}"><div class="u-head"><div class="owner">${avatarSvg(id, 96)}</div>${card}</div>
      <div class="shelf n${list.length > 6 ? 'm' : 's'}" style="--cols:${cols}">${slots}</div></div>`;
  };
  const units = () => memberIds.map(unitHtml);
  const body = () => {
    const u = units();
    const rail = `<div class="cab-rail">${railHtml()}</div>`;
    return two ? `${u[0]}${rail}${u[1]}` : `${rail}${u[0]}`;
  };
  save();
  const node = el(`<div class="cabinet ${two ? 'two' : 'one'}"><div class="cab-body">${body()}</div><button class="round-btn close">${ICON.close}</button></div>`);
  root.appendChild(node);
  sfx('whoosh');
  const close = () => { sfx('tap'); node.remove(); };
  onTap($('.close', node), close);
  // 點櫃子以外的地方也可以關
  node.addEventListener('pointerdown', (e) => { if (e.target === node) close(); });
  // 換分頁、點收藏品跳一下
  $('.cab-body', node).addEventListener('pointerdown', (e) => {
    const tab = e.target.closest('.cab-tab');
    if (tab) {
      const t = shown.find((x) => x.key === tab.dataset.k);
      if (!t || t === cur) return;
      cur = t;
      sfx('pop');
      $('.cab-body', node).innerHTML = body();
      return;
    }
    const slot = e.target.closest('.slot.have');
    if (slot) {
      sfx('sparkle');
      slot.classList.remove('hop');
      void slot.offsetWidth;
      slot.classList.add('hop');
    }
  });
  return node;
}
