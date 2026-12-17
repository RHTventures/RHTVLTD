import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createRhtLogo3DStage,
  type RhtAtmosphereMode,
  type RhtLogo3DStage,
} from '../hero-3d/rhtLogo3DStage';
import { ORBIT_IDLE_RESET_SEC } from '../hero-3d/rhtLogoGeometry';
import {
  buildPortraitDepthBuffer,
  createInitialHoverSpringState,
  stepSyncedHoverRig,
} from '../hero-3d/portraitDepthField';

export interface NeuralFlashProps {
  /** Playback rate of the storm. Default: 0.6 */
  speed?: number;
  /** Feedback passes per pixel, 2 to 24. Default: 12 */
  iterations?: number;
  /** Zoom of the field; larger values pull the storm closer. Default: 1 */
  scale?: number;
  /** Radius of the visible orb as a fraction of the panel height. Default: 0.9 */
  radius?: number;
  /** Width of the orb's fade-out as a fraction of its radius. Default: 1 */
  edgeSoftness?: number;
  /** Overall glow intensity. Default: 1.1 */
  intensity?: number;
  /** How readily filaments bloom to the hot colour. Default: 2 */
  contrast?: number;
  /** Amplitude of the slow breathing pulse, 0 to 1. Default: 0.6 */
  flicker?: number;
  /** Growth of detail across passes; higher packs tighter lattices. Default: 1 */
  complexity?: number;
  /** Strength of the non-linear feedback that tangles filaments. Default: 2 */
  turbulence?: number;
  /** Extra rotation folded in between passes; 0 keeps the classic shear. Default: 0 */
  twist?: number;
  /** Spread of the filament lattice. Default: 1.5 */
  density?: number;
  /** Colour of the glow body. Default: "#475eff" */
  color?: string;
  /** Colour the brightest filaments bloom towards. Default: "#ffffff" */
  hotColor?: string;
  /** Panel backdrop, or "transparent". Default: "#0a0a0a" */
  backgroundColor?: string;
  /** Master opacity of the effect. Default: 1 */
  opacity?: number;
  /** Let the orb drift towards the pointer and bend around it. Default: true */
  cursorInteraction?: boolean;
  /** How far the orb follows the pointer, and how much it bends. Default: 0.5 */
  cursorStrength?: number;
  /** Freeze the animation. Default: false */
  paused?: boolean;
  /** Upper device pixel ratio bound. Default: 1.25 */
  dpr?: number;
  /** Horizontal focal anchor in normalized [-1, 1] space (0 = center, positive = right). Default: 0 */
  centerOffsetX?: number;
  /** Composite the sculpted 3D PBR RHT Ventures emblem inside the hero WebGL canvas. Default: false */
  showRhtLogo3D?: boolean;
  /** Visual atmosphere preset behind the 3D centerpiece. Default: "neural" */
  atmosphere?: RhtAtmosphereMode;
  /** Optional low-opacity background portrait image rendered with 2.5D WebGL depth parallax */
  backgroundPortraitUrl?: string;
  /** Effective opacity of the depth-mapped background portrait (0..1). Default: 0.19 */
  backgroundPortraitOpacity?: number;
  /** 3D depth parallax displacement strength for the background portrait. Default: 0.042 */
  backgroundPortraitDepth?: number;
  /** Extra classes for the root element. */
  className?: string;
  /** Content layered above the effect. */
  children?: React.ReactNode;
}

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uCenterOffsetX;
  uniform int uIterations;
  uniform float uScale;
  uniform float uRadius;
  uniform float uEdgeSoftness;
  uniform float uIntensity;
  uniform float uContrast;
  uniform float uFlicker;
  uniform float uComplexity;
  uniform float uTurbulence;
  uniform float uTwist;
  uniform float uDensity;
  uniform vec3 uColor;
  uniform vec3 uHotColor;
  uniform vec3 uBgColor;
  uniform float uBgAlpha;
  uniform float uOpacity;
  uniform float uCursorStrength;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  mat2 rot2(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    vec2 res = max(uResolution, vec2(1.0));
    float aspect = res.x / res.y;

    // Aspect-corrected normalized coordinates centered on the orb
    vec2 uv = (vUv - 0.5) * 2.0;
    uv.x *= aspect;

    // Gentle orb center drift toward cursor + configurable horizontal focal offset
    vec2 orbCenter = vec2(uCenterOffsetX * aspect, 0.0) + uPointer * (0.28 * uCursorStrength);
    vec2 p0 = uv - orbCenter;

    // Subtle pointer lens bend inside the storm field
    vec2 toCursor = uv - vec2(uPointer.x * aspect, uPointer.y);
    float cursorDist = length(toCursor);
    vec2 bend = normalize(toCursor + vec2(1e-4)) * exp(-cursorDist * 2.2) * (0.14 * uCursorStrength);

    float dist = length(p0);
    float rad = max(0.15, uRadius);

    // Organic dithered / stippled outer rim dissolution matching Neural Flash
    float fineGrain = hash21(gl_FragCoord.xy * 0.75 + fract(uTime * 0.03) * 19.0);
    float coarseEdge = valueNoise(p0 * 4.5 + vec2(uTime * 0.14, -uTime * 0.11));
    float softWidth = max(0.12, rad * clamp(uEdgeSoftness, 0.15, 1.5) * 0.62);
    float stippleDist = dist + (fineGrain - 0.5) * 0.17 * uEdgeSoftness + (coarseEdge - 0.5) * 0.12;
    float orbMask = smoothstep(rad, rad - softWidth, stippleDist);
    float coreGlowMask = exp(-dist * dist * (2.6 / max(0.25, rad * rad)));

    // Zoom & density setup for iterative filament feedback storm
    vec2 p = (p0 + bend) * (uDensity * 1.15 / max(0.25, uScale));
    float t = uTime;

    // Slow breathing harmonic pulse
    float pulse = 1.0 + uFlicker * (0.22 * sin(t * 1.35) + 0.14 * cos(t * 0.68 + 1.1));

    // Iterative domain-warped synaptic filament accumulator (classic shear feedback)
    vec2 q = p;
    vec2 drift = vec2(0.0);
    float freq = 1.45;
    float amp = 1.0;
    float filamentEnergy = 0.0;
    float sharpSparks = 0.0;
    float nebulaCore = 0.0;

    float turb = max(0.25, uTurbulence);
    float compStep = 1.0 + 0.22 * clamp(uComplexity, 0.4, 2.5);
    mat2 twistMat = rot2(0.68 + uTwist * 0.45);

    for (int i = 0; i < 24; i++) {
      if (i >= uIterations) break;
      float fi = float(i) + 1.0;

      // Non-linear curl/shear feedback folding space into tangled organic lightning filaments
      vec2 waveArg = q.yx * freq + vec2(t * (0.62 + 0.11 * fi) + fi * 1.3, -t * (0.54 + 0.08 * fi) - fi * 0.9) + drift * 0.85;
      vec2 fold = vec2(sin(waveArg.x), cos(waveArg.y));
      q += (fold * (0.34 * turb)) / freq;
      q = twistMat * q;
      drift += fold * amp * 0.42;

      // Dual orthogonal zero-crossing ridges create bright branching neural arcs inside the core
      float ridgeA = abs(sin(q.x * 1.5 + cos(q.y * 1.35 + t * 0.7)) + cos(q.y * 1.4 - sin(q.x * 1.25 - t * 0.6)));
      float wire = 0.042 / (ridgeA + 0.032);

      // Localized synaptic firing bursts that flash and travel across the core
      float burst = smoothstep(0.32, 0.95, 0.5 + 0.5 * sin(q.x * 1.1 - q.y * 0.95 + t * (1.35 + 0.14 * fi) + fi * 2.1));
      float coreWeight = smoothstep(rad * 1.02, 0.05, dist);

      filamentEnergy += wire * amp * (0.32 + 1.05 * burst) * (0.55 + 0.65 * coreWeight);
      sharpSparks += pow(clamp(wire * 0.58, 0.0, 2.2), 2.4) * amp * burst * (0.4 + 0.85 * coreWeight);
      nebulaCore += exp(-ridgeA * 1.35) * amp;

      freq *= compStep;
      amp *= 0.8;
    }

    float normFactor = 1.0 / (1.0 + float(uIterations) * 0.11);
    filamentEnergy *= normFactor;
    sharpSparks *= normFactor;
    nebulaCore *= normFactor;

    // Single asymmetric shooting synaptic flare darting outward from the core
    vec2 flareDir = normalize(vec2(cos(t * 0.24 + 0.75), sin(t * 0.24 + 0.75)));
    float along = dot(p0, flareDir);
    float across = abs(dot(p0, vec2(-flareDir.y, flareDir.x))) + (valueNoise(p0 * 5.2 - t * 0.9) - 0.5) * 0.055;
    float flareBeam = exp(-across * 42.0) * smoothstep(0.05, 0.35, along) * smoothstep(rad * 0.96, rad * 0.35, along);
    float flareGate = smoothstep(0.15, 0.9, 0.5 + 0.5 * sin(t * 0.85 + 0.6));
    float flareEnergy = flareBeam * (0.45 + 0.85 * flareGate);

    // Compose deep cobalt nebula core + crackling filaments + incandescent white-blue hot tips
    float softAura = (coreGlowMask * 0.62 + nebulaCore * 0.45) * orbMask;
    float filaments = (filamentEnergy * 0.68 + flareEnergy * 0.95) * orbMask;
    float hotTips = pow(max(0.0, sharpSparks * 0.55 + flareEnergy * 1.1), max(0.85, uContrast * 0.7)) * orbMask;

    vec3 deepAuraColor = uColor * vec3(0.30, 0.35, 0.68);
    vec3 stormColor =
      deepAuraColor * softAura * 1.15 +
      uColor * filaments * 1.35 +
      mix(uColor, uHotColor, 0.88) * hotTips * 1.35;

    stormColor *= uIntensity * pulse;

    // Gentle filmic shoulder to keep deep cobalt saturated while hot arcs stay crisp white-blue
    stormColor = stormColor / (1.0 + stormColor * 0.34);

    // Subtle rim stipple darkening right along outer transition
    float outerDust = smoothstep(rad * 0.52, rad * 0.98, dist) * (1.0 - orbMask);
    stormColor *= (1.0 - outerDust * 0.35);

    vec3 finalRgb = mix(uBgColor, uBgColor + stormColor, clamp(uOpacity, 0.0, 1.0));
    float finalAlpha = uBgAlpha > 0.5 ? 1.0 : clamp(length(stormColor) * uOpacity, 0.0, 1.0);

    gl_FragColor = vec4(finalRgb, finalAlpha);
  }
