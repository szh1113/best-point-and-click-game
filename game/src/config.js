// The Gloaming Lantern — configuration.
// A single-scene point-and-click adventure set in Brindlewick square.
// Canvas is 1280x480: scene 0..400, inventory strip 400..480.
(function (global) {
  'use strict';

  var CONFIG = {
    width: 1280,
    height: 480,
    sceneHeight: 400,
    inventoryTop: 400,
    title: 'The Gloaming Lantern',
    subtitle: 'a Pippa Fernwhistle tale',
    seed: 20261207,
    // Dusk palette for the painted square.
    palette: {
      skyTop: '#2b2350',
      skyMid: '#6b3a6e',
      skyLow: '#c96f4a',
      moon: '#f5e6b8',
      roofFar: '#3a2b52',
      roofNear: '#2c2140',
      wall: '#7a5a44',
      wallDark: '#5d4232',
      timber: '#4a3226',
      windowGlow: '#ffca6a',
      cobble: '#6d5a6e',
      cobbleDark: '#57455c',
      postIron: '#23202e',
      brass: '#d9a441',
      brassDark: '#9c7327',
      cloak: '#2f7f7a',
      cloakDark: '#20605c',
      skin: '#f2c9a0',
      hair: '#7a4a21',
      apron: '#e8ddc4',
      parchment: '#f3e6c8',
      parchmentDark: '#d9c49a',
      ink: '#33261a',
      accent: '#ffd97a',
      moth: '#f2ead8',
    },
    // Hotspot rectangles in scene coordinates (x, y, w, h).
    hotspots: {
      lanternPost: { x: 1010, y: 60, w: 150, h: 330 },
      teashopDoor: { x: 150, y: 170, w: 130, h: 220 },
      flowerpot: { x: 320, y: 330, w: 70, h: 60 },
      noticeBoard: { x: 560, y: 190, w: 110, h: 150 },
      moths: { x: 700, y: 20, w: 260, h: 130 },
      tobin: { x: 170, y: 190, w: 95, h: 200 },
      pippa: { x: 440, y: 210, w: 80, h: 180 },
    },
    // Inventory item definitions. Icons are drawn in code (see render.js).
    items: {
      brassKey: { name: 'Brass key', blurb: 'The teashop key, warm from Pippa\u2019s pocket.' },
      flintStriker: { name: 'Flint striker', blurb: 'A flint and steel striker. One good spark.' },
      mothBiscuit: { name: 'Moth biscuit', blurb: 'Honeyed, shaped like a moth. Tobin\u2019s favourite.' },
      oilCan: { name: 'Oil can', blurb: 'Lamp oil, for a thirsty lantern.' },
      spareWick: { name: 'Spare wick', blurb: 'A fresh cotton wick, braided tight.' },
    },
  };

  global.GLOAM_CONFIG = CONFIG;
})(typeof window !== 'undefined' ? window : globalThis);
