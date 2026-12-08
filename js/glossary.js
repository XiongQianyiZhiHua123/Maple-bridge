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
// 内置词典（WordNet，约 1.7 万常用词）：第一次点词时才下载，之后缓存
let DICT = null;
const loadDict = async () => DICT ||= await fetch('content/dict.json').then(r => r.json()).catch(() => ({}));
const forms = w => {
  const c = [w];
  for (const [suf, rep] of [['ies', 'y'], ['ied', 'y'], ['es', ''], ['s', ''], ['ed', ''], ['ed', 'e'], ['d', ''], ['ing', ''], ['ing', 'e'], ['er', ''], ['est', ''], ['ly', ''], ['ier', 'y'], ['iest', 'y']])
    if (w.endsWith(suf) && w.length > suf.length + 2) { const b = w.slice(0, -suf.length) + rep; c.push(b); if (/(.)\1$/.test(b)) c.push(b.slice(0, -1)); }
  return c;
};
const POS = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb' };
async function dictLookup(word) {
  const d = await loadDict();
  for (const f of forms(word.toLowerCase().replace(/[’']s?$/, ''))) if (d[f]) return d[f].map(([p, g]) => `(${POS[p]}) ${g}`).join(' · ');
  return null;
}
// 把一段英文拆成普通文字 + 可点的词；popup 是显示释义的容器
export function tappable(text, popup) {
  return String(text).split(/([A-Za-z\u2019']+)/).map(part => {
    if (!/^[A-Za-z]{3,}/.test(part)) return part;
    const g = find(part);
    const go = async () => show(part, g || { def: await dictLookup(part) || 'No entry in the built-in dictionary. On iPad, press and hold the word and choose Look Up.', dict: true }, popup);
    return h('span', { class: g ? 'gw' : 'gx', role: 'button', tabindex: '0', onclick: go,
      onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } } }, part);
  });
}
function show(word, g, popup) {
  popup.replaceChildren(...[h('span', {}, h('strong', {}, word), ' — ', g.def,
    supportOn() && lang === 'zh' && g.zh ? h('span', { class: 'support' }, ` （${g.zh}）`) : null),
    h('button', { class: 'quiet', 'aria-label': 'close', onclick: () => popup.replaceChildren() }, '✕')].filter(Boolean));
  popup.hidden = false;
}
export const newPopup = () => h('div', { class: 'gloss', 'aria-live': 'polite' });
