// Tile Reveal settings. The names follow the reference panel (gap, grid width, zoom, scroll length, scrub).
// Columns are fixed at 3 (L = left, C = centre, R = right) and the direction alternates: the sides move down, the centre moves up.
export default {
  gap: 28,              // px between tiles, sideways
  gridWidth: 720,       // widest the three columns get at the start, in px. Tile size = (gridWidth - 2 * gap) / 3
  gridFraction: 0.825,  // on narrow screens the grid is this share of the frame width instead
  zoom: 2.05,           // how much the tiles grow while they clear the headline
  scrollLength: 3,      // how far you scroll, in screens. The section is (1 + scrollLength) screens tall
  scrub: 0.08,          // seconds of smoothing between scrolling and the animation
  travel: 1.21,         // how far the columns slide, in frame heights
  rowPitch: { phone: 1.85, desktop: 1.35 },   // distance between rows, as a multiple of the tile size

  // When things happen, as a share of the scroll (0 = top of the section, 1 = end).
  phases: {
    zoom: [0.5, 0.95],     // tiles grow
    spread: 0.58,          // the side columns start drifting outward
    exit: [0.62, 0.88],    // the side columns leave the frame
    split: [0.6, 0.8],     // the centre column splits around the headline
    text: [0.84, 0.98],    // sentence and button appear
    hint: [0, 0.03],       // the Scroll hint fades out
  },
  spreadRate: 1.8,         // how fast the side columns drift
  clear: { from: 0.7, base: 0.69, grow: 2.08 },   // how far the centre tiles move away from the headline

  // The twelve tiles. col = column, row = position in that column (0 enters first, other numbers follow behind it).
  // Swap src to use other images. Two images repeat on purpose in places you barely see.
  tiles: [
    { col: 'L', row: -3, src: 'assets/tile-09.webp' },
    { col: 'L', row: -2, src: 'assets/tile-06.webp' },
    { col: 'L', row: -1, src: 'assets/tile-03.webp' },
    { col: 'L', row: 0, src: 'assets/tile-01.webp' },
    { col: 'R', row: -3, src: 'assets/tile-02.webp' },
    { col: 'R', row: -2, src: 'assets/tile-07.webp' },
    { col: 'R', row: -1, src: 'assets/tile-05.webp' },
    { col: 'R', row: 0, src: 'assets/tile-04.webp' },
    { col: 'C', row: 0, src: 'assets/tile-10.webp' },
    { col: 'C', row: 1, src: 'assets/tile-02.webp' },
    { col: 'C', row: 2, src: 'assets/tile-09.webp' },
    { col: 'C', row: 3, src: 'assets/tile-08.webp' },
  ],
};
