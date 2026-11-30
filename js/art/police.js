// 警察局（11/30）：服務台、牆上的警徽和佈告欄、大窗戶外面的路；電話（110／119）、圖卡、印泥和指紋卡、路上的警車。
// 人物都是通用小人（不畫真人）。舞台 1200x900。

const kidFig = (x, y, { c = '#ff7aa8', s = 1, extra = '' } = {}) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 4Q-10 26 -8 30H8Q10 26 9 4Q0 -1 -9 4Z" fill="${c}"/>
  <circle cx="0" cy="-8" r="10" fill="#ffd9b8"/><path d="M-10 -10Q-8 -20 0 -19Q9 -20 10 -10Q4 -15 -10 -10Z" fill="#3a2a22"/><circle cx="-3.5" cy="-8" r="1.4" fill="#3a2a22"/><circle cx="3.5" cy="-8" r="1.4" fill="#3a2a22"/>${extra}</g>`;
const adult = (x, y, { c = '#7a8a9a', s = 1, cap = '' } = {}) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 6Q-13 40 -10 46H10Q13 40 12 6Q0 0 -12 6Z" fill="${c}"/><rect x="-9" y="44" width="7" height="14" fill="#3a3f4a"/><rect x="2" y="44" width="7" height="14" fill="#3a3f4a"/>
  <circle cx="0" cy="-8" r="12" fill="#ffd9b8"/><path d="M-12 -10Q-10 -22 0 -21Q11 -22 12 -10Q5 -16 -12 -10Z" fill="#5a4030"/><circle cx="-4" cy="-8" r="1.5" fill="#3a2a22"/><circle cx="4" cy="-8" r="1.5" fill="#3a2a22"/>${cap}</g>`;
const policeCap = '<path d="M-13 -14Q0 -28 13 -14Z" fill="#1f2f55"/><rect x="-14" y="-15" width="28" height="4" rx="2" fill="#141e38"/><circle cx="0" cy="-20" r="2.5" fill="#ffd34d"/>';
const xMark = (x, y, r = 14) => `<g stroke="#e5484d" stroke-width="6" stroke-linecap="round"><path d="M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}"/></g>`;
const shield = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -22L20 -14V2Q20 18 0 26Q-20 18 -20 2V-14Z" fill="#2b4c9b"/><path d="M0 -10l4 8h9l-7 5l3 9l-9 -5l-9 5l3 -9l-7 -5h9z" fill="#ffd34d"/></g>`;
const flame = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -24Q18 -6 12 10Q8 20 0 20Q-8 20 -12 10Q-18 -6 0 -24Z" fill="#ff6b3d"/><path d="M0 -4Q8 4 5 12Q3 16 0 16Q-3 16 -5 12Q-8 4 0 -4Z" fill="#ffd34d"/></g>`;
const candy = (x, y) => `<g transform="translate(${x} ${y})"><circle r="7" fill="#ff7aa8"/><path d="M-7 0L-14 -5V5Z M7 0L14 -5V5Z" fill="#ffb3c7"/><path d="M-3 -4Q0 0 3 -4" stroke="#fff" stroke-width="1.5" fill="none"/></g>`;
const wallet = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-22" y="-14" width="44" height="30" rx="6" fill="#a0673a"/><path d="M-22 -4H22" stroke="#7a4a22" stroke-width="3"/><rect x="8" y="-2" width="14" height="10" rx="3" fill="#7a4a22"/><circle cx="15" cy="3" r="2" fill="#ffd34d"/></g>`;

