// 改完内容后运行：node tools/validate.mjs
import { readFileSync } from 'node:fs';
import { GENERATORS } from '../js/generators.js';
import { wordItems } from '../js/loader.js';
import { judge } from '../js/judge.js';

const read = f => JSON.parse(readFileSync(new URL(`../content/${f}`, import.meta.url)));
const errors = [], ids = new Set();
const manifest = read('manifest.json');
let count = 0, unitCount = 0;
const all = manifest.units.flatMap(file => { try { return [read(file)].flat().map(u => [file, u]); } catch (e) { errors.push(`${file}: ${e.message}`); return []; } });
for (const [file, u] of all) {
  unitCount++;
  const bad = (id, msg) => errors.push(`${file} [${id}] ${msg}`);
  if (!manifest.subjects[u.subject]) bad(u.id, `unknown subject ${u.subject}`);
  if (u.grade !== undefined && !(u.grade >= 1 && u.grade <= 12)) bad(u.id, 'bad grade');
  for (const r of u.resources || [])
    if (!['book', 'video', 'website'].includes(r.kind) || !r.title || !r.note || (r.url ? !r.url.startsWith('https://') : !r.by))
      bad(u.id, `bad resource ${r.title}`);
  for (const w of u.words || []) {
    for (const k of ['id', 'word', 'zh', 'def', 'example']) if (!w[k]) bad(w.id, `missing ${k}`);
    if (!w.example?.includes('___')) bad(w.id, 'example needs ___');
  }
  if (u.words && u.words.length < 4) bad(u.id, 'need at least 4 words');
  for (const it of [...(u.words || []).flatMap(wordItems), ...(u.items || [])]) {
    count++;
    if (!it.id) bad('?', 'missing id');
    if (ids.has(it.id)) bad(it.id, 'duplicate id');
    ids.add(it.id);
    if (it.wordId) continue;
    if (it.type === 'gen') { if (!GENERATORS[it.gen]) bad(it.id, 'unknown generator'); continue; }
    if (!it.prompt) bad(it.id, 'missing prompt');
    if (it.type === 'choice' && !(it.answer >= 0 && it.answer < it.options?.length)) bad(it.id, 'answer out of range');
    else if (it.type === 'evidence' && !u.passage?.sentences[it.answer]) bad(it.id, 'answer sentence not found');
    else if (it.type === 'order' && !(it.tokens?.length > 1)) bad(it.id, 'need tokens');
    else if (it.type === 'input' && judge(it, it.accept?.[0] ?? '').result !== 'right') bad(it.id, 'listed answer does not pass');
    else if (it.type === 'speak' && !(it.selfCheck?.length)) bad(it.id, 'need selfCheck');
    else if (it.type === 'fluency' && !it.text) bad(it.id, 'need text');
    else if (it.type === 'angle' && judge(it, it.target).result !== 'right') bad(it.id, 'bad angle');
    else if (it.type === 'plot' && !it.points?.every(p => p.every(v => v >= 0 && v <= 10))) bad(it.id, 'bad points');
    else if (it.type === 'bars' && !(it.series || [it]).every(g => it.labels?.length === g.values?.length && g.values.every(v => v >= 0 && v <= it.max))) bad(it.id, 'bad bars');
    else if (!['choice', 'evidence', 'order', 'input', 'write', 'speak', 'fluency', 'angle', 'plot', 'bars'].includes(it.type)) bad(it.id, `unknown type ${it.type}`);
  }
}
for (const [name, gen] of Object.entries(GENERATORS))
  for (let i = 0; i < 2000; i++) { const q = gen(); if (judge(q, q.accept[0]).result !== 'right') { errors.push(`generator ${name}: ${q.prompt} -> ${q.accept[0]}`); break; } }
console.log(errors.length ? errors.join('\n') : `OK: ${unitCount} units, ${count} items`);
process.exit(errors.length ? 1 : 0);
