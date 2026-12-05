// 画点：在第一象限方格上点出要求的点（再点一次取消）。
import { h } from '../dom.js';
import { t } from '../i18n.js';
export default function plot(item, submit) {
  const picked = new Set();
  const NS = 'http://www.w3.org/2000/svg';
  const make = (tag, a, text) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (text != null) e.textContent = text; return e; };
  const X = v => 30 + v * 30, Y = v => 310 - v * 30;
  const svg = make('svg', { viewBox: '0 0 350 340', class: 'figure plot' });
  for (let v = 0; v <= 10; v++) svg.append(make('line', { x1: X(v), y1: Y(0), x2: X(v), y2: Y(10), class: v ? 'grid' : 'axis' }), make('line', { x1: X(0), y1: Y(v), x2: X(10), y2: Y(v), class: v ? 'grid' : 'axis' }),
    make('text', { x: X(v), y: 330, 'text-anchor': 'middle' }, v), make('text', { x: 20, y: Y(v) + 4, 'text-anchor': 'end' }, v));
  for (let x = 0; x <= 10; x++) for (let y = 0; y <= 10; y++) {
    const dot = make('circle', { cx: X(x), cy: Y(y), r: 13, class: 'spot', 'data-p': `${x},${y}` });
    dot.addEventListener('click', () => { const k = `${x},${y}`; picked.has(k) ? picked.delete(k) : picked.add(k); dot.classList.toggle('on', picked.has(k)); });
    svg.append(dot);
  }
  return { el: h('div', {}, svg, h('button', { class: 'primary', onclick: () => picked.size && submit([...picked], [...picked].map(p => `(${p})`).join(' ')) }, t('check'))),
    answerText: () => item.points.map(p => `(${p.join(', ')})`).join(' ') };
}
