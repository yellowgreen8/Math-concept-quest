/* concepts-shape.js — 도형·측정·쌓기나무 (tier 2~6, 11 concepts) */
(function (g) {
  'use strict';
  var F = g.MQ_FIG, R = g.MQ_R;
  var C = [], ri = R.ri, pick = R.pick;

  C.push({
    id: 's-unit', pillar: 'shape', tier: 2, name: '길이 단위',
    make: function (rng, diff) {
      if (rng() < 0.55) {
        var cm = ri(rng, 2, 9);
        return {
          q: cm + 'cm는 몇 mm일까요? 자의 눈금을 살펴보세요.',
          fig: F.ruler(cm, 10),
          mode: 'input', answer: String(cm * 10), unit: 'mm',
          why: {
            lines: ['1cm는 10mm예요.', cm + 'cm = ' + cm + ' × 10 = ' + cm * 10 + 'mm'],
            tip: 'cm를 mm로 바꿀 때는 10을 곱해요. 반대로 mm를 cm로 바꿀 때는 10으로 나눠요.'
          }
        };
      }
      var m = ri(rng, 1, 4), c = ri(rng, 10, 90);
      return {
        q: m + 'm ' + c + 'cm는 몇 cm일까요?',
        fig: F.svg(300, 92, (function () {
          var s = '';
          s += F.rect(14, 16, 150, 26, 's2', 3) + F.txt(89, 34, '1m = 100cm', 'nm');
          s += F.rect(14, 52, 150, 26, 's1', 3) + F.txt(89, 70, c + 'cm', 'nm');
          s += F.txt(176, 40, m + 'm', 'dm', 'start');
          s += F.txt(176, 74, '+ ' + c + 'cm', 'dm', 'start');
          return s;
        })()),
        figDone: F.svg(300, 92, (function () {
          var s = '';
          s += F.rect(14, 16, 150, 26, 's2', 3) + F.txt(89, 34, '1m = 100cm', 'nm');
          s += F.rect(14, 52, 150, 26, 's1', 3) + F.txt(89, 70, c + 'cm', 'nm');
          s += F.txt(176, 40, m + 'm = ' + m * 100 + 'cm', 'dm', 'start');
          s += F.txt(176, 74, '+ ' + c + 'cm = ' + (m * 100 + c) + 'cm', 'dm', 'start');
          return s;
        })()),
        mode: 'input', answer: String(m * 100 + c), unit: 'cm',
        why: {
          lines: ['1m = 100cm예요.', m + 'm = ' + m * 100 + 'cm 이고, 여기에 ' + c + 'cm를 더하면 ' + (m * 100 + c) + 'cm 이에요.'],
          tip: 'm를 cm로 바꿀 때는 100을 곱해요.'
        }
      };
    }
  });

  C.push({
    id: 's-perimeter', pillar: 'shape', tier: 3, name: '직사각형의 둘레',
    make: function (rng, diff) {
      var w = ri(rng, 3, 8), h = ri(rng, 2, 6);
      while (h === w) h = ri(rng, 2, 6);
      return {
        q: '가로 ' + w + 'cm, 세로 ' + h + 'cm인 직사각형의 둘레는 몇 cm일까요?',
        fig: F.rectGrid(w, h, { mode: 'perimeter' }),
        mode: 'input', answer: String(2 * (w + h)), unit: 'cm',
        why: {
          lines: ['둘레는 가장자리를 한 바퀴 돈 길이예요.', '가로 ' + w + '가 2번, 세로 ' + h + '가 2번 있어요.',
            w + ' + ' + h + ' + ' + w + ' + ' + h + ' = ' + 2 * (w + h) + 'cm  (또는 (' + w + ' + ' + h + ') × 2)'],
          tip: '직사각형의 둘레 = (가로 + 세로) × 2'
        }
      };
    }
  });

  C.push({
    id: 's-rect-area', pillar: 'shape', tier: 3, name: '직사각형의 넓이',
    make: function (rng, diff) {
      var w = ri(rng, 3, 8), h = ri(rng, 2, 7);
      var cols = 10, rows = 8;
      if (rng() < 0.7) {
        var pm = {
          q: '한 칸이 1cm²인 모눈이에요. 넓이가 ' + (w * h) + 'cm²인 직사각형을 직접 그려 보세요.',
          fig: F.gridRect(cols, rows, 0, 0),
          figDone: F.gridRect(cols, rows, w, h),
          mode: 'touch', answer: String(w * h),
          inter: { type: 'rect', cols: cols, rows: rows, target: w * h, demo: { w: w, h: h } },
          check: null,
          why: {
            lines: ['1cm²짜리 정사각형이 몇 개 들어가는지 세어 보세요.', '가로 ' + w + '칸, 세로 ' + h + '줄로 그리면 ' + w + ' × ' + h + ' = ' + (w * h) + 'cm² 예요.',
              '가로와 세로를 바꾸어 그려도 (' + h + '×' + w + ') 넓이는 같아요.'],
            tip: '넓이는 가로 × 세로. 둘레와 헷갈리지 마세요!'
          }
        };
        pm.check = function (v) { return g.MQ_INTER.check(pm, v); };
        return pm;
      }
      return {
        q: '가로 ' + w + 'cm, 세로 ' + h + 'cm인 직사각형의 넓이는 몇 cm²일까요?',
        fig: F.rectGrid(w, h, { mode: 'area' }),
        mode: 'input', answer: String(w * h), unit: 'cm²',
        why: {
          lines: ['1cm²짜리 정사각형이 몇 개 들어가는지 세어 보세요.', '한 줄에 ' + w + '개씩 ' + h + '줄이에요.',
            w + ' × ' + h + ' = ' + w * h + 'cm²'],
          tip: '넓이는 가로 × 세로. 둘레와 헷갈리지 마세요!'
        }
      };
    }
  });

  C.push({
    id: 's-angle', pillar: 'shape', tier: 4, name: '각도 재기',
    make: function (rng, diff) {
      var deg = ri(rng, 3, 30) * 5;
      var kind = deg < 90 ? '예각' : deg === 90 ? '직각' : '둔각';
      if (diff >= 2 && rng() < 0.4) {
        var correct = kind;
        return {
          q: deg + '°는 어떤 각일까요?',
          fig: F.protractor(deg),
          figDone: F.protractor(deg, { done: true }),
          mode: 'choice', answer: correct, choices: R.shuffle(rng, ['예각', '직각', '둔각']),
          why: {
            lines: ['0°보다 크고 90°보다 작으면 예각, 90°면 직각, 90°보다 크고 180°보다 작으면 둔각이에요.', deg + '°는 ' + kind + '이에요.'],
            tip: '직각(90°)을 기준으로 생각하면 쉽게 구분할 수 있어요.'
          }
        };
      }
      return {
        q: '각도기로 잰 각은 몇 도일까요?',
        fig: F.protractor(deg),
        figDone: F.protractor(deg, { done: true }),
        mode: 'input', answer: String(deg), unit: '°',
        why: {
          lines: ['각도기의 0° 눈금을 한쪽 변에 맞춰요. 그 변과 색칠된 각의 다른 변 사이를 읽어요.',
            '두 변 사이에 색칠된 각이 재는 각이에요. 그 변이 가리키는 눈금을 읽으면 ' + deg + '°예요. (이 각은 ' + kind + ')'],
          tip: '각도기의 안쪽·바깥쪽 눈금 중 0에서 시작한 쪽을 읽어요.'
        }
      };
    }
  });

  C.push({
    id: 's-triangle', pillar: 'shape', tier: 4, name: '삼각형의 넓이',
    make: function (rng, diff) {
      var b = pick(rng, [4, 6, 8, 10, 12]), h = ri(rng, 3, 6);
      return {
        q: '밑변이 ' + b + 'cm, 높이가 ' + h + 'cm인 삼각형의 넓이는 몇 cm²일까요?',
        fig: F.triangle(b, h),
        mode: 'input', answer: String(b * h / 2), unit: 'cm²',
        why: {
          lines: ['같은 삼각형 두 개를 이어 붙이면 밑변 ' + b + 'cm, 높이 ' + h + 'cm인 직사각형이 돼요.',
            b + ' × ' + h + ' = ' + b * h + ' 이고, 삼각형은 그 절반이에요.',
            b + ' × ' + h + ' ÷ 2 = ' + b * h / 2 + 'cm²'],
          tip: '삼각형의 넓이 = 밑변 × 높이 ÷ 2'
        }
      };
    }
  });

  C.push({
    id: 's-cubes', pillar: 'shape', tier: 4, name: '쌓기나무',
    make: function (rng, diff) {
      var hts, total, tries = 0;
      do {
        hts = [];
        total = 0;
        for (var j = 0; j < 2; j++) {
          var row = [];
          for (var i = 0; i < 3; i++) { var v = ri(rng, 1, 3); row.push(v); total += v; }
          hts.push(row);
        }
      } while (total > 12 && ++tries < 30);
      return {
        q: '쌓기나무는 모두 몇 개일까요? (뒤에 가려진 것도 세어 보세요)',
        fig: F.isoCubes(hts),
        mode: 'input', answer: String(total), unit: '개',
        why: {
          lines: ['기둥(세로줄)마다 몇 층으로 쌓였는지 세어 더해요.',
            '층수를 모두 더하면 ' + total + '개예요.',
            '앞에서 볼 때 가려진 나무도 기둥의 높이 안에 들어 있어요.'],
          tip: '쌓기나무는 "기둥별 높이의 합"으로 세면 빠뜨리지 않아요.'
        }
      };
    }
  });

  C.push({
    id: 's-para', pillar: 'shape', tier: 5, name: '평행사변형의 넓이',
    make: function (rng, diff) {
      var b = ri(rng, 4, 8), h = ri(rng, 2, 6);
      return {
        q: '밑변이 ' + b + 'cm, 높이가 ' + h + 'cm인 평행사변형의 넓이는 몇 cm²일까요?',
        fig: F.para(b, h),
        mode: 'input', answer: String(b * h), unit: 'cm²',
        why: {
          lines: ['평행사변형의 한쪽 삼각형을 잘라 반대쪽에 붙이면 직사각형이 돼요.',
            '그래서 넓이는 밑변 × 높이예요.', b + ' × ' + h + ' = ' + b * h + 'cm²'],
          tip: '평행사변형의 넓이 = 밑변 × 높이 (빗변 길이가 아니에요!)'
        }
      };
    }
  });

  C.push({
    id: 's-trap', pillar: 'shape', tier: 5, name: '사다리꼴의 넓이',
    make: function (rng, diff) {
      var top = ri(rng, 2, 5), bot = top + ri(rng, 2, 4), h = ri(rng, 2, 6) * 2;
      return {
        q: '윗변 ' + top + 'cm, 아랫변 ' + bot + 'cm, 높이 ' + h + 'cm인 사다리꼴의 넓이는 몇 cm²일까요?',
        fig: F.trap(top, bot, h),
        mode: 'input', answer: String((top + bot) * h / 2), unit: 'cm²',
        why: {
          lines: ['같은 사다리꼴 두 개를 이어 붙이면 평행사변형이 돼요.',
            '그 평행사변형의 밑변은 (' + top + ' + ' + bot + ')cm, 높이는 ' + h + 'cm예요.',
            '(' + top + ' + ' + bot + ') × ' + h + ' ÷ 2 = ' + (top + bot) * h / 2 + 'cm²'],
          tip: '사다리꼴의 넓이 = (윗변 + 아랫변) × 높이 ÷ 2'
        }
      };
    }
  });

  C.push({
    id: 's-boxvol', pillar: 'shape', tier: 5, name: '직육면체의 부피',
    make: function (rng, diff) {
      var w = ri(rng, 2, 6), d = ri(rng, 2, 5), h = ri(rng, 2, 5);
      return {
        q: '가로 ' + w + 'cm, 세로 ' + d + 'cm, 높이 ' + h + 'cm인 직육면체의 부피는 몇 cm³일까요?',
        fig: F.isoBox(w, d, h),
        mode: 'input', answer: String(w * d * h), unit: 'cm³',
        why: {
          lines: ['1cm³짜리 작은 정육면체가 몇 개 들어가는지 생각해요.',
            '한 층에 ' + w + ' × ' + d + ' = ' + w * d + '개씩, ' + h + '층이에요.',
            w + ' × ' + d + ' × ' + h + ' = ' + w * d * h + 'cm³'],
          tip: '직육면체의 부피 = 가로 × 세로 × 높이'
        }
      };
    }
  });

  C.push({
    id: 's-boxsurface', pillar: 'shape', tier: 6, name: '직육면체의 겉넓이',
    make: function (rng, diff) {
      var w = ri(rng, 2, 6), d = ri(rng, 2, 5), h = ri(rng, 2, 5);
      var face1 = w * d, face2 = d * h, face3 = w * h;
      return {
        q: '가로 ' + w + 'cm, 세로 ' + d + 'cm, 높이 ' + h + 'cm인 직육면체의 겉넓이는 몇 cm²일까요?',
        fig: F.isoBox(w, d, h),
        mode: 'input', answer: String(2 * (face1 + face2 + face3)), unit: 'cm²',
        why: {
          lines: ['직육면체는 같은 면이 2개씩 3쌍 있어요.',
            '(' + w + '×' + d + ') + (' + d + '×' + h + ') + (' + w + '×' + h + ') = ' + face1 + ' + ' + face2 + ' + ' + face3,
            '이것의 2배가 겉넓이예요: ' + 2 * (face1 + face2 + face3) + 'cm²'],
          tip: '겉넓이는 겉을 모두 펼쳐 더한 넓이예요.'
        }
      };
    }
  });

  C.push({
    id: 's-circle', pillar: 'shape', tier: 6, name: '원주와 원의 넓이',
    make: function (rng, diff) {
      var r = ri(rng, 2, 10);
      var askArea = rng() < 0.5;
      if (askArea) {
        var a = Math.round(3.14 * r * r * 10) / 10;
        return {
          q: '반지름이 ' + r + 'cm인 원의 넓이는 몇 cm²일까요? (원주율 3.14)',
          fig: F.circle(r),
          mode: 'input', answer: String(a), unit: 'cm²',
          why: {
            lines: ['원의 넓이 = 반지름 × 반지름 × 원주율', r + ' × ' + r + ' × 3.14 = ' + a + 'cm²'],
            tip: '반지름이 아니라 지름을 주면 먼저 2로 나눠 반지름을 구해요.'
          }
        };
      }
      var c = Math.round(2 * 3.14 * r * 10) / 10;
      return {
        q: '반지름이 ' + r + 'cm인 원의 원주는 몇 cm일까요? (원주율 3.14)',
        fig: F.circle(r),
        mode: 'input', answer: String(c), unit: 'cm',
        why: {
          lines: ['원주는 원을 한 바퀴 돈 길이예요.', '지름 = ' + 2 * r + 'cm 이고, 원주 = 지름 × 원주율',
            '2 × 3.14 × ' + r + ' = ' + c + 'cm'],
          tip: '원주 = 지름 × 3.14 = 2 × 반지름 × 3.14'
        }
      };
    }
  });

  g.MQ_CONCEPTS = (g.MQ_CONCEPTS || []).concat(C);
})(typeof window !== 'undefined' ? window : globalThis);
