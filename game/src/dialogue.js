// dialogue.js — bottom dialogue box with speaker name + typewriter effect,
// plus the original dialogue script for "The Clockmaker's Attic".

export const LINES = {
  intro: [
    { who: 'NARRATION', text: 'Dusk settles over the attic. Somewhere above the rooftops, the town clock has gone quiet — and Grandfather\'s workshop has gone quieter still.' },
    { who: 'MABEL', text: 'Right. One attic, one silent clockwork owl, and a festival that starts at sundown. No pressure at all.' },
  ],
  owlMissing: [
    { who: 'MABEL', text: 'Oh, you poor thing. Your chest is open and your heart-gear is just... gone.' },
    { who: 'OWL', text: '...tick... ...tock... ...tick...' },
    { who: 'MABEL', text: 'Don\'t worry. Grandfather taught me: every clock has a heart, and every heart can be found. Probably in this very attic.' },
  ],
  owlNoGear: [
    { who: 'MABEL', text: 'The owl needs its heart-gear before it can sing again. I\'d better keep looking.' },
  ],
  owlWrongItem: [
    { who: 'MABEL', text: 'That doesn\'t fit anywhere on the owl. Unless... no. Definitely not.' },
  ],
  shelfHint: [
    { who: 'MABEL', text: 'Grandfather\'s repair manuals, a jar of spare hands, and — ah-ha! Something brass, tucked behind "A History of Small Gears".' },
    { who: 'NARRATION', text: 'Mabel found the Brass Key!' },
  ],
  shelfAgain: [
    { who: 'MABEL', text: 'Nothing left here but dust and good advice. "Oil twice, force never." Thanks, Grandfather.' },
  ],
  trunkLocked: [
    { who: 'MABEL', text: 'Locked tight. The old trunk keeps its secrets — and, I suspect, something shiny.' },
  ],
  trunkUnlock: [
    { who: 'NARRATION', text: 'The Brass Key turns with a satisfying click. Inside, wrapped in velvet: the Heart Gear, still warm from the last time it sang.' },
    { who: 'MABEL', text: 'There you are, you beautiful little cog. Let\'s wake an owl.' },
  ],
  trunkOpen: [
    { who: 'MABEL', text: 'Empty now, except for the smell of cedar and old summers.' },
  ],
  trunkWrongItem: [
    { who: 'MABEL', text: 'That won\'t open the trunk. The lock wants a key, not a... whatever this is.' },
  ],
  windowLook: [
    { who: 'MABEL', text: 'The whole town is stringing up lanterns for the festival. If the owl doesn\'t sing by sundown, the square will stay silent.' },
    { who: 'NARRATION', text: 'The moon is already up. Time is ticking — or, well, it would be, if the clocks worked.' },
  ],
  oilCan: [
    { who: 'MABEL', text: 'Grandfather\'s oil can. One drop fixes a squeak; two drops fix a grudge. The owl needs more than oil, though — it needs its heart.' },
  ],
  win: [
    { who: 'OWL', text: 'Tick... tock... TICK-TOCK! Oh — oh, the gears! The beautiful, beautiful gears!' },
    { who: 'MABEL', text: 'Welcome back, old friend. Now — let\'s give the town its song.' },
  ],
};

// DialogueBox: a Phaser container with name plate, text, and typewriter.
// onDone callback fires when the queue is exhausted.
export class DialogueBox {
  constructor(scene, onDone) {
    this.scene = scene;
    this.onDone = onDone;
    this.queue = [];
    this.timer = null;
    this.fullText = '';
    this.charIdx = 0;

    const y = 592;
    this.box = scene.add.container(0, 0).setDepth(50).setVisible(false);
    const bg = scene.add.graphics();
    bg.fillStyle(0x100f0f, 0.88);
    bg.fillRoundedRect(40, y, 1200, 108, 12);
    bg.lineStyle(3, 0xbc5215, 1);
    bg.strokeRoundedRect(40, y, 1200, 108, 12);
    this.box.add(bg);

    this.nameText = scene.add.text(64, y + 10, '', {
      fontFamily: 'Georgia, serif', fontSize: '20px', color: '#da702c', fontStyle: 'bold',
    });
    this.bodyText = scene.add.text(64, y + 40, '', {
      fontFamily: 'Georgia, serif', fontSize: '22px', color: '#fffcf0',
      wordWrap: { width: 1150 },
    });
    this.hintText = scene.add.text(1176, y + 82, 'click ▸', {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: '#b39b7d',
    });
    this.box.add([this.nameText, this.bodyText, this.hintText]);

    const zone = scene.add.zone(640, y + 54, 1200, 108).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => this.advance());
    this.box.add(zone);
  }

  play(lines) {
    this.queue = lines.slice();
    this.box.setVisible(true);
    this.nextLine();
  }

  nextLine() {
    if (this.timer) { this.timer.remove(); this.timer = null; }
    const line = this.queue.shift();
    if (!line) {
      this.box.setVisible(false);
      if (this.onDone) this.onDone();
      return;
    }
    this.nameText.setText(line.who);
    this.fullText = line.text;
    this.charIdx = 0;
    this.bodyText.setText('');
    this.timer = this.scene.time.addEvent({
      delay: 18, repeat: this.fullText.length - 1,
      callback: () => {
        this.charIdx += 1;
        this.bodyText.setText(this.fullText.slice(0, this.charIdx));
      },
    });
  }

  advance() {
    if (!this.box.visible) return;
    if (this.charIdx < this.fullText.length) {
      if (this.timer) { this.timer.remove(); this.timer = null; }
      this.charIdx = this.fullText.length;
      this.bodyText.setText(this.fullText);
    } else {
      this.nextLine();
    }
  }

  isOpen() { return this.box.visible; }
}
