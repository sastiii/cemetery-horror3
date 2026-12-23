(() => {
  "use strict";

  const CANVAS_WIDTH = 900;
  const CANVAS_HEIGHT = 500;

  const GAME_STATES = {
    TITLE: "title",
    LEVEL_INTRO: "level_intro",
    PLAYING: "playing",
    PAUSED: "paused",
    LEVEL_CLEAR: "level_clear",
    GAME_OVER: "game_over",
    VICTORY: "victory"
  };

  // Three playable levels with connected pathway networks, narrow passages, and blocked paths
  const LEVELS = [
    {
      name: "Level 1: Haunted Entrance",
      playerStart: { x: 60, y: 250 },
      gate: { x: 830, y: 215, w: 38, h: 70 },
      lanternRadius: 185,
      protectionCharges: 3,
      timeLimit: 75,
      shiftInterval: 9.0,
      requireAllSwitches: false,
      paths: [
        { id: "l1-start", x: 30, y: 215, w: 120, h: 70, type: "main", active: true },
        { id: "l1-top-v", x: 115, y: 55, w: 56, h: 170, type: "alt", active: true },
        { id: "l1-top-h", x: 115, y: 55, w: 520, h: 56, type: "alt", active: true },
        { id: "l1-mid-narrow", x: 140, y: 232, w: 260, h: 36, type: "narrow", active: true },
        { id: "l1-bot-v", x: 115, y: 275, w: 56, h: 170, type: "alt", active: true },
        { id: "l1-bot-h", x: 115, y: 392, w: 520, h: 56, type: "alt", active: true },
        { id: "l1-center-v", x: 350, y: 95, w: 54, h: 310, type: "main", active: true },
        { id: "l1-east-v", x: 580, y: 95, w: 56, h: 310, type: "main", active: true },
        { id: "l1-exit", x: 620, y: 215, w: 255, h: 70, type: "main", active: true }
      ],
      blockedPaths: [
        { x: 404, y: 396, w: 68, h: 48, label: "BLOCKED" }
      ],
      obstacles: [
        { x: 200, y: 120, w: 46, h: 80 },
        { x: 200, y: 290, w: 46, h: 85 },
        { x: 430, y: 175, w: 54, h: 140 },
        { x: 670, y: 75, w: 48, h: 110 },
        { x: 670, y: 315, w: 48, h: 110 }
      ],
      lanterns: [
        { x: 145, y: 82 },
        { x: 455, y: 82 },
        { x: 605, y: 420 }
      ],
      enemies: [
        { x: 375, y: 115, speed: 115, r: 15, behavior: "patrol", chaseRange: 0, waypoints: [{ x: 375, y: 115 }, { x: 375, y: 385 }], wpIndex: 1 },
        { x: 605, y: 385, speed: 125, r: 15, behavior: "patrol", chaseRange: 0, waypoints: [{ x: 605, y: 385 }, { x: 605, y: 115 }], wpIndex: 1 }
      ],
      ghostZones: [
        { x: 265, y: 250, r: 26, active: false, timer: 2.5, cycleInterval: 5.5 },
        { x: 495, y: 82, r: 28, active: true, timer: 3.0, cycleInterval: 6.0 }
      ],
      switches: [
        { x: 145, y: 250, r: 16, targetPathIds: ["l1-mid-narrow"], activated: false, anim: 0, label: "Ancient Lever" }
      ]
    },
    {
      name: "Level 2: The Whispering Tombs",
      playerStart: { x: 55, y: 430 },
      gate: { x: 830, y: 55, w: 38, h: 70 },
      lanternRadius: 165,
      protectionCharges: 2,
      timeLimit: 90,
      shiftInterval: 6.5,
      requireAllSwitches: true,
      introText: "Faster shifting paths, hidden routes & 2 switches required to unlock the exit.",
      paths: [
        { id: "l2-start", x: 28, y: 395, w: 135, h: 68, type: "main", active: true },
        { id: "l2-west-v", x: 70, y: 60, w: 56, h: 350, type: "alt", active: true },
        { id: "l2-top-h", x: 70, y: 60, w: 220, h: 54, type: "alt", active: true },
        { id: "l2-mid-h", x: 115, y: 225, w: 330, h: 46, type: "narrow", active: true },
        { id: "l2-bot-h", x: 150, y: 398, w: 320, h: 54, type: "main", active: true },
        { id: "l2-c1-v", x: 220, y: 60, w: 54, h: 355, type: "main", active: true },
        { id: "l2-c2-v", x: 400, y: 75, w: 54, h: 375, type: "alt", active: true },
        { id: "l2-east-h", x: 440, y: 228, w: 190, h: 42, type: "narrow", active: true },
        { id: "l2-east-v", x: 575, y: 65, w: 56, h: 205, type: "main", active: true },
        { id: "l2-exit", x: 575, y: 60, w: 298, h: 62, type: "main", active: true }
      ],
      blockedPaths: [
        { x: 575, y: 270, w: 56, h: 72, label: "BLOCKED" },
        { x: 274, y: 60, w: 52, h: 54, label: "BLOCKED" }
      ],
      obstacles: [
        { x: 150, y: 135, w: 48, h: 75 },
        { x: 320, y: 135, w: 50, h: 75 },
        { x: 320, y: 290, w: 50, h: 95 },
        { x: 490, y: 120, w: 54, h: 95 },
        { x: 675, y: 155, w: 48, h: 125 },
        { x: 675, y: 315, w: 48, h: 135 }
      ],
      lanterns: [
        { x: 98, y: 85 },
        { x: 245, y: 248 },
        { x: 425, y: 425 },
        { x: 602, y: 90 }
      ],
      enemies: [
        { x: 245, y: 90, speed: 140, r: 15, behavior: "patrol", chaseRange: 0, waypoints: [{ x: 245, y: 90 }, { x: 245, y: 400 }], wpIndex: 1 },
        { x: 425, y: 400, speed: 150, r: 15, behavior: "stalker", chaseRange: 125, waypoints: [{ x: 425, y: 400 }, { x: 425, y: 100 }], wpIndex: 1 },
        { x: 602, y: 245, speed: 135, r: 16, behavior: "stalker", chaseRange: 135, waypoints: [{ x: 602, y: 90 }, { x: 602, y: 250 }], wpIndex: 0 }
      ],
      ghostZones: [
        { x: 185, y: 425, r: 28, active: false, timer: 2.0, cycleInterval: 5.0 },
        { x: 315, y: 248, r: 26, active: true, timer: 2.8, cycleInterval: 5.2 },
        { x: 525, y: 248, r: 28, active: false, timer: 3.5, cycleInterval: 5.5 }
      ],
      switches: [
        { x: 145, y: 425, r: 16, targetPathIds: ["l2-mid-h"], activated: false, anim: 0, label: "Crypt Lever" },
        { x: 425, y: 248, r: 16, targetPathIds: ["l2-east-h"], activated: false, anim: 0, label: "Gate Mechanism" }
      ]
    },
    {
      name: "Level 3: The Abyssal Crypt",
      playerStart: { x: 55, y: 250 },
      gate: { x: 835, y: 215, w: 38, h: 70 },
      lanternRadius: 150,
      protectionCharges: 1,
      timeLimit: 105,
      shiftInterval: 5.0,
      requireAllSwitches: true,
      requireOrderedSwitches: true,
      introText: "Complex shifting paths, 4 wraiths & ordered switches (#1 -> #2) to unlock the final exit.",
      paths: [
        { id: "l3-start", x: 28, y: 215, w: 95, h: 70, type: "main", active: true },
        { id: "l3-w-v", x: 75, y: 55, w: 52, h: 395, type: "alt", active: true },
        { id: "l3-top-h", x: 75, y: 55, w: 350, h: 52, type: "alt", active: true },
        { id: "l3-bot-h", x: 75, y: 398, w: 510, h: 52, type: "alt", active: true },
        { id: "l3-c1-v", x: 215, y: 55, w: 52, h: 395, type: "main", active: true },
        { id: "l3-mid-1", x: 115, y: 232, w: 120, h: 36, type: "narrow", active: true },
        { id: "l3-c2-v", x: 365, y: 55, w: 52, h: 395, type: "main", active: true },
        { id: "l3-mid-2", x: 255, y: 232, w: 125, h: 36, type: "narrow", active: true },
        { id: "l3-c3-v", x: 530, y: 120, w: 54, h: 330, type: "alt", active: true },
        { id: "l3-mid-3", x: 405, y: 232, w: 145, h: 36, type: "narrow", active: true },
        { id: "l3-east-h", x: 570, y: 222, w: 170, h: 56, type: "main", active: true },
        { id: "l3-exit", x: 720, y: 215, w: 155, h: 70, type: "main", active: true }
      ],
      blockedPaths: [
        { x: 425, y: 55, w: 72, h: 52, label: "BLOCKED" },
        { x: 685, y: 135, w: 52, h: 75, label: "BLOCKED" }
      ],
      obstacles: [
        { x: 145, y: 120, w: 48, h: 95 },
        { x: 145, y: 285, w: 48, h: 95 },
        { x: 290, y: 120, w: 52, h: 95 },
        { x: 290, y: 285, w: 52, h: 95 },
        { x: 445, y: 125, w: 52, h: 90 },
        { x: 445, y: 285, w: 52, h: 90 },
        { x: 615, y: 115, w: 52, h: 90 },
        { x: 615, y: 295, w: 52, h: 110 }
      ],
      lanterns: [
        { x: 100, y: 80 },
        { x: 240, y: 424 },
        { x: 390, y: 82 },
        { x: 556, y: 424 },
        { x: 710, y: 250 }
      ],
      enemies: [
        { x: 240, y: 90, speed: 165, r: 15, behavior: "stalker", chaseRange: 140, waypoints: [{ x: 240, y: 90 }, { x: 240, y: 410 }], wpIndex: 1 },
        { x: 390, y: 410, speed: 175, r: 15, behavior: "stalker", chaseRange: 155, waypoints: [{ x: 390, y: 410 }, { x: 390, y: 90 }], wpIndex: 1 },
        { x: 556, y: 140, speed: 180, r: 16, behavior: "phantom", chaseRange: 165, waypoints: [{ x: 556, y: 140 }, { x: 556, y: 420 }], wpIndex: 1 },
        { x: 700, y: 250, speed: 190, r: 17, behavior: "phantom", chaseRange: 175, waypoints: [{ x: 590, y: 250 }, { x: 800, y: 250 }], wpIndex: 1 }
      ],
      ghostZones: [
        { x: 175, y: 250, r: 25, active: false, timer: 2.0, cycleInterval: 4.8 },
        { x: 315, y: 250, r: 25, active: true, timer: 2.5, cycleInterval: 4.8 },
        { x: 475, y: 250, r: 26, active: false, timer: 3.0, cycleInterval: 5.0 },
        { x: 645, y: 250, r: 28, active: true, timer: 2.2, cycleInterval: 5.2 }
      ],
      switches: [
        { x: 100, y: 250, r: 16, order: 1, targetPathIds: ["l3-mid-1"], activated: false, anim: 0, label: "Abyss Lever #1" },
        { x: 390, y: 250, r: 16, order: 2, targetPathIds: ["l3-mid-3"], activated: false, anim: 0, label: "Crypt Mechanism #2" }
      ]
    }
  ];

  let canvas;
  let ctx;
  let titleScreenEl;
  let startBtnEl;
  let instructionsScreenEl;
  let levelSelectScreenEl;
  let settingsScreenEl;
  let exitScreenEl;
  let levelListEl;
  let endScreenEl;
  let endEyebrowEl;
  let endTitleEl;
  let endScoreEl;
  let restartBtnEl;

  let unlockedLevel = Number(localStorage.getItem("cemeteryPathUnlockedLevel") || "0");

  // Audio state (Web Audio API)
  let audioCtx = null;
  let bgmGain = null;
  let sfxGain = null;
  let bgmStarted = false;
  let bgmVolume = Number(localStorage.getItem("cemeteryBgmVol") ?? "0.45");
  let sfxVolume = Number(localStorage.getItem("cemeterySfxVol") ?? "0.70");
  let isMuted = localStorage.getItem("cemeteryMuted") === "true";
  let stepSoundTimer = 0;

  let gameState = GAME_STATES.TITLE;
  let currentLevelIndex = 0;
  let lastTime = 0;
  let elapsedTime = 0;
  let levelTimer = 0;
  let score = 0;

  const keys = {};

  const player = {
    x: 60,
    y: 250,
    r: 13,
    speed: 195,
    lives: 3,
    invulnTimer: 0,
    facing: "right",
    isMoving: false,
    walkTimer: 0,
    protectionCharges: 3,
    protectionTimer: 0,
    protectionCooldown: 0
  };

  let feedbackMessage = "";
  let feedbackTimer = 0;
  let damageFlashTimer = 0;
  let shiftFlashTimer = 0;

  let activeLevel = null;
  let fogParticles = [];
  let clouds = [];

  const DEAD_TREES = [
    { x: 42, y: 78, scale: 0.9 },
    { x: 855, y: 92, scale: 0.85 },
    { x: 46, y: 448, scale: 0.8 },
    { x: 858, y: 442, scale: 0.95 }
  ];

  const ABANDONED_GRAVES = [
    { x: 115, y: 38, tilt: -0.14 },
    { x: 270, y: 462, tilt: 0.12 },
    { x: 520, y: 36, tilt: -0.08 },
    { x: 745, y: 462, tilt: 0.16 }
  ];

  function init() {
    canvas = document.getElementById("gameCanvas");
    ctx = canvas.getContext("2d");
    titleScreenEl = document.getElementById("title-screen");
    startBtnEl = document.getElementById("start-btn");
    instructionsScreenEl = document.getElementById("instructions-screen");
    levelSelectScreenEl = document.getElementById("level-select-screen");
    settingsScreenEl = document.getElementById("settings-screen");
    exitScreenEl = document.getElementById("exit-screen");
    levelListEl = document.getElementById("level-list");
    endScreenEl = document.getElementById("end-screen");
    endEyebrowEl = document.getElementById("end-eyebrow");
    endTitleEl = document.getElementById("end-title");
    endScoreEl = document.getElementById("end-score");
    restartBtnEl = document.getElementById("restart-btn");

    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    createFogParticles();
    bindEvents();
    loadLevel(0);

    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
  }

  function bindEvents() {
    startBtnEl.addEventListener("click", () => startLevel(0));
    restartBtnEl.addEventListener("click", startNewGame);

    document.getElementById("instructions-btn").addEventListener("click", () => showOverlay(instructionsScreenEl));
    document.getElementById("inst-back-btn").addEventListener("click", () => showOverlay(titleScreenEl));
    document.getElementById("level-select-btn").addEventListener("click", () => {
      renderLevelSelect();
      showOverlay(levelSelectScreenEl);
    });
    document.getElementById("level-back-btn").addEventListener("click", () => showOverlay(titleScreenEl));
    document.getElementById("settings-btn").addEventListener("click", () => showOverlay(settingsScreenEl));
    document.getElementById("settings-back-btn").addEventListener("click", () => showOverlay(titleScreenEl));
    document.getElementById("exit-btn").addEventListener("click", () => showOverlay(exitScreenEl));

    const bgmSlider = document.getElementById("bgm-volume");
    const sfxSlider = document.getElementById("sfx-volume");
    const muteBtn = document.getElementById("mute-toggle-btn");

    bgmSlider.value = String(Math.round(bgmVolume * 100));
    sfxSlider.value = String(Math.round(sfxVolume * 100));
    muteBtn.textContent = isMuted ? "Unmute" : "Mute";

    bgmSlider.addEventListener("input", (e) => {
      bgmVolume = Number(e.target.value) / 100;
      localStorage.setItem("cemeteryBgmVol", String(bgmVolume));
      updateAudioGains();
    });

    sfxSlider.addEventListener("input", (e) => {
      sfxVolume = Number(e.target.value) / 100;
      localStorage.setItem("cemeterySfxVol", String(sfxVolume));
      updateAudioGains();
    });

    muteBtn.addEventListener("click", () => {
      isMuted = !isMuted;
      localStorage.setItem("cemeteryMuted", String(isMuted));
      muteBtn.textContent = isMuted ? "Unmute" : "Mute";
      updateAudioGains();
    });
    document.getElementById("exit-return-btn").addEventListener("click", () => showOverlay(titleScreenEl));
    document.getElementById("end-menu-btn").addEventListener("click", () => {
      gameState = GAME_STATES.TITLE;
      showOverlay(titleScreenEl);
    });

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

      if ((key === " " || key === "enter") && gameState === GAME_STATES.LEVEL_CLEAR) {
        currentLevelIndex += 1;
        loadLevel(currentLevelIndex);
        gameState = LEVELS[currentLevelIndex].introText ? GAME_STATES.LEVEL_INTRO : GAME_STATES.PLAYING;
      } else if ((key === " " || key === "enter") && gameState === GAME_STATES.LEVEL_INTRO) {
        gameState = GAME_STATES.PLAYING;
      }

      if (key === "e" && gameState === GAME_STATES.PLAYING) {
        tryActivateSwitch();
      }

      if (key === "q" && gameState === GAME_STATES.PLAYING) {
        tryActivateProtection();
      }

      if (key === "p" || key === "escape") {
        if (gameState === GAME_STATES.PLAYING) {
          gameState = GAME_STATES.PAUSED;
        } else if (gameState === GAME_STATES.PAUSED) {
          gameState = GAME_STATES.PLAYING;
        }
      }

      if (key === "m" && (gameState === GAME_STATES.PLAYING || gameState === GAME_STATES.PAUSED || gameState === GAME_STATES.LEVEL_INTRO || gameState === GAME_STATES.LEVEL_CLEAR)) {
        gameState = GAME_STATES.TITLE;
        showOverlay(titleScreenEl);
      }
    });

    window.addEventListener("keyup", (e) => {
      keys[e.key.toLowerCase()] = false;
    });
  }

  function createFogParticles() {
    fogParticles = [];
    for (let i = 0; i < 42; i++) {
      fogParticles.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        r: 2 + Math.random() * 4,
        vx: 10 + Math.random() * 16,
        vy: -4 + Math.random() * 8,
        alpha: 0.1 + Math.random() * 0.22
      });
    }

    clouds = [];
    for (let i = 0; i < 6; i++) {
      clouds.push({
        x: Math.random() * CANVAS_WIDTH,
        y: 22 + Math.random() * 68,
        w: 110 + Math.random() * 90,
        h: 22 + Math.random() * 16,
        vx: 6 + Math.random() * 8,
        alpha: 0.28 + Math.random() * 0.22
      });
    }
  }

  function showOverlay(targetEl) {
    [titleScreenEl, instructionsScreenEl, levelSelectScreenEl, settingsScreenEl, exitScreenEl, endScreenEl].forEach((el) => {
      el.classList.toggle("active", el === targetEl);
    });
  }

  function renderLevelSelect() {
    levelListEl.innerHTML = "";
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-card";
      const isUnlocked = idx <= unlockedLevel;
      btn.disabled = !isUnlocked;
      btn.innerHTML = `<span>${lvl.name}</span><span class="level-badge">${isUnlocked ? "UNLOCKED" : "LOCKED"}</span>`;
      if (isUnlocked) {
        btn.addEventListener("click", () => startLevel(idx));
      }
      levelListEl.appendChild(btn);
    });
  }

  function startLevel(index) {
    ensureAudio();
    player.lives = 3;
    score = 0;
    currentLevelIndex = index;
    loadLevel(currentLevelIndex);
    showOverlay(null);
    gameState = LEVELS[currentLevelIndex].introText ? GAME_STATES.LEVEL_INTRO : GAME_STATES.PLAYING;
  }

  function startNewGame() {
    startLevel(0);
  }

  function triggerEndScreen(isVictory, reason) {
    if (isVictory) {
      playLevelClearSound();
    } else {
      playGameOverSound();
    }
    gameState = isVictory ? GAME_STATES.VICTORY : GAME_STATES.GAME_OVER;
    endEyebrowEl.textContent = isVictory ? "VICTORY" : "GAME OVER";
    endTitleEl.textContent = reason;
    endScoreEl.textContent = `Final Score: ${score}`;
    endScreenEl.classList.add("active");
  }

  function loadLevel(index) {
    const template = LEVELS[index];
    const shiftVariants = [
      // Arrangement 0: All paths open except one alternating route
      template.paths.map((p, i) => i % 3 !== 2),
      // Arrangement 1: Shifts which alternative/narrow passages are open while keeping start->exit connected
      template.paths.map((p, i) => p.type === "main" || i % 2 === 0)
    ];

    activeLevel = {
      name: template.name,
      playerStart: { ...template.playerStart },
      gate: { ...template.gate, open: false },
      lanternRadius: template.lanternRadius,
      paths: template.paths.map((p, i) => ({ ...p, active: shiftVariants[0][i] })),
      shiftVariants,
      shiftIndex: 0,
      shiftInterval: template.shiftInterval,
      shiftTimer: template.shiftInterval,
      requireAllSwitches: template.requireAllSwitches,
      requireOrderedSwitches: Boolean(template.requireOrderedSwitches),
      introText: template.introText || "",
      blockedPaths: template.blockedPaths.map((b) => ({ ...b })),
      obstacles: template.obstacles.map((o) => ({ ...o })),
      lanterns: template.lanterns.map((l) => ({ ...l, collected: false })),
      enemies: template.enemies.map((e) => ({ ...e })),
      ghostZones: template.ghostZones.map((gz) => ({ ...gz })),
      switches: template.switches.map((sw) => ({ ...sw }))
    };

    player.x = template.playerStart.x;
    player.y = template.playerStart.y;
    player.invulnTimer = 1.0;
    player.protectionCharges = template.protectionCharges;
    player.protectionTimer = 0;
    player.protectionCooldown = 0;
    feedbackMessage = "";
    feedbackTimer = 0;
    levelTimer = template.timeLimit;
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

    if (gameState !== GAME_STATES.PLAYING) {
      return;
    }

    levelTimer -= dt;
    if (levelTimer <= 0) {
      levelTimer = 0;
      triggerEndScreen(false, "TIME EXPIRED");
      return;
    }

    if (player.invulnTimer > 0) {
      player.invulnTimer -= dt;
    }

    if (player.protectionTimer > 0) {
      player.protectionTimer -= dt;
      if (player.protectionTimer <= 0) {
        player.protectionTimer = 0;
        player.protectionCooldown = 1.5;
      }
    } else if (player.protectionCooldown > 0) {
      player.protectionCooldown = Math.max(0, player.protectionCooldown - dt);
    }

    if (feedbackTimer > 0) {
      feedbackTimer -= dt;
    }
    if (damageFlashTimer > 0) {
      damageFlashTimer = Math.max(0, damageFlashTimer - dt);
    }
    if (shiftFlashTimer > 0) {
      shiftFlashTimer = Math.max(0, shiftFlashTimer - dt);
    }

    updateShiftingPaths(dt);
    updateSwitches(dt);
    updateGhostZones(dt);
    updatePlayer(dt);
    updateLanterns();
    updateEnemies(dt);
    checkGate();
  }

  function updateShiftingPaths(dt) {
    activeLevel.shiftTimer -= dt;
    if (activeLevel.shiftTimer > 0) return;

    activeLevel.shiftIndex = (activeLevel.shiftIndex + 1) % activeLevel.shiftVariants.length;
    const nextArrangement = activeLevel.shiftVariants[activeLevel.shiftIndex];

    activeLevel.paths.forEach((seg, i) => {
      seg.active = nextArrangement[i];
    });

    activeLevel.shiftTimer = activeLevel.shiftInterval;
    shiftFlashTimer = 0.45;
    ensurePlayerOnValidPath();
    playPathShift();
  }

  function ensurePlayerOnValidPath() {
    if (isOnValidPath(player.x, player.y)) return;

    // Relocate player to the nearest point on any active path so they never get trapped
    let bestDist = Infinity;
    let bestX = activeLevel.playerStart.x;
    let bestY = activeLevel.playerStart.y;

    for (const seg of activeLevel.paths) {
      if (!seg.active) continue;
      const cx = clamp(player.x, seg.x + player.r, seg.x + seg.w - player.r);
      const cy = clamp(player.y, seg.y + player.r, seg.y + seg.h - player.r);
      const d = Math.hypot(cx - player.x, cy - player.y);
      if (d < bestDist && !collidesWithObstacles(cx, cy, player.r)) {
        bestDist = d;
        bestX = cx;
        bestY = cy;
      }
    }

    player.x = bestX;
    player.y = bestY;
  }

  function updateFog(dt) {
    for (const p of fogParticles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x > CANVAS_WIDTH + 10) p.x = -10;
      if (p.y < -10) p.y = CANVAS_HEIGHT + 10;
      if (p.y > CANVAS_HEIGHT + 10) p.y = -10;
    }

    for (const c of clouds) {
      c.x += c.vx * dt;
      if (c.x - c.w > CANVAS_WIDTH) {
        c.x = -c.w;
      }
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

    player.isMoving = dx !== 0 || dy !== 0;
    if (player.isMoving) {
      player.walkTimer += dt * 11;
      stepSoundTimer -= dt;
      if (stepSoundTimer <= 0) {
        playFootstep();
        stepSoundTimer = 0.32;
      }
      if (Math.abs(dx) >= Math.abs(dy)) {
        player.facing = dx > 0 ? "right" : "left";
      } else {
        player.facing = dy > 0 ? "down" : "up";
      }
    } else {
      player.walkTimer = 0;
    }

    const minBound = player.r + 14;
    const maxX = CANVAS_WIDTH - player.r - 14;
    const maxY = CANVAS_HEIGHT - player.r - 14;

    const nextX = clamp(player.x + dx * player.speed * dt, minBound, maxX);
    if (isOnValidPath(nextX, player.y) && !collidesWithObstacles(nextX, player.y, player.r)) {
      player.x = nextX;
    }

    const nextY = clamp(player.y + dy * player.speed * dt, minBound, maxY);
    if (isOnValidPath(player.x, nextY) && !collidesWithObstacles(player.x, nextY, player.r)) {
      player.y = nextY;
    }
  }

  function tryActivateProtection() {
    if (player.protectionTimer > 0) {
      showFeedback("WARD ALREADY ACTIVE");
      return;
    }
    if (player.protectionCooldown > 0) {
      showFeedback(`WARD COOLDOWN (${player.protectionCooldown.toFixed(1)}s)`);
      return;
    }
    if (player.protectionCharges <= 0) {
      showFeedback("NO PROTECTION LEFT!");
      return;
    }

    player.protectionCharges -= 1;
    player.protectionTimer = 3.0;
    showFeedback("SOUL WARD ACTIVATED!");
  }

  function showFeedback(msg) {
    feedbackMessage = msg;
    feedbackTimer = 1.6;
  }

  function tryActivateSwitch() {
    for (const sw of activeLevel.switches) {
      const dist = Math.hypot(player.x - sw.x, player.y - sw.y);
      if (dist <= player.r + sw.r + 16) {
        if (activeLevel.requireOrderedSwitches && sw.order > 1 && !sw.activated) {
          const prevDone = activeLevel.switches.some((s) => s.order === sw.order - 1 && s.activated);
          if (!prevDone) {
            showFeedback(`ACTIVATE SWITCH #${sw.order - 1} FIRST!`);
            return;
          }
        }
        sw.activated = !sw.activated;
        sw.burstTimer = 0.5;
        if (!sw.scored) {
          sw.scored = true;
          score += 50;
          showFeedback("SWITCH ACTIVATED (+50)");
        }
        for (const seg of activeLevel.paths) {
          if (sw.targetPathIds.includes(seg.id)) {
            seg.active = !seg.active;
          }
        }
        ensurePlayerOnValidPath();
        playSwitchSound(sw.activated);
        break;
      }
    }
  }

  function updateSwitches(dt) {
    for (const sw of activeLevel.switches) {
      const target = sw.activated ? 1 : 0;
      sw.anim += (target - sw.anim) * Math.min(1, dt * 10);
      if (sw.burstTimer > 0) {
        sw.burstTimer = Math.max(0, sw.burstTimer - dt);
      }
    }
  }

  function ensureAudio() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) {
        audioCtx = new AudioCtx();
        bgmGain = audioCtx.createGain();
        sfxGain = audioCtx.createGain();
        bgmGain.connect(audioCtx.destination);
        sfxGain.connect(audioCtx.destination);
        updateAudioGains();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      if (!bgmStarted) {
        bgmStarted = true;
        // Eerie low horror ambient drone
        const drone1 = audioCtx.createOscillator();
        const drone2 = audioCtx.createOscillator();
        drone1.type = "sine";
        drone2.type = "triangle";
        drone1.frequency.value = 55;
        drone2.frequency.value = 82.4;
        const droneGain = audioCtx.createGain();
        droneGain.gain.value = 0.12;
        drone1.connect(droneGain);
        drone2.connect(droneGain);
        droneGain.connect(bgmGain);
        drone1.start();
        drone2.start();
      }
    } catch (_) {
      // Audio unavailable; game remains fully playable
    }
  }

  function updateAudioGains() {
    if (!audioCtx || !bgmGain || !sfxGain) return;
    bgmGain.gain.value = isMuted ? 0 : bgmVolume;
    sfxGain.gain.value = isMuted ? 0 : sfxVolume;
  }

  function playTone(freq, endFreq, duration, type, volume) {
    if (!audioCtx || !sfxGain || isMuted || sfxVolume <= 0) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(now);
      osc.stop(now + duration);
    } catch (_) {
      // Ignore audio errors
    }
  }

  function playSwitchSound(isOn) {
    playTone(isOn ? 180 : 130, isOn ? 320 : 95, 0.16, "triangle", 0.16);
  }

  function playFootstep() {
    playTone(85, 45, 0.06, "sine", 0.06);
  }

  function playGhostDetect() {
    playTone(440, 220, 0.25, "sawtooth", 0.08);
  }

  function playPathShift() {
    playTone(95, 55, 0.3, "triangle", 0.12);
  }

  function playLanternSound() {
    playTone(520, 780, 0.2, "sine", 0.12);
  }

  function playLevelClearSound() {
    playTone(330, 660, 0.35, "triangle", 0.14);
  }

  function playGameOverSound() {
    playTone(190, 65, 0.5, "sawtooth", 0.14);
  }

  function updateGhostZones(dt) {
    for (const gz of activeLevel.ghostZones) {
      gz.timer -= dt;
      if (gz.timer <= 0) {
        gz.active = !gz.active;
        gz.timer = gz.cycleInterval;
      }

      if (gz.active && player.invulnTimer <= 0 && player.protectionTimer <= 0) {
        const dist = Math.hypot(player.x - gz.x, player.y - gz.y);
        if (dist < player.r + gz.r - 4) {
          player.lives -= 1;
          score = Math.max(0, score - 35);
          player.invulnTimer = 1.4;
          damageFlashTimer = 0.45;
          showFeedback("GHOST ZONE HIT! (-35)");
          if (player.lives <= 0) {
            triggerEndScreen(false, "CONSUMED BY THE DARK");
          }
        }
      }
    }
  }

  function updateLanterns() {
    let remaining = 0;
    for (const lantern of activeLevel.lanterns) {
      if (lantern.collected) continue;
      const dist = Math.hypot(player.x - lantern.x, player.y - lantern.y);
      if (dist < player.r + 14) {
        lantern.collected = true;
        score += 100;
        playLanternSound();
      } else {
        remaining += 1;
      }
    }

    const switchesReady = !activeLevel.requireAllSwitches || activeLevel.switches.every((s) => s.activated);
    if (remaining === 0 && switchesReady) {
      activeLevel.gate.open = true;
    }
  }

  function updateEnemies(dt) {
    for (const enemy of activeLevel.enemies) {
      const distToPlayer = Math.hypot(player.x - enemy.x, player.y - enemy.y);
      const canDetect = enemy.chaseRange > 0 && distToPlayer < enemy.chaseRange;
      if (canDetect && !enemy.chasing) {
        playGhostDetect();
      }
      enemy.chasing = canDetect;

      let targetX;
      let targetY;
      let moveSpeed = enemy.speed;

      if (canDetect) {
        targetX = player.x;
        targetY = player.y;
        moveSpeed = enemy.behavior === "phantom" ? enemy.speed * 1.05 : enemy.speed * 0.92;
      } else {
        const wp = enemy.waypoints[enemy.wpIndex];
        targetX = wp.x;
        targetY = wp.y;
        if (Math.hypot(targetX - enemy.x, targetY - enemy.y) < 6) {
          enemy.wpIndex = (enemy.wpIndex + 1) % enemy.waypoints.length;
        }
      }

      const angle = Math.atan2(targetY - enemy.y, targetX - enemy.x);
      const stepX = Math.cos(angle) * moveSpeed * dt;
      const stepY = Math.sin(angle) * moveSpeed * dt;

      // Axis-separated movement with obstacle avoidance so ghosts never get stuck
      if (!collidesWithObstacles(enemy.x + stepX, enemy.y, enemy.r)) {
        enemy.x = clamp(enemy.x + stepX, enemy.r + 16, CANVAS_WIDTH - enemy.r - 16);
      } else if (canDetect) {
        enemy.y = clamp(enemy.y + Math.sign(stepY || 1) * moveSpeed * 0.5 * dt, enemy.r + 16, CANVAS_HEIGHT - enemy.r - 16);
      }

      if (!collidesWithObstacles(enemy.x, enemy.y + stepY, enemy.r)) {
        enemy.y = clamp(enemy.y + stepY, enemy.r + 16, CANVAS_HEIGHT - enemy.r - 16);
      } else if (canDetect) {
        enemy.x = clamp(enemy.x + Math.sign(stepX || 1) * moveSpeed * 0.5 * dt, enemy.r + 16, CANVAS_WIDTH - enemy.r - 16);
      }

      if (player.invulnTimer <= 0 && player.protectionTimer <= 0 && distToPlayer < player.r + enemy.r - 2) {
        player.lives -= 1;
        score = Math.max(0, score - 35);
        player.invulnTimer = 1.4;
        damageFlashTimer = 0.45;
        showFeedback("CAUGHT BY A WRAITH! (-35)");
        if (player.lives <= 0) {
          triggerEndScreen(false, "CONSUMED BY THE DARK");
        }
      }
    }
  }

  function checkGate() {
    if (!activeLevel.gate.open) return;

    const g = activeLevel.gate;
    if (circleRectCollide(player.x, player.y, player.r, g.x, g.y, g.w, g.h)) {
      const timeBonus = Math.floor(levelTimer * 10);
      score += 200 + timeBonus;
      if (currentLevelIndex + 1 > unlockedLevel && currentLevelIndex + 1 < LEVELS.length) {
        unlockedLevel = currentLevelIndex + 1;
        localStorage.setItem("cemeteryPathUnlockedLevel", String(unlockedLevel));
      }
      if (currentLevelIndex < LEVELS.length - 1) {
        playLevelClearSound();
        gameState = GAME_STATES.LEVEL_CLEAR;
      } else {
        triggerEndScreen(true, "YOU ESCAPED THE CEMETERY");
      }
    }
  }

  function isOnValidPath(px, py) {
    for (const seg of activeLevel.paths) {
      if (!seg.active) continue;
      if (px >= seg.x && px <= seg.x + seg.w && py >= seg.y && py <= seg.y + seg.h) {
        return true;
      }
    }
    return false;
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
    drawSwitches();
    drawGhostZones();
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
    // Deep horror sky & cemetery ground gradient (black, dark grey, purple, night blue)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    bgGrad.addColorStop(0, "#06070d");
    bgGrad.addColorStop(0.22, "#131024");
    bgGrad.addColorStop(0.45, "#0d1626");
    bgGrad.addColorStop(1, "#090b12");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    drawMoonAndClouds();
    drawPathways();
    drawAbandonedGraves();
    drawDeadTrees();
    drawBrokenFences();
  }

  function drawMoonAndClouds() {
    const moonX = 760;
    const moonY = 58;

    // Moon halo
    const halo = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 115);
    halo.addColorStop(0, "rgba(195, 215, 255, 0.35)");
    halo.addColorStop(0.45, "rgba(95, 75, 155, 0.14)");
    halo.addColorStop(1, "rgba(10, 12, 22, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 115, 0, Math.PI * 2);
    ctx.fill();

    // Full moon disc
    ctx.fillStyle = "#dbe6ff";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 24, 0, Math.PI * 2);
    ctx.fill();

    // Subtle moon craters
    ctx.fillStyle = "rgba(130, 148, 185, 0.35)";
    ctx.beginPath();
    ctx.arc(moonX - 7, moonY - 5, 5, 0, Math.PI * 2);
    ctx.arc(moonX + 8, moonY + 6, 4, 0, Math.PI * 2);
    ctx.arc(moonX + 4, moonY - 9, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Drifting dark clouds
    for (const c of clouds) {
      ctx.fillStyle = `rgba(18, 18, 32, ${c.alpha})`;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.w * 0.5, c.h * 0.5, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x - c.w * 0.25, c.y + 4, c.w * 0.32, c.h * 0.42, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + c.w * 0.25, c.y + 3, c.w * 0.35, c.h * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPathways() {
    const isWarning = gameState === GAME_STATES.PLAYING && activeLevel.shiftTimer <= 2.5;
    const nextIndex = (activeLevel.shiftIndex + 1) % activeLevel.shiftVariants.length;
    const nextArrangement = activeLevel.shiftVariants[nextIndex];
    const warnPulse = 0.35 + Math.abs(Math.sin(elapsedTime * 10)) * 0.45;

    // Draw connected walkable cemetery routes & shifting warnings
    activeLevel.paths.forEach((seg, i) => {
      const willBeActive = nextArrangement[i];

      if (seg.active) {
        ctx.fillStyle = seg.type === "narrow" ? "rgba(52, 66, 98, 0.34)" : "rgba(44, 56, 86, 0.30)";
        ctx.fillRect(seg.x, seg.y, seg.w, seg.h);

        if (isWarning && !willBeActive) {
          // Warning: this path is about to close
          ctx.fillStyle = `rgba(220, 38, 38, ${warnPulse * 0.28})`;
          ctx.fillRect(seg.x, seg.y, seg.w, seg.h);
          ctx.strokeStyle = `rgba(248, 113, 113, ${warnPulse})`;
          ctx.lineWidth = 2;
          ctx.strokeRect(seg.x, seg.y, seg.w, seg.h);
        } else {
          ctx.strokeStyle = seg.type === "narrow" ? "rgba(130, 150, 200, 0.22)" : "rgba(110, 135, 185, 0.16)";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(seg.x, seg.y, seg.w, seg.h);
        }
      } else if (isWarning && willBeActive) {
        // Warning: this path is about to open
        ctx.fillStyle = `rgba(96, 165, 250, ${warnPulse * 0.18})`;
        ctx.fillRect(seg.x, seg.y, seg.w, seg.h);
        ctx.strokeStyle = `rgba(147, 197, 253, ${warnPulse})`;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(seg.x, seg.y, seg.w, seg.h);
      }
    });

    // Draw blocked dead-end paths
    for (const b of activeLevel.blockedPaths) {
      ctx.fillStyle = "rgba(35, 18, 28, 0.55)";
      ctx.fillRect(b.x, b.y, b.w, b.h);

      ctx.strokeStyle = "rgba(165, 42, 42, 0.55)";
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, b.y, b.w, b.h);

      ctx.beginPath();
      ctx.moveTo(b.x + 6, b.y + 6);
      ctx.lineTo(b.x + b.w - 6, b.y + b.h - 6);
      ctx.moveTo(b.x + b.w - 6, b.y + 6);
      ctx.lineTo(b.x + 6, b.y + b.h - 6);
      ctx.stroke();
    }

    // Clear START marker
    const s = activeLevel.playerStart;
    ctx.fillStyle = "rgba(104, 211, 145, 0.16)";
    ctx.beginPath();
    ctx.arc(s.x, s.y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "10px 'Courier New', monospace";
    ctx.fillStyle = "#9ae6b4";
    ctx.textAlign = "center";
    ctx.fillText("START", s.x, s.y + 28);

    // Clear EXIT label near gate
    const g = activeLevel.gate;
    ctx.fillStyle = g.open ? "#68d391" : "#fca5a5";
    ctx.fillText("EXIT", g.x + g.w / 2, g.y - 8);
  }

  function drawAbandonedGraves() {
    for (const g of ABANDONED_GRAVES) {
      ctx.save();
      ctx.translate(g.x, g.y);

      // Ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.ellipse(6, 12, 22, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sunken dirt mound
      ctx.fillStyle = "#1a1826";
      ctx.beginPath();
      ctx.ellipse(0, 8, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tilted cross
      ctx.rotate(g.tilt);
      ctx.fillStyle = "#2b2f3d";
      ctx.fillRect(-2, -16, 4, 22);
      ctx.fillRect(-8, -11, 16, 4);

      // Eerie glowing grave light
      const glowPulse = 0.45 + Math.sin(elapsedTime * 3.5 + g.x) * 0.2;
      const wisp = ctx.createRadialGradient(10, -4, 1, 10, -4, 14);
      wisp.addColorStop(0, `rgba(125, 185, 255, ${glowPulse})`);
      wisp.addColorStop(1, "rgba(85, 65, 175, 0)");
      ctx.fillStyle = wisp;
      ctx.beginPath();
      ctx.arc(10, -4, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function drawDeadTrees() {
    for (const t of DEAD_TREES) {
      const sway = Math.sin(elapsedTime * 1.4 + t.x) * 2.2;
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.scale(t.scale, t.scale);

      // Tree shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.ellipse(-10, 6, 26, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Gnarled trunk & bare branches
      ctx.strokeStyle = "#181524";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(0, -34);
      ctx.stroke();

      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(-18 + sway, -38);
      ctx.moveTo(0, -24);
      ctx.lineTo(19 + sway, -44);
      ctx.moveTo(-10 + sway * 0.5, -29);
      ctx.lineTo(-24 + sway, -24);
      ctx.stroke();

      ctx.restore();
    }
  }

  function drawBrokenFences() {
    ctx.strokeStyle = "#262a38";
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, CANVAS_WIDTH - 16, CANVAS_HEIGHT - 16);

    // Broken fence pickets along top and bottom borders
    ctx.fillStyle = "#222533";
    for (let x = 22; x < CANVAS_WIDTH - 20; x += 28) {
      if ((x / 28) % 5 === 0) continue; // Missing broken picket gap
      const tilt = ((x % 3) - 1) * 0.08;
      ctx.save();
      ctx.translate(x, 10);
      ctx.rotate(tilt);
      ctx.fillRect(-2, -6, 4, 12);
      ctx.restore();

      ctx.save();
      ctx.translate(x, CANVAS_HEIGHT - 10);
      ctx.rotate(-tilt);
      ctx.fillRect(-2, -6, 4, 12);
      ctx.restore();
    }
  }

  function drawObstacles() {
    const shadowShift = Math.sin(elapsedTime * 0.6) * 2.5;
    for (const obs of activeLevel.obstacles) {
      // Realistic moving directional shadow cast away from the moon
      ctx.fillStyle = "rgba(3, 4, 9, 0.62)";
      ctx.fillRect(obs.x - 8 + shadowShift, obs.y + 8, obs.w, obs.h);

      // Tombstone body
      const stoneGrad = ctx.createLinearGradient(obs.x, obs.y, obs.x + obs.w, obs.y + obs.h);
      stoneGrad.addColorStop(0, "#2b3040");
      stoneGrad.addColorStop(1, "#181b26");
      ctx.fillStyle = stoneGrad;
      ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

      ctx.strokeStyle = "#3f475e";
      ctx.lineWidth = 2;
      ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);

      // Tombstone cross detail
      ctx.fillStyle = "#343b4e";
      const midX = obs.x + obs.w / 2;
      const midY = obs.y + obs.h / 2;
      ctx.fillRect(midX - 2, midY - 14, 4, 28);
      ctx.fillRect(midX - 9, midY - 6, 18, 4);

      // Subtle glowing wisp near tombstone base
      const glow = 0.22 + Math.sin(elapsedTime * 3 + obs.x) * 0.12;
      const wisp = ctx.createRadialGradient(obs.x + obs.w / 2, obs.y + obs.h - 6, 1, obs.x + obs.w / 2, obs.y + obs.h - 6, 18);
      wisp.addColorStop(0, `rgba(130, 110, 220, ${glow})`);
      wisp.addColorStop(1, "rgba(130, 110, 220, 0)");
      ctx.fillStyle = wisp;
      ctx.beginPath();
      ctx.arc(obs.x + obs.w / 2, obs.y + obs.h - 6, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSwitches() {
    for (const sw of activeLevel.switches) {
      const dist = Math.hypot(player.x - sw.x, player.y - sw.y);
      const isNearby = dist <= player.r + sw.r + 16;

      ctx.save();
      ctx.translate(sw.x, sw.y);

      // Stone pedestal
      ctx.fillStyle = "#242938";
      ctx.fillRect(-10, -8, 20, 16);
      ctx.strokeStyle = sw.activated ? "#68d391" : "#64748b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-10, -8, 20, 16);

      // Animated lever arm
      const angle = -0.6 + sw.anim * 1.2;
      ctx.save();
      ctx.rotate(angle);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, -13);
      ctx.stroke();

      ctx.fillStyle = sw.activated ? "#68d391" : "#f87171";
      ctx.beginPath();
      ctx.arc(0, -13, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Switch activation burst ring
      if (sw.burstTimer > 0) {
        const progress = 1 - sw.burstTimer / 0.5;
        ctx.strokeStyle = `rgba(104, 211, 145, ${1 - progress})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 12 + progress * 22, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Interaction indicator when player is nearby
      if (isNearby && gameState === GAME_STATES.PLAYING) {
        ctx.font = "bold 11px 'Courier New', monospace";
        ctx.fillStyle = "#fde047";
        ctx.textAlign = "center";
        ctx.fillText(sw.order ? `[E] #${sw.order}` : "[E] Toggle", 0, -20);
      }

      ctx.restore();
    }
  }

  function drawGhostZones() {
    for (const gz of activeLevel.ghostZones) {
      const isWarning = !gz.active && gz.timer <= 1.8;
      const pulse = Math.sin(elapsedTime * 7 + gz.x) * 3;

      ctx.save();
      ctx.translate(gz.x, gz.y);

      if (gz.active) {
        // Active dangerous ghost zone: glowing ectoplasmic mist & supernatural aura
        const mistGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, gz.r + 10 + pulse);
        mistGrad.addColorStop(0, "rgba(168, 85, 247, 0.65)");
        mistGrad.addColorStop(0.55, "rgba(56, 189, 248, 0.35)");
        mistGrad.addColorStop(1, "rgba(139, 92, 246, 0)");
        ctx.fillStyle = mistGrad;
        ctx.beginPath();
        ctx.arc(0, 0, gz.r + 10 + pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(192, 132, 252, 0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, gz.r, 0, Math.PI * 2);
        ctx.stroke();

        // Swirling supernatural wisps
        for (let i = 0; i < 3; i++) {
          const angle = elapsedTime * 2.8 + (i * Math.PI * 2) / 3;
          const wx = Math.cos(angle) * (gz.r * 0.55);
          const wy = Math.sin(angle) * (gz.r * 0.55);
          ctx.fillStyle = "rgba(224, 242, 254, 0.8)";
          ctx.beginPath();
          ctx.arc(wx, wy, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (isWarning) {
        // Warning animation before ghost zone activates
        const warnAlpha = 0.35 + Math.abs(Math.sin(elapsedTime * 12)) * 0.5;
        ctx.fillStyle = `rgba(192, 132, 252, ${warnAlpha * 0.25})`;
        ctx.beginPath();
        ctx.arc(0, 0, gz.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(244, 114, 182, ${warnAlpha})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, gz.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        // Inactive ghost zone: subtle dormant ring
        ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, gz.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.restore();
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
      const hover = Math.sin(elapsedTime * 6 + e.x) * 3;
      const wave = Math.sin(elapsedTime * 9 + e.y) * 2.5;
      const gx = e.x;
      const gy = e.y + hover;

      ctx.save();
      ctx.translate(gx, gy);

      // Spectral aura
      const auraColor = e.chasing ? "rgba(239, 68, 68, 0.75)" : e.behavior === "phantom" ? "rgba(168, 85, 247, 0.65)" : "rgba(125, 211, 252, 0.5)";
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, e.r + 12);
      grad.addColorStop(0, auraColor);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, e.r + 12, 0, Math.PI * 2);
      ctx.fill();

      // Ghostly body with wavy tattered tail
      ctx.fillStyle = e.chasing ? "#b91c1c" : e.behavior === "phantom" ? "#6b21a8" : "#334155";
      ctx.beginPath();
      ctx.arc(0, -2, e.r - 2, Math.PI, 0);
      ctx.lineTo(e.r - 2, e.r - 2);
      ctx.lineTo(e.r * 0.45, e.r - 6 + wave);
      ctx.lineTo(0, e.r - 1 - wave);
      ctx.lineTo(-e.r * 0.45, e.r - 6 + wave);
      ctx.lineTo(-(e.r - 2), e.r - 2);
      ctx.closePath();
      ctx.fill();

      // Glowing eyes
      ctx.fillStyle = e.chasing ? "#fef08a" : "#e0f2fe";
      ctx.fillRect(-5, -4, 3.2, 3.2);
      ctx.fillRect(2, -4, 3.2, 3.2);

      // Detection indicator when chasing
      if (e.chasing) {
        ctx.font = "bold 12px 'Courier New', monospace";
        ctx.fillStyle = "#fca5a5";
        ctx.textAlign = "center";
        ctx.fillText("!", 0, -e.r - 4);
      }

      ctx.restore();
    }
  }

  function drawPlayer() {
    if (player.invulnTimer > 0 && Math.floor(elapsedTime * 14) % 2 === 0) {
      return;
    }

    const stride = player.isMoving ? Math.sin(player.walkTimer) : 0;
    const bob = player.isMoving ? Math.abs(Math.cos(player.walkTimer)) * 2 : 0;

    ctx.save();
    ctx.translate(player.x, player.y);

    // Visual Soul Ward protection effect
    if (player.protectionTimer > 0) {
      const wardPulse = 2 + Math.sin(elapsedTime * 12) * 2;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.9)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, player.r + 7 + wardPulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
      ctx.beginPath();
      ctx.arc(0, 0, player.r + 7 + wardPulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.beginPath();
    ctx.ellipse(0, 12, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated legs/boots
    ctx.fillStyle = "#14161f";
    ctx.fillRect(-6, 5 + stride * 3, 4, 7);
    ctx.fillRect(2, 5 - stride * 3, 4, 7);

    // Dark tattered cloak / trench coat
    ctx.fillStyle = "#2b2d42";
    ctx.beginPath();
    ctx.moveTo(-9, -2 - bob);
    ctx.lineTo(9, -2 - bob);
    ctx.lineTo(11, 9 - bob);
    ctx.lineTo(-11, 9 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#4a4e69";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Hood / Head
    ctx.fillStyle = "#1b1d2b";
    ctx.beginPath();
    ctx.arc(0, -6 - bob, 8, 0, Math.PI * 2);
    ctx.fill();

    // Pale face & directional eyes
    if (player.facing !== "up") {
      const eyeOffsetX = player.facing === "left" ? -3 : player.facing === "right" ? 3 : 0;
      ctx.fillStyle = "#d8d4c8";
      ctx.beginPath();
      ctx.arc(eyeOffsetX * 0.5, -5 - bob, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#1a1a24";
      ctx.fillRect(eyeOffsetX * 0.5 - 2.5, -6 - bob, 1.8, 2);
      ctx.fillRect(eyeOffsetX * 0.5 + 1, -6 - bob, 1.8, 2);
    }

    // Held lantern in hand
    const lx = player.facing === "left" ? -11 : player.facing === "right" ? 11 : 8;
    const ly = 1 - bob + stride * 1.5;
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawFog() {
    // Drifting low-lying mist bands
    const mistOffset = (elapsedTime * 18) % CANVAS_WIDTH;
    ctx.fillStyle = "rgba(110, 125, 175, 0.06)";
    ctx.beginPath();
    ctx.ellipse(mistOffset, 150, 180, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(mistOffset - CANVAS_WIDTH, 150, 180, 26, 0, 0, Math.PI * 2);
    ctx.ellipse((mistOffset * 0.7) % CANVAS_WIDTH, 370, 210, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    for (const p of fogParticles) {
      ctx.fillStyle = `rgba(155, 175, 220, ${p.alpha})`;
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

    // Lightweight screen-edge feedback vignettes (damage, protection, path shift)
    if (damageFlashTimer > 0) {
      ctx.fillStyle = `rgba(220, 38, 38, ${damageFlashTimer * 0.55})`;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    } else if (player.protectionTimer > 0) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, CANVAS_WIDTH - 8, CANVAS_HEIGHT - 8);
    } else if (shiftFlashTimer > 0) {
      ctx.strokeStyle = `rgba(168, 85, 247, ${shiftFlashTimer * 0.65})`;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, CANVAS_WIDTH - 6, CANVAS_HEIGHT - 6);
    }
  }

  function drawHUD() {
    if (gameState === GAME_STATES.TITLE) return;

    const collected = activeLevel.lanterns.filter((l) => l.collected).length;
    const total = activeLevel.lanterns.length;

    // Clean two-row HUD bar inside 900x500
    ctx.fillStyle = "rgba(8, 10, 18, 0.84)";
    ctx.fillRect(12, 10, 876, 52);
    ctx.strokeStyle = "rgba(71, 85, 105, 0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(12, 10, 876, 52);

    ctx.font = "bold 13px 'Courier New', monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = "#f1f5f9";
    ctx.fillText(`Lv ${currentLevelIndex + 1}/3: ${activeLevel.name.replace(/^Level \d+:\s*/, "")}`, 24, 30);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(`Lanterns: ${collected}/${total}`, 365, 30);

    ctx.fillStyle = activeLevel.gate.open ? "#68d391" : "#f87171";
    ctx.fillText(activeLevel.gate.open ? "Gate: OPEN" : "Gate: LOCKED", 520, 30);

    ctx.fillStyle = levelTimer <= 15 ? "#ef4444" : "#93c5fd";
    ctx.fillText(`Time: ${Math.ceil(levelTimer)}s`, 665, 30);

    ctx.textAlign = "right";
    ctx.fillStyle = "#fcd34d";
    ctx.fillText(`Score: ${score}`, 874, 30);

    const activeSwitches = activeLevel.switches.filter((s) => s.activated).length;
    ctx.font = "12px 'Courier New', monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = "#fca5a5";
    const hearts = "♥ ".repeat(Math.max(0, player.lives)).trim() || "0";
    ctx.fillText(`Health: ${hearts}`, 24, 51);

    ctx.fillStyle = player.protectionCharges > 0 ? "#38bdf8" : "#64748b";
    const wardStatus =
      player.protectionTimer > 0
        ? `Ward [Q]: ACTIVE (${player.protectionTimer.toFixed(1)}s)`
        : player.protectionCooldown > 0
          ? `Ward [Q]: ${player.protectionCharges} (CD)`
          : `Ward [Q]: ${player.protectionCharges}`;
    ctx.fillText(wardStatus, 200, 51);

    ctx.fillStyle = "#a7f3d0";
    ctx.fillText(`Switches: ${activeSwitches}/${activeLevel.switches.length}`, 430, 51);

    ctx.textAlign = "right";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("[M] Main Menu", 874, 51);

    if (feedbackTimer > 0 && feedbackMessage) {
      ctx.textAlign = "center";
      ctx.font = "bold 13px 'Courier New', monospace";
      ctx.fillStyle = "#38bdf8";
      ctx.fillText(feedbackMessage, CANVAS_WIDTH / 2, 90);
    }

    if (gameState === GAME_STATES.PLAYING && currentLevelIndex === 0) {
      ctx.fillStyle = "rgba(8, 10, 16, 0.72)";
      ctx.fillRect(14, CANVAS_HEIGHT - 36, 872, 24);
      ctx.textAlign = "center";
      ctx.font = "12px 'Courier New', monospace";
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(
        "WASD / Arrows: Move  |  Collect Soul Lanterns to unlock EXIT  |  Avoid Ghosts & Purple Zones",
        CANVAS_WIDTH / 2,
        CANVAS_HEIGHT - 20
      );
    }

    if (gameState === GAME_STATES.PLAYING && activeLevel.shiftTimer <= 2.5) {
      ctx.textAlign = "center";
      ctx.fillStyle = "#f87171";
      ctx.fillText(`PATH SHIFT IN ${activeLevel.shiftTimer.toFixed(1)}s`, CANVAS_WIDTH / 2, 68);
    }
  }

  function drawStateBanner() {
    if (gameState === GAME_STATES.LEVEL_INTRO) {
      drawCenteredBanner(
        activeLevel.name.toUpperCase(),
        `${activeLevel.introText}  Press SPACE or ENTER to begin`,
        "#93c5fd"
      );
    } else if (gameState === GAME_STATES.PAUSED) {
      drawCenteredBanner("PAUSED", "Press P or ESC to resume  |  Press M for Main Menu", "#93c5fd");
    } else if (gameState === GAME_STATES.LEVEL_CLEAR) {
      drawCenteredBanner(
        "LEVEL COMPLETED",
        `Time: ${levelTimer.toFixed(1)}s  |  Score: ${score}  |  Press SPACE or ENTER to continue`,
        "#68d391"
      );
    } else if (gameState === GAME_STATES.GAME_OVER) {
      drawCenteredBanner("CONSUMED BY THE DARK", `Final Score: ${score}  |  Press R to restart`, "#ef4444");
    } else if (gameState === GAME_STATES.VICTORY) {
      drawCenteredBanner("YOU ESCAPED THE CEMETERY", `Final Score: ${score}  |  Press R to play again`, "#fbbf24");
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
