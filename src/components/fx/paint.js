/**
 * The car's paint, for every section that draws a panel.
 *
 * Dark is not a styling decision. Swirls and water both need paint dark
 * enough to hold a reflection, which is why every correction and coating job
 * in the trade is photographed on a black or near-black car — silver hides
 * the exact thing those sections exist to show. So the choice here is which
 * dark, not whether.
 *
 * Each entry is the same surface twice. `dull` is the lighter, flatter, more
 * desaturated of the two: scattered light reads as milky and drags all the
 * tones toward each other. `gloss` goes darker and travels further between
 * its stops, which is the whole of what "depth" means on paint.
 *
 * This lives apart from any one section so the car stays one switch. Change
 * PAINT at the bottom and every panel on the site changes with it.
 */
export const PAINTS = {
  // The trade default, and the hardest to fake: a neutral dark grey with no
  // cast to hide behind.
  graphite: {
    dull: "linear-gradient(177deg,#3b3940 0%,#2f2d34 24%,#252429 54%,#1e1d22 80%,#18171b 100%)",
    gloss:
      "linear-gradient(177deg,#2c3340 0%,#171a21 13%,#0a0a0d 38%,#060608 58%,#111219 82%,#08080b 100%)",
  },
  // Deep metallic blue. Flake reads best of the three against it.
  midnight: {
    dull: "linear-gradient(177deg,#3b4150 0%,#2f3542 24%,#262b36 54%,#1f232d 80%,#191d25 100%)",
    gloss:
      "linear-gradient(177deg,#2b3a52 0%,#16213a 13%,#070c18 38%,#04060f 58%,#0d1626 82%,#060810 100%)",
  },
  // Dark enough to still read as near-black, with the red only surfacing in
  // the highlights — which keeps to the house rule that red is an accent and
  // never a surface.
  oxblood: {
    dull: "linear-gradient(177deg,#443a3e 0%,#372e32 24%,#2c2428 54%,#241e21 80%,#1d181b 100%)",
    gloss:
      "linear-gradient(177deg,#3a2d33 0%,#241419 13%,#0d0609 38%,#080406 58%,#1a0d12 82%,#0a0507 100%)",
  },
};

export const PAINT = PAINTS.graphite;
export const DULL_BASE = PAINT.dull;
export const GLOSS_BASE = PAINT.gloss;

/**
 * A fixed scatter. Panels render on the server, so mark positions cannot come
 * from Math.random without the markup changing between requests.
 */
export function scatter(seed, count, make) {
  let s = seed;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  return Array.from({ length: count }, () => make(rnd));
}
