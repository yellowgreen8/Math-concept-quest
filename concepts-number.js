/* concepts-number.js — 수와 연산 원리 (tier 1~5, 12 concepts) */
(function (g) {
  'use strict';
  var F = g.MQ_FIG, R = g.MQ_R;
  var C = [];
  var ri = R.ri, pick = R.pick;

  /* loose counters to be grouped — no grouping drawn, so the answer stays hidden */
  function remFig(q, d, r) {
    var total = d * q + r, cols = 10, rr = 5.4, gap = 5;
    var rows = Math.ceil(total / cols);
    var W = cols * (2 * rr + gap) + 22, H = rows * (2 * rr + gap) + 30, s = '', i;
    for (i = 0; i < total; i++) {
      var cx = 12 + rr + (i % cols) * (2 * rr + gap);
      var cy = 10 + rr + Math.floor(i / cols) * (2 * rr + gap);
      s += F.circ(cx, cy, rr, 'f1');
    }
    s += F.txt(12, H - 7, '모두 ' + total + '개', 'lb', 'start');
    return F.svg(W, H, s);
  }

  /* a number bond: the whole on top, splitting into two parts */
  function bondFig(total, a, showQ) {
    var W = 240, H = 124, s = '';
    s += F.rect(90, 8, 60, 34, 's2', 8);
    s += F.txt(120, 31, String(total), 'nm');
    s += F.line(112, 42, 66, 78, 'ln');
    s += F.line(128, 42, 174, 78, 'ln');
    s += F.rect(30, 80, 60, 34, 's1', 8);
    s += F.txt(60, 103, String(a), 'nm');
    s += F.rect(150, 80, 60, 34, showQ ? 's1e' : 's1', 8);
    s += F.txt(180, 103, showQ ? '□' : String(total - a), 'nm');
    return F.svg(W, H, s);
  }

  var MAKE10_STORIES = [
    { item: '사과', unit: '개', where: '바구니에 담으려 해요.', verb: '담아야' },
    { item: '풍선', unit: '개', where: '줄에 달려고 해요.', verb: '달아야' },
    { item: '연필', unit: '자루', where: '필통에 넣으려 해요.', verb: '넣어야' },
    { item: '쿠키', unit: '개', where: '접시에 놓으려 해요.', verb: '놓아야' },
    { item: '구슬', unit: '개', where: '병에 담으려고 해요.', verb: '담아야' },
    { item: '달걀', unit: '개', where: '상자에 담으려 해요.', verb: '담아야' }
  ];

  var ADDSUB_NAMES = ['민준', '서연', '지호', '하은', '도윤', '예린', '수아', '건우'];
  var ADDSUB_ITEMS = [
    { item: '사탕', unit: '개' }, { item: '연필', unit: '자루' }, { item: '구슬', unit: '개' },
    { item: '딱지', unit: '장' }, { item: '쿠키', unit: '개' }, { item: '스티커', unit: '장' },
    { item: '공', unit: '개' }, { item: '호두', unit: '개' }
  ];

  C.push({
    id: 'n-make10', pillar: 'number', tier: 1, name: '10 만들기',
    make: function (rng, diff) {
      if (diff >= 2) {
        var n = ri(rng, 8, 9), m = ri(rng, 3, 9);
        return {
          q: n + '에 ' + m + R.josaOf(m, '을', '를') + ' 더하려고 해요. 10을 만들어서 계산하면 얼마일까요?',
          fig: F.tenframe(n),
          mode: 'input', answer: String(n + m), unit: '',
          sig: R.sig('n-make10', ['add', n, m]),
          why: {
            lines: [n + '에 ' + (10 - n) + '을 더하면 10이 돼요.',
              m + '을 ' + (10 - n) + '과 ' + (m - (10 - n)) + '으로 가르면, 10 + ' + (m - (10 - n)) + ' = ' + (n + m) + '이에요.'],
            tip: '십의 짝(1과 9, 2와 8, 3과 7, 4와 6, 5와 5)을 외워 두면 빨라져요.'
          }
        };
      }
      var a = ri(rng, 1, 9);
      /* four looks at the same idea: fill the frame, split the bond,
         a small story, and the missing addend */
      var kind = pick(rng, diff >= 1
        ? ['story', 'miss', 'bond', 'frame', 'story', 'miss']
        : ['frame', 'bond', 'story', 'miss']);
      if (kind === 'frame') {
        var pm = {
          q: '10칸 틀에 ' + a + '개가 있어요. 빈 칸을 눌러 10을 완성해 보세요.',
          fig: F.tenframe(a),
          figDone: F.tenframe(10),
          mode: 'touch', answer: String(10 - a),
          inter: { type: 'frame', total: 10, filled: a },
          check: null,
          sig: R.sig('n-make10', ['frame', a]),
          why: {
            lines: ['10칸 중 ' + a + '칸이 채워져 있고, 빈 칸은 ' + (10 - a) + '칸이에요.',
              '10은 ' + a + '과 ' + (10 - a) + '으로 이루어져요. ' + a + ' + ' + (10 - a) + ' = 10'],
            tip: '가르기와 모으기는 덧셈·뺄셈의 바탕이에요.'
          }
        };
        pm.check = function (v) { return g.MQ_INTER.check(pm, v); };
        return pm;
      }
      if (kind === 'bond') {
        return {
          q: '10을 ' + a + R.josaOf(a, '과', '와') + ' □로 가르면 □는 얼마일까요?',
          fig: bondFig(10, a, true),
          figDone: bondFig(10, a, false),
          mode: 'input', answer: String(10 - a), unit: '',
          sig: R.sig('n-make10', ['bond', a]),
          why: {
            lines: ['10을 ' + a + '와 ' + (10 - a) + '으로 가르면 다시 모았을 때 10이 돼요.',
              a + ' + ' + (10 - a) + ' = 10 이므로 빈 쪽은 ' + (10 - a) + '이에요.'],
            tip: '가르기는 모으기의 반대예요. 두 조각을 합치면 처음 수가 돼요.'
          }
        };
      }
      if (kind === 'miss') {
        var left = 10 - a;
        var front = rng() < 0.5;
        return {
          q: front ? ('□ + ' + a + ' = 10 일 때, □에 알맞은 수는?') : (a + ' + □ = 10 일 때, □에 알맞은 수는?'),
          fig: bondFig(10, a, true),
          figDone: bondFig(10, a, false),
          mode: 'input', answer: String(left), unit: '',
          sig: R.sig('n-make10', ['miss', a]),
          why: {
            lines: ['10에서 ' + a + '을 빼면 빈 자리가 나와요.',
              '10 - ' + a + ' = ' + left + ' 이므로 □는 ' + left + '이에요.'],
            tip: '더해서 10이 되는 두 수는 늘 짝을 이뤄요.'
          }
        };
      }
      var sc = pick(rng, MAKE10_STORIES);
      return {
        q: sc.item + ' 10' + sc.unit + '를 ' + sc.where + ' 지금 ' + a + sc.unit + ' 있어요. 몇 ' + sc.unit + ' 더 ' + sc.verb + ' 할까요?',
        fig: F.tenframe(a),
        mode: 'input', answer: String(10 - a), unit: sc.unit,
        sig: R.sig('n-make10', ['story', a]),
        why: {
          lines: ['10' + sc.unit + ' 중 ' + a + sc.unit + '가 있으니 빈 자리는 ' + (10 - a) + sc.unit + '예요.',
            a + ' + ' + (10 - a) + ' = 10 이므로 ' + (10 - a) + sc.unit + ' 더 필요해요.'],
          tip: '생활 속 \"몇 개 더\" 문제도 10의 짝으로 바로 풀 수 있어요.'
        }
      };
    }
  });

  C.push({
    id: 'n-addsub20', pillar: 'number', tier: 1, name: '덧셈과 뺄셈(20까지)',
    make: function (rng, diff) {
      var kind = pick(rng, diff >= 1
        ? ['add', 'sub', 'miss+', 'miss-', 'story+', 'story-']
        : ['add', 'add', 'sub', 'miss+', 'story+', 'story-']);
      var t = rng() < 0.5 ? 1 : 0;
      if (kind === 'add') {
        var ai = ri(rng, 1, 8), bi = ri(rng, 1, 9 - ai);
        var a = 10 * t + ai, b = bi;
        return {
          q: a + ' + ' + b + ' 의 값은? 수직선에서 ' + a + '에서 ' + b + '칸 더 가 보세요.',
          fig: F.numline({ min: 0, max: 20, marks: [{ at: a }], y: 44, H: 80 }),
          figDone: F.numline({ min: 0, max: 20, jumps: [{ from: a, to: a + b, label: '+' + b }], marks: [{ at: a }] }),
          mode: 'input', answer: String(a + b), unit: '',
          sig: R.sig('n-addsub20', ['add', a, b]),
          why: { lines: ['일의 자리끼리 더해요: ' + ai + ' + ' + bi + ' = ' + (ai + bi), '십의 자리는 그대로라서 ' + a + ' + ' + b + ' = ' + (a + b) + '이에요.'], tip: '수직선을 그려 오른쪽으로 뛰면 덧셈이에요.' }
        };
      }
      if (kind === 'sub') {
        var aa = 10 * t + ri(rng, 2, 9), bb = ri(rng, 1, aa % 10);
        return {
          q: aa + ' - ' + bb + ' 의 값은? 수직선에서 왼쪽으로 ' + bb + '칸 가 보세요.',
          fig: F.numline({ min: 0, max: 20, marks: [{ at: aa }], y: 44, H: 80 }),
          figDone: F.numline({ min: 0, max: 20, jumps: [{ from: aa, to: aa - bb, label: '-' + bb }], marks: [{ at: aa }] }),
          mode: 'input', answer: String(aa - bb), unit: '',
          sig: R.sig('n-addsub20', ['sub', aa, bb]),
          why: { lines: ['일의 자리끼리 빼요: ' + (aa % 10) + ' - ' + bb + ' = ' + (aa % 10 - bb), '그래서 ' + aa + ' - ' + bb + ' = ' + (aa - bb) + '이에요.'], tip: '수직선에서 왼쪽으로 가면 뺄셈이에요.' }
        };
      }
      if (kind === 'miss+') {
        var m1 = ri(rng, 2, 12), m2 = ri(rng, 1, Math.max(1, 20 - m1)), msum = m1 + m2;
        return {
          q: m1 + ' + □ = ' + msum + ' 일 때, □에 알맞은 수는?',
          fig: F.numline({ min: 0, max: 20, marks: [{ at: m1 }], jumps: [{ from: m1, to: msum, label: '+?' }], y: 44, H: 80 }),
          mode: 'input', answer: String(m2), unit: '',
          sig: R.sig('n-addsub20', ['miss+', m1, msum]),
          why: {
            lines: [m1 + '에서 ' + msum + '까지 몇 칸 더 가야 하는지 수직선으로 세어 보세요.',
              msum + ' - ' + m1 + ' = ' + m2 + ' 이므로 □는 ' + m2 + '이에요.'],
            tip: '더하는 수를 모를 때는 전체에서 이미 있는 수를 빼면 돼요.'
          }
        };
      }
      if (kind === 'miss-') {
        var s1 = ri(rng, 6, 20), s2 = ri(rng, 1, s1 - 1), lv = s1 - s2;
        return {
          q: s1 + ' - □ = ' + lv + ' 일 때, □에 알맞은 수는?',
          fig: F.numline({ min: 0, max: 20, marks: [{ at: s1 }], jumps: [{ from: s1, to: lv, label: '−?' }], y: 44, H: 80 }),
          mode: 'input', answer: String(s2), unit: '',
          sig: R.sig('n-addsub20', ['miss-', s1, lv]),
          why: {
            lines: [s1 + '에서 ' + lv + '까지 몇 칸 내려오는지 수직선으로 세어 보세요.',
              s1 + ' - ' + lv + ' = ' + s2 + ' 이므로 □는 ' + s2 + '이에요.'],
            tip: '빼는 수를 모를 때는 처음 수에서 남은 수를 빼요.'
          }
        };
      }
      var nm = pick(rng, ADDSUB_NAMES), it = pick(rng, ADDSUB_ITEMS);
      if (kind === 'story+') {
        var p1 = ri(rng, 3, 12), p2 = ri(rng, 2, Math.max(2, 20 - p1));
        return {
          q: R.josa(nm, '은', '는') + ' ' + it.item + ' ' + p1 + it.unit + R.josaOf(it.unit, '을', '를') + ' 가지고 있었어요. 친구에게서 ' + p2 + it.unit + R.josaOf(it.unit, '을', '를') + ' 더 받았어요. 모두 몇 ' + it.unit + '일까요?',
          fig: F.numline({ min: 0, max: 20, marks: [{ at: p1 }], y: 44, H: 80 }),
          figDone: F.numline({ min: 0, max: 20, jumps: [{ from: p1, to: p1 + p2, label: '+' + p2 }], marks: [{ at: p1 }] }),
          mode: 'input', answer: String(p1 + p2), unit: it.unit,
          sig: R.sig('n-addsub20', ['story+', p1, p2]),
          why: {
            lines: ['처음에 있던 ' + p1 + it.unit + '에 더 받은 ' + p2 + it.unit + '를 더해요.', p1 + ' + ' + p2 + ' = ' + (p1 + p2)],
            tip: '\"더 받았다\", \"모두\"가 나오면 덧셈이에요.'
          }
        };
      }
      var q1 = ri(rng, 6, 20), q2 = ri(rng, 1, q1 - 1);
      return {
        q: R.josa(nm, '은', '는') + ' ' + it.item + ' ' + q1 + it.unit + ' 중에서 ' + q2 + it.unit + R.josaOf(it.unit, '을', '를') + ' 동생에게 주었어요. 남은 것은 몇 ' + it.unit + '일까요?',
        fig: F.numline({ min: 0, max: 20, marks: [{ at: q1 }], y: 44, H: 80 }),
        figDone: F.numline({ min: 0, max: 20, jumps: [{ from: q1, to: q1 - q2, label: '-' + q2 }], marks: [{ at: q1 }] }),
        mode: 'input', answer: String(q1 - q2), unit: it.unit,
        sig: R.sig('n-addsub20', ['story-', q1, q2]),
        why: {
          lines: ['가지고 있던 ' + q1 + it.unit + '에서 준 ' + q2 + it.unit + '를 빼요.', q1 + ' - ' + q2 + ' = ' + (q1 - q2)],
          tip: '\"주었다\", \"남은 것\"이 나오면 뺄셈이에요.'
        }
      };
    }
  });

  C.push({
    id: 'n-carry', pillar: 'number', tier: 2, name: '받아올림 덧셈',
    make: function (rng, diff) {
      var a, b;
      do { a = ri(rng, diff >= 2 ? 25 : 12, 89); b = ri(rng, diff >= 2 ? 14 : 6, 49); }
      while (a % 10 + b % 10 < 10 || a + b > 99);
      var u = a % 10 + b % 10;
      return {
        q: a + ' + ' + b + ' 의 값은? 십 모형과 낱개 모형을 살펴보세요.',
        fig: F.blockSum(a, b, '+'),
        mode: 'input', answer: String(a + b), unit: '',
        sig: R.sig('n-carry', [a, b]),
        why: {
          lines: ['일의 자리: ' + (a % 10) + ' + ' + (b % 10) + ' = ' + u + '. 낱개가 10개를 넘으면 십 모형 1개로 묶어요.',
            '십의 자리: ' + Math.floor(a / 10) + ' + ' + Math.floor(b / 10) + ' + 1(올림) = ' + Math.floor((a + b) / 10),
            '그래서 ' + a + ' + ' + b + ' = ' + (a + b) + '이에요.'],
          tip: '낱개 10개 = 십 모형 1개, 이것이 받아올림의 원리예요.'
        }
      };
    }
  });

  C.push({
    id: 'n-borrow', pillar: 'number', tier: 2, name: '받아내림 뺄셈',
    make: function (rng, diff) {
      var a, b;
      do {
        a = 10 * ri(rng, 2, 9) + ri(rng, 1, 8);
        b = 10 * ri(rng, Math.max(1, Math.floor(a / 10) - 2), Math.floor(a / 10) - 1) + ri(rng, (a % 10) + 1, 9);
      } while (b >= a || b < 10);
      var res = a - b;
      return {
        q: a + ' - ' + b + ' 의 값은? 십 모형을 하나 풀어 보세요.',
        fig: F.blockSum(a, b, '−'),
        mode: 'input', answer: String(res), unit: '',
        sig: R.sig('n-borrow', [a, b]),
        why: {
          lines: ['일의 자리 ' + (a % 10) + '에서 ' + (b % 10) + '을 뺄 수 없어요. 십 모형 1개를 풀면 10개가 돼요.',
            (a % 10) + ' + 10 = ' + (a % 10 + 10) + ' 이므로 ' + (a % 10 + 10) + ' - ' + (b % 10) + ' = ' + (a % 10 + 10 - b % 10),
            '십의 자리는 하나 줄어서 ' + (Math.floor(a / 10) - 1) + ' - ' + Math.floor(b / 10) + ' = ' + (Math.floor(a / 10) - 1 - Math.floor(b / 10)),
            '그래서 ' + a + ' - ' + b + ' = ' + res + '이에요.'],
          tip: '십 모형 1개를 풀면 낱개 10개, 이것이 받아내림의 원리예요.'
        }
      };
    }
  });

  var GROUP_ITEMS = [
    { item: '사탕', unit: '개', box: '봉지' }, { item: '귤', unit: '개', box: '바구니' },
    { item: '초콜릿', unit: '개', box: '상자' }, { item: '공', unit: '개', box: '망' },
    { item: '딸기', unit: '개', box: '접시' }, { item: '연필', unit: '자루', box: '묶음' }
  ];

  C.push({
    id: 'n-multgroup', pillar: 'number', tier: 2, name: '곱셈의 뜻(묶어 세기)',
    make: function (rng, diff) {
      var per = ri(rng, 2, diff >= 1 ? 9 : 5), n = ri(rng, 2, diff >= 2 ? 9 : 4);
      var gi = pick(rng, GROUP_ITEMS);
      var sum = [];
      for (var i = 0; i < n; i++) sum.push(per);
      return {
        q: '한 ' + gi.box + '에 ' + gi.item + ' ' + per + gi.unit + '씩 ' + n + gi.box + R.josaOf(n + gi.box, '이', '가') + ' 있어요. 모두 몇 ' + gi.unit + '일까요?',
        fig: F.groups(n, per, { cols: Math.min(4, n) }),
        mode: 'input', answer: String(per * n), unit: gi.unit,
        sig: R.sig('n-multgroup', [per, n]),
        why: {
          lines: [per + gi.unit + '씩 ' + n + gi.box + R.josaOf(n + gi.box, '은', '는') + ' ' + sum.join(' + ') + '와 같아요.', '같은 수를 여러 번 더하는 것을 곱셈으로 ' + per + ' × ' + n + ' = ' + per * n + ' 이라고 써요.'],
          tip: '곱셈은 \"몇씩 몇 묶음\"을 빠르게 세는 방법이에요.'
        }
      };
    }
  });

  C.push({
    id: 'n-multarray', pillar: 'number', tier: 3, name: '곱셈구구(점 배열)',
    make: function (rng, diff) {
      var cols = ri(rng, 3, diff >= 2 ? 9 : 6), rows = ri(rng, 3, diff >= 2 ? 9 : 6);
      return {
        q: '가로 ' + cols + '칸, 세로 ' + rows + '줄로 점이 놓여 있어요. 점은 모두 몇 개일까요?',
        fig: F.dotArray(cols, rows),
        mode: 'input', answer: String(cols * rows), unit: '개',
        sig: R.sig('n-multarray', [cols, rows]),
        why: {
          lines: ['한 줄에 ' + cols + '개씩 ' + rows + '줄이에요.', cols + ' × ' + rows + ' = ' + cols * rows + ' (또는 ' + rows + ' × ' + cols + ')'],
          tip: '점 배열을 돌려 보면 ' + cols + '×' + rows + '와 ' + rows + '×' + cols + '가 같다는 것을 알 수 있어요.'
        }
      };
    }
  });

  var SHARE_ITEMS = [
    { item: '쿠키', unit: '개', plate: '접시' }, { item: '사탕', unit: '개', plate: '봉지' },
    { item: '귤', unit: '개', plate: '바구니' }, { item: '호두', unit: '개', plate: '그릇' },
    { item: '구슬', unit: '개', plate: '컵' }
  ];

  C.push({
    id: 'n-divshare', pillar: 'number', tier: 3, name: '똑같이 나누기',
    make: function (rng, diff) {
      var plates = ri(rng, 2, diff >= 2 ? 5 : 4), per = ri(rng, 2, diff >= 1 ? 7 : 5);
      var total = plates * per;
      var si = pick(rng, SHARE_ITEMS);
      return {
        q: si.item + ' ' + total + si.unit + R.josaOf(si.unit, '을', '를') + ' ' + plates + si.plate + '에 똑같이 나누어 담으면 한 ' + si.plate + '에 몇 ' + si.unit + '일까요?',
        fig: F.platesSetup(plates, total),
        figDone: F.plates(plates, per, 0),
        mode: 'input', answer: String(per), unit: si.unit,
        sig: R.sig('n-divshare', [total, plates]),
        why: {
          lines: [total + si.unit + R.josaOf(si.unit, '을', '를') + ' ' + plates + si.plate + '에 하나씩 돌아가며 담으면 ' + si.plate + '마다 ' + per + si.unit + '가 돼요.', total + ' ÷ ' + plates + ' = ' + per + ' — 이것이 나눗셈이에요.'],
          tip: '나눗셈은 \"똑같이 몇 묶음으로\" 또는 \"몇 개씩\"으로 나누는 것이에요.'
        }
      };
    }
  });

  C.push({
    id: 'n-divrem', pillar: 'number', tier: 3, name: '나머지가 있는 나눗셈',
    make: function (rng, diff) {
      var d = ri(rng, 3, 7), q = ri(rng, 2, diff >= 2 ? 8 : 5), r = ri(rng, 1, d - 1);
      var total = d * q + r;
      var correct = '몫 ' + q + ', 나머지 ' + r;
      var wrongs = [
        '몫 ' + q + ', 나머지 ' + (r + 1 < d ? r + 1 : r - 1),
        '몫 ' + (q + 1) + ', 나머지 ' + r,
        '몫 ' + Math.max(1, q - 1) + ', 나머지 ' + r,
        '몫 ' + q + ', 나머지 0',
        '몫 ' + (q + 2) + ', 나머지 ' + r,
        '몫 ' + q + ', 나머지 ' + (r + 2 < d ? r + 2 : r + 3)
      ];
      return {
        q: total + ' ÷ ' + d + ' 의 몫과 나머지는? (' + d + '개씩 묶어 보세요)',
        fig: remFig(q, d, r),
        mode: 'choice', answer: correct, choices: R.choices(rng, correct, wrongs),
        sig: R.sig('n-divrem', [total, d]),
        why: {
          lines: [total + '을 ' + d + '개씩 묶으면 ' + q + '묶음이 되고 ' + r + '개가 남아요.', '나머지는 나누는 수 ' + d + '보다 항상 작아야 해요. ( ' + r + ' < ' + d + ' )'],
          tip: '나머지가 나누는 수보다 크면 한 묶음을 더 만들 수 있다는 뜻이에요.'
        }
      };
    }
  });

  C.push({
    id: 'n-place', pillar: 'number', tier: 4, name: '자릿값과 큰 수',
    make: function (rng, diff) {
      var dig, num, target, pos;
      for (var tries = 0; tries < 60; tries++) {
        dig = [];
        for (var i = 0; i < 4; i++) dig.push(ri(rng, i === 0 ? 1 : 0, 9));
        num = dig.join('');
        pos = ri(rng, 1, 3);
        target = dig[pos];
        if (target === 0) continue;
        if (num.split('').filter(function (c) { return c === String(target); }).length > 1) continue;
        break;
      }
      var names = ['천', '백', '십', '일'];
      var vals = ['1000', '100', '10', '1'];
      var numFmt = Number(num).toLocaleString('en-US');
      var correct = String(target * Number(vals[pos]));
      var wrongs = [String(target), String(target * 10), String(target * 1000), String(target * 100)].filter(function (v) { return v !== correct; });
      return {
        q: numFmt + '에서 숫자 ' + R.josa(target, '이', '가') + ' 나타내는 값은?',
        fig: F.table(['자리', '천', '백', '십', '일'], [['숫자'].concat(dig)], { rowhead: true }),
        figDone: F.table(['자리'].concat(names), [['숫자'].concat(dig), ['값'].concat(vals)], { rowhead: true }),
        mode: 'choice', answer: correct, choices: R.choices(rng, correct, wrongs),
        sig: R.sig('n-place', [num, pos]),
        why: {
          lines: ['오른쪽부터 일, 십, 백, 천 자리예요.', R.josa(target, '은', '는') + ' ' + names[pos] + ' 자리에 있으므로 ' + target + ' × ' + vals[pos] + ' = ' + correct + '을 나타내요.'],
          tip: '같은 숫자라도 어느 자리에 있느냐에 따라 값이 달라져요.'
        }
      };
    }
  });

  C.push({
    id: 'n-order', pillar: 'number', tier: 4, name: '사칙혼합계산 순서',
    make: function (rng, diff) {
      var a = ri(rng, 2, 9), b = ri(rng, 2, 9), c = ri(rng, 2, 9), kind = ri(rng, 0, diff >= 1 ? 2 : 1);
      var q, res, lines, expr, exprPlain;
      if (kind === 0) {
        res = a + b * c; q = a + ' + ' + b + ' × ' + c;
        expr = '<span>' + a + '</span><span class="op">+</span><span class="hl">' + b + ' × ' + c + '</span>';
        exprPlain = '<span>' + a + '</span><span class="op">+</span><span>' + b + ' × ' + c + '</span>';
        lines = ['곱셈을 먼저 계산해요: ' + b + ' × ' + c + ' = ' + b * c, '그다음 더해요: ' + a + ' + ' + b * c + ' = ' + res];
      } else if (kind === 1) {
        res = a * b - c; q = a + ' × ' + b + ' - ' + c;
        expr = '<span class="hl">' + a + ' × ' + b + '</span><span class="op">−</span><span>' + c + '</span>';
        exprPlain = '<span>' + a + ' × ' + b + '</span><span class="op">−</span><span>' + c + '</span>';
        lines = ['곱셈을 먼저: ' + a + ' × ' + b + ' = ' + a * b, '그다음 빼요: ' + a * b + ' - ' + c + ' = ' + res];
      } else {
        res = (a + b) * c; q = '(' + a + ' + ' + b + ') × ' + c;
        expr = '<span class="hl">( ' + a + ' + ' + b + ' )</span><span class="op">×</span><span>' + c + '</span>';
        exprPlain = '<span>( ' + a + ' + ' + b + ' )</span><span class="op">×</span><span>' + c + '</span>';
        lines = ['괄호 안을 먼저 계산해요: ' + a + ' + ' + b + ' = ' + (a + b), '그다음 곱해요: ' + (a + b) + ' × ' + c + ' = ' + res];
      }
      return {
        q: q + ' 의 값은?',
        fig: '<div class="expr">' + exprPlain + '</div>',
        figDone: '<div class="expr">' + expr + '</div>',
        mode: 'input', answer: String(res), unit: '',
        sig: R.sig('n-order', [kind, a, b, c]),
        why: { lines: lines, tip: '괄호 → 곱셈·나눗셈 → 덧셈·뺄셈 순서로 계산해요.' }
      };
    }
  });

  C.push({
    id: 'n-divisor', pillar: 'number', tier: 5, name: '약수와 배수',
    make: function (rng, diff) {
      var rows = ri(rng, 3, 6), cols = ri(rng, 4, 8), n = rows * cols;
      if (diff >= 2) {
        var divs = [];
        for (var i = 1; i <= n; i++) if (n % i === 0) divs.push(i);
        var cnt = divs.length;
        return {
          q: n + '의 약수는 모두 몇 개일까요? (약수: ' + R.josa(n, '을', '를') + ' 나누어떨어지게 하는 수)',
          fig: F.tiles(rows, cols, { dim: true }),
          mode: 'input', answer: String(cnt), unit: '개',
          sig: R.sig('n-divisor', ['cnt', n]),
          why: { lines: ['짝을 지어 찾으면 빠뜨리지 않아요: ' + divs.slice(0, Math.ceil(cnt / 2)).map(function (d) { return d + '×' + (n / d); }).join(', '), '약수는 모두 ' + divs.join(', ') + ' 로 ' + cnt + '개예요.'], tip: '1과 자기 자신도 약수예요.' }
        };
      }
      var divisors = [], non = [];
      for (var k = 2; k < n; k++) { if (n % k === 0) divisors.push(k); else non.push(k); }
      var good = pick(rng, divisors);
      var bads = R.shuffle(rng, non).slice(0, 3);
      return {
        q: R.josa(n, '을', '를') + ' 똑같이 나눌 수 있는 수를 약수라고 해요. 다음 중 ' + n + '의 약수는?',
        fig: F.tiles(rows, cols),
        figDone: F.tiles(rows, cols, { dim: true }),
        mode: 'choice', answer: String(good), choices: R.choices(rng, good, bads),
        sig: R.sig('n-divisor', ['pick', n, good]),
        why: {
          lines: [n + ' ÷ ' + good + ' = ' + (n / good) + ' 이므로 ' + good + '은 ' + n + '의 약수예요.',
            '약수: ' + divisors.join(', ') + ' — 이 수들로는 똑같이 나눌 수 있어요.'],
          tip: '타일을 ' + rows + '줄 × ' + cols + '칸으로 놓을 수 있다는 것도 ' + n + '의 약수를 찾은 것이에요.'
        }
      };
    }
  });

  C.push({
    id: 'n-gcdlcm', pillar: 'number', tier: 5, name: '최대공약수·최소공배수',
    make: function (rng, diff) {
      var kind = rng() < 0.5 ? 'gcd' : 'lcm';
      var coprime = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7], [3, 7], [4, 7], [5, 6]];
      if (kind === 'gcd') {
        var pair = pick(rng, coprime), k = ri(rng, 2, 9);
        var ga = pair[0] * k, gb = pair[1] * k, gv = k;
        return {
          q: ga + '과 ' + gb + '의 최대공약수는 얼마일까요?',
          fig: F.commonBars(ga, gb),
          figDone: F.commonBars(ga, gb, gv),
          mode: 'input', answer: String(gv), unit: '',
          sig: R.sig('n-gcdlcm', ['gcd', ga, gb]),
          why: {
            lines: [ga + ' = ' + gv + ' × ' + pair[0] + ', ' + gb + ' = ' + gv + ' × ' + pair[1] + ' 으로 나눌 수 있어요.',
              '두 수를 모두 나누어떨어지게 하는 가장 큰 수가 최대공약수예요: ' + gv],
            tip: '공통인 약수 중 가장 큰 것이 최대공약수예요.'
          }
        };
      }
      var x = ri(rng, 2, 6), y = ri(rng, 2, 6);
      while (y === x) { y = ri(rng, 2, 7); }
      var l = R.lcm(x, y);
      return {
        q: x + '과 ' + y + '의 최소공배수는 얼마일까요?',
        fig: F.multiplesRows(x, y, l),
        figDone: F.multiplesRows(x, y, l, true),
        mode: 'input', answer: String(l), unit: '',
        sig: R.sig('n-gcdlcm', ['lcm', x, y]),
        why: {
          lines: [x + '의 배수: ' + Array.from({ length: 5 }, function (_, i) { return x * (i + 1); }).join(', ') + ' …',
            y + '의 배수: ' + Array.from({ length: 5 }, function (_, i) { return y * (i + 1); }).join(', ') + ' …',
            '처음으로 만나는 수가 최소공배수예요: ' + l],
          tip: '두 수를 나누어떨어지게 하는 가장 작은 수가 최소공배수예요.'
        }
      };
    }
  });

  g.MQ_CONCEPTS = (g.MQ_CONCEPTS || []).concat(C);
})(typeof window !== 'undefined' ? window : globalThis);