`;

const LUMEA_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uCenterOffsetX;
  uniform float uIntensity;
  uniform vec3 uBgColor;
  uniform float uBgAlpha;
  uniform float uOpacity;
  uniform float uCursorStrength;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbmMist(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * valueNoise(p);
      p = m * p * 2.02 + vec2(13.7, -9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 res = max(uResolution, vec2(1.0));
    float aspect = res.x / res.y;

    // Aspect-corrected centered space
    vec2 uv = (vUv - 0.5) * 2.0;
    uv.x *= aspect;

    vec2 center = vec2(uCenterOffsetX * aspect, 0.0);
    vec2 p = uv - center;
    float t = uTime * 0.22;

    // Deep midnight sapphire-slate void base harmonizing with the lower site blue palette
    vec3 voidBase = mix(uBgColor, vec3(0.028, 0.052, 0.102), 0.68);

    // One soft overhead diagonal volumetric shaft of twilight-blue moonlight
    vec2 beamOrigin = vec2(0.14 + uPointer.x * 0.08 * uCursorStrength, 1.48);
    vec2 beamDir = normalize(vec2(-0.22, -0.975));
    vec2 rel = p - beamOrigin;
    float along = dot(rel, beamDir);
    float across = dot(rel, vec2(-beamDir.y, beamDir.x));

    float coneProgress = clamp(along / 2.65, 0.0, 1.0);
    float coneHalfWidth = mix(0.26, 1.18, coneProgress);
    float shaftCore = exp(-pow(across / max(0.18, coneHalfWidth * 0.62), 2.0));
    float shaftWide = exp(-pow(across / max(0.28, coneHalfWidth * 1.18), 2.0));
    float verticalFade = smoothstep(-0.15, 0.45, along) * smoothstep(3.15, 0.72, along);

    // Drifting cathedral mist inside the shaft
    float mistA = fbmMist(vec2(across * 2.1 + t * 0.18, along * 1.35 - t * 0.28));
    float mistB = fbmMist(vec2(p.x * 1.65 - t * 0.14, p.y * 1.55 - t * 0.22) + vec2(4.2, -3.1));
    float rayStriations = 0.78 + 0.22 * sin(across * 7.5 + mistA * 3.8);
    float mistDensity = mix(0.62, 1.24, mistA * 0.65 + mistB * 0.35);

    float beamVolume = (shaftCore * 0.62 + shaftWide * 0.38) * verticalFade * mistDensity * rayStriations;

    // Soft backlit sanctuary halo right behind the centered 3D RHT emblem
    float centerHalo = exp(-dot(p * vec2(0.84, 1.02), p * vec2(0.84, 1.02)) * 1.48);
    float centerMist = centerHalo * (0.74 + 0.26 * mistB);

    // Subtle counter-tilted sapphire-cobalt & champagne atmospheric scatter echoing the twin optical orbit rings
    vec2 upperArc = (p - vec2(-0.08, 0.46)) * vec2(0.52, 1.85);
    vec2 lowerArc = (p - vec2(0.08, -0.48)) * vec2(0.56, 1.92);
    float blueUpperGlow = exp(-dot(upperArc, upperArc) * 1.55) * (0.58 + 0.42 * mistA);
    float blueLowerGlow = exp(-dot(lowerArc, lowerArc) * 1.65) * (0.58 + 0.42 * mistB);
    float zenithWarmth = exp(-dot(p - vec2(0.24, 0.28), p - vec2(0.24, 0.28)) * 1.85) * 0.075;

    // Subtle pointer-reactive atmospheric whisper in the mist
    vec2 cursorPos = vec2(uPointer.x * aspect, uPointer.y);
    float cursorGlow = exp(-dot(uv - cursorPos, uv - cursorPos) * 5.2) * 0.045 * uCursorStrength;

    vec3 twilightBeam = vec3(0.46, 0.69, 0.99);
    vec3 iceMist = vec3(0.64, 0.82, 1.00);
    vec3 sapphireAura = vec3(0.20, 0.52, 0.98);
    vec3 champagneWhisper = vec3(0.86, 0.72, 0.50);

    vec3 atmos =
      twilightBeam * beamVolume * 0.40 +
      iceMist * centerMist * 0.23 +
      sapphireAura * (blueUpperGlow * 0.13 + blueLowerGlow * 0.115) +
      champagneWhisper * zenithWarmth +
      iceMist * cursorGlow;

    atmos *= clamp(uIntensity, 0.5, 1.6);

    // Deep midnight-blue corner vignette so flanks stay crisp for minimal typography
    float radialDist = length(vec2(uv.x / max(1.0, aspect), uv.y));
    float vignette = smoothstep(1.56, 0.24, radialDist);
    vec3 col = voidBase + atmos * mix(0.20, 1.0, vignette);

    // Filmic soft shoulder + ultra-fine darkroom grain to prevent 8-bit banding
    col = col / (1.0 + col * 0.22);
    float grain = (hash21(gl_FragCoord.xy + fract(uTime * 0.07) * 53.0) - 0.5) * 0.022;
    col = max(vec3(0.0), col + grain);

    // Gradual bottom-edge color mixing into the lower section surface (#0D0F14) with a whisper of center sapphire continuity
    float bottomMix = 1.0 - smoothstep(0.0, 0.24, vUv.y);
    float easedBottomMix = bottomMix * bottomMix * (3.0 - 2.0 * bottomMix);
    float seamCenterGlow = exp(-pow(uv.x / max(0.85, aspect * 0.62), 2.0)) * 0.024;
    vec3 lowerSurfaceTone = vec3(0.051, 0.059, 0.078) + vec3(0.24, 0.52, 0.96) * seamCenterGlow;
    col = mix(col, lowerSurfaceTone, easedBottomMix);

    vec3 finalRgb = mix(uBgColor, col, clamp(uOpacity, 0.0, 1.0));
    float finalAlpha = uBgAlpha > 0.5 ? 1.0 : clamp(uOpacity, 0.0, 1.0);
    gl_FragColor = vec4(finalRgb, finalAlpha);
  }
`;

