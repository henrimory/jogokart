/* ==========================================================================
   SUPER MARIO KART ARCADE - PIXEL ART SPRITE ENGINE
   Procedural 16-Bit Pixel Art Renderer (Offscreen Canvases)
   ========================================================================== */

class SpriteEngine {
  constructor() {
    this.cache = {};
  }

  // Helper to create an offscreen canvas of given size
  createOffscreenCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { canvas, ctx };
  }

  // Utility to render pixel grids easily
  drawPixelMatrix(ctx, matrix, colorMap, pixelSize = 2, offsetX = 0, offsetY = 0) {
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        const key = matrix[r][c];
        if (key && colorMap[key]) {
          ctx.fillStyle = colorMap[key];
          ctx.fillRect(offsetX + c * pixelSize, offsetY + r * pixelSize, pixelSize, pixelSize);
        }
      }
    }
  }

  // --- 1. MARIO KART SPRITE ---
  getMarioKart(angle = 0, isSpinning = false) {
    const key = `mario_${angle}_${isSpinning}`;
    if (this.cache[key]) return this.cache[key];

    const size = 40;
    const { canvas, ctx } = this.createOffscreenCanvas(size, size);

    ctx.save();
    ctx.translate(size / 2, size / 2);
    if (isSpinning) {
      ctx.rotate(angle);
    } else {
      ctx.rotate(angle * 0.15); // Slight steering tilt
    }

    const p = 2; // Pixel size
    // 16x16 matrix for Mario Kart (Top-Down)
    const grid = [
      "....WW....WW....",
      "...WWWW..WWWW...",
      "...RRRRRRRRRR...",
      "...RRRRRRRRRR...",
      "...RRLMMMMLLR...",
      "...RRLMMMMLLR...",
      "...RRLMMMMLLR...",
      "...RRRRRRRRRR...",
      "...BBBBBBBBBB...",
      "...BBBBBBBBBB...",
      "...BBBBBBBBBB...",
      "...WWWW..WWWW...",
      "....WW....WW....",
      "................",
    ];

    const colorMap = {
      'R': '#e52521', // Mario Red
      'B': '#0025a0', // Blue Overalls
      'M': '#ffcccb', // Skin tone
      'L': '#783800', // Brown hair
      'W': '#222222', // Black Tires
      '.': null
    };

    this.drawPixelMatrix(ctx, grid, colorMap, p, -16, -14);

    // Draw Cap detail (Red with white M circle)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -2, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e52521';
    ctx.font = 'bold 5px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('M', 0, -2);

    ctx.restore();

    this.cache[key] = canvas;
    return canvas;
  }

  // --- 2. RIVAL KART SPRITES ---
  getRivalKart(type = 'koopa') {
    const key = `rival_${type}`;
    if (this.cache[key]) return this.cache[key];

    const size = 36;
    const { canvas, ctx } = this.createOffscreenCanvas(size, size);

    const colors = {
      luigi: { body: '#43b047', head: '#ffcccb', cap: '#43b047' },
      peach: { body: '#ff69b4', head: '#ffe0bd', cap: '#ffd700' },
      bowser: { body: '#2e7d32', head: '#ff9800', cap: '#d32f2f' },
      toad: { body: '#1e88e5', head: '#ffffff', cap: '#e52521' }
    };

    const palette = colors[type] || colors.koopa;

    ctx.save();
    ctx.translate(size / 2, size / 2);

    // Wheels
    ctx.fillStyle = '#111';
    ctx.fillRect(-14, -12, 5, 8);
    ctx.fillRect(9, -12, 5, 8);
    ctx.fillRect(-14, 6, 5, 8);
    ctx.fillRect(9, 6, 5, 8);

    // Kart Body
    ctx.fillStyle = palette.body;
    ctx.fillRect(-10, -10, 20, 22);

    // Driver Head / Cap
    ctx.fillStyle = palette.head;
    ctx.beginPath();
    ctx.arc(0, -2, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.cap;
    ctx.fillRect(-4, -6, 8, 4);

    ctx.restore();
    this.cache[key] = canvas;
    return canvas;
  }

  // --- 3. GREEN SHELL (CASCO VERDE) ---
  getGreenShell(frame = 0) {
    const key = `green_shell_${frame % 4}`;
    if (this.cache[key]) return this.cache[key];

    const size = 24;
    const { canvas, ctx } = this.createOffscreenCanvas(size, size);

    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate((frame % 4) * (Math.PI / 2));

    // Outer Rim (White)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    // Inner Green Shell
    ctx.fillStyle = '#43b047';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    // Dark Green Hexagon Pattern
    ctx.fillStyle = '#1b5e20';
    ctx.fillRect(-3, -3, 6, 6);
    ctx.fillRect(-6, -1, 3, 2);
    ctx.fillRect(3, -1, 3, 2);

    ctx.restore();
    this.cache[key] = canvas;
    return canvas;
  }

  // --- 4. BANANA PEEL ---
  getBanana() {
    if (this.cache.banana) return this.cache.banana;

    const size = 20;
    const { canvas, ctx } = this.createOffscreenCanvas(size, size);

    ctx.save();
    ctx.translate(size / 2, size / 2);

    ctx.fillStyle = '#fbd000'; // Banana Yellow
    ctx.beginPath();
    ctx.arc(-2, 0, 6, 0.5, Math.PI * 1.5);
    ctx.fill();

    // Peel ends
    ctx.fillStyle = '#ffe57f';
    ctx.fillRect(0, -6, 4, 3);
    ctx.fillRect(2, 2, 4, 3);

    // Tip stem
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(-2, -7, 2, 2);

    ctx.restore();
    this.cache.banana = canvas;
    return canvas;
  }

  // --- 5. GOOMBA & OIL PUDDLE (MARIO CIRCUIT) ---
  getGoomba(animFrame = 0) {
    const key = `goomba_${animFrame % 2}`;
    if (this.cache[key]) return this.cache[key];

    const size = 28;
    const { canvas, ctx } = this.createOffscreenCanvas(size, size);

    const shift = (animFrame % 2 === 0) ? -1 : 1;

    ctx.save();
    ctx.translate(size / 2, size / 2);

    // Feet
    ctx.fillStyle = '#212121';
    ctx.fillRect(-10 + shift, 6, 7, 5);
    ctx.fillRect(3 - shift, 6, 7, 5);

    // Mushroom Cap Head
    ctx.fillStyle = '#8d6e63'; // Brown
    ctx.beginPath();
    ctx.arc(0, -2, 11, Math.PI, 0, false);
    ctx.fill();
    ctx.fillRect(-11, -2, 22, 8);

    // Face / Eyes
    ctx.fillStyle = '#fff3e0';
    ctx.fillRect(-6, 0, 12, 6);

    // Black Angry Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(-4, 0, 3, 4);
    ctx.fillRect(1, 0, 3, 4);

    ctx.restore();
    this.cache[key] = canvas;
    return canvas;
  }

  getOilPuddle() {
    if (this.cache.oil) return this.cache.oil;

    const size = 36;
    const { canvas, ctx } = this.createOffscreenCanvas(size, size);

    ctx.fillStyle = '#1a1a24';
    ctx.beginPath();
    ctx.ellipse(18, 18, 16, 12, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Oil Gloss Highlights
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.ellipse(14, 14, 6, 3, 0.2, 0, Math.PI * 2);
    ctx.fill();

    this.cache.oil = canvas;
    return canvas;
  }

  // --- 6. CRAB & CHEEP CHEEP (KOOPA BEACH) ---
  getSidestepperCrab(animFrame = 0) {
    const key = `crab_${animFrame % 2}`;
    if (this.cache[key]) return this.cache[key];

    const size = 30;
    const { canvas, ctx } = this.createOffscreenCanvas(size, size);

    ctx.save();
    ctx.translate(size / 2, size / 2);

    const clawY = (animFrame % 2 === 0) ? -4 : -7;

    // Body
    ctx.fillStyle = '#d32f2f';
    ctx.beginPath();
    ctx.ellipse(0, 2, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pincers / Claws
    ctx.fillRect(-12, clawY, 5, 6);
    ctx.fillRect(7, clawY, 5, 6);

    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, -6, 3, 4);
    ctx.fillRect(1, -6, 3, 4);
    ctx.fillStyle = '#000';
    ctx.fillRect(-3, -5, 2, 2);
    ctx.fillRect(2, -5, 2, 2);

    ctx.restore();
    this.cache[key] = canvas;
    return canvas;
  }

  getCheepCheep() {
    if (this.cache.cheep) return this.cache.cheep;

    const size = 28;
    const { canvas, ctx } = this.createOffscreenCanvas(size, size);

    ctx.save();
    ctx.translate(size / 2, size / 2);

    // Body
    ctx.fillStyle = '#e52521';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();

    // Tail & Top Fin
    ctx.fillStyle = '#ffd700'; // Yellow
    ctx.fillRect(-12, -3, 4, 6);
    ctx.fillRect(-2, -12, 4, 4);

    // Big White Eyes & Lips
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(4, -2, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#000';
    ctx.fillRect(5, -2, 2, 2);

    ctx.fillStyle = '#ff9800'; // Pinkish lips
    ctx.fillRect(6, 2, 5, 3);

    ctx.restore();
    this.cache.cheep = canvas;
    return canvas;
  }

  // --- 7. THWOMP & FIRE STATUE (BOWSER'S CASTLE) ---
  getThwomp() {
    if (this.cache.thwomp) return this.cache.thwomp;

    const size = 44;
    const { canvas, ctx } = this.createOffscreenCanvas(size, size);

    // Main Stone Block
    ctx.fillStyle = '#616161';
    ctx.fillRect(4, 4, 36, 36);

    // Border & Spikes
    ctx.fillStyle = '#37474f';
    ctx.strokeRect(4, 4, 36, 36);

    // Top Spikes
    ctx.fillStyle = '#90a4ae';
    for (let x = 6; x < 38; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, 4);
      ctx.lineTo(x + 4, 0);
      ctx.lineTo(x + 8, 4);
      ctx.fill();
    }

    // Angry Face
    ctx.fillStyle = '#d32f2f'; // Glowing Red Eyes
    ctx.fillRect(10, 14, 8, 6);
    ctx.fillRect(26, 14, 8, 6);

    // Teeth
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(12, 26, 20, 8);
    ctx.fillStyle = '#212121';
    ctx.fillRect(16, 26, 3, 8);
    ctx.fillRect(25, 26, 3, 8);

    this.cache.thwomp = canvas;
    return canvas;
  }

  getFireStatue() {
    if (this.cache.fireStatue) return this.cache.fireStatue;

    const size = 36;
    const { canvas, ctx } = this.createOffscreenCanvas(size, size);

    // Bowser Statue Head
    ctx.fillStyle = '#424242';
    ctx.fillRect(4, 4, 28, 28);

    // Glowing Mouth
    ctx.fillStyle = '#ff5722';
    ctx.fillRect(10, 16, 16, 10);

    ctx.fillStyle = '#ffeb3b';
    ctx.fillRect(12, 18, 12, 6);

    this.cache.fireStatue = canvas;
    return canvas;
  }

  // --- 8. PENGUIN & ICE BLOCK (FRAPPE SNOWLAND) ---
  getPenguin(animFrame = 0) {
    const key = `penguin_${animFrame % 2}`;
    if (this.cache[key]) return this.cache[key];

    const size = 28;
    const { canvas, ctx } = this.createOffscreenCanvas(size, size);

    ctx.save();
    ctx.translate(size / 2, size / 2);

    // Black/Dark Blue Body
    ctx.fillStyle = '#1a237e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // White Belly
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, 2, 5, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Yellow Beak & Feet
    ctx.fillStyle = '#ffb300';
    ctx.fillRect(-2, -5, 4, 3);
    ctx.fillRect(-6, 9, 4, 3);
    ctx.fillRect(2, 9, 4, 3);

    ctx.restore();
    this.cache[key] = canvas;
    return canvas;
  }

  getIceBlock() {
    if (this.cache.ice) return this.cache.ice;

    const size = 32;
    const { canvas, ctx } = this.createOffscreenCanvas(size, size);

    ctx.fillStyle = 'rgba(129, 212, 250, 0.85)';
    ctx.fillRect(2, 2, 28, 28);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, 28, 28);

    // Ice Glint
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, 6, 12, 4);
    ctx.fillRect(6, 10, 4, 4);

    this.cache.ice = canvas;
    return canvas;
  }

  // --- 9. CHAIN CHOMP & SHOOTING STAR (RAINBOW ROAD) ---
  getChainChomp(angle = 0) {
    const key = `chomp_${Math.floor(angle * 5) % 10}`;
    if (this.cache[key]) return this.cache[key];

    const size = 40;
    const { canvas, ctx } = this.createOffscreenCanvas(size, size);

    ctx.save();
    ctx.translate(size / 2, size / 2);

    // Dark Iron Sphere Body
    ctx.fillStyle = '#212121';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();

    // White Sharp Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-5, -5, 4, 0, Math.PI * 2);
    ctx.arc(5, -5, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d32f2f';
    ctx.fillRect(-4, -4, 2, 2);
    ctx.fillRect(4, -4, 2, 2);

    // Mouth with Sharp Teeth
    ctx.fillStyle = '#d32f2f';
    ctx.fillRect(-8, 2, 16, 6);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-7, 2, 3, 3);
    ctx.fillRect(-1, 2, 3, 3);
    ctx.fillRect(5, 2, 3, 3);

    ctx.restore();
    this.cache[key] = canvas;
    return canvas;
  }

  getShootingStar() {
    if (this.cache.star) return this.cache.star;

    const size = 30;
    const { canvas, ctx } = this.createOffscreenCanvas(size, size);

    ctx.save();
    ctx.translate(size / 2, size / 2);

    ctx.fillStyle = '#ffea00';
    // 5 point star shape
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(Math.cos((18 + i * 72) * Math.PI / 180) * 12,
                 -Math.sin((18 + i * 72) * Math.PI / 180) * 12);
      ctx.lineTo(Math.cos((54 + i * 72) * Math.PI / 180) * 5,
                 -Math.sin((54 + i * 72) * Math.PI / 180) * 5);
    }
    ctx.closePath();
    ctx.fill();

    // Star Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(-3, -2, 2, 4);
    ctx.fillRect(1, -2, 2, 4);

    ctx.restore();
    this.cache.star = canvas;
    return canvas;
  }

  // --- 10. FINISH LINE BANNER ---
  getFinishLine(width = 300) {
    const key = `finish_${width}`;
    if (this.cache[key]) return this.cache[key];

    const height = 24;
    const { canvas, ctx } = this.createOffscreenCanvas(width, height);

    const tileSize = 12;
    for (let x = 0; x < width; x += tileSize) {
      for (let y = 0; y < height; y += tileSize) {
        const isBlack = ((x / tileSize) + (y / tileSize)) % 2 === 0;
        ctx.fillStyle = isBlack ? '#000000' : '#ffffff';
        ctx.fillRect(x, y, tileSize, tileSize);
      }
    }

    this.cache[key] = canvas;
    return canvas;
  }
}

const spriteManager = new SpriteEngine();
