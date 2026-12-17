// ===================== MUSIC =====================
const DR8 = (p, n) => Array(n).fill(p).join(' | ');
const SONGS = {
  title: { bpm: 92, ch: [
    { type: 'square', v: 0.05, vib: 1, n: 'A4 - - - E5 - - - | D5 - C5 - B4 - C5 - | A4 - - - - - E4 - | F4 - G4 - A4 - B4 - | C5 - - - G5 - - - | F5 - E5 - D5 - E5 - | C5 - B4 - A4 - G#4 - | A4 - - - - - . .' },
    { type: 'triangle', v: 0.16, n: 'A2 - A3 - A2 - A3 - | D3 - D4 - D3 - D4 - | A2 - A3 - A2 - A3 - | F2 - F3 - G2 - G3 - | C3 - C4 - C3 - C4 - | D3 - D4 - D3 - D4 - | E2 - E3 - E2 - E3 - | A2 - A3 - A2 - . .' },
    { type: 'square', v: 0.018, gate: 0.5, n: 'A3 C4 E4 C4 A3 C4 E4 C4 | D4 F4 A4 F4 D4 F4 A4 F4 | A3 C4 E4 C4 A3 C4 E4 C4 | F3 A3 C4 A3 G3 B3 D4 B3 | C4 E4 G4 E4 C4 E4 G4 E4 | D4 F4 A4 F4 D4 F4 A4 F4 | E4 G#4 B4 G#4 E4 G#4 B4 G#4 | A3 C4 E4 C4 A3 . . .' }]},
  village: { bpm: 84, ch: [
    { type: 'square', v: 0.045, vib: 1, n: 'E5 - G5 - C6 - B5 - | A5 - G5 - E5 - - - | F5 - A5 - G5 - E5 - | D5 - - - - - . . | E5 - G5 - C6 - D6 - | E6 - D6 - C6 - A5 - | G5 - E5 - D5 - E5 - | C5 - - - - - . .' },
    { type: 'triangle', v: 0.15, n: 'C3 . G3 . C3 . G3 . | A2 . E3 . A2 . E3 . | F2 . C3 . F2 . C3 . | G2 . D3 . G2 . D3 . | C3 . G3 . C3 . G3 . | A2 . E3 . A2 . E3 . | F2 . C3 . G2 . D3 . | C3 . G3 . C3 . . .' }]},
  field: { bpm: 120, ch: [
    { type: 'square', v: 0.045, vib: 1, n: 'D5 - A4 - D5 E5 F#5 - | G5 - F#5 - E5 - D5 - | B4 - - D5 - - G5 - | F#5 - - - E5 - - - | D5 - A4 - D5 E5 F#5 - | G5 - A5 - B5 - A5 - | G5 - F#5 - E5 - C#5 - | D5 - - - - - . .' },
    { type: 'triangle', v: 0.15, n: 'D3 A3 D3 A3 D3 A3 D3 A3 | G2 D3 G2 D3 G2 D3 G2 D3 | E3 B3 E3 B3 G2 D3 G2 D3 | A2 E3 A2 E3 A2 E3 A2 E3 | D3 A3 D3 A3 D3 A3 D3 A3 | G2 D3 G2 D3 G2 D3 G2 D3 | A2 E3 A2 E3 A2 E3 A2 E3 | D3 A3 D3 A3 D3 . . .' },
    { type: 'noise', v: 0.06, n: DR8('300 . 8000 . 300 300 8000 .', 8) }]},
  forest: { bpm: 96, ch: [
    { type: 'triangle', v: 0.12, vib: 1, n: 'E5 - - B4 - - | G5 - F#5 E5 - - | D5 - - A4 - - | B4 - - - - - | E5 - - B4 - - | G5 - A5 B5 - - | A5 - G5 F#5 - D5 | E5 - - - - -' },
    { type: 'square', v: 0.03, gate: 0.6, n: 'E3 B3 E4 B3 G3 B3 | C3 G3 C4 G3 E3 G3 | D3 A3 D4 A3 F#3 A3 | B2 F#3 B3 F#3 D3 F#3 | E3 B3 E4 B3 G3 B3 | C3 G3 C4 G3 E3 G3 | D3 A3 D4 A3 B2 F#3 | E3 B3 E4 B3 E3 .' },
    { type: 'triangle', v: 0.12, n: 'E2 - - - - - | C2 - - - - - | D2 - - - - - | B1 - - - - - | E2 - - - - - | C2 - - - - - | D2 - - B1 - - | E2 - - - - -' }]},
  cave: { bpm: 70, ch: [
    { type: 'triangle', v: 0.13, vib: 1, n: 'A4 - - - C5 - - - | B4 - - - G#4 - - - | A4 - - - E4 - - - | F4 - - - E4 - - - | D5 - - - C5 - - - | B4 - - - A4 - - - | G#4 - - - B4 - - - | A4 - - - - - - -' },
    { type: 'square', v: 0.03, n: 'A2 - - - - - - - | E2 - - - - - - - | A2 - - - - - - - | D2 - - - E2 - - - | D2 - - - - - - - | F2 - - - - - - - | E2 - - - - - - - | A2 - - - - - - -' },
    { type: 'noise', v: 0.04, n: '. . . . . . . . . . . 9000 . . . . | . . . . . 7000 . . . . . . . . . .' }]},
  snow: { bpm: 76, ch: [
    { type: 'triangle', v: 0.13, vib: 1, n: 'F#5 - - - D5 - - - | E5 - F#5 - E5 - D5 - | C#5 - - - A4 - - - | B4 - - - - - - - | D5 - - - F#5 - - - | A5 - G5 - F#5 - E5 - | F#5 - - - C#5 - - - | D5 - - - - - - -' },
    { type: 'square', v: 0.022, gate: 0.5, n: 'B2 F#3 B3 F#3 B2 F#3 B3 F#3 | G2 D3 G3 D3 G2 D3 G3 D3 | A2 E3 A3 E3 A2 E3 A3 E3 | B2 F#3 B3 F#3 B2 F#3 B3 F#3 | G2 D3 G3 D3 G2 D3 G3 D3 | D3 A3 D4 A3 D3 A3 D4 A3 | A2 E3 A3 E3 A2 E3 A3 E3 | B2 F#3 B3 F#3 B2 F#3 B3 F#3' },
    { type: 'triangle', v: 0.1, n: 'B1 - - - - - - - | G1 - - - - - - - | A1 - - - - - - - | B1 - - - - - - - | G1 - - - - - - - | D2 - - - - - - - | A1 - - - - - - - | B1 - - - - - - -' }]},
  citadel: { bpm: 88, ch: [
    { type: 'square', v: 0.04, vib: 1, n: 'D5 - A4 - D5 - E5 - | F5 - E5 - D5 - C#5 - | D5 - A4 - F4 - A4 - | Bb4 - - - A4 - - - | D5 - F5 - A5 - G5 - | F5 - E5 - D5 - E5 - | F5 - G5 - E5 - C#5 - | D5 - - - - - . .' },
    { type: 'triangle', v: 0.15, n: 'D2 D3 D2 D3 D2 D3 D2 D3 | A1 A2 A1 A2 A1 A2 A1 A2 | D2 D3 D2 D3 D2 D3 D2 D3 | Bb1 Bb2 Bb1 Bb2 A1 A2 A1 A2 | D2 D3 D2 D3 D2 D3 D2 D3 | Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 | A1 A2 A1 A2 A1 A2 A1 A2 | D2 D3 D2 D3 D2 . . .' },
    { type: 'noise', v: 0.035, n: DR8('200 . . . 6000 . . .', 8) }]},
  battle: { bpm: 150, ch: [
    { type: 'square', v: 0.045, n: 'A4 A4 C5 A4 D5 A4 E5 D5 | C5 C5 E5 C5 G5 F5 E5 D5 | F5 F5 E5 D5 C5 D5 E5 C5 | B4 B4 G#4 B4 E5 D5 C5 B4 | A4 A4 C5 A4 D5 A4 E5 D5 | C5 C5 E5 C5 A5 G5 F5 E5 | D5 D5 F5 D5 E5 E5 G#5 E5 | A5 - E5 - A4 - . .' },
    { type: 'triangle', v: 0.17, n: 'A2 A3 A2 A3 A2 A3 A2 A3 | C3 C4 C3 C4 C3 C4 C3 C4 | F2 F3 F2 F3 F2 F3 F2 F3 | E2 E3 E2 E3 E2 E3 E2 E3 | A2 A3 A2 A3 A2 A3 A2 A3 | C3 C4 C3 C4 C3 C4 C3 C4 | D3 D4 D3 D4 E2 E3 E2 E3 | A2 A3 A2 A3 A2 . . .' },
    { type: 'noise', v: 0.07, n: DR8('300 . 9000 . 300 300 9000 .', 8) }]},
  boss: { bpm: 160, ch: [
    { type: 'square', v: 0.045, n: 'E5 - E5 F5 E5 - B4 - | E5 - G5 - F5 - E5 - | D5 - D5 E5 D5 - A4 - | C5 - B4 - A4 - B4 - | E5 - E5 F5 E5 - B4 - | G5 - A5 - B5 - C6 - | B5 - A5 - G5 - F5 - | E5 - - - - - . .' },
    { type: 'sawtooth', v: 0.05, n: 'E2 E3 E2 E3 F2 F3 F2 F3 | E2 E3 E2 E3 E2 E3 E2 E3 | D2 D3 D2 D3 Eb2 Eb3 Eb2 Eb3 | D2 D3 D2 D3 C2 C3 B1 B2 | E2 E3 E2 E3 F2 F3 F2 F3 | C2 C3 C2 C3 D2 D3 D2 D3 | B1 B2 B1 B2 B1 B2 B1 B2 | E2 E3 E2 E3 E2 . . .' },
    { type: 'noise', v: 0.08, n: DR8('200 9000 200 9000 200 200 9000 4000', 8) }]},
  final: { bpm: 168, ch: [
    { type: 'square', v: 0.045, vib: 1, n: 'C5 - Eb5 - G5 - C6 - | B5 - G5 - Ab5 - G5 - | F5 - Ab5 - C6 - F5 - | G5 - - - D5 - - - | Eb5 - G5 - C6 - Eb6 - | D6 - C6 - B5 - G5 - | Ab5 - G5 - F5 - Eb5 - | D5 - B4 - G4 - . .' },
    { type: 'sawtooth', v: 0.05, n: 'C2 C3 C2 C3 C2 C3 C2 C3 | G1 G2 G1 G2 G1 G2 G1 G2 | F2 F3 F2 F3 F2 F3 F2 F3 | G1 G2 G1 G2 G1 G2 G1 G2 | C2 C3 C2 C3 C2 C3 C2 C3 | G1 G2 G1 G2 G1 G2 G1 G2 | Ab1 Ab2 Ab1 Ab2 F1 F2 F1 F2 | G1 G2 G1 G2 G1 G2 B1 B2' },
    { type: 'square', v: 0.015, gate: 0.4, n: 'C4 Eb4 G4 C5 C4 Eb4 G4 C5 | B3 D4 G4 B4 B3 D4 G4 B4 | C4 F4 Ab4 C5 C4 F4 Ab4 C5 | B3 D4 G4 B4 B3 D4 G4 B4 | C4 Eb4 G4 C5 C4 Eb4 G4 C5 | B3 D4 G4 B4 B3 D4 G4 B4 | C4 Eb4 Ab4 C5 C4 F4 Ab4 C5 | B3 D4 G4 B4 B3 D4 G4 B4' },
    { type: 'noise', v: 0.08, n: DR8('200 9000 9000 9000 200 9000 200 9000', 8) }]},
  victory: { bpm: 140, once: true, ch: [
    { type: 'square', v: 0.06, n: 'C5 C5 C5 C5 - - Ab4 - Bb4 - C5 - Bb4 C5 - - - - . .' },
    { type: 'triangle', v: 0.16, n: 'C3 C3 C3 C3 - - Ab2 - Bb2 - C3 - Bb2 C3 - - - - . .' }]},
  sad: { bpm: 66, ch: [
    { type: 'triangle', v: 0.13, vib: 1, n: 'A4 - - - - - C5 - | B4 - - - A4 - - - | G4 - - - - - E4 - | A4 - - - - - - - | F4 - - - A4 - - - | G4 - - - E4 - - - | F4 - E4 - D4 - - - | E4 - - - - - - -' },
    { type: 'square', v: 0.02, gate: 0.5, n: 'A2 E3 A3 E3 A2 E3 A3 E3 | E2 B2 E3 B2 E2 B2 E3 B2 | C3 G3 C4 G3 C3 G3 C4 G3 | A2 E3 A3 E3 A2 E3 A3 E3 | F2 C3 F3 C3 F2 C3 F3 C3 | C3 G3 C4 G3 C3 G3 C4 G3 | D3 A3 D4 A3 D3 A3 D4 A3 | E2 B2 E3 B2 E2 B2 E3 B2' }]},
  ending: { bpm: 80, ch: [
    { type: 'square', v: 0.045, vib: 1, n: 'C5 - - - G4 - - - | A4 - B4 - C5 - - - | E5 - - - D5 - C5 - | D5 - - - - - - - | C5 - - - G4 - - - | A4 - B4 - C5 - E5 - | G5 - F5 - E5 - D5 - | C5 - - - - - - -' },
    { type: 'triangle', v: 0.15, n: 'C3 G3 C4 G3 C3 G3 C4 G3 | F2 C3 F3 C3 F2 C3 F3 C3 | A2 E3 A3 E3 A2 E3 A3 E3 | G2 D3 G3 D3 G2 D3 G3 D3 | C3 G3 C4 G3 C3 G3 C4 G3 | F2 C3 F3 C3 F2 C3 F3 C3 | G2 D3 G3 D3 G2 D3 G3 D3 | C3 G3 C4 G3 C3 . . .' }]},
  gameover: { bpm: 60, once: true, ch: [
    { type: 'triangle', v: 0.14, n: 'A4 - - - G4 - - - F4 - - - E4 - - - - - - - . .' },
    { type: 'triangle', v: 0.12, n: 'A2 - - - - - - - D2 - - - E2 - - - A1 - - - . .' }]},
  silence: { bpm: 60, ch: [] }
};
