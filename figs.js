/* figs.js — inline SVG figure library for 수학 개념 퀘스트
   Every figure is drawn locally (no network), scales by viewBox, and colors itself
   from CSS variables so light/dark both work. */
(function (global) {
  'use strict';
  var F = {};
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  var esc = function (s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  F.r2 = r2; F.esc = esc;

  function A(o) {
    var s = '';
    for (var k in o) {
      var v = o[k];
      if (v === null || v === undefined || v === false) continue;
      s += ' ' + k + '="' + v + '"';
    }
    return s;
  }
  F.el = function (tag, attrs, inner) {
    return '<' + tag + A(attrs || {}) + (inner === undefined ? '/>' : '>' + inner + '</' + tag + '>');
  };
  F.svg = function (w, h, body, cls) {
    return '<svg class="fig' + (cls ? ' ' + cls : '') + '" viewBox="0 0 ' + r2(w) + ' ' + r2(h) +
      '" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' + body + '</svg>';
  };
  F.txt = function (x, y, s, cls, anchor) {
    return F.el('text', { x: r2(x), y: r2(y), 'text-anchor': anchor || 'middle', 'class': cls || 'lb' }, esc(s));
  };
  F.rect = function (x, y, w, h, cls, rx) {
    return F.el('rect', { x: r2(x), y: r2(y), width: r2(w), height: r2(h), rx: rx === undefined ? 0 : rx, 'class': cls });
  };
  F.circ = function (cx, cy, r, cls) {
    return F.el('circle', { cx: r2(cx), cy: r2(cy), r: r2(r), 'class': cls });
  };
  F.line = function (x1, y1, x2, y2, cls) {
    return F.el('line', { x1: r2(x1), y1: r2(y1), x2: r2(x2), y2: r2(y2), 'class': cls || 'ln' });
  };
  F.path = function (d, cls) { return F.el('path', { d: d, 'class': cls }); };
  F.poly = function (pts, cls) {
    return F.el('polygon', { points: pts.map(function (p) { return r2(p[0]) + ',' + r2(p[1]); }).join(' '), 'class': cls });
  };
  F.pline = function (pts, cls) {
    return F.el('polyline', { points: pts.map(function (p) { return r2(p[0]) + ',' + r2(p[1]); }).join(' '), 'class': cls });
  };

  /* faint graph-paper backdrop inside a rectangle */
  F.grid = function (x, y, w, h, cell, cls) {
    var s = '', i;
    for (i = 1; i * cell < w - 0.01; i++) s += F.line(x + i * cell, y, x + i * cell, y + h, cls || 'gl');
    for (i = 1; i * cell < h - 0.01; i++) s += F.line(x, y + i * cell, x + w, y + i * cell, cls || 'gl');
    return s;
  };

  /* ---------- number & place value ---------- */

  /* ten-frame with n counters */
  F.tenframe = function (n, opt) {
    opt = opt || {};
    var cols = opt.cols || 5, rows = opt.rows || 2, cell = opt.cell || 44, pad = 3;
    var W = cols * cell + 12, H = rows * cell + 12;
    var s = '';
    for (var i = 0; i < cols * rows; i++) {
      var cx = 6 + (i % cols) * cell, cy = 6 + Math.floor(i / cols) * cell;
      s += F.rect(cx, cy, cell, cell, 'box', 8);
      if (i < n) s += F.circ(cx + cell / 2, cy + cell / 2, cell * 0.28, opt.alt ? 'f2' : 'f1');
    }
    return F.svg(W, H, s);
  };

  /* number line with optional jumps */
  F.numline = function (o) {
    o = o || {};
    var min = o.min === undefined ? 0 : o.min, max = o.max || 10;
    var W = o.W || 330, pad = 26, y = o.y || 92;
    var x = function (v) { return pad + ((v - min) / (max - min)) * (W - 2 * pad); };
    var s = '';
    s += F.line(pad - 10, y, W - pad + 6, y, 'ln');
    s += F.path('M ' + (W - pad + 2) + ' ' + (y - 5) + ' L ' + (W - pad + 12) + ' ' + y + ' L ' + (W - pad + 2) + ' ' + (y + 5), 'ln');
    var step = max - min <= 10 ? 1 : (max - min <= 30 ? 1 : 5);
    for (var v = min; v <= max; v += step) {
      var major = ((v - min) % 5 === 0) || v === max;
      s += F.line(x(v), y, x(v), y + (major ? 9 : 5), major ? 'ln th2' : 'ln th');
      if (major || (max - min) <= 10) s += F.txt(x(v), y + 26, v, 'lb');
    }
    (o.jumps || []).forEach(function (j) {
      var x1 = x(j.from), x2 = x(j.to), mid = (x1 + x2) / 2, top = y - 30 - Math.min(26, Math.abs(x2 - x1) / 4);
      s += F.path('M ' + r2(x1) + ' ' + (y - 5) + ' Q ' + r2(mid) + ' ' + r2(top) + ' ' + r2(x2) + ' ' + (y - 5), 'ej');
      s += F.txt(mid, top - 4, j.label, 'dm');
    });
    (o.marks || []).forEach(function (m) {
      s += F.circ(x(m.at), y, 5, m.cls || 'f1');
      if (m.label) s += F.txt(x(m.at), y - 12, m.label, 'nm');
    });
    return F.svg(W, o.H || 132, s);
  };

  /* tens rods + ones cubes, returns {s, w, h} placed at (x,y) */
  function blocks(t, o, x, y) {
    var s = '', i;
    var rodW = 78, rodH = 11, gap = 3, cube = 9, cgap = 2;
    var rowsOfOnes = Math.ceil(o / 5);
    var hBlocks = t * (rodH + gap) + Math.max(0, rowsOfOnes * (cube + cgap));
    for (i = 0; i < t; i++) {
      var ry = y + (t - 1 - i) * (rodH + gap);
      s += F.rect(x, ry, rodW, rodH, 's2', 2);
      for (var k = 1; k < 10; k++) s += F.line(x + (rodW / 10) * k, ry, x + (rodW / 10) * k, ry + rodH, 'cubeLine');
    }
    for (i = 0; i < o; i++) {
      var cx = x + rodW + 8 + (i % 5) * (cube + cgap);
      var cy = y + (rowsOfOnes - 1 - Math.floor(i / 5)) * (cube + cgap);
      s += F.rect(cx, cy, cube, cube, 's1', 1.5);
    }
    return { s: s, w: rodW + 8 + Math.min(5, Math.max(o, 1)) * (cube + cgap), h: Math.max(hBlocks, rodH) };
  }

  /* a + b (or a - b) shown as tens/ones blocks with the operator between */
  F.blockSum = function (a, b, op) {
    var rodW = 58, rodH = 9, rgap = 2.5, cube = 9.5, cgap = 2, top = 36;
    function group(t, ones, x) {
      var s = '', i, k, j;
      for (i = 0; i < t; i++) {
        var ry = top + i * (rodH + rgap);
        s += F.rect(x, ry, rodW, rodH, 's2', 1.4);
        for (k = 1; k < 10; k++) s += F.line(x + (rodW / 10) * k, ry, x + (rodW / 10) * k, ry + rodH, 'cubeLine');
      }
      var ox = x + (t ? rodW + 9 : 0);
      for (j = 0; j < ones; j++) {
        s += F.rect(ox + (j % 5) * (cube + cgap), top + Math.floor(j / 5) * (cube + cgap), cube, cube, 's1', 1.4);
      }
      return {
        s: s,
        w: (t ? rodW + 9 : 0) + Math.min(5, Math.max(ones, 1)) * (cube + cgap),
        h: Math.max(t * (rodH + rgap), Math.ceil(ones / 5) * (cube + cgap))
      };
    }
    var g1 = group(Math.floor(a / 10), a % 10, 12);
    var opX = 12 + g1.w + 14;
    var start2 = opX + 24;
    var g2 = group(Math.floor(b / 10), b % 10, start2);
    var H = top + Math.max(g1.h, g2.h, 24) + 12;
    var W = start2 + Math.max(g2.w, 40) + 12;
    var s = '';
    s += F.txt(12 + g1.w / 2, 22, String(a), 'nm');
    s += F.txt(start2 + Math.max(g2.w, 24) / 2, 22, String(b), 'nm');
    s += g1.s + g2.s;
    s += F.txt(opX + 6, top + Math.max(g1.h, g2.h) / 2 + 6, op, 'nm');
    return F.svg(W, H, s);
  };

  /* group of groups: count circles each holding per dots */
  F.groups = function (count, per, opt) {
    opt = opt || {};
    var R = opt.R || 25, gapX = opt.gapX || 18, cols = opt.cols || Math.min(4, count);
    var rows = Math.ceil(count / cols);
    var W = cols * (2 * R + gapX) + 8, H = rows * (2 * R + 14) + 6;
    var s = '', i, j;
    for (i = 0; i < count; i++) {
      var cx = 4 + R + (i % cols) * (2 * R + gapX);
      var cy = 6 + R + Math.floor(i / cols) * (2 * R + 14);
      s += F.circ(cx, cy, R, 'ln');
      var pos = dotPositions(per, R);
      for (j = 0; j < pos.length; j++) s += F.circ(cx + pos[j][0], cy + pos[j][1], opt.dr || 3.6, 'f1');
    }
    return F.svg(W, H, s);
  };
  function dotPositions(n, R) {
    var pos = [], i;
    if (n <= 1) return [[0, 0]];
    if (n <= 6) {
      for (i = 0; i < n; i++) {
        var ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        pos.push([Math.cos(ang) * R * 0.5, n <= 3 ? 0 : Math.sin(ang) * R * 0.5]);
        if (n === 2) pos[i] = [i === 0 ? -R * 0.42 : R * 0.42, 0];
        if (n === 3) { var a3 = -Math.PI / 2 + i * 2 * Math.PI / 3; pos[i] = [Math.cos(a3) * R * 0.45, Math.sin(a3) * R * 0.45]; }
      }
      return pos;
    }
    var cols2 = Math.ceil(Math.sqrt(n));
    for (i = 0; i < n; i++) {
      var c = i % cols2, r = Math.floor(i / cols2);
      pos.push([(c - (cols2 - 1) / 2) * R * 0.46, (r - (Math.ceil(n / cols2) - 1) / 2) * R * 0.46]);
    }
    return pos;
  }

  /* dot array rows x cols with edge labels */
  F.dotArray = function (cols, rows) {
    var W = 300, gap = Math.min(38, (W - 110) / Math.max(cols - 1, 1));
    var r = Math.max(3.4, gap * 0.21);
    var aw = (cols - 1) * gap;
    var x0 = 74 + Math.max(0, (W - 24 - 74 - aw) / 2);
    var y0 = 20, H = y0 + (rows - 1) * gap + 42, s = '', i, j;
    for (i = 0; i < rows; i++) for (j = 0; j < cols; j++) s += F.circ(x0 + j * gap, y0 + i * gap, r, 'f2');
    s += F.txt(x0 + aw / 2, H - 10, cols + '칸', 'dm');
    s += F.el('text', {
      x: 40, y: y0 + (rows - 1) * gap / 2,
      transform: 'rotate(-90 40 ' + r2(y0 + (rows - 1) * gap / 2) + ')',
      'text-anchor': 'middle', 'class': 'dm'
    }, rows + '줄');
    return F.svg(W, H, s);
  };

  /* empty plates + the whole pile of cookies, ungrouped — the setup for "share equally"
     (the divided picture belongs in figDone, shown only after answering) */
  F.platesSetup = function (plates, total) {
    var pR = 23, pGap = 12, pw = 2 * pR + pGap, i;
    var cr = 5.2, cgap = 6, cols = Math.min(10, Math.max(5, total)), cw = cols * (2 * cr + cgap);
    var W = Math.max(plates * pw + 10, cw + 24), s = '';
    var py = 30;
    for (i = 0; i < plates; i++) {
      var cx = 10 + pR + i * pw;
      s += F.el('ellipse', { cx: r2(cx), cy: py, rx: pR, ry: pR * 0.5, 'class': 'plate' });
      s += F.el('ellipse', { cx: r2(cx), cy: py, rx: pR * 0.66, ry: pR * 0.33, 'class': 'plate-in' });
    }
    var rows = Math.ceil(total / cols);
    var y0 = py + 40;
    for (i = 0; i < total; i++) {
      s += F.circ(14 + cr + (i % cols) * (2 * cr + cgap), y0 + cr + Math.floor(i / cols) * (2 * cr + cgap), cr, 'f1');
    }
    var H = y0 + rows * (2 * cr + cgap) + 20;
    s += F.txt(W / 2, H - 4, '쿠키 ' + total + '개 · 빈 접시 ' + plates + '개', 'lb');
    return F.svg(W, H, s);
  };

  /* n equal pieces in one unbroken strip — no wholes pre-grouped */
  F.unitStrip = function (n, label) {
    var W = 300, pad = 12, pw = (W - 2 * pad) / n, s = '', i;
    for (i = 0; i < n; i++) s += F.rect(pad + i * pw, 12, pw, 32, 's1');
    s += F.rect(pad, 12, W - 2 * pad, 32, 'ln');
    if (label) s += F.txt(W / 2, 60, label, 'lb');
    return F.svg(W, 70, s);
  };

  /* two labelled rows of multiples (LCM setup): the shared number has to be
     found by comparing the rows, not read off as the last point on a line */
  F.multiplesRows = function (a, b, l, hit) {
    var rows = [], y = 10, s = '', gap = 5, chipH = 30, labelW = 64, W = 330;
    [a, b].forEach(function (k) {
      var vals = [], m;
      for (m = k; m <= l + k; m += k) vals.push(m);
      rows.push({ k: k, vals: vals });
    });
    rows.forEach(function (row) {
      var n = row.vals.length;
      var cw = Math.min(46, (W - labelW - 8 - (n - 1) * gap) / n);
      s += F.txt(4, y + chipH / 2 + 5, row.k + '의 배수', 'lb', 'start');
      row.vals.forEach(function (v, j) {
        var x = labelW + j * (cw + gap);
        s += F.rect(x, y, cw, chipH, (hit && v === l) ? 's3' : 'box', 6);
        s += F.txt(x + cw / 2, y + chipH / 2 + 5, String(v), 'nm');
      });
      y += chipH + 14;
    });
    return F.svg(W, y + 2, s);
  };

  /* plates: n plates, per cookies each, rem loose */
  F.plates = function (n, per, rem) {
    var W = Math.min(360, n * 56 + 16), cols = n, R = 26, s = '', i, j;
    var rows = 1;
    for (i = 0; i < n; i++) {
      var cx = 8 + R + i * 56, cy = 44;
      s += F.el('ellipse', { cx: r2(cx), cy: r2(cy), rx: R, ry: R * 0.55, 'class': 'ln' });
      var pos = dotPositions(per, R);
      for (j = 0; j < pos.length; j++) s += F.circ(cx + pos[j][0] * 0.62, cy + pos[j][1] * 0.4, 3.2, 'f1');
    }
    for (i = 0; i < (rem || 0); i++) {
      s += F.circ(10 + i * 14, 108, 4.2, 'f2');
    }
    return F.svg(W, 124, s);
  };

  /* tile rectangle rows x cols (약수/배수) */
  F.tiles = function (rows, cols, opt) {
    opt = opt || {};
    var cell = opt.cell || 20, W = cols * cell + 24, H = rows * cell + 24, s = '', i, j;
    for (i = 0; i < rows; i++) for (j = 0; j < cols; j++) {
      s += F.rect(12 + j * cell, 12 + i * cell, cell, cell, opt.cls || 's2', 1);
    }
    if (opt.dim) {
      s += F.txt(12 + cols * cell / 2, H - 2, cols, 'dm');
      s += F.txt(6, 12 + rows * cell / 2, rows, 'dm');
    }
    return F.svg(W, H, s);
  };

  /* two unit bars; with `g` the shared groups are marked (figDone only) */
  F.commonBars = function (a, b, g) {
    var cell = Math.min(20, 280 / Math.max(a, b));
    var W = Math.max(a, b) * cell + 76, H = 96, s = '', i;
    s += F.txt(26, 26, String(a), 'nm', 'end');
    for (i = 0; i < a; i++) s += F.rect(30 + i * cell, 14, cell, 16, 's2', 1.5);
    s += F.txt(26, 68, String(b), 'nm', 'end');
    for (i = 0; i < b; i++) s += F.rect(30 + i * cell, 56, cell, 16, 's1', 1.5);
    if (g) {
      var groups = Math.floor(Math.max(a, b) / g);
      for (i = 0; i <= groups; i++) {
        var x = 30 + i * g * cell;
        s += F.line(x, 8, x, 78, 'ln2');
      }
      s += F.txt(30 + Math.max(a, b) * cell / 2, 92, '묶음마다 ' + g + '개씩', 'dm');
    }
    return F.svg(W, H, s);
  };

  /* ---------- fractions ---------- */
  /* segmented bar; shade first `shade` of `parts` */
  F.fracBar = function (parts, shade, opt) {
    opt = opt || {};
    var W = opt.W || 300, h = opt.h || 40, x0 = 12, y0 = opt.y || 14;
    var pw = (W - 24) / parts, s = '', i;
    for (i = 0; i < parts; i++) {
      s += F.rect(x0 + i * pw, y0, pw, h, i < shade ? 's1' : 's1e');
    }
    if (opt.duo) {
      /* second bar for comparison */
      var y2 = y0 + h + (opt.gap || 22);
      for (i = 0; i < parts; i++) s += F.rect(x0 + i * pw, y2, pw, h, i < shade ? 's2' : 's2e');
    }
    return F.svg(W, y0 + h + (opt.duo ? (opt.gap || 22) + h : 0) + 14, s);
  };

  /* two bars stacked with a comparison sign between them
     list: [{parts, shade, label, cls, empty}] */
  F.cmpBars = function (list, sign) {
    var W = 300, h = 34, padL = 46, padR = 12, s = '', y = 12, w = W - padL - padR;
    (list || []).forEach(function (item, i) {
      var pw = w / item.parts, k;
      s += F.txt(padL - 8, y + h / 2 + 5, item.label || '', 'nm', 'end');
      for (k = 0; k < item.parts; k++) {
        s += F.rect(padL + k * pw, y, pw, h, k < (item.shade || 0) ? (item.cls || 's1') : (item.empty || 's1e'));
      }
      y += h;
      if (i === 0 && list.length > 1) {
        s += F.txt(W - 18, y + 24, sign || '?', 'sign');
        y += 36;
      } else {
        y += 14;
      }
    });
    return F.svg(W, y, s);
  };

  /* one bar with its own parts count (for unequal denominators) */
  F.labeledBars = function (list) {
    var W = 300, s = '', y = 8, h;
    list.forEach(function (item) {
      h = item.h || 38;
      var pw = (W - 60) / item.parts, i;
      s += F.txt(4, y + h / 2 + 5, item.label || '', 'lb', 'start');
      for (i = 0; i < item.parts; i++) {
        s += F.rect(24 + i * ((W - 30) / item.parts), y, (W - 30) / item.parts, h, i < item.shade ? (item.cls || 's1') : (item.empty || 's1e'));
      }
      y += h + 14;
    });
    return F.svg(W, y, s);
  };

  /* pizza circle */
  F.pizza = function (parts, shade, r) {
    r = r || 74;
    var W = 2 * r + 30, cx = W / 2, cy = r + 12, s = '';
    for (var i = 0; i < parts; i++) {
      var a0 = -Math.PI / 2 + (i * 2 * Math.PI) / parts, a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / parts;
      var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      var large = (a1 - a0) > Math.PI ? 1 : 0;
      s += F.path('M ' + r2(cx) + ' ' + r2(cy) + ' L ' + r2(x0) + ' ' + r2(y0) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + r2(x1) + ' ' + r2(y1) + ' Z',
        i < shade ? 's1' : 's1e');
    }
    s += F.circ(cx, cy, r, 'ln');
    return F.svg(W, 2 * r + 24, s);
  };

  /* 10x10 hundred grid with n cells shaded */
  F.hundred = function (n, opt) {
    opt = opt || {};
    var cell = opt.cell || 17, s = '', i;
    for (i = 0; i < 100; i++) {
      var c = i % 10, r = Math.floor(i / 10);
      s += F.rect(8 + c * cell, 6 + r * cell, cell, cell, i < n ? 's1' : 'box');
    }
    s += F.rect(8, 6, 10 * cell, 10 * cell, 'ln', 1);
    if (opt.extra) s += opt.extra;
    return F.svg(10 * cell + 16, 10 * cell + 12, s);
  };

  /* ---------- shapes & measurement ---------- */
  /* grid rectangle with dimension labels; mode 'area' fills, 'perimeter' traces */
  F.rectGrid = function (w, h, opt) {
    opt = opt || {};
    var cell = Math.min(34, 260 / Math.max(w, h)), x0 = 40, y0 = 38;
    var W = x0 + w * cell + 40, H = y0 + h * cell + 46, s = '';
    s += F.grid(x0, y0, w * cell, h * cell, cell);
    if (opt.mode === 'area') {
      for (var i = 0; i < w; i++) for (var j = 0; j < h; j++) {
        s += F.rect(x0 + i * cell + 1, y0 + j * cell + 1, cell - 2, cell - 2, j === 0 ? 's1' : 's1', 1);
      }
    }
    s += F.rect(x0, y0, w * cell, h * cell, opt.mode === 'perimeter' ? 'ln thick' : 'ln', 2);
    if (opt.mode === 'perimeter') {
      s += F.line(x0, y0 - 14, x0 + w * cell, y0 - 14, 'dim');
      s += F.txt(x0 + w * cell / 2, y0 - 20, w + 'cm', 'dm');
      s += F.line(x0 - 14, y0, x0 - 14, y0 + h * cell, 'dim');
      s += F.txt(x0 - 20, y0 + h * cell / 2 + 4, h + 'cm', 'dm', 'end');
    } else {
      s += F.txt(x0 + w * cell / 2, y0 + h * cell + 20, w + 'cm', 'dm');
      s += F.txt(x0 - 8, y0 + h * cell / 2 + 4, h + 'cm', 'dm', 'end');
      s += F.txt(x0 + w * cell + 6, y0 + h * cell / 2 + 4, '1cm²', 'lb', 'start');
    }
    return F.svg(W, H, s);
  };

  /* plain unit grid (cols x rows) with an optional shaded w x h rectangle */
  F.gridRect = function (cols, rows, w, h) {
    var cell = Math.min(26, 300 / Math.max(cols, rows)), x0 = 22, y0 = 22;
    var W = x0 + cols * cell + 26, H = y0 + rows * cell + (w ? 36 : 14), s = '';
    s += F.grid(x0, y0, cols * cell, rows * cell, cell);
    var i, j;
    if (w && h) {
      for (i = 0; i < w; i++) for (j = 0; j < h; j++) {
        s += F.rect(x0 + i * cell + 1, y0 + j * cell + 1, cell - 2, cell - 2, 's1', 2);
      }
    }
    s += F.rect(x0, y0, cols * cell, rows * cell, 'ln', 2);
    if (w && h) {
      s += F.line(x0, y0 + h * cell + 8, x0 + w * cell, y0 + h * cell + 8, 'dim');
      s += F.txt(x0 + w * cell / 2, y0 + h * cell + 24, w + 'cm', 'dm');
      s += F.line(x0 - 8, y0, x0 - 8, y0 + h * cell, 'dim');
      s += F.txt(x0 - 12, y0 + h * cell / 2 + 4, h + 'cm', 'dm', 'end');
      s += F.txt(x0 + w * cell + 7, y0 + h * cell / 2 + 4, w * h + 'cm²', 'nm', 'start');
    }
    return F.svg(W, H, s);
  };

  /* unit-grid backdrop with polygon on it */
  function gridBase(wu, hu, cell, x0, y0) {
    return F.grid(x0, y0, wu * cell, hu * cell, cell);
  }

  F.triangle = function (b, h) {
    var cell = Math.min(32, 230 / Math.max(b, h)), x0 = 30, y0 = 22;
    var W = x0 + b * cell + 46, H = y0 + h * cell + 44, s = '';
    s += gridBase(b, h, cell, x0, y0);
    var p = [[x0, y0 + h * cell], [x0 + b * cell, y0 + h * cell], [x0, y0]];
    s += F.poly(p, 's1');
    s += F.line(x0, y0, x0, y0 + h * cell, 'ln2');
    s += F.rmark(x0, y0 + h * cell, 1, -1, 10);
    s += F.txt(x0 + b * cell / 2 + 6, y0 + h * cell + 20, '밑변 ' + b + 'cm', 'dm');
    s += F.txt(x0 + 4, y0 + h * cell / 2, '높이 ' + h + 'cm', 'dm', 'start');
    return F.svg(W, H, s);
  };

  F.para = function (b, h) {
    var cell = Math.min(32, 220 / Math.max(b + 2, h)), x0 = 26, y0 = 22, sk = 1.4 * cell;
    var W = x0 + b * cell + sk + 46, H = y0 + h * cell + 44, s = '';
    s += gridBase(b + 2, h, cell, x0, y0);
    var p = [[x0 + sk, y0 + h * cell], [x0 + sk + b * cell, y0 + h * cell], [x0 + b * cell, y0], [x0, y0]];
    s += F.poly(p, 's1');
    /* the height sits inside the parallelogram, off both corners, so its
       right-angle mark reads as a right angle and not as a corner */
    var hx = x0 + sk + b * cell * 0.32;
    s += F.line(hx, y0, hx, y0 + h * cell, 'ln2');
    s += F.rmark(hx, y0 + h * cell, 1, -1);
    s += F.txt(hx + b * cell / 2, y0 + h * cell + 20, '밑변 ' + b + 'cm', 'dm');
    s += F.txt(hx + 4, y0 + h * cell / 2, '높이 ' + h + 'cm', 'dm', 'start');
    return F.svg(W, H, s);
  };

  F.trap = function (top, bot, h) {
    var cell = Math.min(30, 210 / Math.max(bot + 2, h)), x0 = 26, y0 = 22;
    var W = x0 + (bot + 2) * cell + 40, H = y0 + h * cell + 48, s = '';
    s += gridBase(bot + 2, h, cell, x0, y0);
    /* the top edge is centred over the bottom edge */
    var midB = x0 + 1.2 * cell + bot * cell / 2;
    var tx0 = midB - top * cell / 2, tx1 = midB + top * cell / 2;
    var p = [[x0 + 1.2 * cell, y0 + h * cell], [x0 + 1.2 * cell + bot * cell, y0 + h * cell], [tx1, y0], [tx0, y0]];
    s += F.poly(p, 's1');
    s += F.line(midB, y0, midB, y0 + h * cell, 'ln2');
    s += F.rmark(midB, y0 + h * cell, 1, -1);
    s += F.txt(x0 + 1.2 * cell + bot * cell / 2, y0 + h * cell + 20, '아랫변 ' + bot + 'cm', 'dm');
    s += F.txt(tx1 + 12, y0 + 6, '윗변 ' + top + 'cm', 'dm', 'start');
    s += F.txt(midB + 4, y0 + h * cell / 2, '높이 ' + h + 'cm', 'dm', 'start');
    return F.svg(W, H, s);
  };

  F.circle = function (r) {
    var R = 62, W = 200, H = 160, cx = 72, cy = 78, s = '';
    s += F.circ(cx, cy, R, 's1');
    s += F.line(cx, cy, cx + R, cy, 'ln');
    s += F.circ(cx, cy, 3, 'f1');
    s += F.txt(cx + R / 2, cy - 8, r + 'cm', 'dm');
    s += F.txt(W / 2, H - 6, '지름 ' + (r * 2) + 'cm', 'lb');
    return F.svg(W, H, s);
  };

  /* isometric helpers */
  F.iso = function (opts) {
    var a = opts.a || 22, b = opts.b || 11, ch = opts.ch || 22;
    return { a: a, b: b, ch: ch };
  };

  /* isometric box (가로 x 세로 x 높이) with dimension labels */
  F.isoBox = function (w, d, h) {
    var a = 27, b = 13, hh = 23, pad = 18;
    var pts = [], s = '';
    function P(gx, gy, gz) { return [(gx - gy) * a, (gx + gy) * b - gz * hh]; }
    function bbox(ps) {
      ps.forEach(function (p) { pts.push(p); });
    }
    var top = [P(0, 0, h), P(w, 0, h), P(w, d, h), P(0, d, h)];
    var left = [P(0, d, h), P(w, d, h), P(w, d, 0), P(0, d, 0)];
    var right = [P(w, 0, h), P(w, d, h), P(w, d, 0), P(w, 0, 0)];
    var hidden = [[P(0, 0, 0), P(w, 0, 0)], [P(0, 0, 0), P(0, d, 0)], [P(0, 0, 0), P(0, 0, h)]];
    bbox(top); bbox(left); bbox(right);
    hidden.forEach(function (seg) { bbox(seg); });
    var minX = Math.min.apply(null, pts.map(function (p) { return p[0]; }));
    var maxX = Math.max.apply(null, pts.map(function (p) { return p[0]; }));
    var minY = Math.min.apply(null, pts.map(function (p) { return p[1]; }));
    var maxY = Math.max.apply(null, pts.map(function (p) { return p[1]; }));
    var dx = pad - minX + 26, dy = pad - minY + 6;
    function T(ps) { return ps.map(function (p) { return [p[0] + dx, p[1] + dy]; }); }
    s += F.poly(T(left), 's2');
    s += F.poly(T(right), 's1');
    s += F.poly(T(top), 's3');
    hidden.forEach(function (seg) { s += F.line(seg[0][0] + dx, seg[0][1] + dy, seg[1][0] + dx, seg[1][1] + dy, 'ln2'); });
    var p1 = P(w / 2, d, 0), p3 = P(w, d / 2, 0), p2 = P(w, d, h / 2);
    s += F.txt(p1[0] + dx, p1[1] + dy + 15, w + 'cm', 'dm');
    s += F.txt(p3[0] + dx + 22, p3[1] + dy + 10, d + 'cm', 'dm', 'start');
    s += F.txt(p2[0] + dx + 9, p2[1] + dy + 4, h + 'cm', 'dm', 'start');
    var W = maxX - minX + 2 * pad + 30, H = maxY - minY + 2 * pad + 14;
    return F.svg(W, H, s);
  };

  /* stacked cubes: heights[row][col] */
  F.isoCubes = function (heights, opt) {
    opt = opt || {};
    var a = opt.a || 25, b = opt.b || 12.5, hh = opt.hh || 22, pad = 14;
    var rows = heights.length, cols = heights[0].length, i, j, k;
    function P(gx, gy, gz) { return [(gx - gy) * a, (gx + gy) * b - gz * hh]; }
    var list = [];
    for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
      for (k = 0; k < heights[j][i]; k++) list.push({ gx: i, gy: j, gz: k });
    }
    list.sort(function (p, q) { return (p.gx + p.gy) - (q.gx + q.gy) || p.gz - q.gz; });
    var polys = [], pts = [];
    list.forEach(function (c) {
      var top = [P(c.gx, c.gy, c.gz + 1), P(c.gx + 1, c.gy, c.gz + 1), P(c.gx + 1, c.gy + 1, c.gz + 1), P(c.gx, c.gy + 1, c.gz + 1)];
      var left = [P(c.gx, c.gy + 1, c.gz + 1), P(c.gx + 1, c.gy + 1, c.gz + 1), P(c.gx + 1, c.gy + 1, c.gz), P(c.gx, c.gy + 1, c.gz)];
      var right = [P(c.gx + 1, c.gy, c.gz + 1), P(c.gx + 1, c.gy + 1, c.gz + 1), P(c.gx + 1, c.gy + 1, c.gz), P(c.gx + 1, c.gy, c.gz)];
      polys.push({ p: left, c: 's2' }, { p: right, c: 's1' }, { p: top, c: 's3' });
      top.concat(left, right).forEach(function (q) { pts.push(q); });
    });
    var minX = Math.min.apply(null, pts.map(function (p) { return p[0]; }));
    var maxX = Math.max.apply(null, pts.map(function (p) { return p[0]; }));
    var minY = Math.min.apply(null, pts.map(function (p) { return p[1]; }));
    var maxY = Math.max.apply(null, pts.map(function (p) { return p[1]; }));
    var dx = pad - minX, dy = pad - minY;
    var s = polys.map(function (o) {
      return F.poly(o.p.map(function (q) { return [q[0] + dx, q[1] + dy]; }), o.c);
    }).join('');
    return F.svg(maxX - minX + 2 * pad, maxY - minY + 2 * pad, s);
  };

  /* ruler 0..maxCm with mm ticks and a highlighted length */
  F.ruler = function (len, maxCm) {
    maxCm = maxCm || 10;
    var unit = 26, W = maxCm * unit + 30, H = 74, x0 = 16, y0 = 22, s = '', i;
    s += F.rect(x0, y0, maxCm * unit, 34, 's3', 3);
    for (i = 0; i <= maxCm * 10; i++) {
      var major = i % 10 === 0, mid = i % 5 === 0;
      s += F.line(x0 + i * unit / 10, y0, x0 + i * unit / 10, y0 + (major ? 16 : mid ? 11 : 7), 'ln th');
      if (major) s += F.txt(x0 + i * unit / 10, y0 + 30, String(i / 10), 'lb');
    }
    s += F.line(x0, y0 - 8, x0 + len * unit, y0 - 8, 'dim');
    s += F.txt(x0 + len * unit / 2, y0 - 13, len + 'cm', 'dm');
    return F.svg(W, H, s);
  };

  /* half-protractor that SHOWS WHICH angle is being read: the 0° side and the
     measured side are highlighted the same way and the sector they sweep is
     shaded, so the supplementary angle on the far side can never be taken for
     the one being measured. The sector reads "?°" until it is answered;
     opt.done writes the measured number on it. */
  F.protractor = function (deg, opt) {
    opt = opt || {};
    var W = 300, H = 178, cx = 150, cy = 156, Rr = 126, s = '', i;
    var ra = deg * Math.PI / 180;
    var ax = cx + Rr * Math.cos(ra), ay = cy - Rr * Math.sin(ra);
    var ar = 44, ay0 = cy;                    // radius of the angle arc
    function P(r, t) { return [cx + r * Math.cos(t), cy - r * Math.sin(t)]; }

    /* 1. the swept sector, shaded under everything so the scale stays readable */
    s += F.path('M ' + r2(cx) + ' ' + r2(cy) + ' L ' + r2(cx + Rr) + ' ' + r2(cy) +
      ' A ' + Rr + ' ' + Rr + ' 0 0 0 ' + r2(ax) + ' ' + r2(ay) + ' Z', 'sec');

    /* 2. protractor body */
    s += F.path('M ' + r2(cx - Rr) + ' ' + r2(cy) + ' A ' + Rr + ' ' + Rr + ' 0 0 1 ' + r2(cx + Rr) + ' ' + r2(cy), 'ln');
    s += F.line(cx - Rr - 6, cy, cx + Rr + 6, cy, 'ln');

    /* 3. both sides of the measured angle, highlighted the same way
       (under the scale so a number crossed by an arm stays readable) */
    s += F.line(cx, cy, cx + Rr, cy, 'ray');
    s += F.line(cx, cy, r2(ax), r2(ay), 'ray');

    /* 4. scale: ticks every 5°, numbers every 30° */
    for (i = 0; i <= 180; i += 5) {
      var a = i * Math.PI / 180, major = i % 10 === 0;
      var ri1 = Rr - (major ? 14 : 8);
      var t1 = P(ri1, a), t2 = P(Rr, a);
      s += F.line(t1[0], t1[1], t2[0], t2[1], major ? 'ln th2' : 'ln th');
      if (i % 30 === 0) {
        var l = P(Rr - 31, a);
        s += F.txt(l[0], l[1] + (i === 0 || i === 180 ? -6 : 4), i, 'lb halo');
      }
    }

    /* 5. the arc of that angle, tagged with "?°" (or the answer once done) */
    s += F.path('M ' + r2(cx + ar) + ' ' + r2(ay0) + ' A ' + ar + ' ' + ar + ' 0 0 0 ' +
      r2(cx + ar * Math.cos(ra)) + ' ' + r2(cy - ar * Math.sin(ra)), 'arc');
    var lp = P(ar + 17, ra / 2);
    var lab = opt.done ? deg + '°' : '?°';
    var bw = opt.done ? 46 : 33, bh = 22;
    /* a very narrow angle cannot hold the tag between its sides: set it just
       outside the upper side, still hugging the arc */
    if (2 * (ar + 17) * Math.sin(ra / 2) < bh + 9) lp = P(ar + 24, ra + 10 * Math.PI / 180);
    var lx = Math.max(22 + bw / 2, Math.min(W - 22 - bw / 2, lp[0]));
    var ly = Math.min(lp[1], cy - bh / 2 - 4);
    s += F.el('rect', { x: r2(lx - bw / 2), y: r2(ly - bh / 2), width: bw, height: bh, rx: 7, 'class': 'tag' });
    s += F.txt(lx, ly + 5, lab, 'ang');

    s += F.circ(cx, cy, 3.4, 'f1');
    return F.svg(W, H, s);
  };

  /* small right-angle corner mark at (x,y), opening toward (sx, sy) */
  F.rmark = function (x, y, sx, sy, sz) {
    sz = sz || 9;
    return F.path('M ' + r2(x + sx * sz) + ' ' + r2(y) + ' L ' + r2(x + sx * sz) + ' ' + r2(y + sy * sz) +
      ' L ' + r2(x) + ' ' + r2(y + sy * sz), 'rgt');
  };

  /* protractor-style angle at a vertex */
  F.angle = function (deg) {
    var W = 280, H = 170, vx = 60, vy = 128, R = 92, s = '';
    var rad = deg * Math.PI / 180;
    var bx = vx + R + 12, by = vy;
    var ax = vx + (R + 12) * Math.cos(-rad), ay = vy - (R + 12) * Math.sin(rad);
    s += F.path('M ' + vx + ' ' + vy + ' A ' + (R * 0.5) + ' ' + (R * 0.5) + ' 0 0 0 ' + r2(vx + R * 0.5 * Math.cos(-rad)) + ' ' + r2(vy - R * 0.5 * Math.sin(rad)), 'arc');
    s += F.line(vx, vy, bx, by, 'ln');
    s += F.line(vx, vy, r2(ax), r2(ay), 'ln');
    s += F.circ(vx, vy, 3.4, 'f1');
    s += F.txt(vx + 34, vy - 14, deg + '°', 'nm', 'start');
    s += F.txt(bx - 4, by + 16, '0°', 'lb');
    return F.svg(W, H, s);
  };

  /* ---------- graphs ---------- */
  F.barChart = function (items, opt) {
    opt = opt || {};
    var W = 330, H = 190, x0 = 38, y0 = 20, base = H - 42, maxV = Math.max.apply(null, items.map(function (d) { return d.v; }));
    var step = opt.step || (maxV <= 12 ? 2 : maxV <= 30 ? 5 : 10);
    var top = Math.ceil(maxV / step) * step;
    var s = '';
    for (var v = 0; v <= top + 0.01; v += step) {
      var y = base - (v / top) * (base - y0);
      s += F.line(x0, y, W - 14, y, 'gl');
      s += F.txt(x0 - 6, y + 4, v, 'lb', 'end');
    }
    s += F.line(x0, y0 - 6, x0, base, 'ln');
    s += F.line(x0, base, W - 14, base, 'ln');
    var bw = Math.min(34, (W - x0 - 24) / items.length - 10);
    items.forEach(function (d, i) {
      var cx = x0 + 18 + i * ((W - x0 - 30) / items.length) + bw / 2;
      var hgt = (d.v / top) * (base - y0);
      s += F.rect(cx - bw / 2, base - hgt, bw, hgt, i % 2 ? 's2' : 's1', 3);
      s += F.txt(cx, base + 16, d.l, 'lb');
      if (!opt.noVal) s += F.txt(cx, base - hgt - 5, d.v, 'nm');
    });
    s += F.txt(12, 14, opt.unit || '', 'lb', 'start');
    return F.svg(W, H, s);
  };

  F.lineChart = function (items, opt) {
    opt = opt || {};
    var W = 330, H = 190, x0 = 34, y0 = 20, base = H - 40;
    var maxV = Math.max.apply(null, items.map(function (d) { return d.v; }));
    var step = opt.step || (maxV <= 20 ? 5 : maxV <= 100 ? 10 : 20);
    var top = Math.ceil(maxV / step) * step || 10;
    var s = '';
    for (var v = 0; v <= top + 0.01; v += step) {
      var y = base - (v / top) * (base - y0);
      s += F.line(x0, y, W - 12, y, 'gl');
      s += F.txt(x0 - 6, y + 4, v, 'lb', 'end');
    }
    s += F.line(x0, y0 - 8, x0, base, 'ln');
    s += F.line(x0, base, W - 12, base, 'ln');
    var pts = items.map(function (d, i) {
      return [x0 + 16 + i * ((W - x0 - 34) / Math.max(1, items.length - 1)), base - (d.v / top) * (base - y0)];
    });
    s += F.pline(pts, 'pline');
    pts.forEach(function (p, i) {
      s += F.circ(p[0], p[1], 3.6, 'f1');
      s += F.txt(p[0], base + 16, items[i].l, 'lb');
      if (!opt.noVal) s += F.txt(p[0], p[1] - 8, items[i].v, 'nm');
    });
    return F.svg(W, H, s);
  };

  F.pie = function (items) {
    var r = 72, W = 300, H = 180, cx = 94, cy = 88, s = '', acc = -Math.PI / 2;
    items.forEach(function (it, i) {
      var a1 = acc + (it.v / 100) * 2 * Math.PI;
      var x0 = cx + r * Math.cos(acc), y0 = cy + r * Math.sin(acc), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      var large = (a1 - acc) > Math.PI ? 1 : 0;
      s += F.path('M ' + cx + ' ' + cy + ' L ' + r2(x0) + ' ' + r2(y0) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + r2(x1) + ' ' + r2(y1) + ' Z',
        ['s1', 's2', 's3', 's4'][i % 4]);
      var mid = (acc + a1) / 2;
      s += F.txt(cx + r * 0.62 * Math.cos(mid), cy + r * 0.62 * Math.sin(mid) + 4, it.v + '%', 'nm');
      acc = a1;
    });
    items.forEach(function (it, i) {
      s += F.rect(196, 32 + i * 26, 12, 12, ['s1', 's2', 's3', 's4'][i % 4], 2);
      s += F.txt(214, 43 + i * 26, it.l, 'lb', 'start');
    });
    return F.svg(W, H, s);
  };

  /* coordinate plane: size n x n grid, list of {x,y,label}
     The axes run past the last tick and are named x축 / y축 in accent colour,
     so an axis name can never be read as part of the last tick ("7 x").
     opt.segs = solid graph lines, opt.guides = dashed projection lines. */
  F.plane = function (n, points, opt) {
    opt = opt || {};
    var cell = Math.min(30, 224 / n), x0 = 42, y0 = 46;
    var W = x0 + n * cell + 78, H = y0 + n * cell + 38, s = '';
    var X = function (v) { return x0 + v * cell; };
    var Y = function (v) { return y0 + (n - v) * cell; };
    s += F.grid(x0, y0, n * cell, n * cell, cell);
    /* both axes, each with an arrowhead just past the grid */
    s += F.line(X(0), Y(0), X(n) + 16, Y(0), 'ln');
    s += F.poly([[X(n) + 24, Y(0)], [X(n) + 14, Y(0) - 4.4], [X(n) + 14, Y(0) + 4.4]], 'axar');
    s += F.line(X(0), Y(0), X(0), Y(n) - 12, 'ln');
    s += F.poly([[X(0), Y(n) - 20], [X(0) - 4.4, Y(n) - 10], [X(0) + 4.4, Y(n) - 10]], 'axar');
    /* a single 0 at the origin, then 1..n on both axes */
    s += F.txt(X(0) - 9, Y(0) + 16, '0', 'lb', 'end');
    for (var i = 1; i <= n; i++) {
      s += F.txt(X(i), Y(0) + 16, i, 'lb', 'middle');
      s += F.txt(X(0) - 9, Y(i) + 4, i, 'lb', 'end');
    }
    /* axis names, set apart from the last tick and past the arrowhead */
    s += F.txt(X(n) + 32, Y(0) + 5, 'x축', 'axl', 'start');
    s += F.txt(X(0), Y(n) - 29, 'y축', 'axl', 'middle');
    (opt.segs || []).forEach(function (seg) {
      s += F.line(X(seg[0][0]), Y(seg[0][1]), X(seg[1][0]), Y(seg[1][1]), 'pline');
    });
    (opt.guides || []).forEach(function (seg) {
      s += F.line(X(seg[0][0]), Y(seg[0][1]), X(seg[1][0]), Y(seg[1][1]), 'gd');
    });
    (opt.notes || []).forEach(function (n) {
      s += F.txt(X(n.x) + (n.dx || 0), Y(n.y) + (n.dy || 0), n.text, 'nm halo', n.anchor || 'middle');
    });
    (points || []).forEach(function (p) {
      s += F.circ(X(p.x), Y(p.y), 4.4, 'f1');
      if (p.label) s += F.txt(X(p.x) + 9, Y(p.y) - 8, p.label, 'nm halo', 'start');
    });
    return F.svg(W, H, s);
  };

  /* function machine */
  F.machine = function (fx) {
    var W = 330, H = 110, s = '';
    s += F.rect(8, 26, 66, 36, 's2', 8);
    s += F.txt(41, 49, 'x', 'nm');
    s += F.path('M 78 44 L 106 44', 'ln');
    s += F.path('M 100 39 L 108 44 L 100 49', 'ln');
    s += F.rect(114, 12, 112, 64, 's1', 12);
    s += F.txt(170, 52, fx, 'nm');
    s += F.path('M 230 44 L 258 44', 'ln');
    s += F.path('M 252 39 L 260 44 L 252 49', 'ln');
    s += F.rect(266, 26, 56, 36, 's3', 8);
    s += F.txt(294, 49, 'y', 'nm');
    s += F.txt(41, 88, '넣는 수 (x)', 'lb');
    s += F.txt(294, 88, '나오는 수 (y)', 'lb');
    return F.svg(W, H, s);
  };

  /* growing pattern: n figures of dots arranged as triangle/square */
  F.patternDots = function (seq, kind) {
    var W = 330, H = 110, s = '', x = 12;
    seq.forEach(function (n, k) {
      var cell = 9, i, j;
      var cols = kind === 'square' ? n : n;
      for (i = 0; i < n; i++) {
        var cnt = kind === 'square' ? n : i + 1;
        for (j = 0; j < cnt; j++) {
          s += F.circ(x + j * (cell + 2) + 4, H - 26 - i * (cell + 2), 3.4, 'f2');
        }
      }
      x += n * (cell + 2) + 26;
      s += F.txt(x - 22, H - 6, k < seq.length - 1 ? '?' : '?', 'lb');
    });
    return F.svg(W, H, s);
  };

  /* fraction area model: rectangle split cols x rows, sx x sy shaded (from bottom-left) */
  F.areaModel = function (cols, rows, sc, sr) {
    var cell = Math.min(30, 210 / Math.max(cols, rows)), x0 = 26, y0 = 16;
    var W = x0 + cols * cell + 40, H = y0 + rows * cell + 40, s = '', i, j;
    for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
      var shade = i < sc && j < sr;
      s += F.rect(x0 + i * cell, y0 + j * cell, cell, cell, shade ? 's1' : 's1e', 0);
    }
    s += F.rect(x0, y0, cols * cell, rows * cell, 'ln');
    s += F.txt(x0 + cols * cell / 2, y0 + rows * cell + 22, cols + '칸', 'dm');
    s += F.txt(x0 - 8, y0 + rows * cell / 2, rows + '칸', 'dm', 'end');
    return F.svg(W, H, s);
  };

  /* HTML table for 대응표 / place value */
  F.table = function (head, rows, opt) {
    opt = opt || {};
    var h = '<table class="ttable' + (opt.cls ? ' ' + opt.cls : '') + '"><tbody>';
    h += '<tr>' + head.map(function (c, i) { return '<th' + (i === 0 ? ' class="rowh"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr>';
    rows.forEach(function (r) {
      h += '<tr>' + r.map(function (c, i) { return (i === 0 && opt.rowhead) ? '<th class="rowh">' + esc(c) + '</th>' : '<td>' + c + '</td>'; }).join('') + '</tr>';
    });
    return h + '</tbody></table>';
  };

  global.MQ_FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
