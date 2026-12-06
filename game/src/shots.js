// The Gloaming Lantern — screenshot presets.
// ?shot=start  the opening: intro dialogue, key + flint in the satchel.
// ?shot=play   mid-game: door open, Tobin out, biscuit found, oil in hand.
// ?shot=puzzle the lantern oiled, fresh wick fitted, ready for a spark.
// ?shot=win    the lantern lit, moths spiralling, the ending banner.
// Each preset sets a fixed clock so the render is identical every run.
(function (global) {
  'use strict';

  var SHOTS = {
    start: { time: 2.0 },
    play: { time: 5.0 },
    puzzle: { time: 8.0 },
    win: { time: 12.0 },
  };

  function applyShot(game, name) {
    var preset = SHOTS[name];
    if (!preset) return false;
    game.time = preset.time;
    if (name === 'start') {
      // Fresh game already shows the intro dialogue.
    } else if (name === 'play') {
      game.flags.biscuitFound = true;
      game.addItem('mothBiscuit');
      game.flags.doorOpen = true;
      game.flags.oilGiven = true;
      game.addItem('oilCan');
      game.talkToTobin();
    } else if (name === 'puzzle') {
      game.flags.biscuitFound = true;
      game.flags.biscuitGiven = true;
      game.addItem('spareWick');
      game.flags.doorOpen = true;
      game.flags.oilGiven = true;
      game.addItem('oilCan');
      game.flags.wickFitted = true;
      game.flags.lanternOiled = true;
      game.removeItem('spareWick');
      game.removeItem('oilCan');
      game.dialogue = {
        speaker: 'Narrator',
        text: 'The lantern is oiled, the fresh wick fitted. It only needs a spark now.',
        choices: null,
      };
    } else if (name === 'win') {
      game.flags.biscuitFound = true;
      game.flags.biscuitGiven = true;
      game.flags.doorOpen = true;
      game.flags.oilGiven = true;
      game.flags.wickFitted = true;
      game.flags.lanternOiled = true;
      game.flags.lanternLit = true;
      game.flags.won = true;
      game.addItem('mothBiscuit');
      game.removeItem('mothBiscuit');
      game.dialogue = {
        speaker: 'Narrator',
        text: 'A spark catches. The Gloaming Lantern blazes to life, and the Silverwing moths spiral down through its golden light, safe at last.',
        choices: null,
      };
    }
    return true;
  }

  global.GLOAM_SHOTS = { applyShot: applyShot, SHOTS: SHOTS };
})(typeof window !== 'undefined' ? window : globalThis);
