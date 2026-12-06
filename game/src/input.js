// The Gloaming Lantern — mouse, keyboard and sound.
// Clicks resolve in this order: dialogue choices, inventory slots, then
// scene hotspots. Hovering a hotspot lights its outline and label.
(function (global) {
  'use strict';

  var CFG = global.GLOAM_CONFIG;

  function pointIn(r, x, y) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }

  function inventorySlotAt(game, x, y) {
    if (y < CFG.inventoryTop + 4 || y > CFG.inventoryTop + 70) return -1;
    for (var s = 0; s < game.inventory.length; s++) {
      var sx = 300 + s * 84;
      if (x >= sx && x <= sx + 64) return s;
    }
    return -1;
  }

  function hotspotAt(game, x, y) {
    var ids = Object.keys(CFG.hotspots);
    for (var k = 0; k < ids.length; k++) {
      var id = ids[k];
      if (id === 'tobin' && !game.flags.doorOpen) continue;
      if (pointIn(CFG.hotspots[id], x, y)) return id;
    }
    return null;
  }

  // Tiny WebAudio blips; no audio files are loaded.
  var audioCtx = null;
  function blip(game, freq, dur) {
    if (game.muted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.08, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + dur);
    } catch (e) {
      // Sound is garnish; never break the game over it.
    }
  }

  function attachInput(canvas, game, ui, render) {
    function canvasPos(ev) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: (ev.clientX - rect.left) * (CFG.width / rect.width),
        y: (ev.clientY - rect.top) * (CFG.height / rect.height),
      };
    }

    canvas.addEventListener('mousemove', function (ev) {
      var p = canvasPos(ev);
      ui.mouseX = p.x;
      ui.mouseY = p.y;
      var slot = inventorySlotAt(game, p.x, p.y);
      ui.hoverSlot = slot;
      ui.hoverId = (slot === -1) ? hotspotAt(game, p.x, p.y) : null;
      canvas.style.cursor = (slot !== -1 || ui.hoverId) ? 'pointer' : 'default';
    });

    canvas.addEventListener('mouseleave', function () {
      ui.hoverId = null;
      ui.hoverSlot = -1;
      canvas.style.cursor = 'default';
    });

    canvas.addEventListener('click', function (ev) {
      var p = canvasPos(ev);
      // 1. Dialogue choices first.
      if (game.dialogue && game.dialogue.choices) {
        var ctx = canvas.getContext('2d');
        render.choiceRects.ctx = ctx;
        ctx.font = 'bold 13px Georgia, serif';
        var rects = render.choiceRects(game);
        for (var r = 0; r < rects.length; r++) {
          if (pointIn(rects[r], p.x, p.y)) {
            game.choose(rects[r].label);
            blip(game, 660, 0.08);
            return;
          }
        }
      }
      // 2. Dialogue box: click dismisses it.
      if (game.dialogue && p.x >= 40 && p.x <= 1240 && p.y >= 308 && p.y <= 392) {
        game.dialogue = null;
        blip(game, 440, 0.05);
        return;
      }
      // 3. Inventory slots.
      var slot = inventorySlotAt(game, p.x, p.y);
      if (slot !== -1) {
        game.selectItem(game.inventory[slot]);
        blip(game, 520, 0.06);
        return;
      }
      // 4. Scene hotspots.
      var id = hotspotAt(game, p.x, p.y);
      if (id) {
        var before = game.flags.won;
        game.clickHotspot(id);
        blip(game, game.flags.won && !before ? 880 : 560, 0.09);
        return;
      }
      // 5. Empty space clears selection and dialogue.
      game.clickEmpty();
    });

    document.addEventListener('keydown', function (ev) {
      var k = ev.key.toLowerCase();
      if (k >= '1' && k <= '9') {
        var idx = Number(k) - 1;
        if (idx < game.inventory.length) {
          game.selectItem(game.inventory[idx]);
          blip(game, 520, 0.06);
        }
      } else if (k === 'escape') {
        game.clickEmpty();
      } else if (k === 'r') {
        game.newGame();
        blip(game, 440, 0.08);
      } else if (k === 'h') {
        ui.hintVisible = !ui.hintVisible;
      } else if (k === 'm') {
        game.muted = !game.muted;
      }
    });
  }

  global.GLOAM_INPUT = {
    attachInput: attachInput,
    hotspotAt: hotspotAt,
    inventorySlotAt: inventorySlotAt,
    pointIn: pointIn,
  };
})(typeof window !== 'undefined' ? window : globalThis);
