// art.js — hand-drawn storybook art, all drawn in code with Phaser Graphics.
// Palette (Flexoki): Paper #FFFCF0, Black #100F0F, brass #BC5215, teal #24837B,
// warm woods #6B4A2F / #8A5A33, dusk sky #2E3A55, moon gold #D0A215.

export const PAL = {
  paper: 0xfffcf0, ink: 0x100f0f, wood: 0x6b4a2f, woodLight: 0x8a5a33,
  woodDark: 0x4a2f1d, brass: 0xbc5215, brassLight: 0xda702c, teal: 0x24837b,
  tealLight: 0x3aa99f, sky: 0x2e3a55, skyLight: 0x46587e, moon: 0xd0a215,
  rug: 0xa02f6f, rugLight: 0xce5d97, cream: 0xf2e8d5, wall: 0xcbb59a,
  wallDark: 0xb39b7d, gold: 0xd0a215, gear: 0x8a6d2f, dark: 0x241a12,
};

const R = Math.round;

function rr(g, x, y, w, h, r, fill, alpha = 1) {
  g.fillStyle(fill, alpha);
  g.fillRoundedRect(R(x), R(y), R(w), R(h), R(r));
}

// ---- Room shell: floor, walls, sloped roof beams, rug ----------------------
export function drawRoom(g) {
  // back wall
  g.fillStyle(PAL.wall, 1);
  g.fillRect(0, 0, 1280, 520);
  // wall planks
  g.fillStyle(PAL.wallDark, 0.35);
  for (let y = 64; y < 520; y += 64) g.fillRect(0, y, 1280, 3);
  // floor
  g.fillStyle(PAL.wood, 1);
  g.fillRect(0, 520, 1280, 200);
  g.fillStyle(PAL.woodDark, 0.5);
  for (let x = 0; x < 1280; x += 160) g.fillRect(x, 520, 3, 200);
  for (let y = 560; y < 720; y += 40) g.fillRect(0, y, 1280, 2);
  // roof beams (sloped attic ceiling)
  g.fillStyle(PAL.woodDark, 1);
  g.fillRect(0, 0, 1280, 26);
  g.fillStyle(PAL.wood, 1);
  // left slope beam
  g.fillTriangle(0, 26, 300, 26, 0, 150);
  g.fillTriangle(1280, 26, 980, 26, 1280, 150);
  g.fillStyle(PAL.woodDark, 1);
  g.fillRect(0, 26, 1280, 6);
  // cross beams
  g.fillStyle(PAL.wood, 1);
  g.fillRect(300, 26, 26, 120);
  g.fillRect(954, 26, 26, 120);
  // rug — muted terracotta, not loud magenta
  rr(g, 420, 560, 440, 140, 12, 0x9c6644, 0.95);
  rr(g, 440, 576, 400, 108, 10, 0xb07d5a, 0.7);
  rr(g, 470, 596, 340, 68, 8, 0x9c6644, 0.7);
  g.fillStyle(0xd0a215, 0.6);
  g.fillRect(470, 624, 340, 3);
  g.fillRect(470, 642, 340, 3);
}

