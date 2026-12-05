// 所有自动判分规则都在这里，不依赖任何 AI。
export const norm = s => String(s).trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/[.!?]$/, '');
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

// 支持整数、小数、分数、带分数："7"、"0.75"、"3/4"、"1 1/2"
export function parseNumber(text) {
  const s = String(text).trim().replace(/^\$\s*/, '').replace(/\s*[%°]$/, '').replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ');
  let m;
  if ((m = s.match(/^(-?)(\d+) (\d+)\/(\d+)$/))) {
    const [, sign, w, n, d] = m;
    if (+d === 0) return null;
    return { value: (sign ? -1 : 1) * (+w + n / d), n: +n, d: +d, mixed: true };
  }
  if ((m = s.match(/^(-?\d+)\/(\d+)$/))) {
    if (+m[2] === 0) return null;
    return { value: m[1] / m[2], n: +m[1], d: +m[2] };
  }
  if (/^-?(\d+(\.\d*)?|\.\d+)$/.test(s)) return { value: Number(s) };
  return null;
}
const simplest = p => p.d === undefined || (gcd(p.n, p.d) === 1 && (!p.mixed || p.n < p.d));

// 返回 { result: 'right' | 'wrong' | 'retry', note?: [key, 参数] }
// retry = 不算错，给提示后让孩子再答一次
export function judge(item, answer) {
  const verdict = ok => ({ result: ok ? 'right' : 'wrong', note: null });
  if (item.type === 'angle') return verdict(Math.abs(answer - item.target) <= 3);
  if (item.type === 'plot') return verdict([...answer].sort().join(';') === item.points.map(p => p.join(',')).sort().join(';'));
  if (item.type === 'bars') return verdict(answer.join() === (item.series ? item.series.flatMap(g => g.values) : item.values).join());
  if (item.type === 'choice' || item.type === 'evidence')
    return { result: answer === item.answer || (item.also || []).includes(answer) ? 'right' : 'wrong' };

  if (item.type === 'order') {
    const same = seq => seq.join('\u0001') === answer.join('\u0001');
    return { result: [item.tokens, ...(item.alt || [])].some(same) ? 'right' : 'wrong' };
  }

  if (item.mode === 'number') {
    const got = parseNumber(answer);
    if (!got) return { result: 'retry', note: ['needNumber'] };
    const want = parseNumber(item.accept[0]);
    if (Math.abs(got.value - want.value) > 1e-9) return { result: 'wrong' };
    if (item.form === 'simplest' && !simplest(got)) return { result: 'retry', note: ['needSimplest'] };
    if (item.form === 'fraction' && got.d === undefined) return { result: 'retry', note: ['needFraction'] };
    if (item.form === 'decimal' && got.d !== undefined) return { result: 'retry', note: ['needDecimal'] };
    return { result: 'right' };
  }

  const a = norm(answer);
  if (item.accept.map(norm).includes(a)) return { result: 'right' };
  if ((item.forms || []).map(norm).includes(a)) return { result: 'right', note: ['otherForm', item.accept[0]] };
  if ((item.synonyms || []).map(norm).includes(a)) return { result: 'retry', note: ['synonym', item.accept[0]] };
  return { result: 'wrong' };
}

// 写作只做能可靠判断的检查，内容好坏留给自评和家长
export function checkWriting(item, text) {
  const t = text.trim();
  const words = t ? t.split(/\s+/).length : 0;
  const sentences = t.split(/(?<=[.!?])\s+/).filter(Boolean);
  const c = item.checks || {};
  const out = [];
  if (c.minWords) out.push({ key: 'ckWords', arg: c.minWords, ok: words >= c.minWords });
  if (c.minSentences) out.push({ key: 'ckSentences', arg: c.minSentences, ok: sentences.filter(s => /[.!?]$/.test(s)).length >= c.minSentences });
  out.push({ key: 'ckCapital', ok: sentences.length > 0 && sentences.every(s => /^["'(]?[A-Z0-9]/.test(s)) });
  out.push({ key: 'ckEnd', ok: /[.!?]["')]?$/.test(t) });
  if (c.useAny) {
    const used = c.useAny.filter(w => new RegExp(`\\b${w}\\b`, 'i').test(t));
    out.push({ key: 'ckUse', arg: `${c.useMin || 1}: ${c.useAny.join(', ')}`, ok: used.length >= (c.useMin || 1) });
  }
  return out;
}
