import { state } from '../core/store.js';
// 原創角色與小孩頭像（SVG）。角色畫在 240x320 的框內，腳底在 y=320。

const eye = (x, y, lid) => `
  <g class="eye"><circle cx="${x}" cy="${y}" r="12" fill="#1d2433"/><circle cx="${x + 4}" cy="${y - 4}" r="4" fill="#fff"/>
    <rect class="eyelid" x="${x - 14}" y="${y - 14}" width="28" height="28" rx="12" fill="${lid}"/>
    <path class="shut" d="M${x - 11} ${y}Q${x} ${y + 10} ${x + 11} ${y}" fill="none" stroke="#1d2433" stroke-width="4" stroke-linecap="round"/></g>`;
const eyes = (lx, rx, y, lid) => eye(lx, y, lid) + eye(rx, y, lid);

const zzz = `
  <g class="zzz" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
    <path class="z z1" d="M196 60 h22 l-22 26 h22"/>
    <path class="z z2" d="M214 14 h16 l-16 20 h16"/>
  </g>`;

function dudu(extra = '') {
  return `
  <g class="char dudu">
    <ellipse cx="120" cy="312" rx="96" ry="10" fill="#000" opacity=".12"/>
    <ellipse cx="88" cy="306" rx="30" ry="12" fill="#f6a23c"/>
    <ellipse cx="152" cy="306" rx="30" ry="12" fill="#f6a23c"/>
    <g class="arm arm-l"><ellipse cx="30" cy="205" rx="20" ry="58" fill="#26334d" transform="rotate(16 30 205)"/></g>
    <g class="arm arm-r"><ellipse cx="210" cy="205" rx="20" ry="58" fill="#26334d" transform="rotate(-16 210 205)"/></g>
    <path d="M120 22C190 22 216 100 216 190C216 270 176 305 120 305C64 305 24 270 24 190C24 100 50 22 120 22Z" fill="#2f3e5c"/>
    <path d="M120 100C170 100 190 150 190 205C190 265 160 292 120 292C80 292 50 265 50 205C50 150 70 100 120 100Z" fill="#fff"/>
    <circle cx="88" cy="104" r="38" fill="#fff"/><circle cx="152" cy="104" r="38" fill="#fff"/>
    ${eyes(90, 150, 106, '#fff')}
    <circle cx="64" cy="132" r="11" fill="#ff9fb0" opacity=".75"/><circle cx="176" cy="132" r="11" fill="#ff9fb0" opacity=".75"/>
    <ellipse class="mouth" cx="120" cy="146" rx="14" ry="12" fill="#c9462c"/>
    <path d="M98 128Q120 116 142 128Q132 146 120 148Q108 146 98 128Z" fill="#f6a23c"/>
    <path d="M120 178L88 162V196Z" fill="#5fc3e8"/><path d="M120 178L152 162V196Z" fill="#5fc3e8"/>
    <circle cx="120" cy="178" r="9" fill="#3aa6d0"/>
    ${extra}
    ${zzz}
  </g>`;
}

function kiki(extra = '') {
  return `
  <g class="char kiki">
    <ellipse cx="120" cy="312" rx="92" ry="10" fill="#000" opacity=".12"/>
    <g class="tail">
      <path d="M160 268C236 262 256 176 214 134C226 192 196 222 158 232Z" fill="#f08a3c"/>
      <path d="M214 134C236 154 242 182 232 204C226 178 218 162 206 150Z" fill="#fff7ea"/>
    </g>
    <ellipse cx="94" cy="306" rx="26" ry="11" fill="#5a3a2a"/>
    <ellipse cx="146" cy="306" rx="26" ry="11" fill="#5a3a2a"/>
    <g class="arm arm-l"><ellipse cx="62" cy="228" rx="15" ry="42" fill="#f08a3c" transform="rotate(20 62 228)"/><circle cx="50" cy="262" r="13" fill="#5a3a2a"/></g>
    <g class="arm arm-r"><ellipse cx="178" cy="228" rx="15" ry="42" fill="#f08a3c" transform="rotate(-20 178 228)"/><circle cx="190" cy="262" r="13" fill="#5a3a2a"/></g>
    <ellipse cx="120" cy="240" rx="58" ry="68" fill="#f08a3c"/>
    <ellipse cx="120" cy="252" rx="36" ry="48" fill="#fff7ea"/>
    <path d="M46 74L36 4L100 40Z" fill="#f08a3c"/><path d="M52 60L47 24L82 44Z" fill="#5a3a2a"/>
    <path d="M194 74L204 4L140 40Z" fill="#f08a3c"/><path d="M188 60L193 24L158 44Z" fill="#5a3a2a"/>
    <ellipse cx="120" cy="106" rx="90" ry="72" fill="#f08a3c"/>
    <path d="M30 108C40 166 96 184 120 152C144 184 200 166 210 108C190 142 150 136 120 118C90 136 50 142 30 108Z" fill="#fff7ea"/>
    ${eyes(84, 156, 98, '#f08a3c')}
    <ellipse class="mouth" cx="120" cy="150" rx="13" ry="11" fill="#b8412f"/>
    <path d="M104 142Q120 156 136 142" fill="none" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="120" cy="130" rx="11" ry="8" fill="#3a2a22"/>
    <path d="M70 176Q120 204 170 176L166 196Q120 222 74 196Z" fill="#3fb58a"/>
    <path d="M150 196L176 232L154 226L146 204Z" fill="#2f9a73"/>
    ${extra}
    ${zzz}
  </g>`;
}

// 小熊波波：貪吃、憨厚（原創造型）
function bobo(extra = '') {
  return `
  <g class="char bobo">
    <ellipse cx="120" cy="312" rx="96" ry="10" fill="#000" opacity=".12"/>
    <ellipse cx="86" cy="304" rx="32" ry="14" fill="#7a4a1e"/><ellipse cx="154" cy="304" rx="32" ry="14" fill="#7a4a1e"/>
    <g class="arm arm-l"><ellipse cx="40" cy="222" rx="24" ry="50" fill="#a0672e" transform="rotate(18 40 222)"/><circle cx="28" cy="264" r="18" fill="#8a5527"/></g>
    <g class="arm arm-r"><ellipse cx="200" cy="222" rx="24" ry="50" fill="#a0672e" transform="rotate(-18 200 222)"/><circle cx="212" cy="264" r="18" fill="#8a5527"/></g>
    <ellipse cx="120" cy="236" rx="86" ry="78" fill="#a0672e"/>
    <ellipse cx="120" cy="250" rx="56" ry="52" fill="#e8c08a"/>
    <circle cx="48" cy="48" r="30" fill="#a0672e"/><circle cx="48" cy="48" r="16" fill="#e8c08a"/>
    <circle cx="192" cy="48" r="30" fill="#a0672e"/><circle cx="192" cy="48" r="16" fill="#e8c08a"/>
    <ellipse cx="120" cy="112" rx="90" ry="78" fill="#a0672e"/>
    <ellipse cx="120" cy="144" rx="44" ry="33" fill="#e8c08a"/>
    ${eyes(86, 154, 102, '#a0672e')}
    <circle cx="58" cy="132" r="12" fill="#ff9fb0" opacity=".7"/><circle cx="182" cy="132" r="12" fill="#ff9fb0" opacity=".7"/>
    <ellipse cx="120" cy="128" rx="15" ry="11" fill="#3a2a22"/>
    <ellipse class="mouth" cx="120" cy="158" rx="12" ry="10" fill="#b8412f"/>
    <path d="M104 150Q120 164 136 150" fill="none" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"/>
    <path d="M70 186Q120 206 170 186L160 228Q120 244 80 228Z" fill="#ffd34d"/>
    <path d="M112 200V222M106 204h12M128 200v22" stroke="#e0a800" stroke-width="4" stroke-linecap="round"/>
    ${extra}
    ${zzz}
  </g>`;
}

