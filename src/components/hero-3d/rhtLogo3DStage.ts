import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  HEX_SHIELD_STATIONS,
  ORBIT_IDLE_RESET_SEC,
  RHT_MONOGRAM_CONTOURS,
  Vec2,
  FacetedMeshData,
  OrbitDragState,
  applyOrbitDragDelta,
  beginOrbitDrag,
  buildFacetedHexShieldMeshData,
  buildOuterVChevronMeshData,
  computeLumeaOrbitRingSpecs,
  computeRhtLogoPose,
  createInitialOrbitDragState,
  endOrbitDrag,
  resetOrbitStateToDefault,
  shouldAutoResetOrbit,
} from './rhtLogoGeometry';
import type { SyncedHoverFrame } from './portraitDepthField';

export type RhtAtmosphereMode = 'neural' | 'lumea' | 'midnight-fern';

export interface RhtLogo3DStage {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  partCount: number;
  resize: (width: number, height: number) => void;
  beginDrag: () => void;
  dragBy: (deltaPxX: number, deltaPxY: number, dtSec: number) => void;
  endDrag: () => void;
  resetOrientation: () => void;
  getTelemetry: () => {
    yawDeg: number;
    pitchDeg: number;
    rollDeg: number;
    isDragging: boolean;
    frontAligned: boolean;
  };
  update: (params: {
    elapsedSec: number;
    dtSec: number;
    pointerX: number;
    pointerY: number;
    viewportWidth: number;
    viewportHeight: number;
    centerOffsetX: number;
    prefersReducedMotion: boolean;
    idleSec?: number;
    hoverSync?: SyncedHoverFrame;
  }) => void;
  dispose: () => void;
}

function createShapeFromPoints(points: readonly Vec2[]): THREE.Shape {
  const shape = new THREE.Shape();
  if (points.length === 0) return shape;
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();
  return shape;
}

function createHolePath(points: readonly Vec2[]): THREE.Path {
  const path = new THREE.Path();
  if (points.length === 0) return path;
  path.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    path.lineTo(points[i][0], points[i][1]);
  }
  path.closePath();
  return path;
}

