// 间隔复习：只按日期计算。改 INTERVALS 即可调整节奏。
export const INTERVALS = [0, 1, 3, 7, 14, 30]; // 天
export const SESSION_SIZE = 12;

export function today(offset = 0) {
  const d = new Date(); d.setDate(d.getDate() + offset);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
// extra: { unit, self, wrong: { prompt, given, expected } }，供学习报告使用
export function record(state, id, correct, extra = {}) {
  const r = state.items[id] || { box: 0, right: 0, wrong: 0, errors: [] };
  if (correct) {
    r.right++;
    // 到期才升级，同一天反复做不会虚高
    if (!r.due || r.due <= today()) { r.box = Math.min(r.box + 1, INTERVALS.length - 1); r.due = today(INTERVALS[r.box]); }
  } else {
    r.wrong++; r.box = 0; r.due = today(); r.errors = [...r.errors, today()].slice(-10);
  }
  r.last = today();
  state.items[id] = r;
  if (!correct && extra.wrong) r.lastWrong = extra.wrong;
  const day = state.days[today()] || { right: 0, wrong: 0 };
  if (extra.self) day.self = (day.self || 0) + 1; // 自查任务不算进正确率
  else {
    const key = correct ? 'right' : 'wrong';
    day[key]++;
    if (extra.unit) {
      day.by ||= {};
      const u = day.by[extra.unit] ||= { right: 0, wrong: 0 };
      u[key]++;
    }
  }
  state.days[today()] = day;
}
// 跳过：不降低出现频率，保持到期
export function skip(state, id) {
  const r = state.items[id] || { box: 0, right: 0, wrong: 0, errors: [] };
  r.due = today(); r.skipped = (r.skipped || 0) + 1;
  state.items[id] = r;
}
export function stats(state, items) {
  let due = 0, fresh = 0, learned = 0;
  for (const it of items) {
    const r = state.items[it.id];
    if (!r) fresh++;
    else { if (r.due <= today()) due++; if (r.box >= 3) learned++; }
  }
  return { due, fresh, learned, total: items.length };
}
// 先出到期的，有空位才加新题；复习积压多时自动少给新题
const shuf = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export function buildSession(state, items, size = SESSION_SIZE) {
  // 先随机打乱，再按熟悉程度稳定排序：同等熟悉度的题每次顺序不同；新题也是随机抽取
  const due = shuf(items.filter(i => state.items[i.id] && state.items[i.id].due <= today()))
    .sort((a, b) => state.items[a.id].box - state.items[b.id].box);
  const fresh = shuf(items.filter(i => !state.items[i.id]));
  let pick = due.slice(0, size);
  pick = pick.concat(fresh.slice(0, size - pick.length));
  if (!pick.length) // 全部未到期：自由练习最不熟的
    pick = shuf(items).sort((a, b) => state.items[a.id].box - state.items[b.id].box).slice(0, size);
  return shuf(pick);
}
