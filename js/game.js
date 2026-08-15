/* ==========================================================================
   SUPER MARIO KART ARCADE - MAIN GAME ENGINE
   Top-Down Vertical Scrolling Racer
   ========================================================================== */

class GameEngine {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;

    // Viewport Virtual Dimensions (Arcade Fixed Resolution)
    this.V_WIDTH = 360;
    this.V_HEIGHT = 640;

    // UI Elements
    this.hud = document.getElementById('hud');
    this.hudScore = document.getElementById('hudScore');
    this.hudLap = document.getElementById('hudLap');
    this.hudCupName = document.getElementById('hudCupName');
    this.hudBalloons = document.getElementById('hudBalloons');
    this.timerFill = document.getElementById('timerFill');
    this.timerText = document.getElementById('timerText');
    this.highScoreVal = document.getElementById('highScoreVal');

    // Modals
    this.startScreen = document.getElementById('startScreen');
    this.pauseScreen = document.getElementById('pauseScreen');
    this.cupCompleteScreen = document.getElementById('cupCompleteScreen');
    this.gameOverScreen = document.getElementById('gameOverScreen');

    // Game Progression & Cup Configuration
    this.cups = [
      {
        name: 'MARIO CIRCUIT',
        cupTitle: 'Mushroom Cup',
        trackColor: '#45495e',
        offroadColor: '#2e7d32',
        kerbColor1: '#e52521',
        kerbColor2: '#ffffff',
        speed: 4.5,
        decor: 'pipe',
        spawners: ['goomba', 'oil', 'rival']
      },
      {
        name: 'KOOPA BEACH',
        cupTitle: 'Flower Cup',
        trackColor: '#fbc02d',
        offroadColor: '#0288d1',
        kerbColor1: '#0097a7',
        kerbColor2: '#fff9c4',
        speed: 5.2,
        decor: 'palm',
        spawners: ['crab', 'cheep', 'rival']
      },
      {
        name: 'BOWSER CASTLE',
        cupTitle: 'Star Cup',
        trackColor: '#263238',
        offroadColor: '#bf360c',
        kerbColor1: '#e65100',
        kerbColor2: '#37474f',
        speed: 6.0,
        decor: 'lava',
        spawners: ['thwomp', 'fireStatue', 'rival']
      },
      {
        name: 'FRAPPE SNOWLAND',
        cupTitle: 'Special Cup',
        trackColor: '#e0f7fa',
        offroadColor: '#0277bd',
        kerbColor1: '#81d4fa',
        kerbColor2: '#ffffff',
        speed: 6.8,
        decor: 'snowTree',
        spawners: ['penguin', 'ice', 'rival']
      },
      {
        name: 'RAINBOW ROAD',
        cupTitle: 'Rainbow Cup',
        trackColor: 'rainbow',
        offroadColor: '#090a14',
        kerbColor1: '#ff4081',
        kerbColor2: '#7c4dff',
        speed: 7.8,
        decor: 'starDust',
        spawners: ['chomp', 'star', 'rival']
      }
    ];