const MIDNIGHT_FERN_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uCenterOffsetX;
  uniform float uIntensity;
  uniform vec3 uBgColor;
  uniform float uBgAlpha;
  uniform float uOpacity;
  uniform float uCursorStrength;
  uniform sampler2D uPortraitMap;
  uniform sampler2D uPortraitDepthMap;
  uniform float uPortraitLoaded;
  uniform float uPortraitAspect;
  uniform float uPortraitOpacity;
  uniform float uPortraitDepth;
  uniform vec2 uParallax;
  uniform vec3 uLogoTilt;
  uniform float uVelEnergy;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbmMist(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * valueNoise(p);
      p = m * p * 2.02 + vec2(11.3, -8.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 res = max(uResolution, vec2(1.0));
    float aspect = res.x / res.y;

    // Aspect-corrected centered space
    vec2 uv = (vUv - 0.5) * 2.0;
    uv.x *= aspect;

    vec2 center = vec2(uCenterOffsetX * aspect, 0.0);
    vec2 p = uv - center;
    float t = uTime * 0.20;

    // Exact 6-color Midnight Fern palette in normalized sRGB space
    vec3 obsidianFern = vec3(0.039, 0.078, 0.071);   // #0A1412
    vec3 midnightPine = vec3(0.090, 0.196, 0.180);   // #17322E
    vec3 deepFern     = vec3(0.153, 0.322, 0.294);   // #27524B
    vec3 canopySage   = vec3(0.302, 0.482, 0.451);   // #4D7B73
    vec3 mistedEuc    = vec3(0.561, 0.722, 0.682);   // #8FB8AE
    vec3 morningDew   = vec3(0.863, 0.922, 0.902);   // #DCEBE6

    // Organic deep obsidian-pine base depth
    float baseGrad = smoothstep(-1.15, 1.05, p.y * 0.52 - p.x * 0.24);
    vec3 voidBase = mix(uBgColor, mix(obsidianFern, midnightPine * 0.62, baseGrad), 0.82);

    // --- Static Zoomed Low-Opacity Hero Portrait (Positioned Upper-Right, Completely Still) ---
    if (uPortraitLoaded > 0.001 && uPortraitOpacity > 0.001) {
      float texAspect = max(0.5, uPortraitAspect);
      float wideFactor = smoothstep(0.72, 1.22, aspect);

      // Anchor founder's face precisely at the directed upper-right open sanctuary on desktop
      // (and smoothly recentered above the 3D logo on narrow mobile viewports)
      vec2 faceScreenTarget = vec2(mix(0.54, 0.815, wideFactor), mix(0.75, 0.745, wideFactor));
      vec2 faceTexAnchor = vec2(0.562, 0.785);

      // Tasteful static zoomed framing (~1.28x on desktop)
      float portraitZoom = mix(1.16, 1.28, wideFactor);

      // Aspect-corrected static cover mapping into texture UV space around the founder's face
      vec2 coverDelta = (vUv - faceScreenTarget) / portraitZoom;
      if (aspect > texAspect) {
        coverDelta.y *= texAspect / aspect;
      } else {
        coverDelta.x *= aspect / texAspect;
      }
      vec2 coverUv = faceTexAnchor + coverDelta;
      vec2 sampleUv = clamp(coverUv, 0.003, 0.997);
      float depthEst = texture2D(uPortraitDepthMap, sampleUv).r;

      // Smooth border feathering so zoomed edges melt seamlessly into Obsidian Fern
      float edgeFade =
        smoothstep(0.015, 0.16, coverUv.x) *
        smoothstep(0.985, 0.88, coverUv.x) *
        smoothstep(0.015, 0.12, coverUv.y) *
        smoothstep(0.992, 0.92, coverUv.y);

      vec3 portraitRaw = texture2D(uPortraitMap, sampleUv).rgb;

      // Subtle static optical background softness for far wall while keeping founder crisp
      float bgBlurWeight = smoothstep(0.52, 0.14, depthEst) * 0.44;
      if (bgBlurWeight > 0.01) {
        vec2 texel = vec2(0.0038, 0.0038 * texAspect);
        vec3 softSample = (
          texture2D(uPortraitMap, clamp(sampleUv + vec2(texel.x, texel.y), 0.003, 0.997)).rgb +
          texture2D(uPortraitMap, clamp(sampleUv + vec2(-texel.x, texel.y), 0.003, 0.997)).rgb +
          texture2D(uPortraitMap, clamp(sampleUv + vec2(texel.x, -texel.y), 0.003, 0.997)).rgb +
          texture2D(uPortraitMap, clamp(sampleUv + vec2(-texel.x, -texel.y), 0.003, 0.997)).rgb
        ) * 0.25;
        portraitRaw = mix(portraitRaw, softSample, bgBlurWeight);
      }

      // Harmonious Midnight Fern darkroom editorial grading (retains natural subject clarity)
      float luma = dot(portraitRaw, vec3(0.299, 0.587, 0.114));
      float sculptedLuma = smoothstep(0.04, 0.94, luma);
      vec3 fernDuotone = mix(
        mix(obsidianFern, deepFern, smoothstep(0.0, 0.48, sculptedLuma)),
        mix(canopySage, morningDew, smoothstep(0.45, 1.0, sculptedLuma)),
        smoothstep(0.32, 0.88, sculptedLuma)
      );
      vec3 gradedPortrait = mix(fernDuotone, portraitRaw * vec3(0.86, 0.98, 0.94), 0.34);

      // Soft static architectural vignette centered on the founder while keeping left typography pristine
      vec2 subjectFocusCenter = vec2(mix(0.54, 0.78, wideFactor), 0.56);
      float radialMask = smoothstep(1.12, 0.16, length(vec2((vUv.x - subjectFocusCenter.x) * 1.32, (vUv.y - subjectFocusCenter.y) * 1.12)));
      float topLeftGuard = smoothstep(0.26, 0.76, length(vec2((vUv.x - 0.16) * 1.35, (vUv.y - 0.84) * 1.25)));
      float subjectBoost = mix(0.36, 1.28, smoothstep(0.28, 0.86, depthEst));

      float effectiveAlpha =
        uPortraitOpacity *
        uPortraitLoaded *
        edgeFade *
        mix(0.12, 1.0, radialMask) *
        mix(0.38, 1.0, topLeftGuard) *
        subjectBoost;

      voidBase = mix(voidBase, gradedPortrait, clamp(effectiveAlpha, 0.0, 0.34));
    }

    // Diagonal upper-left botanical sunlight shaft through forest mist (synchronized with hover parallax)
    vec2 beamOrigin = vec2(-0.72 * aspect * 0.55 + uParallax.x * 0.14 * uCursorStrength, 1.44 + uParallax.y * 0.05);
    vec2 beamDir = normalize(vec2(0.42 - uParallax.x * 0.045, -0.907));
    vec2 rel = p - beamOrigin;
    float along = dot(rel, beamDir);
    float across = dot(rel, vec2(-beamDir.y, beamDir.x));

    float coneProgress = clamp(along / 2.95, 0.0, 1.0);
    float coneHalfWidth = mix(0.28, 1.32, coneProgress);
    float shaftCore = exp(-pow(across / max(0.20, coneHalfWidth * 0.58), 2.0));
    float shaftWide = exp(-pow(across / max(0.30, coneHalfWidth * 1.18), 2.0));
    float verticalFade = smoothstep(-0.12, 0.42, along) * smoothstep(3.35, 0.80, along);

    // Slow layered forest mist drifting quietly across the diagonal light
    float mistA = fbmMist(vec2(across * 1.85 + t * 0.14 - uParallax.x * 0.12, along * 1.25 - t * 0.22));
    float mistB = fbmMist(vec2(p.x * 1.55 - t * 0.12 + uParallax.x * 0.09, p.y * 1.45 - t * 0.18 + uParallax.y * 0.06) + vec2(3.8, -2.6));
    float rayStriations = 0.76 + 0.24 * sin(across * 6.8 + mistA * 3.6);
    float mistDensity = mix(0.58, 1.24, mistA * 0.62 + mistB * 0.38);

    float beamVolume = (shaftCore * 0.58 + shaftWide * 0.42) * verticalFade * mistDensity * rayStriations;

    // Luminous canopy sanctuary halo behind the centered 3D RHT emblem for sculptural separation
    vec2 haloCenter = p - vec2(uParallax.x * 0.09, uParallax.y * 0.055);
    float centerHalo = exp(-dot(haloCenter * vec2(0.82, 0.98), haloCenter * vec2(0.82, 0.98)) * 1.38);
    float centerMist = centerHalo * (0.72 + 0.28 * mistB);
    float tightCoreGlow = exp(-dot(haloCenter * vec2(1.15, 1.15), haloCenter * vec2(1.15, 1.15)) * 2.15);

    // Subtle counter-tilted eucalyptus atmospheric bands echoing the twin 3D orbital rings
    vec2 upperArc = (haloCenter - vec2(-0.08, 0.46)) * vec2(0.50, 1.82);
    vec2 lowerArc = (haloCenter - vec2(0.08, -0.48)) * vec2(0.54, 1.88);
    float upperGlow = exp(-dot(upperArc, upperArc) * 1.50) * (0.58 + 0.42 * mistA);
    float lowerGlow = exp(-dot(lowerArc, lowerArc) * 1.60) * (0.58 + 0.42 * mistB);

    // Gentle cursor-reactive morning dew whisper in the mist
    vec2 cursorPos = vec2(uParallax.x * aspect, uParallax.y);
    float cursorGlow = exp(-dot(uv - cursorPos, uv - cursorPos) * 4.6) * (0.055 + 0.025 * uVelEnergy) * uCursorStrength;

    vec3 atmos =
      mix(canopySage, morningDew, 0.42) * beamVolume * 0.36 +
      mix(deepFern, mistedEuc, 0.48) * centerMist * 0.34 +
      mistedEuc * tightCoreGlow * 0.11 +
      canopySage * (upperGlow * 0.15 + lowerGlow * 0.13) +
      morningDew * cursorGlow;

    atmos *= clamp(uIntensity, 0.5, 1.6);

    // Deep obsidian-fern perimeter vignette keeping top-left typography and bottom-right CTAs effortless to read
    float radialDist = length(vec2(uv.x / max(1.0, aspect), uv.y));
    float vignette = smoothstep(1.58, 0.22, radialDist);
    vec3 col = voidBase + atmos * mix(0.24, 1.0, vignette);

    // Filmic soft shoulder + ultra-fine darkroom grain to prevent 8-bit color banding
    col = col / (1.0 + col * 0.20);
    float grain = (hash21(gl_FragCoord.xy + fract(uTime * 0.07) * 53.0) - 0.5) * 0.020;
    col = max(vec3(0.0), col + grain);

    // Clean lower-edge transition into Obsidian Fern (#0A1412)
    float bottomMix = 1.0 - smoothstep(0.0, 0.20, vUv.y);
    float easedBottomMix = bottomMix * bottomMix * (3.0 - 2.0 * bottomMix);
    float seamCenterGlow = exp(-pow(uv.x / max(0.85, aspect * 0.62), 2.0)) * 0.022;
    vec3 lowerSurfaceTone = obsidianFern + canopySage * seamCenterGlow;
    col = mix(col, lowerSurfaceTone, easedBottomMix);

    vec3 finalRgb = mix(uBgColor, col, clamp(uOpacity, 0.0, 1.0));
    float finalAlpha = uBgAlpha > 0.5 ? 1.0 : clamp(uOpacity, 0.0, 1.0);
    gl_FragColor = vec4(finalRgb, finalAlpha);
  }
`;

export const NeuralFlash: React.FC<NeuralFlashProps> = ({
  speed = 0.6,
  iterations = 12,
  scale = 1,
  radius = 0.9,
  edgeSoftness = 1,
  intensity = 1.1,
  contrast = 2,
  flicker = 0.6,
  complexity = 1,
  turbulence = 2,
  twist = 0,
  density = 1.5,
  color = '#475eff',
  hotColor = '#ffffff',
  backgroundColor = '#07080a',
  opacity = 1,
  cursorInteraction = true,
  cursorStrength = 0.5,
  paused = false,
  dpr = 1.25,
  centerOffsetX = 0,
  showRhtLogo3D = false,
  atmosphere = 'neural',
  backgroundPortraitUrl,
  backgroundPortraitOpacity = 0.19,
  backgroundPortraitDepth = 0.042,
  className = '',
  children,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const logoStageRef = useRef<RhtLogo3DStage | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const propsRef = useRef({
    speed,
    iterations,
    scale,
    radius,
    edgeSoftness,
    intensity,
    contrast,
    flicker,
    complexity,
    turbulence,
    twist,
    density,
    color,
    hotColor,
    backgroundColor,
    opacity,
    cursorInteraction,
    cursorStrength,
    paused,
    dpr,
    centerOffsetX,
    showRhtLogo3D,
    atmosphere,
    backgroundPortraitUrl,
    backgroundPortraitOpacity,
    backgroundPortraitDepth,
  });

  propsRef.current = {
    speed,
    iterations,
    scale,
    radius,
    edgeSoftness,
    intensity,
    contrast,
    flicker,
    complexity,
    turbulence,
    twist,
    density,
    color,
    hotColor,
    backgroundColor,
    opacity,
    cursorInteraction,
    cursorStrength,
    paused,
    dpr,
    centerOffsetX,
    showRhtLogo3D,
    atmosphere,
    backgroundPortraitUrl,
    backgroundPortraitOpacity,
    backgroundPortraitDepth,
  };

  useEffect(() => {
    const host = canvasHostRef.current;
    const root = containerRef.current;
    if (!host || !root) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: propsRef.current.backgroundColor === 'transparent',
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    const pixelRatio = isSoftwareGl
      ? 1
      : Math.min(window.devicePixelRatio || 1, Math.max(0.5, propsRef.current.dpr));
    renderer.setPixelRatio(pixelRatio);

    let currentWidth = root.clientWidth || 1280;
    let currentHeight = root.clientHeight || 720;
    renderer.setSize(currentWidth, currentHeight, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const isTransparentBg = propsRef.current.backgroundColor === 'transparent';
    const bgColor = new THREE.Color(isTransparentBg ? '#000000' : propsRef.current.backgroundColor);

    // 1x1 dark placeholder & synthesized 160x90 linear depth-map texture for 2.5D POM portrait parallax
    const placeholderTex = new THREE.DataTexture(new Uint8Array([10, 20, 18, 255]), 1, 1, THREE.RGBAFormat);
    placeholderTex.needsUpdate = true;

    const depthW = 160;
    const depthH = 90;
    const depthTex = new THREE.DataTexture(
      buildPortraitDepthBuffer(depthW, depthH),
      depthW,
      depthH,
      THREE.RGBAFormat
    );
    depthTex.minFilter = THREE.LinearFilter;
    depthTex.magFilter = THREE.LinearFilter;
    depthTex.wrapS = THREE.ClampToEdgeWrapping;
    depthTex.wrapT = THREE.ClampToEdgeWrapping;
    depthTex.generateMipmaps = false;
    depthTex.needsUpdate = true;

    let loadedPortraitTex: THREE.Texture | null = null;
    let portraitReadyFlag = false;
    let portraitFadeCurrent = 0;

    const uniforms = {
      uTime: { value: 2.4 },
      uResolution: { value: new THREE.Vector2(currentWidth * pixelRatio, currentHeight * pixelRatio) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uCenterOffsetX: { value: propsRef.current.centerOffsetX },
      uIterations: { value: Math.max(2, Math.min(24, Math.round(propsRef.current.iterations))) },
      uScale: { value: propsRef.current.scale },
      uRadius: { value: propsRef.current.radius },
      uEdgeSoftness: { value: propsRef.current.edgeSoftness },
      uIntensity: { value: propsRef.current.intensity },
      uContrast: { value: propsRef.current.contrast },
      uFlicker: { value: propsRef.current.flicker },
      uComplexity: { value: propsRef.current.complexity },
      uTurbulence: { value: propsRef.current.turbulence },
      uTwist: { value: propsRef.current.twist },
      uDensity: { value: propsRef.current.density },
      uColor: { value: new THREE.Color(propsRef.current.color) },
      uHotColor: { value: new THREE.Color(propsRef.current.hotColor) },
      uBgColor: { value: bgColor },
      uBgAlpha: { value: isTransparentBg ? 0.0 : 1.0 },
      uOpacity: { value: propsRef.current.opacity },
      uCursorStrength: { value: propsRef.current.cursorInteraction ? propsRef.current.cursorStrength : 0.0 },
      uPortraitMap: { value: placeholderTex as THREE.Texture },
      uPortraitDepthMap: { value: depthTex },
      uPortraitLoaded: { value: 0.0 },
      uPortraitAspect: { value: 16 / 9 },
      uPortraitOpacity: { value: propsRef.current.backgroundPortraitOpacity },
      uPortraitDepth: { value: propsRef.current.backgroundPortraitDepth },
      uParallax: { value: new THREE.Vector2(0, 0) },
      uLogoTilt: { value: new THREE.Vector3(0, 0, 0) },
      uVelEnergy: { value: 0.0 },
    };

    const portraitUrl = propsRef.current.backgroundPortraitUrl;
    if (portraitUrl && propsRef.current.atmosphere === 'midnight-fern') {
      const loader = new THREE.TextureLoader();
      loader.load(
        portraitUrl,
        (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          // Shader operates directly in sRGB space matching the Midnight Fern palette
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.generateMipmaps = false;
          tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
          tex.needsUpdate = true;

          loadedPortraitTex = tex;
          uniforms.uPortraitMap.value = tex;
          const img = tex.image as { naturalWidth?: number; naturalHeight?: number; width?: number; height?: number } | undefined;
          const nw = img?.naturalWidth || img?.width || 16;
          const nh = img?.naturalHeight || img?.height || 9;
          uniforms.uPortraitAspect.value = nw / Math.max(1, nh);
          portraitReadyFlag = true;
          host.dataset.rhtPortraitReady = 'true';
        },
        undefined,
        () => {
          host.dataset.rhtPortraitReady = 'error';
        }
      );
    }

    const geometry = new THREE.PlaneGeometry(2, 2);
    const activeAtmosphere = propsRef.current.atmosphere;
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader:
        activeAtmosphere === 'midnight-fern'
          ? MIDNIGHT_FERN_FRAGMENT_SHADER
          : activeAtmosphere === 'lumea'
            ? LUMEA_FRAGMENT_SHADER
            : FRAGMENT_SHADER,
      transparent: isTransparentBg,
      depthTest: false,
      depthWrite: false,
    });

    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    let logoStage: RhtLogo3DStage | null = null;
    if (propsRef.current.showRhtLogo3D) {
      try {
        renderer.autoClear = false;
        logoStage = createRhtLogo3DStage(
          renderer,
          isSoftwareGl,
          currentWidth,
          currentHeight,
          activeAtmosphere
        );
        logoStageRef.current = logoStage;
        host.dataset.rhtLogoReady = 'true';
        host.dataset.rhtLogoParts = String(logoStage.partCount);
        host.dataset.rhtAtmosphere = activeAtmosphere;
      } catch {
        logoStage = null;
        renderer.autoClear = true;
      }
    }

    if (!isSoftwareGl) {
      try {
        renderer.compile(scene, camera);
        if (logoStage) {
          renderer.compile(logoStage.scene, logoStage.camera);
        }
      } catch {
        // Defer compilation safely to first frame
      }
    }

    const pointerTarget = new THREE.Vector2(0, 0);
    const pointerCurrent = new THREE.Vector2(0, 0);
    let hoverSpringState = createInitialHoverSpringState();

    let activePointerId: number | null = null;
    let lastDragX = 0;
    let lastDragY = 0;
    let lastDragTime = 0;
    let lastActivityMs = performance.now();
    let lastMoveX = Number.NaN;
    let lastMoveY = Number.NaN;

    const markActivity = () => {
      lastActivityMs = performance.now();
    };

    if (logoStage) {
      root.style.cursor = 'grab';
      root.style.touchAction = 'pan-y';
      host.dataset.rhtDragging = 'false';
      host.dataset.rhtYaw = '0';
    }

    const onPointerDown = (e: PointerEvent) => {
      if (!logoStage) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('a, button, input, select, textarea')) return;
      e.preventDefault();
      markActivity();
      activePointerId = e.pointerId;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      lastDragTime = performance.now();
      if (propsRef.current.cursorInteraction) {
        const rect = root.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
          pointerTarget.set(
            Math.max(-1, Math.min(1, nx)),
            Math.max(-1, Math.min(1, ny))
          );
        }
      }
      try {
        root.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors on synthetic browser events
      }
      logoStage.beginDrag();
      root.style.cursor = 'grabbing';
      host.dataset.rhtDragging = 'true';
    };

    const onPointerMove = (e: PointerEvent) => {
      const movedEnough =
        Number.isNaN(lastMoveX) ||
        Math.hypot(e.clientX - lastMoveX, e.clientY - lastMoveY) >= 2;
      if (movedEnough) {
        lastMoveX = e.clientX;
        lastMoveY = e.clientY;
        markActivity();
      }

      if (logoStage && activePointerId !== null && e.pointerId === activePointerId) {
        const now = performance.now();
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        const dtDrag = Math.max(0.008, (now - lastDragTime) / 1000);
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        lastDragTime = now;
        markActivity();
        logoStage.dragBy(dx, dy, dtDrag);
        if (prefersReducedMotion) {
          logoStage.update({
            elapsedSec: elapsed,
            dtSec: dtDrag,
            pointerX: pointerCurrent.x,
            pointerY: pointerCurrent.y,
            viewportWidth: currentWidth,
            viewportHeight: currentHeight,
            centerOffsetX: propsRef.current.centerOffsetX,
            prefersReducedMotion,
            idleSec: 0,
          });
          renderer.clear();
          renderer.render(scene, camera);
          renderer.clearDepth();
          renderer.render(logoStage.scene, logoStage.camera);
          host.dataset.rhtYaw = String(logoStage.getTelemetry().yawDeg);
        }
      }

      if (!propsRef.current.cursorInteraction) return;
      const rect = root.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointerTarget.set(
        Math.max(-1, Math.min(1, nx)),
        Math.max(-1, Math.min(1, ny))
      );
    };

    const finishDrag = (e?: PointerEvent) => {
      if (!logoStage || activePointerId === null) return;
      if (e && e.pointerId !== activePointerId) return;
      try {
        root.releasePointerCapture(activePointerId);
      } catch {
        // Already released
      }
      activePointerId = null;
      if (e && propsRef.current.cursorInteraction) {
        lastMoveX = e.clientX;
        lastMoveY = e.clientY;
        const rect = root.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
          pointerTarget.set(
            Math.max(-1, Math.min(1, nx)),
            Math.max(-1, Math.min(1, ny))
          );
        }
      }
      markActivity();
      logoStage.endDrag();
      root.style.cursor = 'grab';
      host.dataset.rhtDragging = 'false';
    };

    const onDoubleClick = () => {
      if (!logoStage) return;
      markActivity();
      logoStage.resetOrientation();
    };

    const onPointerLeave = () => {
      pointerTarget.set(0, 0);
    };

    const onScrollActivity = () => {
      markActivity();
    };

    root.addEventListener('pointerdown', onPointerDown);
    root.addEventListener('dblclick', onDoubleClick);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', finishDrag, { passive: true });
    window.addEventListener('pointercancel', finishDrag, { passive: true });
    window.addEventListener('scroll', onScrollActivity, { passive: true });
    window.addEventListener('wheel', onScrollActivity, { passive: true });
    root.addEventListener('lostpointercapture', finishDrag, { passive: true });
    root.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const syncSize = () => {
      const w = Math.max(1, root.clientWidth || 1280);
      const h = Math.max(1, root.clientHeight || 720);
      currentWidth = w;
      currentHeight = h;
      const pr = isSoftwareGl
        ? 1
        : Math.min(window.devicePixelRatio || 1, Math.max(0.5, propsRef.current.dpr));
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w * pr, h * pr);
      logoStage?.resize(w, h);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    resizeObserver?.observe(root);
    window.addEventListener('resize', syncSize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    let disposed = false;
    let frameId = 0;
    let lastNow = performance.now();
    let elapsed = 2.4;

    const syncUniforms = () => {
      const p = propsRef.current;
      uniforms.uCenterOffsetX.value = p.centerOffsetX;
      uniforms.uIterations.value = Math.max(2, Math.min(24, Math.round(p.iterations)));
      uniforms.uScale.value = p.scale;
      uniforms.uRadius.value = p.radius;
      uniforms.uEdgeSoftness.value = p.edgeSoftness;
      uniforms.uIntensity.value = p.intensity;
      uniforms.uContrast.value = p.contrast;
      uniforms.uFlicker.value = p.flicker;
      uniforms.uComplexity.value = p.complexity;
      uniforms.uTurbulence.value = p.turbulence;
      uniforms.uTwist.value = p.twist;
      uniforms.uDensity.value = p.density;
      uniforms.uColor.value.set(p.color);
      uniforms.uHotColor.value.set(p.hotColor);
      if (p.backgroundColor !== 'transparent') {
        uniforms.uBgColor.value.set(p.backgroundColor);
        uniforms.uBgAlpha.value = 1.0;
      } else {
        uniforms.uBgAlpha.value = 0.0;
      }
      uniforms.uOpacity.value = p.opacity;
      uniforms.uCursorStrength.value = p.cursorInteraction ? p.cursorStrength : 0.0;
      uniforms.uPortraitOpacity.value = p.backgroundPortraitOpacity;
      uniforms.uPortraitDepth.value = p.backgroundPortraitDepth;
    };

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext | null;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;

      syncUniforms();

      if (!propsRef.current.paused && !prefersReducedMotion) {
        elapsed += dt * propsRef.current.speed;
      }
      uniforms.uTime.value = elapsed;

      // Smooth fade-in once the background portrait image finishes loading
      if (portraitReadyFlag && portraitFadeCurrent < 1) {
        portraitFadeCurrent = prefersReducedMotion
          ? 1
          : Math.min(1, portraitFadeCurrent + Math.max(0.06, dt * 2.2));
        uniforms.uPortraitLoaded.value = portraitFadeCurrent;
      }

      const idleSec = activePointerId !== null ? 0 : Math.max(0, (now - lastActivityMs) / 1000);
      const isFrontRest = activePointerId === null && idleSec >= ORBIT_IDLE_RESET_SEC;
      if (isFrontRest) {
        pointerTarget.set(0, 0);
      }

      // Critically-damped spring rig driving true 3D cursor look-at and smooth drag handoff
      const hoverSync = stepSyncedHoverRig(hoverSpringState, {
        targetX: propsRef.current.cursorInteraction ? pointerTarget.x : 0,
        targetY: propsRef.current.cursorInteraction ? pointerTarget.y : 0,
        dtSec: dt,
        isDragging: activePointerId !== null,
        isFrontRest,
        prefersReducedMotion,
        aspectRatio: currentWidth / Math.max(1, currentHeight),
      });
      hoverSpringState = hoverSync.nextState;

      pointerCurrent.set(hoverSync.portraitParallaxX, hoverSync.portraitParallaxY);
      uniforms.uPointer.value.copy(pointerCurrent);
      uniforms.uParallax.value.set(hoverSync.portraitParallaxX, hoverSync.portraitParallaxY);
      uniforms.uLogoTilt.value.set(
        hoverSync.portraitTiltYaw,
        hoverSync.portraitTiltPitch,
        hoverSync.portraitTiltRoll
      );
      uniforms.uVelEnergy.value = hoverSync.velocityEnergy;

      try {
        if (logoStage) {
          logoStage.update({
            elapsedSec: elapsed,
            dtSec: dt,
            pointerX: pointerCurrent.x,
            pointerY: pointerCurrent.y,
            viewportWidth: currentWidth,
            viewportHeight: currentHeight,
            centerOffsetX: propsRef.current.centerOffsetX,
            prefersReducedMotion,
            idleSec,
            hoverSync,
          });
          if (host) {
            const telemetry = logoStage.getTelemetry();
            host.dataset.rhtYaw = String(telemetry.yawDeg);
            host.dataset.rhtPitch = String(telemetry.pitchDeg);
            host.dataset.rhtRoll = String(telemetry.rollDeg);
            host.dataset.rhtFrontAligned = String(telemetry.frontAligned);
            host.dataset.rhtHoverX = String(Math.round(hoverSync.portraitParallaxX * 1000) / 1000);
            host.dataset.rhtHoverY = String(Math.round(hoverSync.portraitParallaxY * 1000) / 1000);
          }
          renderer.clear();
          renderer.render(scene, camera);
          renderer.clearDepth();
          renderer.render(logoStage.scene, logoStage.camera);
        } else {
          renderer.render(scene, camera);
        }
      } catch {
        disposed = true;
        setWebglUnavailable(true);
        return;
      }

      if (prefersReducedMotion) return;

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncSize);
      root.removeEventListener('pointerdown', onPointerDown);
      root.removeEventListener('dblclick', onDoubleClick);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      window.removeEventListener('scroll', onScrollActivity);
      window.removeEventListener('wheel', onScrollActivity);
      root.removeEventListener('lostpointercapture', finishDrag);
      root.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      logoStageRef.current = null;
      logoStage?.dispose();
      loadedPortraitTex?.dispose();
      depthTex.dispose();
      placeholderTex.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden ${className}`}
      style={{
        backgroundColor: backgroundColor === 'transparent' ? 'transparent' : backgroundColor,
      }}
    >
      {webglUnavailable ? (
        <div
          data-testid="neural-flash-fallback"
          className="w-full h-full flex items-center justify-center"
          style={{
            background: `radial-gradient(circle at ${50 + centerOffsetX * 50}% 50%, ${color}44 0%, ${color}18 32%, ${
              backgroundColor === 'transparent' ? '#07080a' : backgroundColor
            } 70%)`,
          }}
        />
      ) : (
        <div
          ref={canvasHostRef}
          data-testid="neural-flash-canvas"
          className="w-full h-full"
          aria-hidden="true"
        />
      )}
      {children}
    </div>
  );
};

export default NeuralFlash;