// 小羊棉棉：害羞、愛睡（原創造型）
const wool = (pts, r, fill = '#fff') => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');
function mian(extra = '') {
  return `
  <g class="char mian">
    <ellipse cx="120" cy="312" rx="90" ry="10" fill="#000" opacity=".12"/>
    <rect x="80" y="262" width="22" height="50" rx="10" fill="#5a4a4a"/><rect x="138" y="262" width="22" height="50" rx="10" fill="#5a4a4a"/>
    <g class="arm arm-l"><ellipse cx="44" cy="226" rx="18" ry="40" fill="#f6d6c8" transform="rotate(20 44 226)"/></g>
    <g class="arm arm-r"><ellipse cx="196" cy="226" rx="18" ry="40" fill="#f6d6c8" transform="rotate(-20 196 226)"/></g>
    ${wool([[70, 200], [120, 186], [170, 200], [56, 244], [184, 244], [76, 280], [120, 290], [164, 280], [120, 240]], 40, '#eee')}
    ${wool([[70, 196], [120, 182], [170, 196], [58, 240], [182, 240], [78, 276], [120, 286], [162, 276], [120, 236]], 37)}
    <ellipse cx="40" cy="104" rx="34" ry="16" fill="#f6d6c8" transform="rotate(-24 40 104)"/>
    <ellipse cx="200" cy="104" rx="34" ry="16" fill="#f6d6c8" transform="rotate(24 200 104)"/>
    <ellipse cx="120" cy="118" rx="66" ry="60" fill="#f6d6c8"/>
    ${wool([[82, 64], [120, 52], [158, 64], [100, 48], [140, 48]], 24, '#eee')}
    ${wool([[82, 60], [120, 48], [158, 60], [100, 44], [140, 44]], 22)}
    ${eyes(94, 146, 116, '#f6d6c8')}
    <circle cx="74" cy="140" r="11" fill="#ff9fb0" opacity=".8"/><circle cx="166" cy="140" r="11" fill="#ff9fb0" opacity=".8"/>
    <ellipse cx="120" cy="140" rx="9" ry="6" fill="#c98a8a"/>
    <ellipse class="mouth" cx="120" cy="154" rx="10" ry="8" fill="#c9462c"/>
    <path d="M110 150Q120 158 130 150" fill="none" stroke="#7a4a4a" stroke-width="3" stroke-linecap="round"/>
    ${extra}
    ${zzz}
  </g>`;
}

// 貓頭鷹咕咕老師：博學、溫和（原創造型）
function gugu(extra = '') {
  const chev = [[100, 214], [140, 214], [120, 238], [100, 262], [140, 262], [120, 286]]
    .map(([x, y]) => `<path d="M${x - 9} ${y}Q${x} ${y + 9} ${x + 9} ${y}" fill="none" stroke="#c9a77a" stroke-width="4" stroke-linecap="round"/>`).join('');
  return `
  <g class="char gugu">
    <ellipse cx="120" cy="312" rx="92" ry="10" fill="#000" opacity=".12"/>
    <path d="M88 296l-10 16M96 298v16M104 296l10 16M136 296l-10 16M144 298v16M152 296l10 16" stroke="#f0a43c" stroke-width="7" stroke-linecap="round"/>
    <g class="arm arm-l"><path d="M44 150Q4 210 30 282Q60 262 66 200Z" fill="#6e5236"/></g>
    <g class="arm arm-r"><path d="M196 150Q236 210 210 282Q180 262 174 200Z" fill="#6e5236"/></g>
    <path d="M120 40C196 40 212 120 210 200C208 270 176 306 120 306C64 306 32 270 30 200C28 120 44 40 120 40Z" fill="#8a6a4a"/>
    <path d="M36 70L48 16L86 50Z" fill="#8a6a4a"/><path d="M204 70L192 16L154 50Z" fill="#8a6a4a"/>
    <ellipse cx="120" cy="246" rx="62" ry="58" fill="#f3e2c4"/>${chev}
    <circle cx="86" cy="112" r="40" fill="#f3e2c4"/><circle cx="154" cy="112" r="40" fill="#f3e2c4"/>
    ${eyes(88, 152, 112, '#f3e2c4')}
    <circle cx="88" cy="112" r="25" fill="none" stroke="#3a2a22" stroke-width="5"/><circle cx="152" cy="112" r="25" fill="none" stroke="#3a2a22" stroke-width="5"/>
    <path d="M113 110Q120 104 127 110" fill="none" stroke="#3a2a22" stroke-width="5"/>
    <circle cx="58" cy="146" r="10" fill="#ff9fb0" opacity=".7"/><circle cx="182" cy="146" r="10" fill="#ff9fb0" opacity=".7"/>
    <ellipse class="mouth" cx="120" cy="164" rx="9" ry="7" fill="#b8412f"/>
    <path d="M108 136H132L120 160Z" fill="#f0a43c"/>
    <g transform="translate(120 34) rotate(-8)"><path d="M-62 0L0 -24L62 0L0 24Z" fill="#2b2f3a"/><path d="M-30 6V24Q0 38 30 24V6" fill="#2b2f3a"/><path d="M40 4V42" stroke="#ffd34d" stroke-width="4"/><circle cx="40" cy="46" r="7" fill="#ffd34d"/></g>
    ${extra}
    ${zzz}
  </g>`;
}

// 聖誕老公公（原創造型）
function santa(extra = '') {
  return `
  <g class="char santa">
    <ellipse cx="120" cy="312" rx="100" ry="10" fill="#000" opacity=".12"/>
    <ellipse cx="88" cy="304" rx="32" ry="14" fill="#2b2320"/><ellipse cx="152" cy="304" rx="32" ry="14" fill="#2b2320"/>
    <g class="arm arm-l"><ellipse cx="34" cy="214" rx="24" ry="54" fill="#d93a3a" transform="rotate(18 34 214)"/><circle cx="22" cy="262" r="20" fill="#3a8f4f"/></g>
    <g class="arm arm-r"><ellipse cx="206" cy="214" rx="24" ry="54" fill="#d93a3a" transform="rotate(-18 206 214)"/><circle cx="218" cy="262" r="20" fill="#3a8f4f"/></g>
    <ellipse cx="120" cy="230" rx="92" ry="82" fill="#d93a3a"/>
    <rect x="108" y="160" width="24" height="146" fill="#fff"/>
    <rect x="30" y="234" width="180" height="26" fill="#2b2320"/>
    <rect x="102" y="230" width="36" height="34" rx="4" fill="none" stroke="#ffd34d" stroke-width="7"/>
    <circle cx="120" cy="110" r="62" fill="#ffd9b8"/>
    <path d="M56 112Q46 196 120 220Q194 196 184 112Q160 152 120 150Q80 152 56 112Z" fill="#fff"/>
    ${eyes(98, 142, 102, '#ffd9b8')}
    <circle cx="98" cy="102" r="20" fill="none" stroke="#8a5a2b" stroke-width="4"/><circle cx="142" cy="102" r="20" fill="none" stroke="#8a5a2b" stroke-width="4"/>
    <path d="M118 102h4" stroke="#8a5a2b" stroke-width="4"/>
    <circle cx="70" cy="126" r="11" fill="#ff9fb0" opacity=".8"/><circle cx="170" cy="126" r="11" fill="#ff9fb0" opacity=".8"/>
    <ellipse class="mouth" cx="120" cy="156" rx="12" ry="10" fill="#c9462c"/>
    <ellipse cx="100" cy="140" rx="24" ry="12" fill="#fff"/><ellipse cx="140" cy="140" rx="24" ry="12" fill="#fff"/>
    <circle cx="120" cy="128" r="11" fill="#ff9f8a"/>
    <path d="M52 80Q58 16 128 12Q192 8 218 70L198 84Z" fill="#d93a3a"/>
    <rect x="48" y="72" width="146" height="28" rx="14" fill="#fff"/>
    <circle cx="218" cy="72" r="18" fill="#fff"/>
    ${extra}
    ${zzz}
  </g>`;
}

