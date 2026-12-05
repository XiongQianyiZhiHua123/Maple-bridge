import { h } from '../dom.js';
import { t, sub } from '../i18n.js';
import * as store from '../storage.js';
import { period, analyse, percent, recentRate, MIN_ATTEMPTS, WEAK_BELOW } from '../report.js';
import { tiles, dailyChart, rateBars, legend } from '../charts.js';

export function report(root, content, go) {
  const state = store.get();
  const grade = state.settings.grade || 6;
  const data = analyse(state, content.units.filter(u => u.grade === grade));
  const name = u => u.title.en + (sub(u.title) ? ' · ' + sub(u.title) : '');
  const card = (title, ...kids) => h('section', { class: 'card' }, h('h2', {}, t(title)), ...kids);
  const rate = v => (v == null ? '–' : v + '%');
  const table = rows => h('table', { class: 'data wide-table' }, ...rows.map((row, i) => h('tr', {}, row.map(c => h(i ? 'td' : 'th', {}, String(c))))));

  const periods = [[1, 'p_today'], [7, 'p_week'], [30, 'p_month']].map(([n, key]) => ({ label: t(key), ...period(state, n) }));
  const overview = [
    tiles(periods.map(p => ({ label: p.label, value: rate(p.rate), note: `✓ ${p.right}   ✗ ${p.wrong}` }))),
    h('h3', {}, t('daily')), legend([['right', '✓ ' + t('rightWord')], ['wrong', '✗ ' + t('wrongWord')]]), dailyChart(state, 14),
    h('details', {}, h('summary', {}, t('asTable')), table([[t('period'), '✓', '✗', t('accuracy'), t('selfDone')], ...periods.map(p => [p.label, p.right, p.wrong, rate(p.rate), p.self])])),
  ];
  const advice = data.weak.length
    ? data.weak.map(r => h('div', { class: 'row' }, h('span', {}, `${name(r.unit)} — ${r.rate}% (${r.right}/${r.tries})`),
      h('button', { class: 'primary', onclick: () => go.unit(r.unit) }, t('practise'))))
    : [h('p', {}, data.practised.some(r => r.tries >= MIN_ATTEMPTS) ? t('noWeak') : t('notEnough'))];

  // 按科目汇总（累计）
  const subjects = Object.entries(content.manifest.subjects).map(([key, label]) => {
    const rows = data.practised.filter(r => r.unit.subject === key);
    const right = rows.reduce((a, r) => a + r.right, 0), wrong = rows.reduce((a, r) => a + r.wrong, 0);
    return { label: label.en + (sub(label) ? ' ' + sub(label) : ''), right, wrong, week: recentRate(state, rows.map(r => r.unit.id), 7) };
  }).filter(s => s.right + s.wrong);

  const book = data.withMistakes.map(r => {
    const ids = new Set(r.mistakes.map(m => m.item.id));
    const only = i => ids.has(i.id);
    only.allLevels = true;
    return h('details', { class: 'mistakes' },
      h('summary', {}, `${name(r.unit)} (${r.mistakes.length})`),
      h('button', { class: 'primary', onclick: () => go.mistakes(r.unit, only) }, t('practiseWrong')),
      ...r.mistakes.map(({ item, record }) => {
        const last = record.lastWrong;
        const expected = last?.expected ?? (item.accept?.[0] ?? (typeof item.answer === 'number' ? (item.options?.[item.answer] ?? r.unit.passage?.sentences[item.answer]) : ''));
        return h('div', { class: 'dispute' },
          h('p', {}, last?.prompt || item.prompt || item.id),
          last?.given ? h('p', {}, `${t('childSaid')}: ${last.given}`) : null,
          expected ? h('p', {}, `${t('answerIs')}: ${expected}`) : null,
          h('small', {}, `✗ ${record.wrong}   ✓ ${record.right}`));
      }));
  });

  root.replaceChildren(
    h('header', { class: 'bar' }, h('button', { class: 'quiet', onclick: go.home }, '← ' + t('back')), h('h1', {}, `${t('report')} · Grade ${grade}`)),
    card('overview', ...overview),
    card('toImprove', ...advice),
    card('bySubject', ...(subjects.length ? [
      rateBars(subjects.map(x => ({ label: x.label, rate: percent(x.right, x.wrong), note: `${x.right}/${x.right + x.wrong} · ${t('p_week')} ${rate(x.week)}` })), WEAK_BELOW),
    ] : [h('p', {}, t('nothing'))])),
    card('byUnit', ...(data.practised.length ? [
      rateBars(data.practised.map(r => ({ label: name(r.unit), rate: r.tries < MIN_ATTEMPTS ? null : r.rate, empty: t('few'), note: `${r.right}/${r.tries}` })), WEAK_BELOW),
    ] : [h('p', {}, t('nothing'))])),
    card('mistakeBook', ...(book.length ? book : [h('p', {}, t('nothing'))])),
    card('skippedOften', ...(data.skipped.length ? data.skipped.map(r => h('div', { class: 'row' }, h('span', {}, `${name(r.unit)} — ${r.skipped}`), h('button', { onclick: () => go.unit(r.unit) }, t('practise')))) : [h('p', {}, t('nothing'))])),
    h('p', {}, t('reportNote')));
}
