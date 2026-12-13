// 溪頭大學池（山區，12/13）：孟宗竹拱橋、山泉水池、晨霧、倒影、空中走廊、銀杏林。舞台 1200x900。
// 照真實溪頭：大學池上有孟宗竹做的拱橋，清晨雲霧、水裡有竹橋的倒影；空中走廊約 8 層樓高，
// 走在樹頂上，常看到白耳畫眉、冠羽畫眉、赤腹松鼠；園區有銀杏林（秋天金黃、冬天落葉）。

// 竹拱橋：左腳 (350,600)、右腳 (850,600)、最高點 (600,440)
export const BRIDGE = { x0: 350, x1: 850, y: 600, cy: 280 };
export function bridgePoint(t) {
  const { x0, x1, y, cy } = BRIDGE;
  const x = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * 600 + t ** 2 * x1;
  const yy = (1 - t) ** 2 * y + 2 * t * (1 - t) * cy + t ** 2 * y;
  return [Math.round(x), Math.round(yy)];
}

// 銀杏的季節（照現實月份）：10–12 月金黃、1–2 月葉子快掉光、3–9 月綠色
export function ginkgoSeason(month) {
  if (month >= 10) return 'gold';
  if (month <= 2) return 'bare';
  return 'green';
}
const GINKGO = { gold: '#ffc83a', bare: '#d9a441', green: '#7cc35a' };

function bambooStalks(xs, n, top = -40, bottom = 560) {
  const stem = n ? '#3f7a4a' : '#79b84f';
  const dark = n ? '#2f5f39' : '#5e9a3a';
  const leaf = n ? '#2f6a3c' : '#6fbf4a';
  return xs.map(([x, w = 18, lean = 0]) => {
    const nodes = [];
    for (let y = bottom - 70; y > top; y -= 70) nodes.push(`<rect x="${x - w / 2 - 1}" y="${y}" width="${w + 2}" height="5" rx="2" fill="${dark}"/>`);
    const leaves = [0, 1, 2].map((i) => {
      const ly = top + 60 + i * 90;
      const s = i % 2 ? 1 : -1;
      return `<path d="M${x} ${ly}q${s * 40} -14 ${s * 70} 8q${-s * 40} 2 ${-s * 70} -8Z" fill="${leaf}"/><path d="M${x} ${ly + 16}q${s * 30} -4 ${s * 52} 16q${-s * 30} -2 ${-s * 52} -16Z" fill="${leaf}"/>`;
    }).join('');
    return `<g transform="rotate(${lean} ${x} ${bottom})"><rect x="${x - w / 2}" y="${top}" width="${w}" height="${bottom - top}" rx="${w / 2}" fill="${stem}"/>${nodes.join('')}${leaves}</g>`;
  }).join('');
}

// 竹拱橋本體（倒影也用同一份）
function bridgeSvg(n) {
  const pole = n ? '#b8b07a' : '#d9cf86';
  const poleD = n ? '#8f8858' : '#b5a95e';
  const posts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const [x, y] = bridgePoint(t);
    posts.push(`<rect x="${x - 4}" y="${y - 70}" width="8" height="72" rx="3" fill="${poleD}"/>`);
  }
  return `<g class="xt-bridge-art">
    <!-- 橋身：好幾根竹子綁在一起 -->
    <path d="M330 612Q600 268 870 612" fill="none" stroke="${poleD}" stroke-width="30" stroke-linecap="round"/>
    <path d="M336 606Q600 270 864 606" fill="none" stroke="${pole}" stroke-width="18" stroke-linecap="round"/>
    <path d="M340 600Q600 264 860 600" fill="none" stroke="#efe6a8" stroke-width="4" opacity=".7"/>
    ${[0.18, 0.36, 0.5, 0.64, 0.82].map((t) => { const [x, y] = bridgePoint(t); return `<path d="M${x - 6} ${y - 6}l12 22" stroke="#8a5a2b" stroke-width="4"/>`; }).join('')}
    <!-- 欄杆 -->
    ${posts.join('')}
    <path d="M350 530Q600 210 850 530" fill="none" stroke="${pole}" stroke-width="10" stroke-linecap="round"/>
    <path d="M350 562Q600 244 850 562" fill="none" stroke="${poleD}" stroke-width="5" stroke-linecap="round"/>
  </g>`;
}

