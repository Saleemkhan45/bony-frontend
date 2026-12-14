/**
 * Numbers that describe the 3D scene at one moment. GSAP tweens them on scroll;
 * SphereScene reads them every frame. Kept apart so the page can tween before three.js loads.
 */
export function createSceneState() {
  return {
    orbX: 0,
    orbY: -3.35,
    orbScale: 2.1,
    energy: 0,
    tint: 0, // 0 = cyan, 1 = violet
    camZ: 9,
    camY: 0,
    lookY: 0,
    cards: 0, // opacity of participant cards
    spread: 0, // 0 = loose hero float, 1 = hexagon around the orb
    cardsIn: 0, // 1 = cards pulled into the orb (finale)
    lines: 0, // connection lines drawn 0 → 1
    wave: 0, // waveform visibility
    shield: 0, // shield field 0 → 1
    converge: 0, // particles form the logo orbit ring
    ring: 0, // solid orbit ring
    particles: 1,
  };
}
