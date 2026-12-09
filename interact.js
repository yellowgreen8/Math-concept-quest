/* interact.js — 터치로 직접 채우는 문제
   (100칸 색칠 · 분수 띠/피자 색칠 · 10칸 틀 · 격자 직사각형 · 좌표 점 찍기)
   채점 로직(check/correct/wrong)은 DOM 없이도 돌아가도록 순수 함수로 둔다. */
(function (g) {
  'use strict';

  var I = {};
  var locked = false;
  var lockFn = null;

  function mk(tag, cls) { var n = document.createElement(tag); if (cls) n.className = cls; return n; }
  function sv(tag, attrs) {
    var n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function r2(v) { return Math.round(v * 100) / 100; }

  I.reset = function () { locked = false; lockFn = null; };
  I.lock = function () { locked = true; if (lockFn) { try { lockFn(); } catch (e) { } } };

  /* ---------------- 정답 / 오답 값 (테스트 · 자동 채점용) ---------------- */

  I.rectCells = function (w, h, cols) {
    var out = [];
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) out.push(r * cols + c);
    return out;
  };

  I.correct = function (pr) {
    var it = pr.inter;
    if (!it) return null;
    if (it.type === 'frac') {
      return {
        type: 'frac',
        shades: it.bars.map(function (b) { return b.target; }),
        sign: it.compare ? pr.answer : null
      };
    }
    if (it.type === 'hundred') return { type: 'hundred', n: it.target };
    if (it.type === 'frame') return { type: 'frame', n: it.total };
    if (it.type === 'rect') return { type: 'rect', cells: I.rectCells(it.demo.w, it.demo.h, it.cols) };
    if (it.type === 'plane') return { type: 'point', x: it.target.x, y: it.target.y };
    return null;
  };

  I.wrong = function (pr) {
    var it = pr.inter, c = I.correct(pr), b;
    if (!it) return c;
    if (it.type === 'frac') {
      if (it.compare) { c.sign = c.sign === '>' ? '<' : '>'; return c; }
      b = it.bars[0];
      c.shades = [b.target < b.parts ? b.target + 1 : b.target - 1];
      return c;
    }
    if (it.type === 'hundred') { c.n = c.n < it.cols * it.rows ? c.n + 1 : c.n - 1; return c; }
    if (it.type === 'frame') { c.n = it.filled; return c; }
    if (it.type === 'rect') {
      var w = it.target - 1;
      if (w > it.cols) w = 1;
      c.cells = I.rectCells(w, 1, it.cols);
      return c;
    }
    if (it.type === 'plane') { c.x = c.x < (it.n || 7) ? c.x + 1 : c.x - 1; return c; }
    return c;
  };

  I.rectInfo = function (cells, cols) {
    var set = {}, uniq = 0, minX = 1e9, maxX = -1, minY = 1e9, maxY = -1, i, idx, x, y;
    for (i = 0; i < (cells || []).length; i++) {
      idx = cells[i];
      if (typeof idx !== 'number' || idx < 0 || set[idx]) continue;
      set[idx] = 1; uniq++;
      x = idx % cols; y = Math.floor(idx / cols);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    if (!uniq) return null;
    var w = maxX - minX + 1, h = maxY - minY + 1;
    if (uniq !== w * h) return null;
    return { w: w, h: h, area: uniq, x: minX, y: minY };
  };

  I.valueType = function (it) { return it.type === 'plane' ? 'point' : it.type; };

  I.check = function (pr, v) {
    var it = pr.inter;
    if (!it) return { ok: false };
    if (!v || (v.type && v.type !== I.valueType(it))) return { ok: false, msg: '그림을 먼저 만들어 보세요.' };

    if (it.type === 'frac') {
      var names = ['왼쪽', '오른쪽'];
      for (var i = 0; i < it.bars.length; i++) {
        var n = v.shades && v.shades[i] != null ? v.shades[i] : 0;
        if (n !== it.bars[i].target) {
          return {
            ok: false,
            msg: (it.bars.length > 1 ? names[i] + ' 띠는 ' : '') + it.bars[i].target + '조각을 색칠해야 하는데 ' + n + '조각을 색칠했어요.'
          };
        }
      }
      if (it.compare && String(v.sign) !== String(pr.answer)) {
        return { ok: false, msg: '색칠은 잘했어요! 어느 쪽이 더 큰지 기호를 다시 골라 보세요.' };
      }
      return { ok: true };
    }

    if (it.type === 'hundred') {
      if (v.n !== it.target) return { ok: false, msg: it.target + '칸을 색칠해야 하는데 ' + (v.n || 0) + '칸을 색칠했어요.' };
      return { ok: true };
    }

    if (it.type === 'frame') {
      if (v.n !== it.total) return { ok: false, msg: '10칸을 하나도 빠짐없이 채워 보세요. 지금 ' + (v.n || 0) + '칸이에요.' };
      return { ok: true };
    }

    if (it.type === 'rect') {
      var info = I.rectInfo(v.cells || [], it.cols);
      if (!info) return { ok: false, msg: '색칠한 모양이 직사각형이 아니에요. 네모 모양으로 채워 보세요.' };
      if (info.area !== it.target) return { ok: false, msg: '넓이가 ' + info.area + 'cm²예요. ' + it.target + 'cm²가 되게 해 보세요.' };
      return { ok: true };
    }

    if (it.type === 'plane') {
      if (v.x !== it.target.x || v.y !== it.target.y) {
        return { ok: false, msg: '찍은 점은 (' + v.x + ', ' + v.y + ')예요. 가로 ' + it.target.x + ', 세로 ' + it.target.y + ' 자리를 찾아보세요.' };
      }
      return { ok: true };
    }
    return { ok: false };
  };

  I.label = function (pr, v) {
    var it = pr.inter;
    if (!it || !v) return '';
    if (it.type === 'hundred') return (v.n || 0) + '칸 색칠';
    if (it.type === 'frame') return (v.n || 0) + '칸 채움';
    if (it.type === 'rect') return (v.cells ? v.cells.length : 0) + 'cm²';
    if (it.type === 'plane') return '(' + v.x + ', ' + v.y + ')';
    if (it.type === 'frac') {
      if (it.compare) return (v.shades || []).join('/') + ' → ' + v.sign;
      return (v.shades && v.shades[0] != null ? v.shades[0] : 0) + '/' + it.bars[0].parts;
    }
    return '';
  };

  /* ---------------- 손가락/마우스로 칠하기 ---------------- */

  function bindPaint(host, sel, isOn, setOn, onChange) {
    var painting = false, modeOn = true;
    function itemAt(x, y) {
      var e = document.elementFromPoint(x, y);
      return e && e.closest ? e.closest(sel) : null;
    }
    function apply(it, on) {
      if (!it || it.getAttribute('data-lock') === '1') return;
      if (isOn(it) === on) return;
      setOn(it, on);
      if (onChange) onChange();
    }
    host.addEventListener('pointerdown', function (ev) {
      if (locked) return;
      var it = ev.target.closest ? ev.target.closest(sel) : null;
      if (!it || !host.contains(it)) return;
      ev.preventDefault();
      painting = true;
      modeOn = !isOn(it);
      apply(it, modeOn);
      try { host.setPointerCapture(ev.pointerId); } catch (e) { }
    });
    host.addEventListener('pointermove', function (ev) {
      if (!painting || locked) return;
      var it = itemAt(ev.clientX, ev.clientY);
      if (it && host.contains(it)) apply(it, modeOn);
    });
    function end() { painting = false; }
    host.addEventListener('pointerup', end);
    host.addEventListener('pointercancel', end);
    host.addEventListener('pointerleave', end);
    window.addEventListener('pointerup', end);
  }

  function hintEl(text) {
    var p = mk('p', 'inter-hint');
    p.textContent = text;
    return p;
  }

  function submitButton(onClick) {
    var b = mk('button', 'btn primary wide inter-submit');
    b.type = 'button';
    b.textContent = '제출';
    b.disabled = true;
    b.addEventListener('click', onClick);
    return b;
  }

  function toolButton(label, onClick) {
    var b = mk('button', 'tool-btn');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
  }

  /* ---------------- 100칸 모눈 ---------------- */

  function buildHundred(root, pr, it, submit) {
    var cols = it.cols || 10, rows = it.rows || 10;
    var grid = mk('div', 'p100');
    grid.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    var cells = [], i;
    for (i = 0; i < cols * rows; i++) {
      var c = mk('button', 'pc');
      c.type = 'button';
      c.setAttribute('data-i', String(i));
      c.setAttribute('aria-label', (i + 1) + '번째 칸');
      grid.appendChild(c);
      cells.push(c);
    }
    var count = mk('b', 'inter-count');
    var bar = mk('div', 'inter-bar');
    bar.appendChild(count);
    bar.appendChild(toolButton('10칸 채우기', function () { fillNext(10); }));
    bar.appendChild(toolButton('지우기', function () {
      cells.forEach(function (c) { c.classList.remove('on'); });
      refresh();
    }));

    function countOn() {
      var n = 0;
      cells.forEach(function (c) { if (c.classList.contains('on')) n++; });
      return n;
    }
    function refresh() {
      var n = countOn();
      count.textContent = n + '칸';
      btn.disabled = n === 0;
    }
    function fillNext(k) {
      var added = 0;
      for (var j = 0; j < cells.length && added < k; j++) {
        if (!cells[j].classList.contains('on')) { cells[j].classList.add('on'); added++; }
      }
      refresh();
    }

    bindPaint(grid, '.pc',
      function (c) { return c.classList.contains('on'); },
      function (c, on) { c.classList.toggle('on', on); },
      refresh);

    var btn = submitButton(function () { submit({ type: 'hundred', n: countOn() }); });
    lockFn = function () {
      grid.classList.add('locked');
      bar.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
      btn.disabled = true;
    };
    root.appendChild(hintEl('칸을 누르거나, 손가락으로 쓸어서 색칠해요.'));
    root.appendChild(grid);
    root.appendChild(bar);
    root.appendChild(btn);
    refresh();
  }

  /* ---------------- 분수 띠 / 피자 ---------------- */

  function pizzaSvg(parts, cls) {
    var R = 92, C = 100;
    var svg = sv('svg', { viewBox: '0 0 200 200', 'class': 'fig pizza-inter', 'aria-hidden': 'true' });
    for (var i = 0; i < parts; i++) {
      var a0 = -Math.PI / 2 + i * 2 * Math.PI / parts;
      var a1 = -Math.PI / 2 + (i + 1) * 2 * Math.PI / parts;
      var x0 = C + R * Math.cos(a0), y0 = C + R * Math.sin(a0);
      var x1 = C + R * Math.cos(a1), y1 = C + R * Math.sin(a1);
      var large = (a1 - a0) > Math.PI ? 1 : 0;
      var d = 'M ' + C + ' ' + C + ' L ' + r2(x0) + ' ' + r2(y0) + ' A ' + R + ' ' + R + ' 0 ' + large + ' 1 ' + r2(x1) + ' ' + r2(y1) + ' Z';
      svg.appendChild(sv('path', { d: d, 'class': 'fsl ' + cls, 'data-i': String(i) }));
    }
    return svg;
  }

  function buildFrac(root, pr, it, submit) {
    var bars = it.bars, shape = it.shape || 'bar';
    var wrap = mk('div', (shape === 'pizza' ? 'pizzas' : 'bars') + (bars.length === 1 ? ' single' : ''));
    var bodies = [], labels = [], signBtns = [], btn = null;

    bars.forEach(function (b, bi) {
      var block = mk('div', 'barblock');
      var lbl = mk('div', 'barlbl');
      lbl.textContent = b.target + '/' + b.parts;
      block.appendChild(lbl);
      var body;
      if (shape === 'pizza') {
        body = pizzaSvg(b.parts, b.color === 2 ? 'c2' : 'c1');
      } else {
        body = mk('div', 'fbarrow ' + (b.color === 2 ? 'c2' : 'c1'));
        for (var k = 0; k < b.parts; k++) {
          var seg = mk('button', 'fs');
          seg.type = 'button';
          seg.setAttribute('data-i', String(k));
          seg.setAttribute('aria-label', (k + 1) + '번째 조각');
          body.appendChild(seg);
        }
      }
      block.appendChild(body);
      wrap.appendChild(block);
      bodies.push(body);
      labels.push(lbl);
    });

    var hint = hintEl(it.compare
      ? '두 띠를 각각 알맞게 색칠하면 기호를 고를 수 있어요.'
      : '조각을 눌러 색칠해요. 한 번 더 누르면 지워져요.');

    function countsNow() {
      return bodies.map(function (b) {
        return b.querySelectorAll(shape === 'pizza' ? '.fsl.on' : '.fs.on').length;
      });
    }

    function refresh() {
      var c = countsNow();
      var allOk = bars.every(function (b, i) { return c[i] === b.target; });
      labels.forEach(function (l, i) {
        l.classList.toggle('done', c[i] === bars[i].target);
        l.textContent = bars[i].target + '/' + bars[i].parts;
      });
      if (it.compare) {
        signBtns.forEach(function (s) { s.disabled = !allOk || locked; });
        hint.textContent = allOk
          ? '색칠 완료! 어느 쪽이 더 큰지 기호를 골라 보세요.'
          : '왼쪽은 ' + bars[0].target + '조각, 오른쪽은 ' + bars[1].target + '조각을 색칠해 보세요.';
      } else if (btn) {
        btn.disabled = c[0] === 0;
      }
    }

    bodies.forEach(function (b) {
      bindPaint(b, shape === 'pizza' ? '.fsl' : '.fs',
        function (el) { return el.classList.contains('on'); },
        function (el, on) { el.classList.toggle('on', on); },
        refresh);
    });

    lockFn = function () {
      wrap.classList.add('locked');
      signBtns.forEach(function (s) { s.disabled = true; });
      if (btn) btn.disabled = true;
    };

    root.appendChild(hint);
    root.appendChild(wrap);

    if (it.compare) {
      var signs = mk('div', 'signs');
      ['>', '<', '='].forEach(function (sg) {
        var b = mk('button', 'sign');
        b.type = 'button';
        b.textContent = sg;
        b.disabled = true;
        b.addEventListener('click', function () {
          if (b.disabled) return;
          submit({ type: 'frac', shades: countsNow(), sign: sg });
        });
        signs.appendChild(b);
        signBtns.push(b);
      });
      root.appendChild(signs);
    } else {
      btn = submitButton(function () { submit({ type: 'frac', shades: countsNow(), sign: null }); });
      root.appendChild(btn);
    }
    refresh();
  }

  /* ---------------- 10칸 틀 ---------------- */

  function buildFrame(root, pr, it, submit) {
    var cols = 5, total = it.total || 10, filled = it.filled || 0;
    var grid = mk('div', 'frame');
    var cells = [], i;
    for (i = 0; i < total; i++) {
      var c = mk('button', 'fc');
      c.type = 'button';
      c.setAttribute('data-i', String(i));
      c.setAttribute('aria-label', (i + 1) + '번째 칸');
      if (i < filled) {
        c.classList.add('on', 'pre');
        c.setAttribute('data-lock', '1');
      }
      grid.appendChild(c);
      cells.push(c);
    }
    var count = mk('b', 'inter-count');
    var bar = mk('div', 'inter-bar');
    bar.appendChild(count);
    bar.appendChild(toolButton('지우기', function () {
      cells.forEach(function (c) {
        if (c.getAttribute('data-lock') !== '1') c.classList.remove('on');
      });
      refresh();
    }));

    function countOn() {
      var n = 0;
      cells.forEach(function (c) { if (c.classList.contains('on')) n++; });
      return n;
    }
    function refresh() {
      var n = countOn();
      count.textContent = '채운 칸 ' + n + '/' + total;
      btn.disabled = n === 0;
    }

    bindPaint(grid, '.fc',
      function (c) { return c.classList.contains('on'); },
      function (c, on) { c.classList.toggle('on', on); },
      refresh);

    var btn = submitButton(function () { submit({ type: 'frame', n: countOn() }); });
    lockFn = function () {
      grid.classList.add('locked');
      bar.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
      btn.disabled = true;
    };
    root.appendChild(hintEl('빈 칸을 눌러 ' + total + '칸을 모두 채워 보세요.'));
    root.appendChild(grid);
    root.appendChild(bar);
    root.appendChild(btn);
    refresh();
  }

  /* ---------------- 격자에 직사각형 그리기 ---------------- */

  function buildRect(root, pr, it, submit) {
    var cols = it.cols || 10, rows = it.rows || 8;
    var grid = mk('div', 'p100 rectgrid');
    grid.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    var cells = [], i;
    for (i = 0; i < cols * rows; i++) {
      var c = mk('button', 'pc gcell');
      c.type = 'button';
      c.setAttribute('data-i', String(i));
      c.setAttribute('aria-label', (i + 1) + '번째 칸');
      grid.appendChild(c);
      cells.push(c);
    }
    var count = mk('b', 'inter-count');
    var bar = mk('div', 'inter-bar');
    bar.appendChild(count);
    bar.appendChild(toolButton('지우기', function () {
      cells.forEach(function (c) { c.classList.remove('on'); });
      refresh();
    }));

    function indices() {
      var out = [];
      cells.forEach(function (c, idx) { if (c.classList.contains('on')) out.push(idx); });
      return out;
    }

    /* 격자에서는 손가락으로 문지르는 대신, 두 모서리를 잡아 직사각형을 만든다 */
    var anchor = null;
    function cellFrom(x, y) {
      var e = document.elementFromPoint(x, y);
      var c = e && e.closest ? e.closest('.pc') : null;
      return c && grid.contains(c) ? Number(c.getAttribute('data-i')) : null;
    }
    function paintBox(a, b) {
      if (a === null || b === null) return;
      var ax = a % cols, ay = Math.floor(a / cols);
      var bx = b % cols, by = Math.floor(b / cols);
      var x0 = Math.min(ax, bx), x1 = Math.max(ax, bx);
      var y0 = Math.min(ay, by), y1 = Math.max(ay, by);
      cells.forEach(function (c, idx) {
        var x = idx % cols, y = Math.floor(idx / cols);
        c.classList.toggle('on', x >= x0 && x <= x1 && y >= y0 && y <= y1);
      });
      refresh();
    }
    grid.addEventListener('pointerdown', function (ev) {
      if (locked) return;
      var idx = cellFrom(ev.clientX, ev.clientY);
      if (idx === null) return;
      ev.preventDefault();
      anchor = idx;
      paintBox(anchor, anchor);
      try { grid.setPointerCapture(ev.pointerId); } catch (e) { }
    });
    grid.addEventListener('pointermove', function (ev) {
      if (anchor === null || locked) return;
      var idx = cellFrom(ev.clientX, ev.clientY);
      if (idx !== null) paintBox(anchor, idx);
    });
    function endDrag() { anchor = null; }
    grid.addEventListener('pointerup', endDrag);
    grid.addEventListener('pointercancel', endDrag);
    window.addEventListener('pointerup', endDrag);
    function refresh() {
      var ids = indices(), info = I.rectInfo(ids, cols);
      count.textContent = '넓이 ' + ids.length + '칸' + (ids.length && !info ? ' (직사각형 아님)' : '');
      btn.disabled = ids.length === 0;
    }

    var btn = submitButton(function () { submit({ type: 'rect', cells: indices() }); });
    lockFn = function () {
      grid.classList.add('locked');
      bar.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
      btn.disabled = true;
    };
    root.appendChild(hintEl('한 칸이 1cm²예요. 두 모서리를 잡고 끌어 직사각형을 그려 보세요.'));
    root.appendChild(grid);
    root.appendChild(bar);
    root.appendChild(btn);
    refresh();
  }

  /* ---------------- 좌표평면에 점 찍기 ---------------- */

  function buildPlane(root, pr, it, submit) {
    var n = it.n || 7, cell = 34, padL = 38, padB = 32, padT = 48, padR = 80;
    var W = padL + n * cell + padR, H = padT + n * cell + padB;
    function X(v) { return padL + v * cell; }
    function Y(v) { return padT + (n - v) * cell; }
    function num(v) { return r2(v); }

    var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'fig plane-inter', 'aria-hidden': 'true' });
    var i;
    for (i = 0; i <= n; i++) {
      svg.appendChild(sv('line', { x1: X(0), y1: Y(i), x2: X(n), y2: Y(i), 'class': 'gl' }));
      svg.appendChild(sv('line', { x1: X(i), y1: Y(0), x2: X(i), y2: Y(n), 'class': 'gl' }));
    }
    /* axes run a little past the grid and carry an arrowhead, so the axis
       names sit clear of the last tick instead of hugging it ("7 x") */
    svg.appendChild(sv('line', { x1: X(0), y1: Y(0), x2: X(n) + 16, y2: Y(0), 'class': 'ln' }));
    svg.appendChild(sv('polygon', { points: num(X(n) + 24) + ',' + num(Y(0)) + ' ' +
        num(X(n) + 14) + ',' + num(Y(0) - 4.4) + ' ' + num(X(n) + 14) + ',' + num(Y(0) + 4.4), 'class': 'axar' }));
    svg.appendChild(sv('line', { x1: X(0), y1: Y(0), x2: X(0), y2: Y(n) - 12, 'class': 'ln' }));
    svg.appendChild(sv('polygon', { points: num(X(0)) + ',' + num(Y(n) - 20) + ' ' +
        num(X(0) - 4.4) + ',' + num(Y(n) - 10) + ' ' + num(X(0) + 4.4) + ',' + num(Y(n) - 10), 'class': 'axar' }));
    var t0 = sv('text', { x: X(0) - 9, y: Y(0) + 16, 'text-anchor': 'end', 'class': 'lb' });
    t0.textContent = '0';
    svg.appendChild(t0);
    for (i = 1; i <= n; i++) {
      var tx = sv('text', { x: X(i), y: Y(0) + 16, 'text-anchor': 'middle', 'class': 'lb' });
      tx.textContent = String(i);
      svg.appendChild(tx);
      var ty = sv('text', { x: X(0) - 9, y: Y(i) + 4, 'text-anchor': 'end', 'class': 'lb' });
      ty.textContent = String(i);
      svg.appendChild(ty);
    }
    var gx = sv('text', { x: X(n) + 32, y: Y(0) + 5, 'text-anchor': 'start', 'class': 'axl' });
    gx.textContent = 'x축'; svg.appendChild(gx);
    var gy = sv('text', { x: X(0), y: Y(n) - 29, 'text-anchor': 'middle', 'class': 'axl' });
    gy.textContent = 'y축'; svg.appendChild(gy);

    var marker = sv('g', { 'class': 'pmark-g' });
    svg.appendChild(marker);

    var hits = [];
    for (var yy = 0; yy <= n; yy++) {
      for (var xx = 0; xx <= n; xx++) {
        var h = sv('circle', { cx: X(xx), cy: Y(yy), r: 13, 'class': 'phit', 'data-x': String(xx), 'data-y': String(yy) });
        svg.appendChild(h);
        hits.push(h);
      }
    }

    var hint = hintEl('가로가 x, 세로가 y예요. 모눈이 만나는 점을 눌러 찍어 보세요.');
    var count = mk('b', 'inter-count');
    count.textContent = '찍은 곳: 없음';
    var bar = mk('div', 'inter-bar');
    bar.appendChild(count);
    bar.appendChild(toolButton('지우기', function () { sel = null; draw(); }));

    var sel = null;
    function draw() {
      while (marker.firstChild) marker.removeChild(marker.firstChild);
      if (!sel) { count.textContent = '찍은 곳: 없음'; btn.disabled = true; return; }
      var x = X(sel.x), y = Y(sel.y);
      marker.appendChild(sv('line', { x1: x, y1: y, x2: x, y2: Y(0), 'class': 'pgd' }));
      marker.appendChild(sv('line', { x1: x, y1: y, x2: X(0), y2: y, 'class': 'pgd' }));
      marker.appendChild(sv('circle', { cx: x, cy: y, r: 5.5, 'class': 'pdot' }));
      var t = sv('text', { x: x + 10, y: y - 9, 'text-anchor': 'start', 'class': 'nm' });
      t.textContent = '(' + sel.x + ', ' + sel.y + ')';
      marker.appendChild(t);
      count.textContent = '찍은 곳: (' + sel.x + ', ' + sel.y + ')';
      btn.disabled = false;
    }

    svg.addEventListener('pointerdown', function (ev) {
      if (locked) return;
      var t = ev.target.closest ? ev.target.closest('.phit') : null;
      if (!t) return;
      ev.preventDefault();
      sel = { x: Number(t.getAttribute('data-x')), y: Number(t.getAttribute('data-y')) };
      draw();
    });

    var btn = submitButton(function () {
      if (!sel) return;
      submit({ type: 'point', x: sel.x, y: sel.y });
    });
    lockFn = function () {
      svg.classList.add('locked');
      bar.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
      btn.disabled = true;
    };
    root.appendChild(hint);
    root.appendChild(svg);
    root.appendChild(bar);
    root.appendChild(btn);
    draw();
  }

  /* ---------------- entry ---------------- */

  I.build = function (pr, host, opts) {
    I.reset();
    host.innerHTML = '';
    var it = pr.inter;
    var root = mk('div', 'inter inter-' + (it ? it.type : 'none'));
    host.appendChild(root);
    if (!it) return root;
    function submit(v) {
      if (locked) return;
      v.label = I.label(pr, v);
      I.lock();
      opts.submit(v);
    }
    if (it.type === 'hundred') buildHundred(root, pr, it, submit);
    else if (it.type === 'frac') buildFrac(root, pr, it, submit);
    else if (it.type === 'frame') buildFrame(root, pr, it, submit);
    else if (it.type === 'rect') buildRect(root, pr, it, submit);
    else if (it.type === 'plane') buildPlane(root, pr, it, submit);
    return root;
  };

  I.has = function (pr) { return !!(pr && pr.inter); };

  g.MQ_INTER = I;
})(typeof window !== 'undefined' ? window : globalThis);
