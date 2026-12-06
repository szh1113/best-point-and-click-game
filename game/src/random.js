// The Gloaming Lantern — deterministic random numbers.
// Every decorative element (stars, moths, cobbles) is placed by this
// seeded generator, so every load of the game paints the same square.
(function (global) {
  'use strict';

  // mulberry32: small, fast, deterministic.
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeRng(seed) {
    var next = mulberry32(seed);
    return {
      next: next,
      range: function (lo, hi) { return lo + next() * (hi - lo); },
      int: function (lo, hi) { return Math.floor(lo + next() * (hi - lo + 1)); },
      pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
    };
  }

  global.GLOAM_RNG = { mulberry32: mulberry32, makeRng: makeRng };
})(typeof window !== 'undefined' ? window : globalThis);
