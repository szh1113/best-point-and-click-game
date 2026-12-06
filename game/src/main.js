// The Gloaming Lantern — boot and render loop.
// Starts the game, applies an optional ?shot= preset for screenshots,
// and exposes the live game on window.__game for play-testing.
(function (global) {
  'use strict';

  var CFG = global.GLOAM_CONFIG;

  function boot() {
    var canvas = document.getElementById('game');
    var ctx = canvas.getContext('2d');
    canvas.width = CFG.width;
    canvas.height = CFG.height;

    var game = global.GLOAM_STATE.createGame();
    var ui = { hoverId: null, hoverSlot: -1, mouseX: 0, mouseY: 0, hintVisible: false };

    var params = new URLSearchParams(window.location.search);
    var shot = params.get('shot');
    var frozen = false;
    if (shot) {
      frozen = global.GLOAM_SHOTS.applyShot(game, shot);
      if (frozen) document.title = CFG.title + ' — shot: ' + shot;
    }

    global.GLOAM_INPUT.attachInput(canvas, game, ui, global.GLOAM_RENDER);

    var last = performance.now();
    function frame(now) {
      var dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!frozen) game.tick(dt);
      global.GLOAM_RENDER.render(ctx, game, ui);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    // Test hooks: window.__game and window.__shotDone for automation.
    global.__game = game;
    global.__ui = ui;
    if (frozen) global.__shotDone = true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
