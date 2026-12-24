import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { WorldTheme } from './types';

export interface WorldHandles {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  keyLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  rimLight: THREE.DirectionalLight;
  lampLights: THREE.PointLight[];
  lampBulbMaterials: THREE.MeshStandardMaterial[];
  skyMaterial: THREE.MeshBasicMaterial;
  skyCanvas: HTMLCanvasElement;
  skyTexture: THREE.CanvasTexture;
  waterTexture: THREE.CanvasTexture;
  waterMaterial: THREE.MeshStandardMaterial;
  particles: THREE.Points;
  particleMaterial: THREE.PointsMaterial;
  particlePositions: Float32Array;
  particleSpeeds: Float32Array;
  moonMesh: THREE.Mesh;
  moonGlow: THREE.Mesh;
  bridgeDeckMaterial: THREE.MeshStandardMaterial;
  cloudGroup: THREE.Group;
  applyTheme: (theme: WorldTheme) => void;
  update: (time: number, dt: number, theme: WorldTheme) => void;
  dispose: () => void;
}

/**
 * Altura exacta de la superficie del puente arqueado en la coordenada X.
 * Los personajes y farolas usan esta función para apoyar siempre sobre el suelo.
 */
export function bridgeHeightAt(x: number): number {
  const halfLen = 9.0;
  const clamped = Math.max(-halfLen, Math.min(halfLen, x));
  const t = clamped / halfLen;
  return 0.72 * (1 - t * t) + 1.15;
}

function createWoodPlankTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5B463A';
  ctx.fillRect(0, 0, 512, 512);

  const planks = 12;
  const ph = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const shade = 74 + ((i * 19) % 24);
    ctx.fillStyle = `rgb(${shade + 12}, ${shade - 4}, ${shade - 14})`;
    ctx.fillRect(0, i * ph + 2, 512, ph - 4);

    // Vetas de madera procedurales
    ctx.strokeStyle = 'rgba(20,12,8,0.22)';
    ctx.lineWidth = 1.5;
    for (let g = 0; g < 6; g++) {
      ctx.beginPath();
      const gy = i * ph + 6 + g * ((ph - 10) / 6);
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + ((i + g) % 3) - 1, 340, gy - 1.5, 512, gy);
      ctx.stroke();
    }

    // Clavos / pernos metálicos
    ctx.fillStyle = '#1D1D24';
    ctx.beginPath();
    ctx.arc(24, i * ph + ph / 2, 3, 0, Math.PI * 2);
    ctx.arc(488, i * ph + ph / 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1.4);
  return tex;
}

function createStoneTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#2E303A';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const cw = 512 / cols;
    const offset = (r % 2) * (cw / 2);
    for (let col = -1; col <= cols; col++) {
      const tone = 56 + ((r * 13 + col * 29) & 31);
      ctx.fillStyle = `rgb(${tone}, ${tone + 2}, ${tone + 8})`;
      ctx.fillRect(col * cw + offset + 3, r * rh + 3, cw - 6, rh - 6);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  return tex;
}

function createWaterTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#182A46';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 65; i++) {
    const y = (i / 65) * 512;
    const alpha = 0.08 + (i % 5) * 0.03;
    ctx.strokeStyle = `rgba(170, 225, 255, ${alpha})`;
    ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      ctx.lineTo(x, y + Math.sin((x / 512) * Math.PI * 4 + i * 0.9) * 6);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

function paintSkyCanvas(canvas: HTMLCanvasElement, theme: WorldTheme) {
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0.0, theme.skyTop);
  grad.addColorStop(0.45, theme.skyMid);
  grad.addColorStop(0.76, theme.skyHorizon);
  grad.addColorStop(1.0, theme.fogColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Estrellas sutiles en temas nocturnos o tormenta
  if (theme.id === 'noche_neon' || theme.id === 'tormenta') {
    ctx.fillStyle = theme.id === 'noche_neon' ? 'rgba(220,245,255,0.68)' : 'rgba(200,220,240,0.28)';
    for (let i = 0; i < 120; i++) {
      const sx = ((i * 197.3) % canvas.width);
      const sy = ((i * 83.7) % (canvas.height * 0.52));
      const r = (i % 3 === 0 ? 1.8 : 1.0);
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(0,0,0,0.62)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.26)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

function buildLanternPost(
  lampMaterial: THREE.MeshStandardMaterial,
  postMaterial: THREE.MeshStandardMaterial,
  accentMaterial: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();

  // Base de piedra escalonada
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.26, 8), postMaterial);
  base.position.y = 0.13;
  base.castShadow = true;
  group.add(base);

  // Poste metálico principal
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 2.55, 8), postMaterial);
  pole.position.y = 1.48;
  pole.castShadow = true;
  group.add(pole);

  // Collarín decorativo
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 16), accentMaterial);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 2.42;
  group.add(ring);

  // Brazo curvo hacia el puente
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.06), postMaterial);
  arm.position.set(0.2, 2.72, 0);
  group.add(arm);

  // Sombrero superior de la farola
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 6), accentMaterial);
  cap.position.set(0.38, 2.78, 0);
  group.add(cap);

  // Bombilla luminosa
  const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 1), lampMaterial);
  bulb.position.set(0.38, 2.55, 0);
  group.add(bulb);

  // Marco inferior de la linterna
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.06, 0.08, 6), postMaterial);
  tray.position.set(0.38, 2.38, 0);
  group.add(tray);

  return group;
}

