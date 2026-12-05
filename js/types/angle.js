// 画角：拖动滑块把第二条边画到目标角度（不显示读数，量角器只有刻度）。
import { h } from '../dom.js';
import { t } from '../i18n.js';
import { renderFigure } from '../figures.js';
export default function angle(item, submit) {
  let deg = 90, touched = false;
  const holder = h('div', {});
  const draw = () => holder.replaceChildren(renderFigure({ type: 'angle', deg, protractor: true }));
  const slider = h('input', { type: 'range', min: 0, max: 180, step: 1, value: 90, class: 'wide', 'aria-label': 'angle', oninput: e => { deg = +e.target.value; touched = true; draw(); } });
  const nudge = d => h('button', { onclick: () => { deg = Math.min(180, Math.max(0, deg + d)); slider.value = deg; touched = true; draw(); } }, d > 0 ? '+1°' : '−1°');
  draw();
  return { el: h('div', {}, holder, slider, h('div', { class: 'row' }, nudge(-1), nudge(1), h('button', { class: 'primary', onclick: () => touched && submit(deg, `${deg}°`) }, t('check')))), answerText: () => `${item.target}°` };
}