    // State Variables
    this.currentCupIndex = 0;
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('smk_arcade_highscore') || '0', 10);
    this.lap = 1;
    this.maxLaps = 3;
    this.balloons = 3;
    this.timer = 100; // Percentage 0 - 100
    this.distanceInLap = 0;
    this.lapDistanceGoal = 2200; // Distance required per lap

    this.isPlaying = false;
    this.isPaused = false;
    this.isGameOver = false;
    this.isCupComplete = false;

    // Track Properties
    this.trackScrollY = 0;
    this.trackWidth = 220;
    this.trackLeft = (this.V_WIDTH - this.trackWidth) / 2;
    this.trackRight = this.trackLeft + this.trackWidth;

    // Player State
    this.player = {
      x: this.V_WIDTH / 2,
      y: this.V_HEIGHT - 100,
      width: 32,
      height: 32,
      vx: 0,
      steeringPower: 4.8,
      isSpinning: false,
      spinAngle: 0,
      spinTimer: 0,
      invincibleTimer: 0,
      shootCooldown: 0
    };

    // Game Entities Lists
    this.shells = [];
    this.bananas = [];
    this.obstacles = [];
    this.particles = [];
    this.finishLine = null; // Finish banner entity when lap ends

    // Spawner timers
    this.spawnTimer = 0;
    this.animFrameCounter = 0;

    // Input States
    this.keys = { left: false, right: false, shoot: false };

    this.initCanvasSize();
    this.initEventListeners();
    this.updateHighScoreDisplay();
  }

  initCanvasSize() {
    const resize = () => {
      const container = document.getElementById('game-container');
      this.canvas.width = container.clientWidth;
      this.canvas.height = container.clientHeight;
    };
    window.addEventListener('resize', resize);
    resize();
  }

  updateHighScoreDisplay() {
    if (this.highScoreVal) {
      this.highScoreVal.textContent = String(this.highScore).padStart(6, '0');
    }
  }

  initEventListeners() {
    // Keyboard Controls
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.keys.right = true;
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        this.keys.shoot = true;
        this.shootGreenShell();
      }
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        this.togglePause();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.keys.right = false;
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') this.keys.shoot = false;
    });

    // Touch Buttons
    const btnLeft = document.getElementById('touchLeft');
    const btnRight = document.getElementById('touchRight');
    const btnShoot = document.getElementById('touchShoot');

    const bindTouch = (elem, onPress, onRelease) => {
      if (!elem) return;
      elem.addEventListener('touchstart', (e) => {
        e.preventDefault();
        audioManager.resume();
        onPress();
      });
      elem.addEventListener('touchend', (e) => {
        e.preventDefault();
        onRelease();
      });
    };

    bindTouch(btnLeft, () => this.keys.left = true, () => this.keys.left = false);
    bindTouch(btnRight, () => this.keys.right = true, () => this.keys.right = false);
    bindTouch(btnShoot, () => {
      this.keys.shoot = true;
      this.shootGreenShell();
    }, () => this.keys.shoot = false);

    // Cup Selection Cards on Title
    const cupCards = document.querySelectorAll('.cup-card');
    cupCards.forEach(card => {
      card.addEventListener('click', () => {
        cupCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        this.currentCupIndex = parseInt(card.dataset.cup, 10);
      });
    });

    // UI Buttons
    document.getElementById('startBtn').addEventListener('click', () => this.startGame());
    document.getElementById('resumeBtn').addEventListener('click', () => this.togglePause());
    document.getElementById('restartPauseBtn').addEventListener('click', () => this.startGame());
    document.getElementById('nextCupBtn').addEventListener('click', () => this.nextCup());
    document.getElementById('restartBtn').addEventListener('click', () => this.startGame());
  }

  startGame() {
    audioManager.init();
    audioManager.resume();
    audioManager.startEngine();

    this.score = 0;
    this.lap = 1;
    this.balloons = 3;
    this.timer = 100;
    this.distanceInLap = 0;

    this.isPlaying = true;
    this.isPaused = false;
    this.isGameOver = false;
    this.isCupComplete = false;

    this.resetEntities();
    this.resetPlayerPosition();

    this.startScreen.classList.add('hidden');
    this.pauseScreen.classList.add('hidden');
    this.cupCompleteScreen.classList.add('hidden');
    this.gameOverScreen.classList.add('hidden');
    this.hud.classList.remove('hidden');

    this.updateHUD();
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.gameLoop(t));
  }

  nextCup() {
    this.currentCupIndex = (this.currentCupIndex + 1) % this.cups.length;
    this.lap = 1;
    this.timer = 100; // Full timer restore on new cup!
    this.distanceInLap = 0;

    this.isCupComplete = false;
    this.cupCompleteScreen.classList.add('hidden');

    this.resetEntities();
    this.resetPlayerPosition();
    this.updateHUD();

    audioManager.startEngine();
    requestAnimationFrame((t) => this.gameLoop(t));
  }

  resetPlayerPosition() {
    this.player.x = this.V_WIDTH / 2;
    this.player.y = this.V_HEIGHT - 100;
    this.player.vx = 0;
    this.player.isSpinning = false;
    this.player.spinTimer = 0;
    this.player.invincibleTimer = 60; // 1 sec invincibility on spawn
  }

  resetEntities() {
    this.shells = [];
    this.bananas = [];
    this.obstacles = [];
    this.particles = [];
    this.finishLine = null;
  }

  togglePause() {
    if (!this.isPlaying || this.isGameOver || this.isCupComplete) return;
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      audioManager.stopEngine();
      this.pauseScreen.classList.remove('hidden');
    } else {
      audioManager.startEngine();
      this.pauseScreen.classList.add('hidden');
      this.lastTime = performance.now();
      requestAnimationFrame((t) => this.gameLoop(t));
    }
  }

  // --- GREEN SHELL SHOOTING MECHANIC ---
  shootGreenShell() {
    if (!this.isPlaying || this.isPaused || this.player.isSpinning) return;
    if (this.player.shootCooldown > 0) return;

    this.player.shootCooldown = 15; // Cooldown frames
    audioManager.playShootSound();

    this.shells.push({
      x: this.player.x,
      y: this.player.y - 15,
      vy: -14, // Fast upward velocity
      width: 20,
      height: 20,
      frame: 0
    });
  }

  // --- MAIN GAME LOOP ---
  gameLoop(currentTime) {
    if (!this.isPlaying || this.isPaused) return;

    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;

    this.update(dt);
    this.render();

    this.animFrameCounter++;
    requestAnimationFrame((t) => this.gameLoop(t));
  }

  // --- UPDATE LOGIC ---
  update(dt) {
    const currentCup = this.cups[this.currentCupIndex];
    const scrollSpeed = currentCup.speed;

    // 1. Update Track Scroll & Lap Progress
    this.trackScrollY = (this.trackScrollY + scrollSpeed) % 60;
    this.distanceInLap += scrollSpeed;

    // Update Engine Audio pitch according to speed
    audioManager.updateEngine(scrollSpeed / 5.0);

    // 2. Timer Decay Mechanic
    // Timer depletes steadily over time
    this.timer -= dt * 3.5; 
    if (this.timer <= 0) {
      this.timer = 0;
      this.triggerSpinout('Motor Falhou! Tempo Esgotado');
    }

    // 3. Lap Progression Check
    if (this.distanceInLap >= this.lapDistanceGoal && !this.finishLine) {
      // Spawn Finish Line Banner
      this.finishLine = {
        y: -40,
        height: 24
      };
    }

    if (this.finishLine) {
      this.finishLine.y += scrollSpeed;
      if (this.finishLine.y > this.player.y && !this.finishLine.passed) {
        this.finishLine.passed = true;
        this.completeLap();
      }
    }

    // 4. Player Movement & Steering
    if (this.player.isSpinning) {
      this.player.spinAngle += 0.35;
      this.player.spinTimer--;
      if (this.player.spinTimer <= 0) {
        this.player.isSpinning = false;
        this.player.spinAngle = 0;
      }
    } else {
      if (this.keys.left) {
        this.player.vx = -this.player.steeringPower;
      } else if (this.keys.right) {
        this.player.vx = this.player.steeringPower;
      } else {
        this.player.vx *= 0.8;
      }
      this.player.x += this.player.vx;
    }

    if (this.player.shootCooldown > 0) this.player.shootCooldown--;
    if (this.player.invincibleTimer > 0) this.player.invincibleTimer--;

    // Keep Player inside canvas boundaries & offroad checks
    this.player.x = Math.max(20, Math.min(this.V_WIDTH - 20, this.player.x));

    // Offroad (grass/sand/lava/snow/space) slow/spinout check
    if (this.player.x < this.trackLeft || this.player.x > this.trackRight) {
      // Create tire dirt/smoke particles
      this.createParticles(this.player.x, this.player.y + 10, '#8d6e63', 2);
      if (!this.player.isSpinning && this.player.invincibleTimer <= 0) {
        this.triggerSpinout('Saiu da Pista!');
      }
    }

    // 5. Update Green Shells
    for (let i = this.shells.length - 1; i >= 0; i--) {
      const s = this.shells[i];
      s.y += s.vy;
      s.frame++;

      // Check Shell vs Obstacles/Rivals Collision
      for (let j = this.obstacles.length - 1; j >= 0; j--) {
        const obs = this.obstacles[j];
        if (this.checkCollision(s, obs)) {
          // Destroy both!
          audioManager.playItemSound();
          this.createParticles(obs.x, obs.y, '#ffd700', 8);
          this.score += 250;
          this.timer = Math.min(100, this.timer + 5); // Shell hit grants +5s extra time!
          this.obstacles.splice(j, 1);
          this.shells.splice(i, 1);
          break;
        }
      }

      // Remove offscreen shells
      if (s.y < -30) {
        this.shells.splice(i, 1);
      }
    }

    // 6. Update Bananas
    for (let i = this.bananas.length - 1; i >= 0; i--) {
      const b = this.bananas[i];
      b.y += scrollSpeed * 0.8;

      // Player collision with Banana
      if (!this.player.isSpinning && this.player.invincibleTimer <= 0 && this.checkCollision(this.player, b)) {
        this.bananas.splice(i, 1);
        this.triggerSpinout('Escorregou na Banana!');
        break;
      }

      if (b.y > this.V_HEIGHT + 30) {
        this.bananas.splice(i, 1);
      }
    }

    // 7. Spawner & Obstacle Logic per Cup Theme
    this.spawnTimer++;
    if (this.spawnTimer > 75) {
      this.spawnTimer = 0;
      this.spawnRandomObstacle(currentCup);
    }

    // Update & Move Obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.y += scrollSpeed * (obs.speedMultiplier || 1.0);

      // Unique pattern updates
      if (obs.type === 'goomba' || obs.type === 'crab') {
        obs.x += obs.vx;
        if (obs.x < this.trackLeft + 15 || obs.x > this.trackRight - 15) {
          obs.vx *= -1;
        }
      } else if (obs.type === 'cheep') {
        obs.jumpY = Math.sin(this.animFrameCounter * 0.1 + obs.phase) * 25;
      } else if (obs.type === 'thwomp') {
        if (obs.y > 100 && obs.y < 350 && !obs.hasThudded) {
          obs.hasThudded = true;
          audioManager.playThwompSound();
        }
      } else if (obs.type === 'penguin') {
        obs.x += Math.sin(this.animFrameCounter * 0.08 + obs.phase) * 3;
      } else if (obs.type === 'chomp') {
        obs.chainAngle = Math.sin(this.animFrameCounter * 0.06 + obs.phase) * 40;
        obs.x = obs.baseX + Math.sin(this.animFrameCounter * 0.06 + obs.phase) * 45;
      } else if (obs.type === 'star') {
        obs.y += 3; // Ultra fast shooting star!
      } else if (obs.type === 'rival') {
        // Rival AI drops banana occasionally
        if (Math.random() < 0.005 && obs.y > 50 && obs.y < this.V_HEIGHT - 200) {
          this.bananas.push({
            x: obs.x,
            y: obs.y + 20,
            width: 18,
            height: 18
          });
        }
      }

      // Check Player Collision
      const checkObsY = obs.jumpY ? obs.y + obs.jumpY : obs.y;
      const obsRect = { x: obs.x, y: checkObsY, width: obs.width, height: obs.height };

      if (!this.player.isSpinning && this.player.invincibleTimer <= 0 && this.checkCollision(this.player, obsRect)) {
        if (obs.type === 'oil') {
          this.triggerSpinout('Derrapou no Óleo!');
        } else {
          this.triggerSpinout(`Bateu em ${obs.name || 'Obstáculo'}!`);
        }
      }

      // Remove offscreen obstacles
      if (obs.y > this.V_HEIGHT + 60) {
        this.obstacles.splice(i, 1);
        this.score += 50; // Points for successfully dodging obstacles
        this.timer = Math.min(100, this.timer + 1.5); // Dodging wave adds extra time!
      }
    }

    // 8. Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.05;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    this.updateHUD();
  }

  // --- SPAWNER IMPLEMENTATION ---
  spawnRandomObstacle(currentCup) {
    const spawners = currentCup.spawners;
    const choice = spawners[Math.floor(Math.random() * spawners.length)];
    const spawnX = this.trackLeft + 25 + Math.random() * (this.trackWidth - 50);

    if (choice === 'rival') {
      const rivalTypes = ['luigi', 'peach', 'bowser', 'toad'];
      const rType = rivalTypes[Math.floor(Math.random() * rivalTypes.length)];
      this.obstacles.push({
        type: 'rival',
        name: 'Rival',
        x: spawnX,
        y: -40,
        width: 30,
        height: 30,
        rivalType: rType,
        speedMultiplier: 0.95
      });
    } else if (choice === 'goomba') {
      this.obstacles.push({
        type: 'goomba',
        name: 'Goomba',
        x: spawnX,
        y: -30,
        vx: (Math.random() > 0.5 ? 1 : -1) * 1.5,
        width: 24,
        height: 24,
        speedMultiplier: 0.9
      });
    } else if (choice === 'oil') {
      this.obstacles.push({
        type: 'oil',
        name: 'Óleo',
        x: spawnX,
        y: -30,
        width: 32,
        height: 24,
        speedMultiplier: 1.0
      });
    } else if (choice === 'crab') {
      this.obstacles.push({
        type: 'crab',
        name: 'Caranguejo',
        x: spawnX,
        y: -30,
        vx: (Math.random() > 0.5 ? 1 : -1) * 2.2,
        width: 26,
        height: 22,
        speedMultiplier: 0.95
      });
    } else if (choice === 'cheep') {
      this.obstacles.push({
        type: 'cheep',
        name: 'Cheep Cheep',
        x: spawnX,
        y: -30,
        width: 24,
        height: 24,
        phase: Math.random() * 10,
        jumpY: 0,
        speedMultiplier: 1.0
      });
    } else if (choice === 'thwomp') {
      this.obstacles.push({
        type: 'thwomp',
        name: 'Thwomp',
        x: spawnX,
        y: -60,
        width: 38,
        height: 38,
        speedMultiplier: 1.35,
        hasThudded: false
      });
    } else if (choice === 'fireStatue') {
      this.obstacles.push({
        type: 'fireStatue',
        name: 'Estátua de Fogo',
        x: spawnX,
        y: -40,
        width: 32,
        height: 32,
        speedMultiplier: 1.0
      });
    } else if (choice === 'penguin') {
      this.obstacles.push({
        type: 'penguin',
        name: 'Pinguim',
        x: spawnX,
        y: -30,
        width: 24,
        height: 26,
        phase: Math.random() * 5,
        speedMultiplier: 1.1
      });
    } else if (choice === 'ice') {
      this.obstacles.push({
        type: 'ice',
        name: 'Bloco de Gelo',
        x: spawnX,
        y: -30,
        width: 28,
        height: 28,
        speedMultiplier: 1.0
      });
    } else if (choice === 'chomp') {
      this.obstacles.push({
        type: 'chomp',
        name: 'Chain Chomp',
        baseX: spawnX,
        x: spawnX,
        y: -40,
        width: 34,
        height: 34,
        phase: Math.random() * 5,
        speedMultiplier: 0.95
      });
    } else if (choice === 'star') {
      this.obstacles.push({
        type: 'star',
        name: 'Estrela Cadente',
        x: spawnX,
        y: -40,
        width: 26,
        height: 26,
        speedMultiplier: 1.6
      });
    }
  }

  // --- COLLISION DETECTION (AABB) ---
  checkCollision(rect1, rect2) {
    const p = 4; // Padding for tight hitboxes
    return (
      rect1.x - rect1.width / 2 + p < rect2.x + rect2.width / 2 - p &&
      rect1.x + rect1.width / 2 - p > rect2.x - rect2.width / 2 + p &&
      rect1.y - rect1.height / 2 + p < rect2.y + rect2.height / 2 - p &&
      rect1.y + rect1.height / 2 - p > rect2.y - rect2.height / 2 + p
    );
  }

  // --- SPINOUT / LIFE LOSS MECHANIC ---
  triggerSpinout(reason) {
    audioManager.playSpinoutSound();
    this.player.isSpinning = true;
    this.player.spinTimer = 45; // ~0.75 seconds of spin
    this.player.invincibleTimer = 90; // Invincibility grace period
    this.createParticles(this.player.x, this.player.y, '#e52521', 12);

    this.balloons--;
    this.updateHUD();

    if (this.balloons <= 0) {
      this.triggerGameOver(reason);
    }
  }

  // --- LAP COMPLETION & CUP VICTORY ---
  completeLap() {
    audioManager.playLapSound();
    this.score += 1000;
    this.timer = 100; // Restore timer bar!
    this.distanceInLap = 0;
    this.finishLine = null;

    this.lap++;
    if (this.lap > this.maxLaps) {
      this.triggerCupVictory();
    } else {
      this.updateHUD();
    }
  }

  triggerCupVictory() {
    audioManager.stopEngine();
    audioManager.playVictoryJingle();
    this.isPlaying = false;

    const currentCup = this.cups[this.currentCupIndex];
    document.getElementById('cupCompleteTitle').textContent = `${currentCup.name} CONCLUÍDA!`;
    document.getElementById('cupScoreBonus').textContent = this.score;
    document.getElementById('cupTimeBonus').textContent = `${Math.floor(this.timer)}s`;

    this.cupCompleteScreen.classList.remove('hidden');

    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('smk_arcade_highscore', this.highScore.toString());
      this.updateHighScoreDisplay();
    }
  }

  triggerGameOver(reason) {
    audioManager.stopEngine();
    audioManager.playGameOverJingle();
    this.isPlaying = false;
    this.isGameOver = true;

    document.getElementById('gameOverReason').textContent = reason || 'Seus balões estouraram!';
    document.getElementById('finalScoreVal').textContent = String(this.score).padStart(6, '0');

    this.gameOverScreen.classList.remove('hidden');

    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('smk_arcade_highscore', this.highScore.toString());
      this.updateHighScoreDisplay();
    }
  }

  // --- PARTICLES CREATION ---
  createParticles(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        color: color,
        size: Math.random() * 5 + 2,
        life: 1.0
      });
    }
  }

  // --- UPDATE HUD UI ---
  updateHUD() {
    const currentCup = this.cups[this.currentCupIndex];
    this.hudScore.textContent = String(this.score).padStart(6, '0');
    this.hudLap.textContent = `${Math.min(this.lap, this.maxLaps)}/${this.maxLaps}`;
    this.hudCupName.textContent = currentCup.name;

    // Balloons Display
    let bHTML = '';
    for (let i = 0; i < this.balloons; i++) {
      bHTML += '<span class="balloon-icon">🎈</span>';
    }
    this.hudBalloons.innerHTML = bHTML;

    // Timer Bar
    this.timerFill.style.width = `${Math.max(0, this.timer)}%`;
    this.timerText.textContent = `${Math.ceil(this.timer)}%`;

    if (this.timer < 25) {
      this.timerFill.classList.add('warning');
    } else {
      this.timerFill.classList.remove('warning');
    }
  }

  // ==========================================================================
  // RENDER ENGINE
  // ==========================================================================
  render() {
    // Clear Canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Calculate dynamic aspect scale to match virtual 360x640 resolution
    const scaleX = this.canvas.width / this.V_WIDTH;
    const scaleY = this.canvas.height / this.V_HEIGHT;

    this.ctx.save();
    this.ctx.scale(scaleX, scaleY);

    const currentCup = this.cups[this.currentCupIndex];

    // 1. Draw Offroad Borders (Background)
    if (currentCup.trackColor === 'rainbow') {
      // Dynamic Rainbow Road background gradient
      const rainbowGrad = this.ctx.createLinearGradient(0, 0, 0, this.V_HEIGHT);
      rainbowGrad.addColorStop(0, '#4a148c');
      rainbowGrad.addColorStop(0.5, '#0d47a1');
      rainbowGrad.addColorStop(1, '#004d40');
      this.ctx.fillStyle = rainbowGrad;
    } else {
      this.ctx.fillStyle = currentCup.offroadColor;
    }
    this.ctx.fillRect(0, 0, this.V_WIDTH, this.V_HEIGHT);

    // 2. Draw Scrolling Track
    if (currentCup.trackColor === 'rainbow') {
      // Dynamic Rainbow Road track
      const rGrad = this.ctx.createLinearGradient(this.trackLeft, 0, this.trackRight, 0);
      rGrad.addColorStop(0, '#ff1744');
      rGrad.addColorStop(0.2, '#ff9100');
      rGrad.addColorStop(0.4, '#ffea00');
      rGrad.addColorStop(0.6, '#00e676');
      rGrad.addColorStop(0.8, '#29b6f6');
      rGrad.addColorStop(1, '#d500f9');
      this.ctx.fillStyle = rGrad;
    } else {
      this.ctx.fillStyle = currentCup.trackColor;
    }
    this.ctx.fillRect(this.trackLeft, 0, this.trackWidth, this.V_HEIGHT);

    // 3. Draw Red/White Striped Kerbs (Bordas de Pista)
    const kerbWidth = 10;
    const stripeHeight = 30;
    for (let y = -stripeHeight * 2; y < this.V_HEIGHT + stripeHeight; y += stripeHeight) {
      const drawY = y + this.trackScrollY;
      const isAlt = Math.floor((drawY) / stripeHeight) % 2 === 0;
      this.ctx.fillStyle = isAlt ? currentCup.kerbColor1 : currentCup.kerbColor2;

      // Left Kerb
      this.ctx.fillRect(this.trackLeft - kerbWidth, drawY, kerbWidth, stripeHeight);
      // Right Kerb
      this.ctx.fillRect(this.trackRight, drawY, kerbWidth, stripeHeight);
    }

    // 4. Draw Center Road Line Dashes
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    const dashHeight = 24;
    const dashGap = 24;
    for (let y = -dashHeight * 2; y < this.V_HEIGHT + dashGap; y += dashHeight + dashGap) {
      const drawY = y + this.trackScrollY;
      this.ctx.fillRect(this.V_WIDTH / 2 - 2, drawY, 4, dashHeight);
    }

    // 5. Draw Finish Line Banner if present
    if (this.finishLine) {
      const flSprite = spriteManager.getFinishLine(this.trackWidth);
      this.ctx.drawImage(flSprite, this.trackLeft, this.finishLine.y);
    }

    // 6. Draw Bananas
    this.bananas.forEach(b => {
      const bSprite = spriteManager.getBanana();
      this.ctx.drawImage(bSprite, b.x - b.width / 2, b.y - b.height / 2);
    });

    // 7. Draw Green Shells
    this.shells.forEach(s => {
      const sSprite = spriteManager.getGreenShell(s.frame);
      this.ctx.drawImage(sSprite, s.x - s.width / 2, s.y - s.height / 2);
    });

    // 8. Draw Obstacles & Rivals
    this.obstacles.forEach(obs => {
      let sprite = null;
      const drawY = obs.jumpY ? obs.y + obs.jumpY : obs.y;

      if (obs.type === 'rival') {
        sprite = spriteManager.getRivalKart(obs.rivalType);
      } else if (obs.type === 'goomba') {
        sprite = spriteManager.getGoomba(this.animFrameCounter);
      } else if (obs.type === 'oil') {
        sprite = spriteManager.getOilPuddle();
      } else if (obs.type === 'crab') {
        sprite = spriteManager.getSidestepperCrab(this.animFrameCounter);
      } else if (obs.type === 'cheep') {
        sprite = spriteManager.getCheepCheep();
      } else if (obs.type === 'thwomp') {
        sprite = spriteManager.getThwomp();
      } else if (obs.type === 'fireStatue') {
        sprite = spriteManager.getFireStatue();
      } else if (obs.type === 'penguin') {
        sprite = spriteManager.getPenguin(this.animFrameCounter);
      } else if (obs.type === 'ice') {
        sprite = spriteManager.getIceBlock();
      } else if (obs.type === 'chomp') {
        sprite = spriteManager.getChainChomp(obs.chainAngle || 0);
        // Draw chain links to track side
        this.ctx.strokeStyle = '#757575';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(obs.baseX, drawY);
        this.ctx.lineTo(obs.x, drawY);
        this.ctx.stroke();
      } else if (obs.type === 'star') {
        sprite = spriteManager.getShootingStar();
      }

      if (sprite) {
        this.ctx.drawImage(sprite, obs.x - obs.width / 2, drawY - obs.height / 2);
      }
    });

    // 9. Draw Player Kart
    if (this.player.invincibleTimer % 4 < 2) { // Blink when invincible
      const marioSprite = spriteManager.getMarioKart(
        this.player.spinAngle || this.player.vx,
        this.player.isSpinning
      );
      this.ctx.drawImage(
        marioSprite,
        this.player.x - this.player.width / 2,
        this.player.y - this.player.height / 2
      );
    }

    // 10. Draw Particles
    this.particles.forEach(p => {
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.life;
      this.ctx.fillRect(p.x, p.y, p.size, p.size);
    });
    this.ctx.globalAlpha = 1.0;

    this.ctx.restore();
  }
}

// Instantiate Game Engine when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  window.gameInstance = new GameEngine();
});
