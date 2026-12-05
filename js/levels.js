// 难度：1 基础 · 2 达标（默认）· 3 提高
export const LEVELS = { basic: [1, 2], standard: [1, 2, 3], challenge: [2, 3] };
export function byLevel(items, setting) {
  const allow = LEVELS[setting] || LEVELS.standard;
  const picked = items.filter(i => allow.includes(i.level || 2));
  return picked.length >= 3 ? picked : items; // 题太少时不过滤
}
