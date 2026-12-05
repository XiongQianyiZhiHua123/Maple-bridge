import { h } from '../dom.js';
import { t, sub, lang, languages } from '../i18n.js';
import { checkWriting } from '../judge.js';
import * as store from '../storage.js';

const parentPrompt = (item, text, zh, passage, grade = 6) =>
`${passage ? `The student read this article:\n${passage.sentences.join(' ')}\n\n` : ''}You are helping a Grade ${grade} student in Canada who is still learning English.
Task: ${item.prompt}
Student's writing:
"""
${text}
"""
Please (1) say one thing done well, (2) point out at most three problems with grammar or clarity and explain each simply, (3) give one next step. Do not rewrite the whole text.${zh ? ` Add a short ${zh} explanation for each point.` : ''}`;

export async function copy(text, area) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch { area.hidden = false; area.value = text; area.select(); return false; }
}

export default function write(item, done, unit) {
  const saved = store.get().writings[item.id]?.text || '';
  const box = h('textarea', { class: 'essay', rows: 8, 'aria-label': 'your writing', placeholder: item.frame || '' });
  box.value = saved;
  const keep = () => { store.get().writings[item.id] = { text: box.value, date: new Date().toISOString().slice(0, 10), prompt: item.prompt }; store.save(); };
  box.addEventListener('input', keep);
  const result = h('div', {});
  const fallback = h('textarea', { rows: 6, hidden: true, 'aria-label': 'text to copy' });
  const run = () => {
    const checks = checkWriting(item, box.value);
    const passed = checks.every(c => c.ok);
    const ticks = (item.selfCheck || []).map(s => {
      const cb = h('input', { type: 'checkbox', onchange: () => update() });
      return { cb, row: h('label', { class: 'tick' }, cb, h('span', {}, s.en, h('small', {}, sub(s)))) };
    });
    const finish = h('button', { class: 'primary', onclick: () => { keep(); done(); } }, t('finish'));
    const update = () => { finish.disabled = !(passed && ticks.every(x => x.cb.checked)); };
    const share = h('button', { onclick: async e => { if (await copy(parentPrompt(item, box.value, store.get().settings.zh && languages.find(l => l.code === lang)?.en, unit?.passage, unit?.grade), fallback)) e.target.textContent = t('copied'); } }, t('copyForParent'));
    result.replaceChildren(
      h('ul', { class: 'checks' }, checks.map(c => h('li', { class: c.ok ? 'ok' : 'no' }, (c.ok ? '✓ ' : '✗ ') + t(c.key, c.arg)))),
      h('h3', {}, t('selfCheck')), ...ticks.map(x => x.row), h('div', { class: 'row' }, finish, share), fallback);
    update();
  };
  return { el: h('div', {}, item.frame && h('p', { class: 'frame' }, item.frame), box, h('button', { class: 'primary', onclick: run }, t('checkWriting')), result) };
}
