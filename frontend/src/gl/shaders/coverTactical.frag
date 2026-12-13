precision highp float;

uniform vec2 uResolution;
uniform float uSeed;
uniform float uTopic;
uniform float uThemeMix;
uniform vec3 uColorBg;
uniform vec3 uColorRed;
uniform vec3 uColorOrange;
uniform vec3 uColorGold;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

float sdOctagon(vec2 p, float r) {
  const vec3 k = vec3(-0.9238795325, 0.3826834323, 0.4142135623);
  p = abs(p);
  p -= 2.0 * min(dot(vec2(k.x, k.y), p), 0.0) * vec2(k.x, k.y);
  p -= 2.0 * min(dot(vec2(-k.x, k.y), p), 0.0) * vec2(-k.x, k.y);
  p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
  return length(p) * sign(p.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;

  // Deterministic topographic contour field (EVA tactical map + DEM terrain nod)
  vec2 shift = vec2(uSeed * 3.7, uTopic * 2.3);
  float field = fbm(p * (2.6 + fract(uSeed * 0.37) * 1.4) + shift);
  float warp = fbm(p * 3.1 - shift + vec2(field * 1.8));
  float contourFreq = 11.0 + fract(uTopic * 0.61) * 5.0;
  float contourVal = abs(fract(warp * contourFreq) - 0.5);
  float contourLine = smoothstep(0.055, 0.012, contourVal);
  float majorContour = smoothstep(0.04, 0.008, abs(fract(warp * contourFreq * 0.25) - 0.5));

  // Fine tactical grid
  vec2 gridUv = fract(p * 10.0);
  float grid = max(
    smoothstep(0.02, 0.0, min(gridUv.x, 1.0 - gridUv.x)),
    smoothstep(0.02, 0.0, min(gridUv.y, 1.0 - gridUv.y))
  ) * 0.14;

  // Offset octagonal A.T. Field watermark
  vec2 octCenter = vec2((fract(uSeed * 1.31) - 0.5) * 0.75, (fract(uTopic * 1.73) - 0.5) * 0.32);
  float dOct1 = abs(sdOctagon(p - octCenter, 0.36));
  float dOct2 = abs(sdOctagon(p - octCenter, 0.26));
  float octLine = smoothstep(0.011, 0.002, dOct1) + smoothstep(0.007, 0.0015, dOct2) * 0.65;

  // Diagonal light gradient wash
  float wash = smoothstep(-0.8, 0.9, p.x * 0.7 + p.y * 0.5 + (warp - 0.5) * 0.4);
  vec3 baseCol = mix(uColorBg, mix(uColorBg, uColorRed, 0.22 - uThemeMix * 0.12), wash);

  vec3 lineColor = mix(uColorRed, uColorOrange, smoothstep(0.25, 0.78, warp));
  vec3 col = baseCol;
  col = mix(col, lineColor, contourLine * (0.34 - uThemeMix * 0.08));
  col = mix(col, uColorOrange, majorContour * (0.52 - uThemeMix * 0.12));
  col = mix(col, uColorGold, octLine * (0.72 - uThemeMix * 0.14));
  col = mix(col, uColorRed, grid * (0.45 - uThemeMix * 0.15));

  // Subtle corner darkening on dark theme
  float vig = smoothstep(1.3, 0.25, length(p));
  col *= mix(0.76 + 0.24 * vig, 0.95 + 0.05 * vig, uThemeMix);

  gl_FragColor = vec4(col, 1.0);
}
