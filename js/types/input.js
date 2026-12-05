import { h } from '../dom.js';
import { t } from '../i18n.js';
export default function input(item, submit) {
  const box = h('input', { class: 'answer', type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false',
    inputmode: 'text', 'aria-label': 'answer', placeholder: item.mode === 'number' ? 'e.g. 3/4, 1 1/2, 0.75' : '' });
  const el = h('form', { class: 'row', onsubmit: e => { e.preventDefault(); if (box.value.trim()) submit(box.value, box.value); } },
    box, h('button', { class: 'primary', type: 'submit' }, t('check')));
  setTimeout(() => box.focus(), 50);
  return { el, answerText: () => item.accept[0], retry: () => { box.select(); box.focus(); } };
}
