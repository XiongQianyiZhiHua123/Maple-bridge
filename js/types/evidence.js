import { h } from '../dom.js';
// 在原文里点选能支持答案的句子
export default function evidence(item, submit, unit) {
  const el = h('div', { class: 'options' }, unit.passage.sentences.map((s, i) =>
    h('button', { class: 'option sentence', onclick: e => { e.currentTarget.classList.add('picked'); submit(i, s); } }, s)));
  return { el, answerText: () => unit.passage.sentences[item.answer] };
}
