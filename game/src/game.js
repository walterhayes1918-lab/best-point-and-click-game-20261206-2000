// game.js — the Phaser scene: hotspots, inventory, puzzle state machine,
// click-to-walk, particles, WebAudio chimes.
import Phaser from 'phaser';
import { PAL, drawRoom, drawWindow, drawWorkbench, drawBookshelf, drawTrunk, drawOwl, drawMabel, drawLantern, drawGear } from './art.js';
import { LINES, DialogueBox } from './dialogue.js';

const W = 1280, H = 720;
const FLOOR_Y = 640;

export class AtticScene extends Phaser.Scene {
  constructor() { super('Attic'); }

  create(data) {
    this.shot = data.shot || null;
    this.state = {
      hasKey: false, trunkOpen: false, hasGear: false,
      owlAwake: false, won: false, selected: null,
    };
    this.walkTarget = null;
    this.mabelX = 640; this.mabelFacing = 1; this.walking = false;
    this.bobPhase = 0;
    this.pendingAction = null;

    // audio (created lazily on first user gesture; silent in headless shots)
    this.audioCtx = null;

    // ---- static room art ----
    const room = this.add.graphics().setDepth(0);
    drawRoom(room);
    const winG = this.add.graphics().setDepth(1);
    drawWindow(winG, false);
    this.windowG = winG;
    const bench = this.add.graphics().setDepth(1);
    drawWorkbench(bench);
    const shelf = this.add.graphics().setDepth(1);
    drawBookshelf(shelf);
    this.trunkG = this.add.graphics().setDepth(2);
    drawTrunk(this.trunkG, false);
    this.owlG = this.add.graphics().setDepth(3);
    drawOwl(this.owlG, false);
    const lantern = this.add.graphics().setDepth(1);
    drawLantern(lantern, true);

    // ---- Mabel ----
    this.mabel = this.add.container(this.mabelX, FLOOR_Y).setDepth(10);
    this.mabelG = this.add.graphics();
    this.mabel.add(this.mabelG);
    this.redrawMabel(0);

    // ---- hotspots ----
    this.hotspots = [];
    this.addHotspot('owl', 330, 360, 110, 130, 'Clockwork Owl', () => this.onOwl());
    this.addHotspot('shelf', 175, 270, 190, 300, 'Bookshelf', () => this.onShelf());
    this.addHotspot('trunk', 1090, 485, 220, 110, 'Old Trunk', () => this.onTrunk());
    this.addHotspot('window', 640, 210, 240, 240, 'Round Window', () => this.onWindow());
    this.addHotspot('oil', 472, 410, 60, 40, 'Oil Can', () => this.onOil());

    // ---- tooltip label ----
    this.tooltip = this.add.text(0, 0, '', {
      fontFamily: 'Georgia, serif', fontSize: '17px', color: '#100f0f',
      backgroundColor: '#fffcf0', padding: { x: 10, y: 5 },
    }).setDepth(40).setVisible(false);

    // ---- inventory strip ----
    this.buildInventory();

    // ---- dialogue ----
    this.dialogue = new DialogueBox(this, () => { this.onDialogueDone(); });

    // ---- title screen ----
    this.buildTitle();

    // ---- floor click-to-walk ----
    const floor = this.add.zone(640, 640, 1280, 160).setInteractive();
    floor.on('pointerdown', (p) => {
      if (this.dialogue.isOpen() || this.titleOpen || this.state.won) return;
      this.walkTo(Math.round(p.x), null);
    });

    // ---- win overlay (hidden) ----
    this.buildWin();

    // ---- keyboard restart ----
    this.input.keyboard.on('keydown-R', () => { if (this.state.won) this.scene.restart({ shot: this.shot }); });

    // ---- autopilot for ?shot= states ----
    if (this.shot) this.runShot(this.shot);

    // intro dialogue on plain load (not in shot mode)
    if (!this.shot) {
      this.time.delayedCall(600, () => {
        if (!this.titleOpen) this.dialogue.play(LINES.intro);
      });
    }
  }

  // ---------- helpers ----------
  redrawMabel(bob) {
    this.mabelG.clear();
    drawMabel(this.mabelG, bob, this.walking);
    this.mabel.setScale(this.mabelFacing * 1.2, 1.2);
  }

