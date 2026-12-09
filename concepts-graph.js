/* concepts-graph.js — 그래프·규칙·함수 기초 (tier 2~7, 10 concepts) */
(function (g) {
  'use strict';
  var F = g.MQ_FIG, R = g.MQ_R;
  var C = [], ri = R.ri, pick = R.pick;

  /* number cards row, last one a blank */
  function cards(list) {
    var cell = 46, gap = 8, W = list.length * (cell + gap) + 8, H = 76, s = '';
    list.forEach(function (v, i) {
      var x = 4 + i * (cell + gap);
      var blank = v === null;
      s += F.rect(x, 18, cell, 44, blank ? 's1e' : 's2', 8);
      s += F.txt(x + cell / 2, 47, blank ? '?' : String(v), blank ? 'nm' : 'nm');
      if (i > 0) s += F.txt(x - gap / 2, 47, ',', 'lb');
    });
    return F.svg(W, H, s);
  }

  C.push({
    id: 'g-pattern', pillar: 'graph', tier: 2, name: '규칙 찾기',
    make: function (rng, diff) {
      var kind = ri(rng, 0, diff >= 1 ? 2 : 1);
      if (kind === 0) {
        var s0 = ri(rng, 1, 9), d = ri(rng, 2, 9), seq = [], i;
        for (i = 0; i < 4; i++) seq.push(s0 + d * i);
        seq.push(null);
        return {
          q: '수의 규칙을 찾아 빈칸에 알맞은 수를 써 보세요.',
          fig: cards(seq),
          mode: 'input', answer: String(s0 + d * 4), unit: '',
          why: { lines: ['앞의 수에서 ' + d + '씩 커지고 있어요.', '가장 큰 수 ' + (s0 + d * 3) + '에 ' + d + '을 더하면 ' + (s0 + d * 4) + '이에요.'], tip: '규칙은 "얼마씩 커지는가(또는 작아지는가)"를 먼저 찾아요.' }
        };
      }
      if (kind === 1) {
        var st = ri(rng, 60, 90), dd = ri(rng, 2, 7), sq = [st, st - dd, st - 2 * dd, st - 3 * dd, null];
        return {
          q: '규칙에 맞게 이어지는 수를 찾아보세요.',
          fig: cards(sq),
          mode: 'input', answer: String(st - 4 * dd), unit: '',
          why: { lines: ['앞의 수보다 ' + dd + '씩 작아지고 있어요.', (st - 3 * dd) + ' - ' + dd + ' = ' + (st - 4 * dd)], tip: '작아지는 규칙도 똑같이 "얼마씩"을 찾으면 돼요.' }
        };
      }
      var a0 = ri(rng, 1, 4), m = ri(rng, 2, 3), mul = [a0, a0 * m, a0 * m * m, a0 * m * m * m, null];
      return {
        q: '규칙에 맞게 이어지는 수를 찾아보세요. (곱해지는 규칙이에요)',
        fig: cards(mul),
        mode: 'input', answer: String(a0 * Math.pow(m, 4)), unit: '',
        why: { lines: ['앞의 수에 ' + m + '을 곱하면 다음 수가 돼요.', mul[3] + ' × ' + m + ' = ' + a0 * Math.pow(m, 4)], tip: '곱셈 규칙은 수가 빠르게 커져요.' }
      };
    }
  });

  C.push({
    id: 'g-table', pillar: 'graph', tier: 3, name: '규칙과 대응(대응표)',
    make: function (rng, diff) {
      var a = ri(rng, 2, 4), b = ri(rng, 0, 3), missing = 5;
      var xs = [1, 2, 3, 4], ys = xs.map(function (x) { return a * x + b; });
      /* the units ride along in the x / y headers, so no column is a bare number */
      var head = ['x (봉지)'].concat(xs.map(String)).concat([String(missing)]);
      var row = ['y (개)'].concat(ys.map(String)).concat(['<span class="blank">?</span>']);
      var story = '구슬을 한 봉지에 ' + a + '개씩 담았어요.' +
        (b ? ' 봉지 밖에 낱개로 둔 구슬이 ' + b + '개 더 있어요.' : '');
      return {
        q: story + ' x봉지에 담긴 구슬은 모두 y개예요. 대응표에서 x = ' + missing + '일 때 y는?',
        fig: F.table(head, [row], { rowhead: true }),
        mode: 'input', answer: String(a * missing + b), unit: '',
        why: {
          lines: ['x(봉지)가 1 늘면 y(개)는 ' + a + '개씩 늘어요.',
            'x = 1일 때 y = ' + (a + b) + ' 이므로 y = ' + a + ' × x' + (b ? ' + ' + b : '') + ' 규칙이에요.',
            'x = ' + missing + '이면 y = ' + a + ' × ' + missing + (b ? ' + ' + b : '') + ' = ' + (a * missing + b)],
          tip: '대응표는 "x를 몇 배 하고 얼마를 더했나"로 규칙을 찾아요.'
        }
      };
    }
  });

  C.push({
    id: 'g-bar', pillar: 'graph', tier: 4, name: '막대그래프 읽기',
    make: function (rng, diff) {
      var labels = R.shuffle(rng, ['사과', '배', '감', '포도']).slice(0, 4);
      var vals = R.shuffle(rng, [4, 6, 8, 10, 12]).slice(0, 4);
      var items = labels.map(function (l, i) { return { l: l, v: vals[i] }; });
      var maxI = 0;
      items.forEach(function (d, i) { if (d.v > items[maxI].v) maxI = i; });
      if (rng() < 0.5) {
        var pick2 = ri(rng, 0, 3);
        return {
          q: '막대그래프에서 ' + R.josa(items[pick2].l, '은', '는') + ' 몇 개일까요?',
          fig: F.barChart(items, { unit: '개', noVal: true }),
          figDone: F.barChart(items, { unit: '개' }),
          mode: 'input', answer: String(items[pick2].v), unit: '개',
          why: { lines: ['막대의 윗부분을 가로로 따라가면 왼쪽 눈금을 읽을 수 있어요.', items[pick2].l + '의 막대는 ' + items[pick2].v + '까지 올라가 있어요.'], tip: '막대그래프는 세로 눈금의 한 칸이 얼마인지 먼저 확인해요.' }
        };
      }
      return {
        q: '막대그래프에서 가장 많은 것은 무엇일까요?',
        fig: F.barChart(items, { unit: '개', noVal: true }),
        figDone: F.barChart(items, { unit: '개' }),
        mode: 'choice', answer: items[maxI].l,
        choices: R.shuffle(rng, items.map(function (d) { return d.l; })),
        why: { lines: ['가장 높은 막대를 찾으면 돼요.', R.josa(items[maxI].l, '이', '가') + ' ' + items[maxI].v + '개로 가장 많아요.'], tip: '값을 비교할 때는 눈금을 함께 읽어요.' }
      };
    }
  });

  C.push({
    id: 'g-line', pillar: 'graph', tier: 4, name: '꺾은선그래프 읽기',
    make: function (rng, diff) {
      var months = ['3월', '4월', '5월', '6월'];
      var vals = R.shuffle(rng, [10, 20, 30, 40, 50, 60]).slice(0, 4);
      var items = months.map(function (l, i) { return { l: l, v: vals[i] }; });
      var i1 = ri(rng, 0, 2), i2 = i1 + 1 + ri(rng, 0, 2 - i1);
      var diffv = Math.abs(items[i1].v - items[i2].v);
      return {
        q: (items[i1].l === items[i2].l ? '' : items[i1].l + '과 ' + items[i2].l + '의 값의 차이는 얼마일까요?'),
        fig: F.lineChart(items, { noVal: true }),
        figDone: F.lineChart(items),
        mode: 'input', answer: String(diffv), unit: '',
        why: {
          lines: [items[i1].l + '은 ' + items[i1].v + ', ' + items[i2].l + '은 ' + items[i2].v + '이에요.',
            '큰 수에서 작은 수를 빼요: ' + Math.max(items[i1].v, items[i2].v) + ' - ' + Math.min(items[i1].v, items[i2].v) + ' = ' + diffv],
          tip: '꺾은선그래프는 값의 변화(늘고 줄어듦)를 한눈에 볼 수 있어요.'
        }
      };
    }
  });

  C.push({
    id: 'g-circle', pillar: 'graph', tier: 5, name: '원그래프 읽기',
    make: function (rng, diff) {
      var sets = [[40, 35, 25], [50, 30, 20], [45, 35, 20], [60, 25, 15], [30, 30, 40]];
      var pcts = pick(rng, sets);
      var names = R.shuffle(rng, ['축구', '야구', '농구']);
      var items = names.map(function (n, i) { return { l: n, v: pcts[i] }; });
      var total = pick(rng, [200, 100, 400, 300]);
      var k = ri(rng, 0, 2);
      var count = total * items[k].v / 100;
      return {
        q: '전체 ' + total + '명 중 ' + R.josa(items[k].l, '을', '를') + ' 좋아하는 사람은 몇 명일까요?',
        fig: F.pie(items),
        mode: 'input', answer: String(count), unit: '명',
        why: {
          lines: [R.josa(items[k].l, '은', '는') + ' 전체의 ' + items[k].v + '%예요.', '전체 ' + total + '명의 ' + items[k].v + '% = ' + total + ' × ' + items[k].v + '/100 = ' + count + '명'],
          tip: '원그래프는 전체에 대한 부분의 비율을 보여줘요.'
        }
      };
    }
  });

  C.push({
    id: 'g-coord', pillar: 'graph', tier: 5, name: '좌표평면',
    make: function (rng, diff) {
      var x = ri(rng, 1, 6), y = ri(rng, 1, 6);
      var correct = '(' + x + ', ' + y + ')';
      if (rng() < 0.65) {
        var pm = {
          q: '좌표평면에서 점 (x, y) = ' + correct + '를 직접 찍어 보세요.',
          fig: F.plane(7, []),
          figDone: F.plane(7, [{ x: x, y: y, label: 'A' + correct }],
            { guides: [[[0, y], [x, y]], [[x, 0], [x, y]]] }),
          mode: 'touch', answer: correct,
          inter: { type: 'plane', n: 7, target: { x: x, y: y } },
          check: null,
          why: {
            lines: ['첫 번째 수가 x예요. x = ' + x + ' 만큼 오른쪽(x축)으로 가요.',
              '두 번째 수가 y예요. y = ' + y + ' 만큼 위(y축)로 가요.',
              '두 방향이 만나는 점이 (x, y) = ' + correct + ' 이에요.'],
            tip: '좌표는 항상 (x, y) = (가로, 세로) 순서로 찍어요.'
          }
        };
        pm.check = function (v) { return g.MQ_INTER.check(pm, v); };
        return pm;
      }
      var wrongs = ['(' + y + ', ' + x + ')', '(' + x + ', ' + (y < 6 ? y + 1 : y - 1) + ')',
        '(' + (x > 1 ? x - 1 : x + 1) + ', ' + y + ')', '(' + (x < 6 ? x + 1 : x - 1) + ', ' + y + ')',
        '(' + x + ', ' + (y > 1 ? y - 1 : y + 1) + ')'];
      return {
        q: '좌표평면에서 점 A의 좌표 (x, y)는?',
        fig: F.plane(7, [{ x: x, y: y, label: 'A' }]),
        figDone: F.plane(7, [{ x: x, y: y, label: 'A' + correct }],
          { guides: [[[0, y], [x, y]], [[x, 0], [x, y]]] }),
        mode: 'choice', answer: correct, choices: R.choices(rng, correct, wrongs),
        why: {
          lines: ['점 A에서 x축(가로)으로 내려가 읽은 수가 x = ' + x + ' 예요.',
            'y축(세로) 쪽으로 읽은 수가 y = ' + y + ' 예요.',
            '그래서 A의 좌표는 (x, y) = ' + correct + ' 이에요.'],
          tip: '좌표는 항상 (x, y) = (가로, 세로) 순서로 써요.'
        }
      };
    }
  });

  C.push({
    id: 'g-proportion', pillar: 'graph', tier: 6, name: '정비례',
    make: function (rng, diff) {
      var a = ri(rng, 2, 4);
      var ask = ri(rng, 4, 6);
      var k = Math.min(7, Math.floor(8 / a));
      /* reference points are given, with dashed x / y projection lines, so the
         graph itself shows which coordinate is x and which is y */
      var ref = [{ x: 1, y: a, label: '(1, ' + a + ')' }];
      var guides = [[[0, a], [1, a]], [[1, 0], [1, a]]];
      if (2 * a <= 8) {
        ref.push({ x: 2, y: 2 * a, label: '(2, ' + (2 * a) + ')' });
        guides.push([[0, 2 * a], [2, 2 * a]], [[2, 0], [2, 2 * a]]);
      }
      return {
        q: 'x와 y가 정비례해요. 그래프에서 x = ' + ask + '일 때 y는 얼마일까요? (가로축 x, 세로축 y)',
        fig: F.plane(8, ref, { segs: [[[0, 0], [k, k * a]]], guides: guides }),
        mode: 'input', answer: String(a * ask), unit: '',
        why: {
          lines: ['정비례 그래프는 원점을 지나는 직선이에요.', 'x가 2배, 3배가 되면 y도 2배, 3배가 돼요.',
            'y = ' + a + ' × x 이므로 x = ' + ask + '이면 y = ' + a * ask + ' 이에요.'],
          tip: '정비례는 y = (비례상수) × x 꼴이에요.'
        }
      };
    }
  });

  C.push({
    id: 'g-inverse', pillar: 'graph', tier: 6, name: '반비례',
    make: function (rng, diff) {
      var a = pick(rng, [12, 18, 20, 24, 30, 36]);
      var xs = [2, 3, 4, 6].filter(function (x) { return a % x === 0; });
      var ask = pick(rng, xs);
      /* x (명) is the number of people sharing, y (개) what each one gets */
      var row = ['y (개)'].concat(xs.map(function (x) { return String(a / x); }));
      var head = ['x (명)'].concat(xs.map(String));
      var cells = row.slice();
      /* blank the asked column */
      var idx = xs.indexOf(ask) + 1;
      cells[idx] = '<span class="blank">?</span>';
      return {
        q: '사탕 ' + a + '개를 x명이 똑같이 나누어 가지면 한 사람은 y개씩 가져요. x = ' + ask + '일 때 y는 얼마일까요?',
        fig: F.table(head, [cells], { rowhead: true }),
        mode: 'input', answer: String(a / ask), unit: '',
        why: {
          lines: ['반비례에서는 x와 y의 곱이 항상 같아요. (x명 × y개 = 사탕 수)', '표에서 곱을 확인하면 ' + xs.map(function (x) { return x + '×' + a / x; }).join(' = ') + ' = ' + a + ' 이에요.',
            'x = ' + ask + '이면 ' + a + ' ÷ ' + ask + ' = ' + a / ask + ' 이에요.'],
          tip: '반비례는 x × y = (일정한 수) 꼴이에요. 한쪽이 커지면 다른 쪽은 작아져요.'
        }
      };
    }
  });

  C.push({
    id: 'g-funvalue', pillar: 'graph', tier: 7, name: '함숫값',
    make: function (rng, diff) {
      var a = ri(rng, 2, 4), b = ri(rng, -3, 4), x = ri(rng, 2, 5);
      var res = a * x + b;
      if (res === 0) b += 1, res = a * x + b;
      var expr = 'f(x) = ' + a + 'x ' + (b >= 0 ? '+ ' + b : '− ' + Math.abs(b));
      return {
        q: expr + ' 일 때, x = ' + x + '일 때의 함숫값 f(' + x + ')는?',
        fig: F.machine('× ' + a + (b >= 0 ? ' + ' + b : ' − ' + Math.abs(b))),
        mode: 'input', answer: String(res), unit: '',
        why: {
          lines: ['f(' + x + ')는 x 자리에 ' + x + '을 넣으라는 뜻이에요.', a + ' × ' + x + (b >= 0 ? ' + ' + b : ' − ' + Math.abs(b)) + ' = ' + res],
          tip: '함수는 "입력 x를 넣으면 y가 나오는 기계"예요.'
        }
      };
    }
  });

  C.push({
    id: 'g-fungraph', pillar: 'graph', tier: 7, name: '일차함수의 그래프',
    make: function (rng, diff) {
      var a = pick(rng, [2, 3, 1, -1, -2]);
      /* with a negative slope keep b large enough that the line stays inside the
         first-quadrant grid instead of running below the x-axis */
      var b = a > 0 ? ri(rng, 1, 4) : ri(rng, Math.abs(a), Math.abs(a) + 4);
      var xEnd = a > 0 ? Math.min(7, (7 - Math.max(0, b)) / a)
        : Math.min(7, b / Math.abs(a));
      var segs = [[[0, b], [xEnd, a * xEnd + b]]];
      var y1 = a + b;
      /* after answering: the step from x to x+1 shows where the slope lives */
      var stepGuides = [[[0, b], [1, b]], [[1, b], [1, y1]]];
      var stepNotes = [
        { x: 0.5, y: b, dy: 17, text: 'x + 1' },
        { x: 1, y: (b + y1) / 2, dx: 7, dy: 4, text: 'y ' + (a > 0 ? '+ ' + a : '− ' + Math.abs(a)), anchor: 'start' }
      ];
      var askSlope = rng() < 0.5;
      if (askSlope) {
        /* the keypad has no minus key, so a negative slope is asked as a choice */
        var base = {
          q: '일차함수 y = ' + a + 'x ' + (b >= 0 ? '+ ' + b : '− ' + Math.abs(b)) + ' 의 그래프예요. 기울기는 얼마일까요?',
          fig: F.plane(7, [], { segs: segs }),
          figDone: F.plane(7, [{ x: 0, y: b }, { x: 1, y: y1 }], { segs: segs, guides: stepGuides, notes: stepNotes }),
          why: {
            lines: ['기울기 = (y의 증가량) ÷ (x의 증가량) 이에요.', 'x가 1만큼 커질 때 y는 ' + a + '만큼 변해요.', '그래서 기울기는 ' + a + ' 이에요.'],
            tip: 'y = ax + b 에서 a가 기울기, b가 y절편이에요.'
          }
        };
        if (a > 0) {
          base.mode = 'input';
          base.answer = String(a);
          base.unit = '';
        } else {
          base.mode = 'choice';
          base.answer = String(a);
          base.choices = R.choices(rng, String(a), ['-3', '-2', '-1', '1', '2', '3'].filter(function (v) {
            return v !== String(a);
          }));
        }
        return base;
      }
      return {
        q: '일차함수 y = ' + a + 'x ' + (b >= 0 ? '+ ' + b : '− ' + Math.abs(b)) + ' 의 그래프예요. y절편은 얼마일까요?',
        fig: F.plane(7, [], { segs: segs }),
        figDone: F.plane(7, [{ x: 0, y: b, label: '(0, ' + b + ')' }], { segs: segs }),
        mode: 'input', answer: String(b), unit: '',
        why: {
          lines: ['y절편은 그래프가 y축과 만나는 점의 y좌표예요.', 'x = 0일 때 y = ' + b + ' 이므로 y절편은 ' + b + ' 이에요.'],
          tip: 'y = ax + b 에서 b가 y절편이에요.'
        }
      };
    }
  });

  g.MQ_CONCEPTS = (g.MQ_CONCEPTS || []).concat(C);
})(typeof window !== 'undefined' ? window : globalThis);
