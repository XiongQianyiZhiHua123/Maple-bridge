import { h, shuffle } from '../dom.js';
import { t } from '../i18n.js';
// 点按排序（比拖拽在 iPad 上更稳）
export default function order(item, submit) {
  let pool = shuffle(item.tokens);
  if (pool.join() === item.tokens.join()) pool.reverse();
  const chosen = [];
  const built = h('div', { class: 'built' }), bank = h('div', { class: 'bank' });
  const check = h('button', { class: 'primary', onclick: () => submit(chosen.map(c => c.v), chosen.map(c => c.v).join(' ')) }, t('check'));
  const draw = () => {
    built.replaceChildren(...chosen.map((c, i) => h('button', { class: 'chip', onclick: () => { chosen.splice(i, 1); draw(); } }, c.v)));
    bank.replaceChildren(...pool.map((v, k) => chosen.some(c => c.k === k) ? '' :
      h('button', { class: 'chip', onclick: () => { chosen.push({ v, k }); draw(); } }, v)).filter(Boolean));
    check.disabled = chosen.length !== pool.length;
  };
  draw();
  return { el: h('div', {}, built, bank, check), answerText: () => item.tokens.join(' ') };
}
