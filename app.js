/* app.js — screens, rendering, input, timer wiring */
(function () {
  'use strict';
  var E = new window.MQ_ENGINE({ store: window.localStorage, concepts: window.MQ_CONCEPTS });
  var PILLARS = window.MQ_ENGINE.PILLARS;
  var TIER = window.MQ_ENGINE.TIER_LABEL;
  var $ = function (id) { return document.getElementById(id); };

  var state = {
    tier: E.savedTier() || 3,
    weakMode: false,
    screen: 'home',
    entry: '',
    locked: false,
    timerId: null,
    warned: false
  };

  function show(name) {
    state.screen = name;
    ['home', 'play', 'result'].forEach(function (n) {
      $('screen-' + n).classList.toggle('on', n === name);
    });
    window.scrollTo(0, 0);
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ---------------- HOME ---------------- */
  function renderChips() {
    var h = '';
    for (var t = 1; t <= 7; t++) {
      h += '<button class="chip' + (t === state.tier ? ' on' : '') + '" data-t="' + t + '">' + TIER[t] + '</button>';
    }
    $('tier-chips').innerHTML = h;
    var hint;
    var saved = E.savedTier();
    if (saved && saved === state.tier) {
      var top = 0, topName = '';
      PILLARS.forEach(function (p) {
        var pr = E.pillarProgress(p.id);
        if (pr.bestTier > top) { top = pr.bestTier; topName = pr.bestConcept; }
      });
      hint = '지난번 흐름을 이어가요 · 지금 도달 ' + (top ? TIER[top] + ' · ' + topName : TIER[state.tier] + '부터');
    } else {
      hint = TIER[state.tier] + ' 개념부터 새로 시작해요';
    }
    $('tier-hint').textContent = hint;
  }

  function renderWeakButton() {
    var plan = E.weakPlan();
    var btn = $('btn-weak');
    if (!plan.length) { btn.hidden = true; return; }
    var names = plan.slice(0, 2).map(function (w) { return w.name; }).join(' · ');
    btn.hidden = false;
    btn.innerHTML = '약점 집중 모드 <span>' + esc(names) + (plan.length > 2 ? ' 외 ' + (plan.length - 2) : '') + '부터 다시</span>';
  }

  function renderHome() {
    renderChips();
    renderWeakButton();
    var total = E.totalSolved();
    var hist = E.history(3);
    var h = '';

    h += '<div class="big-stats">';
    h += '<div class="big"><b>' + total + '</b><span>누적 문제</span></div>';
    if (hist.length) {
      h += '<div class="big"><b>' + Math.round(hist[0].correct / Math.max(1, hist[0].solved) * 100) + '%</b><span>최근 정답률</span></div>';
      h += '<div class="big"><b>' + TIER[hist[0].reachedTier] + '</b><span>최근 도달</span></div>';
    } else {
      h += '<div class="big"><b>20분</b><span>한 번의 탐험</span></div>';
    }
    h += '</div>';

    h += '<div class="bars">';
    PILLARS.forEach(function (p) {
      var prog = E.pillarProgress(p.id);
      var rate = prog.stats.rate;
      var pct = rate === null ? 0 : Math.round(rate * 100);
      /* a domain with no record yet is shown as waiting until its grade */
      var waiting = prog.stats.a === 0 && p.minTier > state.tier;
      h += '<div class="bar-row p-' + p.id + (waiting ? ' locked' : '') + '">' +
        '<span class="bar-ico">' + (waiting ? '🔒' : p.emoji) + '</span>' +
        '<span class="bar-name">' + p.name + '</span>' +
        '<span class="bar-tier">' + (waiting ? TIER[p.minTier] + '부터' : TIER[prog.bestTier]) + '</span>' +
        '<span class="bar-track"><i style="width:' + (pct || 2) + '%"></i></span>' +
        '<span class="bar-pct">' + (waiting ? '–' : (rate === null ? '–' : pct + '%')) + '</span>' +
        '</div>';
    });
    h += '</div>';
    $('home-stats').innerHTML = h;

    var hh = '';
    if (!hist.length) {
      hh = '<p class="empty">아직 기록이 없어요. 첫 탐험을 시작해 보세요!</p>';
    } else {
      hh = '<div class="hist-list">' + hist.map(function (s) {
        var d = new Date(s.ts);
        var rate = Math.round(s.correct / Math.max(1, s.solved) * 100);
        return '<div class="hist-item"><span class="hi-date">' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + '</span>' +
          '<span class="hi-main">' + s.solved + '문제 · ' + rate + '%</span>' +
          '<span class="hi-tier">' + TIER[s.reachedTier] + '</span></div>';
      }).join('') + '</div>';
    }
    $('home-history').innerHTML = hh;
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------------- PLAY ---------------- */
  function startSession(weak) {
    if (weak) {
      E.loadLevels();
      if (!E.startWeak()) return;
      state.weakMode = true;
    } else {
      state.weakMode = false;
      if (state.tier !== E.savedTier()) E.setStartTier(state.tier);
      else E.loadLevels();
    }
    E.start(state.tier);
    state.entry = '';
    state.locked = false;
    state.warned = false;
    show('play');
    renderPillarStrip(E.play.current.pillar);
    renderProblem();
    startTimer();
  }

  function fmtClock(ms) {
    var s = Math.ceil(ms / 1000);
    return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  }

  function startTimer() {
    stopTimer();
    updateTimer();
    state.timerId = setInterval(updateTimer, 250);
  }
  function stopTimer() {
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = null;
  }
  function updateTimer() {
    if (!E.play || E.play.done) return;
    var rem = E.remaining();
    $('clock').textContent = fmtClock(rem);
    $('ruler-fill').style.width = Math.max(0, Math.min(100, rem / E.duration * 100)) + '%';
    $('clock').classList.toggle('urgent', rem <= 60000);
    if (rem <= 60000 && !state.warned && rem > 0) {
      state.warned = true;
      toast('⏳ 1분 남았어요');
    }
    if (rem <= 0) finishSession();
  }

  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    t.classList.add('on');
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('on'); t.hidden = true; }, 2200);
  }

  function renderPillarStrip(cur) {
    var h = '';
    PILLARS.forEach(function (p) {
      var prog = E.pillarProgress(p.id);
      var active = prog.active;
      var tierTxt = active ? TIER[prog.tier] : TIER[prog.minTier] + '부터';
      h += '<div class="strip-item p-' + p.id + (active ? '' : ' locked') + (p.id === cur ? ' on' : '') + '"' +
        ' aria-label="' + p.short + ' ' + (active ? TIER[prog.tier] : TIER[prog.minTier] + '부터 열려요') + '">' +
        '<span class="se">' + (active ? p.emoji : '🔒') + '</span>' +
        '<span class="sn">' + p.short + '</span>' +
        '<span class="st">' + tierTxt + '</span></div>';
    });
    $('pillar-strip').innerHTML = h;
  }

  function renderProblem() {
    var pr = E.play.current;
    state.entry = '';
    state.locked = false;
    $('q-badge').innerHTML = '<span class="dot p-' + pr.pillar + '"></span>' + TIER[pr.tier] + ' · ' + esc(pr.pillarName) + ' · ' + esc(pr.conceptName);
    $('q-count').textContent = (E.play.solved + 1) + '번째';
    $('q-text').innerHTML = pr.q;
    var touch = !!(pr.inter && window.MQ_INTER);
    $('q-fig').innerHTML = touch ? '' : (pr.fig || '');
    $('q-fig').hidden = touch || !pr.fig;
    renderAnswer(pr);
    renderPillarStrip(pr.pillar);
    renderLadder(pr);
    hideFeedback();
  }

  function renderLadder(pr) {
    var L = E.ladderOf(pr.pillar), pos = E.pstate[pr.pillar].pos;
    var h = '<div class="lad-head">' + pr.pillarEmoji + ' ' + esc(pr.pillarName) + ' 개념 사다리 <b>' + (pos + 1) + '/' + L.length + '</b></div><div class="lad-row">';
    L.forEach(function (c, i) {
      h += '<i class="' + (i < pos ? 'done' : '') + (i === pos ? ' now' : '') + '" aria-hidden="true"></i>';
    });
    h += '</div><div class="lad-foot">' + esc(L[Math.min(pos, L.length - 1)].name) +
      (L[pos + 1] ? ' → 다음 <b>' + esc(L[pos + 1].name) + '</b>' : ' · 이 영역의 끝까지 왔어요') + '</div>';
    $('ladder').innerHTML = h;
  }

  function renderAnswer(pr) {
    if (pr.inter && window.MQ_INTER) {
      $('q-answer').innerHTML = '';
      window.MQ_INTER.build(pr, $('q-answer'), { submit: submit });
      return;
    }
    var h = '';
    if (pr.mode === 'choice') {
      var long = pr.choices.some(function (c) { return String(c).length > 8; });
      h += '<div class="choices' + (long ? ' long' : '') + '">';
      pr.choices.forEach(function (c) {
        h += '<button class="choice" data-v="' + esc(c) + '">' + esc(c) + '</button>';
      });
      h += '</div>';
    } else {
      h += '<div class="keypad">' +
        '<div class="entry" id="entry"><span class="entry-val">' + (state.entry || '?') + '</span>' + (pr.unit ? '<span class="entry-unit">' + esc(pr.unit) + '</span>' : '') + '</div>' +
        '<div class="keys">' +
        [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button class="key" data-k="' + n + '">' + n + '</button>'; }).join('') +
        '<button class="key key-dot" data-k=".">.</button>' +
        '<button class="key" data-k="0">0</button>' +
        '<button class="key key-del" data-k="back" aria-label="지우기">⌫</button>' +
        '</div>' +
        '<button class="btn primary wide" id="btn-confirm" disabled>확인</button>' +
        '</div>';
    }
    $('q-answer').innerHTML = h;
  }

  function bindAnswerEvents() {
    $('q-answer').addEventListener('click', function (ev) {
      var t = ev.target.closest('button');
      if (!t) return;
      if (t.classList.contains('choice')) {
        if (state.locked) return;
        submit(t.getAttribute('data-v'));
        return;
      }
      if (t.classList.contains('key')) {
        if (state.locked) return;
        var k = t.getAttribute('data-k');
        if (k === 'back') state.entry = state.entry.slice(0, -1);
        else if (k === '.') { if (state.entry.indexOf('.') < 0 && state.entry.length) state.entry += '.'; }
        else if (state.entry.length < 7) state.entry += k;
        var v = $('entry').querySelector('.entry-val');
        v.textContent = state.entry || '?';
        v.classList.toggle('empty', !state.entry);
        $('btn-confirm').disabled = !state.entry || state.entry === '.';
        return;
      }
      if (t.id === 'btn-confirm') {
        if (state.locked || !state.entry) return;
        submit(state.entry);
      }
    });
  }

  var pending = null;

  function submit(value) {
    if (state.locked || !E.play || !E.play.current) return;
    state.locked = true;
    pending = E.answer(value);
    markAnswer(pending, value);
    showFeedback(pending);
    if (!pending.ok) {
      /* the next problem is the foundational one in the same pillar */
    }
  }

  function markAnswer(res, given) {
    var pr = E.play.current;
    if (pr.inter && window.MQ_INTER) { window.MQ_INTER.lock(); return; }
    var btns = $('q-answer').querySelectorAll('.choice');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i], v = b.getAttribute('data-v');
      b.disabled = true;
      if (v === String(pr.answer)) b.classList.add('right');
      else if (v === String(given)) b.classList.add('wrong');
    }
    if (pr.mode === 'input') {
      var e = $('entry');
      if (e) {
        e.classList.add(res.ok ? 'right' : 'wrong');
        var vv = e.querySelector('.entry-val');
        vv.textContent = given;
        vv.classList.remove('empty');
      }
      var c = $('btn-confirm');
      if (c) c.disabled = true;
    }
  }

  function showFeedback(res) {
    var pr = E.play.current;
    var ok = res.ok;
    var h = '';
    h += '<div class="fb-grip"></div>';
    h += '<div class="fb-head ' + (ok ? 'ok' : 'no') + '">' +
      '<span class="fb-mark">' + (ok ? '✓' : '!') + '</span>' +
      '<div><b>' + (ok ? '정답이에요!' : (res.skipped ? '괜찮아요, 같이 볼까요?' : '아쉬워요, 다시 볼까요?')) + '</b>' +
      '<span class="fb-sub">' + esc(pr.conceptName) + ' · ' + TIER[pr.tier] + '</span></div></div>';

    h += '<div class="fb-answer">' +
      (ok ? '' : '<div class="fb-line"><span>내 답</span><b>' + (res.skipped ? '모르겠어요' : esc(res.given || '–')) + '</b></div>') +
      '<div class="fb-line"><span>정답</span><b class="ans">' + esc(res.expected) + (pr.unit ? ' ' + esc(pr.unit) : '') + '</b></div>' +
      '</div>';

    if (res.opened && res.opened.length) {
      var openedNames = res.opened.map(function (id) {
        var pm = PILLARS.filter(function (x) { return x.id === id; })[0];
        return pm ? pm.short : '';
      }).join(' · ');
      h += '<div class="fb-step up open">🔓 ' + esc(openedNames) + ' 영역이 열렸어요! 이제 문제에 섞여 나와요.</div>';
      renderPillarStrip(E.play.current.pillar);
    }
    if (pr.figDone) h += '<div class="fb-fig">' + pr.figDone + '<div class="fb-fig-cap">완성된 그림</div></div>';
    if (!ok && res.msg) h += '<div class="fb-note">' + esc(res.msg) + '</div>';

    if (res.up) h += '<div class="fb-step up">🎉 두 문제 연속 정답! 한 단계 올라가요 → <b>' + esc(res.upTo) + '</b> (' + TIER[res.upTier] + ')</div>';
    else if (!ok) h += '<div class="fb-step down">그림으로 된 더 쉬운 문제부터 다시 쌓아 봐요 → <b>' + esc(res.downTo) + '</b></div>';
    else h += '<div class="fb-step keep">한 문제 더 맞히면 다음 개념으로 올라가요</div>';

    var why = pr.why || { lines: [], tip: '' };
    h += '<div class="why"><h4>왜 그럴까요?</h4><ul>' +
      (why.lines || []).map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>' +
      (why.tip ? '<p class="tip">💡 ' + why.tip + '</p>' : '') + '</div>';

    h += '<button class="btn primary wide" id="btn-next">' + (E.remaining() <= 0 ? '결과 보기' : '다음 문제') + '</button>';
    $('fb-body').innerHTML = h;
    $('feedback').hidden = false;
    void $('feedback').offsetHeight;
    requestAnimationFrame(function () { $('feedback').classList.add('on'); });
    $('btn-next').addEventListener('click', nextProblem);
  }

  function hideFeedback() {
    $('feedback').classList.remove('on');
    $('feedback').hidden = true;
  }

  function nextProblem() {
    hideFeedback();
    if (E.remaining() <= 0) { finishSession(); return; }
    E.next();
    renderProblem();
  }

  function skip() {
    if (state.locked || !E.play || !E.play.current) return;
    state.locked = true;
    pending = E.answer('', { skipped: true });
    markAnswer(pending, '');
    showFeedback(pending);
  }

  function finishSession() {
    if (!E.play) return;
    stopTimer();
    hideFeedback();
    $('pause-overlay').hidden = true;
    if (E.play.paused) E.resume();
    var sum = E.finish();
    renderResult(sum);
    show('result');
  }

  /* ---------------- RESULT ---------------- */
  function renderResult(sum) {
    var rate = Math.round(sum.rate * 100);
    var mins = Math.floor(sum.used / 60000), secs = Math.floor(sum.used % 60000 / 1000);
    var praise = sum.solved === 0 ? '다음엔 한 문제부터 시작해 봐요'
      : rate >= 85 ? '아주 좋아요!' : rate >= 60 ? '잘 하고 있어요' : '기초를 다지는 중이에요';
    var h = '';
    h += '<div class="res-top">';
    h += '<div class="res-kicker">20분 탐험 결과</div>';
    h += '<div class="res-tier"><span>도달 단계</span><b>' + TIER[sum.reachedTier] + '</b>' +
      (sum.reachedName ? '<em>' + esc(sum.reachedName) + '</em>' : '') + '</div>';
    h += '<div class="res-praise">' + praise + '</div>';
    h += '<div class="res-nums">' +
      '<div><b>' + sum.solved + '</b><span>푼 문제</span></div>' +
      '<div><b>' + sum.correct + '</b><span>맞은 문제</span></div>' +
      '<div><b>' + rate + '%</b><span>정답률</span></div>' +
      '<div><b>' + mins + ':' + pad(secs) + '</b><span>걸린 시간</span></div>' +
      '</div>';
    h += '</div>';
    $('result-head').innerHTML = h;

    var b = '';
    b += '<h3 class="sec-title">영역별 강·약점</h3><div class="pillar-cards">';
    PILLARS.forEach(function (p) {
      var s = sum.byPillar[p.id];
      var pr = s.rate === null ? '–' : Math.round(s.rate * 100) + '%';
      var advice, tone;
      if (s.a === 0 && !s.active) { advice = TIER[s.minTier] + '부터 열려요 · 지금은 ' + TIER[sum.startTier] + ' 문제만 풀어요'; tone = 'idle'; }
      else if (s.a === 0) { advice = '이번엔 만나지 못했어요 · ' + s.concept + '부터'; tone = 'idle'; }
      else if (s.rate < 0.5) { advice = '기초부터 다시: ' + s.concept; tone = 'weak'; }
      else if (s.rate < 0.8) { advice = '한 번 더 연습: ' + s.concept; tone = 'mid'; }
      else { advice = '다음 단계로: ' + s.bestConcept; tone = 'strong'; }
      b += '<div class="pcard p-' + p.id + ' ' + tone + (s.active ? '' : ' locked') + '">' +
        '<div class="pc-top"><span class="pc-ico">' + (s.active ? p.emoji : '🔒') + '</span><span class="pc-name">' + p.name + '</span><span class="pc-rate">' + pr + '</span></div>' +
        '<div class="pc-bar"><i style="width:' + (s.rate === null ? 2 : Math.max(3, s.rate * 100)) + '%"></i></div>' +
        '<div class="pc-meta">' + s.c + ' / ' + s.a + ' 문제 · ' + (s.active ? '도달 ' + TIER[s.tier] : TIER[s.minTier] + '부터') + '</div>' +
        '<div class="pc-advice">' + esc(advice) + '</div>' +
        '</div>';
    });
    b += '</div>';

    if (sum.review.length) {
      b += '<h3 class="sec-title">오답 노트 <small>' + sum.review.length + '문제</small></h3>';
      b += '<div class="review">';
      sum.review.forEach(function (it, i) {
        b += '<details class="rev-item"' + (i === 0 ? ' open' : '') + '>' +
          '<summary><span class="rev-badge p-' + it.pillar + '">' + TIER[it.tier] + '</span>' +
          '<span class="rev-name">' + esc(it.name) + '</span>' +
          '<span class="rev-q">' + stripTags(it.q).slice(0, 34) + '…</span></summary>' +
          '<div class="rev-body">' +
          (it.fig ? '<div class="rev-fig">' + it.fig + '</div>' : '') +
          '<p class="rev-ask">' + it.q + '</p>' +
          '<div class="fb-answer"><div class="fb-line"><span>내 답</span><b>' + (it.skipped ? '모르겠어요' : esc(it.given || '–')) + '</b></div>' +
          '<div class="fb-line"><span>정답</span><b class="ans">' + esc(it.expected) + '</b></div></div>' +
          '<div class="why"><h4>왜 그럴까요?</h4><ul>' + (it.why && it.why.lines ? it.why.lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') : '') + '</ul>' +
          (it.why && it.why.tip ? '<p class="tip">💡 ' + it.why.tip + '</p>' : '') + '</div>' +
          '</div></details>';
      });
      b += '</div>';
    } else if (sum.solved > 0) {
      b += '<div class="all-right">오답이 없어요. 오늘 만난 개념을 모두 맞혔어요! 🎉</div>';
    }

    var hist = E.history(5);
    if (hist.length) {
      b += '<h3 class="sec-title">최근 기록</h3><div class="hist-list">' + hist.map(function (s) {
        var d = new Date(s.ts);
        return '<div class="hist-item"><span class="hi-date">' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + '</span>' +
          '<span class="hi-main">' + s.solved + '문제 · ' + Math.round(s.correct / Math.max(1, s.solved) * 100) + '%</span>' +
          '<span class="hi-tier">' + TIER[s.reachedTier] + '</span></div>';
      }).join('') + '</div>';
    }

    b += '<div class="res-actions">' +
      '<button class="btn primary" id="btn-again">20분 더 하기</button>' +
      '<button class="btn ghost" id="btn-home">처음으로</button></div>';
    b += '<p class="res-foot">맞힌 문제가 2개 연속이면 다음 개념으로, 틀리면 그림 문제로 내려와요.</p>';

    $('result-main').innerHTML = b;
    $('btn-again').addEventListener('click', function () { startSession(false); });
    $('btn-home').addEventListener('click', function () { renderHome(); show('home'); });
  }

  function stripTags(s) { return String(s).replace(/<[^>]*>/g, ''); }

  /* ---------------- events ---------------- */
  $('tier-chips').addEventListener('click', function (ev) {
    var t = ev.target.closest('.chip');
    if (!t) return;
    state.tier = Number(t.getAttribute('data-t'));
    renderChips();
  });

  $('btn-start').addEventListener('click', function () { startSession(false); });
  $('btn-weak').addEventListener('click', function () { startSession(true); });
  $('btn-dontknow').addEventListener('click', skip);
  $('btn-finish').addEventListener('click', function () {
    if (!E.play) return;
    finishSession();
  });
  $('btn-pause').addEventListener('click', function () {
    if (!E.play || E.play.paused) return;
    E.pause();
    $('pause-overlay').hidden = false;
  });
  $('btn-resume').addEventListener('click', function () {
    E.resume();
    $('pause-overlay').hidden = true;
  });
  $('btn-quit').addEventListener('click', function () {
    $('pause-overlay').hidden = true;
    finishSession();
  });

  document.addEventListener('keydown', function (ev) {
    if (state.screen !== 'play' || state.locked) return;
    var pr = E.play && E.play.current;
    if (!pr) return;
    if (pr.mode === 'input') {
      if (/^[0-9]$/.test(ev.key) && state.entry.length < 7) {
        state.entry += ev.key;
        var v = $('entry').querySelector('.entry-val');
        v.textContent = state.entry; v.classList.remove('empty');
        $('btn-confirm').disabled = false;
        ev.preventDefault();
      } else if (ev.key === 'Backspace') {
        state.entry = state.entry.slice(0, -1);
        var v2 = $('entry').querySelector('.entry-val');
        v2.textContent = state.entry || '?';
        v2.classList.toggle('empty', !state.entry);
        $('btn-confirm').disabled = !state.entry;
        ev.preventDefault();
      } else if (ev.key === 'Enter' && state.entry) {
        submit(state.entry); ev.preventDefault();
      } else if (ev.key === '.') {
        if (state.entry.indexOf('.') < 0 && state.entry.length) {
          state.entry += '.';
          $('entry').querySelector('.entry-val').textContent = state.entry;
        }
        ev.preventDefault();
      }
    } else if (/^[1-4]$/.test(ev.key)) {
      var btns = $('q-answer').querySelectorAll('.choice');
      var idx = Number(ev.key) - 1;
      if (btns[idx]) submit(btns[idx].getAttribute('data-v'));
      ev.preventDefault();
    }
  });

  bindAnswerEvents();

  /* boot */
  renderHome();
  show('home');

  /* automation / verification hook */
  window.__mq = {
    engine: E,
    state: state,
    start: startSession,
    skip: skip,
    finish: finishSession,
    next: nextProblem,
    setDuration: function (ms) { E.duration = ms; },
    current: function () { return E.play && E.play.current; },
    submit: function (v) { if (E.play) submit(v); }
  };
})();
