attribute vec3 aPosCore;
attribute vec3 aPosConstellation;
attribute vec3 aPosDrift;
attribute float aSize;
attribute float aColorMix;
attribute float aSeed;

uniform float uTime;
uniform float uPixelRatio;
uniform float uMorph;
uniform float uExit;
uniform vec2 uPointer;

varying float vColorMix;
varying float vAlpha;

void main() {
  // Stage 1 -> 2: Core orbital dust morphs into Topic Knowledge Matrix
  float m = smoothstep(0.0, 1.0, clamp(uMorph, 0.0, 1.0));
  vec3 pos = mix(aPosCore, aPosConstellation, m);

  // Orbital swirl arc during morph transition (sin bell curve)
  float swirl = sin(m * 3.14159265) * 0.85;
  float ang = aSeed * 6.28318 + uTime * (0.16 + aSeed * 0.12);
  pos.x += cos(ang) * swirl * 0.45;
  pos.y += sin(ang * 1.3) * swirl * 0.35;
  pos.z += sin(ang) * swirl * 0.45;

  // Stage 2 -> 3: Recede into quiet ambient drift field for Projects & Logs
  float e = smoothstep(0.0, 1.0, clamp(uExit, 0.0, 1.0));
  pos = mix(pos, aPosDrift, e);

  // Subtle living orbital breath
  float breath = 0.06 * (1.0 - e * 0.5);
  pos.x += sin(uTime * 0.55 + aSeed * 21.0) * breath;
  pos.y += cos(uTime * 0.48 + aSeed * 17.0) * breath;

  // Gentle pointer parallax
  pos.x += uPointer.x * (0.18 + aSeed * 0.14) * (1.0 - e * 0.6);
  pos.y += uPointer.y * (0.14 + aSeed * 0.12) * (1.0 - e * 0.6);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float depthScale = clamp(15.0 / max(1.6, -mvPosition.z), 0.55, 4.2);
  gl_PointSize = aSize * depthScale * uPixelRatio * (1.0 - e * 0.25);

  vColorMix = aColorMix;
  vAlpha = (0.78 - e * 0.48) * smoothstep(28.0, 4.0, -mvPosition.z);
}
