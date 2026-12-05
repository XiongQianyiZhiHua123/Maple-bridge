// 朗读流利度：计时朗读，大人或孩子填读错的词数，得出每分钟正确词数。
import { h } from '../dom.js';
import { t } from '../i18n.js';
import * as store from '../storage.js';
export default function fluency(item, done, unit) {
  const words = item.text.split(/\s+/).length;
  const text = h('p', { class: 'passage-text', hidden: true }, item.text);
  const result = h('div', {});
  let start = 0, seconds = 0;
  const button = h('button', { class: 'primary', onclick: () => {
    if (!start) { start = Date.now(); text.hidden = false; button.textContent = '⏹ ' + t('stop'); return; }
    if (Date.now() - start < 5000) return; // 防止误触
    seconds = (Date.now() - start) / 1000; button.hidden = true;
    const errors = h('input', { class: 'answer', type: 'number', min: 0, value: 0, inputmode: 'numeric' });
    const out = h('p', { class: 'big' });
    const rate = () => Math.max(0, Math.round((words - (+errors.value || 0)) / seconds * 60));
    const show = () => { out.textContent = `${rate()} ${t('wcpm')}`; };
    errors.addEventListener('input', show); show();
    result.replaceChildren(h('label', {}, t('mistakes'), ' ', errors), out, unit?.grade === 6 && h('p', {}, 'Grade 6 guide (read aloud): 120–160.'),
      h('button', { class: 'primary', onclick: () => { store.get().writings[item.id] = { text: `${rate()} wcpm`, date: new Date().toISOString().slice(0, 10), prompt: item.prompt }; store.save(); done(); } }, t('finish')));
  } }, '▶ ' + t('startReading'));
  return { el: h('div', {}, button, text, result) };
}