  chime(freqs) {
    try {
      if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = this.audioCtx;
      freqs.forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.12);
        g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + i * 0.12 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.12 + 0.5);
        o.connect(g).connect(ctx.destination);
        o.start(ctx.currentTime + i * 0.12);
        o.stop(ctx.currentTime + i * 0.12 + 0.55);
      });
    } catch (e) { /* audio unavailable (headless) — ignore */ }
  }

  sparkle(x, y) {
    const p = this.add.particles(x, y, null, {
      speed: { min: 20, max: 90 }, angle: { min: 0, max: 360 },
      scale: { start: 1.6, end: 0 }, lifespan: 700, quantity: 2,
      frequency: 40, tint: [0xd0a215, 0xfffcf0, 0x3aa99f], blendMode: 'ADD',
    });
    p.setDepth(30);
    this.time.delayedCall(900, () => p.destroy());
  }

  addHotspot(id, x, y, w, h, label, action) {
    const zone = this.add.zone(x, y, w, h).setInteractive({ useHandCursor: true }).setDepth(5);
    const glow = this.add.graphics().setDepth(4).setVisible(false);
    glow.fillStyle(0xd0a215, 0.25);
    glow.fillRoundedRect(Math.round(x - w / 2), Math.round(y - h / 2), Math.round(w), Math.round(h), 14);
    glow.lineStyle(2, 0xd0a215, 0.8);
    glow.strokeRoundedRect(Math.round(x - w / 2), Math.round(y - h / 2), Math.round(w), Math.round(h), 14);
    zone.on('pointerover', () => {
      if (this.dialogue.isOpen() || this.titleOpen || this.state.won) return;
      glow.setVisible(true);
      this.tooltip.setText(label).setPosition(Math.round(x - 40), Math.round(y - h / 2 - 34)).setVisible(true);
    });
    zone.on('pointerout', () => { glow.setVisible(false); this.tooltip.setVisible(false); });
    zone.on('pointerdown', () => {
      if (this.dialogue.isOpen() || this.titleOpen || this.state.won) return;
      this.tooltip.setVisible(false);
      this.walkTo(Math.round(x), action);
    });
    this.hotspots.push({ id, zone, glow });
  }

  walkTo(x, action) {
    const tx = Math.max(80, Math.min(1200, x));
    this.walkTarget = tx;
    this.mabelFacing = tx >= this.mabelX ? 1 : -1;
    this.walking = true;
    this.pendingAction = action;
  }

  update(time, delta) {
    if (this.walking && this.walkTarget !== null) {
      const dx = this.walkTarget - this.mabelX;
      const step = 220 * (delta / 1000);
      if (Math.abs(dx) <= step) {
        this.mabelX = this.walkTarget;
        this.walking = false;
        this.walkTarget = null;
        this.redrawMabel(0);
        if (this.pendingAction) { const a = this.pendingAction; this.pendingAction = null; a(); }
      } else {
        this.mabelX += Math.sign(dx) * step;
        this.bobPhase += delta / 90;
        this.redrawMabel(this.bobPhase);
      }
      this.mabel.setPosition(Math.round(this.mabelX), FLOOR_Y);
    } else if (!this.dialogue.isOpen()) {
      // idle sway
      this.bobPhase += delta / 1200;
      this.redrawMabel(this.bobPhase);
    }
  }

  // ---------- inventory ----------
  buildInventory() {
    this.invBg = this.add.graphics().setDepth(20);
    this.invBg.fillStyle(0x100f0f, 0.85);
    this.invBg.fillRoundedRect(1010, 14, 254, 104, 10);
    this.invBg.lineStyle(2, 0xbc5215, 1);
    this.invBg.strokeRoundedRect(1010, 14, 254, 104, 10);
    this.invLabel = this.add.text(1026, 22, 'POCKET', {
      fontFamily: 'Georgia, serif', fontSize: '13px', color: '#b39b7d',
    }).setDepth(21);
    this.invSlots = [];
    const defs = [
      { id: 'key', label: 'Brass Key', draw: (g, x, y) => this.drawKeyIcon(g, x, y) },
      { id: 'gear', label: 'Heart Gear', draw: (g, x, y) => drawGear(g, x, y, 16, 0xd0a215) },
    ];
    defs.forEach((d, i) => {
      const cx = 1064 + i * 96, cy = 62;
      const g = this.add.graphics().setDepth(21).setVisible(false);
      d.draw(g, cx, cy);
      const ring = this.add.graphics().setDepth(22).setVisible(false);
      ring.lineStyle(3, 0xda702c, 1);
      ring.strokeCircle(cx, cy, 26);
      const zone = this.add.zone(cx, cy, 64, 64).setInteractive({ useHandCursor: true }).setDepth(23);
      zone.on('pointerdown', () => this.selectItem(d.id));
      const lbl = this.add.text(cx, 92, '', {
        fontFamily: 'Georgia, serif', fontSize: '12px', color: '#fffcf0',
      }).setOrigin(0.5, 0).setDepth(21).setVisible(false);
      this.invSlots.push({ ...d, g, ring, lbl, visible: false });
    });
    // hidden behind the title screen until play begins
    this.invBg.setVisible(false);
    this.invLabel.setVisible(false);
    this.mabel.setVisible(false);
  }

  showHUD() {
    this.invBg.setVisible(true);
    this.invLabel.setVisible(true);
    this.mabel.setVisible(true);
  }

  drawKeyIcon(g, x, y) {
    g.fillStyle(0xd0a215, 1);
    g.fillCircle(x - 8, y, 10);
    g.fillStyle(0x100f0f, 1);
    g.fillCircle(x - 8, y, 4);
    g.fillStyle(0xd0a215, 1);
    g.fillRect(x, y - 3, 22, 6);
    g.fillRect(x + 14, y - 3, 5, 12);
    g.fillRect(x + 20, y - 3, 5, 9);
  }

  showItem(id) {
    const slot = this.invSlots.find((s) => s.id === id);
    if (!slot || slot.visible) return;
    slot.visible = true;
    slot.g.setVisible(true);
    slot.lbl.setText(slot.label).setVisible(true);
  }

  selectItem(id) {
    if (this.dialogue.isOpen() || this.titleOpen || this.state.won) return;
    const slot = this.invSlots.find((s) => s.id === id);
    if (!slot || !slot.visible) return;
    this.state.selected = this.state.selected === id ? null : id;
    this.invSlots.forEach((s) => s.ring.setVisible(s.id === this.state.selected));
    this.chime([660]);
  }

  // ---------- hotspot actions ----------
  onOwl() {
    this.sparkle(330, 360);
    if (this.state.owlAwake) { this.dialogue.play(LINES.win.slice(0, 1)); return; }
    if (this.state.selected === 'gear') {
      this.state.selected = null;
      this.invSlots.forEach((s) => s.ring.setVisible(false));
      this.wakeOwl();
      return;
    }
    if (this.state.selected) { this.dialogue.play(LINES.owlWrongItem); return; }
    this.dialogue.play(this.state.hasGear ? LINES.owlNoGear : LINES.owlMissing);
  }

  onShelf() {
    this.sparkle(175, 270);
    if (!this.state.hasKey) {
      this.state.hasKey = true;
      this.dialogue.play(LINES.shelfHint);
      this.showItem('key');
      this.chime([523, 659, 784]);
    } else {
      this.dialogue.play(LINES.shelfAgain);
    }
  }

  onTrunk() {
    this.sparkle(1090, 485);
    if (this.state.trunkOpen) { this.dialogue.play(LINES.trunkOpen); return; }
    if (this.state.selected === 'key') {
      this.state.selected = null;
      this.invSlots.forEach((s) => s.ring.setVisible(false));
      this.state.trunkOpen = true;
      this.state.hasGear = true;
      this.trunkG.clear();
      drawTrunk(this.trunkG, true);
      this.showItem('gear');
      this.chime([392, 523, 659, 784]);
      this.dialogue.play(LINES.trunkUnlock);
      return;
    }
    if (this.state.selected) { this.dialogue.play(LINES.trunkWrongItem); return; }
    this.dialogue.play(LINES.trunkLocked);
  }

  onWindow() {
    this.sparkle(640, 210);
    this.dialogue.play(LINES.windowLook);
  }

  onOil() {
    this.sparkle(472, 410);
    this.dialogue.play(LINES.oilCan);
  }

  onDialogueDone() { /* nothing pending */ }

  wakeOwl() {
    this.state.owlAwake = true;
    this.owlG.clear();
    drawOwl(this.owlG, true);
    this.sparkle(330, 360);
    this.chime([523, 659, 784, 1047]);
    // floating music notes
    for (let i = 0; i < 6; i++) {
      const n = this.add.text(300 + i * 22, 300 - i * 8, '♪', {
        fontFamily: 'Georgia, serif', fontSize: '26px', color: '#d0a215',
      }).setDepth(30);
      this.tweens.add({ targets: n, y: n.y - 90, alpha: 0, duration: 1600, delay: i * 180, onComplete: () => n.destroy() });
    }
    this.windowG.clear();
    drawWindow(this.windowG, true);
    this.dialogue.play(LINES.win);
    this.time.delayedCall(2600, () => { if (!this.dialogue.isOpen()) this.showWin(); });
    // if dialogue still open, show win when it closes
    this.winPending = true;
  }

  // ---------- title / win overlays ----------
  buildTitle() {
    this.titleOpen = true;
    const c = this.add.container(0, 0).setDepth(60);
    const bg = this.add.graphics();
    bg.fillStyle(0x100f0f, 0.82);
    bg.fillRect(0, 0, W, H);
    c.add(bg);
    const title = this.add.text(640, 240, 'THE CLOCKMAKER\'S\nATTIC', {
      fontFamily: 'Georgia, serif', fontSize: '72px', color: '#fffcf0',
      fontStyle: 'bold', align: 'center', lineSpacing: 8,
    }).setOrigin(0.5);
    const sub = this.add.text(640, 380, 'A point-and-click adventure in one small attic, at dusk.', {
      fontFamily: 'Georgia, serif', fontSize: '24px', color: '#da702c', align: 'center',
    }).setOrigin(0.5);
    const hint = this.add.text(640, 460, 'Click anywhere to walk. Click glowing things to poke them.\nFind the owl\'s missing heart before the festival begins.', {
      fontFamily: 'Georgia, serif', fontSize: '20px', color: '#cbb59a', align: 'center', lineSpacing: 10,
    }).setOrigin(0.5);
    const btn = this.add.graphics();
    btn.fillStyle(0xbc5215, 1);
    btn.fillRoundedRect(540, 560, 200, 56, 10);
    const btnText = this.add.text(640, 588, 'BEGIN', {
      fontFamily: 'Georgia, serif', fontSize: '26px', color: '#fffcf0', fontStyle: 'bold',
    }).setOrigin(0.5);
    const zone = this.add.zone(640, 588, 200, 56).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => {
      this.titleOpen = false;
      c.destroy();
      this.showHUD();
      this.chime([523, 784]);
    });
    c.add([title, sub, hint, btn, btnText, zone]);
    this.titleContainer = c;
  }

  buildWin() {
    const c = this.add.container(0, 0).setDepth(70).setVisible(false);
    const bg = this.add.graphics();
    bg.fillStyle(0x100f0f, 0.78);
    bg.fillRect(0, 0, W, H);
    const card = this.add.graphics();
    card.fillStyle(0xfffcf0, 1);
    card.fillRoundedRect(340, 200, 600, 300, 14);
    card.lineStyle(3, 0xbc5215, 1);
    card.strokeRoundedRect(340, 200, 600, 300, 14);
    const t1 = this.add.text(640, 270, 'The attic hums again', {
      fontFamily: 'Georgia, serif', fontSize: '40px', color: '#100f0f', fontStyle: 'bold',
    }).setOrigin(0.5);
    const t2 = this.add.text(640, 340, 'The owl sings, the gears turn, and the town below\nlights its lanterns for the festival. Mabel did it —\nwith a key, a gear, and a little stubbornness.', {
      fontFamily: 'Georgia, serif', fontSize: '21px', color: '#6b4a2f', align: 'center', lineSpacing: 8,
    }).setOrigin(0.5);
    const btn = this.add.graphics();
    btn.fillStyle(0x24837b, 1);
    btn.fillRoundedRect(540, 430, 200, 52, 10);
    const bt = this.add.text(640, 456, 'PLAY AGAIN  (R)', {
      fontFamily: 'Georgia, serif', fontSize: '20px', color: '#fffcf0', fontStyle: 'bold',
    }).setOrigin(0.5);
    const zone = this.add.zone(640, 456, 200, 52).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => this.scene.restart({ shot: this.shot }));
    c.add([bg, card, t1, t2, btn, bt, zone]);
    this.winContainer = c;
  }

  showWin() {
    this.state.won = true;
    this.winContainer.setVisible(true);
    this.chime([523, 659, 784, 1047, 1319]);
  }

  // ---------- ?shot= autopilot: play real logic forward, then freeze ----------
  runShot(shot) {
    this.titleOpen = false;
    if (this.titleContainer) this.titleContainer.destroy();
    if (shot !== 'title') this.showHUD();
    const finish = () => { /* frame freezes naturally; no timers keep changing it */ };
    if (shot === 'title') {
      this.buildTitle();
      return;
    }
    if (shot === 'explore') {
      // Mabel mid-room, key collected
      this.mabelX = 700; this.mabel.setPosition(700, FLOOR_Y);
      this.state.hasKey = true;
      this.showItem('key');
      this.state.selected = 'key';
      this.invSlots.forEach((s) => s.ring.setVisible(s.id === 'key'));
      return;
    }
    if (shot === 'dialogue') {
      this.mabelX = 420; this.mabel.setPosition(420, FLOOR_Y);
      this.dialogue.play(LINES.owlMissing);
      // finish typewriter instantly for a stable frame
      this.dialogue.advance();
      return;
    }
    if (shot === 'win') {
      this.state.hasKey = true; this.state.trunkOpen = true; this.state.hasGear = true;
      this.showItem('key'); this.showItem('gear');
      this.trunkG.clear(); drawTrunk(this.trunkG, true);
      this.owlG.clear(); drawOwl(this.owlG, true);
      this.windowG.clear(); drawWindow(this.windowG, true);
      this.state.owlAwake = true;
      this.mabelX = 560; this.mabel.setPosition(560, FLOOR_Y);
      this.showWin();
      return;
    }
    finish();
  }
}
