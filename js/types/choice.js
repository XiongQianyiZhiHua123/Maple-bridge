import { h, shuffle } from '../dom.js';
export default function choice(item, submit) {
  const order = item.wordId ? item.options.map((_, i) => i) : shuffle(item.options.map((_, i) => i));
  const el = h('div', { class: 'options' }, order.map(i =>
    h('button', { class: 'option', onclick: e => { e.currentTarget.classList.add('picked'); submit(i, item.options[i]); } }, item.options[i])));
  return { el, answerText: () => item.options[item.answer] };
}
