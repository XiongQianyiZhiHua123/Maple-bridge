// 作图：根据数据表用 + / − 搭出条形图。
import { h } from '../dom.js';
import { t } from '../i18n.js';
import { renderFigure } from '../figures.js';
export default function bars(item, submit) {
  // 单组数据用 values；双条形图用 series，答案按组顺序排成一列
  const groups = item.series || [{ values: item.values }];
  const want = groups.flatMap(g => g.values), n = item.labels.length;
  const values = want.map(() => 0);
  const chart = h('div', {});
  const draw = () => chart.replaceChildren(renderFigure(item.series
    ? { type: 'dbar', title: item.title, labels: item.labels, max: item.max, series: groups.map((g, k) => ({ name: g.name, values: values.slice(k * n, (k + 1) * n) })) }
    : { type: 'bar', title: item.title, labels: item.labels, values, max: item.max }));
  const controls = values.map((_, i) => h('div', { class: 'row' }, h('span', { class: 'bar-label' }, item.labels[i % n] + (item.series ? ` · ${groups[Math.floor(i / n)].name}` : '')),
    ...[-1, 1].map(d => h('button', { 'data-bar': `${i}:${d}`, onclick: () => { values[i] = Math.min(item.max, Math.max(0, values[i] + d)); draw(); } }, d > 0 ? '+' : '−'))));
  draw();
  return { el: h('div', {}, renderFigure({ type: 'table', rows: item.series ? [['', ...item.labels], ...groups.map(g => [g.name, ...g.values])] : [item.labels, item.values] }), chart, controls, h('button', { class: 'primary', onclick: () => submit([...values], values.join(', ')) }, t('check'))),
    answerText: () => groups.map(g => (g.name ? `${g.name}: ` : '') + g.values.join(', ')).join(' | ') };
}
