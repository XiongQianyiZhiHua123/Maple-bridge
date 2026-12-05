// 学习报告的计算部分（不碰界面）。阈值在这里改。
import { SELF } from './types/index.js';
import { today } from './scheduler.js';

export const MIN_ATTEMPTS = 5; // 少于这个次数不下“薄弱”结论
export const WEAK_BELOW = 80;  // 正确率低于此值视为需要加强

export const percent = (right, wrong) => (right + wrong ? Math.round(right / (right + wrong) * 100) : null);

export function period(state, days) {
  let right = 0, wrong = 0, self = 0;
  for (let i = 0; i < days; i++) {
    const d = state.days[today(-i)];
    if (d) { right += d.right; wrong += d.wrong; self += d.self || 0; }
  }
  return { right, wrong, self, rate: percent(right, wrong) };
}

// 指定单元在最近 days 天的正确率（从加入本功能后开始有数据）
export function recentRate(state, unitIds, days) {
  let right = 0, wrong = 0;
  for (let i = 0; i < days; i++) for (const id of unitIds) {
    const u = state.days[today(-i)]?.by?.[id];
    if (u) { right += u.right; wrong += u.wrong; }
  }
  return percent(right, wrong);
}

export function analyse(state, units) {
  const rows = units.map(unit => {
    let right = 0, wrong = 0, skipped = 0;
    const mistakes = [];
    for (const item of unit.items) {
      const r = state.items[item.id];
      if (!r) continue;
      skipped += r.skipped || 0;
      if (SELF.includes(item.type)) continue;
      right += r.right; wrong += r.wrong;
      // 错过且还没掌握（间隔级别 < 3）
      if (r.wrong > 0 && r.box < 3) mistakes.push({ item, record: r });
    }
    mistakes.sort((a, b) => b.record.wrong - a.record.wrong);
    return { unit, right, wrong, skipped, mistakes, tries: right + wrong, rate: percent(right, wrong) };
  });
  const practised = rows.filter(r => r.tries > 0).sort((a, b) => a.rate - b.rate || b.tries - a.tries);
  return {
    practised,
    weak: practised.filter(r => r.tries >= MIN_ATTEMPTS && r.rate < WEAK_BELOW).slice(0, 3),
    withMistakes: rows.filter(r => r.mistakes.length).sort((a, b) => b.mistakes.length - a.mistakes.length),
    skipped: rows.filter(r => r.skipped >= 2).sort((a, b) => b.skipped - a.skipped),
  };
}
