// Made by art/hero/pack.py; do not edit. Each part of the cat: its place and size in parts.webp, then where its corner
// stands on the cat's own 1024 square, which the picture holds at half size.
export const PARTS = {
  antL: [780, 306, 78, 112, 266, 62],
  antR: [866, 306, 79, 112, 598, 62],
  earL: [761, 8, 141, 166, 126, 156],
  earR: [8, 306, 140, 166, 618, 156],
  torso: [156, 306, 324, 165, 188, 634],
  chest: [488, 306, 284, 153, 228, 656],
  armL: [334, 8, 143, 262, 44, 344],
  armR: [485, 8, 143, 262, 694, 344],
  pawL: [636, 8, 117, 176, 172, 562],
  head: [8, 8, 318, 290, 194, 226],
  eyeL: [126, 480, 93, 99, 272, 412],
  eyeR: [227, 480, 93, 99, 566, 412],
  mouth: [882, 480, 63, 45, 450, 562],
  shutL: [8, 588, 73, 24, 292, 498],
  shutR: [89, 588, 72, 24, 586, 498],
  happyL: [406, 480, 96, 56, 272, 464],
  happyR: [510, 480, 96, 56, 562, 464],
  laugh: [8, 480, 110, 100, 402, 530],
  gasp: [328, 480, 70, 88, 442, 534],
  frown: [818, 480, 56, 46, 456, 562],
  lidL: [614, 480, 94, 54, 272, 410],
  lidR: [716, 480, 94, 54, 564, 410],
} satisfies Record<string, [number, number, number, number, number, number]>;
export type PartName = keyof typeof PARTS;