// ---- Round window with moon, stars, festival lights -----------------------
export function drawWindow(g, lit) {
  const cx = 640, cy = 210, r = 118;
  // frame
  g.fillStyle(PAL.woodDark, 1);
  g.fillCircle(cx, cy, r + 14);
  g.fillStyle(PAL.sky, 1);
  g.fillCircle(cx, cy, r);
  // stars
  g.fillStyle(PAL.paper, 1);
  const stars = [[600, 130], [690, 150], [560, 190], [720, 200], [640, 100], [580, 250], [700, 260]];
  for (const [sx, sy] of stars) g.fillCircle(sx, sy, 3);
  // moon
  g.fillStyle(PAL.moon, 1);
  g.fillCircle(690, 150, 30);
  g.fillStyle(PAL.sky, 1);
  g.fillCircle(678, 142, 26);
  // hills silhouette — bottom cap of the circle, clipped inside the glass
  g.fillStyle(PAL.dark, 1);
  g.beginPath();
  g.arc(cx, cy, r, 0.45, Math.PI - 0.45);
  g.closePath();
  g.fillPath();
  // mullions
  g.fillStyle(PAL.woodDark, 1);
  g.fillRect(cx - 5, cy - r, 10, r * 2);
  g.fillRect(cx - r, cy - 5, r * 2, 10);
  g.lineStyle(4, PAL.woodDark, 1);
  g.strokeCircle(cx, cy, r);
  if (lit) {
    // festival lights strung across the window
    const cols = [PAL.brassLight, PAL.tealLight, PAL.rugLight, PAL.moon, PAL.paper];
    for (let i = 0; i < 9; i++) {
      const x = 540 + i * 25;
      const y = 300 + Math.sin(i * 0.9) * 8;
      g.fillStyle(cols[i % cols.length], 1);
      g.fillCircle(x, y, 6);
      g.fillStyle(0xffffff, 0.5);
      g.fillCircle(x - 2, y - 2, 2);
    }
  }
}

// ---- Workbench with tools, oil can, clockwork owl --------------------------
export function drawWorkbench(g) {
  // bench top + legs
  rr(g, 120, 430, 420, 26, 6, PAL.woodLight);
  rr(g, 130, 456, 400, 16, 4, PAL.woodDark);
  g.fillStyle(PAL.woodDark, 1);
  g.fillRect(150, 470, 20, 50);
  g.fillRect(490, 470, 20, 50);
  // scattered tools: hammer, screwdriver, gears
  g.fillStyle(PAL.dark, 1);
  g.fillRect(170, 414, 60, 8);           // hammer handle
  rr(g, 225, 404, 22, 18, 3, PAL.brass); // hammer head
  g.fillStyle(PAL.teal, 1);
  g.fillRect(280, 418, 8, 22);           // screwdriver
  g.fillStyle(PAL.brass, 1);
  g.fillRect(278, 410, 12, 8);
  // loose gears on the bench
  drawGear(g, 350, 420, 16, PAL.gear);
  drawGear(g, 390, 424, 11, PAL.brass);
  // oil can
  rr(g, 455, 396, 34, 30, 5, PAL.teal);
  g.fillStyle(PAL.tealLight, 1);
  g.fillRect(488, 402, 26, 6);           // spout
  g.fillStyle(PAL.dark, 1);
  g.fillRect(462, 388, 20, 8);           // cap
}

export function drawGear(g, x, y, r, color) {
  g.fillStyle(color, 1);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.fillRect(R(x + Math.cos(a) * r - 4), R(y + Math.sin(a) * r - 4), 8, 8);
  }
  g.fillCircle(x, y, r);
  g.fillStyle(PAL.dark, 1);
  g.fillCircle(x, y, R(r * 0.35));
}

// ---- Bookshelf --------------------------------------------------------------
export function drawBookshelf(g) {
  rr(g, 80, 120, 190, 300, 8, PAL.wood);
  rr(g, 92, 132, 166, 276, 4, PAL.woodDark);
  const bookCols = [PAL.rug, PAL.teal, PAL.brass, PAL.moon, PAL.rugLight, PAL.tealLight];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 150 + shelf * 92;
    g.fillStyle(PAL.woodLight, 1);
    g.fillRect(92, y + 58, 166, 8);
    for (let i = 0; i < 7; i++) {
      const bx = 100 + i * 22;
      const bh = 44 + ((i * 13 + shelf * 7) % 18);
      g.fillStyle(bookCols[(i + shelf * 2) % bookCols.length], 1);
      g.fillRect(bx, y + 58 - bh, 16, bh);
      g.fillStyle(PAL.paper, 0.8);
      g.fillRect(bx + 3, y + 58 - bh + 8, 10, 3);
    }
  }
  // a small brass clock sits on top of the shelf
  g.fillStyle(PAL.brass, 1);
  g.fillCircle(255, 108, 12);
  g.fillStyle(PAL.paper, 1);
  g.fillCircle(255, 108, 8);
  g.fillStyle(PAL.ink, 1);
  g.fillRect(254, 100, 2, 8);
  g.fillRect(255, 107, 6, 2);
}

