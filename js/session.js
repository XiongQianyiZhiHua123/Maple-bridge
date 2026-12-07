// 一轮练习的流程：出题 → 判分 → 反馈 → 下一题
import { h, speak } from './dom.js';
import { t, sub } from './i18n.js';
import { judge } from './judge.js';
import * as store from './storage.js';
import * as sched from './scheduler.js';
import { byLevel } from './levels.js';
import { renderFigure } from './figures.js';
import { manualRunning } from './recorder.js';
import { materialize } from './loader.js';
import { TYPES, SELF } from './types/index.js';
import { tappable, newPopup } from './glossary.js';

// 问词义的题不开放点词，免得直接给出答案
const canTap = item => !item.wordId && !/\bmeans?\b|defin|synonym|opposite|stands for/i.test(item.prompt);

// 读题：把符号读成单词，选择题连选项一起读
const say = item => {
  const clean = x => String(x).replace(/_{2,}/g, 'blank').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/[−–]/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');
  const opts = Array.isArray(item.options) && item.options.every(o => typeof o === 'string') ? '. ' + item.options.map(clean).join('. ') : '';
  return clean(item.prompt) + (opts && /[?.:!]$/.test(item.prompt.trim()) ? ' ' + opts.slice(2) : opts);
};

// 文章：第一题展开，之后收起，可随时点开
const passageView = (p, open, popup) => p.listenOnly ? h('div', { class: 'passage' },
  h('strong', {}, '🎧 ' + p.title),
  h('div', { class: 'row' },
    h('button', { onclick: () => speak(p.sentences.join(' ')) }, '🔊 ' + t('listen')),
    h('button', { onclick: () => speak(p.sentences.join(' '), 0.65) }, '🐢 ' + t('slow')),
    h('button', { onclick: () => window.speechSynthesis?.cancel() }, '⏹ ' + t('stop')))) : h('details', { class: 'passage', open },
  h('summary', {}, p.title),
  h('div', { class: 'row' },
    h('button', { onclick: () => speak(p.sentences.join(' ')) }, '🔊 ' + t('readAloud')),
    h('button', { onclick: () => window.speechSynthesis?.cancel() }, '⏹ ' + t('stop'))),
  ...(p.paragraphs || [p.sentences.length]).map((n, i, all) => {
    const from = all.slice(0, i).reduce((a, b) => a + b, 0);
    return h('p', {}, tappable(p.sentences.slice(from, from + n).join(' '), popup));
  }),
  sub(p.summary) && h('details', { class: 'support' }, h('summary', {}, t('gist')), h('p', {}, sub(p.summary))));

