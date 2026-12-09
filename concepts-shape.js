/* concepts-shape.js — 도형·측정·쌓기나무 (tier 2~6, 11 concepts) */
(function (g) {
  'use strict';
  var F = g.MQ_FIG, R = g.MQ_R;
  var C = [], ri = R.ri, pick = R.pick;

  /* stacked strips for a unit conversion: the rule on top, the quantity below */
  function convFig(rows) {
    var W = 300, y = 10, s = '', i;
    for (i = 0; i < rows.length; i++) {
      var r = rows[i];
      s += F.rect(12, y, 148, 28, r.cls || 's2', 4);
      s += F.txt(86, y + 19, r.text, 'nm');
      if (r.note) s += F.txt(172, y + 19, r.note, 'dm', 'start');
      y += 36;
    }
    return F.svg(W, y + 4, s);
  }

  /* a ruler with something lying on it from 0 — the tip marks the length,
     but no length label is written, so the student reads the scale */
  function rulerReadFig(len, maxCm) {
    maxCm = maxCm || 10;
    var unit = 26, W = maxCm * unit + 30, H = 100, x0 = 16, y0 = 44, s = '', i;
    s += F.rect(x0, y0, maxCm * unit, 34, 's3', 3);
    for (i = 0; i <= maxCm * 10; i++) {
      var major = i % 10 === 0, mid = i % 5 === 0;
      s += F.line(x0 + i * unit / 10, y0, x0 + i * unit / 10, y0 + (major ? 16 : mid ? 11 : 7), 'ln th');
      if (major) s += F.txt(x0 + i * unit / 10, y0 + 30, String(i / 10), 'lb');
    }
    s += F.rect(x0, y0 - 16, len * unit, 10, 's1', 4);
    s += F.poly([[x0 + len * unit, y0 - 16], [x0 + len * unit + 9, y0 - 11], [x0 + len * unit, y0 - 6]], 'f1');
    return F.svg(W, H, s);
  }

  C.push({
    id: 's-unit', pillar: 'shape', tier: 2, name: '길이 단위',
    make: function (rng, diff) {
      var kind = pick(rng, diff >= 2
        ? ['cm2mm', 'mm2cm', 'm2cm', 'cm2m', 'cm+mm', 'm+cm', 'ruler']
        : diff >= 1
          ? ['cm2mm', 'mm2cm', 'm2cm', 'cm2m', 'cm+mm', 'ruler']
          : ['cm2mm', 'cm2mm', 'mm2cm', 'ruler']);

      if (kind === 'cm2mm') {
        var cm = ri(rng, 2, 9);
        return {
          q: cm + 'cm는 몇 mm일까요? 자의 눈금을 살펴보세요.',
          fig: F.ruler(cm, 10),
          mode: 'input', answer: String(cm * 10), unit: 'mm',
          sig: R.sig('s-unit', ['cm2mm', cm]),
          why: {
            lines: ['1cm는 10mm예요. 자의 작은 눈금 하나가 1mm예요.', cm + 'cm = ' + cm + ' × 10 = ' + cm * 10 + 'mm'],
            tip: 'cm를 mm로 바꿀 때는 10을 곱해요. 반대로 mm를 cm로 바꿀 때는 10으로 나눠요.'
          }
        };
      }

      if (kind === 'mm2cm') {
        var mm = ri(rng, 2, 9) * 10;
        return {
          q: mm + 'mm는 몇 cm일까요?',
          fig: convFig([
            { text: '1cm = 10mm', cls: 's3' },
            { text: mm + 'mm', cls: 's1', note: '10mm씩 묶으면 ?cm' }
          ]),
          mode: 'input', answer: String(mm / 10), unit: 'cm',
          sig: R.sig('s-unit', ['mm2cm', mm]),
          why: {
            lines: ['10mm가 모이면 1cm예요.', mm + ' ÷ 10 = ' + (mm / 10) + ' 이므로 ' + mm + 'mm = ' + (mm / 10) + 'cm'],
            tip: 'mm를 cm로 바꿀 때는 10으로 나눠요.'
          }
        };
      }

      if (kind === 'm2cm') {
        var m = ri(rng, 1, 5);
        return {
          q: m + 'm는 몇 cm일까요?',
          fig: convFig([
            { text: '1m = 100cm', cls: 's3' },
            { text: m + 'm', cls: 's1', note: '1m가 ' + m + '번' }
          ]),
          mode: 'input', answer: String(m * 100), unit: 'cm',
          sig: R.sig('s-unit', ['m2cm', m]),
          why: {
            lines: ['1m = 100cm예요.', m + 'm = ' + m + ' × 100 = ' + m * 100 + 'cm'],
            tip: 'm를 cm로 바꿀 때는 100을 곱해요.'
          }
        };
      }

      if (kind === 'cm2m') {
        var big = ri(rng, 2, 9) * 100;
        return {
          q: big + 'cm는 몇 m일까요?',
          fig: convFig([
            { text: '100cm = 1m', cls: 's3' },
            { text: big + 'cm', cls: 's1', note: '100cm씩 묶으면 ?m' }
          ]),
          mode: 'input', answer: String(big / 100), unit: 'm',
          sig: R.sig('s-unit', ['cm2m', big]),
          why: {
            lines: ['100cm가 모이면 1m예요.', big + ' ÷ 100 = ' + (big / 100) + ' 이므로 ' + big + 'cm = ' + (big / 100) + 'm'],
            tip: 'cm를 m로 바꿀 때는 100으로 나눠요.'
          }
        };
      }

      if (kind === 'cm+mm') {
        var a = ri(rng, 1, 9), b = ri(rng, 1, 9);
        return {
          q: a + 'cm ' + b + 'mm는 몇 mm일까요?',
          fig: convFig([
            { text: '1cm = 10mm', cls: 's3' },
            { text: a + 'cm = ' + (a * 10) + 'mm', cls: 's2', note: '+ ' + b + 'mm' }
          ]),
          mode: 'input', answer: String(a * 10 + b), unit: 'mm',
          sig: R.sig('s-unit', ['cm+mm', a, b]),
          why: {
            lines: [a + 'cm는 ' + a * 10 + 'mm예요.', a * 10 + ' + ' + b + ' = ' + (a * 10 + b) + ' 이므로 ' + a + 'cm ' + b + 'mm = ' + (a * 10 + b) + 'mm'],
            tip: 'cm 부분만 mm로 바꾸고, mm는 그대로 더해요.'
          }
        };
      }

      if (kind === 'm+cm') {
        var mm2 = ri(rng, 1, 4), cc = ri(rng, 10, 90);
        return {
          q: mm2 + 'm ' + cc + 'cm는 몇 cm일까요?',
          fig: F.svg(300, 92, (function () {
            var s = '';
            s += F.rect(14, 16, 150, 26, 's3', 3) + F.txt(89, 34, '1m = 100cm', 'nm');
            s += F.rect(14, 52, 150, 26, 's1', 3) + F.txt(89, 70, cc + 'cm', 'nm');
            s += F.txt(176, 40, mm2 + 'm', 'dm', 'start');
            s += F.txt(176, 74, '+ ' + cc + 'cm', 'dm', 'start');
            return s;
          })()),
          figDone: F.svg(300, 92, (function () {
            var s = '';
            s += F.rect(14, 16, 150, 26, 's3', 3) + F.txt(89, 34, '1m = 100cm', 'nm');
            s += F.rect(14, 52, 150, 26, 's1', 3) + F.txt(89, 70, cc + 'cm', 'nm');
            s += F.txt(176, 40, mm2 + 'm = ' + mm2 * 100 + 'cm', 'dm', 'start');
            s += F.txt(176, 74, '+ ' + cc + 'cm = ' + (mm2 * 100 + cc) + 'cm', 'dm', 'start');
            return s;
          })()),
          mode: 'input', answer: String(mm2 * 100 + cc), unit: 'cm',
          sig: R.sig('s-unit', ['m+cm', mm2, cc]),
          why: {
            lines: ['1m = 100cm예요.', mm2 + 'm = ' + mm2 * 100 + 'cm 이고, 여기에 ' + cc + 'cm를 더하면 ' + (mm2 * 100 + cc) + 'cm 이에요.'],
            tip: 'm를 cm로 바꿀 때는 100을 곱해요.'
          }
        };
      }

      /* ruler reading: only the object and the scale, no length label */
      var len = ri(rng, 3, 9);
      return {
        q: '연필이 자의 0에 맞춰져 있어요. 연필 끝이 가리키는 눈금은 몇 cm일까요?',
        fig: rulerReadFig(len, 10),
        figDone: F.ruler(len, 10),
        mode: 'input', answer: String(len), unit: 'cm',
        sig: R.sig('s-unit', ['ruler', len]),
        why: {
          lines: ['연필의 한쪽 끝을 자의 0 눈금에 맞춰요.', '반대쪽 끝이 가리키는 큰 눈금을 읽으면 ' + len + 'cm예요.'],
          tip: '길이는 0에서 시작해 반대쪽 끝이 가리키는 눈금을 읽어요.'
        }
      };
    }
  });

  C.push({
    id: 's-perimeter', pillar: 'shape', tier: 3, name: '직사각형의 둘레',
    make: function (rng, diff) {
      var w = ri(rng, 3, 9), h = ri(rng, 2, 7);
      while (h === w) h = ri(rng, 2, 7);
      return {
        q: '가로 ' + w + 'cm, 세로 ' + h + 'cm인 직사각형의 둘레는 몇 cm일까요?',
        fig: F.rectGrid(w, h, { mode: 'perimeter' }),
        mode: 'input', answer: String(2 * (w + h)), unit: 'cm',
        sig: R.sig('s-perimeter', [w, h]),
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
      var w = ri(rng, 3, 9), h = ri(rng, 2, 7);
      var cols = 10, rows = 8;
      if (rng() < 0.7) {
        var pm = {
          q: '한 칸이 1cm²인 모눈이에요. 넓이가 ' + (w * h) + 'cm²인 직사각형을 직접 그려 보세요.',
          fig: F.gridRect(cols, rows, 0, 0),
          figDone: F.gridRect(cols, rows, w, h),
          mode: 'touch', answer: String(w * h),
          inter: { type: 'rect', cols: cols, rows: rows, target: w * h, demo: { w: w, h: h } },
          check: null,
          sig: R.sig('s-rect-area', ['draw', w, h]),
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
        sig: R.sig('s-rect-area', ['calc', w, h]),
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
          sig: R.sig('s-angle', ['kind', deg]),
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
        sig: R.sig('s-angle', ['read', deg]),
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
      var b = pick(rng, [4, 5, 6, 8, 10, 12]), h = ri(rng, 3, 8);
      return {
        q: '밑변이 ' + b + 'cm, 높이가 ' + h + 'cm인 삼각형의 넓이는 몇 cm²일까요?',
        fig: F.triangle(b, h),
        mode: 'input', answer: String(b * h / 2), unit: 'cm²',
        sig: R.sig('s-triangle', [b, h]),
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
        sig: R.sig('s-cubes', [hts[0].join(''), hts[1].join('')]),
        why: {
          lines: ['기둥(세로줄)마다 몇 층으로 쌓였는지 세어 더해요.',
            '층수를 모두 더하면 ' + total + '개예요.',
            '앞에서 볼 때 가려진 나무도 기둥의 높이 안에 들어 있어요.'],
          tip: '쌓기나무는 \"기둥별 높이의 합\"으로 세면 빠뜨리지 않아요.'
        }
      };
    }
  });

  C.push({
    id: 's-para', pillar: 'shape', tier: 5, name: '평행사변형의 넓이',
    make: function (rng, diff) {
      var b = ri(rng, 3, 9), h = ri(rng, 2, 7);
      return {
        q: '밑변이 ' + b + 'cm, 높이가 ' + h + 'cm인 평행사변형의 넓이는 몇 cm²일까요?',
        fig: F.para(b, h),
        mode: 'input', answer: String(b * h), unit: 'cm²',
        sig: R.sig('s-para', [b, h]),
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
        sig: R.sig('s-trap', [top, bot, h]),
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
      var w = ri(rng, 2, 7), d = ri(rng, 2, 6), h = ri(rng, 2, 6);
      return {
        q: '가로 ' + w + 'cm, 세로 ' + d + 'cm, 높이 ' + h + 'cm인 직육면체의 부피는 몇 cm³일까요?',
        fig: F.isoBox(w, d, h),
        mode: 'input', answer: String(w * d * h), unit: 'cm³',
        sig: R.sig('s-boxvol', [w, d, h]),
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
      var w = ri(rng, 2, 7), d = ri(rng, 2, 6), h = ri(rng, 2, 6);
      var face1 = w * d, face2 = d * h, face3 = w * h;
      return {
        q: '가로 ' + w + 'cm, 세로 ' + d + 'cm, 높이 ' + h + 'cm인 직육면체의 겉넓이는 몇 cm²일까요?',
        fig: F.isoBox(w, d, h),
        mode: 'input', answer: String(2 * (face1 + face2 + face3)), unit: 'cm²',
        sig: R.sig('s-boxsurface', [w, d, h]),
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
      var r = ri(rng, 2, 12);
      var roll = rng();
      var askArea = roll < 0.42;
      var byDiameter = !askArea && diff >= 1 && roll > 0.78;
      if (askArea) {
        var a = Math.round(3.14 * r * r * 10) / 10;
        return {
          q: '반지름이 ' + r + 'cm인 원의 넓이는 몇 cm²일까요? (원주율 3.14)',
          fig: F.circle(r),
          mode: 'input', answer: String(a), unit: 'cm²',
          sig: R.sig('s-circle', ['area', r]),
          why: {
            lines: ['원의 넓이 = 반지름 × 반지름 × 원주율', r + ' × ' + r + ' × 3.14 = ' + a + 'cm²'],
            tip: '반지름이 아니라 지름을 주면 먼저 2로 나눠 반지름을 구해요.'
          }
        };
      }
      if (byDiameter) {
        var c2 = Math.round(2 * r * 3.14 * 10) / 10;
        return {
          q: '지름이 ' + 2 * r + 'cm인 원의 원주는 몇 cm일까요? (원주율 3.14)',
          fig: F.circle(r),
          mode: 'input', answer: String(c2), unit: 'cm',
          sig: R.sig('s-circle', ['circ-d', r]),
          why: {
            lines: ['원주 = 지름 × 원주율이에요.', '지름이 ' + 2 * r + 'cm이므로 ' + 2 * r + ' × 3.14 = ' + c2 + 'cm'],
            tip: '지름이 주어지면 반지름으로 바꾸지 않고 바로 지름 × 3.14로 계산해요.'
          }
        };
      }
      var c = Math.round(2 * 3.14 * r * 10) / 10;
      return {
        q: '반지름이 ' + r + 'cm인 원의 원주는 몇 cm일까요? (원주율 3.14)',
        fig: F.circle(r),
        mode: 'input', answer: String(c), unit: 'cm',
        sig: R.sig('s-circle', ['circ', r]),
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