// 睡帽（平安夜用）

// 小河馬噗噗：穩重、很注意安全的司機（原創造型）
function pupu(extra = '') {
  return `
  <g class="char pupu">
    <ellipse cx="120" cy="312" rx="98" ry="10" fill="#000" opacity=".12"/>
    <ellipse cx="88" cy="304" rx="28" ry="12" fill="#7d6fb8"/><ellipse cx="152" cy="304" rx="28" ry="12" fill="#7d6fb8"/>
    <g class="arm arm-l"><ellipse cx="44" cy="220" rx="20" ry="44" fill="#9d8fd0" transform="rotate(20 44 220)"/></g>
    <g class="arm arm-r"><ellipse cx="196" cy="220" rx="20" ry="44" fill="#9d8fd0" transform="rotate(-20 196 220)"/></g>
    <ellipse cx="120" cy="232" rx="84" ry="78" fill="#9d8fd0"/>
    <ellipse cx="120" cy="246" rx="52" ry="54" fill="#c9bff0"/>
    <circle cx="62" cy="52" r="16" fill="#9d8fd0"/><circle cx="62" cy="52" r="8" fill="#e8a0b8"/>
    <circle cx="178" cy="52" r="16" fill="#9d8fd0"/><circle cx="178" cy="52" r="8" fill="#e8a0b8"/>
    <ellipse cx="120" cy="96" rx="76" ry="58" fill="#9d8fd0"/>
    ${eyes(92, 148, 86, '#9d8fd0')}
    <ellipse cx="120" cy="140" rx="70" ry="40" fill="#c9bff0"/>
    <ellipse cx="98" cy="126" rx="6" ry="8" fill="#6a5ca8"/><ellipse cx="142" cy="126" rx="6" ry="8" fill="#6a5ca8"/>
    <circle cx="64" cy="128" r="10" fill="#ff9fb0" opacity=".6"/><circle cx="176" cy="128" r="10" fill="#ff9fb0" opacity=".6"/>
    <ellipse class="mouth" cx="120" cy="156" rx="16" ry="9" fill="#b8412f"/>
    <path d="M100 150Q120 164 140 150" fill="none" stroke="#6a5ca8" stroke-width="4" stroke-linecap="round"/>
    <g transform="translate(120 44)"><path d="M-58 4Q-56 -34 0 -38Q56 -34 58 4Z" fill="#2f6fd6"/><path d="M-60 4H74Q76 16 60 16H-60Z" fill="#1f4fa8"/>
      <circle cx="0" cy="-16" r="11" fill="#ffd34d"/><path d="M-6 -16h12M0 -22v12" stroke="#2f6fd6" stroke-width="3"/></g>
    ${extra}
    ${zzz}
  </g>`;
}

// 小狗豆豆：勤勞的牧羊犬，照顧農場動物（原創造型）
function doudou(extra = '') {
  return `
  <g class="char doudou">
    <ellipse cx="120" cy="312" rx="88" ry="10" fill="#000" opacity=".12"/>
    <g class="tail"><path d="M168 258Q226 236 214 186Q206 216 166 236Z" fill="#c98b4f"/><path d="M214 186Q222 198 216 212Q210 200 206 196Z" fill="#fff4e2"/></g>
    <ellipse cx="92" cy="306" rx="24" ry="11" fill="#fff4e2"/><ellipse cx="148" cy="306" rx="24" ry="11" fill="#fff4e2"/>
    <g class="arm arm-l"><ellipse cx="64" cy="226" rx="15" ry="40" fill="#c98b4f" transform="rotate(18 64 226)"/><circle cx="54" cy="260" r="13" fill="#fff4e2"/></g>
    <g class="arm arm-r"><ellipse cx="176" cy="226" rx="15" ry="40" fill="#c98b4f" transform="rotate(-18 176 226)"/><circle cx="186" cy="260" r="13" fill="#fff4e2"/></g>
    <ellipse cx="120" cy="240" rx="58" ry="66" fill="#c98b4f"/>
    <ellipse cx="120" cy="252" rx="34" ry="46" fill="#fff4e2"/>
    <path d="M70 178Q120 200 170 178L176 196Q120 222 64 196Z" fill="#e5484d"/>
    <circle cx="120" cy="206" r="10" fill="#ffd34d"/>
    <path d="M36 66Q14 120 40 156Q60 140 64 92Z" fill="#8a5a2b"/>
    <path d="M204 66Q226 120 200 156Q180 140 176 92Z" fill="#8a5a2b"/>
    <ellipse cx="120" cy="104" rx="80" ry="70" fill="#c98b4f"/>
    <path d="M150 50Q186 60 190 104Q172 84 146 86Z" fill="#fff4e2"/>
    ${eyes(88, 152, 96, '#c98b4f')}
    <ellipse cx="120" cy="142" rx="44" ry="32" fill="#fff4e2"/>
    <ellipse cx="120" cy="124" rx="14" ry="10" fill="#3a2a22"/>
    <circle cx="70" cy="132" r="10" fill="#ff9fb0" opacity=".6"/><circle cx="170" cy="132" r="10" fill="#ff9fb0" opacity=".6"/>
    <ellipse class="mouth" cx="120" cy="152" rx="11" ry="9" fill="#b8412f"/>
    <path d="M104 144Q120 156 136 144" fill="none" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"/>
    <path d="M114 158Q120 176 126 158Z" fill="#ff7f9a"/>
    ${extra}
    ${zzz}
  </g>`;
}

