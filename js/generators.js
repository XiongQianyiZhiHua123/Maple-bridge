// 数学自动出题。新增题型：在 GENERATORS 里加一个函数，内容文件里用 "gen": "函数名" 引用。
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const frac = (n, d) => { const g = gcd(n, d); return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`; };
const num = (prompt, answer, en, zh, extra = {}) => ({ type: 'input', mode: 'number', prompt, accept: [String(answer)], explain: { en, zh }, ...extra });

export const GENERATORS = {
  fractionSimplify() {
    let n, d; do { d = rnd(2, 9); n = rnd(1, d - 1); } while (gcd(n, d) !== 1);
    const k = rnd(2, 6);
    return num(`Write ${n * k}/${d * k} in simplest form.`, `${n}/${d}`, `Divide the top and bottom by ${k}.`, `分子分母同时除以 ${k}。`, { form: 'simplest' });
  },
  fractionAddUnlike() {
    const d1 = rnd(2, 6); let d2; do { d2 = rnd(2, 8); } while (d2 === d1);
    const a = rnd(1, d1 - 1), b = rnd(1, d2 - 1), L = d1 * d2 / gcd(d1, d2);
    const x = a * L / d1, y = b * L / d2;
    return num(`${a}/${d1} + ${b}/${d2} = ?  Give your answer in simplest form.`, frac(x + y, L),
      `Use the denominator ${L}: ${x}/${L} + ${y}/${L} = ${x + y}/${L}, then simplify.`,
      `先通分到 ${L}：${x}/${L} + ${y}/${L} = ${x + y}/${L}，再约分。`, { form: 'simplest' });
  },
  decimalAddSub() {
    let a = rnd(105, 995), b = rnd(11, 99) * 10;
    const add = Math.random() < 0.5;
    if (!add && b > a) [a, b] = [b, a];
    const r = add ? a + b : a - b;
    return num(`${a / 100} ${add ? '+' : '−'} ${b / 100} = ?`, r / 100, 'Line up the decimal points, then work place by place.', '把小数点对齐，再按位计算。');
  },
  decimalTimesWhole() {
    const a = rnd(12, 99), k = rnd(3, 9);
    return num(`${a / 10} × ${k} = ?`, a * k / 10, `Work out ${a} × ${k} = ${a * k}, then put back one decimal place.`, `先算 ${a} × ${k} = ${a * k}，再点回一位小数。`);
  },
};

Object.assign(GENERATORS, {
  gcf() {
    const g = rnd(2, 9); let a, b; do { a = rnd(2, 9); b = rnd(2, 9); } while (a === b || gcd(a, b) !== 1);
    return num(`What is the greatest common factor of ${g * a} and ${g * b}?`, g, `${g * a} = ${g} × ${a} and ${g * b} = ${g} × ${b}.`, `${g * a} = ${g} × ${a}，${g * b} = ${g} × ${b}。`);
  },
  lcm() {
    const a = rnd(3, 9); let b; do { b = rnd(3, 12); } while (b === a);
    const l = a * b / gcd(a, b);
    return num(`What is the least common multiple of ${a} and ${b}?`, l, `Count by ${Math.max(a, b)} until ${Math.min(a, b)} also divides it: ${l}.`, `按较大数的倍数往上数，第一个公倍数是 ${l}。`);
  },
  percentOf() {
    const p = [10, 20, 25, 50, 75][rnd(0, 4)], n = rnd(2, 20) * 20;
    return num(`What is ${p}% of ${n}?`, p * n / 100, `${p}% = ${p}/100, so ${n} × ${p} ÷ 100.`, `${n} × ${p} ÷ 100。`);
  },
  ratioMissing() {
    const a = rnd(1, 6), b = rnd(2, 9), k = rnd(2, 8);
    return num(`${a} : ${b} = ${a * k} : ?`, b * k, `Both parts are multiplied by ${k}.`, `两边同时乘 ${k}。`);
  },
  solveAdd() {
    const x = rnd(3, 40), a = rnd(4, 30);
    return num(`Solve: n + ${a} = ${x + a}. What is n?`, x, `Subtract ${a} from both sides.`, `两边同时减 ${a}。`);
  },
  solveTimes() {
    const x = rnd(3, 12), a = rnd(3, 12), c = rnd(1, 15);
    return num(`Solve: ${a}n + ${c} = ${a * x + c}. What is n?`, x, `First subtract ${c}, then divide by ${a}.`, `先减 ${c}，再除以 ${a}。`);
  },
  orderOps() {
    const a = rnd(2, 20), b = rnd(2, 9), c = rnd(2, 9);
    return num(`${a} + ${b} × ${c} = ?`, a + b * c, 'Multiply before you add.', '先乘后加。');
  },
  integerAdd() {
    const a = rnd(-12, 12), b = rnd(1, 15);
    return num(`The temperature is ${a}°C. It rises ${b} degrees. What is the new temperature in °C?`, a + b, `Start at ${a} on a number line and move ${b} to the right.`, `在数轴上从 ${a} 向右移 ${b} 格。`);
  },
  rectArea() {
    const l = rnd(4, 20), w = rnd(2, 12);
    return num(`A rectangle is ${l} cm long and ${w} cm wide. What is its area in cm²?`, l * w, 'Area = length × width.', '面积 = 长 × 宽。', { figure: { type: 'rect', w: l, h: w, unit: 'cm' } });
  },
  triangleArea() {
    const b = rnd(2, 10) * 2, hh = rnd(3, 12);
    return num(`A triangle has a base of ${b} cm and a height of ${hh} cm. What is its area in cm²?`, b * hh / 2, 'Area = base × height ÷ 2.', '面积 = 底 × 高 ÷ 2。', { figure: { type: 'triangle', b, h: hh, unit: 'cm' } });
  },
  boxVolume() {
    const l = rnd(2, 12), w = rnd(2, 8), hh = rnd(2, 8);
    return num(`A box is ${l} cm by ${w} cm by ${hh} cm. What is its volume in cm³?`, l * w * hh, 'Volume = length × width × height.', '体积 = 长 × 宽 × 高。', { figure: { type: 'box', l, w, h: hh, unit: 'cm' } });
  },
  mean() {
    const m = rnd(6, 20), d1 = rnd(1, 4), d2 = rnd(1, 4);
    const v = [m - d1, m + d1, m - d2, m + d2, m].sort(() => Math.random() - 0.5);
    return num(`Find the mean of: ${v.join(', ')}`, m, `Add them (${m * 5}) and divide by 5.`, `总和 ${m * 5} 除以 5。`);
  },
});

Object.assign(GENERATORS, {
  readAngle() {
    const deg = rnd(2, 16) * 10;
    return num('One ray is at 0°. What is the size of this angle in degrees? (to the nearest 10)', deg, 'Read where the second ray crosses the scale, counting from 0.', '从 0 度起读第二条边对应的刻度。', { figure: { type: 'angle', deg, protractor: true } });
  },
  readBar() {
    const v = [rnd(2, 9), rnd(10, 15), rnd(16, 20)].sort(() => Math.random() - 0.5);
    const names = ['Soccer', 'Hockey', 'Swim'];
    const hi = v.indexOf(Math.max(...v)), lo = v.indexOf(Math.min(...v));
    return num(`How many more students chose ${names[hi]} than ${names[lo]}? Use the table.`, v[hi] - v[lo], `${v[hi]} − ${v[lo]} = ${v[hi] - v[lo]}.`, '最大值减最小值。',
      { figure: { type: 'table', rows: [['Sport', ...names], ['Students', ...v]] } });
  },
  decimalDivide() {
    const k = rnd(3, 9), q = rnd(12, 95);
    return num(`${q * k / 10} ÷ ${k} = ?`, q / 10, `Think of ${q * k} tenths ÷ ${k} = ${q} tenths.`, `把它看成 ${q * k} 个十分之一除以 ${k}。`);
  },
});

Object.assign(GENERATORS, {
  placeValue() {
    const m = rnd(1, 9), th = rnd(10, 999), u = rnd(10, 999);
    const n = m * 1000000 + th * 1000 + u;
    return num(`Write as a number: ${m} million ${th} thousand ${u}`, n, `${m},000,000 + ${th},000 + ${u}.`, '按百万、千、个分组相加。');
  },
  improper() {
    const d = rnd(3, 9), w = rnd(1, 5), n = rnd(1, d - 1);
    return num(`Write ${w} ${n}/${d} as an improper fraction.`, `${w * d + n}/${d}`, `${w} × ${d} + ${n} = ${w * d + n}.`, '整数乘分母再加分子。');
  },
  integerCompare() {
    const a = -rnd(1, 20), b = -rnd(21, 40);
    return num(`It is ${a}°C now. Later it is ${b}°C. How many degrees did it drop?`, a - b, `From ${a} down to ${b} is ${a - b} degrees.`, '数轴上两点的距离。');
  },
  nextTerm() {
    const m = rnd(2, 9), k = rnd(0, 8);
    return num(`Pattern: ${[1, 2, 3, 4].map(i => m * i + k).join(', ')}, … What is the 10th term?`, m * 10 + k, `The rule is ${m}n + ${k}.`, `规律是 ${m}n + ${k}。`);
  },
  decimalDivideMoney() {
    const k = rnd(2, 8), q = rnd(105, 995);
    return num(`${k} friends share $${(q * k / 100).toFixed(2)} equally. How much does each get, in dollars?`, q / 100, 'Divide the total by the number of people.', '总数除以人数。');
  },
});

// Grade 5
Object.assign(GENERATORS, {
  g5Place() { const a = rnd(1, 9), b = rnd(1, 9), c = rnd(1, 9); return num(`Write as a number: ${a} hundred thousands + ${b} thousands + ${c} tens`, a * 100000 + b * 1000 + c * 10, 'Put zeros in the empty places.', '空位补 0。'); },
  g5Round() { const n = rnd(12000, 989000); return num(`Round ${n} to the nearest thousand.`, Math.round(n / 1000) * 1000, 'Look at the hundreds digit.', '看百位数字。'); },
  g5Mult() { const a = rnd(12, 79), b = rnd(12, 49); return num(`${a} × ${b} = ?`, a * b, `${a} × ${b - b % 10} + ${a} × ${b % 10}.`, '把一个因数拆成整十和个位。'); },
  g5Div() { const d = rnd(3, 9), q = rnd(Math.ceil(100 / d), Math.floor(999 / d)); return num(`${d * q} ÷ ${d} = ?`, q, `Check: ${q} × ${d} = ${d * q}.`, '用乘法检验。'); },
  g5Remainder() { const d = rnd(3, 9), q = rnd(15, 90), r = rnd(1, d - 1); return num(`What is the remainder of ${d * q + r} ÷ ${d}?`, r, `${d} × ${q} = ${d * q}, and ${r} is left over.`, '余数是分不完的部分。'); },
  g5Equivalent() { const d = rnd(3, 9), n = rnd(1, d - 1), k = rnd(2, 6); return num(`Fill in: ${n}/${d} = ?/${d * k}`, n * k, `Multiply the top and bottom by ${k}.`, `分子分母同乘 ${k}。`); },
  g5DecAdd() { const a = rnd(101, 4999), b = rnd(101, 4999); return num(`${a / 1000} + ${b / 1000} = ?`, (a + b) / 1000, 'Line up the decimal points.', '对齐小数点。'); },
  g5DecSub() { const a = rnd(3000, 9999), b = rnd(101, 2999); return num(`${a / 1000} − ${b / 1000} = ?`, (a - b) / 1000, 'Line up the decimal points.', '对齐小数点。'); },
  g5Solve() { const x = rnd(6, 40), a = rnd(5, 30); return num(`Solve: n − ${a} = ${x}. What is n?`, x + a, `Add ${a} to both sides.`, `两边同时加 ${a}。`); },
  g5MM() { const c = rnd(3, 95); return num(`How many millimetres are in ${c} cm?`, c * 10, 'Each cm is 10 mm.', '1 厘米 = 10 毫米。'); },
  g5Perimeter() { const l = rnd(8, 25), w = rnd(3, 7); return num(`A rectangle is ${l} m long and ${w} m wide. What is its perimeter in m?`, 2 * (l + w), 'Add all four sides.', '四边相加。', { figure: { type: 'rect', w: l, h: w, unit: 'm' } }); },
});

// ---- 通用补充题型（五、六年级复用）----
const money = c => (c / 100).toFixed(2);
const fmt12 = (h, m) => `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}`;
Object.assign(GENERATORS, {
  fracOfNumber() {
    const d = rnd(2, 6), n = rnd(1, d - 1), k = rnd(2, 9);
    return num(`What is ${n}/${d} of ${d * k}?`, n * k, `Divide ${d * k} by ${d} to get ${k}, then multiply by ${n}.`, `先除以 ${d} 得 ${k}，再乘 ${n}。`);
  },
  moneyChange() {
    const paid = [10, 20, 50][rnd(0, 2)], price = Math.round(rnd(105, paid * 100 - 105) / 5) * 5;
    return num(`An item costs $${money(price)}. You pay with $${paid}. How much change do you get?`, money(paid * 100 - price), `Subtract: ${paid} − ${money(price)}.`, `用 ${paid} 减去 ${money(price)}。`);
  },
  percentDiscount() {
    const price = rnd(2, 10) * 20, pct = [10, 20, 25, 50][rnd(0, 3)], off = price * pct / 100;
    return num(`A $${price} jacket is ${pct}% off. What is the sale price in dollars?`, price - off, `${pct}% of ${price} is ${off}, so ${price} − ${off}.`, `${price} 的 ${pct}% 是 ${off}，再用 ${price} 减去它。`);
  },
  probFraction() {
    const r = rnd(1, 8), b = rnd(1, 8);
    return num(`A bag has ${r} red and ${b} blue marbles. What is the probability of picking red? Answer as a fraction in simplest form.`, frac(r, r + b),
      `${r} red out of ${r + b} marbles, then simplify.`, `${r + b} 个里有 ${r} 个红色，再约分。`, { form: 'simplest' });
  },
  unitConvert() {
    const [a, b, f] = [['m', 'cm', 100], ['kg', 'g', 1000], ['L', 'mL', 1000], ['km', 'm', 1000]][rnd(0, 3)], k = rnd(2, 9);
    return Math.random() < 0.5
      ? num(`Convert ${k} ${a} to ${b}.`, k * f, `1 ${a} = ${f} ${b}.`, `1 ${a} = ${f} ${b}。`)
      : num(`Convert ${k * f} ${b} to ${a}.`, k, `${f} ${b} = 1 ${a}.`, `${f} ${b} = 1 ${a}。`);
  },
  triangleMissingAngle() {
    const a = rnd(30, 90), b = rnd(20, 160 - a);
    return num(`Two angles of a triangle are ${a}° and ${b}°. What is the third angle in degrees?`, 180 - a - b, `The angles of a triangle add to 180°.`, `三角形内角和是 180°。`);
  },
  parallelogramArea() {
    const b = rnd(4, 15), h = rnd(3, 12);
    return num(`A parallelogram has base ${b} cm and height ${h} cm. What is its area in cm²?`, b * h, `Area = base × height.`, `面积 = 底 × 高。`);
  },
  trapezoidArea() {
    const a = rnd(3, 10), b = rnd(a + 1, 14); let h = rnd(2, 10); if ((a + b) * h % 2) h++;
    return num(`A trapezoid has parallel sides ${a} cm and ${b} cm and height ${h} cm. What is its area in cm²?`, (a + b) * h / 2, `Area = (a + b) × height ÷ 2.`, `面积 = (上底 + 下底) × 高 ÷ 2。`);
  },
  // ---- 四年级 ----
  g4Place() {
    let n, s; do { n = rnd(1000, 9999); s = String(n); } while (new Set(s).size < 4 || s.includes('0'));
    const i = rnd(0, 3);
    return num(`What is the value of the digit ${s[i]} in ${n}?`, +s[i] * 10 ** (3 - i), `The ${s[i]} is in the ${['thousands', 'hundreds', 'tens', 'ones'][i]} place.`, `${s[i]} 在${['千', '百', '十', '个'][i]}位。`);
  },
  g4AddSub() {
    if (Math.random() < 0.5) { const a = rnd(100, 6000), b = rnd(100, 3999); return num(`${a} + ${b} = ?`, a + b, 'Add the ones, then tens, hundreds and thousands. Regroup when needed.', '从个位开始加，需要时进位。'); }
    const b = rnd(100, 3999), a = b + rnd(100, 5000);
    return num(`${a} − ${b} = ?`, a - b, 'Subtract place by place. Regroup when needed.', '按位相减，需要时退位。');
  },
  g4Times() {
    const a = rnd(2, 10);
    if (Math.random() < 0.15) { const z = rnd(0, 1); return num(`${a} × ${z} = ?`, a * z, z ? 'Any number times 1 stays the same.' : 'Any number times 0 is 0.', z ? '任何数乘 1 不变。' : '任何数乘 0 得 0。'); }
    const b = rnd(2, 10); return num(`${a} × ${b} = ?`, a * b, 'Use a multiplication fact you know.', '用熟悉的乘法口诀。');
  },
  g4Mult2() {
    const a = Math.random() < 0.7 ? rnd(12, 99) : rnd(101, 399), b = rnd(2, 9);
    return num(`${a} × ${b} = ?`, a * b, `Split ${a} into tens and ones (or hundreds), multiply each by ${b}, then add.`, `把 ${a} 拆开分别乘 ${b}，再相加。`);
  },
  g4Div() {
    const b = rnd(2, 9), q = rnd(2, Math.floor(99 / b));
    return num(`${b * q} ÷ ${b} = ?`, q, `Think: ${b} × ? = ${b * q}.`, `想：${b} × ? = ${b * q}。`);
  },
  g4DivWord() {
    const b = rnd(2, 9), q = rnd(2, 11);
    return num(`${b * q} stickers are shared equally by ${b} friends. How many stickers does each friend get?`, q, `${b * q} ÷ ${b} = ${q}.`, `${b * q} ÷ ${b} = ${q}。`);
  },
  g4Tenths() {
    const k = rnd(1, 9);
    return Math.random() < 0.5 ? num(`Write ${k}/10 as a decimal.`, k / 10, `${k} tenths is 0.${k}.`, `十分之 ${k} 写成 0.${k}。`)
      : num(`0.${k} = ?/10 (write the missing number)`, k, `0.${k} means ${k} tenths.`, `0.${k} 就是十分之 ${k}。`);
  },
  g4Hundredths() {
    let k; do { k = rnd(11, 99); } while (k % 10 === 0);
    return num(`0.${k} = ?/100 (write the missing number)`, k, `0.${k} means ${k} hundredths.`, `0.${k} 就是百分之 ${k}。`);
  },
  g4DecAdd() {
    let x = rnd(105, 495), y = rnd(105, 495);
    if (Math.random() < 0.5) return num(`${money(x)} + ${money(y)} = ?`, money(x + y), 'Line up the decimal points.', '小数点对齐再加。');
    if (y > x) [x, y] = [y, x];
    return num(`${money(x)} − ${money(y)} = ?`, money(x - y), 'Line up the decimal points.', '小数点对齐再减。');
  },
  g4Equation() {
    const t = rnd(0, 2);
    if (t === 0) { const a = rnd(5, 40), k = rnd(3, 30); return num(`${a} + ? = ${a + k}. What number is missing?`, k, `Subtract: ${a + k} − ${a}.`, `用 ${a + k} 减 ${a}。`); }
    if (t === 1) { const a = rnd(2, 9), k = rnd(2, 9); return num(`? × ${a} = ${a * k}. What number is missing?`, k, `Divide: ${a * k} ÷ ${a}.`, `用 ${a * k} 除以 ${a}。`); }
    const a = rnd(3, 30), b = rnd(3, 40); return num(`? − ${a} = ${b}. What number is missing?`, a + b, `Add: ${b} + ${a}.`, `用 ${b} 加 ${a}。`);
  },
  g4Elapsed() {
    const h = rnd(1, 9), m = rnd(0, 11) * 5, d = rnd(3, 20) * 5, t = h * 60 + m + d;
    return num(`How many minutes pass from ${fmt12(h, m)} p.m. to ${fmt12(Math.floor(t / 60), t % 60)} p.m.?`, d, 'Count up to the next hour, then add the rest.', '先数到整点，再加上剩下的分钟。');
  },
  g4Time24() {
    const m = rnd(0, 11) * 5, mm = String(m).padStart(2, '0');
    if (Math.random() < 0.5) {
      const h = rnd(13, 23), t = fmt12(h, m);
      return { type: 'input', prompt: `What is ${h}:${mm} in 12-hour time? Write it like 3:40 p.m.`, accept: [`${t} p.m.`, `${t} pm`, `${t}pm`], explain: { en: `Subtract 12 from ${h}.`, zh: `${h} 减 12。` } };
    }
    const h = rnd(1, 11);
    return { type: 'input', prompt: `Write ${fmt12(h, m)} p.m. in 24-hour time.`, accept: [`${h + 12}:${mm}`], explain: { en: `Add 12 to ${h}.`, zh: `${h} 加 12。` } };
  },
  g4Area() {
    const w = rnd(3, 12); let h; do { h = rnd(2, 9); } while (h === w);
    return num('What is the area of this rectangle in square centimetres (cm²)?', w * h, `Area = ${w} × ${h}.`, `面积 = ${w} × ${h}。`, { figure: { type: 'rect', w, h, unit: 'cm' } });
  },
  g4ClockRead() {
    const h = rnd(1, 12), m = rnd(0, 11) * 5, mm = String(m).padStart(2, '0');
    return { type: 'input', prompt: 'What time does the clock show? Write it like 3:20.', accept: [`${h}:${mm}`], figure: { type: 'clock', h, m },
      explain: { en: 'The short hand shows the hour; the long hand shows the minutes.', zh: '短针指小时，长针指分钟。' } };
  },
  g4ArrayCount() {
    const r = rnd(2, 6), c = rnd(2, 9);
    return num('How many dots are in this array?', r * c, `${r} rows of ${c}: ${r} × ${c}.`, `${r} 行，每行 ${c} 个：${r} × ${c}。`, { figure: { type: 'array', rows: r, cols: c } });
  },
  // ---- money, coding and early fractions (Canada-wide additions) ----
  g1Coins() {
    const C = [['quarter', 25], ['dime', 10], ['nickel', 5]], a = rnd(0, 2), b = rnd(0, 3), c = rnd(1, 3);
    const parts = [[c, 'nickel', 5], [b, 'dime', 10], [a, 'quarter', 25]].filter(p => p[0] > 0);
    const total = parts.reduce((t, p) => t + p[0] * p[2], 0);
    return { type: 'input', mode: 'number', prompt: `How many cents? ${parts.map(p => `${p[0]} ${p[1]}${p[0] > 1 ? 's' : ''}`).join(' + ')}`, accept: [String(total)], explain: { en: 'Nickel 5¢, dime 10¢, quarter 25¢. Add them up.', zh: '5 分硬币 5¢，10 分硬币 10¢，25 分硬币 25¢，加起来。' } };
  },
  g2Money() {
    const k = rnd(0, 2);
    if (k === 0) { const d = rnd(1, 4), n = rnd(1, 4); return num(`${d} dimes and ${n} nickels. How many cents in all?`, d * 10 + n * 5, 'Dime 10¢, nickel 5¢.', '10 分硬币 10¢，5 分硬币 5¢。'); }
    if (k === 1) { const q = rnd(1, 3), d = rnd(1, 3); return num(`${q} quarters and ${d} dimes. How many cents in all?`, q * 25 + d * 10, 'Quarter 25¢, dime 10¢.', '25 分硬币 25¢，10 分硬币 10¢。'); }
    const t = rnd(1, 4), l = rnd(1, 4); return num(`${t} toonies and ${l} loonies. How many dollars in all?`, t * 2 + l, 'Toonie $2, loonie $1.', '2 元硬币 $2，1 元硬币 $1。');
  },
  g3Change() {
    const pay = [5, 10, 20][rnd(0, 2)], cost = rnd(1, pay - 1);
    return num(`A toy costs $${cost}. You pay with $${pay}. How many dollars of change do you get?`, pay - cost, `${pay} − ${cost} = ${pay - cost}.`, `${pay} − ${cost} = ${pay - cost}。`);
  },
  g4Money() {
    const p = rnd(2, 9), n = rnd(2, 6), k = rnd(0, 1);
    if (k) return num(`A notebook costs $${p}. How much do ${n} notebooks cost in dollars?`, p * n, `${n} × ${p} = ${p * n}.`, `${n} × ${p} = ${p * n}。`);
    const cents = rnd(1, 9) * 5 + 50, bill = 1; return num(`An item costs ${cents}¢. You pay $${bill}. How many cents of change?`, 100 - cents, `100 − ${cents} = ${100 - cents}.`, `100 − ${cents} = ${100 - cents}。`);
  },
  g1Frac() {
    const d = [2, 4][rnd(0, 1)], n = rnd(1, d - 1);
    return num('What fraction of the bar is shaded? (like 1/2)', `${n}/${d}`, `${n} of ${d} equal parts are shaded.`, `${d} 等份中涂了 ${n} 份。`, { figure: { type: 'fracbar', parts: d, shaded: n } });
  },
  g2Frac() {
    const d = [2, 3, 4][rnd(0, 2)], n = rnd(1, d - 1);
    return num('What fraction of the bar is shaded? (like 1/3)', `${n}/${d}`, `${n} of ${d} equal parts are shaded.`, `${d} 等份中涂了 ${n} 份。`, { figure: { type: 'fracbar', parts: d, shaded: n } });
  },
  g2Grid() {
    const r = rnd(1, 4), u = rnd(1, 4), r2 = rnd(0, 2);
    return { type: 'input', prompt: `A robot starts at (0, 0). Code: right ${r}, up ${u}${r2 ? `, right ${r2}` : ''}. Where does it end? Write it like 3,2.`, accept: [`${r + r2},${u}`, `(${r + r2},${u})`, `${r + r2}, ${u}`, `(${r + r2}, ${u})`], explain: { en: 'Right changes the first number; up changes the second.', zh: '向右改变第一个数，向上改变第二个数。' } };
  },
  g3Repeat() {
    const step = rnd(2, 5), n = rnd(3, 5);
    return num(`Code: start at 0. Repeat ${n} times: add ${step}. What number do you end at?`, step * n, `${n} × ${step} = ${step * n}.`, `${n} × ${step} = ${step * n}。`);
  },
  g4Repeat() {
    const L = rnd(2, 9);
    return num(`Code: repeat 4 times: forward ${L} cm, turn right 90°. What is the total distance walked in cm?`, 4 * L, `4 × ${L} = ${4 * L}. The path is a square.`, `4 × ${L} = ${4 * L}，走出一个正方形。`);
  },
  // ---- Grade 1-2 math ----
  g2Place() {
    const t = rnd(1, 9), o = rnd(0, 9), n = t * 10 + o, w = rnd(0, 1);
    return num(`In ${n}, what is the digit in the ${w ? 'ones' : 'tens'} place?`, w ? o : t, `${n} = ${t} tens and ${o} ones.`, `${n} 是 ${t} 个十和 ${o} 个一。`);
  },
  g2AddSub() {
    const add = Math.random() < 0.5; let a = rnd(12, 60), b = rnd(5, 39);
    if (add) return num(`${a} + ${b} = ?`, a + b, 'Add the ones, then the tens.', '先加个位，再加十位。');
    a += b; return num(`${a} − ${b} = ?`, a - b, 'Subtract the ones, then the tens.', '先减个位，再减十位。');
  },
  g2Skip() {
    const step = [2, 5, 10][rnd(0, 2)], start = rnd(0, 3) * step, seq = [0, 1, 2, 3].map(i => start + i * step);
    return num(`Count by ${step}s: ${seq.join(', ')}, ___`, start + 4 * step, `Add ${step} each time.`, `每次加 ${step}。`);
  },
  g2OddEven() {
    const n = rnd(1, 99);
    return { type: 'input', prompt: `Is ${n} odd or even? Type odd or even.`, accept: [n % 2 ? 'odd' : 'even'], explain: { en: `Look at the ones digit: ${n % 10}. Even numbers end in 0, 2, 4, 6, 8.`, zh: `看个位 ${n % 10}：个位是 0、2、4、6、8 的是偶数。` } };
  },
  g2Compare() {
    let a = rnd(10, 99), b = rnd(10, 99); if (a === b) b++;
    return num(`Which number is smaller: ${a} or ${b}? Type the number.`, Math.min(a, b), 'Compare the tens first.', '先比较十位。');
  },
  g1Count() {
    const r = rnd(1, 2), c = rnd(2, 10), n = r * c;
    return num('How many dots are there?', n, `Count them one by one: ${n}.`, `一个一个数：${n}。`, { figure: { type: 'array', rows: r, cols: c } });
  },
  g1Add() {
    const a = rnd(1, 9), b = rnd(1, 20 - a > 9 ? 9 : 20 - a);
    return num(`${a} + ${b} = ?`, a + b, `Count on from ${a}.`, `从 ${a} 接着往后数。`);
  },
  g1Sub() {
    const a = rnd(5, 18), b = rnd(1, Math.min(a, 9));
    return num(`${a} − ${b} = ?`, a - b, `Count back ${b} from ${a}.`, `从 ${a} 往回数 ${b}。`);
  },
  g1MoreLess() {
    const n = rnd(3, 17), k = rnd(1, 2), more = Math.random() < 0.5;
    return num(`What is ${k === 1 ? 'one' : 'two'} ${more ? 'more' : 'less'} than ${n}?`, more ? n + k : n - k, `${more ? 'Count up' : 'Count back'} ${k}.`, `${more ? '往后数' : '往前数'} ${k}。`);
  },
  g1Doubles() {
    const a = rnd(1, 9);
    return num(`${a} + ${a} = ?`, 2 * a, `Doubles: ${a} + ${a} = ${2 * a}.`, `两个相同的数相加：${2 * a}。`);
  },
  g1Make10() {
    const a = rnd(1, 9);
    return num(`${a} + □ = 10. What is □?`, 10 - a, `${a} and ${10 - a} make 10.`, `${a} 和 ${10 - a} 合起来是 10。`);
  },
  // ---- Grade 3 math ----
  g3Place() {
    const h = rnd(1, 9), t = rnd(0, 9), o = rnd(0, 9), n = h * 100 + t * 10 + o, w = rnd(0, 2);
    const [name, d] = [['hundreds', h], ['tens', t], ['ones', o]][w];
    return num(`In ${n}, what is the digit in the ${name} place?`, d, `${n} = ${h} hundreds, ${t} tens, ${o} ones.`, `${n} 是 ${h} 个百、${t} 个十、${o} 个一。`);
  },
  g3Expanded() {
    const h = rnd(1, 9), t = rnd(1, 9), o = rnd(1, 9);
    return num(`${h} hundreds + ${t} tens + ${o} ones = ?`, h * 100 + t * 10 + o, 'Write each place value in its column.', '每一位写在对应的数位上。');
  },
  g3Compare() {
    let a = rnd(100, 999), b = rnd(100, 999); if (a === b) b++;
    return { type: 'input', prompt: `Which number is greater: ${a} or ${b}? Type the number.`, accept: [String(Math.max(a, b))], mode: 'number', explain: { en: 'Compare the hundreds first, then tens, then ones.', zh: '先比百位，再比十位，最后比个位。' } };
  },
  g3AddSub() {
    const add = Math.random() < 0.5; let a = rnd(120, 780), b = rnd(21, 199);
    if (add) return num(`${a} + ${b} = ?`, a + b, 'Add ones, tens, then hundreds. Regroup when needed.', '按位相加，需要时进位。');
    if (b > a) [a, b] = [b, a];
    return num(`${a} − ${b} = ?`, a - b, 'Subtract ones, tens, then hundreds. Regroup when needed.', '按位相减，需要时退位。');
  },
  g3Mult() {
    const a = rnd(1, 5), b = rnd(1, 5);
    return num(`${a} × ${b} = ?`, a * b, `${a} groups of ${b}: ${a * b}.`, `${a} 组，每组 ${b}：${a * b}。`, { figure: { type: 'array', rows: a, cols: b } });
  },
  g3Div() {
    const q = rnd(1, 5), d = rnd(2, 5);
    return num(`${q * d} ÷ ${d} = ?`, q, `${q * d} shared into ${d} equal groups gives ${q} in each.`, `${q * d} 平分成 ${d} 份，每份 ${q}。`);
  },
  g3Share() {
    const n = rnd(2, 5), each = rnd(2, 5), who = ['friends', 'plates', 'baskets', 'teams'][rnd(0, 3)];
    return num(`${n * each} apples are shared equally among ${n} ${who}. How many apples does each get?`, each, `${n * each} ÷ ${n} = ${each}.`, `${n * each} ÷ ${n} = ${each}。`);
  },
  g3Missing() {
    const a = rnd(3, 40), b = rnd(3, 40), add = Math.random() < 0.5;
    return add ? num(`${a} + □ = ${a + b}. What is □?`, b, `${a + b} − ${a} = ${b}.`, `${a + b} − ${a} = ${b}。`) : num(`□ − ${a} = ${b}. What is □?`, a + b, `${b} + ${a} = ${a + b}.`, `${b} + ${a} = ${a + b}。`);
  },
  g3Skip() {
    const step = [2, 5, 10, 100][rnd(0, 3)], start = rnd(0, 5) * step, seq = [0, 1, 2, 3].map(i => start + i * step);
    return num(`Count by ${step}s: ${seq.join(', ')}, ___`, start + 4 * step, `Add ${step} each time.`, `每次加 ${step}。`);
  },
  g3Down() {
    const step = [2, 5, 10][rnd(0, 2)], start = rnd(6, 12) * step, seq = [0, 1, 2].map(i => start - i * step);
    return num(`Decreasing pattern: ${seq.join(', ')}, ___`, start - 3 * step, `Subtract ${step} each time.`, `每次减 ${step}。`);
  },
  g3Perimeter() {
    const a = rnd(2, 12), b = rnd(2, 12);
    return num(`A rectangle is ${a} cm long and ${b} cm wide. What is its perimeter in cm?`, 2 * (a + b), 'Add all four sides.', '把四条边加起来。', { figure: { type: 'rect', w: a, h: b, unit: 'cm' } });
  },
  g3Elapsed() {
    const h = rnd(1, 11), m = rnd(0, 5) * 10, add = rnd(1, 4) * 15, tot = h * 60 + m + add, H = Math.floor(tot / 60), M = tot % 60;
    const f = (x, y) => `${x}:${String(y).padStart(2, '0')}`;
    return num(`A movie starts at ${f(h, m)} and ends at ${f(H, M)}. How many minutes long is it?`, add, 'Count the minutes from start to end.', '数一数从开始到结束过了多少分钟。');
  },
  g3Units() {
    const k = rnd(2, 9), kind = rnd(0, 1);
    return kind ? num(`${k} kg = ___ g`, k * 1000, '1 kg = 1000 g.', '1 千克 = 1000 克。') : num(`${k} m = ___ cm`, k * 100, '1 m = 100 cm.', '1 米 = 100 厘米。');
  },
  g3FracBar() {
    const d = [2, 3, 4, 6, 8][rnd(0, 4)], n = rnd(1, d - 1);
    return num('What fraction of the bar is shaded? (like 3/8)', `${n}/${d}`, `${n} of ${d} equal parts are shaded.`, `${d} 份中涂了 ${n} 份。`, { figure: { type: 'fracbar', parts: d, shaded: n } });
  },
  g3ClockRead() {
    const h = rnd(1, 12), m = rnd(0, 11) * 5, mm = String(m).padStart(2, '0');
    return { type: 'input', prompt: 'What time does the clock show? Write it like 3:20.', accept: [`${h}:${mm}`], figure: { type: 'clock', h, m }, explain: { en: 'Short hand: hour. Long hand: minutes (count by 5s).', zh: '短针指时，长针指分（五个五个数）。' } };
  },
  // ---- English language generators ----
  elaPast() {
    const P = [['walk','walked'],['play','played'],['jump','jumped'],['help','helped'],['clean','cleaned'],['want','wanted'],['go','went'],['eat','ate'],['run','ran'],['see','saw'],['swim','swam'],['write','wrote'],['take','took'],['give','gave'],['make','made'],['buy','bought'],['bring','brought'],['sing','sang'],['draw','drew'],['know','knew']];
    const [a, b] = P[rnd(0, P.length - 1)];
    return { type: 'input', prompt: `Write the past tense of “${a}”.`, accept: [b], explain: { en: `${a} → ${b}.`, zh: `${a} 的过去式是 ${b}。` } };
  },
  elaPlural() {
    const P = [['box','boxes'],['bus','buses'],['dish','dishes'],['watch','watches'],['baby','babies'],['city','cities'],['story','stories'],['leaf','leaves'],['wolf','wolves'],['knife','knives'],['child','children'],['mouse','mice'],['foot','feet'],['tooth','teeth'],['man','men'],['woman','women'],['sheep','sheep'],['fish','fish']];
    const [a, b] = P[rnd(0, P.length - 1)];
    return { type: 'input', prompt: `Write the plural of “${a}”.`, accept: [b], explain: { en: `${a} → ${b}.`, zh: `${a} 的复数是 ${b}。` } };
  },
  elaOpposite() {
    const P = [['hot','cold'],['big','small'],['fast','slow'],['happy','sad'],['up','down'],['open','close'],['early','late'],['hard','soft'],['full','empty'],['dark','light'],['old','new'],['wet','dry'],['loud','quiet'],['strong','weak'],['near','far'],['empty','full']];
    const [a, b] = P[rnd(0, P.length - 1)]; const alt = { big: ['little'], hard: ['easy'], old: ['young'], loud: ['soft'], hot: ['cool'] }[a] || [];
    return { type: 'input', prompt: `Write the opposite (antonym) of “${a}”.`, accept: [b, ...alt], explain: { en: `${a} ↔ ${b}.`, zh: `${a} 的反义词是 ${b}。` } };
  },
  elaPrefix() {
    const P = [['un','happy','unhappy'],['un','lock','unlock'],['un','fair','unfair'],['re','do','redo'],['re','read','reread'],['re','write','rewrite'],['pre','heat','preheat'],['dis','agree','disagree'],['dis','like','dislike'],['mis','spell','misspell']];
    const [p, w, r] = P[rnd(0, P.length - 1)];
    return { type: 'input', prompt: `Add the prefix “${p}-” to “${w}”. Write the new word.`, accept: [r], explain: { en: `${p} + ${w} = ${r}.`, zh: `${p}- + ${w} = ${r}。` } };
  },
  elaAgree() {
    const S = [['She','s'],['He','s'],['The dog','s'],['My brother','s'],['They',''],['We',''],['The children',''],['I','']];
    const V = [['walk','walks'],['play','plays'],['read','reads'],['jump','jumps'],['sing','sings'],['help','helps']];
    const [sub, suf] = S[rnd(0, S.length - 1)], [base, third] = V[rnd(0, V.length - 1)];
    const ans = suf ? third : base;
    return { type: 'input', prompt: `Fill in: “${sub} ___ every day.” (${base})`, accept: [ans], explain: { en: `${suf ? 'He, she, it and one person/thing take -s' : 'I, we, you and they use the base verb'}.`, zh: suf ? '第三人称单数动词加 s。' : '复数或 I/we/they 用动词原形。' } };
  },
  elaHomophone() {
    const Q = [['___ going to the park.', ['there', 'their', 'they’re'], 'they’re'], ['The students put ___ coats on the hooks.', ['there', 'their', 'they’re'], 'their'], ['Please sit over ___.', ['there', 'their', 'they’re'], 'there'], ['I have ___ cats.', ['to', 'too', 'two'], 'two'], ['She wants to come, ___.', ['to', 'too', 'two'], 'too'], ['We walked ___ the store.', ['to', 'too', 'two'], 'to'], ['___ a long way home.', ['its', 'it’s'], 'it’s'], ['The bird fixed ___ nest.', ['its', 'it’s'], 'its']];
    const [sentence, opts, ans] = Q[rnd(0, Q.length - 1)];
    return { type: 'input', prompt: `Choose the right word (${opts.join(' / ')}): “${sentence}”`, accept: [ans, ans.replace('’', "'")], explain: { en: `The correct word is “${ans}”.`, zh: `正确的词是 ${ans}。` } };
  },
  g4FracCompare() {
    if (Math.random() < 0.5) { const d = rnd(3, 10), a = rnd(1, d - 2), b = rnd(a + 1, d - 1); return { type: 'input', prompt: `Which is greater: ${a}/${d} or ${b}/${d}? Type the fraction.`, accept: [`${b}/${d}`], explain: { en: 'Same size pieces: more pieces is more.', zh: '份的大小相同，份数多的更大。' } }; }
    const p = rnd(2, 8), q = rnd(p + 1, 10);
    return { type: 'input', prompt: `Which is greater: 1/${p} or 1/${q}? Type the fraction.`, accept: [`1/${p}`], explain: { en: 'The fewer pieces the whole is cut into, the bigger each piece.', zh: '切成的份数越少，每份越大。' } };
  },
});
