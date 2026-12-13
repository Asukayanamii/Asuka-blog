#include "./common/noise3d.glsl"

uniform float uTime;
uniform float uMorph;
uniform float uPulse;
uniform vec2 uPointer;

varying vec3 vNormal;
varying vec3 vViewDir;
varying float vNoise;
varying float vMorph;

void main() {
  vec3 pos = position;
  float n = snoise(normal * 1.9 + vec3(uTime * 0.28, -uTime * 0.22, uTime * 0.16));
  float n2 = snoise(normal * 4.2 - vec3(uTime * 0.45));
  float combined = n * 0.68 + n2 * 0.32;

  // Pointer directional ripple
  float pointerBias = dot(normalize(pos), normalize(vec3(uPointer.x, uPointer.y, 1.0)));
  float displacement = combined * (0.14 + uPulse * 0.12) + pointerBias * 0.04;

  // Smooth deconstruction outward burst during scroll morph
  float burst = pow(clamp(uMorph, 0.0, 1.0), 1.6) * (1.2 + abs(combined) * 1.6);
  pos += normal * (displacement + burst);

  vec4 worldPos = modelMatrix * vec4(pos, 1.0);
  vNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - worldPos.xyz);
  vNoise = combined;
  vMorph = uMorph;

  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