// 小猴子跳跳：愛爬愛盪鞦韆的運動高手（原創造型）
function tiaotiao(extra = '') {
  return `
  <g class="char tiaotiao">
    <ellipse cx="120" cy="312" rx="88" ry="10" fill="#000" opacity=".12"/>
    <g class="tail"><path d="M164 270Q236 268 226 206Q218 172 192 184Q210 190 210 212Q212 248 162 250Z" fill="#a0673a"/></g>
    <ellipse cx="94" cy="306" rx="24" ry="11" fill="#f3d2a8"/><ellipse cx="146" cy="306" rx="24" ry="11" fill="#f3d2a8"/>
    <g class="arm arm-l"><path d="M70 190Q24 230 40 280" stroke="#a0673a" stroke-width="24" fill="none" stroke-linecap="round"/><circle cx="40" cy="282" r="14" fill="#f3d2a8"/></g>
    <g class="arm arm-r"><path d="M170 190Q216 230 200 280" stroke="#a0673a" stroke-width="24" fill="none" stroke-linecap="round"/><circle cx="200" cy="282" r="14" fill="#f3d2a8"/></g>
    <ellipse cx="120" cy="240" rx="56" ry="66" fill="#a0673a"/>
    <ellipse cx="120" cy="250" rx="34" ry="44" fill="#f3d2a8"/>
    <circle cx="36" cy="110" r="30" fill="#a0673a"/><circle cx="36" cy="110" r="17" fill="#f3d2a8"/>
    <circle cx="204" cy="110" r="30" fill="#a0673a"/><circle cx="204" cy="110" r="17" fill="#f3d2a8"/>
    <ellipse cx="120" cy="104" rx="78" ry="74" fill="#a0673a"/>
    <path d="M120 74C96 46 52 62 60 104C66 148 96 172 120 172C144 172 174 148 180 104C188 62 144 46 120 74Z" fill="#f3d2a8"/>
    ${eyes(94, 146, 100, '#f3d2a8')}
    <ellipse cx="112" cy="128" rx="3.5" ry="4" fill="#5a3a22"/><ellipse cx="128" cy="128" rx="3.5" ry="4" fill="#5a3a22"/>
    <circle cx="74" cy="134" r="10" fill="#ff9fb0" opacity=".7"/><circle cx="166" cy="134" r="10" fill="#ff9fb0" opacity=".7"/>
    <ellipse class="mouth" cx="120" cy="150" rx="13" ry="10" fill="#b8412f"/>
    <path d="M100 142Q120 160 140 142" fill="none" stroke="#5a3a22" stroke-width="4" stroke-linecap="round"/>
    <path d="M46 62Q120 20 194 62" stroke="#3fb5e8" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M190 60l18 -4l-6 18Z" fill="#3fb5e8"/>
    ${extra}
    ${zzz}
  </g>`;
}

// 大象醫生 圓圓：白袍、聽診器、額鏡
function yuanyuan(extra = '') {
  return `
  <g class="char yuanyuan">
    <ellipse cx="120" cy="312" rx="96" ry="10" fill="#000" opacity=".12"/>
    <ellipse cx="90" cy="304" rx="28" ry="14" fill="#8ea6c8"/><ellipse cx="150" cy="304" rx="28" ry="14" fill="#8ea6c8"/>
    <g class="arm arm-l"><ellipse cx="50" cy="226" rx="18" ry="46" fill="#fff" transform="rotate(18 50 226)"/><circle cx="38" cy="266" r="15" fill="#9fb6d6"/></g>
    <g class="arm arm-r"><ellipse cx="190" cy="226" rx="18" ry="46" fill="#fff" transform="rotate(-18 190 226)"/><circle cx="202" cy="266" r="15" fill="#9fb6d6"/></g>
    <path d="M60 196Q120 172 180 196L188 298H52Z" fill="#fff"/>
    <path d="M120 180L98 196L120 290L142 196Z" fill="#cfe3f7"/>
    <path d="M120 186L104 206M120 186L136 206" stroke="#e6edf5" stroke-width="5"/>
    <rect x="146" y="236" width="26" height="22" rx="4" fill="#e6edf5"/><rect x="152" y="230" width="4" height="14" rx="2" fill="#5fa8e8"/>
    <ellipse cx="34" cy="112" rx="46" ry="58" fill="#9fb6d6"/><ellipse cx="38" cy="114" rx="28" ry="38" fill="#f4b8c6"/>
    <ellipse cx="206" cy="112" rx="46" ry="58" fill="#9fb6d6"/><ellipse cx="202" cy="114" rx="28" ry="38" fill="#f4b8c6"/>
    <ellipse cx="120" cy="108" rx="74" ry="70" fill="#a9bfdd"/>
    ${eyes(92, 148, 98, '#a9bfdd')}
    <circle cx="70" cy="132" r="11" fill="#ff9fb0" opacity=".7"/><circle cx="170" cy="132" r="11" fill="#ff9fb0" opacity=".7"/>
    <ellipse class="mouth" cx="92" cy="160" rx="11" ry="9" fill="#b8412f"/>
    <path class="trunk" d="M120 120Q118 168 134 186Q148 198 160 184" stroke="#a9bfdd" stroke-width="28" fill="none" stroke-linecap="round"/>
    <path d="M112 136h16M114 152h16M120 168h14" stroke="#8ea6c8" stroke-width="3" stroke-linecap="round"/>
    <path d="M84 184Q120 236 156 184" stroke="#4a5568" stroke-width="5" fill="none"/>
    <circle cx="120" cy="214" r="10" fill="#c0c8d4" stroke="#4a5568" stroke-width="4"/>
    <path d="M70 52Q120 30 170 52" stroke="#6b7a90" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="120" cy="44" r="16" fill="#e6f2ff" stroke="#8a9ab0" stroke-width="4"/><circle cx="114" cy="40" r="5" fill="#fff"/>
    ${extra}
    ${zzz}
  </g>`;
}

// 小松鼠 栗栗：超市店員，綠色圍裙、大尾巴
function lili(extra = '') {
  return `
  <g class="char lili">
    <ellipse cx="120" cy="312" rx="88" ry="10" fill="#000" opacity=".12"/>
    <g class="tail"><path d="M150 286Q244 292 236 196Q232 120 182 108Q150 106 156 140Q206 140 204 196Q200 246 148 250Z" fill="#c8783a"/>
      <path d="M190 132Q222 150 222 196" stroke="#e8a868" stroke-width="10" fill="none" stroke-linecap="round"/></g>
    <ellipse cx="96" cy="306" rx="22" ry="10" fill="#8a4f22"/><ellipse cx="144" cy="306" rx="22" ry="10" fill="#8a4f22"/>
    <g class="arm arm-l"><ellipse cx="70" cy="226" rx="14" ry="38" fill="#c8783a" transform="rotate(22 70 226)"/><circle cx="58" cy="258" r="12" fill="#8a4f22"/></g>
    <g class="arm arm-r"><ellipse cx="170" cy="226" rx="14" ry="38" fill="#c8783a" transform="rotate(-22 170 226)"/><circle cx="182" cy="258" r="12" fill="#8a4f22"/></g>
    <ellipse cx="120" cy="246" rx="54" ry="62" fill="#c8783a"/>
    <path d="M78 214H162L156 300H84Z" fill="#3fae6a"/><path d="M84 214Q120 200 156 214" stroke="#2f8f55" stroke-width="5" fill="none"/>
    <rect x="102" y="246" width="36" height="26" rx="6" fill="#2f8f55"/><path d="M110 254h20" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <path d="M58 54L52 6L96 34Z" fill="#c8783a"/><path d="M60 44L58 18L84 34Z" fill="#f2c79a"/><path d="M54 10l-6 -10M56 10l2 -12" stroke="#8a4f22" stroke-width="4" stroke-linecap="round"/>
    <path d="M182 54L188 6L144 34Z" fill="#c8783a"/><path d="M180 44L182 18L156 34Z" fill="#f2c79a"/><path d="M186 10l6 -10M184 10l-2 -12" stroke="#8a4f22" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="120" cy="108" rx="80" ry="72" fill="#c8783a"/>
    <path d="M60 116C66 164 100 178 120 178C140 178 174 164 180 116C164 140 140 130 120 124C100 130 76 140 60 116Z" fill="#f6dcc0"/>
    ${eyes(88, 152, 100, '#c8783a')}
    <ellipse cx="120" cy="132" rx="10" ry="7" fill="#5a3010"/>
    <circle cx="66" cy="136" r="10" fill="#ff9fb0" opacity=".7"/><circle cx="174" cy="136" r="10" fill="#ff9fb0" opacity=".7"/>
    <ellipse class="mouth" cx="120" cy="154" rx="11" ry="9" fill="#b8412f"/>
    <rect x="112" y="152" width="16" height="10" rx="2" fill="#fff"/>
    ${extra}
    ${zzz}
  </g>`;
}

