// World constants, shared game state, characters, and room layouts
(function () {
  const K = (window.Kotipolku = window.Kotipolku || {});

  K.VIEW_W = 1280;
  K.VIEW_H = 720;
  K.WORLD_W = 1600;
  K.WORLD_H = 900;

  // --- Shared Game State ---
  K.state = {
    started: false,
    room: 0, // 0: Usvainen suo, 1: Kuiskaava korpi, 2: Kotitila, 3: Kotitalli
    time: 0,
    hasHerbs: false,
    hasStick: false,
    hasRibbon: false,
    fawnHealed: false,
    swampPathOpen: false,
    hasApple: false,
    fedHorse: false,
    waystoneProgress: 0, // 0 -> 1 (leaf) -> 2 (mushroom) -> 3 (sun)
    gateOpen: false,
    metFox: false,
    isRiding: false,
    pendingMount: false,
    pendingInteractId: null,
    victoryShown: false,
    menuOpen: false,
    dialogueOpen: false,
    dialogueAnchor: null,
    transition: { active: false, alpha: 0, phase: 'out', nextRoom: 0, spawnX: 160, spawnY: 470 },
    camera: { x: 0, y: 0 },
    particles: [],
    motes: [],
    smoke: []
  };

  K.keys = {};

  // --- Characters ---
  K.girl = {
    x: 200,
    y: 475,
    vx: 0,
    vy: 0,
    speed: 175,
    facing: 1,
    walkTime: 0,
    stepTimer: 0,
    target: null,
    breadcrumbs: []
  };

  K.horse = {
    x: 130,
    y: 482,
    vx: 0,
    vy: 0,
    facing: 1,
    facingCooldown: 0,
    moving: false,
    walkTime: 0,
    hopTimer: 0,
    tailPhase: 0
  };

  // --- Room 0: Usvainen suo (Swamp) ---
  K.fawn = { x: 640, y: 465, healed: false };

  K.motherDeer = {
    visible: false,
    phase: 'hidden', // 'entering', 'reunited', 'guiding', 'waiting'
    x: 680,
    y: 120,
    facing: 1,
    walkTime: 0,
    timer: 0,
    waypoints: [
      { x: 695, y: 452 },
      { x: 960, y: 468 },
      { x: 1120, y: 418 },
      { x: 1280, y: 492 },
      { x: 1440, y: 458 },
      { x: 1525, y: 455 }
    ],
    wpIndex: 0
  };

  K.swampItems = {
    herbs: { id: 'herbs', x: 350, y: 270, collected: false },
    stick: { id: 'stick', x: 470, y: 690, collected: false },
    ribbon: { id: 'ribbon', x: 865, y: 255, collected: false }
  };

  K.swampHummocks = [
    { x: 1030, y: 468, rx: 46, ry: 26 },
    { x: 1125, y: 422, rx: 48, ry: 26 },
    { x: 1215, y: 460, rx: 46, ry: 26 },
    { x: 1300, y: 492, rx: 48, ry: 26 },
    { x: 1395, y: 468, rx: 50, ry: 26 },
    { x: 1490, y: 456, rx: 54, ry: 28 },
    { x: 1565, y: 456, rx: 52, ry: 30 }
  ];

  K.swampTrees = [
    { x: 120, y: 170, type: 'spruce', s: 1.15 },
    { x: 260, y: 145, type: 'spruce', s: 1.0 },
    { x: 420, y: 165, type: 'birch', s: 1.05 },
    { x: 580, y: 145, type: 'spruce', s: 1.2 },
    { x: 760, y: 150, type: 'spruce', s: 1.1 },
    { x: 930, y: 165, type: 'birch', s: 0.98 },
    { x: 1140, y: 155, type: 'spruce', s: 1.1 },
    { x: 1340, y: 165, type: 'spruce', s: 1.05 },
    { x: 1510, y: 185, type: 'spruce', s: 1.12 },
    { x: 140, y: 315, type: 'spruce', s: 0.95 },
    { x: 115, y: 660, type: 'spruce', s: 1.1 },
    { x: 280, y: 745, type: 'birch', s: 1.05 },
    { x: 430, y: 790, type: 'spruce', s: 1.15 },
    { x: 650, y: 765, type: 'spruce', s: 1.1 },
    { x: 845, y: 740, type: 'birch', s: 1.0 },
    { x: 1080, y: 785, type: 'spruce', s: 1.05 },
    { x: 1310, y: 775, type: 'spruce', s: 1.15 },
    { x: 1500, y: 750, type: 'spruce', s: 1.1 }
  ];

  K.swampRocks = [
    { x: 255, y: 345, r: 22 },
    { x: 530, y: 315, r: 26 },
    { x: 790, y: 350, r: 20 },
    { x: 325, y: 605, r: 24 },
    { x: 725, y: 625, r: 28 },
    { x: 945, y: 615, r: 22 }
  ];

  K.swampFrogs = [
    { x: 1020, y: 340, homeX: 1020, homeY: 340, facing: 1, hopT: 0, hopDur: 0.35, startX: 1020, startY: 340, destX: 1020, destY: 340, waitTimer: 1.2, croakTimer: 2.5, croakAnim: 0 },
    { x: 1085, y: 575, homeX: 1085, homeY: 575, facing: -1, hopT: 0, hopDur: 0.35, startX: 1085, startY: 575, destX: 1085, destY: 575, waitTimer: 2.0, croakTimer: 4.1, croakAnim: 0 },
    { x: 1190, y: 325, homeX: 1190, homeY: 325, facing: 1, hopT: 0, hopDur: 0.35, startX: 1190, startY: 325, destX: 1190, destY: 325, waitTimer: 1.6, croakTimer: 3.3, croakAnim: 0 },
    { x: 1265, y: 605, homeX: 1265, homeY: 605, facing: -1, hopT: 0, hopDur: 0.35, startX: 1265, startY: 605, destX: 1265, destY: 605, waitTimer: 2.4, croakTimer: 5.0, croakAnim: 0 },
    { x: 1385, y: 355, homeX: 1385, homeY: 355, facing: 1, hopT: 0, hopDur: 0.35, startX: 1385, startY: 355, destX: 1385, destY: 355, waitTimer: 1.1, croakTimer: 2.0, croakAnim: 0 },
    { x: 1455, y: 585, homeX: 1455, homeY: 585, facing: -1, hopT: 0, hopDur: 0.35, startX: 1455, startY: 585, destX: 1455, destY: 585, waitTimer: 2.8, croakTimer: 3.8, croakAnim: 0 }
  ];

  // --- Room 1: Kuiskaava korpi (Whispering Woods) ---
  K.woodsBridge = { x: 820, y: 458, w: 140, h: 92 };
  K.woodsGate = { x: 1485, y: 455, h: 112 };
  K.signpost = { x: 1360, y: 375 };
  K.appleTree = { x: 470, y: 270, hasApple: true };

  K.waystones = [
    { id: 'ws-leaf', symbol: 'leaf', label: 'Lehtikivi', x: 370, y: 650, lit: false },
    { id: 'ws-mushroom', symbol: 'mushroom', label: 'Sienikivi', x: 1090, y: 255, lit: false },
    { id: 'ws-sun', symbol: 'sun', label: 'Aurinkokivi', x: 1170, y: 665, lit: false }
  ];

  K.fox = {
    x: 615,
    y: 635,
    facing: 1,
    walkTime: 0,
    waitTimer: 1.5,
    hopTimer: 0,
    waypoints: [
      { x: 560, y: 645 },
      { x: 665, y: 590 },
      { x: 690, y: 695 },
      { x: 525, y: 710 }
    ],
    wpIndex: 0
  };

  K.woodsTrees = [
    { x: 115, y: 160, type: 'spruce', s: 1.15 },
    { x: 255, y: 155, type: 'birch', s: 1.05 },
    { x: 410, y: 145, type: 'spruce', s: 1.2 },
    { x: 620, y: 165, type: 'spruce', s: 1.12 },
    { x: 980, y: 155, type: 'birch', s: 1.05 },
    { x: 1210, y: 160, type: 'spruce', s: 1.18 },
    { x: 1390, y: 170, type: 'spruce', s: 1.1 },
    { x: 1525, y: 245, type: 'spruce', s: 1.08 },
    { x: 140, y: 315, type: 'spruce', s: 1.0 },
    { x: 135, y: 685, type: 'spruce', s: 1.15 },
    { x: 265, y: 775, type: 'spruce', s: 1.1 },
    { x: 470, y: 800, type: 'birch', s: 1.02 },
    { x: 695, y: 785, type: 'spruce', s: 1.14 },
    { x: 1020, y: 775, type: 'spruce', s: 1.15 },
    { x: 1280, y: 790, type: 'birch', s: 1.05 },
    { x: 1485, y: 715, type: 'spruce', s: 1.12 }
  ];

  K.woodsRocks = [
    { x: 270, y: 350, r: 24 },
    { x: 650, y: 335, r: 28 },
    { x: 745, y: 240, r: 22 },
    { x: 965, y: 335, r: 24 },
    { x: 950, y: 605, r: 26 },
    { x: 1345, y: 605, r: 24 },
    { x: 440, y: 560, r: 19 }
  ];

  K.woodsFlowers = [
    { x: 310, y: 545, c: '#a9c6e8' },
    { x: 545, y: 345, c: '#e8d79b' },
    { x: 1045, y: 375, c: '#d8a6c8' },
    { x: 1255, y: 545, c: '#a9c6e8' },
    { x: 1140, y: 590, c: '#e8d79b' },
    { x: 620, y: 560, c: '#d8a6c8' }
  ];

  // --- Room 2: Kotitila (Home Farm) ---
  K.farmhouse = { x: 1120, y: 320, w: 280, h: 170 };
  K.barn = { x: 660, y: 270, w: 220, h: 145 };
  K.farmGarden = { x: 1120, y: 625, w: 230, h: 120 };

  K.farmTrees = [
    { x: 135, y: 175, type: 'birch', s: 1.08 },
    { x: 285, y: 155, type: 'spruce', s: 1.12 },
    { x: 440, y: 165, type: 'birch', s: 1.05 },
    { x: 1465, y: 205, type: 'birch', s: 1.12 },
    { x: 1515, y: 365, type: 'spruce', s: 1.05 },
    { x: 145, y: 725, type: 'spruce', s: 1.12 },
    { x: 345, y: 775, type: 'birch', s: 1.05 },
    { x: 585, y: 785, type: 'birch', s: 1.0 },
    { x: 860, y: 790, type: 'spruce', s: 1.08 },
    { x: 1465, y: 715, type: 'spruce', s: 1.12 }
  ];

  K.farmRocks = [
    { x: 270, y: 340, r: 22 },
    { x: 455, y: 615, r: 24 },
    { x: 1385, y: 545, r: 20 }
  ];

  K.farmFlowers = [
    { x: 960, y: 420, c: '#f2d379' },
    { x: 985, y: 432, c: '#e88b7a' },
    { x: 1275, y: 425, c: '#f2d379' },
    { x: 895, y: 595, c: '#9fc5e8' },
    { x: 750, y: 575, c: '#f2d379' },
    { x: 540, y: 365, c: '#e88b7a' }
  ];

  // --- Room 3: Kotitalli (1700s Finnish Stable Interior) ---
  K.stable = {
    charScale: 1.65,
    spawnX: 640,
    spawnY: 545,
    exitDoor: { x: 640, y: 646, halfW: 92 },
    bounds: { left: 222, right: 1058, top: 268, bottom: 622 },
    pilttuut: [
      { id: 'pilttuu-1', index: 1, name: 'Apilan pilttuu', x1: 220, x2: 500, cx: 360, topY: 185, bottomY: 395, plaque: 'APILA' },
      { id: 'pilttuu-2', index: 2, name: 'Keskipilttuu', x1: 500, x2: 780, cx: 640, topY: 185, bottomY: 395, plaque: null },
      { id: 'pilttuu-3', index: 3, name: 'Päätypilttuu', x1: 780, x2: 1060, cx: 920, topY: 185, bottomY: 395, plaque: null }
    ],
    dividersX: [220, 500, 780, 1060],
    props: {
      toolRack: { x: 158, y: 270 },
      oatChest: { x: 162, y: 485 },
      harnessRack: { x: 1122, y: 265 },
      waterStation: { x: 1116, y: 482 },
      hayPile: { x: 1095, y: 602 }
    }
  };

  K.stableCat = {
    name: 'Mauku',
    x: 365,
    y: 505,
    facing: 1,
    mode: 'idle', // 'idle', 'wander', 'stalk', 'pounce'
    walkTime: 0,
    tailPhase: 0,
    waitTimer: 2.0,
    petTimer: 0,
    petCount: 0,
    pounceTimer: 0,
    pounceDur: 0.42,
    pounceStartX: 365,
    pounceStartY: 505,
    pounceDestX: 365,
    pounceDestY: 505,
    targetX: 365,
    targetY: 505,
    spots: [
      { x: 310, y: 505 },
      { x: 465, y: 455 },
      { x: 640, y: 435 },
      { x: 855, y: 465 },
      { x: 960, y: 555 },
      { x: 410, y: 575 }
    ]
  };

  K.stableMouse = {
    active: false,
    phase: 'hidden', // 'hidden', 'scurry', 'pause', 'flee'
    x: 235,
    y: 495,
    facing: 1,
    walkTime: 0,
    spawnTimer: 6.5,
    timer: 0,
    targetX: 480,
    targetY: 480,
    holeX: 230,
    holeY: 495,
    holes: [
      { x: 230, y: 495 },
      { x: 1002, y: 572 },
      { x: 790, y: 418 }
    ]
  };

  // --- Soft Mist Clouds ---
  K.mistClouds = [];
  for (let i = 0; i < 12; i++) {
    K.mistClouds.push({
      x: Math.random() * K.WORLD_W,
      y: 140 + Math.random() * (K.WORLD_H - 260),
      r: 160 + Math.random() * 140,
      speed: 7 + Math.random() * 10,
      alpha: 0.08 + Math.random() * 0.07,
      phase: Math.random() * Math.PI * 2
    });
  }

  // --- 90's Start Screen Gleaming Eyes ---
  K.titleEyes = [
    { x: 112, y: 298, c: '#f2dc6d', s: 1.0, blinkOffset: 0.4 },
    { x: 186, y: 356, c: '#d8f08c', s: 0.85, blinkOffset: 2.1 },
    { x: 245, y: 268, c: '#f4c65c', s: 0.75, blinkOffset: 3.7 },
    { x: 738, y: 282, c: '#f2dc6d', s: 0.9, blinkOffset: 1.5 },
    { x: 814, y: 344, c: '#d8f08c', s: 1.05, blinkOffset: 4.3 },
    { x: 874, y: 256, c: '#f5b856', s: 0.8, blinkOffset: 2.9 }
  ];

  // --- Shared Math & Utility Helpers ---
  K.clamp = function (v, min, max) {
    return Math.max(min, Math.min(max, v));
  };

  K.dist = function (x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  };

  K.initMotes = function () {
    K.state.motes = [];
    for (let i = 0; i < 36; i++) {
      K.state.motes.push({
        x: Math.random() * K.WORLD_W,
        y: Math.random() * K.WORLD_H,
        r: 1.4 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 12,
        vy: -4 - Math.random() * 8,
        phase: Math.random() * Math.PI * 2
      });
    }
  };

  K.snapCameraToGirl = function () {
    if (K.state.room === 3) {
      K.state.camera.x = 0;
      K.state.camera.y = 0;
      return;
    }
    K.state.camera.x = K.clamp(K.girl.x - K.VIEW_W / 2, 0, K.WORLD_W - K.VIEW_W);
    K.state.camera.y = K.clamp(K.girl.y - K.VIEW_H / 2, 0, K.WORLD_H - K.VIEW_H);
  };

  K.spawnParticles = function (x, y, color, count = 10, kind = 'spark') {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 65;
      K.state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (kind === 'heart' ? 40 : 20),
        life: 0.7 + Math.random() * 0.5,
        maxLife: 1.2,
        color,
        size: kind === 'heart' ? 7 : 3 + Math.random() * 3,
        kind
      });
    }
  };
})();