export function policeBack(ph) {
  const n = ph === 'night' || ph === 'dusk';
  return `<svg viewBox="0 0 1200 900">
    <rect width="1200" height="900" fill="${n ? '#2c3450' : '#e8eef6'}"/>
    <rect y="0" width="1200" height="80" fill="#2b4c9b"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 100}" y="64" width="50" height="16" fill="#fff"/>`).join('')}
    <!-- 牆上的大警徽 -->
    <g transform="translate(600 170)"><path d="M0 -70L64 -46V4Q64 56 0 84Q-64 56 -64 4V-46Z" fill="#ffd34d" stroke="#c9a227" stroke-width="8"/><path d="M0 -36l12 24h26l-21 16l8 26l-25 -15l-25 15l8 -26l-21 -16h26z" fill="#2b4c9b"/></g>
    <!-- 大窗戶：外面的路（斑馬線） -->
    <rect x="60" y="120" width="360" height="250" rx="14" fill="${n ? '#18224a' : '#bfe6fb'}" stroke="#fff" stroke-width="12"/>
    <rect x="66" y="300" width="348" height="64" fill="${n ? '#3a3f52' : '#8d939e'}"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${150 + i * 26}" y="306" width="14" height="52" fill="#fff"/>`).join('')}
    <path d="M240 120V370M60 245H420" stroke="#fff" stroke-width="8"/>
    <!-- 佈告欄 -->
    <rect x="800" y="130" width="300" height="200" rx="10" fill="#c9905a" stroke="#8a5a2b" stroke-width="8"/>
    <rect x="826" y="152" width="110" height="74" fill="#fff"/><g transform="translate(881 189)">${shield(0, 0, 1)}</g>
    <rect x="960" y="152" width="116" height="74" fill="#fff6c8"/><path d="M972 170h92M972 186h80M972 202h88" stroke="#c9b28a" stroke-width="5"/>
    <rect x="826" y="242" width="250" height="70" fill="#fff"/><g transform="translate(870 286)">${kidFig(0, 0, { s: 1.1 })}</g><path d="M904 262h150M904 280h120M904 298h140" stroke="#c9d0d6" stroke-width="5"/>
    <rect y="620" width="1200" height="280" fill="${n ? '#3c4460' : '#cfd8e4'}"/><path d="M0 620H1200" stroke="#2b4c9b" stroke-width="8"/>
    <!-- 服務台 -->
    <rect x="700" y="470" width="480" height="170" rx="16" fill="#2b4c9b"/><rect x="700" y="470" width="480" height="26" rx="12" fill="#1f2f55"/>
    <g transform="translate(940 560)">${shield(0, 0, 1.3)}</g>
  </svg>`;
}

// 電話：110（藍色、警徽）、119（紅色、火焰）兩個大按鈕
export const PHONE = `<svg viewBox="0 0 300 380" width="300" height="380"><rect x="10" y="10" width="280" height="360" rx="34" fill="#3a3f4a"/><rect x="30" y="34" width="240" height="70" rx="12" fill="#cfe8d8"/>
  <text class="pl-num" x="150" y="84" text-anchor="middle" font-size="44" font-weight="800" fill="#1f3a2a"></text></svg>`;
export function dialBtn(num) {
  const police = num === '110';
  return `<svg viewBox="0 0 120 150" width="120" height="150"><rect x="4" y="4" width="112" height="142" rx="22" fill="${police ? '#2b4c9b' : '#e5383b'}"/>
    <g transform="translate(60 54)">${police ? shield(0, 0, 1.3) : '<g transform="scale(1.4)"><path d="M0 -24Q18 -6 12 10Q8 20 0 20Q-8 20 -12 10Q-18 -6 0 -24Z" fill="#ffd34d"/><path d="M0 -4Q8 4 5 12Q3 16 0 16Q-3 16 -5 12Q-8 4 0 -4Z" fill="#fff"/></g>'}</g>
    <text x="60" y="130" text-anchor="middle" font-size="34" font-weight="900" fill="#fff">${num}</text></svg>`;
}

// 狀況大圖（110／119 要打哪一個）
export const CASE = {
  fire: `<svg viewBox="0 0 200 160" width="300" height="240"><rect width="200" height="160" rx="18" fill="#ffe8d8"/><path d="M50 70L100 30L150 70Z" fill="#c0504d"/><rect x="60" y="70" width="80" height="64" fill="#f4a582"/><rect x="88" y="100" width="24" height="34" fill="#8a5a2b"/>${flame(76, 76, 1.2)}${flame(126, 64, 1.5)}${flame(108, 40, 1)}<path d="M120 22q10 -12 20 0q10 -12 20 0" stroke="#9aa0aa" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`,
  hurt: `<svg viewBox="0 0 200 160" width="300" height="240"><rect width="200" height="160" rx="18" fill="#fff0f0"/><rect y="118" width="200" height="42" fill="#c8bcb4"/>${kidFig(90, 98, { s: 2, c: '#5b8def' })}<path d="M72 132q8 -6 16 0" stroke="#e5484d" stroke-width="5" fill="none"/><circle cx="84" cy="136" r="5" fill="#e5484d"/><g transform="translate(150 50)"><rect x="-10" y="-26" width="20" height="52" rx="4" fill="#e5484d"/><rect x="-26" y="-10" width="52" height="20" rx="4" fill="#e5484d"/></g><path d="M100 70l6 -6M108 74l8 -2" stroke="#5ab4f0" stroke-width="3"/></svg>`,
  lost: `<svg viewBox="0 0 200 160" width="300" height="240"><rect width="200" height="160" rx="18" fill="#eef4ff"/><rect y="118" width="200" height="42" fill="#d8d2c4"/>${[[30, 110], [170, 112], [150, 104]].map(([x, y]) => adult(x, y, { s: 1, c: '#b8c0cc' })).join('')}${kidFig(96, 100, { s: 2, c: '#ff7aa8' })}<path d="M90 86l-4 10M102 86l4 10" stroke="#5ab4f0" stroke-width="3" stroke-linecap="round"/><text x="128" y="62" font-size="34" font-weight="900" fill="#5a6bd8">?</text></svg>`,
};

// 圖卡（viewBox 0 0 100 100）
export const PL = {
  stay: `<rect width="100" height="100" rx="12" fill="#e8f8e0"/>${kidFig(50, 54, { s: 2.2, c: '#5b8def' })}<ellipse cx="50" cy="94" rx="26" ry="5" fill="#4caf50" opacity=".5"/><path d="M14 30h10M14 40h10M76 30h10M76 40h10" stroke="#4caf50" stroke-width="4" stroke-linecap="round"/>`,
  run: `<rect width="100" height="100" rx="12" fill="#fff0e8"/><g transform="rotate(14 50 60)">${kidFig(50, 54, { s: 2.2, c: '#5b8def' })}</g><path d="M10 40h18M6 54h18M12 68h18" stroke="#ff8a3d" stroke-width="4" stroke-linecap="round"/>${xMark(80, 22, 10)}`,
  police: `<rect width="100" height="100" rx="12" fill="#e8eeff"/>${adult(36, 40, { s: 1.6, c: '#2b4c9b', cap: policeCap })}${kidFig(74, 64, { s: 1.4, c: '#ff7aa8' })}`,
  clerk: `<rect width="100" height="100" rx="12" fill="#fff8e0"/>${adult(36, 40, { s: 1.6, c: '#3fbf7f' })}<rect x="40" y="54" width="10" height="7" rx="2" fill="#fff"/>${kidFig(74, 64, { s: 1.4, c: '#ff7aa8' })}`,
  stranger: `<rect width="100" height="100" rx="12" fill="#f0ecf4"/>${adult(36, 40, { s: 1.6, c: '#7a6a8a' })}${candy(58, 56)}${kidFig(78, 64, { s: 1.3, c: '#ff7aa8' })}<path d="M58 40l22 4" stroke="#7a6a8a" stroke-width="3" stroke-dasharray="3 3"/>${xMark(80, 18, 9)}`,
  give: `<rect width="100" height="100" rx="12" fill="#e8eeff"/>${adult(68, 40, { s: 1.6, c: '#2b4c9b', cap: policeCap })}${kidFig(28, 64, { s: 1.4, c: '#ff7aa8' })}${wallet(48, 58, 0.6)}<path d="M38 70Q44 60 52 60" stroke="#ff8a3d" stroke-width="3" fill="none"/>`,
  keep: `<rect width="100" height="100" rx="12" fill="#fff0e8"/>${kidFig(50, 54, { s: 2.2, c: '#5b8def' })}${wallet(66, 76, 0.6)}<path d="M40 22q10 -8 20 0" stroke="#7a6a8a" stroke-width="3" fill="none"/>${xMark(84, 18, 9)}`,
  sayNo: `<rect width="100" height="100" rx="12" fill="#e8f8e0"/>${kidFig(36, 56, { s: 2, c: '#ff7aa8' })}<path d="M50 44l14 -10" stroke="#ffd9b8" stroke-width="6" stroke-linecap="round"/><circle cx="66" cy="32" r="7" fill="#ffd9b8"/>${adult(82, 50, { s: 1.1, c: '#e5734f' })}<path d="M18 20q6 -6 12 0M22 14q8 -10 16 0" stroke="#e5484d" stroke-width="3" fill="none"/>`,
  follow: `<rect width="100" height="100" rx="12" fill="#f0ecf4"/>${adult(40, 40, { s: 1.6, c: '#7a6a8a' })}${kidFig(66, 60, { s: 1.4, c: '#ff7aa8' })}${candy(56, 64)}<path d="M28 82H90" stroke="#9aa0aa" stroke-width="3" stroke-dasharray="4 4"/>${xMark(84, 18, 9)}`,
};

// 印泥、指紋卡
export const INKPAD = `<svg viewBox="0 0 160 110" width="160" height="110"><rect x="8" y="30" width="144" height="70" rx="14" fill="#7a4a22"/><rect x="20" y="40" width="120" height="48" rx="10" fill="#d6455a"/><path d="M8 34L152 34L140 10H20Z" fill="#a0673a"/></svg>`;
export function printCard(done = false) {
  return `<svg viewBox="0 0 170 210" width="170" height="210"><rect x="6" y="6" width="158" height="198" rx="12" fill="#fff" stroke="#c9d0d6" stroke-width="5"/><rect x="6" y="6" width="158" height="34" rx="12" fill="#2b4c9b"/><g transform="translate(85 24) scale(.6)">${shield(0, 0, 1)}</g>
    <rect x="35" y="64" width="100" height="120" rx="12" fill="none" stroke="#c9d0d6" stroke-width="3" stroke-dasharray="6 5"/>
    ${done ? `<g fill="none" stroke="#c23a4e" stroke-width="3.2" stroke-linecap="round">${[10, 17, 24, 31, 38].map((r) => `<path d="M${85 - r} 132A${r} ${r + 8} 0 0 1 ${85 + r} 132"/>`).join('')}<path d="M78 132V146M92 132V150M85 120V146"/></g>` : ''}</svg>`;
}

// 路上：警車（警笛）、三台要讓路的車
export const POLICE_CAR = `<svg viewBox="0 0 300 140" width="300" height="140"><rect x="10" y="60" width="280" height="56" rx="20" fill="#fff" stroke="#2b4c9b" stroke-width="5"/><path d="M70 60L100 22H210L240 60Z" fill="#fff" stroke="#2b4c9b" stroke-width="5"/><rect x="110" y="28" width="90" height="28" rx="4" fill="#bfe6fb"/>
  <rect x="10" y="84" width="280" height="14" fill="#2b4c9b"/><g class="pl-lights"><rect class="r" x="124" y="6" width="28" height="18" rx="5" fill="#e5484d"/><rect class="b" x="152" y="6" width="28" height="18" rx="5" fill="#3a7bd5"/></g>
  <circle cx="76" cy="118" r="20" fill="#333"/><circle cx="76" cy="118" r="8" fill="#bbb"/><circle cx="230" cy="118" r="20" fill="#333"/><circle cx="230" cy="118" r="8" fill="#bbb"/></svg>`;
export const carSvg = (c) => `<svg viewBox="0 0 200 100" width="200" height="100"><rect x="10" y="40" width="180" height="40" rx="16" fill="${c}"/><path d="M50 40L70 16H140L160 40Z" fill="${c}"/><rect x="78" y="22" width="56" height="18" rx="3" fill="#d6f4ff"/><circle cx="52" cy="82" r="14" fill="#333"/><circle cx="150" cy="82" r="14" fill="#333"/></svg>`;
export const SIREN_BTN = `<svg viewBox="0 0 120 120" width="130" height="130"><circle cx="60" cy="60" r="56" fill="#fff" stroke="#2b4c9b" stroke-width="6"/><path d="M30 76Q30 34 60 34Q90 34 90 76Z" fill="#e5484d"/><rect x="24" y="76" width="72" height="14" rx="5" fill="#3a3f4a"/><path d="M60 14V24M24 28l8 8M96 28l-8 8" stroke="#e5484d" stroke-width="6" stroke-linecap="round"/></svg>`;
export const ROAD = `<svg viewBox="0 0 1200 380" preserveAspectRatio="none"><rect width="1200" height="380" fill="#8d939e"/><path d="M0 190H1200" stroke="#ffd34d" stroke-width="8" stroke-dasharray="50 40"/><rect y="0" width="1200" height="16" fill="#d8d2c4"/><rect y="364" width="1200" height="16" fill="#d8d2c4"/></svg>`;
export { wallet as walletSvg };
export const WALLET = `<svg viewBox="-30 -24 60 48" width="110" height="88">${wallet(0, 0, 1)}</svg>`;