export function xitouBack(ph, season) {
  const n = ph === 'night' || ph === 'dusk';
  const morning = ph === 'morning';
  const sky = n ? '#34465f' : morning ? '#e6f0f2' : '#cfe9f4';
  const pond = 'M120 600Q110 500 330 492L870 492Q1100 500 1090 600Q1100 770 860 776L340 776Q100 770 120 600Z';
  const cedar = (x, y, s, c) => `<path d="M${x} ${y - 190 * s}L${x + 46 * s} ${y}H${x - 46 * s}Z" fill="${c}"/>`;
  const far = n ? '#2d4a3c' : '#5f8f72';
  const far2 = n ? '#36564a' : '#7aa88a';
  const gk = GINKGO[season];
  return `<svg viewBox="0 0 1200 900">
    <defs>
      <clipPath id="xtPond"><path d="${pond}"/></clipPath>
      <linearGradient id="xtWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n ? '#2f5560' : '#8fc7c4'}"/><stop offset="1" stop-color="${n ? '#1f3d48' : '#5ea7a6'}"/></linearGradient>
      <linearGradient id="xtMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="${n ? 0.15 : 0.55}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>
    <rect width="1200" height="900" fill="${sky}"/>
    <!-- 遠山與柳杉林 -->
    <path d="M0 330L200 210L380 300L560 190L760 290L960 200L1200 300V560H0Z" fill="${n ? '#3f566e' : '#a9c3cf'}"/>
    ${[[60, 470], [150, 450], [240, 480], [470, 455], [560, 470], [650, 450], [740, 470], [960, 460], [1050, 445], [1140, 470]].map(([x, y], i) => cedar(x, y, 0.9 + (i % 3) * 0.12, i % 2 ? far : far2)).join('')}
    <rect y="300" width="1200" height="200" fill="url(#xtMist)"/>
    <!-- 遠岸的銀杏樹（顏色跟季節走） -->
    ${[[300, 480], [900, 478]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-6" y="-70" width="12" height="70" fill="#7a5a3a"/>${season === 'bare' ? `<path d="M0 -70l-26 -40M0 -60l24 -36M0 -90l4 -36" stroke="#7a5a3a" stroke-width="5"/>${[[-20, -104], [16, -92]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="7" fill="${gk}"/>`).join('')}` : `<ellipse cy="-110" rx="54" ry="62" fill="${gk}"/><ellipse cx="-22" cy="-96" rx="30" ry="30" fill="${gk}" opacity=".85"/>`}</g>`).join('')}
    <!-- 遠岸 -->
    <path d="M0 520Q300 470 600 486Q900 470 1200 520V560H0Z" fill="${n ? '#2f5a3a' : '#7fbf6a'}"/>
    <!-- 池子 -->
    <path d="${pond}" fill="url(#xtWater)"/>
    <g clip-path="url(#xtPond)">
      <!-- 倒影：竹橋上下顛倒 -->
      <g class="xt-reflect" opacity="${n ? 0.3 : 0.42}" transform="translate(0 1200) scale(1 -1)">${bridgeSvg(n)}</g>
      ${[[200, 640], [760, 700], [520, 740], [980, 650]].map(([x, y]) => `<path d="M${x} ${y}h90" stroke="#fff" stroke-width="3" opacity=".45" stroke-linecap="round"/>`).join('')}
      <!-- 魚（只看） -->
      ${[[240, 700, 1], [960, 720, -1], [700, 640, 1]].map(([x, y, d]) => `<g class="xt-fish" transform="translate(${x} ${y}) scale(${d} 1)"><ellipse rx="22" ry="10" fill="${n ? '#c97a3a' : '#ff9f43'}"/><path d="M-20 0L-36 -10V10Z" fill="${n ? '#c97a3a' : '#ff9f43'}"/><circle cx="12" cy="-2" r="2.5" fill="#333"/></g>`).join('')}
    </g>
    <!-- 池邊的石頭 -->
    ${[[140, 640, 26], [1080, 640, 30], [170, 740, 22], [1050, 740, 24]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="${n ? '#6a6a66' : '#a9a49a'}"/>`).join('')}
    <!-- 竹拱橋 -->
    ${bridgeSvg(n)}
    <!-- 孟宗竹林（兩邊） -->
    ${bambooStalks([[30, 22, -2], [78, 18, 1], [120, 20, -1], [168, 16, 2], [1040, 18, -2], [1088, 22, 1], [1134, 18, -1], [1178, 20, 2]], n, -60, 600)}
    <!-- 近岸、步道 -->
    <path d="M0 770Q300 790 600 782Q900 790 1200 770V900H0Z" fill="${n ? '#36603f' : '#9ed882'}"/>
    <path d="M150 900Q260 820 330 640M1050 900Q940 820 870 640" stroke="${n ? '#8a7a5a' : '#e8d2a8'}" stroke-width="54" fill="none" stroke-linecap="round"/>
    <!-- 木頭欄杆 -->
    ${[[440, 786], [520, 788], [600, 788], [680, 788], [760, 786]].map(([x, y]) => `<rect x="${x - 5}" y="${y - 40}" width="10" height="44" fill="#a0703a"/>`).join('')}
    <path d="M430 758H770" stroke="#a0703a" stroke-width="8"/>
    ${n ? '' : '<g fill="#fff" opacity=".7"><ellipse cx="600" cy="120" rx="160" ry="34"/><ellipse cx="520" cy="104" rx="90" ry="30"/></g>'}
  </svg>`;
}

// 晨霧（點一下散開）
export const FOG = `<svg viewBox="0 0 420 200" width="420" height="200"><defs><radialGradient id="xtFogG"><stop offset="0" stop-color="#fff" stop-opacity=".97"/><stop offset=".65" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="210" cy="104" rx="206" ry="92" fill="url(#xtFogG)"/><ellipse cx="140" cy="80" rx="110" ry="60" fill="url(#xtFogG)"/><ellipse cx="290" cy="90" rx="110" ry="58" fill="url(#xtFogG)"/></svg>`;
export const FOG_SPOTS = [[230, 470], [560, 420], [820, 480], [400, 600], [700, 610]];

// 奇奇手上的石頭、橋頭的小手（點了就扶著欄杆往前走）
export const STONE = `<svg viewBox="0 0 100 100" width="70" height="70"><ellipse cx="50" cy="56" rx="34" ry="26" fill="#9a958c"/><ellipse cx="40" cy="48" rx="12" ry="7" fill="#c9c4ba"/></svg>`;
export const HAND = `<svg viewBox="0 0 100 100" width="96" height="96"><circle cx="50" cy="50" r="46" fill="#fff6d6" stroke="#d9cf86" stroke-width="6"/>
  <path d="M30 58V38a6 6 0 0 1 12 0V52M42 50V30a6 6 0 0 1 12 0V50M54 50V34a6 6 0 0 1 12 0V54M66 54V44a6 6 0 0 1 12 0V62Q78 80 58 82H48Q34 80 30 66Z" fill="#ffd9b8" stroke="#c98a5a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M10 66H90" stroke="#b5a95e" stroke-width="8" stroke-linecap="round"/></svg>`;

// 空中走廊：走在樹頂上（約 8 層樓高）
export function skywalkBack(ph) {
  const n = ph === 'night' || ph === 'dusk';
  const crown = (x, y, s, c) => `<path d="M${x} ${y - 170 * s}L${x + 60 * s} ${y}H${x - 60 * s}Z" fill="${c}"/><path d="M${x} ${y - 120 * s}L${x + 70 * s} ${y + 40 * s}H${x - 70 * s}Z" fill="${c}"/>`;
  const a = n ? '#2a5040' : '#4f8f62';
  const b = n ? '#305a48' : '#62a674';
  const deck = n ? '#8a6a4a' : '#b98a55';
  return `<svg viewBox="0 0 1200 900">
    <defs><linearGradient id="xtSkyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n ? '#30425c' : '#d6ecf7'}"/><stop offset="1" stop-color="${n ? '#425872' : '#f2f7f2'}"/></linearGradient></defs>
    <rect width="1200" height="900" fill="url(#xtSkyG)"/>
    <!-- 遠遠的山（怕高就看這裡） -->
    <path d="M0 360L160 250L330 330L520 220L700 320L880 230L1060 300L1200 260V520H0Z" fill="${n ? '#4a5f78' : '#a8c4d8'}"/>
    <path d="M0 420L220 330L420 400L640 320L860 410L1060 340L1200 390V560H0Z" fill="${n ? '#3f5a66' : '#8fb4bf'}" opacity=".8"/>
    <g fill="#fff" opacity="${n ? 0.2 : 0.75}"><ellipse cx="260" cy="440" rx="200" ry="26"/><ellipse cx="900" cy="460" rx="240" ry="30"/></g>
    <!-- 走廊下面的樹頂 -->
    ${[[80, 760, 1.2], [260, 820, 1], [420, 780, 1.3], [640, 830, 1.1], [820, 770, 1.25], [1000, 820, 1], [1150, 780, 1.2]].map(([x, y, s], i) => crown(x, y, s, i % 2 ? a : b)).join('')}
    <!-- 鋼柱 -->
    ${[200, 600, 1000].map((x) => `<rect x="${x - 10}" y="600" width="20" height="320" fill="${n ? '#5a6470' : '#8a96a2'}"/><path d="M${x - 10} 640L${x - 90} 900M${x + 10} 640L${x + 90} 900" stroke="${n ? '#5a6470' : '#8a96a2'}" stroke-width="8"/>`).join('')}
    <!-- 走廊：木頭地板、欄杆、網子 -->
    <rect x="-40" y="586" width="1280" height="30" fill="${deck}"/>
    <rect x="-40" y="612" width="1280" height="10" fill="#7a5a3a"/>
    ${Array.from({ length: 25 }, (_, i) => `<rect x="${i * 52 - 20}" y="470" width="8" height="120" fill="#7a5a3a"/>`).join('')}
    <path d="M-40 474H1240" stroke="${deck}" stroke-width="12"/>
    <path d="M-40 530H1240" stroke="#7a5a3a" stroke-width="4" opacity=".6"/>
    <!-- 高過走廊的樹（兩邊） -->
    ${crown(40, 560, 1.6, a)}${crown(1160, 560, 1.7, b)}
  </svg>`;
}

// 樹上的小動物（點了說出名字）
export const SKY_CRITTERS = {
  // 白耳畫眉：黑頭、眼睛後面一條白線、褐色身體、長尾巴
  sibia: `<svg viewBox="0 0 100 100" width="100" height="100"><path d="M30 60Q20 84 6 92" stroke="#8a5a3a" stroke-width="10" stroke-linecap="round"/><ellipse cx="46" cy="56" rx="26" ry="18" fill="#a86a3a"/><circle cx="70" cy="40" r="16" fill="#2b2b2b"/><path d="M64 36Q74 32 86 40" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="74" cy="38" r="3" fill="#fff"/><path d="M84 42L96 44L84 48Z" fill="#333"/><path d="M40 72L36 84M52 72L54 84" stroke="#555" stroke-width="3"/><path d="M8 86H92" stroke="#6a4a2a" stroke-width="6" stroke-linecap="round"/></svg>`,
  // 赤腹松鼠：灰褐色背、紅紅的肚子、大尾巴
  squirrel: `<svg viewBox="0 0 100 100" width="100" height="100"><path d="M30 78Q4 70 10 40Q14 18 34 22Q22 36 30 54Z" fill="#7a6a5a"/><ellipse cx="54" cy="62" rx="20" ry="22" fill="#8a7a68"/><ellipse cx="58" cy="68" rx="11" ry="15" fill="#c8502e"/><circle cx="66" cy="36" r="14" fill="#8a7a68"/><path d="M60 24L62 14L68 22Z" fill="#8a7a68"/><circle cx="71" cy="34" r="3" fill="#222"/><circle cx="79" cy="40" r="2.5" fill="#333"/><path d="M8 88H92" stroke="#6a4a2a" stroke-width="6" stroke-linecap="round"/></svg>`,
  // 冠羽畫眉：頭上有翹起來的冠羽
  yuhina: `<svg viewBox="0 0 100 100" width="100" height="100"><path d="M28 62Q16 76 8 82" stroke="#7a6a58" stroke-width="8" stroke-linecap="round"/><ellipse cx="46" cy="58" rx="22" ry="16" fill="#9a8a72"/><ellipse cx="52" cy="64" rx="12" ry="8" fill="#f1e6d0"/><circle cx="66" cy="42" r="14" fill="#9a8a72"/><path d="M58 32L54 10L66 30Z" fill="#7a6a58"/><circle cx="70" cy="40" r="3" fill="#222"/><path d="M78 44L90 46L78 50Z" fill="#333"/><path d="M8 86H92" stroke="#6a4a2a" stroke-width="6" stroke-linecap="round"/></svg>`,
};
export const CRITTER_SPOTS = { sibia: [150, 300], squirrel: [1010, 330], yuhina: [560, 210] };
// 樹葉遮著小動物（.peek 時打開）
export const LEAVES = `<svg viewBox="0 0 140 120" width="140" height="120"><g fill="#4f8f62"><ellipse cx="40" cy="50" rx="40" ry="30"/><ellipse cx="96" cy="46" rx="44" ry="32"/><ellipse cx="70" cy="86" rx="50" ry="30"/></g><g fill="#62a674"><ellipse cx="56" cy="40" rx="24" ry="16"/><ellipse cx="104" cy="70" rx="22" ry="14"/></g></svg>`;

// 銀杏葉（地上）
export function ginkgoLeaf(season, size = 70) {
  const c = GINKGO[season];
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}"><path d="M50 92V56" stroke="#8a6a3a" stroke-width="5" stroke-linecap="round"/><path d="M50 58Q14 50 10 22Q30 8 50 18Q70 8 90 22Q86 50 50 58Z" fill="${c}"/><path d="M50 58L50 22M50 58L30 22M50 58L70 22" stroke="#fff" stroke-width="2" opacity=".5"/></svg>`;
}

