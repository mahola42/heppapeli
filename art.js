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

  art.drawGirl = function (ctx, x, y, facing, walkTime, isSeated = false, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing * scale, scale);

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

  art.drawHorse = function (ctx, scale = 1) {
    ctx.save();
    const hop = K.horse.hopTimer > 0 ? Math.sin((K.horse.hopTimer / 0.5) * Math.PI) * 14 : 0;
    ctx.translate(K.horse.x, K.horse.y - hop * scale);
    ctx.scale(K.horse.facing * scale, scale);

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

  art.drawPromptBubble = function (ctx, x, y, text, yOffset = 78) {
    ctx.save();
    ctx.font = '700 13px Nunito, sans-serif';
    const w = ctx.measureText(text).width + 20;
    const bx = x - w / 2;
    const by = y - yOffset + Math.sin(K.state.time * 4) * 3;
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

  // --- Room 3: 1700s Finnish Stable Interior (Kotitalli) ---
  art.drawStableInterior = function (ctx) {
    const W = K.VIEW_W;
    const H = K.VIEW_H;
    const wallLeft = 110;
    const wallRight = 1170;
    const wallTop = 185;
    const wallBottom = 636;

    // Outer dark timber background
    ctx.fillStyle = '#1b130d';
    ctx.fillRect(0, 0, W, H);

    // Rough-hewn plank floor (lankkulattia)
    const floorGrad = ctx.createLinearGradient(0, wallTop, 0, wallBottom + 24);
    floorGrad.addColorStop(0, '#4a3523');
    floorGrad.addColorStop(0.45, '#59402b');
    floorGrad.addColorStop(1, '#44301f');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(wallLeft, wallTop, wallRight - wallLeft, wallBottom - wallTop + 26);

    // Horizontal timber floorboards & subtle grain variation
    const plankH = 26;
    for (let y = wallTop; y < wallBottom + 20; y += plankH) {
      const idx = Math.floor((y - wallTop) / plankH);
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(255, 224, 175, 0.035)' : 'rgba(18, 10, 5, 0.07)';
      ctx.fillRect(wallLeft, y, wallRight - wallLeft, plankH);
      ctx.strokeStyle = 'rgba(24, 15, 9, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(wallLeft, y);
      ctx.lineTo(wallRight, y);
      ctx.stroke();

      // Plank vertical end joints
      const jointX = wallLeft + 140 + ((idx * 237) % 780);
      ctx.beginPath();
      ctx.moveTo(jointX, y);
      ctx.lineTo(jointX, y + plankH);
      ctx.stroke();
    }

    // Subtle aisle wear path leading from door toward stalls
    const aisleWear = ctx.createRadialGradient(640, 520, 40, 640, 520, 340);
    aisleWear.addColorStop(0, 'rgba(186, 148, 102, 0.14)');
    aisleWear.addColorStop(1, 'rgba(186, 148, 102, 0)');
    ctx.fillStyle = aisleWear;
    ctx.fillRect(wallLeft, 390, wallRight - wallLeft, 250);

    // Back horizontal log wall (hirsiseinä)
    const logH = 24;
    for (let y = 18; y < wallTop; y += logH) {
      const logGrad = ctx.createLinearGradient(0, y, 0, y + logH);
      logGrad.addColorStop(0, '#5a3d27');
      logGrad.addColorStop(0.28, '#4d331f');
      logGrad.addColorStop(0.82, '#3a2516');
      logGrad.addColorStop(1, '#24160c');
      ctx.fillStyle = logGrad;
      ctx.fillRect(wallLeft - 14, y, (wallRight - wallLeft) + 28, logH);

      // Chinking / moss seam between logs
      ctx.strokeStyle = 'rgba(20, 12, 7, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wallLeft - 14, y + logH);
      ctx.lineTo(wallRight + 14, y + logH);
      ctx.stroke();
    }

    // Side log walls (left & right)
    const leftGrad = ctx.createLinearGradient(0, 0, wallLeft, 0);
    leftGrad.addColorStop(0, '#1e140d');
    leftGrad.addColorStop(0.75, '#332215');
    leftGrad.addColorStop(1, '#462f1d');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, 0, wallLeft, H);

    const rightGrad = ctx.createLinearGradient(wallRight, 0, W, 0);
    rightGrad.addColorStop(0, '#462f1d');
    rightGrad.addColorStop(0.25, '#332215');
    rightGrad.addColorStop(1, '#1e140d');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(wallRight, 0, W - wallRight, H);

    // Horizontal log joints along side walls
    ctx.strokeStyle = 'rgba(16, 10, 5, 0.55)';
    ctx.lineWidth = 2;
    for (let y = 40; y < H; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y); ctx.lineTo(wallLeft, y);
      ctx.moveTo(wallRight, y); ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Traditional notched log corners (salvokset)
    ctx.fillStyle = '#2d1d12';
    ctx.fillRect(wallLeft - 12, 18, 16, wallBottom - 10);
    ctx.fillRect(wallRight - 4, 18, 16, wallBottom - 10);
    ctx.strokeStyle = '#180f09';
    ctx.lineWidth = 2;
    for (let y = 30; y < wallTop; y += logH) {
      ctx.strokeRect(wallLeft - 12, y, 16, logH - 2);
      ctx.strokeRect(wallRight - 4, y, 16, logH - 2);
    }

    // Overhead roof beam & timber rafters
    ctx.fillStyle = '#2a1b10';
    ctx.fillRect(0, 0, W, 26);
    ctx.fillStyle = '#3b2617';
    ctx.fillRect(0, 22, W, 7);
    for (const rx of [220, 500, 780, 1060]) {
      ctx.fillStyle = '#312014';
      ctx.beginPath();
      ctx.moveTo(rx - 14, 26);
      ctx.lineTo(rx + 14, 26);
      ctx.lineTo(rx + 8, 52);
      ctx.lineTo(rx - 8, 52);
      ctx.closePath();
      ctx.fill();
    }

    // Two small 1700s 4-pane wooden stable windows on back wall
    for (const wx of [360, 920]) {
      const wy = 46;
      const ww = 76;
      const wh = 54;
      // Soft window glow on logs
      const wg = ctx.createRadialGradient(wx, wy + wh / 2, 8, wx, wy + wh / 2, 92);
      wg.addColorStop(0, 'rgba(255, 224, 152, 0.32)');
      wg.addColorStop(1, 'rgba(255, 224, 152, 0)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(wx, wy + wh / 2, 92, 0, Math.PI * 2);
      ctx.fill();

      // Deep wooden frame
      ctx.fillStyle = '#26180f';
      ctx.fillRect(wx - ww / 2 - 6, wy - 6, ww + 12, wh + 12);

      // Warm twilight sky glass
      const skyG = ctx.createLinearGradient(0, wy, 0, wy + wh);
      skyG.addColorStop(0, '#5a6f75');
      skyG.addColorStop(0.55, '#9ab09e');
      skyG.addColorStop(1, '#e8ca86');
      ctx.fillStyle = skyG;
      ctx.fillRect(wx - ww / 2, wy, ww, wh);

      // Timber muntin crossbars
      ctx.strokeStyle = '#3a2517';
      ctx.lineWidth = 4;
      ctx.strokeRect(wx - ww / 2, wy, ww, wh);
      ctx.beginPath();
      ctx.moveTo(wx, wy); ctx.lineTo(wx, wy + wh);
      ctx.moveTo(wx - ww / 2, wy + wh / 2); ctx.lineTo(wx + ww / 2, wy + wh / 2);
      ctx.stroke();

      // Windowsill
      ctx.fillStyle = '#4a311f';
      ctx.fillRect(wx - ww / 2 - 8, wy + wh + 3, ww + 16, 6);
    }

    // --- 3 Pilttuu (Stall bedding, hay racks, mangers, and plaques) ---
    for (const p of K.stable.pilttuut) {
      const sx = p.x1 + 12;
      const sw = (p.x2 - p.x1) - 24;

      // Golden straw bedding (olkikuivike)
      const strawGrad = ctx.createLinearGradient(0, 226, 0, p.bottomY);
      strawGrad.addColorStop(0, '#967638');
      strawGrad.addColorStop(0.55, '#b59044');
      strawGrad.addColorStop(1, 'rgba(150, 114, 50, 0.25)');
      ctx.fillStyle = strawGrad;
      ctx.beginPath();
      ctx.roundRect(sx, 224, sw, 158, 12);
      ctx.fill();

      // Individual golden straw blades inside stall
      ctx.lineCap = 'round';
      for (let i = 0; i < 42; i++) {
        const seed = p.index * 131 + i * 37;
        const bx = sx + 12 + ((seed * 19) % (sw - 24));
        const by = 234 + ((seed * 29) % 138);
        const ang = ((seed % 11) - 5) * 0.22;
        const len = 10 + (seed % 11);
        ctx.strokeStyle = i % 3 === 0 ? '#dfc071' : (i % 3 === 1 ? '#c29c4b' : '#8c6b2d');
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(ang) * len, by + Math.sin(ang) * len);
        ctx.stroke();
      }

      // Slatted wooden hay rack (heinähäkki) mounted on back log wall
      const rx = p.cx - 72;
      const ry = 122;
      const rw = 144;
      const rh = 58;
      // Stuffed hay behind slats
      ctx.fillStyle = '#9e7e36';
      ctx.beginPath();
      ctx.ellipse(p.cx, ry + 32, 66, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#caa651';
      for (let h = 0; h < 18; h++) {
        const hx = rx + 10 + h * 7.2;
        const hy = ry + 16 + ((h * 13) % 24);
        ctx.fillRect(hx, hy, 5, 16);
      }
      // Wooden rack frame & vertical slats
      ctx.strokeStyle = '#382315';
      ctx.lineWidth = 4;
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.lineWidth = 3;
      for (let slat = rx + 16; slat < rx + rw - 8; slat += 16) {
        ctx.beginPath();
        ctx.moveTo(slat, ry);
        ctx.lineTo(slat - 4, ry + rh);
        ctx.stroke();
      }

      // Wooden manger / feed trough (soimi)
      const mx = p.x1 + 16;
      const mw = (p.x2 - p.x1) - 32;
      // Dark interior trough with oats/hay
      ctx.fillStyle = '#2b1b10';
      ctx.fillRect(mx, 182, mw, 22);
      ctx.fillStyle = '#c4a254';
      ctx.fillRect(mx + 14, 187, mw - 28, 12);
      // Heavy timber front board
      ctx.fillStyle = '#5c3c24';
      ctx.fillRect(mx - 2, 198, mw + 4, 28);
      ctx.strokeStyle = '#2d1c10';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(mx - 2, 198, mw + 4, 28);
      // Support legs under manger
      ctx.fillStyle = '#3d2717';
      ctx.fillRect(mx + 8, 226, 12, 14);
      ctx.fillRect(mx + mw - 20, 226, 12, 14);

      // Forged iron tethering ring (kiinnitysrengas)
      ctx.fillStyle = '#22201e';
      ctx.beginPath();
      ctx.arc(p.cx, 211, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5e5a54';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.cx, 217, 7, 0, Math.PI * 2);
      ctx.stroke();

      // Optional hand-painted wooden stall plaque
      if (p.plaque) {
        ctx.fillStyle = '#3e2716';
        ctx.fillRect(p.cx - 34, 102, 68, 18);
        ctx.strokeStyle = '#20130a';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.cx - 34, 102, 68, 18);
        ctx.fillStyle = '#efe2c0';
        ctx.font = '700 11px Fraunces, Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.plaque, p.cx, 111.5);
      }
    }

    // Scattered loose straw wisps in the central aisle
    ctx.lineCap = 'round';
    for (let i = 0; i < 34; i++) {
      const sx = 230 + ((i * 97) % 810);
      const sy = 408 + ((i * 53) % 210);
      const ang = ((i * 7) % 10 - 5) * 0.25;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(216, 182, 102, 0.52)' : 'rgba(168, 132, 62, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(ang) * 11, sy + Math.sin(ang) * 11);
      ctx.stroke();
    }

    // --- Left Wall: 1700s Finnish Stable Tool Rack (työkaluteline) ---
    ctx.save();
    // Wooden wall rack bar
    ctx.fillStyle = '#4a301d';
    ctx.fillRect(114, 212, 86, 12);
    ctx.strokeStyle = '#24160d';
    ctx.lineWidth = 2;
    ctx.strokeRect(114, 212, 86, 12);

    // 1) Pitchfork (heinähanko) leaning against left wall
    ctx.strokeStyle = '#8b6844';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(132, 224);
    ctx.lineTo(140, 358);
    ctx.stroke();
    // Forged iron 3-tine fork head at top
    ctx.strokeStyle = '#474542';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(123, 218); ctx.lineTo(141, 218);
    ctx.moveTo(123, 218); ctx.lineTo(121, 192);
    ctx.moveTo(132, 224); ctx.lineTo(132, 190);
    ctx.moveTo(141, 218); ctx.lineTo(143, 192);
    ctx.stroke();

    // 2) Traditional carved wooden shovel (puulapio)
    ctx.strokeStyle = '#7e5d3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(160, 218);
    ctx.lineTo(160, 326);
    ctx.stroke();
    ctx.fillStyle = '#6d4e2f';
    ctx.beginPath();
    ctx.roundRect(148, 322, 24, 34, 4);
    ctx.fill();
    ctx.strokeStyle = '#3a2716';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 3) Tied birch-twig broom (varpuluuta)
    ctx.strokeStyle = '#8c6a43';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(186, 216);
    ctx.lineTo(188, 318);
    ctx.stroke();
    ctx.fillStyle = '#6e4e2a';
    ctx.beginPath();
    ctx.moveTo(183, 316);
    ctx.lineTo(193, 316);
    ctx.lineTo(203, 358);
    ctx.lineTo(175, 358);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#432d16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(182, 324); ctx.lineTo(194, 324);
    ctx.moveTo(180, 332); ctx.lineTo(196, 332);
    ctx.stroke();
    ctx.restore();

    // --- Right Wall: 1700s Finnish Harness & Tack Rack (valjasnaulakko) ---
    ctx.save();
    ctx.fillStyle = '#4a301d';
    ctx.fillRect(1080, 212, 86, 12);
    ctx.strokeStyle = '#24160d';
    ctx.lineWidth = 2;
    ctx.strokeRect(1080, 212, 86, 12);

    // Wooden horse collar (länget)
    ctx.strokeStyle = '#7d5530';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(1106, 266, 16, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#3c2414';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(1106, 266, 12, 25, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Leather bridle & hanging reins (suitset)
    ctx.strokeStyle = '#3b2416';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(1144, 246, 11, 0, Math.PI * 2);
    ctx.moveTo(1138, 256); ctx.quadraticCurveTo(1134, 296, 1144, 318);
    ctx.moveTo(1150, 256); ctx.quadraticCurveTo(1154, 296, 1144, 318);
    ctx.stroke();
    // Iron bit ring
    ctx.strokeStyle = '#7c7872';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1144, 262, 4, 0, Math.PI * 2);
    ctx.stroke();

    // Coiled hemp rope (hamppuköysi)
    ctx.strokeStyle = '#b99c68';
    ctx.lineWidth = 3.5;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.ellipse(1112, 344 + r * 3, 15, 9, 0.15, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Two forged iron horseshoes (hevosenkengät) on pegs
    ctx.strokeStyle = '#5c5954';
    ctx.lineWidth = 3.5;
    for (const hx of [1142, 1158]) {
      ctx.beginPath();
      ctx.arc(hx, 340, 6.5, Math.PI * 0.15, Math.PI * 0.85, true);
      ctx.stroke();
    }
    ctx.restore();

    // --- South Wall & Wide Double Timber Barn Doors (exit back to Kotitila) ---
    const doorLeft = K.stable.exitDoor.x - K.stable.exitDoor.halfW;
    const doorRight = K.stable.exitDoor.x + K.stable.exitDoor.halfW;

    // South log wall left & right segments
    ctx.fillStyle = '#28190f';
    ctx.fillRect(0, wallBottom, doorLeft, H - wallBottom);
    ctx.fillRect(doorRight, wallBottom, W - doorRight, H - wallBottom);
    ctx.fillStyle = '#3d2718';
    ctx.fillRect(wallLeft, wallBottom, doorLeft - wallLeft, 12);
    ctx.fillRect(doorRight, wallBottom, wallRight - doorRight, 12);

    // Cool yard twilight spilling through open stable doorway
    const doorGlow = ctx.createLinearGradient(0, H, 0, wallBottom - 65);
    doorGlow.addColorStop(0, 'rgba(130, 178, 158, 0.34)');
    doorGlow.addColorStop(0.55, 'rgba(120, 165, 145, 0.12)');
    doorGlow.addColorStop(1, 'rgba(120, 165, 145, 0)');
    ctx.fillStyle = doorGlow;
    ctx.fillRect(doorLeft - 24, wallBottom - 65, (doorRight - doorLeft) + 48, H - (wallBottom - 65));

    // Heavy wooden threshold beam (kynnys)
    ctx.fillStyle = '#63472d';
    ctx.fillRect(doorLeft, wallBottom + 2, doorRight - doorLeft, 18);
    ctx.strokeStyle = '#2b1b0f';
    ctx.lineWidth = 2;
    ctx.strokeRect(doorLeft, wallBottom + 2, doorRight - doorLeft, 18);

    // Open timber double door leaves with forged iron strap hinges
    ctx.fillStyle = '#52241c';
    ctx.fillRect(doorLeft - 26, wallBottom - 6, 26, 62);
    ctx.fillRect(doorRight, wallBottom - 6, 26, 62);
    ctx.strokeStyle = '#26140e';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(doorLeft - 26, wallBottom - 6, 26, 62);
    ctx.strokeRect(doorRight, wallBottom - 6, 26, 62);
    // Wrought-iron hinges
    ctx.fillStyle = '#2a2826';
    ctx.fillRect(doorLeft - 22, wallBottom + 6, 18, 5);
    ctx.fillRect(doorLeft - 22, wallBottom + 36, 18, 5);
    ctx.fillRect(doorRight + 4, wallBottom + 6, 18, 5);
    ctx.fillRect(doorRight + 4, wallBottom + 36, 18, 5);
  };

  art.drawStableDivider = function (ctx, x, hasLantern) {
    ctx.save();
    // Floor contact shadow under divider
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.fillRect(x - 11, 188, 22, 214);

    // Sturdy horizontal plank stall partition wall (pilttuun väliseinä)
    ctx.fillStyle = '#5a3b23';
    ctx.fillRect(x - 8, 185, 16, 206);
    ctx.strokeStyle = '#26170d';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 8, 185, 16, 206);

    // Timber rail notches along partition top
    ctx.fillStyle = '#6e492c';
    ctx.fillRect(x - 6, 185, 12, 198);
    ctx.strokeStyle = '#332012';
    ctx.lineWidth = 1.5;
    for (let y = 218; y < 385; y += 34) {
      ctx.beginPath();
      ctx.moveTo(x - 7, y);
      ctx.lineTo(x + 7, y);
      ctx.stroke();
    }

    // Thick vertical end post (pilttuupylväs)
    ctx.fillStyle = '#472d1a';
    ctx.fillRect(x - 11, 354, 22, 46);
    ctx.fillStyle = '#6b472b';
    ctx.fillRect(x - 13, 348, 26, 10);
    ctx.strokeStyle = '#22140b';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 11, 354, 22, 46);
    ctx.strokeRect(x - 13, 348, 26, 10);

    // Optional hanging wrought-iron tallow lantern (lyhty)
    if (hasLantern) {
      const flicker = 0.88 + Math.sin(K.state.time * 7.5 + x) * 0.12;
      ctx.strokeStyle = '#2b2826';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, 352);
      ctx.lineTo(x, 336);
      ctx.stroke();

      ctx.fillStyle = '#2c2926';
      ctx.fillRect(x - 8, 322, 16, 20);
      ctx.fillStyle = `rgba(255, 224, 132, ${flicker})`;
      ctx.fillRect(x - 5, 326, 10, 12);
      ctx.fillStyle = '#22201e';
      ctx.beginPath();
      ctx.moveTo(x - 10, 322);
      ctx.lineTo(x, 314);
      ctx.lineTo(x + 10, 322);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  art.drawStableOatChest = function (ctx) {
    const p = K.stable.props.oatChest;
    ctx.save();
    ctx.translate(p.x, p.y);

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 18, 44, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden oat bin (kauralaari)
    ctx.fillStyle = '#694729';
    ctx.fillRect(-38, -32, 62, 48);
    ctx.strokeStyle = '#2a1a0e';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-38, -32, 62, 48);
    // Plank lines & iron corner straps
    ctx.fillStyle = '#33302d';
    ctx.fillRect(-38, -28, 62, 4);
    ctx.fillRect(-38, 4, 62, 4);
    // Open top showing golden oats
    ctx.fillStyle = '#cfa957';
    ctx.fillRect(-33, -38, 52, 10);
    // Tilted wooden lid
    ctx.fillStyle = '#53361e';
    ctx.fillRect(-40, -44, 66, 8);
    ctx.strokeRect(-40, -44, 66, 8);
    // Wooden feeding scoop (kauha) resting on bin
    ctx.fillStyle = '#a87d4b';
    ctx.beginPath();
    ctx.ellipse(-6, -38, 9, 4.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7e5932';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(2, -39);
    ctx.lineTo(15, -44);
    ctx.stroke();

    // Plump burlap grain sack (kaurasäkki) leaning beside chest
    ctx.fillStyle = '#a5895b';
    ctx.beginPath();
    ctx.ellipse(24, 2, 18, 24, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6c5636';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Tied sack neck
    ctx.fillStyle = '#8d7349';
    ctx.beginPath();
    ctx.moveTo(16, -20);
    ctx.lineTo(28, -22);
    ctx.lineTo(24, -30);
    ctx.lineTo(14, -27);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4e3b22';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(15, -19);
    ctx.lineTo(29, -21);
    ctx.stroke();

    ctx.restore();
  };

  art.drawStableWaterStation = function (ctx) {
    const p = K.stable.props.waterStation;
    ctx.save();
    ctx.translate(p.x, p.y);

    // Shadows
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(8, 12, 24, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(-26, 22, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Coopered wooden water bucket / tub (vesisaavi / puukiulu)
    ctx.fillStyle = '#6a4629';
    ctx.beginPath();
    ctx.moveTo(-12, -26);
    ctx.lineTo(28, -26);
    ctx.lineTo(24, 10);
    ctx.lineTo(-8, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2a1a0e';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Iron hoops
    ctx.strokeStyle = '#33312e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-11, -14); ctx.lineTo(27, -14);
    ctx.moveTo(-9, 1); ctx.lineTo(25, 1);
    ctx.stroke();
    // Water surface inside bucket
    ctx.fillStyle = '#4f7a82';
    ctx.beginPath();
    ctx.ellipse(8, -26, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(218, 242, 246, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(6, -26, 9, 0.2, 1.8);
    ctx.stroke();

    // Low wooden grooming stool (jakkara)
    ctx.fillStyle = '#52341d';
    ctx.fillRect(-40, 2, 5, 18);
    ctx.fillRect(-16, 2, 5, 18);
    ctx.fillStyle = '#7b5434';
    ctx.beginPath();
    ctx.ellipse(-26, 2, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2d1c0f';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Horse brush (harja) resting on stool
    ctx.fillStyle = '#9c6e42';
    ctx.beginPath();
    ctx.ellipse(-26, 0, 8, 4.5, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3f2814';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  };

  art.drawStableHayPile = function (ctx) {
    const p = K.stable.props.hayPile;
    ctx.save();
    ctx.translate(p.x, p.y);

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 64, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#9d7c34';
    ctx.beginPath();
    ctx.ellipse(0, 0, 56, 28, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bfa04b';
    ctx.beginPath();
    ctx.ellipse(-8, -10, 42, 22, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d7b762';
    ctx.beginPath();
    ctx.ellipse(6, -16, 26, 14, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Crisp hay strands
    ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const rx = Math.cos(a) * (20 + (i % 3) * 14);
      const ry = Math.sin(a) * (10 + (i % 2) * 8) - 6;
      ctx.strokeStyle = i % 2 === 0 ? '#e5c976' : '#856526';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + Math.cos(a + 0.4) * 14, ry + Math.sin(a + 0.4) * 9);
      ctx.stroke();
    }
    ctx.restore();
  };

  art.drawStableLighting = function (ctx) {
    ctx.save();
    // Soft slanted light shafts from the two back windows
    for (const wx of [360, 920]) {
      const shaft = ctx.createLinearGradient(wx, 95, wx + 45, 345);
      shaft.addColorStop(0, 'rgba(255, 232, 168, 0.15)');
      shaft.addColorStop(1, 'rgba(255, 232, 168, 0)');
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(wx - 34, 98);
      ctx.lineTo(wx + 34, 98);
      ctx.lineTo(wx + 88, 345);
      ctx.lineTo(wx - 10, 345);
      ctx.closePath();
      ctx.fill();
    }

    // Warm flickering candlelight pools from the two hanging stall lanterns
    for (const lx of [220, 1060]) {
      const pulse = 0.22 + Math.sin(K.state.time * 6.5 + lx) * 0.03;
      const glow = ctx.createRadialGradient(lx, 332, 8, lx, 332, 230);
      glow.addColorStop(0, `rgba(255, 206, 112, ${pulse})`);
      glow.addColorStop(0.5, `rgba(240, 166, 76, ${pulse * 0.38})`);
      glow.addColorStop(1, 'rgba(240, 166, 76, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, 332, 230, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  art.drawStableMouse = function (ctx) {
    const m = K.stableMouse;
    if (!m.active) return;

    ctx.save();
    const bob = m.phase === 'pause' ? 0 : Math.abs(Math.sin(m.walkTime * 2.2)) * 2.5;
    ctx.translate(m.x, m.y - bob);
    ctx.scale(m.facing * 1.25, 1.25);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, bob + 2.5, 11, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Long trailing pink tail
    ctx.strokeStyle = '#c89b96';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-9, -3);
    ctx.quadraticCurveTo(-17, -2 + Math.sin(K.state.time * 14) * 3, -23, -5);
    ctx.stroke();

    // Plump mouse body
    ctx.fillStyle = '#7e766e';
    ctx.beginPath();
    ctx.ellipse(0, -4.5, 9.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pointed snout
    ctx.beginPath();
    ctx.ellipse(8.5, -4, 4.5, 3.2, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Round ear
    ctx.fillStyle = '#6f6760';
    ctx.beginPath();
    ctx.arc(4.5, -9, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8a6a0';
    ctx.beginPath();
    ctx.arc(4.7, -9, 2.0, 0, Math.PI * 2);
    ctx.fill();

    // Tiny dark eye & pink nose
    ctx.fillStyle = '#181412';
    ctx.beginPath();
    ctx.arc(8.5, -5.2, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0a29d';
    ctx.beginPath();
    ctx.arc(12.6, -3.8, 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  art.drawStableCat = function (ctx) {
    const c = K.stableCat;
    ctx.save();

    const isStalking = c.mode === 'stalk';
    const isPouncing = c.mode === 'pounce';
    const isWalking = c.mode === 'wander' || isStalking;
    const isHappy = c.petTimer > 0;

    let hop = 0;
    if (isPouncing) {
      const t = 1 - c.pounceTimer / c.pounceDur;
      hop = Math.sin(K.clamp(t, 0, 1) * Math.PI) * 28;
    } else if (isHappy && c.petTimer > 1.15) {
      hop = Math.sin(((c.petTimer - 1.15) / 0.45) * Math.PI) * 9;
    }

    const crouch = isStalking ? 5.5 : 0;
    const scale = 1.35;

    ctx.translate(c.x, c.y - hop);
    ctx.scale(c.facing * scale, scale);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, hop / scale + 4, isStalking ? 22 : 18, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tail (upright curved sway normally; low & rapidly twitching when stalking)
    ctx.strokeStyle = '#c47232';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (isStalking) {
      const twitch = Math.sin(c.tailPhase * 3.4) * 5;
      ctx.moveTo(-14, -9 + crouch);
      ctx.quadraticCurveTo(-24, -7 + crouch, -30, -11 + crouch + twitch);
    } else {
      const sway = Math.sin(c.tailPhase) * 4.5;
      ctx.moveTo(-13, -13);
      ctx.quadraticCurveTo(-24, -22, -20 + sway, -31);
    }
    ctx.stroke();

    // Legs / paws
    const stride = isWalking ? Math.sin(c.walkTime) * (isStalking ? 3.5 : 4.5) : 0;
    ctx.strokeStyle = '#b9692b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    if (isPouncing) {
      ctx.moveTo(-10, -8); ctx.lineTo(-16, 1);
      ctx.moveTo(-5, -8); ctx.lineTo(-10, 2);
      ctx.moveTo(8, -10); ctx.lineTo(18, -3);
      ctx.moveTo(11, -10); ctx.lineTo(20, -6);
    } else {
      ctx.moveTo(-10, -10 + crouch); ctx.lineTo(-10 - stride, 3);
      ctx.moveTo(-4, -10 + crouch); ctx.lineTo(-4 + stride, 3);
      ctx.moveTo(7, -10 + crouch); ctx.lineTo(7 + stride, 3);
      ctx.moveTo(12, -10 + crouch); ctx.lineTo(12 - stride, 3);
    }
    ctx.stroke();

    // Cream white paws
    if (!isPouncing) {
      ctx.fillStyle = '#f5ead6';
      ctx.beginPath();
      ctx.arc(-10 - stride, 3.2, 2.2, 0, Math.PI * 2);
      ctx.arc(-4 + stride, 3.2, 2.2, 0, Math.PI * 2);
      ctx.arc(7 + stride, 3.2, 2.2, 0, Math.PI * 2);
      ctx.arc(12 - stride, 3.2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Body (warm Finnish ginger tabby)
    ctx.fillStyle = '#d4823b';
    ctx.beginPath();
    ctx.ellipse(0, -13 + crouch, isStalking ? 17 : 15, isStalking ? 7.5 : 9.5, isPouncing ? -0.18 : 0, 0, Math.PI * 2);
    ctx.fill();

    // Cream chest fluff
    ctx.fillStyle = '#f3e7d0';
    ctx.beginPath();
    ctx.ellipse(10, -12 + crouch, 5.5, 5.5, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Tabby stripes on back
    ctx.strokeStyle = '#99501c';
    ctx.lineWidth = 2.2;
    for (const sx of [-7, -2, 3]) {
      ctx.beginPath();
      ctx.moveTo(sx, -20 + crouch);
      ctx.lineTo(sx - 1.5, -13 + crouch);
      ctx.stroke();
    }

    // Head
    const headX = isStalking ? 17 : 14;
    const headY = isStalking ? -14 + crouch : -22;
    ctx.fillStyle = '#d98840';
    ctx.beginPath();
    ctx.arc(headX, headY, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // Pointed cat ears
    ctx.fillStyle = '#c47232';
    ctx.beginPath();
    ctx.moveTo(headX - 6, headY - 5);
    ctx.lineTo(headX - 4, headY - 14);
    ctx.lineTo(headX + 1, headY - 7);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(headX + 1, headY - 7);
    ctx.lineTo(headX + 5, headY - 14);
    ctx.lineTo(headX + 7, headY - 5);
    ctx.closePath();
    ctx.fill();

    // Soft pink inner ear
    ctx.fillStyle = '#ebb0a6';
    ctx.beginPath();
    ctx.moveTo(headX + 2.5, headY - 7.5);
    ctx.lineTo(headX + 4.8, headY - 11.8);
    ctx.lineTo(headX + 5.8, headY - 6.5);
    ctx.closePath();
    ctx.fill();

    // Cream muzzle & pink nose
    ctx.fillStyle = '#f5ead6';
    ctx.beginPath();
    ctx.ellipse(headX + 5.5, headY + 2.2, 3.8, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e3948b';
    ctx.beginPath();
    ctx.arc(headX + 8.2, headY + 1.2, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (happy closed arcs when petted, bright alert green eyes otherwise)
    if (isHappy) {
      ctx.strokeStyle = '#241a14';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(headX + 3.5, headY - 1, 2.3, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#84cf65';
      ctx.beginPath();
      ctx.arc(headX + 3.8, headY - 1.5, isStalking ? 2.6 : 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#181410';
      ctx.beginPath();
      ctx.ellipse(headX + 4.3, headY - 1.5, isStalking ? 1.4 : 0.9, 1.7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Delicate whiskers
    ctx.strokeStyle = 'rgba(248, 240, 224, 0.72)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(headX + 6, headY + 2); ctx.lineTo(headX + 13, headY + 0.8);
    ctx.moveTo(headX + 6, headY + 3); ctx.lineTo(headX + 13, headY + 3.8);
    ctx.stroke();

    ctx.restore();
  };
})();