// 長頸鹿 高高：遊樂園工作人員，紅色制服背心、工作帽（穿制服，走失時要找的人）
function gaogao(extra = '') {
  const spot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d98a3a"/>`;
  return `
  <g class="char gaogao">
    <ellipse cx="120" cy="312" rx="84" ry="10" fill="#000" opacity=".12"/>
    <rect x="88" y="262" width="22" height="48" rx="8" fill="#f5c451"/><rect x="130" y="262" width="22" height="48" rx="8" fill="#f5c451"/>
    <ellipse cx="99" cy="308" rx="16" ry="8" fill="#7a4a22"/><ellipse cx="141" cy="308" rx="16" ry="8" fill="#7a4a22"/>
    <g class="arm arm-l"><ellipse cx="68" cy="230" rx="13" ry="38" fill="#f5c451" transform="rotate(20 68 230)"/><circle cx="56" cy="262" r="11" fill="#7a4a22"/></g>
    <g class="arm arm-r"><ellipse cx="172" cy="230" rx="13" ry="38" fill="#f5c451" transform="rotate(-20 172 230)"/><circle cx="184" cy="262" r="11" fill="#7a4a22"/></g>
    <ellipse cx="120" cy="240" rx="54" ry="50" fill="#f5c451"/>
    <path d="M100 212L108 112H136L144 212Z" fill="#f5c451"/>
    ${spot(118, 140, 7)}${spot(130, 170, 8)}${spot(112, 192, 6)}
    <path d="M76 206H164L158 286H82Z" fill="#e5484d"/><path d="M120 206V286" stroke="#c43a3f" stroke-width="3"/>
    <path d="M82 206L120 236L158 206" fill="none" stroke="#ffd34d" stroke-width="5" stroke-linejoin="round"/>
    <rect x="132" y="242" width="22" height="16" rx="3" fill="#fff"/><path d="M143 245l2 4h4l-3 3l1 4l-4 -2l-4 2l1 -4l-3 -3h4z" fill="#ffc400"/>
    <path d="M98 30L94 4M144 30L150 4" stroke="#d98a3a" stroke-width="8" stroke-linecap="round"/>
    <circle cx="94" cy="4" r="9" fill="#7a4a22"/><circle cx="150" cy="4" r="9" fill="#7a4a22"/>
    <ellipse cx="68" cy="58" rx="22" ry="11" fill="#f5c451" transform="rotate(-25 68 58)"/><ellipse cx="68" cy="58" rx="12" ry="5" fill="#f4b8c6" transform="rotate(-25 68 58)"/>
    <ellipse cx="178" cy="58" rx="22" ry="11" fill="#f5c451" transform="rotate(25 178 58)"/><ellipse cx="178" cy="58" rx="12" ry="5" fill="#f4b8c6" transform="rotate(25 178 58)"/>
    <ellipse cx="122" cy="74" rx="52" ry="44" fill="#f5c451"/>
    ${spot(84, 52, 6)}${spot(160, 48, 5)}
    <path d="M84 40Q122 16 160 40L162 48H82Z" fill="#e5484d"/><path d="M150 46Q178 46 182 54H148Z" fill="#c43a3f"/>
    <circle cx="122" cy="32" r="5" fill="#ffd34d"/>
    ${eyes(102, 142, 70, '#f5c451')}
    <ellipse cx="122" cy="102" rx="34" ry="22" fill="#fae2a8"/>
    <ellipse cx="110" cy="96" rx="4" ry="3" fill="#7a4a22"/><ellipse cx="134" cy="96" rx="4" ry="3" fill="#7a4a22"/>
    <circle cx="80" cy="90" r="9" fill="#ff9fb0" opacity=".7"/><circle cx="164" cy="90" r="9" fill="#ff9fb0" opacity=".7"/>
    <ellipse class="mouth" cx="122" cy="112" rx="10" ry="7" fill="#b8412f"/>
    ${extra}
    ${zzz}
  </g>`;
}

// 獅子 勇勇：消防隊長，勇敢強壯。紅色消防頭盔、反光條消防衣
function yongyong(extra = '') {
  const mane = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return `<circle cx="${(120 + Math.cos(a) * 66).toFixed(1)}" cy="${(110 + Math.sin(a) * 62).toFixed(1)}" r="26" fill="${i % 2 ? '#c8662a' : '#d97a32'}"/>`;
  }).join('');
  return `
  <g class="char yongyong">
    <ellipse cx="120" cy="312" rx="92" ry="11" fill="#000" opacity=".12"/>
    <rect x="80" y="262" width="34" height="44" rx="10" fill="#2b2b33"/><rect x="126" y="262" width="34" height="44" rx="10" fill="#2b2b33"/>
    <rect x="74" y="296" width="44" height="14" rx="6" fill="#1a1a20"/><rect x="122" y="296" width="44" height="14" rx="6" fill="#1a1a20"/>
    <g class="arm arm-l"><ellipse cx="54" cy="224" rx="22" ry="40" fill="#e0a83a" transform="rotate(22 54 224)"/><path d="M38 228l26 8" stroke="#d8ff3c" stroke-width="7"/><circle cx="42" cy="258" r="16" fill="#f5c451"/></g>
    <g class="arm arm-r"><ellipse cx="186" cy="224" rx="22" ry="40" fill="#e0a83a" transform="rotate(-22 186 224)"/><path d="M202 228l-26 8" stroke="#d8ff3c" stroke-width="7"/><circle cx="198" cy="258" r="16" fill="#f5c451"/></g>
    <path d="M62 190Q120 170 178 190L170 278H70Z" fill="#e0a83a"/>
    <path d="M70 248H170M66 222H174" stroke="#d8ff3c" stroke-width="9"/><path d="M70 248H170M66 222H174" stroke="#c9d0d6" stroke-width="3"/>
    <path d="M120 186V278" stroke="#a87a20" stroke-width="4"/>
    ${mane}
    <circle cx="120" cy="110" r="58" fill="#f5c451"/>
    <circle cx="74" cy="72" r="14" fill="#f5c451"/><circle cx="74" cy="72" r="7" fill="#e89a6a"/>
    <circle cx="166" cy="72" r="14" fill="#f5c451"/><circle cx="166" cy="72" r="7" fill="#e89a6a"/>
    <path d="M58 70Q120 0 182 70Z" fill="#e5383b"/><path d="M50 72H190Q186 82 176 82H64Q54 82 50 72Z" fill="#c12a2d"/>
    <path d="M120 22V66" stroke="#c12a2d" stroke-width="6"/>
    <path d="M120 34l7 12h13l-10 9l4 13l-14 -8l-14 8l4 -13l-10 -9h13z" fill="#ffd34d"/>
    ${eyes(100, 140, 106, '#f5c451')}
    <path d="M90 92Q100 86 110 92M130 92Q140 86 150 92" stroke="#8a5a1a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="120" cy="138" rx="28" ry="20" fill="#fde7b0"/>
    <path d="M110 126H130L120 136Z" fill="#7a3a22"/>
    <circle cx="80" cy="132" r="10" fill="#ff9f80" opacity=".6"/><circle cx="160" cy="132" r="10" fill="#ff9f80" opacity=".6"/>
    <ellipse class="mouth" cx="120" cy="148" rx="11" ry="7" fill="#b8412f"/>
    ${extra}
    ${zzz}
  </g>`;
}

