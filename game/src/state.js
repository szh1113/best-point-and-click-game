// The Gloaming Lantern — game state, puzzle logic and dialogue.
// My own implementation: a Game object with a dialogue queue, clickable
// dialogue choices, an event log and a hint line. The puzzle chain was
// designed with a cross-check draft (see session notes) and reviewed for
// soft-locks: every step has a way forward, and the spare wick is a bonus
// that brightens the ending rather than a gate.
(function (global) {
  'use strict';

  var CFG = global.GLOAM_CONFIG;

  var INTRO_TEXT = 'Dusk settles over Brindlewick. The Gloaming Lantern stands dark, ' +
    'and the Silverwing moths will pass at moonrise. Pippa must light it.';

  function createGame() {
    var game = {
      flags: {
        biscuitFound: false,
        doorOpen: false,
        biscuitGiven: false,
        wickFitted: false,
        oilGiven: false,
        lanternOiled: false,
        lanternLit: false,
        won: false,
      },
      inventory: ['brassKey', 'flintStriker'],
      selectedId: null,
      dialogue: null,
      log: [],
      time: 0,
      moves: 0,
      muted: false,
    };

    function note(text) {
      game.log.push(text);
      if (game.log.length > 40) game.log.shift();
    }

    function hasItem(id) {
      return game.inventory.indexOf(id) !== -1;
    }

    function addItem(id) {
      if (!hasItem(id)) {
        game.inventory.push(id);
        note('Picked up: ' + CFG.items[id].name + '.');
      }
    }

    function removeItem(id) {
      var i = game.inventory.indexOf(id);
      if (i !== -1) game.inventory.splice(i, 1);
      if (game.selectedId === id) game.selectedId = null;
    }

    function say(speaker, text, choices) {
      game.dialogue = { speaker: speaker, text: text, choices: choices || null };
      return game.dialogue;
    }

    function narrator(text) {
      return say('Narrator', text);
    }

    // -- inventory -------------------------------------------------------
    game.hasItem = hasItem;
    game.addItem = addItem;
    game.removeItem = removeItem;

    game.selectItem = function (id) {
      if (!hasItem(id)) return null;
      game.selectedId = (game.selectedId === id) ? null : id;
      return game.selectedId;
    };

    game.itemAt = function (slotIndex) {
      return game.inventory[slotIndex] || null;
    };

    // -- dialogue choices --------------------------------------------------
    game.choose = function (label) {
      if (!game.dialogue || !game.dialogue.choices) return game.dialogue;
      game.moves += 1;
      if (label === 'Ask about the oil') return askAboutOil();
      if (label === 'Ask about the wick') return askAboutWick();
      if (label === 'Say goodnight') {
        return say('Old Tobin', '\u201CGoodnight, Pippa. Mind the moths.\u201D');
      }
      return game.dialogue;
    };

    function tobinChoices() {
      var choices = ['Ask about the oil'];
      if (hasItem('spareWick')) choices.push('Ask about the wick');
      choices.push('Say goodnight');
      return choices;
    }

    function askAboutOil() {
      if (!game.flags.doorOpen) return narrator('The teashop door is locked.');
      if (!game.flags.oilGiven) {
        game.flags.oilGiven = true;
        addItem('oilCan');
        note('Old Tobin gave Pippa the oil can.');
        return say('Old Tobin',
          '\u201CHere \u2014 take this oil can. The Gloaming Lantern must be fed ' +
          'before it can shine. Mind the wick; a dry one drinks slow.\u201D',
          tobinChoices());
      }
      return say('Old Tobin',
        '\u201CYou already have the oil, Pippa. Hurry \u2014 the moths are near!\u201D',
        tobinChoices());
    }

    function askAboutWick() {
      return say('Old Tobin',
        '\u201CA fresh wick burns brighter and steadier. Fit it in the lantern ' +
        'before the oil, if you like. The old one will do in a pinch.\u201D',
        tobinChoices());
    }

    game.talkToTobin = function () {
      if (!game.flags.doorOpen) return narrator('The teashop door is locked. Old Tobin is inside.');
      game.moves += 1;
      // The biscuit gift: Tobin remembers kindness, and rewards it.
      if (hasItem('mothBiscuit') && !game.flags.biscuitGiven) {
        removeItem('mothBiscuit');
        game.flags.biscuitGiven = true;
        addItem('spareWick');
        note('Pippa gave Tobin the moth biscuit; he gave her a spare wick.');
        return say('Old Tobin',
          '\u201CA moth biscuit! How thoughtful, Pippa. Take this spare wick for ' +
          'your trouble \u2014 a fresh wick burns brighter than the old one.\u201D',
          tobinChoices());
      }
      if (game.flags.biscuitGiven) {
        return say('Old Tobin',
          '\u201CThat biscuit was very kind of you, Pippa. What can I do for you?\u201D',
          tobinChoices());
      }
      return say('Old Tobin',
        '\u201CGood evening, Pippa. What can I do for you?\u201D',
        tobinChoices());
    };

    // -- item use ----------------------------------------------------------
    game.useItemOn = function (itemId, hotspotId) {
      game.moves += 1;
      if (!hasItem(itemId)) return narrator('You don\u2019t have that.');
      if (hotspotId === 'teashopDoor' && itemId === 'brassKey') {
        if (game.flags.doorOpen) return narrator('The teashop door is already open.');
        game.flags.doorOpen = true;
        note('Pippa unlocked the teashop door.');
        return say('Narrator',
          'The brass key turns. The teashop door swings open, and Old Tobin ' +
          'appears in the warm doorway.', null);
      }
      if (hotspotId === 'lanternPost' && itemId === 'spareWick') {
        if (game.flags.wickFitted) return narrator('The fresh wick is already fitted.');
        if (game.flags.lanternOiled) return narrator('The lantern is already oiled; the old wick will have to do.');
        game.flags.wickFitted = true;
        note('Pippa fitted the spare wick.');
        return narrator('Pippa fits the fresh wick into the lantern. It sits snug and ready.');
      }
      if (hotspotId === 'lanternPost' && itemId === 'oilCan') {
        if (game.flags.lanternOiled) return narrator('The lantern already has oil.');
        game.flags.lanternOiled = true;
        note('Pippa oiled the lantern.');
        return narrator('Pippa pours oil into the lantern. The wick drinks it in, dark and ready.');
      }
      if (hotspotId === 'lanternPost' && itemId === 'flintStriker') {
        if (!game.flags.lanternOiled) {
          return narrator('The lantern needs oil before a spark will catch. Ask Old Tobin about oil.');
        }
        if (game.flags.lanternLit) return narrator('The Gloaming Lantern is already shining.');
        game.flags.lanternLit = true;
        game.flags.won = true;
        game.selectedId = null;
        note('Pippa lit the Gloaming Lantern.');
        return say('Narrator',
          'A spark catches. The Gloaming Lantern blazes to life, and the ' +
          'Silverwing moths spiral down through its golden light, safe at last.',
          null);
      }
      if (hotspotId === 'tobin') {
        return narrator('That is for the lantern, not for Tobin.');
      }
      return narrator('That doesn\u2019t seem to help here.');
    };

    // -- hotspot clicks ------------------------------------------------------
    game.clickHotspot = function (id) {
      game.moves += 1;
      if (game.flags.won && id !== 'lanternPost') {
        return narrator('The lantern shines. Brindlewick glows again.');
      }
      switch (id) {
        case 'flowerpot': {
          if (game.flags.biscuitFound) return narrator('The flowerpot is empty now, save for damp soil.');
          game.flags.biscuitFound = true;
          addItem('mothBiscuit');
          note('Pippa found a moth biscuit under the flowerpot.');
          return narrator('Tucked beneath the flowerpot: a moth biscuit, honeyed and ' +
            'shaped like a moth. Old Tobin\u2019s favourite.');
        }
        case 'teashopDoor': {
          if (game.flags.doorOpen) return game.talkToTobin();
          if (game.selectedId === 'brassKey') return game.useItemOn('brassKey', 'teashopDoor');
          return narrator('The teashop door is locked. A brass key might open it.');
        }
        case 'tobin': {
          if (!game.flags.doorOpen) return narrator('Nobody is at the door.');
          if (game.selectedId) return game.useItemOn(game.selectedId, 'tobin');
          return game.talkToTobin();
        }
        case 'lanternPost': {
          if (game.selectedId) return game.useItemOn(game.selectedId, 'lanternPost');
          if (game.flags.lanternLit) return narrator('The Gloaming Lantern burns bright and steady.');
          if (game.flags.lanternOiled) return narrator('The lantern is oiled. It only needs a spark now.');
          if (game.flags.wickFitted) return narrator('The fresh wick waits, dry. It needs oil first.');
          return narrator('The Gloaming Lantern stands dark. Its old wick is dry as dust.');
        }
        case 'noticeBoard': {
          return narrator('A notice reads: \u201CSILVERWING MIGRATION AT MOONRISE. ' +
            'Keep the Gloaming Lantern lit, or the moths will lose their way.\u201D');
        }
        case 'moths': {
          return narrator('Silverwing moths gather at the edge of the square, ' +
            'pale wings trembling, waiting for the light.');
        }
        case 'pippa': {
          return say('Pippa Fernwhistle',
            '\u201CI\u2019m Pippa, the lamp-lighter\u2019s apprentice. Tonight the whole ' +
            'town is counting on one lantern \u2014 and on me.\u201D');
        }
        default:
          return narrator('Nothing happens.');
      }
    };

    // Clicking empty scene space dismisses dialogue.
    game.clickEmpty = function () {
      if (game.dialogue) game.dialogue = null;
      game.selectedId = null;
    };

    // -- hints and progress ---------------------------------------------------
    game.hint = function () {
      if (game.flags.won) return 'The Gloaming Lantern shines. The Silverwings are safe.';
      if (!game.flags.biscuitFound) return 'Something sweet hides beneath the flowerpot by the teashop.';
      if (!game.flags.doorOpen) return 'Use the brass key on the teashop door.';
      if (!game.flags.biscuitGiven) return 'Talk to Old Tobin \u2014 he may appreciate the moth biscuit.';
      if (!game.flags.oilGiven) return 'Ask Old Tobin about the oil.';
      if (!game.flags.lanternOiled) return 'Use the oil can on the lantern post.';
      return 'Strike a spark: use the flint striker on the lantern post.';
    };

    game.objective = function () {
      if (game.flags.won) return 'The lantern is lit \u2014 Brindlewick glows again.';
      if (!game.flags.lanternOiled) return 'Light the Gloaming Lantern before moonrise.';
      return 'The lantern is oiled \u2014 strike a spark!';
    };

    game.isWon = function () { return game.flags.won; };

    game.newGame = function () {
      game.flags = {
        biscuitFound: false, doorOpen: false, biscuitGiven: false,
        wickFitted: false, oilGiven: false, lanternOiled: false,
        lanternLit: false, won: false,
      };
      game.inventory = ['brassKey', 'flintStriker'];
      game.selectedId = null;
      game.log = [];
      game.moves = 0;
      game.dialogue = { speaker: 'Narrator', text: INTRO_TEXT, choices: null };
      note('Pippa arrived in Lantern Square as dusk fell.');
    };

    game.tick = function (dt) { game.time += dt; };

    game.newGame();
    return game;
  }

  global.GLOAM_STATE = { createGame: createGame, INTRO_TEXT: INTRO_TEXT };
})(typeof window !== 'undefined' ? window : globalThis);
