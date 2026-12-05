// 只负责保存和读取学习记录。记录按题目 ID 保存，和内容文件完全分开：
// 删题后记录仍保留，题目加回来时记录自动接上。
const KEY = 'maple-study:v1';
const blank = () => ({ version: 1, settings: {}, items: {}, disputes: [], writings: {}, days: {} });
let state = blank();
export let persistent = true;

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...blank(), ...JSON.parse(raw) };
  } catch { persistent = false; }
  return state;
}
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); persistent = true; }
  catch { persistent = false; }
}
export const get = () => state;
export const exportText = () => JSON.stringify(state);
export function importText(text) {
  const data = JSON.parse(text);
  if (!data || data.version !== 1 || typeof data.items !== 'object') throw new Error('bad backup');
  state = { ...blank(), ...data };
  save();
}
export function reset() { state = blank(); save(); }