// 陸龜 森森園長：動物園園長，學識淵博、喜歡大自然、和藹可親。卡其色探險帽、圓眼鏡、口袋背心、脖子掛望遠鏡
function sensen(extra = '') {
  const scute = (x, y, r) => `<path d="M${x - r} ${y}L${x - r / 2} ${y - r * 0.86}H${x + r / 2}L${x + r} ${y}L${x + r / 2} ${y + r * 0.86}H${x - r / 2}Z" fill="#a8743a" stroke="#7a4f22" stroke-width="4"/>`;
  return `
  <g class="char sensen">
    <ellipse cx="120" cy="312" rx="98" ry="11" fill="#000" opacity=".12"/>
    <!-- 背上的殼（從前面看得到邊） -->
    <ellipse cx="120" cy="214" rx="104" ry="92" fill="#8a5a2a"/>
    ${scute(48, 190, 26)}${scute(192, 190, 26)}${scute(60, 250, 22)}${scute(180, 250, 22)}${scute(120, 136, 24)}
    <path d="M18 222Q24 300 120 304Q216 300 222 222" fill="none" stroke="#c9944e" stroke-width="10"/>
    <!-- 腳 -->
    <rect x="76" y="266" width="36" height="42" rx="16" fill="#9cb86a"/><rect x="128" y="266" width="36" height="42" rx="16" fill="#9cb86a"/>
    <path d="M80 304h8M92 306h8M132 306h8M144 304h8" stroke="#6f8c45" stroke-width="5" stroke-linecap="round"/>
    <!-- 手 -->
    <g class="arm arm-l"><ellipse cx="58" cy="222" rx="17" ry="36" fill="#9cb86a" transform="rotate(26 58 222)"/><circle cx="44" cy="252" r="14" fill="#9cb86a"/></g>
    <g class="arm arm-r"><ellipse cx="182" cy="222" rx="17" ry="36" fill="#9cb86a" transform="rotate(-26 182 222)"/><circle cx="196" cy="252" r="14" fill="#9cb86a"/>
      <path d="M196 252Q214 230 208 206Q192 214 194 240Z" fill="#5aa86a"/><path d="M196 248Q204 228 204 212" stroke="#3f8a4f" stroke-width="2" fill="none"/></g>
    <!-- 肚子和背心 -->
    <ellipse cx="120" cy="226" rx="58" ry="64" fill="#e8d9a0"/>
    ${[196, 220, 244, 268].map((y) => `<path d="M76 ${y}Q120 ${y + 8} 164 ${y}" stroke="#cdb977" stroke-width="3" fill="none"/>`).join('')}
    <path d="M66 176Q120 160 174 176L170 282Q150 290 140 280V188H100V280Q90 290 70 282Z" fill="#c9a86a"/>
    <rect x="76" y="220" width="22" height="20" rx="4" fill="#b8955a"/><rect x="142" y="220" width="22" height="20" rx="4" fill="#b8955a"/>
    <path d="M76 226h22M142 226h22" stroke="#9a7a42" stroke-width="3"/>
    <!-- 望遠鏡 -->
    <path d="M100 176Q120 214 140 176" fill="none" stroke="#5a3f22" stroke-width="4"/>
    <g transform="translate(120 206)"><rect x="-22" y="-8" width="18" height="24" rx="6" fill="#333a48"/><rect x="4" y="-8" width="18" height="24" rx="6" fill="#333a48"/><rect x="-6" y="-2" width="12" height="8" fill="#555c6a"/><circle cx="-13" cy="18" r="6" fill="#9fd0ff"/><circle cx="13" cy="18" r="6" fill="#9fd0ff"/></g>
    <!-- 脖子、頭 -->
    <rect x="98" y="138" width="44" height="40" rx="18" fill="#9cb86a"/>
    <path d="M102 150Q120 158 138 150M104 164Q120 170 136 164" stroke="#86a456" stroke-width="3" fill="none"/>
    <ellipse cx="120" cy="104" rx="58" ry="50" fill="#a9c476"/>
    <circle cx="80" cy="124" r="11" fill="#ff9fb0" opacity=".55"/><circle cx="160" cy="124" r="11" fill="#ff9fb0" opacity=".55"/>
    ${eyes(98, 142, 100, '#a9c476')}
    <g fill="none" stroke="#6a4a2a" stroke-width="4"><circle cx="98" cy="100" r="18"/><circle cx="142" cy="100" r="18"/><path d="M116 98Q120 94 124 98M80 96L66 90M160 96L174 90"/></g>
    <path d="M84 76Q98 70 110 78M130 78Q142 70 156 76" stroke="#f4f0e2" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="114" cy="122" rx="3" ry="2" fill="#5a6a3a"/><ellipse cx="126" cy="122" rx="3" ry="2" fill="#5a6a3a"/>
    <path class="mouth" d="M104 132Q120 146 136 132" fill="none" stroke="#5a3a22" stroke-width="5" stroke-linecap="round"/>
    <!-- 探險帽 -->
    <ellipse cx="120" cy="62" rx="80" ry="16" fill="#d8c08a"/>
    <path d="M70 62Q72 14 120 12Q168 14 170 62Z" fill="#e6d2a0"/>
    <path d="M72 50Q120 40 168 50L170 62Q120 52 70 62Z" fill="#4f8a4f"/>
    <path d="M150 44Q164 30 176 34Q170 48 152 50Z" fill="#6cc070"/><path d="M152 48Q162 40 172 36" stroke="#3f8a4f" stroke-width="2" fill="none"/>
    <path d="M90 30Q120 22 150 30" stroke="#f4ead0" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${extra}
    ${zzz}
  </g>`;
}

// 小白鯨 露露館長：海生館館長，喜歡唱歌（白鯨是「海洋的金絲雀」）、溫柔開朗的大姊姊。
// 圓圓的大額頭、尾鰭當腳站著、胸鰭當手；藍色水手帽（浪花徽章）、水藍色領巾、胸前別著海星館長章
function lulu(extra = '') {
  return `
  <g class="char lulu">
    <ellipse cx="120" cy="312" rx="92" ry="11" fill="#000" opacity=".12"/>
    <!-- 尾鰭（當腳） -->
    <path d="M120 262Q104 290 66 300Q60 312 78 314Q108 312 120 292Q132 312 162 314Q180 312 174 300Q136 290 120 262Z" fill="#d6e8f2" stroke="#a9c3d4" stroke-width="4" stroke-linejoin="round"/>
    <!-- 身體 -->
    <path d="M52 186Q44 116 120 108Q196 116 188 186Q184 262 120 276Q56 262 52 186Z" fill="#e4f1f8" stroke="#a9c3d4" stroke-width="4"/>
    <ellipse cx="120" cy="214" rx="48" ry="52" fill="#f7fbfd"/>
    <path d="M86 236Q120 252 154 236" stroke="#e3edf4" stroke-width="4" fill="none"/>
    <!-- 胸鰭（手） -->
    <g class="arm arm-l"><path d="M60 180Q30 196 26 232Q40 240 56 222Q66 206 68 190Z" fill="#d6e8f2" stroke="#a9c3d4" stroke-width="4" stroke-linejoin="round"/></g>
    <g class="arm arm-r"><path d="M180 180Q210 196 214 232Q200 240 184 222Q174 206 172 190Z" fill="#d6e8f2" stroke="#a9c3d4" stroke-width="4" stroke-linejoin="round"/></g>
    <!-- 領巾＋海星館長章 -->
    <path d="M78 150Q120 172 162 150L156 168Q120 186 84 168Z" fill="#5fc3ea"/>
    <path d="M112 170L104 204L120 192L136 204L128 170Z" fill="#3aa6d6"/>
    <g transform="translate(150 196)"><path d="M0 -14L4 -4L14 -4L6 3L9 13L0 7L-9 13L-6 3L-14 -4L-4 -4Z" fill="#ffb35c" stroke="#e8893a" stroke-width="2" stroke-linejoin="round"/><circle r="2.5" fill="#fff"/></g>
    <!-- 頭（大額頭） -->
    <path d="M58 118Q54 34 120 30Q186 34 182 118Q178 158 120 160Q62 158 58 118Z" fill="#ecf5fa" stroke="#a9c3d4" stroke-width="4"/>
    <ellipse cx="120" cy="64" rx="44" ry="22" fill="#fff" opacity=".9"/>
    <path d="M92 50Q108 40 124 44" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".9"/>
    <circle cx="78" cy="122" r="11" fill="#ffb0c4" opacity=".55"/><circle cx="162" cy="122" r="11" fill="#ffb0c4" opacity=".55"/>
    ${eyes(94, 146, 104, '#ecf5fa')}
    <!-- 嘴：白鯨的微笑 -->
    <path d="M84 132Q120 150 156 132" fill="none" stroke="#9ab0c0" stroke-width="4" stroke-linecap="round"/>
    <ellipse class="mouth" cx="120" cy="140" rx="10" ry="6" fill="#d9707e"/>
    <!-- 噴氣孔的小水花 -->
    <g class="lulu-spout" fill="#9fdcf6"><circle cx="120" cy="22" r="4"/><circle cx="110" cy="14" r="3"/><circle cx="130" cy="14" r="3"/></g>
    <!-- 水手帽 -->
    <g transform="rotate(-8 150 40)">
      <ellipse cx="150" cy="48" rx="40" ry="10" fill="#fff" stroke="#c6d6e2" stroke-width="3"/>
      <path d="M118 46Q120 18 150 16Q180 18 182 46Z" fill="#2f5f9e"/>
      <path d="M118 42Q150 34 182 42" stroke="#fff" stroke-width="5" fill="none"/>
      <path d="M140 30q5 -6 10 0t10 0" stroke="#9fdcf6" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="150" cy="12" r="5" fill="#e5484d"/>
    </g>
    ${extra}
    ${zzz}
  </g>`;
}


