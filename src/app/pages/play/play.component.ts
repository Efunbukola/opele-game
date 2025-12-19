import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

/**
 * 1 = UP, 2 = DOWN
 */
export enum SeedFace {
  UP = 1,
  DOWN = 2,
}

interface BaseSign {
  name: string;
  key: string;
  sign4: SeedFace[];
}

interface Round {
  left: BaseSign;
  right: BaseSign;
  key: string;
  displayName: string;
}

export enum DisplayMode {
  OPELE = 'opele',
  OPON = 'opon',
}

@Component({
  selector: 'app-play',
  templateUrl: './play.component.html',
})
export class PlayComponent implements OnInit {
  readonly SeedFace = SeedFace;

  testAll256 = false;

  

  baseSigns: BaseSign[] = [
    { name: 'Ogbè', key: 'ogbe', sign4: [1, 1, 1, 1] },
    { name: 'Ọ̀yẹ̀kú', key: 'oyeku', sign4: [2, 2, 2, 2] },
    { name: 'Ìwòrì', key: 'iwori', sign4: [2, 1, 1, 2] },
    { name: 'Òdí', key: 'odi', sign4: [1, 2, 2, 1] },
    { name: 'Ìrosùn', key: 'irosun', sign4: [1, 1, 2, 2] },
    { name: 'Ọ̀wọ́nrín', key: 'owonrin', sign4: [2, 2, 1, 1] },
    { name: 'Ọ̀bàrà', key: 'obara', sign4: [1, 2, 2, 2] },
    { name: 'Ọ̀kànràn', key: 'okanran', sign4: [2, 2, 2, 1] },
    { name: 'Ògúndá', key: 'ogunda', sign4: [1, 1, 1, 2] },
    { name: 'Ọ̀sá', key: 'osa', sign4: [2, 1, 1, 1] },
    { name: 'Ìká', key: 'ika', sign4: [2, 1, 2, 2] },
    { name: 'Òtúúrúpọ̀n', key: 'otuurupon', sign4: [2, 2, 1, 2] },
    { name: 'Òtúrá', key: 'otura', sign4: [1, 2, 1, 1] },
    { name: 'Ìrẹtẹ̀', key: 'irete', sign4: [1, 1, 2, 1] },
    { name: 'Ọ̀sẹ́', key: 'ose', sign4: [1, 2, 1, 2] },
    { name: 'Òfún', key: 'ofun', sign4: [2, 1, 2, 1] },
  ];

  current!: Round;
  player8: SeedFace[] = Array(8).fill(SeedFace.DOWN);

  score = 0;
  total = 0;
  streak = 0;

  feedback: { type: 'idle' | 'correct' | 'wrong'; message: string } = {
    type: 'idle',
    message: '',
  };

  private lastRoundKey: string | null = null;

  // ✅ Sound effects
  private correctSfx = new Audio('assets/sounds/correct.mp3');
  private errorSfx = new Audio('assets/sounds/error.mp3');
  private switchSfx = new Audio('assets/sounds/switch.mp3'); // 👈 NEW


  readonly DisplayMode = DisplayMode;

  // default to circles
  displayMode: DisplayMode = DisplayMode.OPELE;

  onDisplayModeChanged(): void {
    // no reset required; it’s just a view switch
    // but you can clear feedback if you want:
    if (this.feedback.type !== 'idle') {
      this.feedback = { type: 'idle', message: '' };
    }
  }

  ngOnInit(): void {
  this.correctSfx.volume = 1.0;
  this.errorSfx.volume = 1.0;
  this.switchSfx.volume = 0.6; // slightly softer feels nice

  this.correctSfx.preload = 'auto';
  this.errorSfx.preload = 'auto';
  this.switchSfx.preload = 'auto';

  this.newRound();
}

  get target8(): SeedFace[] {
    return [...this.current.left.sign4, ...this.current.right.sign4];
  }

  seedSide(i: number): 'Left' | 'Right' {
    return i < 4 ? 'Left' : 'Right';
  }

  seedPos(i: number): number {
    return (i % 4) + 1;
  }

toggle(index8: number): void {
  // flip value
  this.player8[index8] =
    this.player8[index8] === SeedFace.UP ? SeedFace.DOWN : SeedFace.UP;

  // 🔊 play switch sound
  this.playSfx(this.switchSfx);

  if (this.feedback.type !== 'idle') {
    this.feedback = { type: 'idle', message: '' };
  }
}

  // ✅ safe helper to replay sounds instantly
  private playSfx(a: HTMLAudioElement): void {
    try {
      a.currentTime = 0;
      void a.play();
    } catch {
      // If autoplay is blocked, it will still usually work after the user has clicked once.
    }
  }

  submit(): void {
    const ok = this.isMatch(this.player8, this.target8);
    this.total++;

    if (ok) {
      this.playSfx(this.correctSfx); // ✅ correct sound
      this.score++;
      this.streak++;
      this.feedback = { type: 'correct', message: `✅ Correct! That’s ${this.current.displayName}.` };
      setTimeout(() => this.newRound(), 700);
    } else {
      this.playSfx(this.errorSfx); // ✅ error sound
      this.streak = 0;
      this.feedback = { type: 'wrong', message: `❌ Not quite. Try again or Reveal.` };
    }
  }

  reveal(): void {
    this.player8 = [...this.target8];
    this.feedback = { type: 'idle', message: '' };
  }

  resetScore(): void {
    this.score = 0;
    this.total = 0;
    this.streak = 0;
    this.feedback = { type: 'idle', message: '' };
    this.newRound();
  }

  onModeChanged(): void {
    this.feedback = { type: 'idle', message: '' };
    this.streak = 0;
    this.newRound();
  }

  newRound(): void {
    this.current = this.pickRandomRoundNoImmediateRepeat();
    this.player8 = Array(8).fill(SeedFace.DOWN);
    this.feedback = { type: 'idle', message: '' };
  }

  private isMatch(a: SeedFace[], b: SeedFace[]): boolean {
    return a.length === b.length && a.every((v, i) => v === b[i]);
  }

  private pickRandomRoundNoImmediateRepeat(): Round {
    let round: Round;

    do {
      const left = this.pickRandomSign();
      const right = this.testAll256 ? this.pickRandomSign() : left;

      const key = `${left.key}__${right.key}__${this.testAll256 ? '256' : '16'}`;
      
      const isMejiPair = left.key === right.key;

      const displayName = this.testAll256
        ? (isMejiPair
            ? `${left.name} Méjì`
            : `${right.name} ${left.name}`) // right → left reading
        : `${left.name} Méjì`;

      round = { left, right, key, displayName };
    } while (round.key === this.lastRoundKey);

    this.lastRoundKey = round.key;
    return round;
  }

  private pickRandomSign(): BaseSign {
    return this.baseSigns[Math.floor(Math.random() * this.baseSigns.length)];
  }
}
