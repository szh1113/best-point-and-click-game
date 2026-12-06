// The Gloaming Lantern — canvas painting.
// Every pixel of the square is drawn here in code: dusk sky, rooftops,
// the teashop, the lantern post, the two characters, the moths, the
// dialogue box and the inventory strip. No images are loaded.
(function (global) {
  'use strict';

  var CFG = global.GLOAM_CONFIG;
  var P = CFG.palette;
  var W = CFG.width;
  var H = CFG.height;
  var SCENE_H = CFG.sceneHeight;

  var HOTSPOT_LABELS = {
    lanternPost: 'The Gloaming Lantern',
    teashopDoor: 'Teashop door',
    flowerpot: 'Flowerpot',
    noticeBoard: 'Notice board',
    moths: 'Silverwing moths',
    tobin: 'Old Tobin',
    pippa: 'Pippa Fernwhistle',
  };

  // Decorative scatter, fixed by the game's seed.
  var rng = global.GLOAM_RNG.makeRng(CFG.seed);
  var STARS = [];
  var i;
  for (i = 0; i < 90; i++) {
    STARS.push({ x: rng.range(0, W), y: rng.range(0, 210), r: rng.range(0.6, 1.9), tw: rng.range(0, 6.28) });
  }
  var MOTHS = [];
  for (i = 0; i < 14; i++) {
    MOTHS.push({
      cx: rng.range(700, 980), cy: rng.range(30, 140),
      amp: rng.range(8, 26), speed: rng.range(0.7, 1.6), phase: rng.range(0, 6.28),
      size: rng.range(4, 7),
    });
  }
  var COBBLES = [];
  for (i = 0; i < 70; i++) {
    COBBLES.push({ x: rng.range(0, W), y: rng.range(345, 398), w: rng.range(22, 46), h: rng.range(7, 12) });
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapText(ctx, text, maxWidth) {
    var words = text.split(' ');
    var lines = [];
    var line = '';
    var w;
    for (var k = 0; k < words.length; k++) {
      var test = line ? line + ' ' + words[k] : words[k];
      w = ctx.measureText(test).width;
      if (w > maxWidth && line) {
        lines.push(line);
        line = words[k];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawSky(ctx, game) {
    var g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
    g.addColorStop(0, P.skyTop);
    g.addColorStop(0.55, P.skyMid);
    g.addColorStop(1, P.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, SCENE_H);
    // Stars, gently twinkling.
    for (var s = 0; s < STARS.length; s++) {
      var st = STARS[s];
      var a = 0.45 + 0.4 * Math.sin(game.time * 0.9 + st.tw);
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Moon with a soft halo.
    var halo = ctx.createRadialGradient(1085, 68, 8, 1085, 68, 90);
    halo.addColorStop(0, 'rgba(245,230,184,0.55)');
    halo.addColorStop(1, 'rgba(245,230,184,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(985, -32, 200, 200);
    ctx.fillStyle = P.moon;
    ctx.beginPath();
    ctx.arc(1085, 68, 32, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = 'rgba(190,170,120,0.5)';
    ctx.beginPath();
    ctx.arc(1075, 60, 6, 0, 6.2832);
    ctx.arc(1095, 78, 4, 0, 6.2832);
    ctx.arc(1090, 55, 3, 0, 6.2832);
    ctx.fill();
  }

  function drawRooftops(ctx) {
    ctx.fillStyle = P.roofFar;
    ctx.beginPath();
    ctx.moveTo(0, 280);
    ctx.lineTo(0, 250); ctx.lineTo(70, 228); ctx.lineTo(140, 252); ctx.lineTo(210, 226);
    ctx.lineTo(300, 254); ctx.lineTo(380, 230); ctx.lineTo(470, 256); ctx.lineTo(560, 232);
    ctx.lineTo(650, 254); ctx.lineTo(740, 228); ctx.lineTo(830, 252); ctx.lineTo(920, 230);
    ctx.lineTo(1010, 254); ctx.lineTo(1100, 232); ctx.lineTo(1190, 252); ctx.lineTo(1280, 234);
    ctx.lineTo(1280, 290); ctx.lineTo(0, 290);
    ctx.closePath();
    ctx.fill();
    // A few far windows, dim gold.
    ctx.fillStyle = 'rgba(255,202,106,0.35)';
    var wx;
    for (wx = 60; wx < W; wx += 130) {
      ctx.fillRect(wx, 258, 10, 12);
    }
  }

  function drawTeashop(ctx, game) {
    // Main wall and timber frame.
    ctx.fillStyle = P.wall;
    ctx.fillRect(100, 170, 240, 230);
    ctx.fillStyle = P.timber;
    ctx.fillRect(100, 170, 240, 10);
    ctx.fillRect(100, 240, 240, 8);
    ctx.fillRect(100, 320, 240, 8);
    ctx.fillRect(100, 170, 10, 230);
    ctx.fillRect(330, 170, 10, 230);
    // Pitched roof.
    ctx.fillStyle = P.roofNear;
    ctx.beginPath();
    ctx.moveTo(84, 172); ctx.lineTo(220, 118); ctx.lineTo(356, 172);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d1526';
    ctx.fillRect(84, 168, 272, 6);
    // Chimney with a curl of smoke.
    ctx.fillStyle = P.timber;
    ctx.fillRect(296, 118, 22, 44);
    ctx.strokeStyle = 'rgba(240,230,220,0.5)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(307, 116);
    ctx.quadraticCurveTo(318, 96 + Math.sin(game.time * 0.8) * 4, 306, 82);
    ctx.stroke();
    // Sign board.
    ctx.fillStyle = P.parchmentDark;
    rr(ctx, 128, 196, 184, 30, 6);
    ctx.fill();
    ctx.strokeStyle = P.timber;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = P.ink;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('TOBIN\u2019S TEA', 220, 217);
    // Windows, warmly lit.
    var win;
    for (win = 0; win < 2; win++) {
      var x = 118 + win * 158;
      ctx.fillStyle = P.windowGlow;
      ctx.fillRect(x, 256, 52, 52);
      ctx.strokeStyle = P.timber;
      ctx.lineWidth = 3;
      ctx.strokeRect(x, 256, 52, 52);
      ctx.beginPath();
      ctx.moveTo(x + 26, 256); ctx.lineTo(x + 26, 308);
      ctx.moveTo(x, 282); ctx.lineTo(x + 52, 282);
      ctx.stroke();
    }
    // Door.
    var doorOpen = game.flags.doorOpen;
    ctx.fillStyle = doorOpen ? '#241a12' : '#3a2418';
    ctx.fillRect(150, 250, 84, 150);
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 3;
    ctx.strokeRect(150, 250, 84, 150);
    if (!doorOpen) {
      ctx.fillStyle = P.brass;
      ctx.beginPath();
      ctx.arc(224, 328, 5, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = 'rgba(217,164,65,0.25)';
      ctx.fillRect(150, 250, 84, 150);
    } else {
      // Warm light spilling from the open door.
      var spill = ctx.createLinearGradient(150, 250, 150, 400);
      spill.addColorStop(0, 'rgba(255,202,106,0.5)');
      spill.addColorStop(1, 'rgba(255,202,106,0)');
      ctx.fillStyle = spill;
      ctx.beginPath();
      ctx.moveTo(150, 400); ctx.lineTo(234, 400); ctx.lineTo(270, 400); ctx.lineTo(200, 400);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,202,106,0.35)';
      ctx.beginPath();
      ctx.moveTo(150, 400); ctx.lineTo(234, 400); ctx.lineTo(268, 400); ctx.lineTo(116, 400);
      ctx.closePath();
      ctx.fill();
    }
    ctx.textAlign = 'left';
  }

  function drawNoticeBoard(ctx) {
    ctx.fillStyle = P.timber;
    ctx.fillRect(600, 320, 8, 70);
    ctx.fillRect(640, 320, 8, 70);
    ctx.fillStyle = '#6b4a2f';
    rr(ctx, 566, 196, 116, 128, 6);
    ctx.fill();
    ctx.strokeStyle = P.timber;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = P.parchment;
    ctx.fillRect(578, 208, 40, 52);
    ctx.fillRect(626, 208, 40, 52);
    ctx.fillRect(578, 268, 92, 44);
    ctx.fillStyle = P.ink;
    ctx.font = '10px Georgia, serif';
    ctx.fillText('MOTH', 584, 226);
    ctx.fillText('FEST', 584, 240);
    ctx.fillText('TEA 2d', 632, 226);
    ctx.fillText('LOST', 632, 240);
    ctx.fillText('MOONRISE', 586, 286);
    ctx.fillText('LANTERN!', 586, 300);
  }

  function drawFlowerpot(ctx, game) {
    ctx.fillStyle = '#8a5a3a';
    ctx.beginPath();
    ctx.moveTo(322, 352); ctx.lineTo(388, 352); ctx.lineTo(380, 392); ctx.lineTo(330, 392);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a06a44';
    ctx.fillRect(318, 344, 74, 12);
    // A small hardy plant.
    ctx.strokeStyle = '#4d7a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(355, 344); ctx.quadraticCurveTo(348, 322, 338, 312);
    ctx.moveTo(355, 344); ctx.quadraticCurveTo(362, 320, 372, 310);
    ctx.moveTo(355, 344); ctx.lineTo(356, 316);
    ctx.stroke();
    ctx.fillStyle = '#7fae62';
    ctx.beginPath();
    ctx.arc(338, 310, 7, 0, 6.2832);
    ctx.arc(372, 308, 7, 0, 6.2832);
    ctx.arc(356, 313, 7, 0, 6.2832);
    ctx.fill();
    if (!game.flags.biscuitFound) {
      // A corner of something honeyed peeks from the soil.
      ctx.fillStyle = '#e8b64c';
      ctx.beginPath();
      ctx.arc(340, 348, 5, 0, 6.2832);
      ctx.fill();
    }
  }

  function drawLanternPost(ctx, game) {
    var lit = game.flags.lanternLit;
    var oiled = game.flags.lanternOiled;
    if (lit) {
      var glow = ctx.createRadialGradient(1085, 150, 10, 1085, 150, 260);
      glow.addColorStop(0, 'rgba(255,214,120,0.85)');
      glow.addColorStop(0.4, 'rgba(255,190,90,0.35)');
      glow.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(820, -110, 530, 520);
    }
    // Post and crossbar.
    ctx.fillStyle = P.postIron;
    ctx.fillRect(1078, 130, 12, 262);
    ctx.fillRect(1022, 128, 124, 10);
    ctx.beginPath();
    ctx.arc(1084, 128, 8, 0, 6.2832);
    ctx.fill();
    // Hanging lantern.
    ctx.strokeStyle = P.postIron;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1084, 138); ctx.lineTo(1084, 152);
    ctx.stroke();
    var lampY = 152;
    ctx.fillStyle = lit ? '#ffe9a8' : (oiled ? '#c9a86a' : '#8a7a5e');
    ctx.beginPath();
    ctx.moveTo(1062, lampY); ctx.lineTo(1106, lampY);
    ctx.lineTo(1100, lampY + 52); ctx.lineTo(1068, lampY + 52);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = P.postIron;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = P.postIron;
    ctx.fillRect(1058, lampY - 8, 52, 8);
    ctx.fillRect(1064, lampY + 52, 40, 6);
    // Flame.
    if (lit) {
      var fl = 6 + Math.sin(game.time * 6) * 1.5;
      ctx.fillStyle = '#fff3c0';
      ctx.beginPath();
      ctx.ellipse(1084, lampY + 30, 5, fl + 6, 0, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#ff9d2e';
      ctx.beginPath();
      ctx.ellipse(1084, lampY + 34, 3, fl, 0, 0, 6.2832);
      ctx.fill();
      // Light rays.
      ctx.strokeStyle = 'rgba(255,220,130,0.35)';
      ctx.lineWidth = 2;
      var a;
      for (a = 0; a < 8; a++) {
        var ang = (a / 8) * 6.2832 + game.time * 0.15;
        ctx.beginPath();
        ctx.moveTo(1084 + Math.cos(ang) * 34, lampY + 26 + Math.sin(ang) * 34);
        ctx.lineTo(1084 + Math.cos(ang) * 62, lampY + 26 + Math.sin(ang) * 62);
        ctx.stroke();
      }
    } else if (oiled) {
      ctx.fillStyle = 'rgba(60,50,30,0.8)';
      ctx.beginPath();
      ctx.ellipse(1084, lampY + 34, 4, 9, 0, 0, 6.2832);
      ctx.fill();
    }
    // Base and plaque.
    ctx.fillStyle = P.postIron;
    ctx.fillRect(1062, 388, 44, 12);
    ctx.fillStyle = P.brass;
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('GLOAMING', 1084, 384);
    ctx.textAlign = 'left';
  }

  function drawMoths(ctx, game) {
    var m;
    for (m = 0; m < MOTHS.length; m++) {
      var mo = MOTHS[m];
      var lit = game.flags.lanternLit;
      var tx = mo.cx;
      var ty = mo.cy;
      if (lit) {
        // Moths spiral toward the lit lantern.
        var orbit = 40 + (m % 5) * 14;
        var ang = game.time * 0.7 + mo.phase;
        tx = 1084 + Math.cos(ang) * orbit;
        ty = 178 + Math.sin(ang) * orbit * 0.55;
      } else {
        tx = mo.cx + Math.sin(game.time * mo.speed + mo.phase) * mo.amp;
        ty = mo.cy + Math.cos(game.time * mo.speed * 0.8 + mo.phase) * 6;
      }
      var flap = Math.sin(game.time * 9 + mo.phase * 3) * 0.7;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(Math.sin(game.time * mo.speed + mo.phase) * 0.3);
      ctx.fillStyle = lit ? '#ffe9a8' : P.moth;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.ellipse(-mo.size * 0.7, 0, mo.size * 0.7, mo.size * (0.45 + flap * 0.25), -0.5, 0, 6.2832);
      ctx.ellipse(mo.size * 0.7, 0, mo.size * 0.7, mo.size * (0.45 + flap * 0.25), 0.5, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#5a4632';
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.6, mo.size * 0.8, 0, 0, 6.2832);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawPippa(ctx, game) {
    var x = 478;
    var y = 372;
    var bob = Math.sin(game.time * 1.4) * 1.5;
    ctx.save();
    ctx.translate(x, y + bob);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, -bob, 34, 7, 0, 0, 6.2832);
    ctx.fill();
    // Cloak.
    ctx.fillStyle = P.cloak;
    ctx.beginPath();
    ctx.moveTo(0, -118);
    ctx.quadraticCurveTo(-26, -110, -30, -58);
    ctx.quadraticCurveTo(-32, -20, -36, 0);
    ctx.lineTo(36, 0);
    ctx.quadraticCurveTo(32, -20, 30, -58);
    ctx.quadraticCurveTo(26, -110, 0, -118);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.cloakDark;
    ctx.beginPath();
    ctx.moveTo(0, -118); ctx.lineTo(-8, -40); ctx.lineTo(8, -40);
    ctx.closePath();
    ctx.fill();
    // Hood and face.
    ctx.fillStyle = P.cloakDark;
    ctx.beginPath();
    ctx.arc(0, -128, 20, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = P.skin;
    ctx.beginPath();
    ctx.arc(2, -126, 12, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = P.hair;
    ctx.beginPath();
    ctx.arc(-2, -134, 11, 3.4, 6.0);
    ctx.fill();
    // Eyes.
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(6, -127, 1.6, 0, 6.2832);
    ctx.arc(12, -127, 1.6, 0, 6.2832);
    ctx.fill();
    // Hand lantern, glowing once the great lantern is lit.
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(28, -52); ctx.lineTo(40, -44);
    ctx.stroke();
    ctx.fillStyle = game.flags.lanternLit ? '#ffe9a8' : '#c9b48a';
    ctx.beginPath();
    ctx.moveTo(36, -46); ctx.lineTo(50, -46); ctx.lineTo(48, -30); ctx.lineTo(38, -30);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawTobin(ctx, game) {
    if (!game.flags.doorOpen) return;
    var x = 216;
    var y = 372;
    var bob = Math.sin(game.time * 1.1 + 2) * 1;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, -bob, 30, 6, 0, 0, 6.2832);
    ctx.fill();
    // Body and apron.
    ctx.fillStyle = '#5a4a68';
    ctx.beginPath();
    ctx.moveTo(0, -108);
    ctx.quadraticCurveTo(-24, -100, -26, -52);
    ctx.lineTo(-28, 0); ctx.lineTo(28, 0); ctx.lineTo(26, -52);
    ctx.quadraticCurveTo(24, -100, 0, -108);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.apron;
    ctx.beginPath();
    ctx.moveTo(-16, -84); ctx.lineTo(16, -84); ctx.lineTo(20, 0); ctx.lineTo(-20, 0);
    ctx.closePath();
    ctx.fill();
    // Head, cap and beard.
    ctx.fillStyle = P.skin;
    ctx.beginPath();
    ctx.arc(0, -122, 17, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath();
    ctx.arc(0, -110, 12, 0, 3.1416);
    ctx.fill();
    ctx.fillStyle = '#6b5a44';
    ctx.beginPath();
    ctx.arc(0, -130, 17, 3.1416, 6.2832);
    ctx.fill();
    ctx.fillRect(-18, -132, 36, 6);
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(-6, -124, 1.6, 0, 6.2832);
    ctx.arc(6, -124, 1.6, 0, 6.2832);
    ctx.fill();
    // A steaming cup in hand.
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(24, -58); ctx.lineTo(34, -52);
    ctx.stroke();
    ctx.fillStyle = P.parchment;
    ctx.fillRect(30, -58, 12, 10);
    ctx.strokeStyle = 'rgba(240,230,220,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, -58); ctx.quadraticCurveTo(38, -64, 34, -68);
    ctx.stroke();
    ctx.restore();
  }

  function drawStreet(ctx) {
    ctx.fillStyle = P.cobble;
    ctx.fillRect(0, 340, W, 60);
    ctx.fillStyle = P.cobbleDark;
    var c;
    for (c = 0; c < COBBLES.length; c++) {
      var cb = COBBLES[c];
      ctx.fillRect(cb.x, cb.y, cb.w, cb.h);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, 396, W, 4);
  }

  // -- inventory icons ------------------------------------------------------
  function drawItemIcon(ctx, id, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineWidth = 2;
    if (id === 'brassKey') {
      ctx.strokeStyle = P.brass;
      ctx.fillStyle = P.brass;
      ctx.beginPath(); ctx.arc(-6, -6, 7, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.arc(-6, -6, 3, 0, 6.2832);
      ctx.fillStyle = '#2b2118'; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(16, 14); ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, 8); ctx.lineTo(14, 4); ctx.lineTo(16, 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, 12); ctx.lineTo(18, 8); ctx.lineTo(20, 12); ctx.stroke();
    } else if (id === 'flintStriker') {
      ctx.fillStyle = '#8d8578';
      ctx.beginPath();
      ctx.moveTo(-12, 6); ctx.lineTo(-2, -12); ctx.lineTo(10, -8); ctx.lineTo(14, 6); ctx.lineTo(2, 12);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#5a5348'; ctx.stroke();
      ctx.strokeStyle = P.brassDark;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-14, 12); ctx.quadraticCurveTo(0, 2, 14, 10); ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(14, -14, 3, 0, 6.2832); ctx.fill();
    } else if (id === 'mothBiscuit') {
      ctx.fillStyle = '#e8b64c';
      ctx.beginPath();
      ctx.ellipse(-8, 0, 8, 11, -0.4, 0, 6.2832);
      ctx.ellipse(8, 0, 8, 11, 0.4, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#c98f2e';
      ctx.beginPath(); ctx.ellipse(0, 2, 4, 10, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#5a3a1a';
      ctx.beginPath(); ctx.arc(-8, -2, 1.4, 0, 6.2832); ctx.arc(8, -2, 1.4, 0, 6.2832); ctx.fill();
    } else if (id === 'oilCan') {
      ctx.fillStyle = '#7a7f8c';
      rr(ctx, -12, -8, 22, 20, 4); ctx.fill();
      ctx.strokeStyle = '#4a4e58'; ctx.stroke();
      ctx.fillStyle = '#5a5e68';
      ctx.fillRect(-4, -16, 8, 8);
      ctx.beginPath(); ctx.moveTo(10, -4); ctx.lineTo(18, -12); ctx.lineWidth = 4;
      ctx.strokeStyle = '#7a7f8c'; ctx.stroke();
      ctx.fillStyle = P.brass;
      ctx.font = 'bold 9px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('OIL', -1, 7);
      ctx.textAlign = 'left';
    } else if (id === 'spareWick') {
      ctx.strokeStyle = '#e8ddc4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, 12); ctx.quadraticCurveTo(-14, -6, -4, -12);
      ctx.quadraticCurveTo(4, -16, 8, -8); ctx.quadraticCurveTo(12, 0, 6, 12);
      ctx.stroke();
      ctx.fillStyle = '#c9b48a';
      ctx.beginPath(); ctx.arc(-12, 12, 3, 0, 6.2832); ctx.arc(6, 12, 3, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
  }

  // -- dialogue box -----------------------------------------------------------
  function choiceRects(game) {
    var rects = [];
    if (!game.dialogue || !game.dialogue.choices) return rects;
    var ctx = choiceRects.ctx;
    var x = 1080;
    var y = 362;
    var ch = game.dialogue.choices;
    for (var k = ch.length - 1; k >= 0; k--) {
      var w = ctx.measureText(ch[k]).width + 28;
      rects.push({ label: ch[k], x: x - w, y: y, w: w, h: 26 });
      x -= w + 10;
    }
    return rects.reverse();
  }

  function drawDialogue(ctx, game) {
    if (!game.dialogue) return;
    var boxX = 40, boxY = 308, boxW = 1200, boxH = 84;
    ctx.fillStyle = 'rgba(20,14,26,0.55)';
    rr(ctx, boxX - 4, boxY - 4, boxW + 8, boxH + 8, 12);
    ctx.fill();
    ctx.fillStyle = P.parchment;
    rr(ctx, boxX, boxY, boxW, boxH, 10);
    ctx.fill();
    ctx.strokeStyle = P.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = P.brassDark;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(game.dialogue.speaker.toUpperCase(), boxX + 18, boxY + 22);
    ctx.fillStyle = P.ink;
    ctx.font = '16px Georgia, serif';
    var lines = wrapText(ctx, game.dialogue.text, 1160);
    for (var k = 0; k < lines.length && k < 2; k++) {
      ctx.fillText(lines[k], boxX + 18, boxY + 46 + k * 20);
    }
    if (game.dialogue.choices) {
      choiceRects.ctx = ctx;
      ctx.font = 'bold 13px Georgia, serif';
      var rects = choiceRects(game);
      for (var r = 0; r < rects.length; r++) {
        var rc = rects[r];
        ctx.fillStyle = '#7a5a2e';
        rr(ctx, rc.x, rc.y, rc.w, rc.h, 8);
        ctx.fill();
        ctx.fillStyle = '#ffe9a8';
        ctx.textAlign = 'center';
        ctx.fillText(rc.label, rc.x + rc.w / 2, rc.y + 18);
        ctx.textAlign = 'left';
      }
    } else {
      ctx.fillStyle = '#8a7a5e';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('click to continue \u25B8', boxX + boxW - 16, boxY + boxH - 8);
      ctx.textAlign = 'left';
    }
  }

  // -- inventory strip ----------------------------------------------------------
  function drawInventory(ctx, game, ui) {
    ctx.fillStyle = '#241a20';
    ctx.fillRect(0, CFG.inventoryTop, W, H - CFG.inventoryTop);
    ctx.fillStyle = '#3a2a30';
    ctx.fillRect(0, CFG.inventoryTop, W, 3);
    ctx.fillStyle = P.parchmentDark;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('PIPPA\u2019S SATCHEL', 24, 428);
    ctx.fillStyle = '#8a7a6e';
    ctx.font = '12px Georgia, serif';
    var sel = game.selectedId;
    ctx.fillText(sel ? ('Using: ' + CFG.items[sel].name + ' \u2014 click a hotspot') : 'Click an item, then click where to use it', 24, 452);
    var slotX = 300;
    for (var s = 0; s < game.inventory.length; s++) {
      var id = game.inventory[s];
      var x = slotX + s * 84;
      var y = CFG.inventoryTop + 4;
      var hovered = ui && ui.hoverSlot === s;
      ctx.fillStyle = (sel === id) ? '#5a4a1e' : (hovered ? '#3d2f36' : '#2e2228');
      rr(ctx, x, y, 64, 50, 8);
      ctx.fill();
      ctx.strokeStyle = (sel === id) ? P.accent : '#6b5a52';
      ctx.lineWidth = (sel === id) ? 3 : 1.5;
      ctx.stroke();
      drawItemIcon(ctx, id, x + 32, y + 25, 1);
      ctx.fillStyle = P.parchment;
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(CFG.items[id].name, x + 32, y + 66);
      ctx.textAlign = 'left';
    }
    // Objective and controls, right side.
    ctx.fillStyle = P.accent;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(game.objective(), W - 24, 428);
    ctx.fillStyle = '#8a7a6e';
    ctx.font = '12px Georgia, serif';
    ctx.fillText('H hint \u00B7 R restart \u00B7 M mute', W - 24, 452);
    ctx.textAlign = 'left';
    if (ui && ui.hintVisible) {
      ctx.fillStyle = 'rgba(20,14,26,0.92)';
      rr(ctx, W - 560, 356, 536, 34, 8);
      ctx.fill();
      ctx.fillStyle = P.accent;
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Hint: ' + game.hint(), W - 292, 378);
      ctx.textAlign = 'left';
    }
  }

  function drawHover(ctx, game, ui) {
    if (!ui || !ui.hoverId) return;
    var hs = CFG.hotspots[ui.hoverId];
    if (!hs) return;
    if (ui.hoverId === 'tobin' && !game.flags.doorOpen) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,217,122,0.9)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.strokeRect(hs.x, hs.y, hs.w, hs.h);
    ctx.setLineDash([]);
    var label = HOTSPOT_LABELS[ui.hoverId] || ui.hoverId;
    ctx.font = 'bold 13px Georgia, serif';
    var tw = ctx.measureText(label).width + 20;
    var lx = Math.max(8, Math.min(ui.mouseX + 14, W - tw - 8));
    var ly = Math.max(8, ui.mouseY - 30);
    ctx.fillStyle = 'rgba(20,14,26,0.9)';
    rr(ctx, lx, ly, tw, 24, 6);
    ctx.fill();
    ctx.fillStyle = P.accent;
    ctx.fillText(label, lx + 10, ly + 17);
    ctx.restore();
  }

  function drawTitle(ctx, game) {
    ctx.fillStyle = 'rgba(20,14,26,0.55)';
    rr(ctx, 16, 12, 320, 52, 8);
    ctx.fill();
    ctx.fillStyle = P.accent;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(CFG.title.toUpperCase(), 28, 34);
    ctx.fillStyle = '#d9c9a8';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText(CFG.subtitle, 28, 54);
    ctx.fillStyle = 'rgba(20,14,26,0.55)';
    var moves = 'Moves: ' + game.moves;
    ctx.font = '12px Georgia, serif';
    var mw = ctx.measureText(moves).width + 20;
    rr(ctx, W - mw - 16, 12, mw, 24, 8);
    ctx.fill();
    ctx.fillStyle = '#d9c9a8';
    ctx.fillText(moves, W - mw - 6, 29);
  }

  function drawWinBanner(ctx, game) {
    if (!game.flags.won) return;
    ctx.fillStyle = 'rgba(20,14,26,0.45)';
    ctx.fillRect(0, 120, W, 150);
    ctx.fillStyle = P.accent;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE GLOAMING LANTERN SHINES', W / 2, 178);
    ctx.fillStyle = '#f3e6c8';
    ctx.font = 'italic 17px Georgia, serif';
    var line = game.flags.wickFitted
      ? 'The fresh wick burns bright and steady \u2014 the Silverwings follow it home.'
      : 'The Silverwing moths spiral through the golden light, safe at last.';
    ctx.fillText(line, W / 2, 212);
    ctx.fillStyle = P.accent;
    ctx.font = '15px Georgia, serif';
    ctx.fillText('THE END  \u00B7  Press R to play again', W / 2, 246);
    ctx.textAlign = 'left';
  }

  function render(ctx, game, ui) {
    ctx.clearRect(0, 0, W, H);
    drawSky(ctx, game);
    drawRooftops(ctx);
    drawStreet(ctx);
    drawTeashop(ctx, game);
    drawNoticeBoard(ctx);
    drawFlowerpot(ctx, game);
    drawLanternPost(ctx, game);
    drawMoths(ctx, game);
    drawPippa(ctx, game);
    drawTobin(ctx, game);
    drawTitle(ctx, game);
    drawHover(ctx, game, ui);
    drawDialogue(ctx, game);
    drawInventory(ctx, game, ui);
    drawWinBanner(ctx, game);
  }

  global.GLOAM_RENDER = {
    render: render,
    drawItemIcon: drawItemIcon,
    choiceRects: choiceRects,
    HOTSPOT_LABELS: HOTSPOT_LABELS,
  };
})(typeof window !== 'undefined' ? window : globalThis);