// ---- Old trunk ----------------------------------------------------------------
export function drawTrunk(g, open) {
  rr(g, 980, 430, 220, 110, 10, PAL.wood);
  rr(g, 980, 430, 220, 40, 10, PAL.woodLight);
  g.fillStyle(PAL.woodDark, 1);
  g.fillRect(980, 466, 220, 6);
  // brass bands
  g.fillStyle(PAL.brass, 1);
  g.fillRect(1010, 430, 12, 110);
  g.fillRect(1158, 430, 12, 110);
  // lock plate
  rr(g, 1078, 452, 44, 34, 5, open ? PAL.teal : PAL.brassLight);
  g.fillStyle(PAL.dark, 1);
  g.fillCircle(1100, 469, 6);
  if (open) {
    // lid swung back, glow from inside
    g.fillStyle(PAL.moon, 0.9);
    g.fillTriangle(980, 430, 1200, 430, 1090, 330);
    g.fillStyle(PAL.paper, 0.9);
    g.fillEllipse(1100, 440, 90, 26);
  }
}

// ---- Clockwork owl ------------------------------------------------------------
export function drawOwl(g, awake) {
  const x = 330, y = 360;
  // perch
  g.fillStyle(PAL.woodDark, 1);
  g.fillRect(280, 392, 100, 8);
  // body
  g.fillStyle(0x8a5a33, 1);
  g.fillEllipse(x, y, 74, 92);
  // belly plate
  g.fillStyle(PAL.brass, 1);
  g.fillEllipse(x, y + 18, 44, 48);
  // wings
  g.fillStyle(0x6b4a2f, 1);
  g.fillEllipse(x - 38, y + 6, 20, 52);
  g.fillEllipse(x + 38, y + 6, 20, 52);
  // ear tufts
  g.fillTriangle(x - 30, y - 42, x - 12, y - 42, x - 22, y - 62);
  g.fillTriangle(x + 12, y - 42, x + 30, y - 42, x + 22, y - 62);
  // eyes
  const eyeCol = awake ? PAL.moon : 0x5a4a3a;
  g.fillStyle(0xfffcf0, 1);
  g.fillCircle(x - 16, y - 18, 12);
  g.fillCircle(x + 16, y - 18, 12);
  g.fillStyle(eyeCol, 1);
  g.fillCircle(x - 16, y - 18, 6);
  g.fillCircle(x + 16, y - 18, 6);
  // beak
  g.fillStyle(PAL.brassLight, 1);
  g.fillTriangle(x - 7, y - 6, x + 7, y - 6, x, y + 8);
  // heart-gear socket: brass-rimmed, so it reads as a fitting, not a mouth
  if (!awake) {
    g.fillStyle(PAL.brassLight, 1);
    g.fillCircle(x, y + 18, 15);
    g.fillStyle(PAL.dark, 1);
    g.fillCircle(x, y + 18, 9);
    g.fillStyle(0xd0a215, 1);
    g.fillCircle(x - 3, y + 15, 2);
  } else {
    drawGear(g, x, y + 18, 12, PAL.gold);
  }
  // feet
  g.fillStyle(PAL.brassLight, 1);
  g.fillRect(x - 18, y + 44, 12, 6);
  g.fillRect(x + 6, y + 44, 12, 6);
}

