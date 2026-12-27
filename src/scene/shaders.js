// Custom self-contained GLSL shaders for procedural WebGL geometry.

export const PRISM_CORE_VERT = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;
  varying float vDisplacement;

  // Lightweight trigonometric 3D wave displacement (fast, zero texture lookups)
  float waveField(vec3 p, float t) {
    float a = sin(p.x * 2.4 + t * 0.75) * cos(p.y * 2.2 - t * 0.55);
    float b = sin(p.z * 2.8 + t * 0.62) * cos(p.x * 1.9 + p.y * 1.6 - t * 0.4);
    float c = sin(length(p.xy) * 3.1 - t * 0.85) * 0.5;
    return (a * 0.45 + b * 0.35 + c * 0.2);
  }

  void main() {
    vLocalPos = position;
    float wave = waveField(position + vec3(uPointer * 0.32, 0.0), uTime);
    float disp = wave * 0.13;
    vDisplacement = wave;

    vec3 displaced = position + normal * disp;
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * mvPos;
  }
`;

export const PRISM_CORE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform vec3 uRimColor;
  uniform vec3 uBrassColor;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;
  varying float vDisplacement;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.65);

    // Subtle iridescent phase shift tuned to emerald & champagne brass
    float phase = vDisplacement * 1.8 + ndotv * 3.14159 + uTime * 0.28;
    vec3 irid = mix(uRimColor, uBrassColor, 0.5 + 0.5 * sin(phase));

    // Specular optical glaze
    vec3 L1 = normalize(vec3(0.7, 0.8, 0.6));
    vec3 H1 = normalize(L1 + V);
    float spec = pow(max(dot(N, H1), 0.0), 42.0);

    vec3 L2 = normalize(vec3(-0.8, -0.3, 0.5));
    vec3 H2 = normalize(L2 + V);
    float spec2 = pow(max(dot(N, H2), 0.0), 24.0);

    vec3 color = uBaseColor * (0.45 + 0.55 * ndotv);
    color += irid * fresnel * 1.25;
    color += uBrassColor * spec * 0.95;
    color += uRimColor * spec2 * 0.45;

    // Gentle facet contour lines along local coordinates
    float bands = smoothstep(0.92, 0.99, abs(sin(vLocalPos.y * 10.0 + uTime * 0.5)));
    color += uBrassColor * bands * fresnel * 0.4;

    gl_FragColor = vec4(color, 0.94);
  }
`;

export const ATMOSPHERE_SHELL_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const ATMOSPHERE_SHELL_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uPower;

  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), uPower);
    float alpha = clamp(fresnel * uIntensity, 0.0, 0.85);
    gl_FragColor = vec4(uColor * (0.9 + fresnel * 0.5), alpha);
  }
`;

export const RIBBON_VERT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 p = position;
    float w = sin(uv.x * 12.566 + uTime * 0.7) * 0.16;
    p.y += w;
    p.z += cos(uv.x * 9.42 + uTime * 0.5) * 0.12;
    vWave = w;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const RIBBON_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  varying vec2 vUv;
  varying float vWave;

  void main() {
    float edge = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
    float ends = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
    float shimmer = 0.55 + 0.45 * sin(vUv.x * 18.0 - uTime * 1.4 + vWave * 4.0);
    vec3 col = mix(uColorA, uColorB, clamp(vUv.x * 0.65 + shimmer * 0.35, 0.0, 1.0));
    float alpha = edge * ends * (0.14 + 0.24 * shimmer);
    gl_FragColor = vec4(col, alpha);
  }
`;
