/* concepts-fraction.js — 분수·소수·비율 (tier 3~6, 13 concepts) */
(function (g) {
  'use strict';
  var F = g.MQ_FIG, R = g.MQ_R;
  var C = [], ri = R.ri, pick = R.pick;

  C.push({
    id: 'f-meaning', pillar: 'fraction', tier: 3, name: '분수의 뜻',
    make: function (rng, diff) {
      var parts = ri(rng, 3, diff >= 1 ? 9 : 6), shade = ri(rng, 1, parts - 1);
      var pizza = rng() < 0.45;
      var correct = shade + '/' + parts;
      var pr = {
        q: '아래 ' + (pizza ? '피자' : '띠') + '는 똑같이 ' + parts + '조각으로 나뉘어 있어요. ' + correct + '만큼 직접 색칠해 보세요.',
        sig: R.sig('f-meaning', [pizza ? 'pizza' : 'bar', parts, shade]),
        fig: pizza ? F.pizza(parts, 0) : F.fracBar(parts, 0),
        figDone: pizza ? F.pizza(parts, shade) : F.fracBar(parts, shade),
        mode: 'touch', answer: correct,
        inter: { type: 'frac', shape: pizza ? 'pizza' : 'bar', bars: [{ parts: parts, target: shade }] },
        check: null,
        why: {
          lines: ['전체를 똑같이 ' + parts + '개로 나눴으니 한 조각은 1/' + parts + '이에요.',
            '그 조각이 ' + shade + '개 있으니 ' + correct + ' 이에요.'],
          tip: '분모(아래)는 전체를 몇 개로 나눴는지, 분자(위)는 그중 몇 개를 가졌는지 말해요.'
        }
      };
      pr.check = function (v) { return g.MQ_INTER.check(pr, v); };
      return pr;
    }
  });

  C.push({
    id: 'f-types', pillar: 'fraction', tier: 3, name: '진분수·가분수·대분수',
    make: function (rng, diff) {
      var d = ri(rng, 3, 9), whole = ri(rng, 1, 3), n = ri(rng, 1, d - 1);
      var imp = whole * d + n;
      var correct = '' + whole + '와 ' + n + '/' + d;
      return {
        q: '가분수 ' + imp + '/' + d + ', 대분수로 나타내면?',
        sig: R.sig('f-types', [imp, d]),
        fig: F.unitStrip(imp, '1/' + d + '이 ' + imp + '개'),
        figDone: F.labeledBars((function () {
          var bars = [];
          for (var w2 = 0; w2 < whole; w2++) bars.push({ parts: 1, shade: 1, label: '1', h: 22 });
          bars.push({ parts: d, shade: n, label: n + '/' + d, cls: 's2', empty: 's2e', h: 28 });
          return bars;
        })()),
        mode: 'choice', answer: correct,
        choices: R.choices(rng, correct, ['' + (whole + 1) + '와 ' + n + '/' + d, '' + whole + '와 ' + (d - n) + '/' + d,
          '' + (whole > 1 ? whole - 1 : whole + 2) + '와 ' + n + '/' + d, n + '와 ' + whole + '/' + d, '' + whole + '와 ' + (n + 1) + '/' + d, '' + (whole + 2) + '와 1/' + d]),
        why: {
          lines: [imp + ' ÷ ' + d + ' = ' + whole + ' … ' + n,
            '몫 ' + whole + '이 자연수 부분, 나머지 ' + n + '이 분자가 돼요.',
            '분자가 분모보다 작으면 진분수, 크거나 같으면 가분수, 자연수와 진분수로 된 것은 대분수예요.'],
          tip: '가분수 → 대분수: 분자를 분모로 나눠요. 대분수 → 가분수: 자연수 × 분모 + 분자.'
        }
      };
    }
  });

  C.push({
    id: 'f-compare-same', pillar: 'fraction', tier: 3, name: '분모가 같은 분수 비교',
    make: function (rng, diff) {
      var d = ri(rng, 5, 9), a = ri(rng, 1, d - 1), b = ri(rng, 1, d - 1);
      while (a === b) b = ri(rng, 1, d - 1);
      var correct = a > b ? '>' : '<';
      var pr = {
        q: '두 띠를 각각 ' + a + '/' + d + ', ' + b + '/' + d + '만큼 색칠하고, 알맞은 비교 기호를 골라 보세요.',
        sig: R.sig('f-compare-same', [a, d, b]),
        fig: F.cmpBars([{ parts: d, shade: 0, label: a + '/' + d }, { parts: d, shade: 0, label: b + '/' + d, cls: 's2', empty: 's2e' }], '?'),
        figDone: F.cmpBars([{ parts: d, shade: a, label: a + '/' + d }, { parts: d, shade: b, label: b + '/' + d, cls: 's2', empty: 's2e' }], correct),
        mode: 'touch', answer: correct,
        inter: {
          type: 'frac', shape: 'bar', compare: true,
          bars: [{ parts: d, target: a }, { parts: d, target: b, color: 2 }]
        },
        check: null,
        why: {
          lines: ['분모가 같으면 조각의 크기가 같아요.', '조각이 더 많은 쪽이 커요: ' + Math.max(a, b) + '조각 > ' + Math.min(a, b) + '조각',
            '그래서 ' + a + '/' + d + ' ' + correct + ' ' + b + '/' + d + ' 이에요.'],
          tip: '분모가 같을 때는 분자만 비교하면 돼요.'
        }
      };
      pr.check = function (v) { return g.MQ_INTER.check(pr, v); };
      return pr;
    }
  });

  C.push({
    id: 'f-equiv', pillar: 'fraction', tier: 4, name: '약분과 기약분수',
    make: function (rng, diff) {
      var g0 = ri(rng, 2, 6), n0 = ri(rng, 1, 6), d0 = ri(rng, 2, 8);
      while (R.gcd(n0, d0) !== 1) d0 = ri(rng, 2, 9);
      var n = n0 * g0, d = d0 * g0;
      var s = R.simplify(n, d);
      var correct = s[0] + '/' + s[1];
      if (s[1] !== 1 && rng() < 0.5) {
        var pm = {
          q: n + '/' + d + '와 크기가 같은 분수를, 아래 ' + s[1] + '조각 띠에 직접 색칠해 보세요.',
          sig: R.sig('f-equiv', ['touch', n, d]),
          fig: F.labeledBars([{ parts: d, shade: n, label: n + '/' + d },
            { parts: s[1], shade: 0, label: '?', cls: 's2', empty: 's2e' }]),
          figDone: F.labeledBars([{ parts: d, shade: n, label: n + '/' + d },
            { parts: s[1], shade: s[0], label: correct, cls: 's2', empty: 's2e' }]),
          mode: 'touch', answer: correct,
          inter: { type: 'frac', shape: 'bar', bars: [{ parts: s[1], target: s[0], color: 2 }] },
          check: null,
          why: {
            lines: [n + '/' + d + ' 와 ' + correct + ' 은 색칠한 넓이가 같아요.',
              '분자와 분모를 ' + g0 + '(으)로 나누면 ' + correct + ' 이 돼요.',
              '분모·분자가 작아져도 나타내는 크기는 그대로예요.'],
            tip: '크기가 같은 분수 중 더 이상 약분되지 않는 것이 기약분수예요.'
          }
        };
        pm.check = function (v) { return g.MQ_INTER.check(pm, v); };
        return pm;
      }
      return {
        q: n + '/' + d + ', 기약분수로 나타내면?',
        sig: R.sig('f-equiv', ['choice', n, d]),
        fig: F.labeledBars([{ parts: d, shade: n, label: n + '/' + d }]),
        figDone: F.labeledBars([{ parts: d, shade: n, label: n + '/' + d }, { parts: s[1], shade: s[0], label: correct, cls: 's2', empty: 's2e' }]),
        mode: 'choice', answer: correct,
        choices: R.choices(rng, correct, [n + '/' + (d / g0), (n / g0) + '/' + d, (n - 1) + '/' + (d - 1),
          (s[0] + 1) + '/' + s[1], (s[0] + 2) + '/' + s[1], s[0] + '/' + (s[1] + 1)]),
        why: {
          lines: [n + '과 ' + d + '의 최대공약수는 ' + g0 + '이에요.',
            '분자와 분모를 ' + g0 + '(으)로 나누면 ' + s[0] + '/' + s[1] + ' 이 돼요.',
            '더 이상 약분되지 않는 분수가 기약분수예요.'],
          tip: '분자와 분모의 최대공약수로 나누면 한 번에 기약분수가 돼요.'
        }
      };
    }
  });

  C.push({
    id: 'f-common', pillar: 'fraction', tier: 4, name: '통분과 분수 비교',
    make: function (rng, diff) {
      var d1 = ri(rng, 2, 6), d2 = ri(rng, 2, 7);
      while (d1 === d2) d2 = ri(rng, 2, 7);
      var n1 = ri(rng, 1, d1 - 1), n2 = ri(rng, 1, d2 - 1);
      var L = R.lcm(d1, d2);
      var v1 = n1 * (L / d1), v2 = n2 * (L / d2);
      if (v1 === v2) v2 += L / d2;
      var correct = v1 > v2 ? '>' : '<';
      var pr = {
        q: '두 띠를 각각 ' + n1 + '/' + d1 + ', ' + n2 + '/' + d2 + '만큼 색칠하고, 어느 쪽이 더 큰지 기호를 골라 보세요.',
        sig: R.sig('f-common', [n1, d1, n2, d2]),
        fig: F.cmpBars([{ parts: d1, shade: 0, label: n1 + '/' + d1 }, { parts: d2, shade: 0, label: n2 + '/' + d2, cls: 's2', empty: 's2e' }], '?'),
        figDone: F.cmpBars([{ parts: d1, shade: n1, label: n1 + '/' + d1 }, { parts: d2, shade: n2, label: n2 + '/' + d2, cls: 's2', empty: 's2e' }], correct),
        mode: 'touch', answer: correct,
        inter: {
          type: 'frac', shape: 'bar', compare: true,
          bars: [{ parts: d1, target: n1 }, { parts: d2, target: n2, color: 2 }]
        },
        check: null,
        why: {
          lines: ['분모가 다르면 조각 크기가 달라서 바로 비교할 수 없어요.',
            '공통분모 ' + L + '로 통분해요: ' + n1 + '/' + d1 + ' = ' + v1 + '/' + L + ', ' + n2 + '/' + d2 + ' = ' + v2 + '/' + L,
            v1 + ' > ' + v2 + ' 이므로 ' + (v1 > v2 ? n1 + '/' + d1 : n2 + '/' + d2) + ' 이 더 커요.'],
          tip: '분모의 최소공배수를 공통분모로 쓰면 계산이 가장 간단해요.'
        }
      };
      pr.check = function (v) { return g.MQ_INTER.check(pr, v); };
      return pr;
    }
  });

  C.push({
    id: 'f-dec-place', pillar: 'fraction', tier: 4, name: '소수의 자릿값',
    make: function (rng, diff) {
      var t = ri(rng, 1, 9), h = ri(rng, 1, 9);
      var n = t * 10 + h;
      var dec = '0.' + (n < 10 ? '0' + n : n);
      var roll = rng();
      if (roll < 0.5) {
        var pm = {
          q: '모눈종이 100칸에 소수 ' + dec + '만큼 직접 색칠해 보세요.',
          sig: R.sig('f-dec-place', ['paint', dec]),
          fig: F.hundred(0),
          figDone: F.hundred(n),
          mode: 'touch', answer: n + '칸',
          inter: { type: 'hundred', cols: 10, rows: 10, target: n },
          check: null,
          why: {
            lines: ['소수 ' + dec + ' = ' + n + '/100 이에요.', '그래서 100칸 중 ' + n + '칸을 색칠해야 해요.',
              '한 줄(10칸)이 0.1, 한 칸이 0.01이에요.'],
            tip: '소수 두 자리 수는 분모가 100인 분수라서 100칸 모눈과 딱 맞아요.'
          }
        };
        pm.check = function (v) { return g.MQ_INTER.check(pm, v); };
        return pm;
      }
      if (roll < 0.78) {
        return {
          q: '100칸 중 ' + n + '칸을 색칠했어요. 색칠한 부분을 소수로 나타내면?',
          sig: R.sig('f-dec-place', ['read', dec]),
          fig: F.hundred(n),
          mode: 'input', answer: dec, unit: '',
          why: {
            lines: ['100칸 중 ' + n + '칸이므로 ' + n + '/100 이에요.', n + '/100 = ' + dec + ' — 소수 두 자리 수로 나타낼 수 있어요.'],
            tip: '한 칸은 0.01, 한 줄(10칸)은 0.1이에요.'
          }
        };
      }
      var correct = n + '/100';
      return {
        q: '소수 ' + dec + ', 분수로 나타내면?',
        sig: R.sig('f-dec-place', ['fraction', dec]),
        fig: F.hundred(0),
        figDone: F.hundred(n),
        mode: 'choice', answer: correct,
        choices: R.choices(rng, correct, [n + '/10', t + '/' + n, n + '/1000', h + '/100']),
        why: {
          lines: ['소수 두 자리 수는 분모가 100인 분수예요.', dec + ' = ' + n + '/100'],
          tip: '소수 첫째 자리는 0.1, 둘째 자리는 0.01 — 각각 1/10, 1/100이에요.'
        }
      };
    }
  });

  C.push({
    id: 'f-addsub', pillar: 'fraction', tier: 5, name: '분모가 다른 분수의 덧셈·뺄셈',
    make: function (rng, diff) {
      var d1 = ri(rng, 2, 5), d2 = ri(rng, 2, 6);
      while (d1 === d2) d2 = ri(rng, 2, 6);
      var n1 = ri(rng, 1, d1 - 1), n2 = ri(rng, 1, d2 - 1);
      var L = R.lcm(d1, d2);
      var v1 = n1 * (L / d1), v2 = n2 * (L / d2);
      var sum = v1 + v2, s = R.simplify(sum, L);
      var correct = s[1] === 1 ? String(s[0]) : s[0] + '/' + s[1];
      var sumFig = function () {
        var bars = [{ parts: d1, shade: n1, label: n1 + '/' + d1 },
          { parts: d2, shade: n2, label: n2 + '/' + d2, cls: 's2', empty: 's2e' }];
        var whole = Math.floor(sum / L), rem = sum % L, w;
        for (w = 0; w < whole; w++) bars.push({ parts: 1, shade: 1, label: '1', cls: 's3', empty: 's3e' });
        if (rem) bars.push({ parts: L, shade: rem, label: '합', cls: 's3', empty: 's3e' });
        return F.labeledBars(bars);
      };
      return {
        q: n1 + '/' + d1 + ' + ' + n2 + '/' + d2 + ' 의 값은 얼마일까요?',
        sig: R.sig('f-addsub', [n1, d1, n2, d2]),
        fig: F.labeledBars([{ parts: d1, shade: n1, label: n1 + '/' + d1 },
          { parts: d2, shade: n2, label: n2 + '/' + d2, cls: 's2', empty: 's2e' }]),
        figDone: sumFig(),
        mode: 'choice', answer: correct,
        choices: R.choices(rng, correct, [(n1 + n2) + '/' + (d1 + d2), (v1 + v2) + '/' + (L * 2), String(s[0] + 1) + '/' + s[1], (n1 + n2) + '/' + L]),
        why: {
          lines: ['분모가 다르면 통분해요. 공통분모는 ' + L + '.',
            n1 + '/' + d1 + ' = ' + v1 + '/' + L + ', ' + n2 + '/' + d2 + ' = ' + v2 + '/' + L,
            '분자끼리 더해요: ' + v1 + ' + ' + v2 + ' = ' + sum + ' → ' + sum + '/' + L + (s[1] !== L ? ' = ' + correct + ' (약분)' : '')],
          tip: '분모는 그대로 두고 분자만 더해요. 분모끼리 더하면 안 돼요!'
        }
      };
    }
  });

  C.push({
    id: 'f-dec-addsub', pillar: 'fraction', tier: 5, name: '소수의 덧셈·뺄셈',
    make: function (rng, diff) {
      var a = ri(rng, 11, 89) / 10, b = ri(rng, 11, 79) / 10, add = rng() < 0.6;
      if (add) {
        var r = Math.round((a + b) * 10) / 10;
        return {
          q: a.toFixed(1) + ' + ' + b.toFixed(1) + ' 의 값은 얼마일까요?',
          sig: R.sig('f-dec-addsub', ['add', a.toFixed(1), b.toFixed(1)]),
          fig: F.table(['', '일', '소수 첫째'], [['' + a.toFixed(1), String(Math.floor(a)), String(Math.round(a * 10 % 10))], ['' + b.toFixed(1), String(Math.floor(b)), String(Math.round(b * 10 % 10))]], { cls: 'num' }),
          mode: 'input', answer: r.toFixed(1), unit: '',
          why: {
            lines: ['소수점을 맞추어 세로로 써요.', '소수 첫째 자리: ' + (Math.round(a * 10 % 10)) + ' + ' + (Math.round(b * 10 % 10)) + ' = ' + (Math.round(a * 10 % 10) + Math.round(b * 10 % 10)),
              '일의 자리 올림까지 생각하면 ' + a.toFixed(1) + ' + ' + b.toFixed(1) + ' = ' + r.toFixed(1)],
            tip: '소수점을 같은 자리에 맞추는 것이 핵심이에요.'
          }
        };
      }
      if (b > a) { var t = a; a = b; b = t; }
      var r2v = Math.round((a - b) * 10) / 10;
      return {
        q: a.toFixed(1) + ' - ' + b.toFixed(1) + ' 의 값은 얼마일까요?',
        sig: R.sig('f-dec-addsub', ['sub', a.toFixed(1), b.toFixed(1)]),
        fig: F.table(['', '일', '소수 첫째'], [['' + a.toFixed(1), String(Math.floor(a)), String(Math.round(a * 10 % 10))], ['' + b.toFixed(1), String(Math.floor(b)), String(Math.round(b * 10 % 10))]], { cls: 'num' }),
        mode: 'input', answer: r2v.toFixed(1), unit: '',
        why: {
          lines: ['소수점을 맞추어 세로로 써요.', '소수 첫째 자리끼리 빼고, 일의 자리끼리 빼요.', a.toFixed(1) + ' - ' + b.toFixed(1) + ' = ' + r2v.toFixed(1)],
          tip: '자릿수가 모자라면 0을 채워 소수점을 맞춰요. (예: 3 → 3.0)'
        }
      };
    }
  });

  C.push({
    id: 'f-mul', pillar: 'fraction', tier: 6, name: '분수의 곱셈',
    make: function (rng, diff) {
      var a = ri(rng, 1, 4), b = ri(rng, 2, 5), c = ri(rng, 1, 4), d = ri(rng, 2, 5);
      var n = a * c, m = b * d, s = R.simplify(n, m);
      var correct = s[1] === 1 ? String(s[0]) : s[0] + '/' + s[1];
      return {
        q: a + '/' + b + ' × ' + c + '/' + d + ' 의 값은? (가로 ' + b + '칸, 세로 ' + d + '칸인 종이를 떠올려 보세요)',
        sig: R.sig('f-mul', [a, b, c, d]),
        fig: F.areaModel(b, d, 0, 0),
        figDone: F.areaModel(b, d, a, c),
        mode: 'choice', answer: correct,
        choices: R.choices(rng, correct, [(a + c) + '/' + (b + d), (n + 1) + '/' + m, n + '/' + (m + 1),
          (a * d) + '/' + (b * c), (s[0] + 1) + '/' + s[1], n + '/' + m]),
        why: {
          lines: ['가로를 ' + b + '로, 세로를 ' + d + '로 나눈 사각형을 생각해요.',
            '색칠한 부분은 가로 ' + a + '칸, 세로 ' + c + '칸이라서 전체 ' + (b * d) + '칸 중 ' + (a * c) + '칸이에요.',
            '분자끼리, 분모끼리 곱해요: ' + a + '×' + c + ' / ' + b + '×' + d + ' = ' + n + '/' + m + (s[1] !== m ? ' = ' + correct + ' (약분)' : '')],
          tip: '분수의 곱셈은 분자끼리, 분모끼리 곱하면 돼요.'
        }
      };
    }
  });

  C.push({
    id: 'f-div', pillar: 'fraction', tier: 6, name: '분수의 나눗셈(역수)',
    make: function (rng, diff) {
      var a = ri(rng, 1, 5), b = ri(rng, 2, 6), c = ri(rng, 1, 5), d = ri(rng, 2, 6);
      var n = a * d, m = b * c, s = R.simplify(n, m);
      var correct = s[1] === 1 ? String(s[0]) : s[0] + '/' + s[1];
      return {
        q: a + '/' + b + ' ÷ ' + c + '/' + d + ' 의 값은?',
        sig: R.sig('f-div', [a, b, c, d]),
        fig: '<div class="expr expr-stack"><span>' + a + '/' + b + '</span><span class="op">÷</span><span>' + c + '/' + d + '</span></div>',
        figDone: '<div class="expr expr-stack"><span class="hl">' + a + '/' + b + '</span><span class="op">×</span><span class="hl">' + d + '/' + c + '</span></div><div class="expr-note">나누는 수의 분모와 분자를 바꿔 곱해요</div>',
        mode: 'choice', answer: correct,
        choices: R.choices(rng, correct, [(a * c) + '/' + (b * d), (a + d) + '/' + (b + c), (b * c) + '/' + (a * d),
          (s[0] + 1) + '/' + s[1], (n + 1) + '/' + m, n + '/' + (m + 1)]),
        why: {
          lines: [c + '/' + d + '의 역수는 ' + d + '/' + c + '예요.',
            '나눗셈은 역수를 곱하는 것과 같아요: ' + a + '/' + b + ' × ' + d + '/' + c,
            '= ' + n + '/' + m + (s[1] !== m ? ' = ' + correct + ' (약분)' : '')],
          tip: '"÷ 분수"는 "× 역수"로 바꿔요. 0의 역수는 없어요.'
        }
      };
    }
  });

  C.push({
    id: 'f-dec-muldiv', pillar: 'fraction', tier: 6, name: '소수의 곱셈·나눗셈',
    make: function (rng, diff) {
      var t1 = ri(rng, 2, 9), t2 = ri(rng, 2, 9);
      if (rng() < 0.55) {
        var prod = t1 * t2;
        var ans = '0.' + (prod < 10 ? '0' + prod : prod);
        return {
          q: '0.' + t1 + ' × 0.' + t2 + ' 의 값은?',
          sig: R.sig('f-dec-muldiv', ['mul', t1, t2]),
          fig: F.hundred(0),
          figDone: F.hundred(prod),
          mode: 'input', answer: ans, unit: '',
          why: {
            lines: ['0.' + t1 + ' = ' + t1 + '/10, 0.' + t2 + ' = ' + t2 + '/10 이에요.',
              t1 + ' × ' + t2 + ' = ' + prod + ' 이고, 1/100 단위이므로 ' + ans + ' 이에요.',
              '모눈 100칸에 ' + prod + '칸이 색칠된 것과 같아요.'],
            tip: '소수끼리 곱하면 소수점 아래 자릿수가 더해져요. (한 자리 × 한 자리 = 두 자리)'
          }
        };
      }
      var b = ri(rng, 2, 6), k = ri(rng, 2, 9), a = b * k;
      return {
        q: (a / 10).toFixed(1) + ' ÷ ' + b + ' 의 값은?',
        sig: R.sig('f-dec-muldiv', ['div', a, b]),
        fig: '<div class="expr"><span>' + (a / 10).toFixed(1) + '</span><span class="op">÷</span><span class="hl">' + b + '</span></div>',
        mode: 'input', answer: '0.' + k, unit: '',
        why: {
          lines: [(a / 10).toFixed(1) + ' 은 0.1이 ' + a + '개라는 뜻이에요.', a + ' ÷ ' + b + ' = ' + k + ' 이므로 0.1이 ' + k + '개, 즉 0.' + k + ' 이에요.'],
          tip: '소수의 나눗셈은 0.1 단위가 몇 개인지로 생각하면 쉬워요.'
        }
      };
    }
  });

  C.push({
    id: 'f-ratio', pillar: 'fraction', tier: 6, name: '비와 비율',
    make: function (rng, diff) {
      var a = ri(rng, 4, 12), b = ri(rng, 4, 12);
      while (a === b) b = ri(rng, 4, 12);
      var s = R.simplify(a, b);
      var correct = s[0] + ' : ' + s[1];
      return {
        q: '사탕 ' + a + '개와 초콜릿 ' + b + '개가 있어요. 사탕 수에 대한 초콜릿 수의 비를 가장 간단한 자연수의 비로 나타내면?',
        sig: R.sig('f-ratio', [a, b]),
        fig: F.svg(300, 100, (function () {
          var i, s2 = '', rowA = Math.ceil(a / 10), rowB = Math.ceil(b / 10);
          for (i = 0; i < a; i++) s2 += F.circ(70 + (i % 10) * 14, 18 + Math.floor(i / 10) * 14, 4.6, 'f1');
          for (i = 0; i < b; i++) s2 += F.rect(66 + (i % 10) * 14, 52 + Math.floor(i / 10) * 14, 8, 8, 's2', 1.5);
          s2 += F.txt(58, 22, '사탕 ' + a + '개', 'lb', 'end');
          s2 += F.txt(58, 60, '초콜릿 ' + b + '개', 'lb', 'end');
          return s2;
        })()),
        mode: 'choice', answer: correct,
        choices: R.choices(rng, correct, [s[1] + ' : ' + s[0], a + ' : ' + b, s[0] + ' : ' + (s[1] + 1), '1 : ' + (b - a > 0 ? b - a : a)]),
        why: {
          lines: ['비는 두 수를 나눗셈으로 비교한 것이에요.',
            a + ' : ' + b + ' 에서 두 수를 최대공약수 ' + R.gcd(a, b) + '(으)로 나누면 ' + correct + ' 이 돼요.',
            '비율은 ' + s[0] + ' ÷ ' + s[1] + ' = ' + (Math.round(s[0] / s[1] * 100) / 100) + ' 이에요.'],
          tip: '비는 앞 수 ÷ 뒤 수 = 비율. 기호 : 대신 / 를 써도 같은 뜻이에요.'
        }
      };
    }
  });

  C.push({
    id: 'f-percent', pillar: 'fraction', tier: 6, name: '백분율',
    make: function (rng, diff) {
      var pct = pick(rng, [10, 20, 25, 30, 40, 50, 60, 75, 80]);
      var base = pick(rng, [20, 40, 60, 80, 120, 200]);
      var roll = rng();
      if (roll < 0.4) {
        var pm = {
          q: '모눈종이 100칸에 ' + pct + '%만큼 직접 색칠해 보세요.',
          sig: R.sig('f-percent', ['paint', pct]),
          fig: F.hundred(0),
          figDone: F.hundred(pct),
          mode: 'touch', answer: pct + '칸',
          inter: { type: 'hundred', cols: 10, rows: 10, target: pct },
          check: null,
          why: {
            lines: [pct + '%는 전체를 100으로 보았을 때 ' + pct + '만큼이에요.', '그래서 100칸 중 ' + pct + '칸을 색칠하면 돼요.',
              pct + '% = ' + pct + '/100'],
            tip: '백분율의 %는 "100분의"라는 뜻이에요.'
          }
        };
        pm.check = function (v) { return g.MQ_INTER.check(pm, v); };
        return pm;
      }
      if (roll < 0.72) {
        var val = base * pct / 100;
        return {
          q: base + '의 ' + pct + '%는 얼마일까요?',
          sig: R.sig('f-percent', ['value', base, pct]),
          fig: F.hundred(pct),
          mode: 'input', answer: String(val), unit: '',
          why: {
            lines: [pct + '%는 전체를 100으로 보았을 때 ' + pct + '만큼이에요.', base + ' × ' + pct + '/100 = ' + val],
            tip: '백분율은 분모가 100인 분수예요. "의"는 곱셈으로 바꿔요.'
          }
        };
      }
      var co = R.simplify(pct, 100);
      var correct = co[1] === 1 ? String(co[0]) : co[0] + '/' + co[1];
      return {
        q: pct + '%를 기약분수로 나타내면?',
        sig: R.sig('f-percent', ['fraction', pct]),
        fig: F.hundred(0),
        figDone: F.hundred(pct),
        mode: 'choice', answer: correct,
        choices: R.choices(rng, correct, [pct + '/10', co[1] + '/' + co[0], '1/' + pct, (pct + 5) + '/100']),
        why: { lines: [pct + '% = ' + pct + '/100', '분자와 분모를 ' + R.gcd(pct, 100) + '(으)로 나누면 ' + correct + ' 이에요.'], tip: '%는 "100분의"라는 뜻이에요.' }
      };
    }
  });

  g.MQ_CONCEPTS = (g.MQ_CONCEPTS || []).concat(C);
})(typeof window !== 'undefined' ? window : globalThis);
