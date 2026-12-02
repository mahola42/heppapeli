// 90's-style illustrated title screen ("Tyttö ja hevonen")
(function () {
  const K = (window.Kotipolku = window.Kotipolku || {});

  K.renderStartScreen = function (ctx) {
    const VIEW_W = 960;
    const VIEW_H = 540;

    ctx.clearRect(0, 0, K.VIEW_W, K.VIEW_H);
    ctx.save();
    ctx.scale(K.VIEW_W / VIEW_W, K.VIEW_H / VIEW_H);

    // Banded 90's midnight twilight sky
    const bands = [
      { y: 0, h: 70, c: '#080c17' },
      { y: 70, h: 70, c: '#0d1526' },
      { y: 140, h: 70, c: '#132036' },
      { y: 210, h: 80, c: '#1b2d42' },
      { y: 290, h: 90, c: '#16242c' }
    ];
    for (const b of bands) {
      ctx.fillStyle = b.c;
      ctx.fillRect(0, b.y, VIEW_W, b.h);
    }

    // Pale full moon
    const moonGlow = ctx.createRadialGradient(480, 165, 16, 480, 165, 140);
    moonGlow.addColorStop(0, 'rgba(235, 242, 224, 0.35)');
    moonGlow.addColorStop(1, 'rgba(235, 242, 224, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(480, 165, 140, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e7ecd8';
    ctx.beginPath();
    ctx.arc(480, 165, 34, 0, Math.PI * 2);
    ctx.fill();

    // Distant spruce silhouettes
    ctx.fillStyle = '#0c1518';
    for (let x = -20; x < VIEW_W + 40; x += 48) {
      const h = 150 + ((x * 37) % 90);
      ctx.beginPath();
      ctx.moveTo(x, 345);
      ctx.lineTo(x + 28, 345 - h);
      ctx.lineTo(x + 56, 345);
      ctx.closePath();
      ctx.fill();
    }

    // Dark forest floor & path toward viewer
    ctx.fillStyle = '#0e1815';
    ctx.fillRect(0, 325, VIEW_W, VIEW_H - 325);

    ctx.fillStyle = '#2d2922';
    ctx.beginPath();
    ctx.moveTo(455, 325);
    ctx.lineTo(505, 325);
    ctx.lineTo(665, VIEW_H);
    ctx.lineTo(295, VIEW_H);
    ctx.closePath();
    ctx.fill();

    // Dark foreground spruce framing
    ctx.fillStyle = '#060b0b';
    const fgSpruces = [
      { x: 40, y: 490, s: 1.9 },
      { x: 145, y: 455, s: 1.55 },
      { x: 245, y: 410, s: 1.25 },
      { x: 715, y: 410, s: 1.25 },
      { x: 815, y: 455, s: 1.55 },
      { x: 920, y: 490, s: 1.9 }
    ];
    for (const sp of fgSpruces) {
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.scale(sp.s, sp.s);
      ctx.beginPath();
      ctx.moveTo(0, -180);
      ctx.lineTo(-55, -20);
      ctx.lineTo(55, -20);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Gleaming blinking eyes in the dark woods
    for (const e of K.titleEyes) {
      const blinkCycle = (K.state.time + e.blinkOffset) % 5.2;
      if (blinkCycle > 4.95) continue;
      const glow = ctx.createRadialGradient(e.x, e.y, 1, e.x, e.y, 18 * e.s);
      glow.addColorStop(0, 'rgba(245, 224, 110, 0.35)');
      glow.addColorStop(1, 'rgba(245, 224, 110, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(e.x, e.y, 18 * e.s, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = e.c;
      ctx.beginPath();
      ctx.ellipse(e.x - 5 * e.s, e.y, 2.8 * e.s, 1.8 * e.s, 0, 0, Math.PI * 2);
      ctx.ellipse(e.x + 5 * e.s, e.y, 2.8 * e.s, 1.8 * e.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Girl with warm lantern & Apila on the center path
    ctx.save();
    ctx.translate(480, 418);
    ctx.scale(1.45, 1.45);

    const lGlow = ctx.createRadialGradient(-26, -24, 4, -26, -24, 72);
    lGlow.addColorStop(0, 'rgba(255, 208, 112, 0.65)');
    lGlow.addColorStop(1, 'rgba(255, 208, 112, 0)');
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(-26, -24, 72, 0, Math.PI * 2);
    ctx.fill();

    // Render horse beside girl temporarily
    const prevX = K.horse.x;
    const prevY = K.horse.y;
    const prevF = K.horse.facing;
    const prevM = K.horse.moving;
    const prevR = K.state.isRiding;
    K.horse.x = 24;
    K.horse.y = 4;
    K.horse.facing = -1;
    K.horse.moving = false;
    K.state.isRiding = false;
    K.art.drawHorse(ctx);
    K.horse.x = prevX;
    K.horse.y = prevY;
    K.horse.facing = prevF;
    K.horse.moving = prevM;
    K.state.isRiding = prevR;

    K.art.drawGirl(ctx, -16, 6, 1, 0, false);

    // Warm lantern in hand
    ctx.fillStyle = '#ffe594';
    ctx.beginPath();
    ctx.arc(-26, -24, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Subtle 90's scanline texture
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let y = 0; y < VIEW_H; y += 4) {
      ctx.fillRect(0, y, VIEW_W, 1);
    }

    // Embossed 90's Gold Title
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '700 56px Fraunces, Georgia, serif';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillText('Tyttö ja hevonen', VIEW_W / 2 + 3, 96);
    const titleGrad = ctx.createLinearGradient(0, 48, 0, 102);
    titleGrad.addColorStop(0, '#fff2c2');
    titleGrad.addColorStop(0.5, '#e6b85c');
    titleGrad.addColorStop(1, '#a86e28');
    ctx.fillStyle = titleGrad;
    ctx.fillText('Tyttö ja hevonen', VIEW_W / 2, 93);

    // Pulsing bottom prompt
    const pulse = 0.55 + Math.sin(K.state.time * 3.4) * 0.4;
    ctx.font = '800 18px Nunito, sans-serif';
    ctx.fillStyle = `rgba(244, 236, 214, ${pulse})`;
    ctx.fillText('paina mitä tahansa nappia aloittaaksesi peli', VIEW_W / 2, VIEW_H - 34);
    ctx.restore();

    // Testing shortcut button: start directly on the farm
    const btn = (K.titleFarmBtn = { x: 716, y: 492, w: 226, h: 34 });
    ctx.save();
    ctx.fillStyle = 'rgba(16, 25, 24, 0.88)';
    ctx.strokeStyle = 'rgba(230, 184, 92, 0.78)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 17);
    ctx.fill();
    ctx.stroke();
    ctx.font = '700 13.5px Nunito, sans-serif';
    ctx.fillStyle = '#f4ebd8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Testi: Aloita Kotitilalta (F)', btn.x + btn.w / 2, btn.y + btn.h / 2 + 0.5);
    ctx.restore();

    ctx.restore();
  };
})();