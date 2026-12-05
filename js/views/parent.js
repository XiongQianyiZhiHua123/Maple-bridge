import { h } from '../dom.js';
import { t } from '../i18n.js';
import * as store from '../storage.js';
import { today, record } from '../scheduler.js';
import { copy } from '../types/write.js';

export function parent(root, content, go) {
  const state = store.get();
  const day = state.days[today()] || { right: 0, wrong: 0 };

  const resolve = (d, accept) => {
    state.disputes.splice(state.disputes.indexOf(d), 1);
    if (accept) { // 撤销这次记错，改记为正确
      if (d.counted) {
        const before = JSON.parse(d.before);
        if (before) state.items[d.id] = before; else delete state.items[d.id];
        const rec = state.days[d.date]; if (rec && rec.wrong) rec.wrong--;
        const byUnit = rec?.by?.[d.unit]; if (byUnit?.wrong) byUnit.wrong--;
      }
      record(state, d.id, true, { unit: d.unit });
    }
    store.save(); go.parent();
  };

  const backup = h('textarea', { rows: 4, 'aria-label': 'backup text', placeholder: t('pasteBackup') });
  const msg = h('p', { 'aria-live': 'polite' });
  const file = h('input', { type: 'file', accept: '.json,application/json', onchange: async e => { backup.value = await e.target.files[0].text(); } });
  let armed = false;

  const writings = Object.values(state.writings).filter(w => w.text.trim());
  root.replaceChildren(
    h('header', { class: 'bar' }, h('button', { class: 'quiet', onclick: go.home }, '← ' + t('back')), h('h1', {}, t('parents'))),
    h('section', { class: 'card' }, h('h2', {}, t('todayStats')), h('p', { class: 'big' }, `✓ ${day.right}   ✗ ${day.wrong}`)),
    h('section', { class: 'card' }, h('h2', {}, t('review')),
      ...(state.disputes.length ? state.disputes.map(d => h('div', { class: 'dispute' },
        h('p', {}, d.prompt), h('p', {}, `${t('childSaid')}: ${d.given}`), h('p', {}, `${t('answerIs')}: ${d.expected}`), h('small', {}, `${d.id} · ${d.date}`),
        h('div', { class: 'row' }, h('button', { class: 'primary', onclick: () => resolve(d, true) }, t('accept')), h('button', { onclick: () => resolve(d, false) }, t('reject')))))
        : [h('p', {}, t('nothing'))])),
    h('section', { class: 'card' }, h('h2', {}, t('writings')),
      ...(writings.length ? writings.map(w => h('details', {}, h('summary', {}, `${w.date} · ${w.prompt}`), h('p', { class: 'pre' }, w.text))) : [h('p', {}, t('nothing'))])),
    h('section', { class: 'card' }, h('h2', {}, t('backup')), h('p', {}, t('backupWhy')),
      h('div', { class: 'row' },
        h('button', { class: 'primary', onclick: async () => { if (await copy(store.exportText(), backup)) msg.textContent = t('copied'); } }, t('copyBackup')),
        h('a', { class: 'button', download: `maple-backup-${today()}.json`, href: 'data:application/json,' + encodeURIComponent(store.exportText()) }, t('downloadBackup'))),
      backup, file,
      h('button', { onclick: e => {
        if (!armed) { armed = true; e.target.textContent = t('confirmRestore'); return; }
        try { store.importText(backup.value); msg.textContent = t('restored'); } catch { msg.textContent = t('badBackup'); }
        armed = false; e.target.textContent = t('restore');
      } }, t('restore')), msg));
}
