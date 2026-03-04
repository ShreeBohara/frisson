import * as THREE from "three";

const vertexShader = `
uniform float uTime;
uniform float uDisplacement;
uniform float uPulse;

varying vec3 vNormal;
varying vec3 vPosition;

void main() {
  float wave = sin(uTime * uPulse + position.y * 7.0 + position.x * 4.0) * 0.5 + 0.5;
  vec3 displaced = position + normal * uDisplacement * (0.2 + wave * 0.8);
  vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);

  vNormal = normalize(normalMatrix * normal);
  vPosition = worldPosition.xyz;

  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

const fragmentShader = `
uniform vec3 uBaseColor;
uniform float uIntensity;
uniform float uHueShift;

varying vec3 vNormal;
varying vec3 vPosition;

vec3 rgb2hsv(vec3 c) {
  vec4 K = vec4(0., -1./3., 2./3., -1.);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  float e = 1.0e-10;
  return vec3(abs(q.z + (q.w - q.y) / (6. * d + e)), d / (q.x + e), q.x);
}

vec3 hsv2rgb(vec3 c) {
  vec3 p = abs(fract(c.xxx + vec3(0., 2./3., 1./3.)) * 6. - 3.);
  vec3 rgb = clamp(p - 1., 0., 1.);
  return c.z * mix(vec3(1.), rgb, c.y);
}

void main() {
  vec3 lightDirection = normalize(vec3(0.7, 1.2, 0.3));
  float diffuse = max(dot(normalize(vNormal), lightDirection), 0.0);
  float fresnel = pow(1.0 - max(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0)), 0.0), 2.0);

  vec3 hsv = rgb2hsv(uBaseColor);
  hsv.x = fract(hsv.x + uHueShift);
  hsv.y = clamp(hsv.y + uIntensity * 0.12, 0.0, 1.0);
  vec3 color = hsv2rgb(hsv);

  color *= 0.35 + diffuse * 0.95;
  color += vec3(0.08, 0.1, 0.14) * fresnel;

  gl_FragColor = vec4(color, 1.0);
}
`;

export type OrbUniformInput = {
  time: number;
  displacement: number;
  pulse: number;
  hueShift: number;
  intensity: number;
  baseColor: string;
};

export const createEmotionOrbMaterial = (baseColor: string): THREE.ShaderMaterial =>
  new THREE.ShaderMaterial({
    transparent: false,
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uDisplacement: { value: 0.1 },
      uPulse: { value: 0.4 },
      uHueShift: { value: 0 },
      uIntensity: { value: 0.5 },
      uBaseColor: { value: new THREE.Color(baseColor) },
    },
  });

export const updateEmotionOrbMaterial = (
  material: THREE.ShaderMaterial,
  uniforms: OrbUniformInput,
): void => {
  material.uniforms.uTime.value = uniforms.time;
  material.uniforms.uDisplacement.value = uniforms.displacement;
  material.uniforms.uPulse.value = uniforms.pulse;
  material.uniforms.uHueShift.value = uniforms.hueShift;
  material.uniforms.uIntensity.value = uniforms.intensity;
  material.uniforms.uBaseColor.value.set(uniforms.baseColor);
};