function buildBufferGeometryFromFacetedData(data: FacetedMeshData): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(data.colors, 3));
  const vertexCount = data.positions.length / 3;
  const uvs = new Float32Array(vertexCount * 2);
  for (let i = 0; i < vertexCount; i++) {
    uvs[i * 2] = data.positions[i * 3] * 0.5 + 0.5;
    uvs[i * 2 + 1] = data.positions[i * 3 + 1] * 0.5 + 0.5;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * High-resolution 512x512 procedural hairline brushed-titanium micro-grain map
 * (linear data map for bumpMap / roughnessMap).
 */
function createBrushedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#828282';
    ctx.fillRect(0, 0, 512, 512);

    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Ultra-fine machined horizontal satin grain
    for (let y = 0; y < 512; y++) {
      const shade = Math.floor(118 + rand() * 34);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 512, 1);
    }

    for (let i = 0; i < 850; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const len = 45 + rand() * 240;
      const bright = rand() > 0.5 ? 202 + Math.floor(rand() * 44) : 72 + Math.floor(rand() * 38);
      ctx.fillStyle = `rgba(${bright},${bright},${bright},0.22)`;
      ctx.fillRect(x, y, len, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.4, 2.4);
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural fine diagonal anodized micro-carbon texture for the recessed core.
 */
function createAnodizedCarbonTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(128, 128);
    let seed = 9001;
    const rand = () => {
      seed = (seed * 48271) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const i = (y * 128 + x) * 4;
        const weave = ((x + y) & 7) < 4 ? 14 : -14;
        const v = Math.max(40, Math.min(220, Math.floor(120 + weave + (rand() - 0.5) * 32)));
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft radial depth shadow plane kept fixed on the anchor behind the spinning shield.
 */
function createRadialDepthShadowTexture(isMidnightFern: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
    if (isMidnightFern) {
      grad.addColorStop(0.0, 'rgba(4, 12, 10, 0.72)');
      grad.addColorStop(0.45, 'rgba(10, 20, 18, 0.42)');
      grad.addColorStop(0.75, 'rgba(16, 36, 32, 0.14)');
      grad.addColorStop(1.0, 'rgba(10, 20, 18, 0.0)');
    } else {
      grad.addColorStop(0.0, 'rgba(4, 9, 18, 0.66)');
      grad.addColorStop(0.45, 'rgba(6, 13, 26, 0.36)');
      grad.addColorStop(0.75, 'rgba(8, 18, 36, 0.10)');
      grad.addColorStop(1.0, 'rgba(8, 18, 36, 0.0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft glowing circular sprite for delicate orbiting luxury micro-motes.
 */
function createMoteSpriteTexture(isMidnightFern: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
    if (isMidnightFern) {
      grad.addColorStop(0.0, 'rgba(240, 250, 247, 1.0)');
      grad.addColorStop(0.32, 'rgba(220, 235, 230, 0.58)');
      grad.addColorStop(0.72, 'rgba(143, 184, 174, 0.14)');
      grad.addColorStop(1.0, 'rgba(77, 123, 115, 0.0)');
    } else {
      grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
      grad.addColorStop(0.32, 'rgba(235, 245, 255, 0.55)');
      grad.addColorStop(0.72, 'rgba(180, 215, 255, 0.12)');
      grad.addColorStop(1.0, 'rgba(180, 215, 255, 0.0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates the ultra-sleek, double-sided, 360°-inspectable Three.js PBR scene
 * for the sculpted RHT Ventures shield emblem framed by twin counter-tilted
 * architectural optical light rings.
 */
export function createRhtLogo3DStage(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
  initialWidth: number,
  initialHeight: number,
  atmosphere: RhtAtmosphereMode = 'neural'
): RhtLogo3DStage {
  const isMidnightFern = atmosphere === 'midnight-fern';
  const isLumea = atmosphere === 'lumea' || isMidnightFern;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    33,
    Math.max(0.45, initialWidth / Math.max(1, initialHeight)),
    0.1,
    35
  );
  camera.position.set(0, 0, isLumea ? 7.45 : 7.6);
  camera.lookAt(0, 0, 0);

  // Mandatory RoomEnvironment PMREM studio reflections on EVERY device (including software WebGL)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRoom = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(envRoom, 0.04);
  scene.environment = envRenderTarget.texture;
  envRoom.dispose();
  pmremGenerator.dispose();

  const maxAnisotropy = isSoftwareGl ? 1 : renderer.capabilities.getMaxAnisotropy();
  const brushedMetalTex = createBrushedMetalTexture(maxAnisotropy);
  const anodizedCarbonTex = createAnodizedCarbonTexture(maxAnisotropy);
  const depthShadowTex = createRadialDepthShadowTexture(isMidnightFern);
  const moteSpriteTex = createMoteSpriteTexture(isMidnightFern);

  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [];
  const texturesToDispose: THREE.Texture[] = [
    brushedMetalTex,
    anodizedCarbonTex,
    depthShadowTex,
    moteSpriteTex,
  ];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometriesToDispose.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materialsToDispose.push(m);
    return m;
  };

  // --- Balanced 360° Luxury Studio Lighting Rig (Arctic Harbor Emblem Polish inside Midnight Fern Ambiance) ---
  const hemiLight = new THREE.HemisphereLight(
    isMidnightFern ? 0xe8eff3 : isLumea ? 0xd2e5ff : 0xbcdbff,
    isMidnightFern ? 0x08131f : isLumea ? 0x0b1222 : 0x13161e,
    isMidnightFern ? 1.38 : isLumea ? 1.28 : 1.25
  );
  scene.add(hemiLight);

  // Crisp glacial-daylight key light illuminating the Arctic Harbor facets & brushed platinum RHT
  const frontKeyLight = new THREE.DirectionalLight(
    isMidnightFern ? 0xf6fafc : isLumea ? 0xfff5e6 : 0xfff4e3,
    isMidnightFern ? 3.35 : isLumea ? 3.25 : 2.95
  );
  frontKeyLight.position.set(isMidnightFern ? -2.8 : isLumea ? -2.4 : -3.2, isLumea ? 5.2 : 4.5, 5.4);
  scene.add(frontKeyLight);

  // Balanced cool frost-blue rear rim light so 90° profile & 180° back views gleam equally
  const rearKeyLight = new THREE.DirectionalLight(
    isMidnightFern ? 0xa9bdc9 : isLumea ? 0x9ecaff : 0xd2e6ff,
    isMidnightFern ? 2.75 : isLumea ? 2.65 : 2.35
  );
  rearKeyLight.position.set(3.6, 3.4, -4.6);
  scene.add(rearKeyLight);

  // Sculpted edge-catching accent lights calibrated to Arctic Harbor (subtle dawn gold + fjord steel blue + frost)
  const warmAccentLight = new THREE.PointLight(
    isMidnightFern ? 0xd8bc92 : isLumea ? 0xe6c38c : 0xff9b42,
    isMidnightFern ? 1.85 : isLumea ? 1.75 : 1.55,
    13
  );
  warmAccentLight.position.set(isLumea ? 1.9 : 2.7, isLumea ? 1.85 : 1.5, isLumea ? 2.1 : 2.5);
  scene.add(warmAccentLight);

  const cobaltAccentLight = new THREE.PointLight(
    isMidnightFern ? 0x5f7f98 : isLumea ? 0x3b86ff : 0x3a86ff,
    isMidnightFern ? 2.35 : isLumea ? 2.35 : 1.7,
    13
  );
  cobaltAccentLight.position.set(isLumea ? -2.0 : -2.8, isLumea ? -1.75 : 2.0, isLumea ? 2.0 : 2.2);
  scene.add(cobaltAccentLight);

  const tealUnderLight = new THREE.PointLight(
    isMidnightFern ? 0xa9bdc9 : isLumea ? 0x38c7e0 : 0x22cbd2,
    isMidnightFern ? 1.35 : isLumea ? 1.15 : 1.25,
    10
  );
  tealUnderLight.position.set(1.65, -2.15, 2.1);
  scene.add(tealUnderLight);

  // Overhead studio softbox for smooth elongated highlights across brushed titanium (GPU only)
  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const frontSoftbox = new THREE.RectAreaLight(
      isMidnightFern ? 0xf2f7fa : 0xfffaf2,
      isMidnightFern ? 2.85 : 2.7,
      5.6,
      2.1
    );
    frontSoftbox.position.set(-1.3, 3.9, 4.4);
    frontSoftbox.lookAt(0.25, 0, 0);
    scene.add(frontSoftbox);
  }

  // --- Ultra-Premium Calibrated PBR Materials (Arctic Harbor Sculpted Jewel Shield) ---
  // 1. High-gloss automotive clearcoat jewel-faceted shield
  const facetedShieldMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      flatShading: true,
      metalness: isMidnightFern ? 0.34 : 0.28,
      roughness: isMidnightFern ? 0.22 : 0.25,
      clearcoat: isMidnightFern ? 0.94 : 0.9,
      clearcoatRoughness: isMidnightFern ? 0.08 : 0.1,
      envMapIntensity: isMidnightFern ? 1.24 : 1.1,
    })
  );

  // 2. Razor-crisp diamond-cut facet crest highlights (Arctic Ice #E8EFF3)
  const facetEdgeMat = trackMat(
    new THREE.LineBasicMaterial({
      color: isMidnightFern ? 0xe8eff3 : 0xe6f3ff,
      transparent: true,
      opacity: isMidnightFern ? 0.28 : 0.22,
    })
  );

  // 3. Slim matte anodized deep Arctic midnight core plate (#08131F)
  const anodizedCoreMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isMidnightFern ? 0x08131f : 0x0f131a,
      metalness: isMidnightFern ? 0.28 : 0.36,
      roughness: isMidnightFern ? 0.84 : 0.78,
      bumpMap: anodizedCarbonTex,
      bumpScale: 0.008,
      envMapIntensity: isMidnightFern ? 0.42 : 0.65,
    })
  );

  // 4. Precision-milled satin Arctic slate inner bezel trim (#5F7F98)
  const innerBezelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isMidnightFern ? 0x5f7f98 : 0x626e7e,
      metalness: 0.93,
      roughness: 0.24,
      clearcoat: 0.48,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.4,
    })
  );

  // 5. Grade-5 brushed aerospace Arctic ice-titanium face for "RHT" + inner V
  const brushedSilverFaceMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isMidnightFern ? 0xeef4f8 : 0xf4f7fb,
      metalness: 0.95,
      roughness: isMidnightFern ? 0.16 : 0.18,
      clearcoat: isMidnightFern ? 0.52 : 0.45,
      clearcoatRoughness: 0.1,
      anisotropy: 0.78,
      anisotropyRotation: 0,
      bumpMap: brushedMetalTex,
      bumpScale: 0.007,
      roughnessMap: brushedMetalTex,
      envMapIntensity: isMidnightFern ? 1.72 : 1.65,
    })
  );

  // 6. Sleek polished harbor-navy extruded side walls (#16314A) for crisp 3D bevel definition
  const darkTitaniumSideMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isMidnightFern ? 0x16314a : 0x333c48,
      metalness: 0.93,
      roughness: 0.22,
      clearcoat: 0.56,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.35,
    })
  );

  // 7. Double-Sided Chiseled Outer "V" Chevron — Left Brushed Arctic Ice Wing
  const outerVLeftMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      flatShading: true,
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.52,
      clearcoatRoughness: 0.12,
      bumpMap: brushedMetalTex,
      bumpScale: 0.005,
      envMapIntensity: 1.54,
    })
  );

  // 8. Double-Sided Chiseled Outer "V" Chevron — Right Metallic Fjord Blue-Steel Wing
  const outerVRightMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      flatShading: true,
      metalness: isMidnightFern ? 0.56 : 0.46,
      roughness: isMidnightFern ? 0.22 : 0.26,
      clearcoat: isMidnightFern ? 0.84 : 0.78,
      clearcoatRoughness: 0.1,
      bumpMap: brushedMetalTex,
      bumpScale: 0.004,
      envMapIntensity: isMidnightFern ? 1.24 : 1.12,
    })
  );

  // 9. Soft radial ambient depth shadow behind the emblem (pinned to anchorGroup!)
  const depthShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: depthShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.46,
    })
  );

  // --- Assemble Composite Multi-Part Double-Sided 3D Emblem Hierarchy ---
  const anchorGroup = new THREE.Group();
  const emblemGroup = new THREE.Group();
  anchorGroup.add(emblemGroup);
  scene.add(anchorGroup);

  let partCount = 0;

  // Part 1: Fixed radial shadow halo behind the emblem (never rotates sideways during 360° spin)
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(2.55, 2.55));
  const shadowMesh = new THREE.Mesh(shadowGeo, depthShadowMat);
  shadowMesh.position.set(0.05, -0.05, -0.58);
  anchorGroup.add(shadowMesh);
  partCount++;

  // Part 2: Sleek Double-Sided Jewel-Faceted Open-Bottom Hexagonal Shield Ring
  const shieldData = buildFacetedHexShieldMeshData(HEX_SHIELD_STATIONS);
  const shieldGeo = trackGeo(buildBufferGeometryFromFacetedData(shieldData));
  const shieldMesh = new THREE.Mesh(shieldGeo, facetedShieldMat);
  emblemGroup.add(shieldMesh);
  partCount++;

  // Part 3: Diamond-cut specular edge highlight lines on front & rear crests
  const shieldEdgesGeo = trackGeo(new THREE.EdgesGeometry(shieldGeo, 24));
  const shieldEdges = new THREE.LineSegments(shieldEdgesGeo, facetEdgeMat);
  emblemGroup.add(shieldEdges);
  partCount++;

  // Part 4: Slim recessed anodized dark-carbon core plate (centered symmetrically on z = 0)
  const coreShape = createShapeFromPoints(RHT_MONOGRAM_CONTOURS.innerCoreBackplate);
  const coreGeo = trackGeo(
    new THREE.ExtrudeGeometry(coreShape, {
      depth: 0.064,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    })
  );
  coreGeo.translate(0, 0, -0.032);
  const coreMesh = new THREE.Mesh(coreGeo, anodizedCoreMat);
  emblemGroup.add(coreMesh);
  partCount++;

  // Part 5: Machined satin-titanium inner bezel ring lining the hex cavity on BOTH faces
  const bezelShape = createShapeFromPoints(RHT_MONOGRAM_CONTOURS.innerBezelOuter);
  bezelShape.holes.push(createHolePath(RHT_MONOGRAM_CONTOURS.innerBezelHole));
  const bezelGeo = trackGeo(
    new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.096,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.01,
      bevelSegments: 3,
    })
  );
  bezelGeo.translate(0, 0, -0.048);
  const bezelMesh = new THREE.Mesh(bezelGeo, innerBezelMat);
  emblemGroup.add(bezelMesh);
  partCount++;

  // High-segment liquid-smooth precision bevel extrusion for sleek double-sided "RHT"
  const monogramExtrudeOptions: THREE.ExtrudeGeometryOptions = {
    depth: 0.088,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.018,
    bevelSegments: 7,
    curveSegments: 28,
  };

  const rShape = createShapeFromPoints(RHT_MONOGRAM_CONTOURS.rWithInnerVOuter);
  rShape.holes.push(createHolePath(RHT_MONOGRAM_CONTOURS.rCounterHole));
  const rGeo = trackGeo(new THREE.ExtrudeGeometry(rShape, monogramExtrudeOptions));
  const hGeo = trackGeo(
    new THREE.ExtrudeGeometry(createShapeFromPoints(RHT_MONOGRAM_CONTOURS.hLetter), monogramExtrudeOptions)
  );
  const tGeo = trackGeo(
    new THREE.ExtrudeGeometry(createShapeFromPoints(RHT_MONOGRAM_CONTOURS.tLetter), monogramExtrudeOptions)
  );

  // Parts 6, 7, 8: Front (+Z) Sculpted Brushed-Titanium "R", "H", "T" + Inner "V"
  const frontMonogramGroup = new THREE.Group();
  frontMonogramGroup.position.z = 0.036;
  const monogramMaterials = [brushedSilverFaceMat, darkTitaniumSideMat];
  frontMonogramGroup.add(
    new THREE.Mesh(rGeo, monogramMaterials),
    new THREE.Mesh(hGeo, monogramMaterials),
    new THREE.Mesh(tGeo, monogramMaterials)
  );
  emblemGroup.add(frontMonogramGroup);
  partCount += 3;

  // Parts 9, 10, 11: Back (-Z) Readable Sculpted Brushed-Titanium "R", "H", "T" + Inner "V"
  // Rotated 180° around Y so spinning the 3D shield 360° displays a crisp, readable monogram on BOTH sides!
  const backMonogramGroup = new THREE.Group();
  backMonogramGroup.position.z = -0.036;
  backMonogramGroup.rotation.y = Math.PI;
  backMonogramGroup.add(
    new THREE.Mesh(rGeo, monogramMaterials),
    new THREE.Mesh(hGeo, monogramMaterials),
    new THREE.Mesh(tGeo, monogramMaterials)
  );
  emblemGroup.add(backMonogramGroup);
  partCount += 3;

  // Parts 12 & 13: Sleek Double-Sided Chiseled Outer "V" Chevron Wings (Left Titanium + Right Cyan-Teal)
  const outerVData = buildOuterVChevronMeshData();
  const outerVLeftGeo = trackGeo(buildBufferGeometryFromFacetedData(outerVData.leftWing));
  const outerVLeftMesh = new THREE.Mesh(outerVLeftGeo, outerVLeftMat);
  emblemGroup.add(outerVLeftMesh);
  partCount++;

  const outerVRightGeo = trackGeo(buildBufferGeometryFromFacetedData(outerVData.rightWing));
  const outerVRightMesh = new THREE.Mesh(outerVRightGeo, outerVRightMat);
  emblemGroup.add(outerVRightMesh);
  partCount++;

  // Part 14: Crisp specular diamond-edge highlights on Outer "V" Chevron
  const outerVLeftEdges = trackGeo(new THREE.EdgesGeometry(outerVLeftGeo, 28));
  const outerVRightEdges = trackGeo(new THREE.EdgesGeometry(outerVRightGeo, 28));
  emblemGroup.add(
    new THREE.LineSegments(outerVLeftEdges, facetEdgeMat),
    new THREE.LineSegments(outerVRightEdges, facetEdgeMat)
  );
  partCount++;

  // Part 15: Subtle orbiting luxury micro-mote field
  const moteCount = isLumea ? 112 : 42;
  const motePositions = new Float32Array(moteCount * 3);
  const moteColors = new Float32Array(moteCount * 3);
  const motePalette = isMidnightFern
    ? [
        new THREE.Color('#dcebe6'),
        new THREE.Color('#8fb8ae'),
        new THREE.Color('#4d7b73'),
        new THREE.Color('#eef7f4'),
        new THREE.Color('#27524b'),
      ]
    : isLumea
      ? [
          new THREE.Color('#eef6ff'),
          new THREE.Color('#8ac4ff'),
          new THREE.Color('#e8cfa5'),
          new THREE.Color('#4a92ff'),
          new THREE.Color('#c8dff8'),
        ]
      : [
          new THREE.Color('#7bc9ff'),
          new THREE.Color('#f4c78c'),
          new THREE.Color('#4fd8de'),
          new THREE.Color('#dbe8ff'),
        ];
  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < moteCount; i++) {
    const theta = (i / moteCount) * Math.PI * 2 + rand() * 0.35;
    const radius = isLumea ? 0.95 + rand() * 3.25 : 1.48 + rand() * 0.92;
    const ySpread = (rand() - 0.5) * (isLumea ? 3.8 : 2.1);
    const zDepth = (rand() - 0.5) * (isLumea ? 2.8 : 1.4);
    motePositions[i * 3] = Math.cos(theta) * radius;
    motePositions[i * 3 + 1] = ySpread;
    motePositions[i * 3 + 2] = Math.sin(theta) * 0.9 + zDepth * 0.45;
    const c = motePalette[i % motePalette.length];
    moteColors[i * 3] = c.r;
    moteColors[i * 3 + 1] = c.g;
    moteColors[i * 3 + 2] = c.b;
  }
  const moteGeo = trackGeo(new THREE.BufferGeometry());
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  moteGeo.setAttribute('color', new THREE.BufferAttribute(moteColors, 3));
  const moteMat = trackMat(
    new THREE.PointsMaterial({
      size: isLumea ? 0.056 : 0.075,
      map: moteSpriteTex,
      vertexColors: true,
      transparent: true,
      opacity: isLumea ? 0.5 : 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  const moteField = new THREE.Points(moteGeo, moteMat);
  anchorGroup.add(moteField);
  partCount++;

  // --- Lumea Atmosphere Layer: Twin Counter-Tilted Architectural Optical Orbit Rings ---
  let upperHaloGroup: THREE.Group | null = null;
  let lowerHaloGroup: THREE.Group | null = null;
  const ringShaderMaterials: THREE.ShaderMaterial[] = [];

  if (isLumea) {
    const initialRingSpecs = computeLumeaOrbitRingSpecs(
      Math.max(0.45, initialWidth / Math.max(1, initialHeight))
    );

    const createOpticalRingCoreMaterial = (
      phaseOffset: number,
      travelDir: number,
      coreHex: string,
      midHex: string,
      deepHex: string
    ) =>
      trackMat(
        new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uPhase: { value: phaseOffset },
            uTravelDir: { value: travelDir },
            uCoreColor: { value: new THREE.Color(coreHex) },
            uMidColor: { value: new THREE.Color(midHex) },
            uDeepColor: { value: new THREE.Color(deepHex) },
            uOpacity: { value: 0.98 },
          },
          vertexShader: /* glsl */ `
            varying vec3 vViewNormal;
            varying vec3 vViewPos;
            varying float vAngle;
            varying float vWorldZ;
            void main() {
              vec4 worldPosition = modelMatrix * vec4(position, 1.0);
              vWorldZ = worldPosition.z;
              vAngle = atan(position.y, position.x);
              vec4 mvPosition = viewMatrix * worldPosition;
              vViewPos = -mvPosition.xyz;
              vViewNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * mvPosition;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform float uTime;
            uniform float uPhase;
            uniform float uTravelDir;
            uniform vec3 uCoreColor;
            uniform vec3 uMidColor;
            uniform vec3 uDeepColor;
            uniform float uOpacity;
            varying vec3 vViewNormal;
            varying vec3 vViewPos;
            varying float vAngle;
            varying float vWorldZ;
            void main() {
              float facing = abs(dot(normalize(vViewNormal), normalize(vViewPos)));
              float edgeFeather = smoothstep(0.05, 0.40, facing);
              float filament = pow(facing, 3.8);
              float coreHot = pow(facing, 10.5);

              // Dual slow-gliding optical caustic speculars traveling smoothly along the arc
              float flow = vAngle + uTime * 0.44 * uTravelDir + uPhase;
              float glintA = pow(0.5 + 0.5 * cos(flow), 9.0);
              float glintB = pow(0.5 + 0.5 * cos(flow + 2.85), 13.0) * 0.74;
              float shimmer = 0.76 + 0.62 * (glintA + glintB);

              // Atmospheric 3D depth separation: front sweep gleams crisp; rear sweep recedes softly behind the emblem
              float depthPresence = smoothstep(-2.45, 1.45, vWorldZ);
              float depthAtten = mix(0.42, 1.0, depthPresence);

              vec3 arcTint = mix(uDeepColor, uMidColor, 0.38 + 0.62 * depthPresence);
              vec3 col =
                arcTint * filament * (0.88 + 0.40 * shimmer) +
                uCoreColor * coreHot * (1.28 + 0.68 * shimmer);

              float alpha = clamp((filament * 0.80 + coreHot * 1.0) * edgeFeather * depthAtten * uOpacity, 0.0, 1.0);
              gl_FragColor = vec4(col * depthAtten, alpha);
            }
          `,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.FrontSide,
        })
      );

    const createOpticalRingAuraMaterial = (
      phaseOffset: number,
      travelDir: number,
      innerHex: string,
      outerHex: string
    ) =>
      trackMat(
        new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uPhase: { value: phaseOffset },
            uTravelDir: { value: travelDir },
            uInnerAura: { value: new THREE.Color(innerHex) },
            uOuterAura: { value: new THREE.Color(outerHex) },
            uOpacity: { value: 0.56 },
          },
          vertexShader: /* glsl */ `
            varying vec3 vViewNormal;
            varying vec3 vViewPos;
            varying float vAngle;
            varying float vWorldZ;
            void main() {
              vec4 worldPosition = modelMatrix * vec4(position, 1.0);
              vWorldZ = worldPosition.z;
              vAngle = atan(position.y, position.x);
              vec4 mvPosition = viewMatrix * worldPosition;
              vViewPos = -mvPosition.xyz;
              vViewNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * mvPosition;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform float uTime;
            uniform float uPhase;
            uniform float uTravelDir;
            uniform vec3 uInnerAura;
            uniform vec3 uOuterAura;
            uniform float uOpacity;
            varying vec3 vViewNormal;
            varying vec3 vViewPos;
            varying float vAngle;
            varying float vWorldZ;
            void main() {
              float facing = abs(dot(normalize(vViewNormal), normalize(vViewPos)));
              float edgeSoft = smoothstep(0.05, 0.48, facing);
              float softSheath = pow(facing, 2.55) * edgeSoft;
              float innerMist = pow(facing, 5.0);

              float flow = vAngle + uTime * 0.44 * uTravelDir + uPhase;
              float glint = pow(0.5 + 0.5 * cos(flow), 6.0) * 0.5 + pow(0.5 + 0.5 * cos(flow + 2.85), 8.0) * 0.34;
              float depthPresence = smoothstep(-2.45, 1.45, vWorldZ);
              float depthAtten = mix(0.36, 1.0, depthPresence);

              vec3 col =
                uOuterAura * softSheath * (0.72 + 0.42 * glint) +
                uInnerAura * innerMist * (0.82 + 0.56 * glint);
              float alpha = clamp((softSheath * 0.58 + innerMist * 0.50) * depthAtten * uOpacity, 0.0, 1.0);
              gl_FragColor = vec4(col * depthAtten, alpha);
            }
          `,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.FrontSide,
        })
      );

    const buildGlowingOrbitRing = (
      radius: number,
      coreTubeRadius: number,
      auraTubeRadius: number,
      phaseOffset: number,
      travelDir: number,
      palette: { core: string; mid: string; deep: string; innerAura: string; outerAura: string }
    ): THREE.Group => {
      const grp = new THREE.Group();
      const segs = isSoftwareGl ? 104 : 168;
      const radialSegs = isSoftwareGl ? 14 : 24;

      const coreMat = createOpticalRingCoreMaterial(
        phaseOffset,
        travelDir,
        palette.core,
        palette.mid,
        palette.deep
      );
      const auraMat = createOpticalRingAuraMaterial(
        phaseOffset,
        travelDir,
        palette.innerAura,
        palette.outerAura
      );
      ringShaderMaterials.push(coreMat, auraMat);

      const auraGeo = trackGeo(new THREE.TorusGeometry(radius, auraTubeRadius, radialSegs, segs));
      const coreGeo = trackGeo(new THREE.TorusGeometry(radius, coreTubeRadius, radialSegs, segs));

      grp.add(new THREE.Mesh(auraGeo, auraMat));
      grp.add(new THREE.Mesh(coreGeo, coreMat));
      return grp;
    };

    // Upper sweeping orbital halo crowning diagonally above the 3D RHT emblem
    upperHaloGroup = buildGlowingOrbitRing(
      initialRingSpecs.upper.radius,
      initialRingSpecs.upper.coreTubeRadius,
      initialRingSpecs.upper.auraTubeRadius,
      0.55,
      1.0,
      isMidnightFern
        ? {
            core: '#f1faf7',
            mid: '#8fb8ae',
            deep: '#27524b',
            innerAura: '#8fb8ae',
            outerAura: '#17322e',
          }
        : {
            core: '#f5faff',
            mid: '#84c9ff',
            deep: '#2464dc',
            innerAura: '#63b0ff',
            outerAura: '#184ab4',
          }
    );
    upperHaloGroup.position.set(0.0, initialRingSpecs.upper.baseY, initialRingSpecs.upper.baseZ);
    upperHaloGroup.rotation.set(
      initialRingSpecs.upper.rotX,
      initialRingSpecs.upper.rotY,
      initialRingSpecs.upper.rotZ
    );
    anchorGroup.add(upperHaloGroup);
    partCount++;

    // Lower counter-tilted orbital halo cradling gracefully below the bottom apex
    lowerHaloGroup = buildGlowingOrbitRing(
      initialRingSpecs.lower.radius,
      initialRingSpecs.lower.coreTubeRadius,
      initialRingSpecs.lower.auraTubeRadius,
      2.4,
      -1.0,
      isMidnightFern
        ? {
            core: '#dcebe6',
            mid: '#8fb8ae',
            deep: '#1f443e',
            innerAura: '#4d7b73',
            outerAura: '#122925',
          }
        : {
            core: '#fff5e4',
            mid: '#8bc3ff',
            deep: '#2259c8',
            innerAura: '#7db4f5',
            outerAura: '#1c479e',
          }
    );
    lowerHaloGroup.position.set(0.0, initialRingSpecs.lower.baseY, initialRingSpecs.lower.baseZ);
    lowerHaloGroup.rotation.set(
      initialRingSpecs.lower.rotX,
      initialRingSpecs.lower.rotY,
      initialRingSpecs.lower.rotZ
    );
    anchorGroup.add(lowerHaloGroup);
    partCount++;
  }

  // Persistent smoothly damped kinematic & 360° cursor-hold drag state (zero GC per frame)
  const rigState = {
    yaw: 0,
    pitch: 0,
    roll: 0,
    floatY: 0,
    hoverShiftX: 0,
    hoverShiftY: 0,
    lastLookYaw: 0,
    lastLookPitch: 0,
  };
  let orbitState: OrbitDragState = createInitialOrbitDragState();

  const resize = (width: number, height: number) => {
    const safeW = Math.max(1, width);
    const safeH = Math.max(1, height);
    camera.aspect = safeW / safeH;
    camera.updateProjectionMatrix();
  };

  const beginDrag = () => {
    orbitState = beginOrbitDrag(orbitState, rigState.yaw, rigState.pitch);
  };

  const dragBy = (deltaPxX: number, deltaPxY: number, dtSec: number) => {
    orbitState = applyOrbitDragDelta(orbitState, deltaPxX, deltaPxY, dtSec);
  };

  const endDrag = () => {
    orbitState = endOrbitDrag(orbitState, rigState.lastLookYaw, rigState.lastLookPitch);
  };

  const resetOrientation = () => {
    orbitState = resetOrbitStateToDefault(orbitState);
  };

  let lastFrontAligned = false;

  const getTelemetry = () => {
    return {
      yawDeg: Math.round(((rigState.yaw * 180) / Math.PI) * 10) / 10,
      pitchDeg: Math.round(((rigState.pitch * 180) / Math.PI) * 10) / 10,
      rollDeg: Math.round(((rigState.roll * 180) / Math.PI) * 10) / 10,
      isDragging: orbitState.isDragging,
      frontAligned: lastFrontAligned,
    };
  };

  const update: RhtLogo3DStage['update'] = ({
    elapsedSec,
    dtSec,
    pointerX,
    pointerY,
    viewportWidth,
    viewportHeight,
    centerOffsetX,
    prefersReducedMotion,
    idleSec = 0,
    hoverSync,
  }) => {
    if (shouldAutoResetOrbit(orbitState, idleSec)) {
      orbitState = resetOrbitStateToDefault(orbitState);
    }

    const isFrontRest = !orbitState.isDragging && idleSec >= ORBIT_IDLE_RESET_SEC;
    lastFrontAligned = isFrontRest;

    const pose = computeRhtLogoPose({
      elapsedSec,
      dtSec,
      pointerX,
      pointerY,
      viewportWidth,
      viewportHeight,
      centerOffsetX,
      prefersReducedMotion,
      currentYaw: rigState.yaw,
      currentPitch: rigState.pitch,
      currentRoll: rigState.roll,
      currentFloatY: rigState.floatY,
      orbit: orbitState,
      idleSec,
      hoverSync,
    });

    rigState.yaw = pose.yaw;
    rigState.pitch = pose.pitch;
    rigState.roll = pose.roll;
    rigState.floatY = pose.floatY;
    rigState.lastLookYaw = isFrontRest ? 0 : hoverSync ? hoverSync.logoYawOffset : pointerX * 0.45;
    rigState.lastLookPitch = isFrontRest ? 0 : hoverSync ? hoverSync.logoPitchOffset : -pointerY * 0.34;
    orbitState = pose.nextOrbit;

    const shiftDamp = 1 - Math.exp(-8.5 * Math.min(0.05, Math.max(0, dtSec)));
    rigState.hoverShiftX += (pose.hoverShiftX - rigState.hoverShiftX) * shiftDamp;
    rigState.hoverShiftY += (pose.hoverShiftY - rigState.hoverShiftY) * shiftDamp;

    const shiftedAnchorX = pose.anchorX + rigState.hoverShiftX;
    const shiftedAnchorY = pose.anchorY + rigState.hoverShiftY;
    anchorGroup.position.set(shiftedAnchorX, shiftedAnchorY + pose.floatY, 0);
    anchorGroup.scale.setScalar(pose.scale);
    emblemGroup.rotation.set(pose.pitch, pose.yaw, pose.roll);

    // Subtle parallax orbit of the ambient micro-motes coupled to both 360° spin & normal hover glide
    const hoverRingYaw = hoverSync && !isFrontRest ? hoverSync.ringTiltYaw : 0;
    const hoverRingPitch = hoverSync && !isFrontRest ? hoverSync.ringTiltPitch : 0;
    moteField.rotation.y =
      elapsedSec * (isLumea ? 0.055 : 0.08) + orbitState.spinYaw * 0.22 + hoverRingYaw * 0.85;
    moteField.rotation.x = orbitState.spinPitch * 0.14 + hoverRingPitch * 0.65;

    if (isLumea) {
      // Unified stereo camera parallax synchronized with gentle ambient drift
      const camDrift = prefersReducedMotion || isFrontRest ? 0 : orbitState.isDragging ? 0.25 : 1.0;
      const hoverCamX = hoverSync && !isFrontRest ? hoverSync.cameraShiftX : 0;
      const hoverCamY = hoverSync && !isFrontRest ? hoverSync.cameraShiftY : 0;
      const targetCamX = Math.sin(elapsedSec * 0.22) * 0.34 * camDrift + hoverCamX;
      const targetCamY = Math.cos(elapsedSec * 0.16) * 0.14 * camDrift + hoverCamY;
      const camDamp = 1 - Math.exp(-(isFrontRest ? 5.2 : 6.4) * Math.min(0.05, Math.max(0, dtSec)));
      camera.position.x += (targetCamX - camera.position.x) * camDamp;
      camera.position.y += (targetCamY - camera.position.y) * camDamp;
      camera.lookAt(pose.anchorX + rigState.hoverShiftX * 0.35, pose.anchorY + rigState.hoverShiftY * 0.35, 0);

      // Slow hypnotic precession & synchronized hover gyroscopic coupling of the twin architectural optical rings
      const aspectRatio = Math.max(0.45, viewportWidth / Math.max(1, viewportHeight));
      const ringSpecs = computeLumeaOrbitRingSpecs(aspectRatio);
      for (let i = 0; i < ringShaderMaterials.length; i++) {
        ringShaderMaterials[i].uniforms.uTime.value = elapsedSec;
      }
      const spinCouplingYaw = Math.sin(orbitState.spinYaw) * 0.075 + hoverRingYaw;
      const spinCouplingPitch = Math.sin(orbitState.spinPitch) * 0.055 + hoverRingPitch;
      if (upperHaloGroup) {
        upperHaloGroup.scale.setScalar(ringSpecs.upper.responsiveScale);
        upperHaloGroup.rotation.x = ringSpecs.upper.rotX + spinCouplingPitch;
        upperHaloGroup.rotation.z =
          ringSpecs.upper.rotZ + Math.sin(elapsedSec * 0.28) * 0.032 - spinCouplingYaw * 0.48;
        upperHaloGroup.rotation.y =
          ringSpecs.upper.rotY + Math.sin(elapsedSec * 0.2) * 0.046 + spinCouplingYaw;
        upperHaloGroup.position.y = ringSpecs.upper.baseY + Math.sin(elapsedSec * 0.52) * 0.028;
        upperHaloGroup.position.z = ringSpecs.upper.baseZ;
      }
      if (lowerHaloGroup) {
        lowerHaloGroup.scale.setScalar(ringSpecs.lower.responsiveScale);
        lowerHaloGroup.rotation.x = ringSpecs.lower.rotX - spinCouplingPitch;
        lowerHaloGroup.rotation.z =
          ringSpecs.lower.rotZ + Math.cos(elapsedSec * 0.25) * 0.03 + spinCouplingYaw * 0.48;
        lowerHaloGroup.rotation.y =
          ringSpecs.lower.rotY - Math.cos(elapsedSec * 0.18) * 0.046 - spinCouplingYaw;
        lowerHaloGroup.position.y = ringSpecs.lower.baseY + Math.cos(elapsedSec * 0.49) * 0.028;
        lowerHaloGroup.position.z = ringSpecs.lower.baseZ;
      }
    }

    // Dynamic cursor-synced specular studio light sweep so facets gleam smoothly on hover
    const lightHoverX = hoverSync && !isFrontRest ? hoverSync.portraitParallaxX * 0.85 : 0;
    if (!prefersReducedMotion) {
      if (isLumea) {
        warmAccentLight.position.x =
          pose.anchorX + 1.9 + Math.sin(elapsedSec * 0.45) * 0.55 + lightHoverX;
        cobaltAccentLight.position.x =
          pose.anchorX - 2.0 - Math.cos(elapsedSec * 0.42) * 0.55 - lightHoverX * 0.7;
      } else {
        warmAccentLight.position.x = pose.anchorX + 2.4 + Math.sin(elapsedSec * 0.65) * 0.55;
        cobaltAccentLight.position.x = pose.anchorX - 2.6 + Math.cos(elapsedSec * 0.55) * 0.55;
        tealUnderLight.position.x = pose.anchorX + 1.6 + Math.sin(elapsedSec * 0.48 + 1.2) * 0.42;
      }
    } else {
      warmAccentLight.position.x = pose.anchorX + (isLumea ? 1.9 : 2.4);
      cobaltAccentLight.position.x = pose.anchorX - (isLumea ? 2.0 : 2.6);
      tealUnderLight.position.x = pose.anchorX + 1.6;
    }
  };

  const dispose = () => {
    for (const geo of geometriesToDispose) geo.dispose();
    for (const mat of materialsToDispose) mat.dispose();
    for (const tex of texturesToDispose) tex.dispose();
    envRenderTarget.dispose();
    scene.environment = null;
  };

  return {
    scene,
    camera,
    partCount,
    resize,
    beginDrag,
    dragBy,
    endDrag,
    resetOrientation,
    getTelemetry,
    update,
    dispose,
  };
}
