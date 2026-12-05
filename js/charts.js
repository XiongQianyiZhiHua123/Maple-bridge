// 学习报告用的图表（纯 HTML/CSS）。颜色在 styles.css 的 --c-right / --c-wrong。
import { h } from './dom.js';
import { today } from './scheduler.js';

export const tiles = list => h('div', { class: 'tiles' }, ...list.map(x =>
  h('div', { class: 'tile' }, h('small', {}, x.label), h('strong', {}, x.value), h('small', {}, x.note))));

export const legend = list => h('div', { class: 'legend' }, ...list.map(([key, label]) => h('span', {}, h('i', { class: 'key ' + key }), label)));

// 最近 days 天每天答对（下）和答错（上）的题数；点柱子看数字
export function dailyChart(state, days) {
  const data = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = today(-i), d = state.days[date];
    data.push({ date, right: d?.right || 0, wrong: d?.wrong || 0 });
  }
  const max = Math.max(5, ...data.map(d => d.right + d.wrong));
  const readout = h('p', { class: 'readout', 'aria-live': 'polite' });
  const show = d => { readout.textContent = `${d.date}   ✓ ${d.right}   ✗ ${d.wrong}`; };
  const seg = (key, n) => n > 0 && h('i', { class: 'seg ' + key, style: `height:${n / max * 100}%` });
  const cols = data.map((d, i) => h('button', { class: 'col', 'aria-label': `${d.date}: ${d.right} right, ${d.wrong} wrong`, onclick: () => show(d), onpointerenter: () => show(d) },
    h('span', { class: 'stack' }, ...[seg('wrong', d.wrong), seg('right', d.right)].filter(Boolean)),
    h('small', {}, i % 2 === (days - 1) % 2 ? String(+d.date.slice(8)) : ' ')));
  show(data[data.length - 1]);
  return h('div', {}, h('div', { class: 'axis-max' }, String(max)), h('div', { class: 'columns' }, ...cols), readout);
}

// 横向正确率条；低于 target 的行加文字标记（不只靠颜色）
export const rateBars = (rows, target) => h('div', { class: 'rates' }, ...rows.map(r => {
  const low = r.rate != null && r.rate < target;
  return h('div', { class: 'rate' },
    h('div', { class: 'rate-head' }, h('span', {}, r.label), h('strong', {}, r.rate == null ? r.empty || '–' : `${low ? '⚠ ' : ''}${r.rate}%`)),
    h('div', { class: 'track' }, r.rate != null && h('i', { style: `width:${r.rate}%` }) || '', h('b', { style: `left:${target}%` })),
    h('small', {}, r.note));
}));
