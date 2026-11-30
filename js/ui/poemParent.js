// 家長頁「詩詞」分頁（11/30）：九首詩的全文、兩個小孩各念過幾次、接下一句／排順序對錯、
// 家長可以標記「會背了」（會背的比較少被挑來複習），也可以指定下一次念哪一首（學校正在教的）。
import { state, save } from '../core/store.js';
import { dateKey } from '../core/clock.js';
import { POEMS, POEM_BY } from '../data/poems.js';
import { poemState, planToday } from '../scenes/poem.js';
import { poemPic } from '../art/poems.js';

const NAMES = { yh: '妍卉', xz: '向澤' };

export function poemBadge() {
  const n = ['yh', 'xz'].map((id) => state.profiles[id]?.poems?.learned?.length || 0);
  return n[0] || n[1] ? `<b class="bd soft">${Math.max(...n)}/${POEMS.length}</b>` : '';
}

function kidCell(id, pid) {
  const s = poemState(id);
  const r = s.rec[pid];
  const learned = s.learned.includes(pid);
  const stat = r ? `念過 ${r.n} 次${r.ok + r.miss ? `，接句／排序 對 ${r.ok}、錯 ${r.miss}` : ''}` : '還沒念過';
  return `<div class="pm-kid"><b>${NAMES[id]}</b> ${learned ? stat : '還沒學'}
    <button class="quiet pm-known${r?.known ? ' on' : ''}" data-act="pm-known" data-id="${id}" data-p="${pid}">${r?.known ? '✓ 會背了' : '會背了？'}</button></div>`;
}

export function poemSection() {
  const next = state.settings.poemNext;
  const plan = planToday(['yh']);
  const cards = POEMS.map((p) => `
    <div class="pm-card${next === p.id ? ' next' : ''}">
      <div class="pm-pics">${[0, 1, 2, 3].map((i) => poemPic(p.id, i, 54)).join('')}</div>
      <h3>${p.title} <small>${p.author}</small></h3>
      <p class="pm-text">${p.lines[0]}，${p.lines[1]}。<br>${p.lines[2]}，${p.lines[3]}。</p>
      ${kidCell('yh', p.id)}${kidCell('xz', p.id)}
      <button class="quiet" data-act="pm-next" data-p="${p.id}">${next === p.id ? '取消指定' : '下一次念這首'}</button>
    </div>`).join('');
  return `
    <h2>詩詞複習</h2>
    <p class="note">在咕咕老師的學堂選「詩」。一天新學一首（聽、跟著念、接下一句，6 歲再排順序），再快速複習一首學過的；同一天再進去只複習。
    學校正在教哪一首，可以按「下一次念這首」；孩子在家會背了，按「會背了」，之後比較少挑它來複習。</p>
    <p class="pm-msg">${next ? `下一次會念《${POEM_BY[next].title}》。` : `下一次${plan.fresh ? '新學' : '複習'}：《${POEM_BY[plan.main].title}》（依妍卉的進度）。`}</p>
    <div class="pm-grid">${cards}</div>`;
}

export function poemClick(act, e, node) {
  const b = e.target.closest('[data-act]');
  const redraw = () => { node.querySelector('[data-pane="poem"]').innerHTML = poemSection(); };
  if (act === 'pm-next') {
    const pid = b.dataset.p;
    if (state.settings.poemNext === pid) delete state.settings.poemNext;
    else state.settings.poemNext = pid;
    save();
    redraw();
    return true;
  }
  if (act === 'pm-known') {
    const s = poemState(b.dataset.id);
    const r = s.rec[b.dataset.p] || (s.rec[b.dataset.p] = { n: 0, ok: 0, miss: 0, last: null });
    r.known = !r.known;
    if (r.known && !s.learned.includes(b.dataset.p)) { s.learned.push(b.dataset.p); r.last = r.last || dateKey(); }
    save();
    redraw();
    return true;
  }
  return false;
}
