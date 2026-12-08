// 推荐阅读：按年级列出好读、好玩的故事书（不限社会课）。数据在 content/books.json。
import { h } from '../dom.js';
import { t, sub, lang, supportOn } from '../i18n.js';
import * as store from '../storage.js';

const TAGS = ['funny', 'canada', 'newcomer', 'indigenous', 'adventure', 'animals', 'nature', 'graphic', 'classic'];
const LABEL = { funny: '😄 Funny', canada: '🍁 Canadian', newcomer: '🌍 New places', indigenous: '🪶 Indigenous voices', adventure: '🧭 Adventure', animals: '🐾 Animals', nature: '🌲 Nature', graphic: '💬 Comics', classic: '⭐ Classic' };
let cache = null;

export async function books(root, content, go) {
  cache ||= await fetch('content/books.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({}));
  const state = store.get();
  const grades = Object.keys(cache).map(Number).sort((a, b) => a - b);
  let grade = grades.includes(state.settings.grade) ? state.settings.grade : grades[0];
  let tag = null;
  const list = h('div', { class: 'booklist' });
  const chips = h('div', { class: 'row' });
  const gradeRow = h('div', { class: 'lang grades', role: 'group', 'aria-label': 'Grade' });
  const draw = () => {
    gradeRow.replaceChildren(...grades.map(g => h('button', { 'aria-pressed': String(g === grade), onclick: () => { grade = g; draw(); } }, `Grade ${g}`)));
    chips.replaceChildren(h('button', { 'aria-pressed': String(!tag), onclick: () => { tag = null; draw(); } }, 'All'),
      ...TAGS.map(k => h('button', { 'aria-pressed': String(tag === k), onclick: () => { tag = k; draw(); } }, LABEL[k])));
    const shown = (cache[grade] || []).filter(b => !tag || b.tags.includes(tag));
    list.replaceChildren(...shown.map(b => h('article', { class: 'book' },
      h('strong', {}, '📕 ', b.title), h('small', {}, ' — ', b.by),
      h('span', { class: 'badge' }, b.mode === 'first' ? 'Read it yourself' : 'Best read together at first'),
      h('p', {}, b.why),
      supportOn() && lang === 'zh' && h('p', { class: 'support' }, b.zh))),
      !shown.length && h('p', {}, 'No books for this filter. Try another one.'));
  };
  draw();
  root.replaceChildren(
    h('header', { class: 'bar' }, h('button', { class: 'quiet', onclick: go.home }, '← ' + t('back')), h('h1', {}, '📚 ' + t('readingList'))),
    h('p', {}, h('small', {}, 'Grade bands are our best guess. Try the first pages, and ask your teacher or librarian if a book feels too easy or too hard. Look for these books at your school or public library.')),
    gradeRow, chips, list);
}
