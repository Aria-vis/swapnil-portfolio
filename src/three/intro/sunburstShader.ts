import * as THREE from 'three';

/**
 * Custom GLSL additive sunburst + volumetric god-rays shader for the Phase 3 opening.
 * Produces rich golden rays flaring outward behind the concentric rings and center plaque
 * with zero postprocessing overhead and photosensitivity-safe monotonic fade.
 */
export function createSunburstMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uSurge: { value: 0 },
      uCoreColor: { value: new THREE.Color('#F6E7B4') },
      uRayColor: { value: new THREE.Color('#E8B04A') },
      uRimColor: { value: new THREE.Color('#8C5A2B') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      uniform float uSurge;
      uniform vec3 uCoreColor;
      uniform vec3 uRayColor;
      uniform vec3 uRimColor;
      varying vec2 vUv;

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float dist = length(p);
        float angle = atan(p.y, p.x);

        // Multi-frequency rotating sunbeams shooting behind emblem & plaque
        float beamsA = pow(max(0.0001, sin(angle * 10.0 + uTime * 0.25) * 0.5 + 0.5), 2.8);
        float beamsB = pow(max(0.0001, sin(angle * 19.0 - uTime * 0.18 + 1.2) * 0.5 + 0.5), 3.6);
        float fineRays = pow(max(0.0001, cos(angle * 34.0 + uTime * 0.1) * 0.5 + 0.5), 4.5);

        // Emphasize vertical crown & base god-ray flares past the horizontal center bar
        float plaqueOcclude = smoothstep(0.04, 0.22, abs(p.y)) * 0.72 + 0.28;
        float beamField = (beamsA * 0.55 + beamsB * 0.45 + fineRays * 0.25) * plaqueOcclude;

        float coreGlow = exp(-dist * 3.1);
        float midCorona = exp(-dist * 1.45) * 0.75;
        float rayFalloff = exp(-dist * 1.15) * smoothstep(1.35, 0.1, dist);

        // Monotonic pale-gold surge during Beat B6 camera pass-through
        float surgeCore = smoothstep(1.4 - uSurge * 1.4, 0.0, dist) * uSurge * 1.35;

        float combinedRays = beamField * rayFalloff;
        vec3 color =
          uCoreColor * (coreGlow * 1.15 + surgeCore) +
          uRayColor * (midCorona * 0.9 + combinedRays * 1.35) +
          uRimColor * (combinedRays * 0.45);

        float alpha = clamp((coreGlow + midCorona + combinedRays * 1.15) * uIntensity + surgeCore, 0.0, 1.0);
        gl_FragColor = vec4(color * alpha, alpha);
      }
    `,
  });
}

/**
 * Custom GLSL forged title plaque shader:
 * draws the etched bronze filigree face and illuminates "GAME OF ARIAVIS"
 * letter-by-letter from incandescent pale gold (#F6E7B4) down to hammered gold (#C9A24B).
 */
export function createTitlePlaqueMaterial(
  filigreeMap: THREE.Texture | null,
  titleMaskMap: THREE.Texture | null,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uFiligreeMap: { value: filigreeMap },
      uTitleMaskMap: { value: titleMaskMap },
      uForgeProgress: { value: 0 },
      uCooling: { value: 0 },
      uFlare: { value: 0 },
      uHotColor: { value: new THREE.Color('#F6E7B4') },
      uGoldColor: { value: new THREE.Color('#E8B04A') },
      uBurnishedColor: { value: new THREE.Color('#C9A24B') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uFiligreeMap;
      uniform sampler2D uTitleMaskMap;
      uniform float uForgeProgress;
      uniform float uCooling;
      uniform float uFlare;
      uniform vec3 uHotColor;
      uniform vec3 uGoldColor;
      uniform vec3 uBurnishedColor;
      varying vec2 vUv;

      void main() {
        vec3 basePlate = texture2D(uFiligreeMap, vUv).rgb;
        float glyph = texture2D(uTitleMaskMap, vUv).r;

        // Sequential sweep across title region (x in ~0.16..0.84)
        float normX = clamp((vUv.x - 0.14) / 0.72, 0.0, 1.0);
        float waveHead = smoothstep(normX - 0.08, normX + 0.02, uForgeProgress * 1.12);
        float flareDist = (normX - uForgeProgress) * 9.0;
        float flareBand = exp(-(flareDist * flareDist)) * uFlare;

        // Glow intensity transitions from incandescent hot gold-white to warm burnished brass
        vec3 coolMetal = mix(uGoldColor, uBurnishedColor, uCooling * 0.55);
        vec3 hotEmissive = mix(uHotColor * 1.65, coolMetal * 1.15, clamp(waveHead * 0.35 + uCooling * 0.85, 0.0, 1.0));

        float glyphLight = glyph * waveHead;
        vec3 plateWithFlare = basePlate + uGoldColor * flareBand * 0.38;
        vec3 finalColor = mix(plateWithFlare, hotEmissive, glyphLight);

        gl_FragColor = vec4(finalColor, 1.0);
      }
    `,
  });
}

/**
 * GPU-animated upward-drifting ember particle system (zero per-frame CPU iteration).
 */
export function createEmberParticles(count: number): {
  geometry: THREE.BufferGeometry;
  material: THREE.ShaderMaterial;
} {
  const safeCount = Math.max(0, count);
  const positions = new Float32Array(safeCount * 3);
  const speeds = new Float32Array(safeCount);
  const phases = new Float32Array(safeCount);

  for (let i = 0; i < safeCount; i++) {
    // Deterministic quasi-random distribution
    const h1 = ((i * 73 + 17) % 997) / 997;
    const h2 = ((i * 151 + 43) % 991) / 991;
    const h3 = ((i * 227 + 89) % 983) / 983;

    positions[i * 3] = (h1 - 0.5) * 14.0;
    positions[i * 3 + 1] = (h2 - 0.5) * 9.0;
    positions[i * 3 + 2] = -2.5 + h3 * 7.5;
    speeds[i] = 0.22 + h2 * 0.38;
    phases[i] = h1 * 6.28318;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uColor: { value: new THREE.Color('#E8B04A') },
    },
    vertexShader: /* glsl */ `
      attribute float aSpeed;
      attribute float aPhase;
      uniform float uTime;
      varying float vAlpha;

      void main() {
        vec3 pos = position;
        float span = 9.0;
        pos.y = mod(pos.y + 4.5 + uTime * aSpeed, span) - 4.5;
        pos.x += sin(uTime * 0.65 + aPhase) * 0.16;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = clamp(24.0 / max(1.0, -mvPosition.z), 1.5, 5.5);

        float edgeFade = smoothstep(-4.5, -3.2, pos.y) * (1.0 - smoothstep(3.2, 4.5, pos.y));
        vAlpha = edgeFade * (0.45 + 0.55 * sin(uTime * 1.4 + aPhase) * 0.5 + 0.5);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform vec3 uColor;
      varying float vAlpha;

      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float r = length(c);
        float glow = exp(-r * r * 14.0) * smoothstep(0.5, 0.15, r);
        float alpha = glow * vAlpha * uOpacity;
        gl_FragColor = vec4(uColor * alpha, alpha);
      }
    `,
  });

  return { geometry, material };
}
