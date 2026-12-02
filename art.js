// All canvas drawing functions for ground, props, creatures, buildings, and characters
(function () {
  const K = (window.Kotipolku = window.Kotipolku || {});
  const art = (K.art = {});

  art.drawBrokenTrack = function (ctx, points) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outer weathered dirt bed
    ctx.strokeStyle = '#3c3b2f';
    ctx.lineWidth = 86;
    ctx.beginPath();
    points.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.stroke();

    // Two worn cart ruts
    for (const offset of [-20, 20]) {
      ctx.strokeStyle = '#4e4738';
      ctx.lineWidth = 22;
      ctx.beginPath();
      points.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y + offset) : ctx.lineTo(pt.x, pt.y + offset)));
      ctx.stroke();
    }

    // Mossy center ridge
    ctx.strokeStyle = '#2d4032';
    ctx.lineWidth = 14;
    ctx.setLineDash([28, 18]);
    ctx.beginPath();
    points.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.stroke();
    ctx.setLineDash([]);

    // Sunken stones & twilight puddles
    for (let i = 0; i < points.length - 1; i++) {
      const mx = (points[i].x + points[i + 1].x) * 0.5;
      const my = (points[i].y + points[i + 1].y) * 0.5;
      ctx.fillStyle = 'rgba(54, 78, 86, 0.42)';
      ctx.beginPath();
      ctx.ellipse(mx + 18, my + 16, 22, 9, 0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#5e615d';
      ctx.beginPath();
      ctx.ellipse(mx - 24, my - 18, 9, 5, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  art.drawSoftMist = function (ctx) {
    ctx.save();
    for (const m of K.mistClouds) {
      const yOff = Math.sin(K.state.time * 0.4 + m.phase) * 14;
      const grad = ctx.createRadialGradient(m.x, m.y + yOff, m.r * 0.08, m.x, m.y + yOff, m.r);
      grad.addColorStop(0, `rgba(195, 220, 218, ${m.alpha})`);
      grad.addColorStop(0.55, `rgba(170, 202, 202, ${m.alpha * 0.45})`);
      grad.addColorStop(1, 'rgba(150, 188, 190, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(m.x, m.y + yOff, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  art.drawSwampGround = function (ctx) {
    const bg = ctx.createLinearGradient(0, 0, K.WORLD_W, K.WORLD_H);
    bg.addColorStop(0, '#1e2f28');
    bg.addColorStop(0.6, '#1a2a25');
    bg.addColorStop(1, '#162321');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, K.WORLD_W, K.WORLD_H);

    art.drawBrokenTrack(ctx, [
      { x: 0, y: 475 },
      { x: 260, y: 468 },
      { x: 520, y: 486 },
      { x: 760, y: 468 },
      { x: 960, y: 468 }
    ]);

    // Eastern peat bog water
    ctx.save();
    const bogGrad = ctx.createLinearGradient(960, 0, K.WORLD_W, 0);
    bogGrad.addColorStop(0, 'rgba(22, 39, 38, 0)');
    bogGrad.addColorStop(0.12, '#172b2c');
    bogGrad.addColorStop(0.5, '#122326');
    bogGrad.addColorStop(1, '#16282a');
    ctx.fillStyle = bogGrad;
    ctx.beginPath();
    ctx.moveTo(975, 110);
    ctx.bezierCurveTo(1015, 290, 965, 580, 995, 810);
    ctx.lineTo(K.WORLD_W, 810);
    ctx.lineTo(K.WORLD_W, 110);
    ctx.closePath();
    ctx.fill();

    // Bog water ripples
    ctx.strokeStyle = 'rgba(135, 178, 184, 0.16)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const rx = 1040 + (i * 41) % 490;
      const ry = 210 + (i * 67) % 520;
      const shift = Math.sin(K.state.time * 1.4 + i) * 6;
      ctx.beginPath();
      ctx.ellipse(rx + shift, ry, 24, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Cotton grass tufts (tupasvilla)
    const tufts = [
      { x: 1030, y: 270 }, { x: 1170, y: 310 }, { x: 1320, y: 280 },
      { x: 1060, y: 630 }, { x: 1220, y: 660 }, { x: 1410, y: 625 }
    ];
    for (const t of tufts) {
      ctx.strokeStyle = '#3d5c43';
      ctx.lineWidth = 2;
      for (let j = -1; j <= 1; j++) {
        ctx.beginPath();
        ctx.moveTo(t.x + j * 4, t.y);
        ctx.lineTo(t.x + j * 9, t.y - 18);
        ctx.stroke();
        ctx.fillStyle = '#e7ece8';
        ctx.beginPath();
        ctx.arc(t.x + j * 9, t.y - 20, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Safe mossy hummocks
    for (const h of K.swampHummocks) {
      ctx.fillStyle = K.state.swampPathOpen ? '#34543c' : '#243a31';
      ctx.beginPath();
      ctx.ellipse(h.x, h.y, h.rx, h.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      if (K.state.swampPathOpen) {
        ctx.strokeStyle = `rgba(225, 232, 165, ${0.32 + Math.sin(K.state.time * 2.5) * 0.12})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  art.drawWoodsGround = function (ctx) {
    const bg = ctx.createLinearGradient(0, 0, K.WORLD_W, K.WORLD_H);
    bg.addColorStop(0, '#1e3026');
    bg.addColorStop(0.5, '#213529');
    bg.addColorStop(1, '#1c2c24');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, K.WORLD_W, K.WORLD_H);

    art.drawBrokenTrack(ctx, [
      { x: 0, y: 465 },
      { x: 300, y: 475 },
      { x: 600, y: 455 },
      { x: 820, y: 458 },
      { x: 1120, y: 468 },
      { x: 1485, y: 455 },
      { x: K.WORLD_W, y: 455 }
    ]);

    // Winding Fennoskandian stream
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#152d36';
    ctx.lineWidth = 72;
    ctx.beginPath();
    for (let y = 0; y <= K.WORLD_H; y += 30) {
      const sx = 820 + Math.sin(y / 110) * 38;
      if (y === 0) ctx.moveTo(sx, y);
      else ctx.lineTo(sx, y);
    }
    ctx.stroke();

    ctx.strokeStyle = '#204552';
    ctx.lineWidth = 52;
    ctx.stroke();

    // Animated water shimmer lines
    ctx.strokeStyle = 'rgba(155, 206, 222, 0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const sy = ((i * 60 + K.state.time * 28) % K.WORLD_H);
      const sx = 820 + Math.sin(sy / 110) * 38 + Math.sin(i * 2.3) * 12;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(sy / 110) * 3, sy + 18);
      ctx.stroke();
    }
    ctx.restore();

    // Weathered wooden plank bridge
    ctx.save();
    const bx = K.woodsBridge.x - K.woodsBridge.w / 2;
    const by = K.woodsBridge.y - K.woodsBridge.h / 2;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(bx + 4, by + 6, K.woodsBridge.w, K.woodsBridge.h);

    ctx.fillStyle = '#5c432d';
    ctx.fillRect(bx, by, K.woodsBridge.w, K.woodsBridge.h);

    for (let px = bx + 6; px < bx + K.woodsBridge.w - 4; px += 16) {
      ctx.fillStyle = (px % 32 === 0) ? '#6e5036' : '#634730';
      ctx.fillRect(px, by + 4, 13, K.woodsBridge.h - 8);
    }
    ctx.fillStyle = '#473322';
    ctx.fillRect(bx - 4, by - 4, K.woodsBridge.w + 8, 8);
    ctx.fillRect(bx - 4, by + K.woodsBridge.h - 4, K.woodsBridge.w + 8, 8);
    ctx.restore();

    // Wildflowers
    for (const fl of K.woodsFlowers) {
      ctx.fillStyle = '#335238';
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fl.c;
      ctx.beginPath();
      ctx.arc(fl.x - 2, fl.y - 2, 2.6, 0, Math.PI * 2);
      ctx.arc(fl.x + 3, fl.y + 1, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  art.drawFarmGround = function (ctx) {
    const bg = ctx.createLinearGradient(0, 0, K.WORLD_W, K.WORLD_H);
    bg.addColorStop(0, '#253928');
    bg.addColorStop(0.55, '#2e452e');
    bg.addColorStop(1, '#263827');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, K.WORLD_W, K.WORLD_H);

    art.drawBrokenTrack(ctx, [
      { x: 0, y: 475 },
      { x: 380, y: 475 },
      { x: 720, y: 460 },
      { x: 1080, y: 455 }
    ]);

    // Courtyard gravel around farmhouse
    ctx.fillStyle = 'rgba(116, 102, 78, 0.55)';
    ctx.beginPath();
    ctx.ellipse(1060, 465, 220, 105, 0, 0, Math.PI * 2);
    ctx.fill();

    // Vegetable garden patch
    ctx.save();
    const gx = K.farmGarden.x - K.farmGarden.w / 2;
    const gy = K.farmGarden.y - K.farmGarden.h / 2;
    ctx.fillStyle = '#4a3726';
    ctx.strokeStyle = '#6e5237';
    ctx.lineWidth = 4;
    ctx.fillRect(gx, gy, K.farmGarden.w, K.farmGarden.h);
    ctx.strokeRect(gx, gy, K.farmGarden.w, K.farmGarden.h);
    for (let row = 0; row < 4; row++) {
      const ry = gy + 20 + row * 26;
      ctx.strokeStyle = '#3a2a1c';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(gx + 14, ry);
      ctx.lineTo(gx + K.farmGarden.w - 14, ry);
      ctx.stroke();
      for (let col = 0; col < 7; col++) {
        ctx.fillStyle = row % 2 === 0 ? '#5c9149' : '#6ca352';
        ctx.beginPath();
        ctx.arc(gx + 26 + col * 29, ry - 3, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    for (const fl of K.farmFlowers) {
      ctx.fillStyle = fl.c;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, 3.2, 0, Math.PI * 2);
      ctx.arc(fl.x + 6, fl.y + 3, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  art.drawTree = function (ctx, t) {
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.scale(t.s, t.s);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 36, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    if (t.type === 'spruce') {
      ctx.fillStyle = '#3d2c20';
      ctx.fillRect(-7, -26, 14, 30);
      const tiers = [
        { y: -22, w: 46, h: 48, c: '#162b23' },
        { y: -52, w: 38, h: 46, c: '#1b352b' },
        { y: -80, w: 28, h: 42, c: '#224034' },
        { y: -106, w: 18, h: 32, c: '#294c3d' }
      ];
      for (const tr of tiers) {
        ctx.fillStyle = tr.c;
        ctx.beginPath();
        ctx.moveTo(0, tr.y - tr.h);
        ctx.lineTo(-tr.w, tr.y);
        ctx.lineTo(tr.w, tr.y);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      // Finnish silver birch (koivu)
      ctx.fillStyle = '#dfe2dc';
      ctx.fillRect(-6, -68, 12, 72);
      ctx.fillStyle = '#2d302d';
      ctx.fillRect(-6, -54, 7, 3);
      ctx.fillRect(0, -38, 6, 3);
      ctx.fillRect(-6, -20, 8, 4);
      ctx.fillStyle = '#3a5938';
      ctx.beginPath();
      ctx.arc(-18, -74, 24, 0, Math.PI * 2);
      ctx.arc(18, -72, 24, 0, Math.PI * 2);
      ctx.arc(0, -92, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4e7346';
      ctx.beginPath();
      ctx.arc(-8, -94, 17, 0, Math.PI * 2);
      ctx.arc(14, -82, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  art.drawAppleTree = function (ctx) {
    ctx.save();
    ctx.translate(K.appleTree.x, K.appleTree.y);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 42, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4b3423';
    ctx.fillRect(-9, -48, 18, 56);
    ctx.fillStyle = '#284a31';
    ctx.beginPath();
    ctx.arc(-24, -64, 28, 0, Math.PI * 2);
    ctx.arc(24, -62, 28, 0, Math.PI * 2);
    ctx.arc(0, -84, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38633e';
    ctx.beginPath();
    ctx.arc(-10, -86, 20, 0, Math.PI * 2);
    ctx.fill();

    if (K.appleTree.hasApple) {
      const bob = Math.sin(K.state.time * 3) * 2;
      ctx.fillStyle = '#d93d3d';
      ctx.beginPath();
      ctx.arc(16, -48 + bob, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff8a8a';
      ctx.beginPath();
      ctx.arc(13.5, -50.5 + bob, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  art.drawRock = function (ctx, r) {
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 4, r.r * 1.08, r.r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4f5759';
    ctx.beginPath();
    ctx.ellipse(0, -4, r.r, r.r * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#677073';
    ctx.beginPath();
    ctx.ellipse(-r.r * 0.22, -r.r * 0.34, r.r * 0.52, r.r * 0.3, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b593d';
    ctx.beginPath();
    ctx.ellipse(r.r * 0.2, -r.r * 0.42, r.r * 0.42, r.r * 0.2, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  art.drawSwampItem = function (ctx, item) {
    if (item.collected) return;
    ctx.save();
    ctx.translate(item.x, item.y);
    const glow = 0.26 + Math.sin(K.state.time * 3.2) * 0.1;
    ctx.fillStyle = `rgba(240, 224, 150, ${glow})`;
    ctx.beginPath();
    ctx.arc(0, -6, 22, 0, Math.PI * 2);
    ctx.fill();

    if (item.id === 'herbs') {
      ctx.strokeStyle = '#5eb064';
      ctx.lineWidth = 3;
      for (const a of [-0.5, 0, 0.5]) {
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.lineTo(Math.sin(a) * 14, -14);
        ctx.stroke();
        ctx.fillStyle = '#a4e895';
        ctx.beginPath();
        ctx.arc(Math.sin(a) * 14, -15, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (item.id === 'stick') {
      ctx.strokeStyle = '#9c7852';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18, 4);
      ctx.lineTo(18, -8);
      ctx.stroke();
    } else if (item.id === 'ribbon') {
      ctx.fillStyle = '#59402b';
      ctx.beginPath();
      ctx.ellipse(0, 2, 16, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#805e41';
      ctx.beginPath();
      ctx.ellipse(0, -4, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f2e6cc';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.quadraticCurveTo(0, -14, 12, -2);
      ctx.stroke();
    }
    ctx.restore();
  };

  art.drawFawn = function (ctx) {
    ctx.save();
    ctx.translate(K.fawn.x, K.fawn.y);
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (!K.fawn.healed) {
      ctx.fillStyle = '#9e6b43';
      ctx.beginPath();
      ctx.ellipse(0, -4, 18, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f0dec2';
      ctx.beginPath();
      ctx.arc(-6, -8, 2.2, 0, Math.PI * 2);
      ctx.arc(2, -10, 2.2, 0, Math.PI * 2);
      ctx.arc(7, -6, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a8744a';
      ctx.beginPath();
      ctx.arc(16, -13, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241a12';
      ctx.beginPath();
      ctx.arc(19, -14, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#7d5232';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-10, -8); ctx.lineTo(-10, 6);
      ctx.moveTo(-4, -8); ctx.lineTo(-4, 6);
      ctx.moveTo(8, -8); ctx.lineTo(8, 6);
      ctx.stroke();
      ctx.strokeStyle = '#f2e6cc';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(12, -6); ctx.lineTo(12, 4);
      ctx.stroke();

      ctx.fillStyle = '#a36f46';
      ctx.beginPath();
      ctx.ellipse(0, -14, 16, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f0dec2';
      ctx.beginPath();
      ctx.arc(-5, -17, 2.2, 0, Math.PI * 2);
      ctx.arc(3, -18, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a8744a';
      ctx.beginPath();
      ctx.arc(16, -24, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241a12';
      ctx.beginPath();
      ctx.arc(19, -25, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  art.drawMotherDeer = function (ctx) {
    if (!K.motherDeer.visible) return;
    ctx.save();
    ctx.translate(K.motherDeer.x, K.motherDeer.y);
    ctx.scale(K.motherDeer.facing, 1);

    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 28, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    const stride = (K.motherDeer.phase === 'entering' || K.motherDeer.phase === 'guiding')
      ? Math.sin(K.motherDeer.walkTime) * 7 : 0;

    ctx.strokeStyle = '#6e4a2f';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-14, -18); ctx.lineTo(-14 - stride, 5);
    ctx.moveTo(-7, -18); ctx.lineTo(-7 + stride, 5);
    ctx.moveTo(10, -18); ctx.lineTo(10 + stride, 5);
    ctx.moveTo(16, -18); ctx.lineTo(16 - stride, 5);
    ctx.stroke();

    ctx.fillStyle = '#8c5e3c';
    ctx.beginPath();
    ctx.ellipse(0, -24, 24, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, -26);
    ctx.lineTo(24, -46);
    ctx.lineTo(31, -42);
    ctx.lineTo(22, -20);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(29, -46, 11, 7, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(23, -55, 3.5, 7, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e1610';
    ctx.beginPath();
    ctx.arc(32, -47, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  art.drawFrog = function (ctx, f) {
    ctx.save();
    const hopArc = f.hopT > 0 ? Math.sin((1 - f.hopT / f.hopDur) * Math.PI) * 18 : 0;
    ctx.translate(f.x, f.y - hopArc);
    ctx.scale(f.facing, 1);

    if (f.croakAnim > 0) {
      ctx.strokeStyle = `rgba(180, 224, 200, ${f.croakAnim})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(4, -6, 12 + (0.55 - f.croakAnim) * 28, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, hopArc + 3, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4e7a48';
    ctx.beginPath();
    ctx.ellipse(0, -3, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    if (f.croakAnim > 0) {
      ctx.fillStyle = '#b9d494';
      ctx.beginPath();
      ctx.arc(7, -1, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#d4e68a';
    ctx.beginPath();
    ctx.arc(4, -8, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#141a12';
    ctx.beginPath();
    ctx.arc(4.8, -8, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  art.drawFox = function (ctx) {
    ctx.save();
    const hop = K.fox.hopTimer > 0 ? Math.sin((K.fox.hopTimer / 0.4) * Math.PI) * 14 : 0;
    ctx.translate(K.fox.x, K.fox.y - hop);
    ctx.scale(K.fox.facing, 1);

    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, hop + 4, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#c95c2b';
    ctx.beginPath();
    ctx.ellipse(-18, -10, 14, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2ece1';
    ctx.beginPath();
    ctx.arc(-28, -13, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d1642e';
    ctx.beginPath();
    ctx.ellipse(0, -10, 15, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(14, -16, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b2418';
    ctx.beginPath();
    ctx.moveTo(9, -22); ctx.lineTo(12, -31); ctx.lineTo(16, -23);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a1410';
    ctx.beginPath();
    ctx.arc(17, -17, 1.8, 0, Math.PI * 2);
    ctx.arc(22, -15, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  art.drawSignpost = function (ctx) {
    ctx.save();
    ctx.translate(K.signpost.x, K.signpost.y);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5c422c';
    ctx.fillRect(-4, -46, 8, 50);
    ctx.fillStyle = '#7a593c';
    ctx.fillRect(-26, -48, 52, 24);
    ctx.strokeStyle = '#3f2c1c';
    ctx.lineWidth = 2;
    ctx.strokeRect(-26, -48, 52, 24);
    ctx.fillStyle = '#e8d8b5';
    ctx.fillRect(-18, -40, 36, 3);
    ctx.fillRect(-14, -33, 28, 3);
    ctx.restore();
  };

  art.drawWaystone = function (ctx, w) {
    ctx.save();
    ctx.translate(w.x, w.y);
    if (w.lit) {
      const g = ctx.createRadialGradient(0, -24, 4, 0, -24, 48);
      g.addColorStop(0, 'rgba(255, 224, 128, 0.55)');
      g.addColorStop(1, 'rgba(255, 224, 128, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -24, 48, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 5, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#535e61';
    ctx.beginPath();
    ctx.moveTo(-18, 4);
    ctx.lineTo(-14, -44);
    ctx.lineTo(0, -54);
    ctx.lineTo(15, -42);
    ctx.lineTo(18, 4);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = w.lit ? '#ffe285' : '#96a8ab';
    ctx.fillStyle = w.lit ? '#ffe285' : '#96a8ab';
    ctx.lineWidth = 2.4;
    if (w.symbol === 'leaf') {
      ctx.beginPath();
      ctx.ellipse(0, -24, 7, 12, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-3, -15); ctx.lineTo(4, -33);
      ctx.stroke();
    } else if (w.symbol === 'mushroom') {
      ctx.beginPath();
      ctx.arc(0, -26, 10, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-3.5, -26, 7, 11);
    } else {
      ctx.beginPath();
      ctx.arc(0, -24, 6.5, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 9, -24 + Math.sin(a) * 9);
        ctx.lineTo(Math.cos(a) * 13, -24 + Math.sin(a) * 13);
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  art.drawWoodsGateFence = function (ctx) {
    ctx.save();
    ctx.fillStyle = '#4f3a27';
    for (let y = 160; y <= 760; y += 52) {
      if (Math.abs(y - K.woodsGate.y) < 58) continue;
      ctx.fillRect(K.woodsGate.x - 6, y - 24, 12, 32);
      ctx.fillRect(K.woodsGate.x - 3, y - 16, 6, 52);
    }
    if (!K.state.gateOpen) {
      ctx.fillStyle = '#6b4c32';
      ctx.fillRect(K.woodsGate.x - 7, K.woodsGate.y - 52, 14, 104);
      ctx.fillStyle = '#e6b85c';
      ctx.beginPath();
      ctx.arc(K.woodsGate.x, K.woodsGate.y, 8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#6b4c32';
      ctx.fillRect(K.woodsGate.x, K.woodsGate.y - 58, 42, 10);
      ctx.fillRect(K.woodsGate.x, K.woodsGate.y + 48, 42, 10);
    }
    ctx.restore();
  };

  art.drawBarn = function (ctx) {
    ctx.save();
    ctx.translate(K.barn.x, K.barn.y);
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fillRect(-110, 44, 224, 24);

    ctx.fillStyle = '#853226';
    ctx.fillRect(-104, -54, 208, 106);
    ctx.fillStyle = '#ece6d8';
    ctx.fillRect(-104, -54, 10, 106);
    ctx.fillRect(94, -54, 10, 106);

    ctx.fillStyle = '#383230';
    ctx.beginPath();
    ctx.moveTo(-118, -50);
    ctx.lineTo(0, -112);
    ctx.lineTo(118, -50);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#61241b';
    ctx.fillRect(-34, -8, 68, 60);
    ctx.strokeStyle = '#ece6d8';
    ctx.lineWidth = 4;
    ctx.strokeRect(-34, -8, 68, 60);
    ctx.beginPath();
    ctx.moveTo(-34, -8); ctx.lineTo(34, 52);
    ctx.moveTo(34, -8); ctx.lineTo(-34, 52);
    ctx.stroke();
    ctx.restore();
  };

  art.drawFarmhouse = function (ctx) {
    ctx.save();
    ctx.translate(K.farmhouse.x, K.farmhouse.y);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(-140, 52, 286, 26);

    ctx.fillStyle = '#5e4c44';
    ctx.fillRect(62, -124, 28, 56);

    ctx.fillStyle = '#993628';
    ctx.fillRect(-132, -60, 264, 122);
    ctx.fillStyle = '#f2ede0';
    ctx.fillRect(-132, -60, 12, 122);
    ctx.fillRect(120, -60, 12, 122);

    ctx.fillStyle = '#332e2c';
    ctx.beginPath();
    ctx.moveTo(-148, -56);
    ctx.lineTo(0, -132);
    ctx.lineTo(148, -56);
    ctx.closePath();
    ctx.fill();

    for (const wx of [-84, 50]) {
      const glow = ctx.createRadialGradient(wx + 18, -10, 4, wx + 18, -10, 46);
      glow.addColorStop(0, 'rgba(255, 214, 118, 0.45)');
      glow.addColorStop(1, 'rgba(255, 214, 118, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(wx + 18, -10, 46, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffd67a';
      ctx.fillRect(wx, -26, 36, 34);
      ctx.strokeStyle = '#f2ede0';
      ctx.lineWidth = 4;
      ctx.strokeRect(wx, -26, 36, 34);
      ctx.beginPath();
      ctx.moveTo(wx + 18, -26); ctx.lineTo(wx + 18, 8);
      ctx.moveTo(wx, -9); ctx.lineTo(wx + 36, -9);
      ctx.stroke();
    }

    ctx.fillStyle = '#593622';
    ctx.fillRect(-20, -4, 40, 66);
    ctx.strokeStyle = '#f2ede0';
    ctx.lineWidth = 3;
    ctx.strokeRect(-20, -4, 40, 66);

    ctx.fillStyle = '#7d6247';
    ctx.fillRect(-34, 62, 68, 12);

    const lg = ctx.createRadialGradient(30, -6, 2, 30, -6, 34);
    lg.addColorStop(0, 'rgba(255, 224, 130, 0.85)');
    lg.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(30, -6, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff0b3';
    ctx.beginPath();
    ctx.arc(30, -6, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  art.drawGirl = function (ctx, x, y, facing, walkTime, isSeated = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);

    if (!isSeated) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 15, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      const step = Math.sin(walkTime) * 5;
      ctx.strokeStyle = '#332924';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-4, -12); ctx.lineTo(-4 + step, 3);
      ctx.moveTo(4, -12); ctx.lineTo(4 - step, 3);
      ctx.stroke();
    }

    ctx.fillStyle = '#9e3e36';
    ctx.beginPath();
    ctx.moveTo(-11, -10);
    ctx.lineTo(-8, -32);
    ctx.lineTo(8, -32);
    ctx.lineTo(11, -10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e8dec8';
    ctx.fillRect(-8, -33, 16, 6);

    ctx.fillStyle = '#f2cfb6';
    ctx.beginPath();
    ctx.arc(0, -42, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#b5844c';
    ctx.beginPath();
    ctx.arc(-2, -45, 10.5, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
    ctx.fillRect(-10, -42, 5, 14);

    ctx.fillStyle = '#3b5c54';
    ctx.beginPath();
    ctx.arc(0, -47, 10, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = '#241c18';
    ctx.beginPath();
    ctx.arc(4, -42, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  art.drawHorse = function (ctx) {
    ctx.save();
    const hop = K.horse.hopTimer > 0 ? Math.sin((K.horse.hopTimer / 0.5) * Math.PI) * 14 : 0;
    ctx.translate(K.horse.x, K.horse.y - hop);
    ctx.scale(K.horse.facing, 1);

    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, hop + 5, 32, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    const stride = K.horse.moving ? Math.sin(K.horse.walkTime) * 8 : 0;

    ctx.strokeStyle = '#362318';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, -28);
    ctx.quadraticCurveTo(-38, -20 + Math.sin(K.horse.tailPhase) * 4, -34, -8);
    ctx.stroke();

    ctx.strokeStyle = '#633f28';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-17, -20); ctx.lineTo(-17 - stride, 4);
    ctx.moveTo(-10, -20); ctx.lineTo(-10 + stride, 4);
    ctx.moveTo(12, -20); ctx.lineTo(12 + stride, 4);
    ctx.moveTo(19, -20); ctx.lineTo(19 - stride, 4);
    ctx.stroke();

    ctx.fillStyle = '#855334';
    ctx.beginPath();
    ctx.ellipse(0, -28, 28, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3b5c54';
    ctx.fillRect(-10, -42, 20, 12);

    if (K.state.isRiding) {
      art.drawGirl(ctx, 0, -32, 1, 0, true);
      ctx.strokeStyle = '#362318';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, -54);
      ctx.lineTo(28, -48);
      ctx.stroke();
    }

    ctx.fillStyle = '#855334';
    ctx.beginPath();
    ctx.moveTo(16, -34);
    ctx.lineTo(26, -54);
    ctx.lineTo(34, -50);
    ctx.lineTo(26, -24);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#362318';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(16, -36);
    ctx.lineTo(25, -55);
    ctx.stroke();

    ctx.fillStyle = '#855334';
    ctx.beginPath();
    ctx.ellipse(32, -52, 13, 8, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2e8d5';
    ctx.beginPath();
    ctx.ellipse(39, -50, 3.5, 2.5, 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#633f28';
    ctx.beginPath();
    ctx.moveTo(24, -58); ctx.lineTo(27, -66); ctx.lineTo(31, -58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(33, -53, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  art.drawPromptBubble = function (ctx, x, y, text) {
    ctx.save();
    ctx.font = '700 13px Nunito, sans-serif';
    const w = ctx.measureText(text).width + 20;
    const bx = x - w / 2;
    const by = y - 78 + Math.sin(K.state.time * 4) * 3;
    ctx.fillStyle = 'rgba(18, 28, 26, 0.9)';
    ctx.strokeStyle = 'rgba(230, 184, 92, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, w, 24, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f7eed9';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, by + 12.5);
    ctx.restore();
  };
})();