export function buildWorld(
  renderer: THREE.WebGLRenderer,
  initialTheme: WorldTheme,
  isSoftwareGl: boolean,
): WorldHandles {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(initialTheme.fogColor, initialTheme.fogDensity);

  // Entorno PBR procedural obligatorio (RoomEnvironment)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(44, 9 / 16, 0.1, 160);
  camera.position.set(0, 3.2, 8.8);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // Cielo esférico con gradiente procedural
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 512;
  skyCanvas.height = 512;
  paintSkyCanvas(skyCanvas, initialTheme);
  const skyTexture = new THREE.CanvasTexture(skyCanvas);
  skyTexture.colorSpace = THREE.SRGBColorSpace;
  const skyMaterial = new THREE.MeshBasicMaterial({
    map: skyTexture,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(95, 24, 16), skyMaterial);
  scene.add(skyDome);

  // Luna / astro protagonista dramático en el fondo vertical 9:16
  const moonMat = new THREE.MeshBasicMaterial({ color: '#E8F7FF', fog: false });
  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(5.6, 28, 20), moonMat);
  moonMesh.position.set(5.5, 19, -58);
  scene.add(moonMesh);

  const moonGlowMat = new THREE.MeshBasicMaterial({
    color: initialTheme.rimColor,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    fog: false,
  });
  const moonGlow = new THREE.Mesh(new THREE.CircleGeometry(10.8, 32), moonGlowMat);
  moonGlow.position.set(5.5, 19, -59.5);
  scene.add(moonGlow);

  // Segunda luna estilizada para el storytelling
  const miniMoon = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 20, 16),
    new THREE.MeshBasicMaterial({ color: '#FF9BCB', fog: false }),
  );
  miniMoon.position.set(-7.8, 23.5, -55);
  scene.add(miniMoon);

  // Sistema de iluminación de 3 puntos (cálida / fría / contorno)
  const hemiLight = new THREE.HemisphereLight(
    initialTheme.hemiSky,
    initialTheme.hemiGround,
    initialTheme.hemiIntensity,
  );
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(initialTheme.keyColor, initialTheme.keyIntensity);
  keyLight.position.set(9, 15, 10);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 36;
    const d = 12;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(initialTheme.rimColor, initialTheme.rimIntensity);
  rimLight.position.set(-10, 7, -11);
  scene.add(rimLight);

  // Materiales compartidos con texturas procedurales
  const woodTex = createWoodPlankTexture();
  woodTex.anisotropy = maxAniso;
  const stoneTex = createStoneTexture();
  stoneTex.anisotropy = maxAniso;
  const waterTexture = createWaterTexture();
  waterTexture.anisotropy = maxAniso;

  const bridgeDeckMaterial = new THREE.MeshStandardMaterial({
    map: woodTex,
    color: initialTheme.bridgeTint,
    roughness: 0.78,
    metalness: 0.08,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    color: '#6A6E82',
    roughness: 0.88,
    metalness: 0.05,
  });

  const ironMat = new THREE.MeshStandardMaterial({
    color: '#20232E',
    roughness: 0.35,
    metalness: 0.82,
  });

  const railAccentMat = new THREE.MeshStandardMaterial({
    color: '#3E465E',
    roughness: 0.42,
    metalness: 0.65,
  });

  const lampBulbMaterials: THREE.MeshStandardMaterial[] = [];
  const lampLights: THREE.PointLight[] = [];

  // ---- PUENTE ARQUEADO MULTIPARTE ----
  const bridgeGroup = new THREE.Group();
  const segments = 24;
  const totalLen = 18;
  const segLen = totalLen / segments;
  const deckWidth = 4.2;

  for (let i = 0; i < segments; i++) {
    const x0 = -totalLen / 2 + i * segLen;
    const x1 = x0 + segLen;
    const xm = (x0 + x1) / 2;
    const y0 = bridgeHeightAt(x0);
    const y1 = bridgeHeightAt(x1);
    const ym = (y0 + y1) / 2;
    const slope = Math.atan2(y1 - y0, x1 - x0);

    // Tablero del puente
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(segLen + 0.06, 0.24, deckWidth),
      bridgeDeckMaterial,
    );
    plank.position.set(xm, ym - 0.12, 0);
    plank.rotation.z = slope;
    plank.receiveShadow = true;
    plank.castShadow = !isSoftwareGl;
    bridgeGroup.add(plank);

    // Bordillo de piedra en ambos lados
    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(segLen + 0.04, 0.32, 0.26),
        stoneMat,
      );
      curb.position.set(xm, ym + 0.08, side * (deckWidth / 2 - 0.08));
      curb.rotation.z = slope;
      curb.receiveShadow = true;
      bridgeGroup.add(curb);

      // Barandilla superior metálica
      const topRail = new THREE.Mesh(
        new THREE.BoxGeometry(segLen + 0.06, 0.09, 0.12),
        ironMat,
      );
      topRail.position.set(xm, ym + 1.02, side * (deckWidth / 2 - 0.1));
      topRail.rotation.z = slope;
      bridgeGroup.add(topRail);

      // Barandilla intermedia
      const midRail = new THREE.Mesh(
        new THREE.BoxGeometry(segLen + 0.06, 0.06, 0.08),
        railAccentMat,
      );
      midRail.position.set(xm, ym + 0.56, side * (deckWidth / 2 - 0.1));
      midRail.rotation.z = slope;
      bridgeGroup.add(midRail);

      // Postes verticales
      if (i % 2 === 0) {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 1.04, 0.14),
          i % 4 === 0 ? stoneMat : ironMat,
        );
        post.position.set(x0, y0 + 0.52, side * (deckWidth / 2 - 0.1));
        post.castShadow = !isSoftwareGl;
        bridgeGroup.add(post);
      }
    }

    // Viga estructural inferior
    const girder = new THREE.Mesh(
      new THREE.BoxGeometry(segLen + 0.04, 0.34, deckWidth - 0.5),
      stoneMat,
    );
    girder.position.set(xm, ym - 0.4, 0);
    girder.rotation.z = slope;
    bridgeGroup.add(girder);
  }

  // Pilares de piedra y arco bajo el puente
  for (const px of [-6.8, 0, 6.8]) {
    if (px === 0) {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(6.9, 0.36, 10, 32, Math.PI),
        stoneMat,
      );
      arch.position.set(0, -5.6, -1.55);
      bridgeGroup.add(arch);
      const arch2 = arch.clone();
      arch2.position.z = 1.55;
      bridgeGroup.add(arch2);
    } else {
      const pier = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 5.2, 4.6),
        stoneMat,
      );
      pier.position.set(px, -1.0, 0);
      pier.receiveShadow = true;
      bridgeGroup.add(pier);
    }
  }

  // Farolas dramáticas a lo largo del puente
  const lampXs = [-5.4, -1.8, 1.8, 5.4];
  for (let i = 0; i < lampXs.length; i++) {
    const lx = lampXs[i];
    const ly = bridgeHeightAt(lx);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      emissive: initialTheme.lampColor,
      emissiveIntensity: initialTheme.lampIntensity,
      roughness: 0.18,
      metalness: 0.1,
    });
    lampBulbMaterials.push(bulbMat);

    const lantern = buildLanternPost(bulbMat, ironMat, railAccentMat);
    lantern.position.set(lx, ly + 0.02, -1.96);
    lantern.rotation.y = Math.PI / 2;
    bridgeGroup.add(lantern);

    // Luz puntual real para las 2 farolas centrales (balance visual/rendimiento)
    if (i === 1 || i === 2) {
      const pt = new THREE.PointLight(initialTheme.lampColor, 6.5, 11, 1.8);
      pt.position.set(lx, ly + 2.55, -1.58);
      bridgeGroup.add(pt);
      lampLights.push(pt);
    }
  }

  scene.add(bridgeGroup);

  // ---- RÍO ANIMADO ----
  const waterMaterial = new THREE.MeshStandardMaterial({
    color: initialTheme.waterColor,
    map: waterTexture,
    roughness: 0.22,
    metalness: 0.65,
    emissive: initialTheme.waterHighlight,
    emissiveIntensity: 0.14,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), waterMaterial);
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.9;
  water.receiveShadow = true;
  scene.add(water);

  // ---- ORILLAS, ACANTILADOS Y BOSQUE INSTANCIADO ----
  const cliffMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    color: '#2B2F3D',
    roughness: 0.92,
    metalness: 0.04,
  });
  for (const side of [-1, 1]) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(24, 5.2, 48), cliffMat);
    bank.position.set(side * 20.5, -1.3, -4);
    bank.receiveShadow = true;
    scene.add(bank);

    // Crestas de roca secundarias para silueta natural
    for (let k = 0; k < 4; k++) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6 + (k % 2) * 1.1, 0), cliffMat);
      rock.position.set(side * (12.5 + k * 2.2), 0.3 + (k % 2) * 1.2, -10 - k * 4.5);
      rock.scale.set(1.2, 1.4, 1.1);
      rock.rotation.set(k * 0.4, k * 1.1, 0);
      scene.add(rock);
    }
  }

  // Árboles estilizados instanciados (copas y troncos)
  const treeCount = 34;
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 1.8, 6);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#2F2420', roughness: 0.95 });
  const coneGeo = new THREE.ConeGeometry(1.15, 3.2, 7);
  const leafMat = new THREE.MeshStandardMaterial({ color: '#1B3A3D', roughness: 0.85, metalness: 0.04 });

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const canopies = new THREE.InstancedMesh(coneGeo, leafMat, treeCount);
  const canopiesUpper = new THREE.InstancedMesh(coneGeo, leafMat, treeCount);

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  for (let i = 0; i < treeCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (11.5 + ((i * 5.7) % 14));
    const z = -6 - ((i * 7.3) % 34) + (i % 5) * 1.8;
    const sc = 0.85 + ((i * 19) % 10) * 0.055;

    dummy.position.set(x, 2.0 * sc * 0.7 + 0.5, z);
    dummy.scale.set(sc, sc, sc);
    dummy.rotation.set(0, i * 1.1, 0);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 3.4 * sc * 0.75 + 0.8, z);
    dummy.scale.set(sc * 1.05, sc, sc * 1.05);
    dummy.updateMatrix();
    canopies.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 4.9 * sc * 0.75 + 1.0, z);
    dummy.scale.set(sc * 0.75, sc * 0.85, sc * 0.75);
    dummy.updateMatrix();
    canopiesUpper.setMatrixAt(i, dummy.matrix);

    tint.setHSL(0.49 + ((i % 4) - 2) * 0.02, 0.32, 0.22 + (i % 5) * 0.03);
    canopies.setColorAt(i, tint);
    canopiesUpper.setColorAt(i, tint.clone().offsetHSL(0, 0, 0.04));
  }
  trunks.computeBoundingSphere();
  canopies.computeBoundingSphere();
  canopiesUpper.computeBoundingSphere();
  scene.add(trunks, canopies, canopiesUpper);

  // Silueta de ciudad/montañas lejanas para profundidad cinematográfica vertical
  const distantMat = new THREE.MeshStandardMaterial({
    color: '#171C2C',
    roughness: 0.9,
    metalness: 0.15,
  });
  for (let i = 0; i < 16; i++) {
    const bw = 2.6 + (i % 4) * 1.1;
    const bh = 5 + ((i * 7) % 13);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 2.8), distantMat);
    tower.position.set(-28 + i * 3.8, bh / 2 - 2.2, -38 - (i % 3) * 5);
    scene.add(tower);
  }

  // Nubes estilizadas flotantes
  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#CFD8E8',
    roughness: 0.96,
    metalness: 0.0,
    transparent: true,
    opacity: 0.32,
  });
  for (let i = 0; i < 6; i++) {
    const cluster = new THREE.Group();
    for (let p = 0; p < 3; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(2.1 - p * 0.35, 10, 8), cloudMat);
      puff.position.set((p - 1) * 1.9, (p === 1 ? 0.5 : 0), 0);
      puff.scale.set(1.4, 0.58, 0.9);
      cluster.add(puff);
    }
    cluster.position.set(-18 + i * 7.5, 13 + (i % 3) * 2.5, -34 - (i % 2) * 8);
    cloudGroup.add(cluster);
  }
  scene.add(cloudGroup);

  // ---- PARTÍCULAS ATMOSFÉRICAS (luciérnagas, ascuas, lluvia o niebla) ----
  const particleCount = 160;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleSpeeds = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 26;
    particlePositions[i * 3 + 1] = Math.random() * 14 - 0.5;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 22;
    particleSpeeds[i * 3] = (Math.random() - 0.5) * 0.6;
    particleSpeeds[i * 3 + 1] = 0.25 + Math.random() * 0.8;
    particleSpeeds[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particleMaterial = new THREE.PointsMaterial({
    color: initialTheme.particleColor,
    size: 0.14,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(particleGeo, particleMaterial);
  particles.frustumCulled = false;
  scene.add(particles);

  const applyTheme = (theme: WorldTheme) => {
    paintSkyCanvas(skyCanvas, theme);
    skyTexture.needsUpdate = true;
    (scene.fog as THREE.FogExp2).color.set(theme.fogColor);
    (scene.fog as THREE.FogExp2).density = theme.fogDensity;

    keyLight.color.set(theme.keyColor);
    keyLight.intensity = theme.keyIntensity;
    hemiLight.color.set(theme.hemiSky);
    hemiLight.groundColor.set(theme.hemiGround);
    hemiLight.intensity = theme.hemiIntensity;
    rimLight.color.set(theme.rimColor);
    rimLight.intensity = theme.rimIntensity;

    for (const mat of lampBulbMaterials) {
      mat.emissive.set(theme.lampColor);
      mat.emissiveIntensity = theme.lampIntensity;
    }
    for (const pt of lampLights) {
      pt.color.set(theme.lampColor);
      pt.intensity = theme.lampIntensity * 2.8;
    }

    waterMaterial.color.set(theme.waterColor);
    waterMaterial.emissive.set(theme.waterHighlight);
    bridgeDeckMaterial.color.set(theme.bridgeTint);

    particleMaterial.color.set(theme.particleColor);
    particleMaterial.size = theme.particleMode === 'lluvia' ? 0.1 : theme.particleMode === 'niebla' ? 0.24 : 0.14;
    particleMaterial.opacity = theme.particleMode === 'niebla' ? 0.35 : 0.85;
    (moonGlow.material as THREE.MeshBasicMaterial).color.set(theme.rimColor);
  };

  const update = (time: number, dt: number, theme: WorldTheme) => {
    // Agua en movimiento continuo
    waterTexture.offset.x = (time * 0.045) % 1;
    waterTexture.offset.y = Math.sin(time * 0.3) * 0.03;

    // Nubes con deriva lenta
    cloudGroup.position.x = Math.sin(time * 0.08) * 3.2;

    // Partículas según el clima del tema
    const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < particleCount; i++) {
      const ix = i * 3;
      if (theme.particleMode === 'lluvia') {
        particlePositions[ix + 1] -= dt * (11 + particleSpeeds[ix + 1] * 4);
        particlePositions[ix] -= dt * 1.4;
        if (particlePositions[ix + 1] < -0.5) {
          particlePositions[ix + 1] = 13;
          particlePositions[ix] = (Math.random() - 0.5) * 26;
        }
      } else if (theme.particleMode === 'ascuas') {
        particlePositions[ix + 1] += dt * (0.7 + particleSpeeds[ix + 1]);
        particlePositions[ix] += Math.sin(time * 1.6 + i) * dt * 0.35;
        if (particlePositions[ix + 1] > 12) {
          particlePositions[ix + 1] = 0.4;
        }
      } else {
        particlePositions[ix] += Math.sin(time * 0.7 + i) * dt * 0.28;
        particlePositions[ix + 1] += Math.cos(time * 0.9 + i * 0.6) * dt * 0.2;
      }
    }
    posAttr.needsUpdate = true;

    // Parpadeo sutil de las farolas
    const flicker = 0.92 + Math.sin(time * 3.7) * 0.05 + Math.sin(time * 11.3) * 0.03;
    for (let i = 0; i < lampLights.length; i++) {
      lampLights[i].intensity = theme.lampIntensity * 2.8 * flicker;
    }
  };

  const dispose = () => {
    skyTexture.dispose();
    woodTex.dispose();
    stoneTex.dispose();
    waterTexture.dispose();
    envTexture.dispose();
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.InstancedMesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  };

  return {
    scene,
    camera,
    keyLight,
    hemiLight,
    rimLight,
    lampLights,
    lampBulbMaterials,
    skyMaterial,
    skyCanvas,
    skyTexture,
    waterTexture,
    waterMaterial,
    particles,
    particleMaterial,
    particlePositions,
    particleSpeeds,
    moonMesh,
    moonGlow,
    bridgeDeckMaterial,
    cloudGroup,
    applyTheme,
    update,
    dispose,
  };
}