// ---- Mabel, the apprentice -----------------------------------------------------
// Drawn facing right; flip via scaleX for left. bob = walk bob offset (0..1).
export function drawMabel(g, bob, walking) {
  const x = 0, y = 0; // drawn around origin at feet
  const sway = walking ? Math.sin(bob * Math.PI * 2) * 3 : Math.sin(bob) * 1.5;
  const legSwing = walking ? Math.sin(bob * Math.PI * 2) * 7 : 0;
  // legs — warm brown stockings, visible below the skirt hem
  g.fillStyle(0x7a5230, 1);
  g.fillRect(R(x - 10 + legSwing), R(y - 30), 8, 30);
  g.fillRect(R(x + 2 - legSwing), R(y - 30), 8, 30);
  // shoes
  g.fillStyle(PAL.dark, 1);
  g.fillRect(R(x - 12 + legSwing), R(y - 6), 13, 6);
  g.fillRect(R(x + 1 - legSwing), R(y - 6), 13, 6);
  // skirt — flared teal, hem above the ankles so the legs read
  g.fillStyle(PAL.teal, 1);
  g.fillTriangle(x - 20, y - 58, x + 20, y - 58, x + 26, y - 18);
  g.fillTriangle(x - 20, y - 58, x + 20, y - 58, x - 26, y - 18);
  g.fillStyle(PAL.paper, 1);
  g.fillTriangle(x - 13, y - 56, x + 13, y - 56, x + 16, y - 20);
  g.fillTriangle(x - 13, y - 56, x + 13, y - 56, x - 16, y - 20);
  // bodice + apron bib
  g.fillStyle(PAL.teal, 1);
  g.fillRoundedRect(R(x - 18), R(y - 84), 36, 28, 6);
  g.fillStyle(PAL.paper, 1);
  g.fillRoundedRect(R(x - 11), R(y - 82), 22, 24, 4);
  // arms — hang from the shoulders, hands resting near the skirt
  const armSwing = walking ? Math.sin(bob * Math.PI * 2) * 5 : 0;
  g.fillStyle(0xe8b98a, 1);
  g.fillRect(R(x - 26), R(y - 80 + armSwing), 9, 34);
  g.fillRect(R(x + 17), R(y - 80 - armSwing), 9, 34);
  // sleeve cuffs
  g.fillStyle(PAL.teal, 1);
  g.fillRect(R(x - 26), R(y - 80 + armSwing), 9, 9);
  g.fillRect(R(x + 17), R(y - 80 - armSwing), 9, 9);
  // head
  g.fillStyle(0xe8b98a, 1);
  g.fillCircle(x, y - 92, 16);
  // hair bun
  g.fillStyle(0x4a2f1d, 1);
  g.fillCircle(x - 2, y - 106, 12);
  g.fillCircle(x, y - 100, 16);
  g.fillStyle(0xe8b98a, 1);
  g.fillCircle(x + 4, y - 96, 13);
  // hair ribbon
  g.fillStyle(PAL.rug, 1);
  g.fillTriangle(x - 10, y - 112, x + 2, y - 112, x - 4, y - 100);
  // eyes + smile
  g.fillStyle(PAL.ink, 1);
  g.fillCircle(x + 8, y - 94, 2);
  g.fillCircle(x + 14, y - 94, 2);
  g.lineStyle(2, PAL.ink, 1);
  g.beginPath();
  g.arc(x + 10, y - 86, 4, 0.2, Math.PI - 0.2);
  g.strokePath();
  // sway applied by caller via container position; keep bob param for API
  void sway;
}

// ---- Hanging lantern ------------------------------------------------------------
export function drawLantern(g, on) {
  const x = 940, y = 60;
  g.fillStyle(PAL.dark, 1);
  g.fillRect(x - 1, 26, 3, 34);
  g.fillStyle(PAL.brass, 1);
  g.fillRect(x - 12, y, 24, 8);
  rr(g, x - 16, y + 8, 32, 40, 8, on ? PAL.moon : 0x5a4a3a);
  g.fillStyle(PAL.ink, 0.35);
  g.fillRect(x - 16, y + 20, 32, 4);
  g.fillStyle(PAL.brass, 1);
  g.fillRect(x - 12, y + 48, 24, 6);
  if (on) {
    g.fillStyle(PAL.moon, 0.08);
    g.fillCircle(x, y + 28, 38);
  }
}