// 斑馬 斑斑警官（11/30 警察局）：親切、可靠的女警官。深藍制服、警帽、警徽；身上的條紋像斑馬線
function banban(extra = '') {
  return `
  <g class="char banban">
    <ellipse cx="120" cy="312" rx="88" ry="11" fill="#000" opacity=".12"/>
    <rect x="82" y="262" width="32" height="44" rx="10" fill="#1f2f55"/><rect x="126" y="262" width="32" height="44" rx="10" fill="#1f2f55"/>
    <rect x="78" y="296" width="40" height="14" rx="6" fill="#222"/><rect x="122" y="296" width="40" height="14" rx="6" fill="#222"/>
    <g class="arm arm-l"><ellipse cx="58" cy="222" rx="20" ry="40" fill="#2b4c9b" transform="rotate(20 58 222)"/><circle cx="46" cy="256" r="15" fill="#f4f4f4"/><path d="M38 250h16M38 258h16" stroke="#333" stroke-width="3"/></g>
    <g class="arm arm-r"><ellipse cx="182" cy="222" rx="20" ry="40" fill="#2b4c9b" transform="rotate(-20 182 222)"/><circle cx="194" cy="256" r="15" fill="#f4f4f4"/><path d="M186 250h16M186 258h16" stroke="#333" stroke-width="3"/></g>
    <path d="M64 188Q120 170 176 188L168 278H72Z" fill="#2b4c9b"/>
    <path d="M120 184V278" stroke="#1f3a7a" stroke-width="4"/>
    ${[206, 230, 254].map((y) => `<circle cx="120" cy="${y}" r="4" fill="#ffd34d"/>`).join('')}
    <path d="M72 252H168" stroke="#1a1a1a" stroke-width="9"/><rect x="112" y="246" width="16" height="12" rx="2" fill="#c9a227"/>
    <path d="M96 186L120 208L144 186" fill="#fff"/><path d="M114 196L120 230L126 196Z" fill="#1f2f55"/>
    <g transform="translate(150 212)"><path d="M0 -12L10 -6V4Q10 12 0 16Q-10 12 -10 4V-6Z" fill="#ffd34d" stroke="#c9a227" stroke-width="2"/><circle cy="2" r="3.5" fill="#2b4c9b"/></g>
    <!-- 頭：長長的臉、黑白條紋、鬃毛 -->
    <path d="M90 30Q96 6 108 24M150 30Q144 6 132 24" stroke="#1a1a1a" stroke-width="10" fill="#f4f4f4" stroke-linejoin="round"/>
    <path d="M80 70Q78 26 120 24Q162 26 160 70L156 128Q152 168 120 170Q88 168 84 128Z" fill="#f4f4f4"/>
    <path d="M86 46Q120 36 154 46M82 64Q120 54 158 64M84 84Q100 80 104 86M136 86Q140 80 156 84M86 104Q96 100 100 106M140 106Q144 100 154 104" stroke="#1a1a1a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M100 18Q120 4 140 18L136 28Q120 20 104 28Z" fill="#1a1a1a"/>
    <ellipse cx="120" cy="144" rx="30" ry="24" fill="#5a5a66"/>
    <ellipse cx="108" cy="140" rx="4.5" ry="6" fill="#2a2a30"/><ellipse cx="132" cy="140" rx="4.5" ry="6" fill="#2a2a30"/>
    ${eyes(100, 140, 100, '#f4f4f4')}
    <circle cx="86" cy="120" r="9" fill="#ffb0c4" opacity=".6"/><circle cx="154" cy="120" r="9" fill="#ffb0c4" opacity=".6"/>
    <ellipse class="mouth" cx="120" cy="158" rx="10" ry="5" fill="#b8412f"/>
    <!-- 警帽 -->
    <g transform="translate(0 -4)">
      <path d="M74 50Q120 8 166 50Z" fill="#1f2f55"/>
      <path d="M70 50H170Q168 60 160 60H80Q72 60 70 50Z" fill="#141e38"/>
      <path d="M76 44Q120 30 164 44" stroke="#c9a227" stroke-width="4" fill="none"/>
      <path d="M120 20l6 10h11l-9 7l4 11l-12 -7l-12 7l4 -11l-9 -7h11z" fill="#ffd34d"/>
    </g>
    ${extra}
    ${zzz}
  </g>`;
}

export const NIGHTCAP = {
  dudu: `<g class="cap"><path d="M64 60Q96 -14 176 44L180 60Q120 40 62 74Z" fill="#7a8cff"/><path d="M62 66Q120 44 182 62" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="182" cy="40" r="13" fill="#fff"/></g>`,
  kiki: `<g class="cap"><path d="M70 56Q100 -4 168 34L170 50Q120 36 70 66Z" fill="#7a8cff"/><path d="M70 60Q120 40 172 52" stroke="#fff" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="174" cy="32" r="12" fill="#fff"/></g>`,
};

const BUILDERS = { dudu, kiki, santa, bobo, mian, gugu, pupu, doudou, tiaotiao, yuanyuan, lili, gaogao, yongyong, sensen, lulu, banban };

// 回傳可放進 <svg> 的角色群組，x、y 為左上角，s 為縮放。
export function characterSvg(id, { x = 0, y = 0, s = 1, extra = '' } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})">${BUILDERS[id](extra)}</g>`;
}

// 角色的代表色，用在特寫畫面。
export const CHAR_COLORS = {
  dudu: { skin: '#2f3e5c', limb: '#26334d', pad: '#42547a', lid: '#2f3e5c' },
  kiki: { skin: '#f08a3c', limb: '#f08a3c', pad: '#ffe3c4', lid: '#f08a3c' },
};

