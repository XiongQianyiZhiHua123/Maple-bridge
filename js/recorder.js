// 做题时自动计时，写进跟踪器的记录里。每天每科合并成一条。
// 只在页面可见且最近 IDLE 内有操作（或正在朗读）时计时。
import { store } from '../tracker/js/store.js';

const IDLE = 3 * 60 * 1000;
// 已有记录读不出来时不写入，避免覆盖
const readable = () => { try { const raw = localStorage.getItem('studyStreak.data'); if (raw) JSON.parse(raw); return true; } catch { return false; } };
let subject = null, title = '', pending = 0, last = 0, active = 0, timer = null;

const day = () => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const touch = () => { active = Date.now(); };
for (const e of ['pointerdown', 'keydown', 'scroll', 'touchstart', 'input']) addEventListener(e, touch, { passive: true, capture: true });

/** 手动计时正在进行时返回 true（此时不自动记录，避免重复计时） */
export function manualRunning() { return !!store.load().active; }

function tick() {
  const now = Date.now(), gap = Math.min(now - last, 2000);
  last = now;
  if (!document.hidden && (now - active < IDLE || window.speechSynthesis?.speaking)) pending += gap;
  if (pending >= 10000) flush();
}

export function flush() {
  if (!subject || pending <= 0 || !readable()) return;
  const d = store.load();
  if (d.active) { pending = 0; return; }
  const date = day(), id = `maple:${date}:${subject}`;
  d.mapleCarry ||= {};
  let s = d.sessions.find(x => x.id === id);
  if (s) {
    if (Math.round(s.ms / 60000) !== s.minutes) s.ms = s.minutes * 60000; // 家长手动改过时长
    s.ms += pending;
  } else {
    const total = (d.mapleCarry[id] || 0) + pending;
    if (total < 60000) { d.mapleCarry[id] = total; pending = 0; store.save(); return; }
    delete d.mapleCarry[id];
    s = { id, subjectId: subject, date, start: Date.now() - total, end: 0, ms: total, minutes: 0, pauses: [], note: '', stars: 0 };
    d.sessions.push(s);
  }
  s.minutes = Math.round(s.ms / 60000);
  s.end = Date.now();
  if (title && !s.note.split('\n').includes(title)) s.note = (s.note ? s.note + '\n' : '') + title;
  pending = 0;
  store.save();
}

export function start(subjectId, unitTitle) {
  stop();
  subject = subjectId; title = unitTitle; last = active = Date.now();
  timer = setInterval(tick, 1000);
}
export function stop() {
  if (!timer) return;
  tick(); flush();
  clearInterval(timer); timer = null; subject = null;
}
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else last = Date.now(); });

export function todayMinutes() {
  const d = store.load(), t = day();
  return d.sessions.filter(s => s.date === t).reduce((a, s) => a + s.minutes, 0);
}
/** 让跟踪器的语言跟随主程序 */
export function syncLanguage(zh) {
  if (!readable()) return;
  const d = store.load();
  d.settings.lang = zh ? 'zh' : 'en';
  store.save();
}
