import { h, shuffle, speak, readable, canSpeak } from '../dom.js';
export default function choice(item, submit) {
  const order = item.wordId ? item.options.map((_, i) => i) : shuffle(item.options.map((_, i) => i));
  // 每个选项旁边有自己的 🔊，点了才读；读答案选项不会选中它
  const el = h('div', { class: 'options' }, order.map(i => h('div', { class: 'optrow' },
    h('button', { class: 'option', onclick: e => { e.currentTarget.classList.add('picked'); submit(i, item.options[i]); } }, item.options[i]),
    canSpeak && typeof item.options[i] === 'string' && h('button', { class: 'speaker small', type: 'button', 'aria-label': 'Listen to this answer', title: 'Listen', onclick: () => speak(readable(item.options[i])) }, '🔊'))));
  return { el, answerText: () => item.options[item.answer] };
}