// ---------- 小孩頭像 ----------
const face = `
  <circle cx="100" cy="108" r="62" fill="#ffd9b8"/>
  <circle cx="78" cy="106" r="8" fill="#2b2320"/><circle cx="122" cy="106" r="8" fill="#2b2320"/>
  <circle cx="81" cy="103" r="2.6" fill="#fff"/><circle cx="125" cy="103" r="2.6" fill="#fff"/>
  <circle cx="64" cy="126" r="10" fill="#ff9fb0" opacity=".7"/><circle cx="136" cy="126" r="10" fill="#ff9fb0" opacity=".7"/>
  <path d="M82 130Q100 150 118 130" fill="#c9462c" stroke="#c9462c" stroke-width="3" stroke-linejoin="round"/>`;

function girl() {
  return `
    <circle cx="100" cy="100" r="96" fill="#ffc7dc"/>
    <circle cx="34" cy="96" r="26" fill="#4a2f24"/><circle cx="166" cy="96" r="26" fill="#4a2f24"/>
    <circle cx="48" cy="78" r="10" fill="#ff5c93"/><circle cx="152" cy="78" r="10" fill="#ff5c93"/>
    <circle cx="100" cy="96" r="70" fill="#4a2f24"/>
    ${face}
    <path d="M40 96C44 50 156 50 160 96C140 72 120 66 100 82C80 66 60 72 40 96Z" fill="#4a2f24"/>`;
}

function boy() {
  return `
    <circle cx="100" cy="100" r="96" fill="#bfe3ff"/>
    <circle cx="100" cy="94" r="68" fill="#2b2320"/>
    ${face}
    <path d="M38 100C36 44 164 44 162 100C150 78 130 70 112 72L104 84L98 72C76 70 52 78 38 100Z" fill="#2b2320"/>`;
}

export function avatarSvg(id, size = 200) {
  if (id === 'both') {
    return `<svg viewBox="0 0 200 200" width="${size}" height="${size}">
      <circle cx="100" cy="100" r="96" fill="#fff3b8"/>
      <g transform="translate(4 40) scale(.56)">${girl()}</g>
      <g transform="translate(84 40) scale(.56)">${boy()}</g></svg>`;
  }
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}">${id === 'yh' ? girl() : boy()}</svg>`;
}

// ---------- 妍卉、向澤的身體（跟動物明星同一種大頭比例，240x320，腳在 y=320）----------
// 家長頁可以切回只有頭（state.settings.kidLook = 'head'）
export function useBody() { return (state.settings?.kidLook ?? 'body') !== 'head'; }
const SKIN = '#ffd9b8';
const KID_LOOK = {
  yh: { top: '#ff7fae', trim: '#fff', shoe: '#ff5c93' },
  xz: { top: '#3fbf6a', trim: '#ffd34d', shoe: '#fff' },
};
function headOnly(id) {
  return (id === 'yh' ? girl() : boy()).replace(/<circle cx="100" cy="100" r="96" fill="#(ffc7dc|bfe3ff)"\/>/, '');
}
// pose：stand、sit（坐著，腿短短的垂下來）；half：只畫到腰（坐在桌子、座椅後面）
// outfit：rain（黃色雨衣、雨鞋）、pj（睡衣）
export function kidBody(id, { pose = 'stand', half = false, outfit = '' } = {}) {
  const L = KID_LOOK[id] || KID_LOOK.yh;
  const girlish = id === 'yh';
  const top = outfit === 'rain' ? '#ffd02e' : outfit === 'pj' ? (girlish ? '#c7a8ff' : '#8fc8ff') : L.top;
  const shoe = outfit === 'rain' ? '#ffb300' : L.shoe;
  const legY = pose === 'sit' ? 262 : 268;
  const legH = pose === 'sit' ? 26 : 38;
  const legs = half ? '' : `
    <rect x="92" y="${legY}" width="18" height="${legH}" rx="8" fill="${outfit === 'pj' ? top : SKIN}"/><rect x="130" y="${legY}" width="18" height="${legH}" rx="8" fill="${outfit === 'pj' ? top : SKIN}"/>
    ${outfit === 'rain' ? `<rect x="86" y="${legY + legH - 22}" width="30" height="26" rx="6" fill="${shoe}"/><rect x="124" y="${legY + legH - 22}" width="30" height="26" rx="6" fill="${shoe}"/>`
      : `<ellipse cx="100" cy="${legY + legH + 4}" rx="20" ry="11" fill="${shoe}"/><ellipse cx="140" cy="${legY + legH + 4}" rx="20" ry="11" fill="${shoe}"/>`}
    ${!girlish && outfit !== 'rain' ? `<path d="M82 ${legY + legH + 6}h36M122 ${legY + legH + 6}h36" stroke="#3a7bd5" stroke-width="5"/>` : ''}`;
  const body = outfit === 'rain'
    ? `<path d="M84 164Q120 150 156 164L182 274Q120 290 58 274Z" fill="${top}"/><path d="M120 170V280" stroke="#e0a800" stroke-width="4"/><circle cx="112" cy="200" r="4" fill="#e0a800"/><circle cx="112" cy="232" r="4" fill="#e0a800"/>`
    : girlish
      ? `<path d="M84 168Q120 156 156 168L178 268Q120 284 62 268Z" fill="${top}"/><path d="M62 268Q120 284 178 268" stroke="${L.trim}" stroke-width="6" fill="none"/>
         <path d="M98 166Q120 182 142 166" stroke="${L.trim}" stroke-width="6" fill="none"/><circle cx="120" cy="198" r="7" fill="${L.trim}"/>`
      : `<path d="M82 168Q120 154 158 168L164 246H76Z" fill="${top}"/><path d="M110 196l10 -10l10 10l-4 14h-12z" fill="${L.trim}"/>
         ${outfit === 'pj' ? `<path d="M78 240H162L160 276H80Z" fill="${top}"/>` : '<path d="M78 240H162L160 276H128L120 258L112 276H80Z" fill="#2f4b7c"/>'}`;
  const sleeve = top;
  const arm = (side) => {
    const r = side === 'r';
    const sx = r ? 154 : 86;
    const hx = r ? 178 : 62;
    return `<g class="kb-arm ${side}" style="transform-origin:${sx}px 176px"><path d="M${sx} 178L${r ? 176 : 64} 236" stroke="${sleeve}" stroke-width="22" stroke-linecap="round"/><circle cx="${hx}" cy="244" r="13" fill="${SKIN}"/></g>`;
  };
  const hood = outfit === 'rain' ? '<path d="M40 110Q42 20 120 16Q198 20 200 110L188 112Q182 40 120 36Q58 40 52 112Z" fill="#ffd02e"/>' : '';
  return `<g class="kb">
    <ellipse cx="120" cy="314" rx="70" ry="9" fill="#000" opacity="${half ? 0 : 0.12}"/>
    ${legs}${arm('l')}${arm('r')}${body}
    <g class="kb-head"><g transform="translate(25 6) scale(.95)">${headOnly(id)}</g>${hood}</g>
  </g>`;
}
// 一個小孩：w 是寬度（高度是寬的 4/3）
export function kidFigure(id, { w = 130, pose, half, outfit, cls = '' } = {}) {
  return `<svg class="kid-fig ${cls}" data-kid="${id}" viewBox="0 0 240 320" width="${w}" height="${Math.round((w * 4) / 3)}" overflow="visible">${kidBody(id, { pose, half, outfit })}</svg>`;
}
