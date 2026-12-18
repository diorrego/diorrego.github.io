import { createWebGLRenderer, noiseSource } from './black-hole.js';

// Each cone is a strip 2.5 art widths long and 0.36 wide that starts at the hole, at the disk's pixel density (624 per art width).
const WIDTH = 1560;
const HEIGHT = 224;
// Follows the user's mockup; the strip is rotated by the same angle in CSS.
const ANGLE = 51 * Math.PI / 180;

// The lower cone sits behind the disk and the upper one in front; hole is the strip end (0 or 1) at the hole.
const fragmentSource = (hole) => `${noiseSource}
// Hue only: alpha carries brightness, so dim plasma tints the disk instead of darkening it.
vec3 plasma(float h) {
  vec3 c = vec3(0.30,0.30,0.92);
  c = mix(c,vec3(0.36,0.54,1.00),smoothstep(0.18,0.45,h));
  c = mix(c,vec3(0.72,0.84,1.00),smoothstep(0.45,0.80,h));
  return mix(c,vec3(1.0),smoothstep(0.80,1.15,h));
}
void main() {
  vec2 cell = (floor(uv*vec2(${WIDTH}.,${HEIGHT}.))+0.5)/vec2(${WIDTH}.,${HEIGHT}.);
  // Jet frame in art widths: s along the axis from the hole, d across it.
  float s = (cell.x-${hole}.0)*2.5;
  float d = (0.5-cell.y)*0.36;
  float a = abs(s);
  // Almost no width at the apex, so each cone tapers to a needle point inside the hole.
  float w = 0.0006+a*0.055;
  float q = d/w;
  if (abs(q) > 1.6 || a > 2.5) { gl_FragColor = vec4(0.0); return; }
  float t = time*motion;

  // The disk's own horizon test, so the light vanishes exactly where its shadow begins.
  vec2 screen = turn(vec2(s,d),${ANGLE.toFixed(5)});
  vec2 disk = turn(vec2(screen.x,-screen.y)*1.625,-0.43);
  disk.y /= 0.51;
  float outside = smoothstep(0.082,0.096,length(disk));

  // Plasma streams away from the hole along both cones; each cone gets its own texture.
  vec2 seed = mix(vec2(17.3,5.1),vec2(3.7,11.9),step(0.0,s));
  float f = a*7.0-t*0.8;
  float broad = turbulence(vec2(f,q*1.7)+seed);
  float grain = turbulence(vec2(f*4.3,q*5.5)+seed*1.7+broad*1.5);
  float strands = 0.5+0.5*sin(q*8.0+broad*6.0+grain*2.0);
  float knots = pow(max(0.0,sin(f*1.7+grain*3.0)),6.0);

  // A white-hot core inside a ragged, filamentary sheath that widens with distance.
  float core = exp(-q*q*16.0)*(0.55+0.6*grain)*(0.7+0.5*knots);
  float sheath = exp(-q*q*1.6)*(0.25+0.9*broad)*(0.5+0.5*strands)*1.2;
  float edge = 1.0-smoothstep(1.0,1.5,abs(q)+(broad-0.5)*0.6);
  // A soft bloom where the jet meets the disk, fading over the first art width.
  float halo = exp(-q*q*0.8)*0.5*exp(-a*6.0);
  float glow = exp(-a*1.1)+1.2*exp(-a*7.0);
  float fade = 1.0-smoothstep(1.3,2.45,a);
  float heat = (core+sheath*(0.8+0.35*knots)+halo)*glow*fade*edge*outside;

  // Quantized bands keep the disk's small-pixel illustration character.
  heat = floor(heat*24.0)/24.0;
  float alpha = clamp(heat*1.5,0.0,1.0);
  gl_FragColor = vec4(plasma(heat)*alpha,alpha);
}`;

function initializeCone(canvas, hole) {
  canvas.style.rotate = `${ANGLE}rad`;
  let renderer = null;
  try {
    renderer = createWebGLRenderer(canvas, () => { canvas.hidden = true; }, fragmentSource(hole), WIDTH, HEIGHT);
  } catch {
    renderer = null;
  }
  // Decorative only: without WebGL the disk stands alone.
  if (!renderer) {
    canvas.hidden = true;
    return null;
  }
  renderer.render(0, false);
  return renderer;
}

export function initializeLightJet() {
  const cones = [
    initializeCone(document.querySelector('#universe .light-jet.back'), 0),
    initializeCone(document.querySelector('#universe .light-jet.front'), 1),
  ].filter(Boolean);
  return { render: (time, moving) => cones.forEach((cone) => cone.render(time, moving)) };
}
