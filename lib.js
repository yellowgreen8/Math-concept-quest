/* lib.js — tiny shared helpers (RNG, fractions, choice building) */
(function (g) {
  'use strict';
  var R = {};
  R.ri = function (rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); };
  R.pick = function (rng, arr) { return arr[Math.floor(rng() * arr.length)]; };
  R.shuffle = function (rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  R.mulberry32 = function (seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  R.gcd = function (a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; };
  R.lcm = function (a, b) { return a * b / R.gcd(a, b); };
  R.simplify = function (n, d) { var g = R.gcd(n, d); return [n / g, d / g]; };
  R.co = function (n, d) { return n + '/' + d; };
  R.norm = function (s) { return String(s).replace(/[\s,]/g, ''); };
  /* Korean particle that follows the last syllable's final consonant:
     R.josa('사과', '은', '는') → '사과는', R.josa('감', '은', '는') → '감은' */
  R.josa = function (word, withJong, withoutJong) {
    var s = String(word), last = s.charAt(s.length - 1), c = s.charCodeAt(s.length - 1), hasJong;
    if (c >= 0xAC00 && c <= 0xD7A3) hasJong = (c - 0xAC00) % 28 !== 0;
    else if (c >= 48 && c <= 57) hasJong = '13678'.indexOf(last) >= 0;
    else hasJong = true;
    return s + (hasJong ? withJong : withoutJong);
  };
  /* just the particle, for after a number + unit ("9장을", "2개를") */
  R.josaOf = function (word, withJong, withoutJong) {
    return R.josa(word, withJong, withoutJong).slice(String(word).length);
  };
  /* distinct choice list with the correct answer first, shuffled */
  R.choices = function (rng, correct, wrongs) {
    var out = [String(correct)];
    for (var i = 0; i < wrongs.length && out.length < 4; i++) {
      var w = String(wrongs[i]);
      if (out.indexOf(w) < 0) out.push(w);
    }
    return R.shuffle(rng, out);
  };
  /* a compact identity for a generated problem: the concept plus the numbers
     that make it the same problem when it comes round again.
     R.sig('n-addsub20', ['add', 8, 5]) → 'n-addsub20:add:8:5' */
  R.sig = function (cid, parts) {
    return cid + ':' + (parts || []).map(function (p) { return String(p); }).join(':');
  };
  g.MQ_R = R;
})(typeof window !== 'undefined' ? window : globalThis);
