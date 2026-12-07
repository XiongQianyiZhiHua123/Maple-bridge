// 图形与图表：内容文件里写数据，这里画成 SVG。新图种在 DRAW 里加一个函数。
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, text) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v);
  if (text != null) e.textContent = text;
  return e;
};
const line = (x1, y1, x2, y2, c = 'axis') => el('line', { x1, y1, x2, y2, class: c });
const text = (x, y, s, anchor = 'middle') => el('text', { x, y, 'text-anchor': anchor }, s);
const poly = (pts, c = 'shape') => el('polygon', { points: pts.map(p => p.join(',')).join(' '), class: c });

function axes(svg, labels, values, title, top) {
  const max = top || Math.ceil(Math.max(...values) / 5) * 5 || 5;
  const y = v => 190 - (v / max) * 150;
  svg.append(text(180, 18, title));
  for (let v = 0; v <= max; v += max / 5) svg.append(line(40, y(v), 340, y(v), 'grid'), text(34, y(v) + 4, +v.toFixed(1), 'end'));
  const step = 300 / labels.length;
  labels.forEach((l, i) => svg.append(text(40 + step * (i + 0.5), 208, l)));
  return { y, x: i => 40 + step * (i + 0.5), w: step * 0.6 };
}

const DRAW = {
  rect: (s, f) => {
    const k = Math.min(240 / f.w, 130 / f.h), w = f.w * k, h = f.h * k, x = 180 - w / 2, y = 100 - h / 2;
    s.append(el('rect', { x, y, width: w, height: h, class: 'shape' }), text(180, y + h + 22, `${f.w} ${f.unit}`), text(x - 8, 105, `${f.h} ${f.unit}`, 'end'));
  },
  triangle: (s, f) => {
    s.append(poly([[60, 170], [300, 170], [140, 40]]), line(140, 40, 140, 170, 'dash'),
      text(180, 194, `base ${f.b} ${f.unit}`), text(150, 115, `height ${f.h} ${f.unit}`, 'start'));
  },
  box: (s, f) => {
    s.append(poly([[80, 80], [240, 80], [240, 170], [80, 170]]), poly([[80, 80], [130, 40], [290, 40], [240, 80]]), poly([[240, 80], [290, 40], [290, 130], [240, 170]]),
      text(160, 192, `${f.l} ${f.unit}`), text(72, 130, `${f.h} ${f.unit}`, 'end'), text(296, 160, `${f.w} ${f.unit}`, 'start'));
  },
  angle: (s, f) => {
    const cx = 180, cy = 170, r = 140, pt = (d, rr = r) => [cx + rr * Math.cos(d * Math.PI / 180), cy - rr * Math.sin(d * Math.PI / 180)];
    if (f.protractor) {
      for (let d = 0; d <= 180; d += 5) {
        s.append(line(...pt(d, d % 10 ? 117 : 112), ...pt(d, 122), 'axis'));
        if (d % 30 === 0) s.append(text(...pt(d, 100), d));
      }
    }
    s.append(line(cx, cy, ...pt(0), 'ray'), line(cx, cy, ...pt(f.deg), 'ray'));
  },
  bar: (s, f) => {
    const a = axes(s, f.labels, f.values, f.title, f.max);
    f.values.forEach((v, i) => s.append(el('rect', { x: a.x(i) - a.w / 2, y: a.y(v), width: a.w, height: 190 - a.y(v), class: 'bar-fill' })));
  },
  // 双条形图：series 为两组数据，上方有图例
  dbar: (s, f) => {
    const a = axes(s, f.labels, f.series.flatMap(g => g.values), f.title, f.max);
    f.series.forEach((g, k) => {
      s.append(el('rect', { x: 100 + k * 110, y: 25, width: 11, height: 11, class: `s${k}` }), text(116 + k * 110, 35, g.name, 'start'));
      g.values.forEach((v, i) => s.append(el('rect', { x: a.x(i) - a.w / 2 + k * (a.w / 2 + 1), y: a.y(v), width: a.w / 2 - 1, height: 190 - a.y(v), class: `s${k}` })));
    });
  },
  // 带字母标号的平面图形，每个图形用 100×100 的坐标
  shapes: (s, f) => {
    const step = 360 / f.items.length, k = Math.min(step - 12, 110) / 100;
    f.items.forEach((g, i) => {
      const x = step * i + (step - 100 * k) / 2;
      s.append(poly(g.points.map(([a, b]) => [x + a * k, 50 + b * k])), text(step * (i + 0.5), 195, g.label));
    });
  },
  // 指针钟面：h 时 m 分
  clock: (s, f) => {
    const cx = 180, cy = 110, r = 90, pol = (deg, len) => [cx + len * Math.sin(deg * Math.PI / 180), cy - len * Math.cos(deg * Math.PI / 180)];
    s.append(el('circle', { cx, cy, r, class: 'shape' }));
    for (let i = 1; i <= 12; i++) s.append(text(...pol(i * 30, r - 14).map((v, k) => (k ? v + 4 : v)), i));
    s.append(line(cx, cy, ...pol(((f.h % 12) + f.m / 60) * 30, 40), 'ray'), el('line', { x1: cx, y1: cy, x2: pol(f.m * 6, 62)[0], y2: pol(f.m * 6, 62)[1], class: 'axis', 'stroke-width': 3 }), el('circle', { cx, cy, r: 4, class: 'bar-fill' }));
  },
  // 分数条：parts 等份，涂色 shaded 份
  fracbar: (s, f) => {
    const w = 300 / f.parts;
    for (let i = 0; i < f.parts; i++) s.append(el('rect', { x: 30 + i * w, y: 80, width: w, height: 50, class: i < f.shaded ? 'bar-fill' : 'shape', style: 'stroke:var(--ink);stroke-width:2' }));
  },
  // 方格图：cells 是涂色格子的 [列, 行]
  cells: (s, f) => {
    const k = Math.min(300 / f.w, 170 / f.h), x0 = 180 - f.w * k / 2, y0 = 105 - f.h * k / 2;
    for (let i = 0; i <= f.w; i++) s.append(line(x0 + i * k, y0, x0 + i * k, y0 + f.h * k, 'grid'));
    for (let j = 0; j <= f.h; j++) s.append(line(x0, y0 + j * k, x0 + f.w * k, y0 + j * k, 'grid'));
    for (const [c, r] of f.cells) s.append(el('rect', { x: x0 + c * k, y: y0 + r * k, width: k, height: k, class: 'bar-fill', style: 'stroke:var(--ink);stroke-width:1' }));
  },
  // 点阵：rows 行 cols 列
  array: (s, f) => {
    const k = Math.min(30, 300 / f.cols, 170 / f.rows), x0 = 180 - (f.cols - 1) * k / 2, y0 = 105 - (f.rows - 1) * k / 2;
    for (let r = 0; r < f.rows; r++) for (let c = 0; c < f.cols; c++) s.append(el('circle', { cx: x0 + c * k, cy: y0 + r * k, r: k * 0.32, class: 'bar-fill' }));
  },
  // 对称图：points 在 100×100 内，axis 'v' 竖线 / 'h' 横线
  sym: (s, f) => {
    s.append(poly(f.points.map(([a, b]) => [130 + a * 1.0, 20 + b * 1.6])));
    s.append(f.axis === 'h' ? line(110, 100, 250, 100, 'dash') : line(180, 10, 180, 190, 'dash'));
  },
  line: (s, f) => {
    const a = axes(s, f.labels, f.values, f.title);
    s.append(el('polyline', { points: f.values.map((v, i) => `${a.x(i)},${a.y(v)}`).join(' '), class: 'ray' }));
    f.values.forEach((v, i) => s.append(el('circle', { cx: a.x(i), cy: a.y(v), r: 4, class: 'bar-fill' })));
  },
  // 第一象限坐标网格（0–10）
  grid: (s, f) => {
    const X = v => 90 + v * 18, Y = v => 195 - v * 18;
    for (let v = 0; v <= 10; v++) s.append(line(X(v), Y(0), X(v), Y(10), v ? 'grid' : 'axis'), line(X(0), Y(v), X(10), Y(v), v ? 'grid' : 'axis'),
      text(X(v), 210, v), text(82, Y(v) + 4, v, 'end'));
    for (const shape of f.shapes || []) s.append(poly(shape.points.map(([a, b]) => [X(a), Y(b)])), text(X(shape.points[0][0]), Y(shape.points[0][1]) - 6, shape.name));
    for (const [a, b, name] of f.points || []) s.append(el('circle', { cx: X(a), cy: Y(b), r: 5, class: 'bar-fill' }), text(X(a) + 8, Y(b) - 6, name, 'start'));
  },
};

export function renderFigure(f) {
  if (f.type === 'poster') {
    const box = document.createElement('div');
    box.className = 'poster';
    f.lines.forEach((l, i) => { const e = document.createElement(i ? 'p' : 'h3'); e.textContent = l; box.append(e); });
    return box;
  }
  if (f.type === 'table') {
    const t = document.createElement('table');
    t.className = 'data';
    for (const row of f.rows) {
      const tr = t.insertRow();
      row.forEach((c, i) => { const cell = document.createElement(i ? 'td' : 'th'); cell.textContent = c; tr.append(cell); });
    }
    return t;
  }
  const svg = el('svg', { viewBox: '0 0 360 220', class: 'figure', role: 'img', 'aria-label': f.type });
  DRAW[f.type]?.(svg, f);
  return svg;
}
