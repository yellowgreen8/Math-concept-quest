/* engine.js — adaptive ladder, scoring, storage, timer. No DOM here. */
(function (g) {
  'use strict';
  var R = g.MQ_R;

  /* minTier = the grade at which a domain first opens. A student whose
     reached tier is below it must not meet that domain's questions. */
  var PILLARS = [
    { id: 'number', name: '수와 연산', short: '연산', emoji: '🔢', minTier: 1 },
    { id: 'fraction', name: '분수·소수·비율', short: '분수', emoji: '🍕', minTier: 3 },
    { id: 'shape', name: '도형·측정', short: '도형', emoji: '📐', minTier: 2 },
    { id: 'graph', name: '그래프·함수', short: '그래프', emoji: '📈', minTier: 2 }
  ];
  var PILLAR_MIN = {};
  PILLARS.forEach(function (p) { PILLAR_MIN[p.id] = p.minTier; });

  var LADDER = {
    number: ['n-make10', 'n-addsub20', 'n-carry', 'n-borrow', 'n-multgroup', 'n-multarray',
      'n-divshare', 'n-divrem', 'n-place', 'n-order', 'n-divisor', 'n-gcdlcm'],
    fraction: ['f-meaning', 'f-types', 'f-compare-same', 'f-equiv', 'f-common', 'f-dec-place',
      'f-addsub', 'f-dec-addsub', 'f-mul', 'f-div', 'f-dec-muldiv', 'f-ratio', 'f-percent'],
    shape: ['s-unit', 's-perimeter', 's-rect-area', 's-angle', 's-triangle', 's-cubes',
      's-para', 's-trap', 's-boxvol', 's-boxsurface', 's-circle'],
    graph: ['g-pattern', 'g-table', 'g-bar', 'g-line', 'g-circle', 'g-coord',
      'g-proportion', 'g-inverse', 'g-funvalue', 'g-fungraph']
  };

  var TIER_LABEL = { 1: '초1', 2: '초2', 3: '초3', 4: '초4', 5: '초5', 6: '초6', 7: '중1 기초' };

  /* a question is redrawn while its signature is in the recent list, so the
     same numbers do not come back to back (or again after a reload) */
  var GEN_TRIES = 20;    /* draws before a repeat is allowed at all */
  var RECENT_MAX = 50;   /* signatures remembered, session and reloads alike */

  var K = {
    lvl: function (p) { return 'mq/lvl/' + p; },
    best: function (p) { return 'mq/best/' + p; },
    statA: function (id) { return 'mq/stat/' + id + '/a'; },
    statC: function (id) { return 'mq/stat/' + id + '/c'; },
    sess: function (ts) { return 'mq/sess/' + ts; },
    pref: 'mq/pref/tier',
    open: 'mq/open/tier',
    recent: 'mq/recent'
  };

  function Engine(opts) {
    opts = opts || {};
    this.store = opts.store;
    this.rng = opts.rng || Math.random;
    this.duration = opts.duration || 20 * 60 * 1000;
    this.concepts = opts.concepts || g.MQ_CONCEPTS || [];
    this.byId = {};
    var self = this;
    this.concepts.forEach(function (c) { self.byId[c.id] = c; });
    this.ladders = {};
    this.pstate = {};
    PILLARS.forEach(function (p) {
      self.ladders[p.id] = LADDER[p.id].map(function (id) { return self.byId[id]; }).filter(Boolean);
      self.pstate[p.id] = { pos: self.firstOfTier(p.id, 3), diff: 0, streak: 0 };
    });
    this.play = null;
    this.pendingPillar = null;
    /* the grade the student has reached: domains open as it rises */
    this.openTier = 1;
    this.weakPillars = {};
  }

  Engine.PILLARS = PILLARS;
  Engine.LADDER = LADDER;
  Engine.TIER_LABEL = TIER_LABEL;
  Engine.PILLAR_MIN = PILLAR_MIN;

  Engine.prototype.get = function (k) {
    try { return this.store.getItem(k); } catch (e) { return null; }
  };
  Engine.prototype.set = function (k, v) {
    try { this.store.setItem(k, String(v)); } catch (e) { }
  };
  Engine.prototype.del = function (k) {
    try { this.store.removeItem(k); } catch (e) { }
  };
  Engine.prototype.keys = function () {
    var out = [], i;
    try {
      for (i = 0; i < this.store.length; i++) out.push(this.store.key(i));
    } catch (e) { }
    return out;
  };

  /* ---------- recent problem signatures ---------- */
  Engine.prototype.recentList = function () {
    var out = [];
    try {
      var raw = JSON.parse(this.get(K.recent) || '[]');
      if (raw && raw.length) out = raw.filter(function (s) { return typeof s === 'string' && s; });
    } catch (e) { out = []; }
    return out.slice(-RECENT_MAX);
  };
  Engine.prototype.pushRecent = function (sig) {
    if (!sig) return;
    var list = this.recentList();
    list.push(sig);
    while (list.length > RECENT_MAX) list.shift();
    this.set(K.recent, JSON.stringify(list));
  };
  Engine.prototype.recentSigCount = function () { return this.recentList().length; };

  Engine.prototype.ladderOf = function (p) { return this.ladders[p] || []; };
  Engine.prototype.firstOfTier = function (p, tier) {
    var l = this.ladderOf(p), i;
    for (i = 0; i < l.length; i++) if (l[i].tier >= tier) return i;
    return l.length - 1;
  };

  /* ---------- persisted level ---------- */
  Engine.prototype.loadLevels = function () {
    var self = this;
    PILLARS.forEach(function (p) {
      var v = parseInt(self.get(K.lvl(p.id)), 10);
      var len = self.ladderOf(p.id).length;
      if (!isNaN(v) && v >= 0 && v < len) self.pstate[p.id].pos = v;
      self.pstate[p.id].diff = 0;
      self.pstate[p.id].streak = 0;
    });
    var o = parseInt(this.get(K.open), 10);
    if (isNaN(o) || o < 1) o = this.savedTier();
    if (isNaN(o) || o < 1) o = 3;
    this.openTier = Math.max(1, Math.min(7, o));
    this.weakPillars = {};
    this.syncOpenTier();
  };
  Engine.prototype.saveLevels = function () {
    var self = this;
    PILLARS.forEach(function (p) {
      var st = self.pstate[p.id];
      self.set(K.lvl(p.id), st.pos);
      var b = parseInt(self.get(K.best(p.id)), 10);
      if (isNaN(b) || st.pos > b) self.set(K.best(p.id), st.pos);
    });
  };
  Engine.prototype.setStartTier = function (tier) {
    var self = this;
    this.openTier = Math.max(1, Math.min(7, tier));
    this.weakPillars = {};
    PILLARS.forEach(function (p) {
      /* a domain that opens later is parked on its own first concept,
         but it stays out of the rotation until openTier reaches it */
      self.pstate[p.id].pos = self.firstOfTier(p.id, Math.max(tier, p.minTier));
      self.pstate[p.id].diff = Math.max(0, Math.min(2, tier - 3 >= 0 ? 1 : 0));
      self.pstate[p.id].streak = 0;
    });
    this.set(K.pref, tier);
    this.set(K.open, this.openTier);
    this.saveLevels();
  };

  /* ---------- grade gating ---------- */
  Engine.prototype.minTierOf = function (p) {
    return PILLAR_MIN[p] || 1;
  };
  Engine.prototype.isActive = function (p) {
    return this.openTier >= this.minTierOf(p) || !!(this.weakPillars && this.weakPillars[p]);
  };
  Engine.prototype.activePillars = function () {
    var self = this;
    return PILLARS.filter(function (p) { return self.isActive(p.id); });
  };
  Engine.prototype.pillarTier = function (p) {
    var l = this.ladderOf(p);
    if (!l.length) return this.openTier;
    var i = Math.max(0, Math.min(l.length - 1, this.pstate[p].pos));
    return l[i].tier;
  };
  /* raise the reached tier; returns the pillar ids that just opened */
  Engine.prototype.raiseOpenTier = function (tier) {
    var before = this.openTier, opened = [];
    if (!(tier > before)) return opened;
    this.openTier = Math.max(1, Math.min(7, tier));
    PILLARS.forEach(function (p) {
      if (p.minTier > before && p.minTier <= this.openTier) opened.push(p.id);
    }, this);
    this.set(K.open, this.openTier);
    return opened;
  };
  /* a resumed student keeps what their saved levels already reached */
  Engine.prototype.syncOpenTier = function () {
    var self = this, changed = true;
    while (changed) {
      changed = false;
      PILLARS.forEach(function (p) {
        if (p.minTier > self.openTier) return;
        var t = self.pillarTier(p.id);
        if (t > self.openTier) { self.openTier = Math.min(7, t); changed = true; }
      });
    }
  };
  Engine.prototype.savedTier = function () {
    var v = parseInt(this.get(K.pref), 10);
    return isNaN(v) ? 0 : v;
  };

  /* ---------- lifetime stats ---------- */
  Engine.prototype.conceptStat = function (id) {
    var a = parseInt(this.get(K.statA(id)), 10) || 0;
    var c = parseInt(this.get(K.statC(id)), 10) || 0;
    return { a: a, c: c, rate: a ? c / a : null };
  };
  Engine.prototype.recordStat = function (id, ok) {
    var s = this.conceptStat(id);
    this.set(K.statA(id), s.a + 1);
    if (ok) this.set(K.statC(id), s.c + 1);
  };
  Engine.prototype.pillarStats = function (p) {
    var self = this, a = 0, c = 0;
    this.ladderOf(p).forEach(function (con) {
      var s = self.conceptStat(con.id);
      a += s.a; c += s.c;
    });
    return { a: a, c: c, rate: a ? c / a : null };
  };
  Engine.prototype.pillarProgress = function (p) {
    var st = this.pstate[p];
    var best = parseInt(this.get(K.best(p)), 10);
    if (isNaN(best)) best = st.pos;
    var con = this.ladderOf(p)[st.pos];
    var bcon = this.ladderOf(p)[Math.max(0, Math.min(this.ladderOf(p).length - 1, best))];
    return {
      pos: st.pos, tier: con ? con.tier : 3, concept: con ? con.name : '',
      bestPos: best, bestTier: bcon ? bcon.tier : 3, bestConcept: bcon ? bcon.name : '',
      minTier: this.minTierOf(p), active: this.isActive(p), openTier: this.openTier,
      stats: this.pillarStats(p)
    };
  };

  /* ---------- weakness plan ---------- */
  Engine.prototype.weakPlan = function () {
    var self = this, weak = [];
    PILLARS.forEach(function (p) {
      var s = self.pillarStats(p.id);
      if (s.a >= 4 && s.rate !== null && s.rate < 0.7) {
        /* weakest concept in this pillar */
        var worst = null;
        self.ladderOf(p.id).forEach(function (con) {
          var cs = self.conceptStat(con.id);
          if (cs.a >= 2 && (cs.rate === null ? 1 : cs.rate) < 0.6) {
            if (!worst || cs.rate < worst.rate) worst = { con: con, rate: cs.rate, a: cs.a };
          }
        });
        weak.push({ pillar: p.id, name: p.name, rate: s.rate, worst: worst });
      }
    });
    weak.sort(function (a, b) { return a.rate - b.rate; });
    return weak;
  };
  Engine.prototype.startWeak = function () {
    var plan = this.weakPlan();
    if (!plan.length) return false;
    var self = this;
    this.weakPillars = {};
    plan.forEach(function (w) {
      var l = self.ladderOf(w.pillar);
      var idx = 0;
      if (w.worst) {
        idx = l.findIndex(function (c) { return c.id === w.worst.con.id; });
      } else {
        idx = Math.max(0, self.pstate[w.pillar].pos - 1);
      }
      self.pstate[w.pillar].pos = Math.max(0, Math.min(idx, l.length - 1));
      self.pstate[w.pillar].diff = 0;
      self.pstate[w.pillar].streak = 0;
      /* a recorded weakness is practice material whatever the grade */
      self.weakPillars[w.pillar] = 1;
    });
    this.saveLevels();
    this.pendingPillar = plan[0].pillar;
    return plan;
  };

  /* ---------- session ---------- */
  Engine.prototype.start = function (tier, now) {
    if (now === undefined || now === null) now = Date.now();
    var self = this;
    if (!this.openTier || tier > this.openTier) this.openTier = Math.max(1, Math.min(7, tier || this.openTier || 3));
    this.play = {
      startTs: now, pauseTotal: 0, paused: false, pausedAt: 0,
      solved: 0, correct: 0, items: [], forcePillar: null, current: null,
      byPillar: {}, done: false, startTier: tier, sigs: []
    };
    PILLARS.forEach(function (p) { self.play.byPillar[p.id] = { a: 0, c: 0 }; });
    this.play.forcePillar = this.pendingPillar || null;
    this.pendingPillar = null;
    this.next();
    return this.play.current;
  };

  Engine.prototype.pickPillar = function () {
    var self = this;
    var ids = this.activePillars().map(function (p) { return p.id; });
    if (!ids.length) ids = [PILLARS[0].id];
    ids.sort(function (a, b) {
      var aa = self.play.byPillar[a].a, ba = self.play.byPillar[b].a;
      if (aa !== ba) return aa - ba;
      var as = self.pillarStats(a), bs = self.pillarStats(b);
      /* an untried area is not a known weakness — it sits just below "doing well" */
      var ar = as.rate === null ? 0.7 : as.rate, br = bs.rate === null ? 0.7 : bs.rate;
      if (ar !== br) return ar - br;
      return self.pstate[a].pos - self.pstate[b].pos;
    });
    return ids[0];
  };

  /* one draw of the concept the student is on right now */
  Engine.prototype.buildProblem = function (pillar, con, st) {
    var pr = con.make(this.rng, st.diff);
    pr.conceptId = con.id;
    pr.conceptName = con.name;
    pr.pillar = pillar;
    pr.tier = con.tier;
    pr.difficulty = st.diff;
    var pm = PILLARS.filter(function (p) { return p.id === pillar; })[0];
    pr.pillarName = pm ? pm.name : '';
    pr.pillarEmoji = pm ? pm.emoji : '';
    pr.pos = st.pos;
    /* concepts name their own variants; anything else falls back to
       concept + mode + answer so a repeat is still caught */
    if (!pr.sig) pr.sig = con.id + ':' + (pr.mode || '') + ':' + String(pr.answer);
    return pr;
  };

  Engine.prototype.next = function () {
    if (!this.play) return null;
    var forced = this.play.forcePillar;
    var pillar = (forced && this.isActive(forced)) ? forced : this.pickPillar();
    this.play.forcePillar = null;
    var st = this.pstate[pillar];
    var ladder = this.ladderOf(pillar);
    var con = ladder[Math.max(0, Math.min(ladder.length - 1, st.pos))];
    /* every signature already served: earlier sessions first (they are the
       oldest), then this session in the order it happened */
    var sess = this.play.sigs || [];
    var past = this.recentList().filter(function (s) { return sess.indexOf(s) < 0; });
    var seen = past.concat(sess);
    var chosen = null, chosenIdx = Infinity, first = null;
    for (var t = 0; t < GEN_TRIES; t++) {
      var cand = this.buildProblem(pillar, con, st);
      if (!first) first = cand;
      var idx = seen.indexOf(cand.sig);
      if (idx < 0) { chosen = cand; break; }     /* never served: use it */
      /* every variant has been seen: take the one seen longest ago */
      if (idx < chosenIdx) { chosenIdx = idx; chosen = cand; }
    }
    if (!chosen) chosen = first || this.buildProblem(pillar, con, st);
    this.pushRecent(chosen.sig);
    if (this.play.sigs) this.play.sigs.push(chosen.sig);
    this.play.current = chosen;
    return chosen;
  };

  Engine.prototype.answer = function (value, opts) {
    opts = opts || {};
    var pr = this.play && this.play.current;
    if (!pr) return null;
    var ok = false, msg = '';
    if (!opts.skipped) {
      if (typeof pr.check === 'function') {
        var cr = pr.check(value);
        if (cr && typeof cr === 'object') { ok = !!cr.ok; msg = cr.msg || ''; }
        else ok = !!cr;
      } else if (pr.mode === 'choice') ok = String(value) === String(pr.answer);
      else ok = R.norm(value) === R.norm(pr.answer) && R.norm(value) !== '';
    }
    var given = (value && typeof value === 'object')
      ? String(value.label || (g.MQ_INTER && g.MQ_INTER.label ? g.MQ_INTER.label(pr, value) : ''))
      : String(value);
    var st = this.pstate[pr.pillar];
    var ladder = this.ladderOf(pr.pillar);
    var before = st.pos;
    var res = { ok: ok, expected: pr.answer, given: opts.skipped ? '' : given, skipped: !!opts.skipped, before: before, up: false, down: false, msg: msg, opened: [] };

    this.play.solved++;
    this.play.byPillar[pr.pillar].a++;
    if (ok) { this.play.correct++; this.play.byPillar[pr.pillar].c++; }
    this.recordStat(pr.conceptId, ok);

    if (ok) {
      st.streak++;
      st.diff = Math.min(2, st.diff + 1);
      if (st.streak >= 2 && st.pos < ladder.length - 1) {
        st.pos++; st.streak = 0; res.up = true;
        res.upTo = ladder[st.pos].name;
        res.upTier = ladder[st.pos].tier;
        res.opened = this.raiseOpenTier(ladder[st.pos].tier);
      }
    } else {
      st.streak = 0;
      st.diff = 0;
      if (st.pos > 0) { st.pos--; res.down = true; res.downTo = ladder[st.pos].name; }
      else { res.down = true; res.downTo = ladder[0].name; }
      this.play.forcePillar = pr.pillar;
    }
    res.after = st.pos;
    this.saveLevels();

    /* review record (figure kept only for a limited number of items) */
    var keepFig = !ok;
    var item = {
      conceptId: pr.conceptId, name: pr.conceptName, pillar: pr.pillar, pillarName: pr.pillarName,
      tier: pr.tier, q: pr.q, expected: pr.answer, given: opts.skipped ? '' : given,
      skipped: !!opts.skipped, ok: ok, fig: keepFig ? (pr.figDone || pr.fig) : null,
      why: pr.why, mode: pr.mode
    };
    this.play.items.push(item);
    return res;
  };

  Engine.prototype.elapsed = function (now) {
    var p = this.play;
    if (!p) return 0;
    if (now === undefined || now === null) now = Date.now();
    var base = p.paused ? p.pausedAt : now;
    return Math.max(0, Math.min(this.duration, base - p.startTs - p.pauseTotal));
  };
  Engine.prototype.remaining = function (now) {
    if (!this.play) return this.duration;
    if (now === undefined || now === null) now = Date.now();
    var p = this.play;
    var base = p.paused ? p.pausedAt : now;
    return Math.max(0, this.duration - (base - p.startTs - p.pauseTotal));
  };
  Engine.prototype.pause = function (now) {
    if (!this.play || this.play.paused) return;
    this.play.paused = true;
    this.play.pausedAt = (now === undefined || now === null) ? Date.now() : now;
  };
  Engine.prototype.resume = function (now) {
    if (!this.play || !this.play.paused) return;
    if (now === undefined || now === null) now = Date.now();
    this.play.pauseTotal += now - this.play.pausedAt;
    this.play.paused = false;
    this.play.pausedAt = 0;
  };

  /* ---------- results ---------- */
  Engine.prototype.summary = function (now) {
    var self = this, p = this.play;
    if (!p) return null;
    if (now === undefined || now === null) now = Date.now();
    var used = this.elapsed(now);
    var byPillar = {};
    PILLARS.forEach(function (pl) {
      var s = p.byPillar[pl.id];
      var prog = self.pillarProgress(pl.id);
      byPillar[pl.id] = {
        id: pl.id, name: pl.name, emoji: pl.emoji,
        a: s.a, c: s.c, rate: s.a ? s.c / s.a : null,
        tier: prog.tier, concept: prog.concept,
        bestTier: prog.bestTier, bestConcept: prog.bestConcept,
        minTier: prog.minTier, active: prog.active, practiced: prog.stats.a > 0,
        lifetime: prog.stats
      };
    });
    var reached = 0, reachedName = '';
    p.items.forEach(function (it) {
      if (it.ok && it.tier > reached) { reached = it.tier; reachedName = it.name; }
    });
    if (!reached) {
      PILLARS.forEach(function (pl) {
        if (!byPillar[pl.id].active) return;
        var t = byPillar[pl.id].tier;
        if (t > reached) { reached = t; reachedName = byPillar[pl.id].concept || ''; }
      });
    }
    var wrong = p.items.filter(function (it) { return !it.ok; });
    return {
      ts: p.startTs, used: used, solved: p.solved, correct: p.correct,
      rate: p.solved ? p.correct / p.solved : 0,
      byPillar: byPillar, reachedTier: reached, reachedName: reachedName,
      review: wrong, skippedCount: p.items.filter(function (it) { return it.skipped; }).length,
      startTier: p.startTier
    };
  };

  Engine.prototype.finish = function (now) {
    var sum = this.summary(now);
    if (!this.play) return sum;
    this.play.done = true;
    /* persist compact session record */
    var compact = {
      ts: sum.ts, used: sum.used, solved: sum.solved, correct: sum.correct,
      reachedTier: sum.reachedTier, reachedName: sum.reachedName,
      byTier: {}, review: sum.review.slice(0, 8).map(function (it) {
        return { name: it.name, q: it.q, expected: it.expected, given: it.given, skipped: it.skipped, tier: it.tier, why: it.why };
      })
    };
    PILLARS.forEach(function (p) {
      var b = sum.byPillar[p.id];
      compact.byTier[p.id] = { a: b.a, c: b.c, tier: b.tier, concept: b.concept };
    });
    if (sum.solved > 0) {
      this.set(K.sess(sum.ts), JSON.stringify(compact));
      this.pruneSessions(8);
    }
    return sum;
  };

  Engine.prototype.history = function (limit) {
    var self = this, out = [];
    this.keys().forEach(function (k) {
      if (k.indexOf('mq/sess/') === 0) {
        try {
          var o = JSON.parse(self.get(k));
          if (o && typeof o.ts === 'number') out.push(o);
        } catch (e) { }
      }
    });
    out.sort(function (a, b) { return b.ts - a.ts; });
    return out.slice(0, limit || 10);
  };

  Engine.prototype.pruneSessions = function (keep) {
    var h = this.history(100), self = this;
    h.slice(keep).forEach(function (s) { self.del(K.sess(s.ts)); });
  };

  Engine.prototype.totalSolved = function () {
    var self = this, n = 0;
    PILLARS.forEach(function (p) { n += self.pillarStats(p.id).a; });
    return n;
  };

  g.MQ_ENGINE = Engine;
})(typeof window !== 'undefined' ? window : globalThis);