// 圖卡（kit.pickCard，viewBox 0 0 100 100）
export const XT = {
  jacket: `<path d="M30 24L42 16H58L70 24L86 40L76 52L70 46V90H30V46L24 52L14 40Z" fill="#3a7bd5"/><path d="M50 18V90" stroke="#1a4a9a" stroke-width="3"/><path d="M42 16Q50 30 58 16" fill="#1a4a9a"/>${[40, 56, 72].map((y) => `<circle cx="50" cy="${y}" r="3" fill="#ffd34d"/>`).join('')}`,
  tank: `<path d="M36 14V26Q50 38 64 26V14L76 20V90H24V20Z" fill="#ff8fb0"/><path d="M38 14Q50 32 62 14" fill="none" stroke="#e06a8a" stroke-width="3"/><circle cx="80" cy="18" r="12" fill="#ffd34d"/>`,
  hold: `<path d="M8 80Q50 70 92 80V96H8Z" fill="#5ea7a6"/><circle cx="34" cy="22" r="10" fill="#ffd9b8"/><path d="M34 32V60M34 60L26 78M34 60L42 78" stroke="#3a7bd5" stroke-width="7" stroke-linecap="round"/><circle cx="64" cy="14" r="12" fill="#ffd9b8"/><path d="M64 26V62M64 62L56 82M64 62L72 82" stroke="#5a6a7a" stroke-width="9" stroke-linecap="round"/><path d="M34 40L50 46L64 38" stroke="#ffd9b8" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M44 44l6 2" stroke="#ff6b5c" stroke-width="10" stroke-linecap="round" opacity=".5"/>`,
  run: `<path d="M8 78Q50 68 92 78V96H8Z" fill="#5ea7a6"/><circle cx="54" cy="20" r="11" fill="#ffd9b8"/><path d="M54 31L48 56M48 56L36 70M48 56L64 66L60 80M52 40L36 34M52 40L68 46" stroke="#ff6b5c" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M14 30h14M10 42h14M16 54h12" stroke="#999" stroke-width="4" stroke-linecap="round"/>`,
  eye: `<path d="M10 50Q50 14 90 50Q50 86 10 50Z" fill="#fff" stroke="#333" stroke-width="4"/><circle cx="50" cy="50" r="16" fill="#3a7bd5"/><circle cx="50" cy="50" r="7" fill="#222"/><circle cx="55" cy="45" r="4" fill="#fff"/><path d="M60 82q10 -8 20 0" stroke="#ff9f43" stroke-width="5" fill="none"/><ellipse cx="74" cy="84" rx="10" ry="5" fill="#ff9f43"/>`,
  bread: `<path d="M16 50Q16 22 50 22Q84 22 84 50V82H16Z" fill="#e0a85a"/><path d="M24 50Q24 32 50 32Q76 32 76 50V76H24Z" fill="#fff1c8"/><path d="M60 88q10 -8 20 0" stroke="#ff9f43" stroke-width="5" fill="none"/>`,
  // 倒影：對的是上下顛倒、錯的是一樣方向
  refl_ok: `<rect x="0" y="50" width="100" height="50" fill="#8fc7c4"/><path d="M12 50Q50 6 88 50" fill="none" stroke="#b5a95e" stroke-width="7"/><path d="M12 50Q50 94 88 50" fill="none" stroke="#b5a95e" stroke-width="7" opacity=".45"/><path d="M0 50H100" stroke="#fff" stroke-width="2"/>`,
  refl_bad: `<rect x="0" y="50" width="100" height="50" fill="#8fc7c4"/><path d="M12 50Q50 6 88 50" fill="none" stroke="#b5a95e" stroke-width="7"/><path d="M12 96Q50 52 88 96" fill="none" stroke="#b5a95e" stroke-width="7" opacity=".45"/><path d="M0 50H100" stroke="#fff" stroke-width="2"/>`,
  // 橋中間：先走過去（箭頭）vs 停在中間擋住後面的人
  go_on: `<path d="M8 80Q50 20 92 80" fill="none" stroke="#b5a95e" stroke-width="8"/><path d="M30 52Q50 30 72 50" fill="none" stroke="#3fbf7f" stroke-width="6"/><path d="M66 40L76 54L60 56Z" fill="#3fbf7f"/>`,
  stop_mid: `<path d="M8 80Q50 20 92 80" fill="none" stroke="#b5a95e" stroke-width="8"/><circle cx="50" cy="30" r="8" fill="#ff8fb0"/><path d="M50 38V50" stroke="#ff8fb0" stroke-width="6"/>${[[26, 54], [16, 66], [8, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y - 10}" r="6" fill="#999"/>`).join('')}<rect x="60" y="20" width="16" height="12" rx="2" fill="#333"/>`,
  // 空中走廊：扶著欄杆慢慢走 vs 跑跑跳跳
  slow: `<path d="M4 70H96" stroke="#b98a55" stroke-width="8"/><path d="M4 40H96" stroke="#b98a55" stroke-width="5"/>${[14, 40, 66, 92].map((x) => `<path d="M${x} 40V70" stroke="#7a5a3a" stroke-width="4"/>`).join('')}<circle cx="46" cy="22" r="9" fill="#ffd9b8"/><path d="M46 31V54M46 54L40 66M46 54L52 66M46 38L60 40" stroke="#3a7bd5" stroke-width="6" stroke-linecap="round"/><circle cx="62" cy="40" r="4" fill="#ffd9b8"/>`,
  jump: `<path d="M4 76H96" stroke="#b98a55" stroke-width="8"/><path d="M4 46H96" stroke="#b98a55" stroke-width="5"/>${[14, 40, 66, 92].map((x) => `<path d="M${x} 46V76" stroke="#7a5a3a" stroke-width="4"/>`).join('')}<circle cx="50" cy="12" r="9" fill="#ffd9b8"/><path d="M50 21V40M50 40L40 50M50 40L60 50M50 28L36 20M50 28L64 20" stroke="#ff6b5c" stroke-width="6" stroke-linecap="round"/><path d="M30 60q4 -6 8 0M62 60q4 -6 8 0" stroke="#999" stroke-width="3" fill="none"/>`,
  // 可以帶回家的：地上的落葉 vs 摘花
  leaf: '',   // 依季節換顏色（xitou.js 換掉）
  flower: `<path d="M50 96V44" stroke="#3f9a4a" stroke-width="6"/><path d="M50 70Q30 60 26 72Q40 80 50 74" fill="#4caf50"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="50" cy="26" rx="9" ry="16" fill="#ff8fb0" transform="rotate(${a} 50 40)"/>`).join('')}<circle cx="50" cy="40" r="8" fill="#ffd34d"/><path d="M74 54L66 46M66 54L74 46" stroke="#e5484d" stroke-width="0"/><path d="M72 46q10 2 14 14" stroke="#ffd9b8" stroke-width="8" stroke-linecap="round" fill="none"/>`,
};
export function leafCard(season) {
  const c = GINKGO[season];
  return `<path d="M4 84Q50 76 96 84V98H4Z" fill="#c9b48a"/><path d="M50 82V60" stroke="#8a6a3a" stroke-width="4"/><path d="M50 62Q20 56 16 32Q34 20 50 28Q66 20 84 32Q80 56 50 62Z" fill="${c}"/><path d="M28 84l6 -6l6 6M66 86l6 -6l6 6" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
}

// 地圖上的溪頭（竹林裡的池子和竹拱橋）
export function xitouExt(ph) {
  const n = ph === 'night' || ph === 'dusk';
  return `<svg viewBox="0 0 400 300">
    <path d="M20 296Q0 170 200 130Q400 170 380 296Q200 312 20 296Z" fill="${n ? '#2f5a3a' : '#7fbf6a'}"/>
    ${[20, 46, 72, 320, 346, 372].map((x, i) => `<rect x="${x}" y="${30 + (i % 3) * 14}" width="12" height="${230 - (i % 3) * 14}" rx="6" fill="${n ? '#3f7a4a' : '#79b84f'}"/><path d="M${x + 6} ${60 + (i % 2) * 20}q24 -8 40 4q-24 2 -40 -4Z" fill="${n ? '#2f6a3c' : '#6fbf4a'}"/>`).join('')}
    <ellipse cx="200" cy="220" rx="140" ry="56" fill="${n ? '#2f5560' : '#8fc7c4'}"/>
    <path d="M110 220Q200 120 290 220" fill="none" stroke="#d9cf86" stroke-width="12" stroke-linecap="round"/>
    <path d="M110 192Q200 92 290 192" fill="none" stroke="#b5a95e" stroke-width="5"/>
    ${[0.15, 0.3, 0.5, 0.7, 0.85].map((t) => { const x = 110 + 180 * t; const y = (1 - t) ** 2 * 220 + 2 * t * (1 - t) * 120 + t ** 2 * 220; return `<path d="M${x} ${y}V${y - 26}" stroke="#b5a95e" stroke-width="4"/>`; }).join('')}
    <path d="M110 220Q200 320 290 220" fill="none" stroke="#d9cf86" stroke-width="8" opacity=".35"/>
    <g fill="#fff" opacity="${n ? 0.2 : 0.55}"><ellipse cx="120" cy="110" rx="70" ry="14"/><ellipse cx="300" cy="100" rx="60" ry="12"/></g>
  </svg>`;
}

// 汽車擋風玻璃看出去：竹林中間的入口（給 car.js）
export function xitouShield(W, horizon, bottom, cx, night) {
  const stem = night ? '#3f7a4a' : '#79b84f';
  return `<g class="dxitou">
      <rect x="${W.x}" y="${W.y}" width="${W.w}" height="${W.h}" fill="url(#csky)"/>
      <rect x="${W.x}" y="${horizon + 40}" width="${W.w}" height="${bottom - horizon}" fill="${night ? '#2f6b45' : '#8fd67a'}"/>
      ${[-360, -320, -280, -240, 240, 280, 320, 360].map((dx, i) => `<rect x="${cx + dx}" y="${W.y}" width="${14 + (i % 2) * 6}" height="${bottom - W.y}" rx="8" fill="${stem}"/>`).join('')}
      <g transform="translate(${cx - 150} ${horizon - 70})"><rect x="0" y="0" width="16" height="200" fill="#8a5a2b"/><rect x="284" y="0" width="16" height="200" fill="#8a5a2b"/><path d="M-14 6Q150 -50 314 6" stroke="#8a5a2b" stroke-width="22" fill="none" stroke-linecap="round"/>
        <path d="M110 -8Q150 -46 190 -8" stroke="#d9cf86" stroke-width="10" fill="none"/><ellipse cx="150" cy="-4" rx="46" ry="10" fill="#8fc7c4"/></g>
      <rect x="${W.x}" y="${bottom - 30}" width="${W.w}" height="30" fill="#c9c2b4"/>
    </g>`;
}