// only: 可选过滤条件，例如只练听写
export function runSession(root, unit, exit, again, only, finished) {
  const chosen = only ? unit.items.filter(only) : unit.items;
  const pool = only?.allLevels ? chosen : byLevel(chosen, store.get().settings.level);
  const queue = sched.buildSession(store.get(), pool);
  const tried = new Set(), skippedOnce = new Set();
  let done = 0, right = 0, answered = 0;
  const total = queue.length;

  function next() {
    if (!queue.length) return summary();
    const source = queue.shift();
    const item = materialize(source, unit);
    const first = !tried.has(item.id);
    tried.add(item.id);
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const actions = h('div', { class: 'row actions' });
    const popup = newPopup();
    let locked = false;

    const grade = (ok, given) => {
      if (first) { sched.record(store.get(), item.id, ok, { unit: unit.id, wrong: ok ? null : { prompt: item.prompt, given, expected: view.answerText() } }); answered++; if (ok) right++; store.save(); }
      if (ok) done++; else queue.push(source); // 答错的本轮末尾再来
    };

    const submit = (value, shown) => {
      if (locked) return;
      const r = judge(item, value);
      const note = r.note ? t(r.note[0], r.note[0] === 'synonym' ? r.note[1].slice(0, 2) : r.note[1]) : '';
      if (r.result === 'retry') { feedback.className = 'feedback hint'; feedback.replaceChildren(h('p', {}, note)); view.retry?.(); return; }
      locked = true;
      const ok = r.result === 'right';
      const before = JSON.stringify(store.get().items[item.id] || null);
      grade(ok, shown);
      body.querySelectorAll('button, input').forEach(b => (b.disabled = true));
      feedback.className = `feedback ${ok ? 'good' : 'bad'}`;
      feedback.replaceChildren(...[
        h('strong', {}, ok ? t('correct') : t('notYet')),
        note && h('p', {}, note),
        !ok && h('p', {}, `${t('answerIs')}: ${view.answerText()}`),
        item.explain?.en && h('p', {}, item.explain.en),
        sub(item.explain) && h('p', { class: 'support' }, sub(item.explain)),
      ].filter(Boolean));
      const cont = h('button', { class: 'primary', onclick: next }, t('next'));
      actions.replaceChildren(cont);
      if (!ok) actions.append(h('button', { onclick: e => {
        store.get().disputes.push({ id: item.id, date: sched.today(), prompt: item.prompt, given: shown, expected: view.answerText(), before, counted: first, unit: unit.id });
        store.save(); e.target.disabled = true; e.target.textContent = t('sent');
      } }, t('iWasRight')));
      cont.focus();
    };

    const finishWrite = () => { sched.record(store.get(), item.id, true, { self: true }); store.save(); done++; right++; answered++; next(); };
    const view = TYPES[item.type](item, SELF.includes(item.type) ? finishWrite : submit, unit);
    const body = view.el;

    actions.append(h('button', { class: 'quiet', onclick: () => {
      sched.skip(store.get(), item.id); store.save();
      if (!skippedOnce.has(item.id)) { skippedOnce.add(item.id); tried.delete(item.id); queue.push(source); }
      next();
    } }, t('skip')));

    root.replaceChildren(
      h('header', { class: 'bar' }, h('button', { class: 'quiet', onclick: exit }, '← ' + t('back')),
        h('progress', { max: total, value: done, 'aria-label': 'progress' }), h('span', {}, `${done}/${total}`)),
      ...[manualRunning() && h('p', { class: 'warn' }, t('manualOn')),
      unit.passage && item.type !== 'evidence' && passageView(unit.passage, tried.size === 1, popup),
      h('section', { class: 'card' },
        h('div', { class: 'qhead' },
          h('h2', {}, canTap(item) ? tappable(item.prompt, popup) : item.prompt),
          'speechSynthesis' in window && h('button', { class: 'speaker', 'aria-label': t('listen'), title: t('listen'), onclick: () => speak(say(item)) }, '🔊')),
        popup,
        item.level === 3 && h('span', { class: 'badge' }, '★ ' + t('challenge')),
        sub(item.zh) && h('p', { class: 'support' }, sub(item.zh)),
        item.figure && renderFigure(item.figure),
        item.say && (item.listen || !item.hideSay) && h('div', { class: 'row say' },
          h('button', { onclick: () => speak(item.say) }, '🔊 ' + t('listen')),
          item.listen && h('button', { onclick: () => speak(item.say, 0.5) }, '🐢 ' + t('slow'))),
        body, feedback, actions)].filter(Boolean));
    if (item.listen) speak(item.say);
    window.scrollTo(0, 0);
  }

  function summary() {
    finished?.();
    root.replaceChildren(h('section', { class: 'card center' },
      h('h2', {}, t('roundDone')),
      h('p', { class: 'big' }, `${right} / ${answered}`),
      h('p', {}, t('firstTry')),
      // 听力：整轮结束后才给看原文
      unit.passage?.listenOnly && h('details', { class: 'passage' }, h('summary', {}, t('showText')), h('p', {}, unit.passage.sentences.join(' '))),
      h('div', { class: 'row center' }, h('button', { class: 'primary', onclick: again }, t('another')), h('button', { onclick: exit }, t('home')))));
  }
  next();
}
