import { h } from '../dom.js';
import { t, sub, lang, languages } from '../i18n.js';
import * as store from '../storage.js';
import { stats } from '../scheduler.js';
import { byLevel, LEVELS } from '../levels.js';
import { todayMinutes } from '../recorder.js';

export function home(root, content, go) {
  const state = store.get();
  const subjects = content.manifest.subjects;
  // 纯英文模式下页面上不出现任何其他文字
  const current_lang = state.settings.zh ? lang : 'en';
  const toggle = h('label', { class: 'level' }, '🌐 ', h('select', { 'aria-label': 'Language', onchange: e => go.language(e.target.value) },
    h('option', { value: 'en', selected: current_lang === 'en' }, 'English only'),
    languages.map(l => h('option', { value: l.code, selected: current_lang === l.code },
      // 未选中中文时用英文名显示，保证纯英文页面没有中文
      `English + ${l.code === 'zh' && current_lang !== 'zh' ? l.en : l.name}`))));
  const grades = [...new Set(content.units.map(u => u.grade))].sort((a, b) => a - b);
  const grade = grades.includes(state.settings.grade) ? state.settings.grade : grades.includes(6) ? 6 : grades[0];
  const inGrade = content.units.filter(u => u.grade === grade);
  const picker = h('div', { class: 'lang grades', role: 'group', 'aria-label': 'Grade' }, grades.map(g => h('button', { 'aria-pressed': String(g === grade),
    onclick: () => { state.settings.grade = g; store.save(); go.home(); } }, `Grade ${g}`)));
  const used = Object.keys(subjects).filter(k => inGrade.some(u => u.subject === k));
  const current = used.includes(state.settings.subject) ? state.settings.subject : used[0];
  const tabs = h('nav', { class: 'tabs' }, used.map(k => h('button', { 'aria-pressed': String(k === current),
    onclick: () => { state.settings.subject = k; store.save(); go.home(); } }, subjects[k].en, sub(subjects[k]) ? ' ' + sub(subjects[k]) : '')));
  const groups = Object.entries(subjects).filter(([key]) => key === current).map(([key, label]) => {
    const units = inGrade.filter(u => u.subject === key);
    if (!units.length) return null;
    return h('section', {}, h('h2', {}, label.en, ' ', h('small', {}, sub(label))),
      h('div', { class: 'grid' }, units.map(u => {
        const s = stats(state, byLevel(u.items, state.settings.level));
        const card = h('button', { class: `unit ${u.subject}`, onclick: () => go.unit(u) },
          h('strong', {}, u.title.en), h('span', {}, sub(u.title)),
          u.focus && h('span', { class: 'badge' }, u.focus),
          h('progress', { max: s.total, value: s.learned, 'aria-label': 'learned' }),
          h('small', {}, `${t('due')}: ${s.due}\n${t('new')}: ${s.fresh}\n${t('learned')}: ${s.learned}/${s.total}`));
        return h('div', { class: 'cell' }, card,
          u.items.some(i => i.listen) && h('button', { onclick: () => go.dictation(u) }, '🎧 ' + t('dictation')));
      })));
  });
  root.replaceChildren(...[
    h('header', { class: 'bar' }, h('h1', {}, 'Maple Bridge'), toggle,
      h('button', { class: 'quiet', onclick: go.parent }, t('parents'))),
    !store.persistent && h('p', { class: 'warn' }, t('noStorage')),
    content.problems.length > 0 && h('p', { class: 'warn' }, content.problems.join('; ')),
    h('div', { class: 'row' },
      h('button', { class: 'primary', onclick: go.tracker }, '⏱ ' + t('tracker')),
      h('button', { onclick: go.report }, '📊 ' + t('report')),
      h('span', {}, t('todayMin', todayMinutes())),
      h('label', { class: 'level' }, t('level'), ' ', h('select', { onchange: e => { state.settings.level = e.target.value; store.save(); go.home(); } },
        Object.keys(LEVELS).map(k => h('option', { value: k, selected: (state.settings.level || 'standard') === k }, t('level_' + k)))))),
    picker, tabs, ...groups].filter(Boolean));
}
