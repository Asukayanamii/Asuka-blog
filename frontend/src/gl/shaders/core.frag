uniform float uTime;
uniform float uThemeMix;
uniform float uMorph;
uniform float uPulse;
uniform vec3 uColorRed;
uniform vec3 uColorOrange;
uniform vec3 uColorGold;
uniform vec3 uColorBg;

varying vec3 vNormal;
varying vec3 vViewDir;
varying float vNoise;
varying float vMorph;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewDir);

  // Crisp Fresnel rim glow (Unit-02 crimson -> thermal orange -> sync amber)
  float ndotv = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 2.35);

  // Internal armor core vs molten energy veins
  float vein = smoothstep(0.18, 0.72, vNoise * 0.5 + 0.5);
  vec3 darkArmor = mix(vec3(0.08, 0.03, 0.05), vec3(0.18, 0.08, 0.10), uThemeMix);
  vec3 innerTone = mix(darkArmor, uColorRed * 0.85, vein * 0.78);

  // Specular directional highlight
  vec3 L = normalize(vec3(1.4, 2.0, 2.2));
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 36.0);

  vec3 rimColor = mix(uColorOrange, uColorGold, clamp(fresnel * 1.3 + uPulse * 0.4, 0.0, 1.0));
  vec3 color = innerTone + rimColor * fresnel * (1.55 - uThemeMix * 0.35) + uColorGold * spec * 0.55;

  // Subtle contour scanlines along Y
  float scan = smoothstep(0.88, 0.99, sin(N.y * 36.0 - uTime * 2.2) * 0.5 + 0.5);
  color += uColorOrange * scan * 0.14 * (1.0 - uThemeMix * 0.4);

  // Fade cleanly as core deconstructs into the Knowledge Matrix
  float alpha = (1.0 - smoothstep(0.15, 0.78, vMorph)) * 0.94;
  if (alpha < 0.01) discard;

  gl_FragColor = vec4(color, alpha);
}
