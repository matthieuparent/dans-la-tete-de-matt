/**
 * Formes d'article : deux consoles en points (PS5 debout, Switch 2 de face).
 * Même repère et même constructeur que les formes de la page d'accueil (scène 720 × 708).
 */
import { rng, ShapeBuilder, type RawShape } from './shapes';

export type ConsoleId = 'ps5' | 'switch2';

/** PS5 debout : deux coques blanches qui s'évasent en ailes vers le haut, noyau noir en retrait, bandes lumineuses. */
function ps5(d: number): RawShape {
  const b = new ShapeBuilder(d, 21);
  const R = rng(21);
  const cx = 360;
  const y0 = 70;
  const y1 = 640;
  const core = 18;
  /** Demi-largeur extérieure des coques : fine en bas, s'évase en aile vers le haut. */
  const half = (y: number): number => {
    const t = (y - y0) / (y1 - y0); // 0 en haut, 1 en bas
    return 58 + 30 * (1 - t) ** 2.6;
  };
  /** Le haut des coques plonge vers l'extérieur (pointe des ailes) ; le bas est presque plat. */
  const top = (ax: number): number => y0 + 34 * Math.max(0, (ax - core) / (half(y0) - core)) ** 1.6;
  const bottom = (ax: number): number => y1 - 6 * Math.max(0, (ax - core) / (half(y1) - core)) ** 2;
  const inShell = (x: number, y: number): boolean => {
    const ax = Math.abs(x - cx);
    return ax > core + 4 && ax <= half(y) && y >= top(ax) && y <= bottom(ax);
  };

  // Coques blanches : remplissage dense et clair.
  const target = b.n(1300);
  let placed = 0;
  let tries = 0;
  while (placed < target && tries < target * 20) {
    tries++;
    const x = cx - 92 + R() * 184;
    const y = y0 + R() * (y1 - y0);
    if (!inShell(x, y)) continue;
    placed++;
    b.dot(x, y, 0.8 + R() * 0.6, 0.45 + R() * 0.45);
  }
  // Noyau noir, en retrait : quelques points pâles seulement.
  const coreN = b.n(90);
  for (let i = 0; i < coreN; i++) b.dot(cx - core + R() * core * 2, 104 + R() * 500, 0.7, 0.18);
  // Contours des coques.
  const st = b.step(5);
  for (const s of [-1, 1]) {
    for (let y = top(half(y0)); y <= y1 - 6; y += st) b.dot(cx + s * half(y), y, 1.1, 0.95, { key: true });
    for (let ax = core + 4; ax <= half(y0); ax += st) b.dot(cx + s * ax, top(ax), 1.1, 0.95, { key: true });
    for (let ax = core + 4; ax <= half(y1); ax += st) b.dot(cx + s * ax, bottom(ax), 1.1, 0.95, { key: true });
    b.line(cx + s * (core + 4), y0, cx + s * (core + 4), y1, st, 1, 0.8, { key: true });
    // Bandes lumineuses (surligneur) le long du noyau.
    b.line(cx + s * (core - 3), 112, cx + s * (core - 3), 596, b.step(6), 1.3, 1, { acc: true, key: true });
  }
  return b.build('ps5');
}

/** Switch 2 de face : tablette, écran presque vide, deux Joy-Con avec leurs rails de couleur. */
function switch2(d: number): RawShape {
  const b = new ShapeBuilder(d, 23);
  const R = rng(23);
  const x0 = 46;
  const x1 = 674;
  const y0 = 222;
  const y1 = 486;
  const jw = 86; // largeur d'un Joy-Con
  const rad = 64;
  const inJoy = (x: number, y: number): boolean => {
    if (y < y0 || y > y1) return false;
    const left = x < 360;
    const outer = left ? x0 : x1;
    const inner = left ? x0 + jw : x1 - jw;
    if (left ? x < outer || x > inner - 3 : x > outer || x < inner + 3) return false;
    const ccx = left ? x0 + rad : x1 - rad;
    if (left ? x >= ccx : x <= ccx) return true;
    const ccy = y < y0 + rad ? y0 + rad : y > y1 - rad ? y1 - rad : y;
    return Math.hypot(x - ccx, y - ccy) <= rad;
  };
  const inTablet = (x: number, y: number): boolean => x > x0 + jw + 3 && x < x1 - jw - 3 && y >= y0 + 4 && y <= y1 - 4;
  const inScreen = (x: number, y: number): boolean => x > 156 && x < 564 && y > 244 && y < 464;

  b.halo(628, 300, 26);

  const target = b.n(1350);
  let placed = 0;
  let tries = 0;
  while (placed < target && tries < target * 20) {
    tries++;
    const x = x0 + R() * (x1 - x0);
    const y = y0 + R() * (y1 - y0);
    if (inScreen(x, y)) {
      if (R() < 0.85) continue; // écran presque vide
      placed++;
      b.dot(x, y, 0.8, 0.22);
    } else if (inJoy(x, y) || inTablet(x, y)) {
      placed++;
      b.dot(x, y, 0.8 + R() * 0.6, 0.4 + R() * 0.45);
    }
  }
  // Contour de l'écran.
  const st = b.step(6);
  b.line(156, 244, 564, 244, st, 1, 0.8, { key: true });
  b.line(156, 464, 564, 464, st, 1, 0.8, { key: true });
  b.line(156, 244, 156, 464, st, 1, 0.8, { key: true });
  b.line(564, 244, 564, 464, st, 1, 0.8, { key: true });
  // Rails de couleur à l'intérieur des Joy-Con (signature de la Switch 2).
  b.line(x0 + jw - 6, y0 + 26, x0 + jw - 6, y1 - 26, b.step(7), 1.3, 1, { acc: true, key: true });
  b.line(x1 - jw + 6, y0 + 26, x1 - jw + 6, y1 - 26, b.step(7), 1.3, 1, { acc: true, key: true });
  // Joy-Con gauche : bâton en haut, croix directionnelle en dessous, bouton moins.
  b.ring(88, 300, 20, b.step(4), 1.2, 1);
  for (const [x, y] of [[88, 384], [88, 416], [72, 400], [104, 400]] as const) b.dot(x, y, 4, 1, { key: true });
  b.line(104, 246, 116, 246, 4, 1.2, 1, { key: true });
  // Joy-Con droit : boutons en losange (sous le halo), bâton en dessous, plus, maison et C.
  for (const [x, y] of [[628, 284], [628, 316], [612, 300], [644, 300]] as const) b.dot(x, y, 4, 1, { key: true });
  b.ring(632, 384, 20, b.step(4), 1.2, 1);
  b.line(604, 246, 616, 246, 4, 1.2, 1, { key: true });
  b.line(610, 240, 610, 252, 4, 1.2, 1, { key: true });
  b.ring(612, 448, 7, b.step(3), 1, 1);
  b.ring(650, 448, 5, b.step(3), 1, 1);
  return b.build('switch2');
}

export function buildConsole(id: ConsoleId, density: number): RawShape {
  return id === 'ps5' ? ps5(density) : switch2(density);
}
