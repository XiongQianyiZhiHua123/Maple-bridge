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
