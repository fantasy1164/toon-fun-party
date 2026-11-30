// 詩詞複習的圖（11/30）：每首四句，每一句一張圖（viewBox 0 0 100 100），小孩看圖就知道是哪一句。
// 原創簡單圖形；人物用通用小人（不畫真人）。

// ---------- 共用小圖 ----------
const sun = (x, y, r = 12, c = '#ffb300') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
  const t = a * Math.PI / 180;
  return `<path d="M${(x + Math.cos(t) * (r + 3)).toFixed(1)} ${(y + Math.sin(t) * (r + 3)).toFixed(1)}L${(x + Math.cos(t) * (r + 8)).toFixed(1)} ${(y + Math.sin(t) * (r + 8)).toFixed(1)}" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>`;
}).join('')}`;
const moon = (x, y, r = 12) => `<path d="M${x + r * 0.2} ${y - r}A${r} ${r} 0 1 0 ${x + r} ${y + r * 0.35}A${r * 0.8} ${r * 0.8} 0 1 1 ${x + r * 0.2} ${y - r}Z" fill="#ffe27a" stroke="#d9b43a" stroke-width="2"/>`;
const cloud = (x, y, s = 1, c = '#fff') => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><ellipse cx="0" cy="0" rx="16" ry="9"/><ellipse cx="-9" cy="2" rx="9" ry="7"/><ellipse cx="10" cy="2" rx="10" ry="7"/><ellipse cx="2" cy="-6" rx="9" ry="8"/></g>`;
// 通用小人（頭、身體）；look：up / down / side
const kid = (x, y, { c = '#5b8def', look = 'side', s = 1 } = {}) => {
  const eyeY = look === 'up' ? -3 : look === 'down' ? 3 : 0;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 4Q-10 26 -8 30H8Q10 26 9 4Q0 -1 -9 4Z" fill="${c}"/>
    <circle cx="0" cy="-8" r="10" fill="#ffd9b8"/><path d="M-10 -10Q-8 -20 0 -19Q9 -20 10 -10Q4 -15 -10 -10Z" fill="#3a2a22"/>
    <circle cx="-3.5" cy="${-8 + eyeY}" r="1.4" fill="#3a2a22"/><circle cx="3.5" cy="${-8 + eyeY}" r="1.4" fill="#3a2a22"/></g>`;
};
const house = (x, y, s = 1, c = '#f4a582') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16 0L0 -14L16 0Z" fill="#c0504d"/><rect x="-12" y="0" width="24" height="18" fill="${c}"/><rect x="-4" y="7" width="8" height="11" fill="#8a5a2b"/></g>`;
const bird = (x, y, s = 1, c = '#ff8a3d') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="9" ry="7" fill="${c}"/><circle cx="7" cy="-5" r="5" fill="${c}"/><path d="M11 -5L16 -3L11 -2Z" fill="#ffd34d"/><circle cx="8" cy="-6" r="1.2" fill="#222"/><path d="M-3 -2Q-8 -10 -12 -4" stroke="#c4601f" stroke-width="2.4" fill="none"/></g>`;
const note = (x, y, c = '#5a6bd8') => `<g fill="${c}"><ellipse cx="${x}" cy="${y}" rx="3.5" ry="2.6"/><rect x="${x + 2.6}" y="${y - 12}" width="1.8" height="12"/></g>`;
const grassTuft = (x, y, c = '#4caf50') => `<path d="M${x - 6} ${y}Q${x - 6} ${y - 10} ${x - 9} ${y - 16}Q${x - 2} ${y - 9} ${x} ${y - 18}Q${x + 2} ${y - 9} ${x + 9} ${y - 15}Q${x + 6} ${y - 9} ${x + 6} ${y}Z" fill="${c}"/>`;
const mountain = (c = '#6fa86a', y = 70) => `<path d="M0 ${y}L22 ${y - 30}L38 ${y - 14}L58 ${y - 40}L84 ${y - 8}L100 ${y - 18}V100H0Z" fill="${c}"/>`;
const ground = (c = '#9ed07a', y = 78) => `<rect x="0" y="${y}" width="100" height="${100 - y}" fill="${c}"/>`;
const sky = (c = '#d6efff') => `<rect width="100" height="100" fill="${c}"/>`;
const tree = (x, y, s = 1, leaf = '#4caf50') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-4" width="6" height="22" fill="#8a5a2b"/><circle cx="0" cy="-14" r="14" fill="${leaf}"/></g>`;
const boat = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0H22L15 10H-15Z" fill="#a0673a"/><path d="M-12 0Q-2 -14 10 0Z" fill="#e8d8b0"/></g>`;
const water = (y = 78, c = '#7cc6f0') => `<rect x="0" y="${y}" width="100" height="${100 - y}" fill="${c}"/><path d="M8 ${y + 8}q6 -4 12 0t12 0M50 ${y + 14}q6 -4 12 0t12 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`;
const hat = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-18 4L0 -10L18 4Z" fill="#d8b46a" stroke="#a8843a" stroke-width="2"/><path d="M-10 0H10" stroke="#a8843a" stroke-width="1.5"/></g>`;
const bamboo = (x, h = 70, c = '#4f9a5a') => `<g><rect x="${x}" y="${100 - h}" width="5" height="${h}" fill="${c}"/>${[0.25, 0.5, 0.75].map((k) => `<rect x="${x - 0.5}" y="${100 - h * k}" width="6" height="2" fill="#2f6e3a"/>`).join('')}<path d="M${x + 5} ${100 - h * 0.6}q8 -6 14 -4q-8 2 -14 8Z" fill="#6cc070"/></g>`;
const door = (x, y, open = true) => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="30" height="40" fill="#7a5230"/>${open ? '<path d="M0 0L-10 4V44L0 40Z" fill="#c08a52"/>' : '<rect x="2" y="2" width="12" height="36" fill="#c08a52"/><rect x="16" y="2" width="12" height="36" fill="#c08a52"/>'}</g>`;
const rice = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-26" stroke="#7cb342" stroke-width="2.5"/><path d="M0 -18Q-8 -22 -10 -30M0 -12Q8 -16 10 -24" stroke="#7cb342" stroke-width="2.5" fill="none"/>${[-24, -20, -16].map((yy, i) => `<ellipse cx="${i % 2 ? 3 : -3}" cy="${yy}" rx="2.2" ry="3.2" fill="#e8c34a"/>`).join('')}</g>`;
const heart = (x, y, s = 1, c = '#e5484d') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 8C-14 -2 -12 -14 -4 -14C0 -14 0 -10 0 -10C0 -10 0 -14 4 -14C12 -14 14 -2 0 8Z" fill="${c}"/>`;
const bean = (x, y, r = 4) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="#d32f2f"/><ellipse cx="${x - r * 0.3}" cy="${y - r * 0.3}" rx="${r * 0.3}" ry="${r * 0.2}" fill="#fff" opacity=".6"/>`;
const bubble = (x, y, inner) => `<g><ellipse cx="${x}" cy="${y}" rx="20" ry="15" fill="#fff" stroke="#9aa8b4" stroke-width="2"/><circle cx="${x - 16}" cy="${y + 16}" r="3" fill="#fff" stroke="#9aa8b4" stroke-width="1.5"/>${inner}</g>`;
const arrowUp = (x, y, c = '#ff6b3d') => `<path d="M${x} ${y}V${y - 22}M${x - 7} ${y - 15}L${x} ${y - 22}L${x + 7} ${y - 15}" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const question = (x, y, c = '#5a6bd8') => `<text x="${x}" y="${y}" font-size="22" font-weight="900" fill="${c}" text-anchor="middle">?</text>`;

// ---------- 每首詩四張圖 ----------
export const POEM_ART = {
  xiangsi: [
    // 紅豆生南國：南方大太陽下的紅豆樹
    `${sky('#fff3c4')}${sun(80, 20, 10)}${ground('#b5dc8a')}<rect x="44" y="46" width="8" height="34" fill="#8a5a2b"/><circle cx="48" cy="36" r="24" fill="#5cae5c"/>${[[36, 30], [52, 26], [60, 40], [42, 44], [50, 36]].map(([x, y]) => bean(x, y, 3.4)).join('')}`,
    // 春來發幾枝：樹枝冒出新芽
    `${sky('#e8f8e0')}<path d="M10 80Q40 60 60 40Q72 28 88 22" stroke="#8a5a2b" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M40 62Q36 46 46 40M60 40Q66 26 78 26" stroke="#8a5a2b" stroke-width="4" fill="none"/>${[[46, 40], [78, 26], [88, 22], [30, 70]].map(([x, y]) => `<path d="M${x} ${y}q-8 -10 2 -14q8 6 -2 14Z" fill="#7bd36b"/>`).join('')}<circle cx="60" cy="40" r="4" fill="#ffb3c7"/>`,
    // 願君多采擷：手摘紅豆放進籃子
    `${sky('#fff6e0')}<path d="M24 64H62L56 88H30Z" fill="#c9905a"/><path d="M24 64Q43 44 62 64" stroke="#a0673a" stroke-width="3" fill="none"/>${[[34, 62], [42, 60], [50, 62], [38, 66], [48, 66]].map(([x, y]) => bean(x, y, 3.2)).join('')}<path d="M70 20Q84 24 84 38L78 40Q74 30 66 30Z" fill="#ffd9b8"/>${bean(72, 42, 4)}<path d="M72 46V56" stroke="#d32f2f" stroke-width="1.5" stroke-dasharray="2 2"/>`,
    // 此物最相思：紅豆排成愛心、想念朋友
    `${sky('#ffeef2')}${[[50, 34], [42, 28], [34, 30], [30, 38], [34, 46], [42, 54], [50, 62], [58, 54], [66, 46], [70, 38], [66, 30], [58, 28]].map(([x, y]) => bean(x, y, 4)).join('')}${kid(20, 72, { c: '#ff7aa8', s: 0.8 })}${kid(80, 72, { c: '#5b8def', s: 0.8 })}`,
  ],
  minnong: [
    // 鋤禾日當午：大太陽在頭頂，農夫拿鋤頭
    `${sky('#fff0b8')}${sun(50, 16, 11)}${ground('#c8a26a', 70)}${[14, 30, 76, 90].map((x) => rice(x, 84, 0.7)).join('')}${kid(52, 52, { c: '#4a90a4' })}${hat(52, 38, 0.8)}<path d="M62 50L76 74" stroke="#8a5a2b" stroke-width="3.5"/><path d="M72 72L82 76L78 68Z" fill="#888"/>`,
    // 汗滴禾下土：汗水滴到稻子下面的土裡
    `${sky('#fff6d8')}${ground('#b08a5a', 62)}${rice(30, 92, 1)}${rice(52, 92, 1)}${rice(74, 92, 1)}${[[40, 30], [52, 42], [46, 54]].map(([x, y]) => `<path d="M${x} ${y - 8}Q${x + 5} ${y} ${x} ${y + 3}Q${x - 5} ${y} ${x} ${y - 8}Z" fill="#5ab4f0"/>`).join('')}<path d="M36 64q10 4 20 0" stroke="#5ab4f0" stroke-width="2" fill="none"/>`,
    // 誰知盤中飧：碗裡白白的飯
    `${sky('#fff8ec')}<rect x="10" y="74" width="80" height="6" rx="3" fill="#c9905a"/><path d="M22 50H78Q76 74 50 74Q24 74 22 50Z" fill="#5a8bd8"/><path d="M24 50Q30 34 50 32Q70 34 76 50Z" fill="#fff"/>${[[36, 44], [44, 40], [52, 38], [60, 42], [66, 46], [48, 46]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="1.6" fill="#e6e6e6"/>`).join('')}<path d="M70 20L58 46M78 22L64 46" stroke="#a0673a" stroke-width="3" stroke-linecap="round"/>`,
    // 粒粒皆辛苦：每一粒米都很珍貴（米粒和愛心）
    `${sky('#fff6f0')}${[[30, 40], [50, 34], [70, 40], [40, 58], [60, 58], [50, 74]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4.6" fill="#fff" stroke="#c9b28a" stroke-width="2"/>`).join('')}${heart(50, 22, 0.7)}${heart(20, 76, 0.5)}${heart(82, 74, 0.5)}`,
  ],
  jingye: [
    // 床前明月光：床，月光照進窗戶
    `${sky('#1d2b5c')}<rect x="56" y="10" width="34" height="34" fill="#2f4a8f" stroke="#c9a24a" stroke-width="3"/>${moon(73, 26, 9)}<path d="M56 44L24 80H70L90 44Z" fill="#fff6c8" opacity=".35"/><rect x="8" y="60" width="44" height="18" rx="4" fill="#c08a52"/><rect x="8" y="52" width="16" height="10" rx="4" fill="#fff"/><rect x="8" y="76" width="4" height="10" fill="#7a5230"/><rect x="48" y="76" width="4" height="10" fill="#7a5230"/>`,
    // 疑是地上霜：地上白白亮亮的，好像霜
    `${sky('#22346a')}<rect x="0" y="62" width="100" height="38" fill="#3a4c84"/>${[[20, 74], [36, 82], [52, 72], [68, 84], [84, 76], [44, 92], [76, 94]].map(([x, y]) => `<g stroke="#e8f4ff" stroke-width="2" stroke-linecap="round"><path d="M${x - 5} ${y}H${x + 5}M${x} ${y - 5}V${y + 5}M${x - 3.5} ${y - 3.5}L${x + 3.5} ${y + 3.5}M${x + 3.5} ${y - 3.5}L${x - 3.5} ${y + 3.5}"/></g>`).join('')}${question(50, 44, '#ffe27a')}`,
    // 舉頭望明月：抬頭看月亮
    `${sky('#1d2b5c')}${moon(72, 22, 13)}${[[16, 16], [34, 30], [88, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/>`).join('')}${kid(36, 66, { c: '#ff7aa8', look: 'up', s: 1.2 })}${arrowUp(56, 56, '#ffe27a')}`,
    // 低頭思故鄉：低頭想家
    `${sky('#22346a')}${kid(30, 66, { c: '#ff7aa8', look: 'down', s: 1.2 })}${bubble(68, 34, house(68, 32, 0.8))}${[[60, 54], [52, 62]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 - i}" fill="#fff"/>`).join('')}`,
  ],
  cao: [
    // 離離原上草：原野上長滿小草
    `${sky('#d6efff')}${ground('#8fd67a', 56)}${[10, 24, 38, 52, 66, 80, 94, 17, 45, 73].map((x, i) => grassTuft(x, i > 6 ? 96 : 80, i % 2 ? '#4caf50' : '#5cbf60')).join('')}`,
    // 一歲一枯榮：一半綠一半黃（年年變綠又變黃）
    `<rect width="50" height="100" fill="#e0f4ff"/><rect x="50" width="50" height="100" fill="#fff0d8"/><rect y="62" width="50" height="38" fill="#8fd67a"/><rect x="50" y="62" width="50" height="38" fill="#d8b46a"/>${grassTuft(16, 86)}${grassTuft(34, 90)}${grassTuft(66, 86, '#c9a24a')}${grassTuft(84, 90, '#b08a3a')}<path d="M34 30A16 16 0 0 1 66 30" stroke="#ff8a3d" stroke-width="3" fill="none"/><path d="M62 24L66 30L58 32" stroke="#ff8a3d" stroke-width="3" fill="none"/><path d="M66 44A16 16 0 0 1 34 44" stroke="#4caf50" stroke-width="3" fill="none"/><path d="M38 50L34 44L42 42" stroke="#4caf50" stroke-width="3" fill="none"/>`,
    // 野火燒不盡：火燒草地
    `${sky('#ffe0c8')}${ground('#8a6a3a', 66)}${[22, 50, 78].map((x) => `<path d="M${x} 84Q${x - 14} 64 ${x - 2} 44Q${x} 58 ${x + 6} 52Q${x + 14} 70 ${x} 84Z" fill="#ff6b3d"/><path d="M${x} 82Q${x - 6} 70 ${x} 62Q${x + 6} 72 ${x} 82Z" fill="#ffd34d"/>`).join('')}${grassTuft(36, 92, '#6a5a2a')}${grassTuft(64, 94, '#6a5a2a')}`,
    // 春風吹又生：春風一吹，小芽又長出來
    `${sky('#e8f8e0')}${ground('#8a6a3a', 72)}${[20, 44, 68, 88].map((x) => `<path d="M${x} 80V66" stroke="#4caf50" stroke-width="3"/><path d="M${x} 68q-8 -8 -2 -12q6 4 2 12ZM${x} 68q8 -8 2 -12q-6 4 -2 12Z" fill="#7bd36b"/>`).join('')}<path d="M8 30q12 -8 24 0t24 0M18 44q12 -8 24 0t24 0" stroke="#7fc4ff" stroke-width="3" fill="none" stroke-linecap="round"/>${cloud(76, 22, 0.9)}`,
  ],
  chunxiao: [
    // 春眠不覺曉：睡得好香，太陽都出來了
    `${sky('#ffe8c8')}${sun(80, 20, 10)}<rect x="10" y="56" width="62" height="20" rx="5" fill="#ffb3c7"/><rect x="10" y="50" width="18" height="12" rx="5" fill="#fff"/><circle cx="20" cy="48" r="8" fill="#ffd9b8"/><path d="M16 48h3M22 48h3" stroke="#3a2a22" stroke-width="1.5"/><text x="34" y="40" font-size="12" font-weight="900" fill="#5a6bd8">z</text><text x="42" y="30" font-size="15" font-weight="900" fill="#5a6bd8">z</text><rect x="10" y="76" width="4" height="10" fill="#7a5230"/><rect x="68" y="76" width="4" height="10" fill="#7a5230"/>`,
    // 處處聞啼鳥：到處都是鳥叫聲
    `${sky('#e0f4ff')}${tree(18, 70, 1.1)}${tree(82, 74, 0.9)}${bird(22, 52, 0.9)}${bird(50, 40, 1, '#5ab4f0')}${bird(80, 56, 0.8, '#ffb300')}${note(36, 30)}${note(64, 26, '#e5484d')}${note(66, 50)}`,
    // 夜來風雨聲：晚上颳風下雨
    `${sky('#2a3460')}${cloud(40, 26, 1.4, '#9aa8b4')}${cloud(70, 34, 1.1, '#8a96a2')}${[[24, 48], [36, 56], [50, 46], [62, 58], [74, 50], [86, 60], [30, 72], [56, 74], [80, 78]].map(([x, y]) => `<path d="M${x} ${y}l-4 9" stroke="#7fc4ff" stroke-width="2.4" stroke-linecap="round"/>`).join('')}<path d="M8 88q10 -6 20 0t20 0" stroke="#cfd8e0" stroke-width="2.5" fill="none"/>`,
    // 花落知多少：地上好多花瓣
    `${sky('#fff0f4')}${ground('#9ed07a', 70)}${tree(70, 54, 1.2, '#7bd36b')}${[[20, 80], [34, 86], [48, 78], [28, 92], [56, 90], [42, 94], [64, 84], [14, 90]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.6" transform="rotate(${i * 40} ${x} ${y})" fill="#ff9ab8"/>`).join('')}${question(30, 40, '#e5484d')}`,
  ],
  guanque: [
    // 白日依山盡：太陽靠著山下山
    `${sky('#ffd8a8')}${sun(52, 46, 13, '#ff8a3d')}${mountain('#7a8fb0', 80)}`,
    // 黃河入海流：黃色的河流到藍色的海
    `${sky('#e0f0ff')}<rect y="40" width="100" height="60" fill="#b5dc8a"/><path d="M0 50Q30 56 40 70Q52 86 100 80V100H60Q46 92 34 78Q24 64 0 62Z" fill="#e0b050"/><rect x="74" y="72" width="26" height="28" fill="#4a90d9"/><path d="M78 84q4 -3 8 0t8 0" stroke="#fff" stroke-width="2" fill="none"/><path d="M16 58l8 4M44 78l8 6" stroke="#fff3c4" stroke-width="2"/>`,
    // 欲窮千里目：想看得好遠好遠
    `${sky('#d6efff')}${mountain('#a8c8a0', 88)}${kid(22, 64, { c: '#5b8def', s: 1.1 })}<path d="M30 52H44" stroke="#3a2a22" stroke-width="2"/><rect x="28" y="48" width="8" height="7" rx="2" fill="#3a3f4a"/><path d="M40 52Q64 40 92 36" stroke="#ff6b3d" stroke-width="2.5" stroke-dasharray="4 3" fill="none"/>${cloud(78, 22, 0.8)}`,
    // 更上一層樓：再爬上一層樓
    `${sky('#e8f4ff')}<rect x="30" y="64" width="40" height="30" fill="#c9905a"/><path d="M24 64H76L50 50Z" fill="#8a3a2a"/><rect x="34" y="34" width="32" height="18" fill="#d8a46a"/><path d="M28 34H72L50 18Z" fill="#8a3a2a"/><rect x="44" y="76" width="12" height="18" fill="#7a5230"/>${arrowUp(82, 74)}${kid(82, 82, { c: '#ff7aa8', s: 0.6, look: 'up' })}`,
  ],
  changgan: [
    // 君家何處住：你的家住在哪裡呀？
    `${sky('#e0f4ff')}${water(70)}${boat(30, 74, 1)}${kid(30, 60, { c: '#ff7aa8', s: 0.7 })}${bubble(66, 30, `${house(62, 30, 0.6)}${question(74, 38)}`)}`,
    // 妾住在橫塘：我住在橫塘（水塘旁邊的家）
    `${sky('#e8f8f0')}<rect y="50" width="100" height="50" fill="#9ed07a"/><ellipse cx="54" cy="80" rx="40" ry="12" fill="#7cc6f0"/>${house(30, 46, 1.1)}${kid(70, 58, { c: '#ff7aa8', s: 0.8 })}<path d="M78 52L88 44" stroke="#ffd9b8" stroke-width="3" stroke-linecap="round"/>`,
    // 停船暫借問：把船停下來問一問
    `${sky('#e0f4ff')}${water(66)}${boat(28, 72, 0.9)}${boat(72, 72, 0.9)}${kid(28, 60, { c: '#ff7aa8', s: 0.6 })}${kid(72, 60, { c: '#5b8def', s: 0.6 })}<ellipse cx="44" cy="30" rx="18" ry="12" fill="#fff" stroke="#9aa8b4" stroke-width="2"/><path d="M36 30h16M36 26h12" stroke="#9aa8b4" stroke-width="2"/><path d="M36 40l-4 8l10 -6" fill="#fff" stroke="#9aa8b4" stroke-width="2"/>`,
    // 或恐是同鄉：說不定我們是同一個地方的人
    `${sky('#fff6e0')}${house(50, 30, 1.3)}${kid(28, 70, { c: '#ff7aa8', s: 0.9 })}${kid(72, 70, { c: '#5b8def', s: 0.9 })}${heart(50, 62, 0.6, '#ffb300')}`,
  ],
  lingche: [
    // 蒼蒼竹林寺：綠綠的竹林裡有寺廟
    `${sky('#e0f0e8')}${[6, 16, 26, 74, 84, 94].map((x, i) => bamboo(x, 70 + (i % 2) * 14)).join('')}<rect x="36" y="56" width="28" height="26" fill="#d8a46a"/><path d="M30 58H70L60 44H40Z" fill="#6a4a3a"/><path d="M28 58q22 -6 44 0" stroke="#6a4a3a" stroke-width="3" fill="none"/><rect x="46" y="66" width="8" height="16" fill="#7a5230"/>${ground('#7cb36a', 82)}`,
    // 杳杳鐘聲晚：傍晚遠遠傳來鐘聲
    `${sky('#ffc89a')}<path d="M36 30Q36 16 50 16Q64 16 64 30V56H36Z" fill="#c9a24a"/><rect x="32" y="56" width="36" height="6" rx="3" fill="#a8843a"/><circle cx="50" cy="64" r="4" fill="#a8843a"/>${[1, 2, 3].map((k) => `<path d="M${70 + k * 6} ${30 - k * 2}Q${76 + k * 7} 42 ${70 + k * 6} ${54 + k * 2}" stroke="#7a5230" stroke-width="2.5" fill="none" opacity="${1 - k * 0.25}"/><path d="M${30 - k * 6} ${30 - k * 2}Q${24 - k * 7} 42 ${30 - k * 6} ${54 + k * 2}" stroke="#7a5230" stroke-width="2.5" fill="none" opacity="${1 - k * 0.25}"/>`).join('')}`,
    // 荷笠帶斜陽：戴著斗笠，背後是夕陽
    `${sky('#ffb88a')}${sun(76, 58, 14, '#ff7a3d')}${ground('#c8a26a', 76)}${kid(36, 62, { c: '#6a8a9a', s: 1.2 })}${hat(36, 44, 1.2)}`,
    // 青山獨歸遠：一個人走回青青的山裡
    `${sky('#e8f4ff')}${mountain('#4f9a5a', 72)}<path d="M10 100Q40 86 56 70Q62 64 66 58" stroke="#d8c08a" stroke-width="5" fill="none"/>${kid(58, 66, { c: '#6a8a9a', s: 0.45 })}${hat(58, 58, 0.45)}`,
  ],
  songbie: [
    // 山中相送罷：在山裡揮手說再見
    `${sky('#e0f4ff')}${mountain('#8fc48a', 70)}${kid(30, 72, { c: '#5b8def', s: 1 })}<path d="M38 60l8 -10" stroke="#ffd9b8" stroke-width="3.5" stroke-linecap="round"/>${kid(74, 64, { c: '#6a8a9a', s: 0.6 })}<path d="M48 44q4 -4 8 0M50 38q6 -6 12 0" stroke="#ff8a3d" stroke-width="2" fill="none"/>`,
    // 日暮掩柴扉：太陽下山，把木頭門關起來
    `${sky('#ffc89a')}${sun(78, 30, 10, '#ff7a3d')}${ground('#c8a26a', 80)}<rect x="20" y="36" width="44" height="44" fill="#a0673a"/><rect x="24" y="40" width="17" height="40" fill="#c08a52"/><rect x="43" y="40" width="17" height="40" fill="#c08a52"/><path d="M28 50h9M28 62h9M47 50h9M47 62h9" stroke="#7a5230" stroke-width="2"/><path d="M16 36H68L42 20Z" fill="#7a5230"/>`,
    // 春草明年綠：明年春天，小草又綠了
    `${sky('#e8f8e0')}${ground('#8fd67a', 64)}${[14, 30, 46, 62, 78, 92].map((x) => grassTuft(x, 86)).join('')}<path d="M20 26h22v22H20Z" fill="#fff" stroke="#e5484d" stroke-width="2.5"/><rect x="20" y="26" width="22" height="6" fill="#e5484d"/><path d="M26 40q5 -8 10 0" stroke="#4caf50" stroke-width="3" fill="none"/>${sun(76, 26, 9)}`,
    // 王孫歸不歸：好朋友會不會回來呢？
    `${sky('#e0f4ff')}${house(28, 62, 1.4)}<path d="M50 90Q70 80 84 70" stroke="#d8c08a" stroke-width="5" fill="none"/>${kid(80, 70, { c: '#6a8a9a', s: 0.6 })}${question(58, 40)}`,
  ],
};

export function poemPic(id, i, size = 160) {
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}"><clipPath id="pc-${id}-${i}"><rect width="100" height="100" rx="12"/></clipPath><g clip-path="url(#pc-${id}-${i})">${POEM_ART[id][i]}</g></svg>`;
}
// 學堂選單的圖示：卷軸＋毛筆
export const POEM_ICON = `<rect x="14" y="14" width="72" height="72" rx="10" fill="#fff6dc" stroke="#c9905a" stroke-width="4"/><rect x="8" y="10" width="84" height="10" rx="5" fill="#a0673a"/><rect x="8" y="80" width="84" height="10" rx="5" fill="#a0673a"/>
  ${[30, 44, 58].map((x) => `<path d="M${x} 28V${70}" stroke="#3a2a22" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>`).join('')}<circle cx="72" cy="66" r="6" fill="#e5484d"/>`;

// 國字＋注音（11/30）：每個字右邊直直排注音、聲調在注音右邊（教科書的樣子）。
// text：國字；zy：注音，一字一個用空白分開（data/poems.js 的 POEM_ZY）
const TONES = 'ˊˇˋ˙';
export function zyText(text, zy, cls = '') {
  const syl = zy.split(' ');
  return `<span class="zyt ${cls}">${[...text].map((c, i) => {
    const s = syl[i] || '';
    const tone = TONES.includes(s.slice(-1)) ? s.slice(-1) : '';
    const sym = [...(tone ? s.slice(0, -1) : s)];
    const light = tone === '˙';
    return `<span class="zc"><b>${c}</b><span class="zy n${sym.length}">${light ? '<em class="lt">˙</em>' : ''}${sym.map((x) => `<i>${x}</i>`).join('')}${tone && !light ? `<em class="t">${tone}</em>` : ''}</span></span>`;
  }).join('')}</span>`;
}
