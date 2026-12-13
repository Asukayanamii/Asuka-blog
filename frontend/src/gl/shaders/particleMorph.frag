uniform float uThemeMix;
uniform vec3 uColorRed;
uniform vec3 uColorOrange;
uniform vec3 uColorGold;
uniform vec3 uColorSensor;

varying float vColorMix;
varying float vAlpha;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  // Crisp tactical diamond-circle hybrid sprite
  float dist = mix(length(c), abs(c.x) + abs(c.y), 0.35);
  float mask = smoothstep(0.48, 0.08, dist);
  if (mask < 0.02) discard;

  vec3 col = mix(uColorRed, uColorOrange, smoothstep(0.0, 0.68, vColorMix));
  col = mix(col, uColorGold, smoothstep(0.65, 0.94, vColorMix));
  // Rare 3% Unit-02 emerald sensor sparks
  col = mix(col, uColorSensor, step(0.97, vColorMix));

  float alpha = mask * vAlpha * mix(0.88, 0.68, uThemeMix);
  gl_FragColor = vec4(col, alpha);
}
