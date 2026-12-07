// 点词看释义：词表 = content/glossary.json（课程关键词） + 各单元单词表。
// 英文释义始终可看；中文只在「显示中文辅助」开启时出现，纯英文模式不出现任何其他语言。
import { h } from './dom.js';
import { lang, supportOn } from './i18n.js';

let GL = {};
export async function loadGlossary(units) {
  try { GL = await (await fetch('content/glossary.json', { cache: 'no-cache' })).json(); } catch { GL = {}; }
  for (const u of units) for (const w of u.words || []) GL[w.word.toLowerCase()] ||= { def: w.def, zh: w.zh };
}
const find = raw => {
  const w = raw.toLowerCase().replace(/[’]/g, "'").replace(/'s$/, '');
  if (GL[w]) return GL[w];
  for (const suf of ['s', 'es', 'ed', 'd', 'ing', 'ly'])
    if (w.endsWith(suf) && GL[w.slice(0, -suf.length)]) return GL[w.slice(0, -suf.length)];
  return null;
};
// 把一段英文拆成普通文字 + 可点的词；popup 是显示释义的容器
export function tappable(text, popup) {
  return String(text).split(/([A-Za-z\u2019']+)/).map(part => {
    const g = /^[A-Za-z]/.test(part) && find(part);
    if (!g) return part;
    return h('span', { class: 'gw', role: 'button', tabindex: '0', onclick: () => show(part, g, popup),
      onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(part, g, popup); } } }, part);
  });
}
function show(word, g, popup) {
  popup.replaceChildren(...[h('span', {}, h('strong', {}, word), ' — ', g.def,
    supportOn() && lang === 'zh' && g.zh ? h('span', { class: 'support' }, ` （${g.zh}）`) : null),
    h('button', { class: 'quiet', 'aria-label': 'close', onclick: () => popup.replaceChildren() }, '✕')].filter(Boolean));
  popup.hidden = false;
}
export const newPopup = () => h('div', { class: 'gloss', 'aria-live': 'polite' });
