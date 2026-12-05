// 作图：根据数据表用 + / − 搭出条形图。
import { h } from '../dom.js';
import { t } from '../i18n.js';
import { renderFigure } from '../figures.js';
export default function bars(item, submit) {
  const values = item.labels.map(() => 0);
  const chart = h('div', {});
  const draw = () => chart.replaceChildren(renderFigure({ type: 'bar', title: item.title, labels: item.labels, values, max: item.max }));
  const controls = item.labels.map((label, i) => h('div', { class: 'row' }, h('span', { class: 'bar-label' }, label),
    ...[-1, 1].map(d => h('button', { 'data-bar': `${i}:${d}`, onclick: () => { values[i] = Math.min(item.max, Math.max(0, values[i] + d)); draw(); } }, d > 0 ? '+' : '−'))));
  draw();
  return { el: h('div', {}, renderFigure({ type: 'table', rows: [item.labels, item.values] }), chart, controls, h('button', { class: 'primary', onclick: () => submit([...values], values.join(', ')) }, t('check'))),
    answerText: () => item.values.join(', ') };
}
