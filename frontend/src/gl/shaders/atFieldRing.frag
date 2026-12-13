uniform float uTime;
uniform float uThemeMix;
uniform float uMorph;
uniform float uExit;
uniform float uRingIndex;
uniform float uPulse;
uniform vec3 uColorRed;
uniform vec3 uColorOrange;
uniform vec3 uColorGold;

varying vec2 vUv;

// Exact signed distance function for a regular octagon (EVA A.T. Field geometry)
float sdOctagon(vec2 p, float r) {
  const vec3 k = vec3(-0.9238795325, 0.3826834323, 0.4142135623);
  p = abs(p);
  p -= 2.0 * min(dot(vec2(k.x, k.y), p), 0.0) * vec2(k.x, k.y);
  p -= 2.0 * min(dot(vec2(-k.x, k.y), p), 0.0) * vec2(-k.x, k.y);
  p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
  return length(p) * sign(p.y);
}

void main() {
  vec2 p = (vUv - 0.5) * 2.0;

  // Counter-rotating octagon rings
  float dir = mod(uRingIndex, 2.0) < 0.5 ? 1.0 : -1.0;
  float angle = uTime * (0.09 + uRingIndex * 0.03) * dir + uMorph * 0.7 * dir;
  float c = cos(angle);
  float s = sin(angle);
  vec2 rp = mat2(c, -s, s, c) * p;

  float baseRadius = 0.76 - uRingIndex * 0.14 + sin(uTime * 1.1 + uRingIndex) * 0.012;
  float dOuter = abs(sdOctagon(rp, baseRadius));
  float dInner = abs(sdOctagon(rp, baseRadius - 0.032));

  // Razor-sharp main ring + delicate secondary hairline
  float lineMain = smoothstep(0.010, 0.0022, dOuter);
  float lineSub = smoothstep(0.005, 0.0014, dInner) * 0.55;

  // Angular scanning pulse around the perimeter
  float theta = atan(rp.y, rp.x);
  float sweep = smoothstep(0.55, 1.0, sin(theta * 2.0 - uTime * 1.6 + uRingIndex * 2.1));
  float ticks = smoothstep(0.92, 0.99, cos(theta * 8.0)) * smoothstep(0.03, 0.005, dOuter);

  float intensity = (lineMain * (0.55 + sweep * 0.65) + lineSub + ticks * 0.9) * (1.0 + uPulse * 0.8);

  vec3 ringCol = mix(uColorRed, uColorOrange, sweep);
  ringCol = mix(ringCol, uColorGold, ticks * 0.8 + uPulse * 0.35);

  float fadeMorph = 1.0 - smoothstep(0.55, 1.0, uMorph) * 0.55;
  float fadeExit = 1.0 - smoothstep(0.0, 0.9, uExit) * 0.82;
  float themeAlpha = mix(0.72, 0.58, uThemeMix);

  float alpha = clamp(intensity * fadeMorph * fadeExit * themeAlpha, 0.0, 0.92);
  if (alpha < 0.01) discard;

  gl_FragColor = vec4(ringCol, alpha);
}
