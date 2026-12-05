import { h } from '../dom.js';
import { t, lang } from '../i18n.js';
import * as store from '../storage.js';
import { syncLanguage } from '../recorder.js';

export function tracker(root, go) {
  syncLanguage(store.get().settings.zh && lang === 'zh');
  root.replaceChildren(
    h('header', { class: 'bar' }, h('button', { class: 'quiet', onclick: go.home }, '← ' + t('back')), h('h1', {}, t('tracker'))),
    h('iframe', { class: 'tracker', src: 'tracker/index.html', title: 'Study tracker' }));
}
