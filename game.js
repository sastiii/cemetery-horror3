(() => {
  "use strict";

  const CANVAS_WIDTH = 900;
  const CANVAS_HEIGHT = 500;

  const GAME_STATES = {
    TITLE: "title",
    PLAYING: "playing",
    LEVEL_CLEAR: "level_clear",
    GAME_OVER: "game_over",
    VICTORY: "victory"
  };

  // Three playable levels with distinct layouts, lantern goals, and wraith patrols
  const LEVELS = [
    {
      name: "Level 1: The Outer Gates",
      playerStart: { x: 60, y: 250 },
      gate: { x: 830, y: 215, w: 38, h: 70 },
      lanternRadius: 185,
      obstacles: [
        { x: 200, y: 80, w: 46, h: 90 },
        { x: 200, y: 310, w: 46, h: 100 },
        { x: 430, y: 175, w: 54, h: 140 },
        { x: 650, y: 70, w: 48, h: 110 },
        { x: 650, y: 320, w: 48, h: 110 }
      ],
      lanterns: [
        { x: 150, y: 75 },
        { x: 455, y: 95 },
        { x: 600, y: 420 }
      ],
      enemies: [
        { x: 320, y: 110, vx: 0, vy: 115, r: 15, chaseRange: 0 },
        { x: 560, y: 380, vx: 0, vy: -125, r: 15, chaseRange: 0 }
      ]
    },
    {
      name: "Level 2: The Whispering Tombs",
      playerStart: { x: 55, y: 430 },
      gate: { x: 830, y: 55, w: 38, h: 70 },
      lanternRadius: 165,
      obstacles: [
        { x: 160, y: 140, w: 48, h: 220 },
        { x: 320, y: 45, w: 50, h: 130 },
        { x: 320, y: 290, w: 50, h: 165 },
        { x: 500, y: 135, w: 54, h: 210 },
        { x: 675, y: 45, w: 48, h: 145 },
        { x: 675, y: 295, w: 48, h: 155 }
      ],
      lanterns: [
        { x: 95, y: 80 },
        { x: 245, y: 250 },
        { x: 425, y: 425 },
        { x: 600, y: 95 }
      ],
      enemies: [
        { x: 245, y: 95, vx: 0, vy: 145, r: 15, chaseRange: 0 },
        { x: 425, y: 360, vx: 0, vy: -155, r: 15, chaseRange: 110 },
        { x: 600, y: 250, vx: 130, vy: 0, r: 16, chaseRange: 120 }
      ]
    },
    {
      name: "Level 3: The Abyssal Crypt",
      playerStart: { x: 55, y: 250 },
      gate: { x: 835, y: 215, w: 38, h: 70 },
      lanternRadius: 150,
      obstacles: [
        { x: 155, y: 55, w: 44, h: 140 },
        { x: 155, y: 305, w: 44, h: 140 },
        { x: 305, y: 160, w: 52, h: 180 },
        { x: 465, y: 45, w: 48, h: 135 },
        { x: 465, y: 320, w: 48, h: 135 },
        { x: 625, y: 145, w: 52, h: 210 },
        { x: 755, y: 65, w: 42, h: 105 },
        { x: 755, y: 330, w: 42, h: 105 }
      ],
      lanterns: [
        { x: 100, y: 75 },
        { x: 240, y: 430 },
        { x: 390, y: 85 },
        { x: 555, y: 425 },
        { x: 710, y: 250 }
      ],
      enemies: [
        { x: 235, y: 110, vx: 0, vy: 165, r: 15, chaseRange: 110 },
        { x: 390, y: 390, vx: 0, vy: -175, r: 15, chaseRange: 130 },
        { x: 555, y: 110, vx: 0, vy: 180, r: 16, chaseRange: 140 },
        { x: 715, y: 120, vx: 0, vy: 190, r: 17, chaseRange: 160 }
      ]
    }
  ];

  let canvas;
  let ctx;
  let titleScreenEl;
  let startBtnEl;

  let gameState = GAME_STATES.TITLE;
  let currentLevelIndex = 0;
  let lastTime = 0;
  let elapsedTime = 0;
  let transitionTimer = 0;

  const keys = {};

  const player = {
    x: 60,
    y: 250,
    r: 13,
    speed: 195,
    lives: 3,
    invulnTimer: 0
  };

  let activeLevel = null;
  let fogParticles = [];

  function init() {
    canvas = document.getElementById("gameCanvas");
    ctx = canvas.getContext("2d");
    titleScreenEl = document.getElementById("title-screen");
    startBtnEl = document.getElementById("start-btn");

    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    createFogParticles();
    bindEvents();
    loadLevel(0);

    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
  }

  function bindEvents() {
    startBtnEl.addEventListener("click", startNewGame);

    window.addEventListener("keydown", (e) => {
      const key = e.key.toLowerCase();
      keys[key] = true;

      if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)
      ) {
        e.preventDefault();
      }

      if (key === "r" && (gameState === GAME_STATES.GAME_OVER || gameState === GAME_STATES.VICTORY)) {
        startNewGame();
      }
    });

    window.addEventListener("keyup", (e) => {
      keys[e.key.toLowerCase()] = false;
    });
  }

  function createFogParticles() {
    fogParticles = [];
    for (let i = 0; i < 36; i++) {
      fogParticles.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        r: 1.5 + Math.random() * 3,
        vx: 8 + Math.random() * 14,
        vy: -4 + Math.random() * 8,
        alpha: 0.12 + Math.random() * 0.25
      });
    }
  }

  function startNewGame() {
    player.lives = 3;
    currentLevelIndex = 0;
    loadLevel(currentLevelIndex);
    gameState = GAME_STATES.PLAYING;
    titleScreenEl.classList.remove("active");
  }

  function loadLevel(index) {
    const template = LEVELS[index];
    activeLevel = {
      name: template.name,
      gate: { ...template.gate, open: false },
      lanternRadius: template.lanternRadius,
      obstacles: template.obstacles.map((o) => ({ ...o })),
      lanterns: template.lanterns.map((l) => ({ ...l, collected: false })),
      enemies: template.enemies.map((e) => ({ ...e }))
    };

    player.x = template.playerStart.x;
    player.y = template.playerStart.y;
    player.invulnTimer = 1.0;
  }

  function gameLoop(timestamp) {
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    elapsedTime += dt;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  function update(dt) {
    updateFog(dt);

    if (gameState === GAME_STATES.LEVEL_CLEAR) {
      transitionTimer -= dt;
      if (transitionTimer <= 0) {
        currentLevelIndex += 1;
        loadLevel(currentLevelIndex);
        gameState = GAME_STATES.PLAYING;
      }
      return;
    }

    if (gameState !== GAME_STATES.PLAYING) {
      return;
    }

    if (player.invulnTimer > 0) {
      player.invulnTimer -= dt;
    }

    updatePlayer(dt);
    updateLanterns();
    updateEnemies(dt);
    checkGate();
  }

  function updateFog(dt) {
    for (const p of fogParticles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x > CANVAS_WIDTH + 10) p.x = -10;
      if (p.y < -10) p.y = CANVAS_HEIGHT + 10;
      if (p.y > CANVAS_HEIGHT + 10) p.y = -10;
    }
  }

  function updatePlayer(dt) {
    let dx = 0;
    let dy = 0;

    if (keys["w"] || keys["arrowup"]) dy -= 1;
    if (keys["s"] || keys["arrowdown"]) dy += 1;
    if (keys["a"] || keys["arrowleft"]) dx -= 1;
    if (keys["d"] || keys["arrowright"]) dx += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    const nextX = clamp(player.x + dx * player.speed * dt, player.r + 12, CANVAS_WIDTH - player.r - 12);
    if (!collidesWithObstacles(nextX, player.y, player.r)) {
      player.x = nextX;
    }

    const nextY = clamp(player.y + dy * player.speed * dt, player.r + 12, CANVAS_HEIGHT - player.r - 12);
    if (!collidesWithObstacles(player.x, nextY, player.r)) {
      player.y = nextY;
    }
  }

  function updateLanterns() {
    let remaining = 0;
    for (const lantern of activeLevel.lanterns) {
      if (lantern.collected) continue;
      const dist = Math.hypot(player.x - lantern.x, player.y - lantern.y);
      if (dist < player.r + 14) {
        lantern.collected = true;
      } else {
        remaining += 1;
      }
    }

    if (remaining === 0) {
      activeLevel.gate.open = true;
    }
  }

  function updateEnemies(dt) {
    for (const enemy of activeLevel.enemies) {
      const distToPlayer = Math.hypot(player.x - enemy.x, player.y - enemy.y);

      if (enemy.chaseRange > 0 && distToPlayer < enemy.chaseRange) {
        const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
        const speed = Math.hypot(enemy.vx, enemy.vy) * 0.92;
        const stepX = Math.cos(angle) * speed * dt;
        const stepY = Math.sin(angle) * speed * dt;

        if (!collidesWithObstacles(enemy.x + stepX, enemy.y, enemy.r)) {
          enemy.x += stepX;
        }
        if (!collidesWithObstacles(enemy.x, enemy.y + stepY, enemy.r)) {
          enemy.y += stepY;
        }
      } else {
        const nextX = enemy.x + enemy.vx * dt;
        const nextY = enemy.y + enemy.vy * dt;

        if (
          nextX < enemy.r + 16 ||
          nextX > CANVAS_WIDTH - enemy.r - 16 ||
          collidesWithObstacles(nextX, enemy.y, enemy.r)
        ) {
          enemy.vx *= -1;
        } else {
          enemy.x = nextX;
        }

        if (
          nextY < enemy.r + 16 ||
          nextY > CANVAS_HEIGHT - enemy.r - 16 ||
          collidesWithObstacles(enemy.x, nextY, enemy.r)
        ) {
          enemy.vy *= -1;
        } else {
          enemy.y = nextY;
        }
      }

      if (player.invulnTimer <= 0 && distToPlayer < player.r + enemy.r - 2) {
        player.lives -= 1;
        player.invulnTimer = 1.4;
        if (player.lives <= 0) {
          gameState = GAME_STATES.GAME_OVER;
        }
      }
    }
  }

  function checkGate() {
    if (!activeLevel.gate.open) return;

    const g = activeLevel.gate;
    if (circleRectCollide(player.x, player.y, player.r, g.x, g.y, g.w, g.h)) {
      if (currentLevelIndex < LEVELS.length - 1) {
        gameState = GAME_STATES.LEVEL_CLEAR;
        transitionTimer = 1.8;
      } else {
        gameState = GAME_STATES.VICTORY;
      }
    }
  }

  function collidesWithObstacles(cx, cy, r) {
    for (const obs of activeLevel.obstacles) {
      if (circleRectCollide(cx, cy, r, obs.x, obs.y, obs.w, obs.h)) {
        return true;
      }
    }
    return false;
  }

  function circleRectCollide(cx, cy, r, rx, ry, rw, rh) {
    const closestX = clamp(cx, rx, rx + rw);
    const closestY = clamp(cy, ry, ry + rh);
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < r * r;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function render() {
    drawGround();
    drawGate();
    drawObstacles();
    drawLanterns();
    drawEnemies();
    drawPlayer();
    drawFog();
    drawDarknessMask();
    drawHUD();
    drawStateBanner();
  }

  function drawGround() {
    ctx.fillStyle = "#10141c";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle cemetery path tiles
    ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
    ctx.lineWidth = 1;
    for (let x = 0; x < CANVAS_WIDTH; x += 45) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y < CANVAS_HEIGHT; y += 45) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }

    // Border fence
    ctx.strokeStyle = "#2b3142";
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, CANVAS_WIDTH - 12, CANVAS_HEIGHT - 12);
  }

  function drawObstacles() {
    for (const obs of activeLevel.obstacles) {
      ctx.fillStyle = "#1f2430";
      ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

      ctx.strokeStyle = "#394154";
      ctx.lineWidth = 2;
      ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);

      // Tombstone cross detail
      ctx.fillStyle = "#2d3444";
      const midX = obs.x + obs.w / 2;
      const midY = obs.y + obs.h / 2;
      ctx.fillRect(midX - 2, midY - 12, 4, 24);
      ctx.fillRect(midX - 8, midY - 5, 16, 4);
    }
  }

  function drawGate() {
    const g = activeLevel.gate;
    ctx.fillStyle = g.open ? "rgba(72, 187, 120, 0.25)" : "rgba(155, 34, 38, 0.22)";
    ctx.fillRect(g.x, g.y, g.w, g.h);

    ctx.strokeStyle = g.open ? "#68d391" : "#9b2226";
    ctx.lineWidth = 3;
    ctx.strokeRect(g.x, g.y, g.w, g.h);

    // Iron bars
    ctx.beginPath();
    for (let bx = g.x + 10; bx < g.x + g.w; bx += 10) {
      ctx.moveTo(bx, g.y);
      ctx.lineTo(bx, g.y + g.h);
    }
    ctx.stroke();
  }

  function drawLanterns() {
    const pulse = Math.sin(elapsedTime * 5) * 3;
    for (const l of activeLevel.lanterns) {
      if (l.collected) continue;

      const grad = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, 22 + pulse);
      grad.addColorStop(0, "rgba(255, 214, 102, 0.95)");
      grad.addColorStop(0.5, "rgba(245, 158, 11, 0.45)");
      grad.addColorStop(1, "rgba(245, 158, 11, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(l.x, l.y, 22 + pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffe082";
      ctx.beginPath();
      ctx.arc(l.x, l.y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawEnemies() {
    for (const e of activeLevel.enemies) {
      const hover = Math.sin(elapsedTime * 6 + e.x) * 2.5;
      const grad = ctx.createRadialGradient(e.x, e.y + hover, 2, e.x, e.y + hover, e.r + 10);
      grad.addColorStop(0, "rgba(220, 38, 38, 0.9)");
      grad.addColorStop(0.6, "rgba(127, 29, 29, 0.45)");
      grad.addColorStop(1, "rgba(127, 29, 29, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(e.x, e.y + hover, e.r + 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#d9383a";
      ctx.beginPath();
      ctx.arc(e.x, e.y + hover, e.r - 2, 0, Math.PI * 2);
      ctx.fill();

      // Glowing eyes
      ctx.fillStyle = "#fff1f2";
      ctx.fillRect(e.x - 5, e.y + hover - 3, 3, 3);
      ctx.fillRect(e.x + 2, e.y + hover - 3, 3, 3);
    }
  }

  function drawPlayer() {
    if (player.invulnTimer > 0 && Math.floor(elapsedTime * 14) % 2 === 0) {
      return;
    }

    ctx.fillStyle = "#e6e1d6";
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#8d99ae";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawFog() {
    for (const p of fogParticles) {
      ctx.fillStyle = `rgba(180, 195, 215, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawDarknessMask() {
    if (gameState === GAME_STATES.TITLE) return;

    const flicker = Math.sin(elapsedTime * 11) * 4;
    const radius = activeLevel.lanternRadius + flicker;

    const mask = ctx.createRadialGradient(
      player.x,
      player.y,
      radius * 0.25,
      player.x,
      player.y,
      radius
    );
    mask.addColorStop(0, "rgba(0, 0, 0, 0)");
    mask.addColorStop(0.7, "rgba(4, 5, 10, 0.58)");
    mask.addColorStop(1, "rgba(3, 4, 8, 0.94)");

    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  function drawHUD() {
    if (gameState === GAME_STATES.TITLE) return;

    const collected = activeLevel.lanterns.filter((l) => l.collected).length;
    const total = activeLevel.lanterns.length;

    ctx.fillStyle = "rgba(8, 10, 16, 0.72)";
    ctx.fillRect(14, 14, 872, 34);

    ctx.font = "14px 'Courier New', monospace";
    ctx.fillStyle = "#e4e2dd";
    ctx.textAlign = "left";
    ctx.fillText(activeLevel.name, 26, 36);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(`Lanterns: ${collected}/${total}`, 470, 36);

    ctx.fillStyle = activeLevel.gate.open ? "#68d391" : "#f87171";
    ctx.fillText(activeLevel.gate.open ? "Gate: OPEN" : "Gate: LOCKED", 650, 36);

    ctx.textAlign = "right";
    ctx.fillStyle = "#fca5a5";
    ctx.fillText(`Lives: ${player.lives}`, 872, 36);
  }

  function drawStateBanner() {
    if (gameState === GAME_STATES.LEVEL_CLEAR) {
      drawCenteredBanner("GATE UNLOCKED", "Descending deeper into the cemetery...", "#68d391");
    } else if (gameState === GAME_STATES.GAME_OVER) {
      drawCenteredBanner("CONSUMED BY THE DARK", "Press R to restart", "#ef4444");
    } else if (gameState === GAME_STATES.VICTORY) {
      drawCenteredBanner("YOU ESCAPED THE CEMETERY", "All 3 levels cleared! Press R to play again", "#fbbf24");
    }
  }

  function drawCenteredBanner(title, subtitle, accentColor) {
    ctx.fillStyle = "rgba(5, 6, 10, 0.82)";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = "center";
    ctx.fillStyle = accentColor;
    ctx.font = "bold 36px Georgia, serif";
    ctx.fillText(title, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 12);

    ctx.fillStyle = "#d1d5db";
    ctx.font = "16px 'Courier New', monospace";
    ctx.fillText(subtitle, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 26);
  }

  window.addEventListener("DOMContentLoaded", init);
})();
