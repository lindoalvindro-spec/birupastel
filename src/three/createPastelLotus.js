import * as THREE from 'three';
import gsap from 'gsap';

/**
 * Generates a soft radial glow texture on an offscreen canvas.
 */
function createGlowTexture(stops) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a dreamy Pastel Sky daylight environment map via PMREMGenerator
 * so clearcoat, iridescence, sheen, and dew drops catch soft baby-blue & warm sunlight reflections.
 * Returns the full WebGLRenderTarget so caller can properly dispose it.
 */
function createPastelSkyEnvRT(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();

  const disposables = [];
  const addGeo = (g) => {
    disposables.push(g);
    return g;
  };
  const addMat = (m) => {
    disposables.push(m);
    return m;
  };

  // Soft powder-blue sky dome
  const dome = new THREE.Mesh(
    addGeo(new THREE.SphereGeometry(20, 24, 16)),
    addMat(new THREE.MeshBasicMaterial({ color: 0xcbe6ff, side: THREE.BackSide }))
  );
  envScene.add(dome);

  // Overhead warm sunlit cloud softbox
  const sunPanel = new THREE.Mesh(
    addGeo(new THREE.CircleGeometry(7, 24)),
    addMat(new THREE.MeshBasicMaterial({ color: 0xfff8e2, side: THREE.DoubleSide }))
  );
  sunPanel.position.set(5, 11, 6);
  sunPanel.lookAt(0, 0, 0);
  envScene.add(sunPanel);

  // Dreamy periwinkle-sky side rim strip
  const skyStrip = new THREE.Mesh(
    addGeo(new THREE.PlaneGeometry(14, 5)),
    addMat(new THREE.MeshBasicMaterial({ color: 0x9acaff, side: THREE.DoubleSide }))
  );
  skyStrip.position.set(-10, 4, -5);
  skyStrip.lookAt(0, 0, 0);
  envScene.add(skyStrip);

  // Soft cotton-candy blush opposing highlight
  const blushStrip = new THREE.Mesh(
    addGeo(new THREE.PlaneGeometry(10, 4)),
    addMat(new THREE.MeshBasicMaterial({ color: 0xffe0ef, side: THREE.DoubleSide }))
  );
  blushStrip.position.set(9, 2.5, -4);
  blushStrip.lookAt(0, 0, 0);
  envScene.add(blushStrip);

  // Warm Nailong butter-yellow bounce from heart/water below
  const butterBounce = new THREE.Mesh(
    addGeo(new THREE.CircleGeometry(7, 24)),
    addMat(new THREE.MeshBasicMaterial({ color: 0xffe291, side: THREE.DoubleSide }))
  );
  butterBounce.position.set(0, -6, 1.5);
  butterBounce.lookAt(0, 0, 0);
  envScene.add(butterBounce);

  const envRT = pmrem.fromScene(envScene, 0.05);
  disposables.forEach((d) => d.dispose());
  pmrem.dispose();
  return envRT;
}

/**
 * Generates a paired set of painterly botanical textures (256x384 for fast mobile startup & low VRAM):
 * color map (sRGB), emissive heart/edge map (sRGB), bump map (linear), roughness map (linear).
 */
function createBotanicalPetalMaps(palette) {
  const width = 256;
  const height = 384;

  const mkCanvas = () => {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    return [c, c.getContext('2d')];
  };

  const [colorCanvas, cCtx] = mkCanvas();
  const [emissiveCanvas, eCtx] = mkCanvas();
  const [bumpCanvas, bCtx] = mkCanvas();
  const [roughCanvas, rCtx] = mkCanvas();

  // 1. Multi-stop painterly base-to-tip pastel gradient
  const grad = cCtx.createLinearGradient(0, height, 0, 0);
  palette.stops.forEach(([pos, hex]) => grad.addColorStop(1 - pos, hex));
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, width, height);

  // Lateral edge highlight/blush so overlapping pastel petals separate cleanly
  const sideGradLeft = cCtx.createLinearGradient(0, 0, width * 0.42, 0);
  sideGradLeft.addColorStop(0, palette.edgeTint);
  sideGradLeft.addColorStop(0.55, palette.edgeFade);
  sideGradLeft.addColorStop(1, 'rgba(0,0,0,0)');
  cCtx.fillStyle = sideGradLeft;
  cCtx.fillRect(0, 0, width * 0.42, height);

  const sideGradRight = cCtx.createLinearGradient(width, 0, width * 0.58, 0);
  sideGradRight.addColorStop(0, palette.edgeTint);
  sideGradRight.addColorStop(0.55, palette.edgeFade);
  sideGradRight.addColorStop(1, 'rgba(0,0,0,0)');
  cCtx.fillStyle = sideGradRight;
  cCtx.fillRect(width * 0.58, 0, width * 0.42, height);

  // Subtle base shading for natural depth
  const baseAO = cCtx.createRadialGradient(
    width * 0.5,
    height * 1.02,
    6,
    width * 0.5,
    height * 0.92,
    width * 0.58
  );
  baseAO.addColorStop(0, palette.baseShadow);
  baseAO.addColorStop(1, 'rgba(0,0,0,0)');
  cCtx.fillStyle = baseAO;
  cCtx.fillRect(0, height * 0.55, width, height * 0.45);

  // Luminous painted lotus tip blush
  const tipBlush = cCtx.createRadialGradient(
    width * 0.5,
    height * 0.08,
    6,
    width * 0.5,
    height * 0.14,
    width * 0.62
  );
  tipBlush.addColorStop(0, palette.tipBlush);
  tipBlush.addColorStop(0.55, palette.tipBlushMid);
  tipBlush.addColorStop(1, 'rgba(0,0,0,0)');
  cCtx.fillStyle = tipBlush;
  cCtx.fillRect(0, 0, width, height * 0.58);

  // 2. Emissive warm subsurface glow & crisp rim
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, width, height);

  const heartGlow = eCtx.createRadialGradient(
    width * 0.5,
    height * 0.96,
    6,
    width * 0.5,
    height * 0.78,
    height * 0.52
  );
  heartGlow.addColorStop(0.0, palette.emissiveBase);
  heartGlow.addColorStop(0.45, palette.emissiveMid);
  heartGlow.addColorStop(1.0, 'rgba(0,0,0,0)');
  eCtx.fillStyle = heartGlow;
  eCtx.fillRect(0, 0, width, height);

  const tipRimGlow = eCtx.createLinearGradient(0, 0, 0, height * 0.28);
  tipRimGlow.addColorStop(0, palette.emissiveTip);
  tipRimGlow.addColorStop(1, 'rgba(0,0,0,0)');
  eCtx.fillStyle = tipRimGlow;
  eCtx.fillRect(0, 0, width, height * 0.28);

  // 3. Bump & Roughness bases
  bCtx.fillStyle = 'rgb(122,122,122)';
  bCtx.fillRect(0, 0, width, height);

  const rGrad = rCtx.createLinearGradient(0, height, 0, 0);
  rGrad.addColorStop(0.0, 'rgb(154,154,154)');
  rGrad.addColorStop(0.45, 'rgb(124,124,124)');
  rGrad.addColorStop(0.85, 'rgb(84,84,84)');
  rGrad.addColorStop(1.0, 'rgb(64,64,64)');
  rCtx.fillStyle = rGrad;
  rCtx.fillRect(0, 0, width, height);

  // 4. Radiating botanical veins across all 4 maps
  const veinCount = 17;
  for (let i = -veinCount; i <= veinCount; i++) {
    const t = i / veinCount;
    const isCenter = i === 0;
    const isMajor = Math.abs(i) % 3 === 0;
    const cp1x = width * 0.5 + t * 72;
    const cp2x = width * 0.5 + t * 132;
    const endX = width * 0.5 + t * 58;
    const endY = height * (0.02 + Math.pow(Math.abs(t), 1.6) * 0.26);

    const drawPath = (ctx) => {
      ctx.beginPath();
      ctx.moveTo(width * 0.5 + t * 11, height);
      ctx.bezierCurveTo(cp1x, height * 0.68, cp2x, height * 0.34, endX, endY);
      ctx.stroke();
    };

    cCtx.save();
    cCtx.lineCap = 'round';
    cCtx.strokeStyle = isMajor ? palette.veinMajor : palette.veinMinor;
    cCtx.lineWidth = isCenter ? 2.2 : isMajor ? 1.3 : 0.7;
    cCtx.globalAlpha = isCenter ? 0.55 : isMajor ? 0.38 : 0.22;
    drawPath(cCtx);
    cCtx.restore();

    if (isMajor) {
      eCtx.save();
      eCtx.lineCap = 'round';
      eCtx.strokeStyle = palette.emissiveVein;
      eCtx.lineWidth = isCenter ? 1.8 : 0.9;
      eCtx.globalAlpha = isCenter ? 0.55 : 0.26;
      drawPath(eCtx);
      eCtx.restore();
    }

    bCtx.save();
    bCtx.lineCap = 'round';
    bCtx.strokeStyle = isCenter ? 'rgb(225,225,225)' : isMajor ? 'rgb(190,190,190)' : 'rgb(154,154,154)';
    bCtx.lineWidth = isCenter ? 2.4 : isMajor ? 1.4 : 0.7;
    bCtx.globalAlpha = isCenter ? 0.8 : isMajor ? 0.5 : 0.32;
    drawPath(bCtx);
    bCtx.restore();

    if (isMajor) {
      rCtx.save();
      rCtx.lineCap = 'round';
      rCtx.strokeStyle = 'rgb(62,62,62)';
      rCtx.lineWidth = isCenter ? 2.2 : 1.2;
      rCtx.globalAlpha = 0.45;
      drawPath(rCtx);
      rCtx.restore();
    }
  }

  // Pearl shimmer sparkles near petal crest
  cCtx.save();
  for (let i = 0; i < 42; i++) {
    const px = width * (0.14 + ((i * 73) % 72) / 100);
    const py = height * (0.06 + ((i * 37) % 64) / 100);
    const rad = 0.6 + (i % 3) * 0.5;
    cCtx.fillStyle = i % 3 === 0 ? 'rgba(255,244,205,0.4)' : 'rgba(255,255,255,0.35)';
    cCtx.beginPath();
    cCtx.arc(px, py, rad, 0, Math.PI * 2);
    cCtx.fill();
  }
  cCtx.restore();

  // Crisp pastel rim hairline
  cCtx.save();
  const edgeGlow = cCtx.createLinearGradient(0, 0, width, 0);
  edgeGlow.addColorStop(0.0, palette.rimHairline);
  edgeGlow.addColorStop(0.05, 'rgba(255,255,255,0)');
  edgeGlow.addColorStop(0.95, 'rgba(255,255,255,0)');
  edgeGlow.addColorStop(1.0, palette.rimHairline);
  cCtx.fillStyle = edgeGlow;
  cCtx.fillRect(0, 0, width, height);
  cCtx.restore();

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 4;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 4;

  return { colorMap, emissiveMap, bumpMap, roughnessMap };
}

/**
 * Generates a soft pastel eucalyptus-teal lily-pad texture with delicate radiating veins.
 */
function createLilyPadMaps() {
  const size = 256;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = cCanvas.height = size;
  const ctx = cCanvas.getContext('2d');

  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.5);
  grad.addColorStop(0.0, '#9bd6cb');
  grad.addColorStop(0.35, '#73b8b2');
  grad.addColorStop(0.75, '#599ca1');
  grad.addColorStop(0.93, '#7fc2bd');
  grad.addColorStop(1.0, '#bfe6df');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.strokeStyle = 'rgba(232, 250, 248, 0.42)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(
      cx + Math.cos(a + 0.08) * size * 0.26,
      cy + Math.sin(a + 0.08) * size * 0.26,
      cx + Math.cos(a) * size * 0.48,
      cy + Math.sin(a) * size * 0.48
    );
    ctx.stroke();
  }
  ctx.restore();

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

/**
 * Generates a dreamy sunlit pastel moon/sun halo texture for the sky horizon.
 */
function createPastelSunMoonTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  const halo = ctx.createRadialGradient(size * 0.5, size * 0.5, 16, size * 0.5, size * 0.5, size * 0.48);
  halo.addColorStop(0.0, 'rgba(255, 251, 232, 0.92)');
  halo.addColorStop(0.28, 'rgba(255, 232, 158, 0.48)');
  halo.addColorStop(0.62, 'rgba(182, 222, 255, 0.2)');
  halo.addColorStop(1.0, 'rgba(182, 222, 255, 0.0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  const discCanvas = document.createElement('canvas');
  discCanvas.width = discCanvas.height = size;
  const dCtx = discCanvas.getContext('2d');

  const dGrad = dCtx.createLinearGradient(size * 0.32, size * 0.25, size * 0.68, size * 0.72);
  dGrad.addColorStop(0.0, '#ffffff');
  dGrad.addColorStop(0.55, '#fff4cf');
  dGrad.addColorStop(1.0, '#ffe08a');
  dCtx.fillStyle = dGrad;
  dCtx.beginPath();
  dCtx.arc(size * 0.5, size * 0.5, 36, 0, Math.PI * 2);
  dCtx.fill();

  ctx.drawImage(discCanvas, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a custom GLSL pastel sky reflective lagoon ShaderMaterial
 * with concentric bloom ripples, tap wave pulse, warm golden reflection, and sunlight glitter.
 */
function createReflectiveWaterMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uGlow: { value: 0 },
      uRippleAlpha: { value: 0 },
      uTapTime: { value: 0 },
      uTapStrength: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uGlow;
      uniform float uRippleAlpha;
      uniform float uTapTime;
      uniform float uTapStrength;

      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float dist = length(p);

        float edgeMask = 1.0 - smoothstep(0.45, 0.98, dist);
        if (edgeMask <= 0.002) discard;

        float wave1 = sin(dist * 32.0 - uTime * 1.45) * 0.5 + 0.5;
        float wave2 = sin(dist * 20.0 - uTime * 0.92 + 1.4) * 0.5 + 0.5;
        float rings = pow(wave1, 4.0) * 0.62 + pow(wave2, 3.0) * 0.38;
        float ringMask = smoothstep(0.05, 0.16, dist) * (1.0 - smoothstep(0.28, 0.92, dist));

        float tapDist = abs(dist - uTapTime * 0.85);
        float tapRing = exp(-tapDist * tapDist * 240.0) * uTapStrength;

        // Luminous pastel sky-blue lagoon water
        vec3 outerWater = vec3(0.56, 0.78, 0.97);
        vec3 centerWater = vec3(0.42, 0.68, 0.93);
        vec3 col = mix(centerWater, outerWater, smoothstep(0.0, 0.8, dist));

        // Warm butter-gold + sky-pearl reflection beneath the blooming lotus
        float heartRef = exp(-dist * dist * 14.0);
        float skyRef = exp(-pow(dist - 0.23, 2.0) * 22.0);
        col += vec3(0.95, 0.82, 0.42) * heartRef * (0.12 + uGlow * 0.28);
        col += vec3(0.84, 0.92, 1.0) * skyRef * (0.14 + uGlow * 0.18);

        // Soft sunlit shimmer path across the water
        float sunLane = exp(-pow(p.x - 0.16 + sin(p.y * 8.0 + uTime * 0.6) * 0.03, 2.0) * 16.0);
        float sparkle = sin(p.y * 40.0 - uTime * 1.1) * sin(p.x * 24.0 + uTime * 0.8);
        float shimmer = sunLane * smoothstep(0.25, -0.78, p.y) * (0.3 + max(0.0, sparkle) * 0.7);
        col += vec3(1.0, 0.98, 0.92) * shimmer * 0.26;

        // Crisp white-pearl & butter-gold ripple crests
        vec3 ringColor = mix(vec3(0.92, 0.97, 1.0), vec3(1.0, 0.92, 0.72), heartRef * 1.6);
        col += ringColor * rings * ringMask * (0.14 + uRippleAlpha * 0.28);

        // Expanding golden-white tap wave ring
        col += vec3(1.0, 0.96, 0.82) * tapRing * 0.62;

        float micro = sin(vWorldPos.x * 11.0 + uTime * 0.7) * cos(vWorldPos.z * 9.0 - uTime * 0.5);
        col += vec3(0.86, 0.95, 1.0) * max(0.0, micro) * ringMask * 0.07;

        float alpha = edgeMask * (0.64 + heartRef * 0.18 + tapRing * 0.32);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.9));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

function createTinyDriftingPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.06);
  shape.bezierCurveTo(0.045, -0.02, 0.042, 0.045, 0, 0.075);
  shape.bezierCurveTo(-0.042, 0.045, -0.045, -0.02, 0, -0.06);
  return new THREE.ShapeGeometry(shape, 10);
}

function buildPetalSpine(cfg, pose, steps) {
  const pts = [];
  let y = 0;
  let z = 0;
  const dl = cfg.length / steps;
  for (let j = 0; j <= steps; j++) {
    const v = j / steps;
    pts.push({ v, y, z });
    const t = Math.pow(v, pose.pow ?? 0.9);
    const theta = pose.baseAngle + (pose.tipAngle - pose.baseAngle) * t;
    y += Math.cos(theta) * dl;
    z += Math.sin(theta) * dl;
  }
  return pts;
}

function evalPetalVertex(u, vIndex, spinePts, pose, cfg) {
  const s = u * 2 - 1;
  const v = spinePts[vIndex].v;
  const spineY = spinePts[vIndex].y;
  const spineZ = spinePts[vIndex].z;

  const env =
    Math.pow(Math.sin(Math.PI * Math.pow(v, 0.82)), 0.68) *
    (0.18 + 0.82 * (1 - Math.pow(v, 2.8) * 0.22));
  const halfWidth = cfg.width * 0.5 * env * (pose.widthScale ?? 1.0);
  const x = s * halfWidth;

  const cupProfile = s * s * Math.sin(Math.PI * v) * pose.cup;
  const keelRidge = (1 - Math.abs(s)) * Math.sin(Math.PI * Math.pow(v, 0.72)) * (cfg.keel ?? 0.022);
  const z = spineZ - cupProfile + keelRidge;

  const ripple = Math.sin(v * Math.PI * 2.8) * Math.pow(Math.abs(s), 1.7) * (pose.ripple ?? 0.0);

  return [x, spineY + ripple, z];
}

function createPetalGeometry(cfg) {
  const uSeg = 18;
  const vSeg = 26;
  const vertCount = (uSeg + 1) * (vSeg + 1);

  const budSpine = buildPetalSpine(cfg, cfg.bud, vSeg);
  const halfSpine = buildPetalSpine(cfg, cfg.half, vSeg);
  const openSpine = buildPetalSpine(cfg, cfg.open, vSeg);

  const budPos = new Float32Array(vertCount * 3);
  const halfPos = new Float32Array(vertCount * 3);
  const openPos = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];

  let ptr = 0;
  let uvPtr = 0;
  for (let j = 0; j <= vSeg; j++) {
    const v = j / vSeg;
    for (let i = 0; i <= uSeg; i++) {
      const u = i / uSeg;
      const [bx, by, bz] = evalPetalVertex(u, j, budSpine, cfg.bud, cfg);
      const [hx, hy, hz] = evalPetalVertex(u, j, halfSpine, cfg.half, cfg);
      const [ox, oy, oz] = evalPetalVertex(u, j, openSpine, cfg.open, cfg);

      budPos[ptr] = bx;
      budPos[ptr + 1] = by;
      budPos[ptr + 2] = bz;

      halfPos[ptr] = hx;
      halfPos[ptr + 1] = hy;
      halfPos[ptr + 2] = hz;

      openPos[ptr] = ox;
      openPos[ptr + 1] = oy;
      openPos[ptr + 2] = oz;
      ptr += 3;

      uvs[uvPtr++] = u;
      uvs[uvPtr++] = v;
    }
  }

  for (let j = 0; j < vSeg; j++) {
    for (let i = 0; i < uSeg; i++) {
      const a = j * (uSeg + 1) + i;
      const b = a + 1;
      const c = (j + 1) * (uSeg + 1) + i;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const computeNormalsFor = (positions) => {
    const temp = new THREE.BufferGeometry();
    temp.setIndex(indices);
    temp.setAttribute('position', new THREE.BufferAttribute(positions.slice(), 3));
    temp.computeVertexNormals();
    const out = temp.attributes.normal.array.slice();
    temp.dispose();
    return out;
  };

  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position', new THREE.BufferAttribute(budPos, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();

  const halfPosAttr = new THREE.Float32BufferAttribute(halfPos, 3);
  halfPosAttr.name = 'half';
  const halfNormAttr = new THREE.Float32BufferAttribute(computeNormalsFor(halfPos), 3);
  halfNormAttr.name = 'half';

  const openPosAttr = new THREE.Float32BufferAttribute(openPos, 3);
  openPosAttr.name = 'open';
  const openNormAttr = new THREE.Float32BufferAttribute(computeNormalsFor(openPos), 3);
  openNormAttr.name = 'open';

  geometry.morphAttributes.position = [halfPosAttr, openPosAttr];
  geometry.morphAttributes.normal = [halfNormAttr, openNormAttr];
  geometry.userData.spines = { budSpine, halfSpine, openSpine };

  return geometry;
}

function applyBezierMorph(mesh, b) {
  const clamped = Math.max(-0.04, Math.min(1.08, b));
  mesh.morphTargetInfluences[0] = 2 * clamped * (1 - clamped);
  mesh.morphTargetInfluences[1] = clamped * clamped;
}

/**
 * Mounts the luminous procedural 3D Pastel Sky Lotus blooming scene driven by GSAP.
 */
export function createPastelLotus(container, { onBloomProgress, onBloomComplete, onContextLost } = {}) {
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const handleContextLost = (e) => {
    e.preventDefault();
    if (onContextLost) onContextLost();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xd4ebff, 0.03);

  const geometries = [];
  const materials = [];
  const textures = [];
  const instancedMeshes = [];

  const trackGeo = (g) => {
    geometries.push(g);
    return g;
  };
  const trackMat = (m) => {
    materials.push(m);
    return m;
  };
  const trackTex = (t) => {
    textures.push(t);
    return t;
  };
  const trackInst = (im) => {
    instancedMeshes.push(im);
    return im;
  };

  // Pastel daylight environment map (track full RT for proper cleanup!)
  const envRT = createPastelSkyEnvRT(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.72;

  const camera = new THREE.PerspectiveCamera(37, width / height, 0.1, 60);
  const camState = { progress: 0, lookY: 0.34, orbitYaw: -0.32 };
  const computeCameraPose = (aspect) => {
    const portraitScale = Math.max(1.0, 0.94 / Math.max(aspect, 0.38));
    const startDist = 4.25 * portraitScale;
    const endDist = 4.65 * portraitScale;
    const dist = THREE.MathUtils.lerp(startDist, endDist, camState.progress);
    const startY = 1.68 * Math.pow(portraitScale, 0.32);
    const endY = 3.25 * Math.pow(portraitScale, 0.42);
    const y = THREE.MathUtils.lerp(startY, endY, camState.progress);
    return { dist, y };
  };
  const initPose = computeCameraPose(width / height);
  camera.position.set(
    Math.sin(camState.orbitYaw) * initPose.dist,
    initPose.y,
    Math.cos(camState.orbitYaw) * initPose.dist
  );
  camera.lookAt(0, camState.lookY, 0);

  // ── Bright Pastel Daylight 3-Point Lighting + Warm Butter-Gold Heart ──
  const hemiLight = new THREE.HemisphereLight(0xf6fbff, 0x9ac5f4, 1.25);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff8e8, 1.45);
  keyLight.position.set(3.4, 5.4, 3.8);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x88c5ff, 1.35);
  rimLight.position.set(-3.6, 3.2, -4.6);
  scene.add(rimLight);

  const blushFill = new THREE.DirectionalLight(0xffd7ea, 0.65);
  blushFill.position.set(3.6, 1.8, -2.0);
  scene.add(blushFill);

  const coreLight = new THREE.PointLight(0xffcb59, 0, 5.8, 1.5);
  coreLight.position.set(0, 0.72, 0);
  scene.add(coreLight);

  // ── Main Lotus Assembly ──
  const lotusGroup = new THREE.Group();
  lotusGroup.position.set(0, 0.1, 0);
  scene.add(lotusGroup);

  // ── Luminous Pastel Sky Blue & Butter-Cream Botanical Palettes ──
  const palettes = {
    sepals: {
      stops: [
        [0.0, '#458a8c'],
        [0.3, '#68afa9'],
        [0.65, '#99d1c8'],
        [0.88, '#c5eae3'],
        [1.0, '#eefbf8'],
      ],
      edgeTint: 'rgba(232, 252, 248, 0.55)',
      edgeFade: 'rgba(130, 200, 194, 0.2)',
      baseShadow: 'rgba(32, 84, 92, 0.35)',
      tipBlush: 'rgba(244, 255, 252, 0.65)',
      tipBlushMid: 'rgba(176, 228, 222, 0.25)',
      veinMajor: 'rgba(54, 118, 118, 0.45)',
      veinMinor: 'rgba(235, 252, 250, 0.55)',
      rimHairline: 'rgba(246, 255, 254, 0.78)',
      emissiveBase: 'rgba(128, 214, 208, 0.28)',
      emissiveMid: 'rgba(162, 226, 222, 0.12)',
      emissiveTip: 'rgba(220, 248, 246, 0.18)',
      emissiveVein: 'rgba(182, 236, 232, 0.24)',
    },
    outer: {
      // Cornflower sky -> baby pastel blue -> airy ice blue -> cloud pearl tip
      stops: [
        [0.0, '#4a88d4'],
        [0.24, '#73b0f2'],
        [0.56, '#a5d2ff'],
        [0.82, '#d5ecff'],
        [0.95, '#eef7ff'],
        [1.0, '#ffffff'],
      ],
      edgeTint: 'rgba(255, 255, 255, 0.64)',
      edgeFade: 'rgba(168, 214, 255, 0.24)',
      baseShadow: 'rgba(46, 100, 174, 0.35)',
      tipBlush: 'rgba(255, 242, 249, 0.68)',
      tipBlushMid: 'rgba(202, 228, 255, 0.32)',
      veinMajor: 'rgba(68, 126, 202, 0.42)',
      veinMinor: 'rgba(255, 255, 255, 0.5)',
      rimHairline: 'rgba(255, 255, 255, 0.85)',
      emissiveBase: 'rgba(255, 212, 120, 0.45)',
      emissiveMid: 'rgba(154, 208, 255, 0.2)',
      emissiveTip: 'rgba(235, 247, 255, 0.24)',
      emissiveVein: 'rgba(206, 232, 255, 0.3)',
    },
    mid: {
      // Dreamy pastel periwinkle -> powder sky blue -> porcelain white with delicate blush edge
      stops: [
        [0.0, '#6c9ee6'],
        [0.26, '#96c5fa'],
        [0.58, '#c8e4ff'],
        [0.84, '#eaf5ff'],
        [0.96, '#fff4f8'],
        [1.0, '#ffffff'],
      ],
      edgeTint: 'rgba(255, 238, 246, 0.62)',
      edgeFade: 'rgba(196, 226, 255, 0.24)',
      baseShadow: 'rgba(78, 126, 198, 0.3)',
      tipBlush: 'rgba(255, 234, 244, 0.72)',
      tipBlushMid: 'rgba(218, 236, 255, 0.32)',
      veinMajor: 'rgba(98, 146, 214, 0.38)',
      veinMinor: 'rgba(255, 255, 255, 0.55)',
      rimHairline: 'rgba(255, 252, 255, 0.88)',
      emissiveBase: 'rgba(255, 214, 114, 0.58)',
      emissiveMid: 'rgba(182, 220, 255, 0.22)',
      emissiveTip: 'rgba(255, 242, 248, 0.24)',
      emissiveVein: 'rgba(255, 232, 186, 0.32)',
    },
    inner: {
      // Warm Nailong butter-cream base -> soft ivory pearl -> airy baby-blue rim
      stops: [
        [0.0, '#e5a746'],
        [0.24, '#f8d27d'],
        [0.55, '#fff0c8'],
        [0.82, '#fffaf0'],
        [0.95, '#eaf5ff'],
        [1.0, '#ffffff'],
      ],
      edgeTint: 'rgba(214, 236, 255, 0.58)',
      edgeFade: 'rgba(255, 240, 200, 0.24)',
      baseShadow: 'rgba(184, 124, 34, 0.26)',
      tipBlush: 'rgba(235, 247, 255, 0.7)',
      tipBlushMid: 'rgba(255, 242, 208, 0.32)',
      veinMajor: 'rgba(196, 142, 56, 0.34)',
      veinMinor: 'rgba(255, 252, 240, 0.55)',
      rimHairline: 'rgba(255, 255, 255, 0.88)',
      emissiveBase: 'rgba(255, 210, 96, 0.74)',
      emissiveMid: 'rgba(255, 232, 162, 0.28)',
      emissiveTip: 'rgba(242, 250, 255, 0.22)',
      emissiveVein: 'rgba(255, 226, 144, 0.42)',
    },
    core: {
      // Sunny Nailong honey-butter gold -> warm cream -> luminous white tip
      stops: [
        [0.0, '#d98f24'],
        [0.3, '#f7c85c'],
        [0.64, '#ffe59c'],
        [0.88, '#fff7dc'],
        [1.0, '#ffffff'],
      ],
      edgeTint: 'rgba(255, 246, 214, 0.62)',
      edgeFade: 'rgba(255, 226, 144, 0.25)',
      baseShadow: 'rgba(176, 108, 18, 0.26)',
      tipBlush: 'rgba(255, 252, 240, 0.8)',
      tipBlushMid: 'rgba(255, 232, 162, 0.35)',
      veinMajor: 'rgba(196, 126, 32, 0.36)',
      veinMinor: 'rgba(255, 252, 236, 0.55)',
      rimHairline: 'rgba(255, 254, 242, 0.92)',
      emissiveBase: 'rgba(255, 212, 92, 0.88)',
      emissiveMid: 'rgba(255, 226, 132, 0.4)',
      emissiveTip: 'rgba(255, 248, 220, 0.28)',
      emissiveVein: 'rgba(255, 230, 142, 0.52)',
    },
  };

  const makePetalMaterial = (palette, { iridescence, sheenColor, baseEmissive, bumpScale }) => {
    const maps = createBotanicalPetalMaps(palette);
    trackTex(maps.colorMap);
    trackTex(maps.emissiveMap);
    trackTex(maps.bumpMap);
    trackTex(maps.roughnessMap);

    return trackMat(
      new THREE.MeshPhysicalMaterial({
        map: maps.colorMap,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: maps.emissiveMap,
        emissiveIntensity: baseEmissive,
        bumpMap: maps.bumpMap,
        bumpScale,
        roughnessMap: maps.roughnessMap,
        roughness: 1.0,
        metalness: 0.02,
        sheen: 0.85,
        sheenRoughness: 0.36,
        sheenColor: new THREE.Color(sheenColor),
        iridescence,
        iridescenceIOR: 1.36,
        iridescenceThicknessRange: [150, 440],
        clearcoat: 0.2,
        clearcoatRoughness: 0.38,
        side: THREE.DoubleSide,
      })
    );
  };

  const layerMats = {
    sepals: makePetalMaterial(palettes.sepals, {
      iridescence: 0.25,
      sheenColor: 0xc2f2ea,
      baseEmissive: 0.14,
      bumpScale: 0.02,
    }),
    outer: makePetalMaterial(palettes.outer, {
      iridescence: 0.52,
      sheenColor: 0xd8eeff,
      baseEmissive: 0.16,
      bumpScale: 0.017,
    }),
    mid: makePetalMaterial(palettes.mid, {
      iridescence: 0.58,
      sheenColor: 0xffe8f4,
      baseEmissive: 0.18,
      bumpScale: 0.015,
    }),
    inner: makePetalMaterial(palettes.inner, {
      iridescence: 0.38,
      sheenColor: 0xfff0c4,
      baseEmissive: 0.22,
      bumpScale: 0.013,
    }),
    core: makePetalMaterial(palettes.core, {
      iridescence: 0.24,
      sheenColor: 0xffe69c,
      baseEmissive: 0.28,
      bumpScale: 0.011,
    }),
  };

  // Separate permanent bloom glow energy from temporary tap shimmer wave (fixes tap reset bug!)
  const layerEmissiveBase = {
    sepals: 0.14,
    outer: 0.16,
    mid: 0.18,
    inner: 0.22,
    core: 0.28,
  };
  const layerGlowEnergy = {
    sepals: 0,
    outer: 0,
    mid: 0,
    inner: 0,
    core: 0,
  };
  const layerShimmerEnergy = {
    sepals: 0,
    outer: 0,
    mid: 0,
    inner: 0,
    core: 0,
  };

  const layerConfigs = [
    {
      name: 'sepals',
      count: 6,
      radius: 0.28,
      yOffset: -0.05,
      angleOffset: 0,
      length: 0.86,
      width: 0.56,
      keel: 0.024,
      bud:  { baseAngle: 0.90, tipAngle: -0.22, pow: 0.82, cup: 0.032, widthScale: 0.94, ripple: 0.0 },
      half: { baseAngle: 1.18, tipAngle:  0.88, pow: 0.88, cup: 0.05,  widthScale: 0.98, ripple: 0.008 },
      open: { baseAngle: 1.38, tipAngle:  1.88, pow: 1.0,  cup: 0.04,  widthScale: 1.0,  ripple: 0.012 },
      mat: layerMats.sepals,
    },
    {
      name: 'outer',
      count: 8,
      radius: 0.20,
      yOffset: -0.01,
      angleOffset: Math.PI / 8,
      length: 1.48,
      width: 0.68,
      keel: 0.024,
      bud:  { baseAngle: 0.90, tipAngle: -0.96, pow: 0.80, cup: 0.042, widthScale: 0.86, ripple: 0.0 },
      half: { baseAngle: 0.96, tipAngle:  0.46, pow: 0.90, cup: 0.09,  widthScale: 0.96, ripple: 0.01 },
      open: { baseAngle: 1.12, tipAngle:  1.72, pow: 1.05, cup: 0.06,  widthScale: 1.02, ripple: 0.018 },
      mat: layerMats.outer,
    },
    {
      name: 'mid',
      count: 10,
      radius: 0.145,
      yOffset: 0.03,
      angleOffset: Math.PI / 10 + 0.09,
      length: 1.26,
      width: 0.58,
      keel: 0.02,
      bud:  { baseAngle: 0.76, tipAngle: -0.84, pow: 0.82, cup: 0.038, widthScale: 0.84, ripple: 0.0 },
      half: { baseAngle: 0.82, tipAngle:  0.34, pow: 0.92, cup: 0.09,  widthScale: 0.96, ripple: 0.01 },
      open: { baseAngle: 0.86, tipAngle:  1.42, pow: 1.08, cup: 0.09,  widthScale: 1.02, ripple: 0.016 },
      mat: layerMats.mid,
    },
    {
      name: 'inner',
      count: 8,
      radius: 0.095,
      yOffset: 0.07,
      angleOffset: 0.24,
      length: 1.04,
      width: 0.46,
      keel: 0.016,
      bud:  { baseAngle: 0.62, tipAngle: -0.72, pow: 0.84, cup: 0.032, widthScale: 0.82, ripple: 0.0 },
      half: { baseAngle: 0.64, tipAngle:  0.22, pow: 0.95, cup: 0.08,  widthScale: 0.95, ripple: 0.008 },
      open: { baseAngle: 0.56, tipAngle:  1.06, pow: 1.12, cup: 0.10,  widthScale: 1.0,  ripple: 0.012 },
      mat: layerMats.inner,
    },
    {
      name: 'core',
      count: 6,
      radius: 0.055,
      yOffset: 0.1,
      angleOffset: Math.PI / 6 + 0.16,
      length: 0.80,
      width: 0.34,
      keel: 0.012,
      bud:  { baseAngle: 0.44, tipAngle: -0.52, pow: 0.86, cup: 0.025, widthScale: 0.78, ripple: 0.0 },
      half: { baseAngle: 0.42, tipAngle:  0.12, pow: 0.95, cup: 0.065, widthScale: 0.92, ripple: 0.005 },
      open: { baseAngle: 0.34, tipAngle:  0.68, pow: 1.12, cup: 0.08,  widthScale: 1.0,  ripple: 0.008 },
      mat: layerMats.core,
    },
  ];

  // Sparkling crystal dew drops catching pastel sky & sunlight
  const dewGeo = trackGeo(new THREE.SphereGeometry(0.024, 12, 12));
  const dewMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.04,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.33,
      envMapIntensity: 2.0,
      emissive: new THREE.Color(0xcce8ff),
      emissiveIntensity: 0.18,
    })
  );

  const allPetals = [];
  const petalsByLayer = {};
  const layerGroups = {};
  const layerGeos = {};

  layerConfigs.forEach((cfg) => {
    const geo = trackGeo(createPetalGeometry(cfg));
    layerGeos[cfg.name] = geo;
    petalsByLayer[cfg.name] = [];
    const group = new THREE.Group();
    lotusGroup.add(group);
    layerGroups[cfg.name] = group;

    for (let i = 0; i < cfg.count; i++) {
      const mesh = new THREE.Mesh(geo, cfg.mat);
      const angle = cfg.angleOffset + (i / cfg.count) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.rotation.y = angle;

      const shingle = i % 2 === 0 ? 0.008 : -0.008;
      mesh.position.set(0, cfg.yOffset, cfg.radius + shingle);

      const jitter = Math.sin(i * 3.7) * 0.012;
      mesh.scale.set(1 + jitter * 0.35, 1 + jitter * 0.5, 1);
      const baseRotZ = jitter * 0.35;
      mesh.rotation.z = baseRotZ;
      applyBezierMorph(mesh, 0);

      if ((cfg.name === 'outer' && i % 2 === 0) || (cfg.name === 'mid' && i % 3 === 1)) {
        const dropU = i % 2 === 0 ? 0.62 : 0.38;
        const dropVIdx = 15;
        const drop = new THREE.Mesh(dewGeo, dewMat);
        drop.visible = false;
        const { budSpine, halfSpine, openSpine } = geo.userData.spines;
        mesh.userData.dewMeta = {
          drop,
          budP: evalPetalVertex(dropU, dropVIdx, budSpine, cfg.bud, cfg),
          halfP: evalPetalVertex(dropU, dropVIdx, halfSpine, cfg.half, cfg),
          openP: evalPetalVertex(dropU, dropVIdx, openSpine, cfg.open, cfg),
        };
        mesh.add(drop);
      }

      const petalState = {
        layer: cfg.name,
        mesh,
        pivot,
        baseRotZ,
        bloom: 0,
        phase: i * 1.17 + cfg.radius * 18,
        breathSpeed: 0.78 + (i % 3) * 0.14,
        breathAmp: cfg.name === 'sepals' ? 0.02 : cfg.name === 'core' ? 0.016 : 0.025,
      };

      pivot.add(mesh);
      group.add(pivot);
      petalsByLayer[cfg.name].push(petalState);
      allPetals.push(petalState);
    }
  });

  // ── Sunny Butter-Gold Lotus Heart (Pod + Pearl Seeds + 48 Wave Stamens) ──
  const podProfile = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.08, 0.04),
    new THREE.Vector2(0.155, 0.16),
    new THREE.Vector2(0.22, 0.31),
    new THREE.Vector2(0.225, 0.37),
    new THREE.Vector2(0.17, 0.4),
    new THREE.Vector2(0.0, 0.38),
  ];
  const podGeo = trackGeo(new THREE.LatheGeometry(podProfile, 28));
  const podMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4c457,
      roughness: 0.36,
      metalness: 0.25,
      emissive: new THREE.Color(0xffbd42),
      emissiveIntensity: 0.16,
    })
  );
  const heartGroup = new THREE.Group();
  lotusGroup.add(heartGroup);

  const podMesh = new THREE.Mesh(podGeo, podMat);
  podMesh.position.y = 0.06;
  heartGroup.add(podMesh);

  const seedGeo = trackGeo(new THREE.SphereGeometry(0.028, 12, 12));
  const seedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff6d1,
      emissive: new THREE.Color(0xffcb5c),
      emissiveIntensity: 0.22,
      roughness: 0.22,
      metalness: 0.2,
    })
  );
  const seedPositions = [[0, 0.45, 0]];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    seedPositions.push([Math.cos(a) * 0.1, 0.445, Math.sin(a) * 0.1]);
  }
  const seeds = trackInst(new THREE.InstancedMesh(seedGeo, seedMat, seedPositions.length));
  const dummy = new THREE.Object3D();
  seedPositions.forEach(([x, y, z], idx) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(1, 0.72, 1);
    dummy.updateMatrix();
    seeds.setMatrixAt(idx, dummy.matrix);
  });
  seeds.instanceMatrix.needsUpdate = true;

  const stamenCount = 48;
  const filamentGeo = trackGeo(new THREE.CylinderGeometry(0.0045, 0.0068, 0.3, 6));
  filamentGeo.translate(0, 0.15, 0);
  const filamentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffe08c,
      emissive: new THREE.Color(0xf2b141),
      emissiveIntensity: 0.15,
      roughness: 0.34,
      metalness: 0.18,
    })
  );
  const antherGeo = trackGeo(new THREE.SphereGeometry(0.016, 8, 8));
  const antherMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff9e0,
      emissive: new THREE.Color(0xffce5e),
      emissiveIntensity: 0.24,
      roughness: 0.22,
    })
  );

  const filamentInst = trackInst(new THREE.InstancedMesh(filamentGeo, filamentMat, stamenCount));
  const antherInst = trackInst(new THREE.InstancedMesh(antherGeo, antherMat, stamenCount));
  const stamenMeta = [];

  for (let i = 0; i < stamenCount; i++) {
    const angle = (i / stamenCount) * Math.PI * 2;
    const isOuter = i % 2 === 0;
    stamenMeta.push({
      angle,
      radius: isOuter ? 0.225 : 0.185,
      tiltClosed: 0.06 + (i % 3) * 0.03,
      tiltOpen: isOuter ? 0.68 : 0.42,
      scale: (isOuter ? 1.04 : 0.86) + (i % 3) * 0.08,
      phase: angle * 2.0 + (isOuter ? 0.4 : 0.0),
    });
  }

  const updateStamens = (spread, t = 0) => {
    stamenMeta.forEach((s, i) => {
      const wave = Math.sin(t * 1.45 + s.phase) * 0.055 * spread;
      const tilt = THREE.MathUtils.lerp(s.tiltClosed, s.tiltOpen, spread) + wave;
      dummy.position.set(Math.cos(s.angle) * s.radius, 0.18, Math.sin(s.angle) * s.radius);
      dummy.rotation.set(0, -s.angle, 0);
      dummy.rotateZ(-tilt);
      dummy.scale.set(1, s.scale, 1);
      dummy.updateMatrix();
      filamentInst.setMatrixAt(i, dummy.matrix);

      dummy.translateY(0.3 * s.scale);
      dummy.scale.set(1.15, 1.85, 1.15);
      dummy.updateMatrix();
      antherInst.setMatrixAt(i, dummy.matrix);
    });
    filamentInst.instanceMatrix.needsUpdate = true;
    antherInst.instanceMatrix.needsUpdate = true;
  };
  updateStamens(0, 0);
  heartGroup.add(seeds, filamentInst, antherInst);

  // ── Layered Sunny-Gold + Sky-Pearl Halo Sprite ──
  const haloTex = trackTex(
    createGlowTexture([
      [0.0, 'rgba(255, 240, 178, 0.72)'],
      [0.28, 'rgba(255, 218, 128, 0.34)'],
      [0.58, 'rgba(170, 218, 255, 0.18)'],
      [1.0, 'rgba(170, 218, 255, 0.0)'],
    ])
  );
  const haloMat = trackMat(
    new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const haloSprite = new THREE.Sprite(haloMat);
  haloSprite.position.set(0, 0.56, 0);
  lotusGroup.add(haloSprite);

  // Soft sunlit sky beam descending onto the closed bud
  const shaftTex = trackTex(
    createGlowTexture([
      [0.0, 'rgba(255, 255, 255, 0.42)'],
      [0.45, 'rgba(255, 246, 214, 0.16)'],
      [1.0, 'rgba(214, 236, 255, 0.0)'],
    ])
  );
  const shaftMat = trackMat(
    new THREE.SpriteMaterial({
      map: shaftTex,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const shaftSprite = new THREE.Sprite(shaftMat);
  shaftSprite.position.set(0, 1.55, -0.35);
  shaftSprite.scale.set(2.4, 5.2, 1);
  scene.add(shaftSprite);

  // ── Stem anchored deeply below water (y = -0.92 so buoyancy never lifts it above -0.715) ──
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.02, 0),
    new THREE.Vector3(0.03, -0.3, -0.02),
    new THREE.Vector3(-0.02, -0.62, 0.01),
    new THREE.Vector3(0.0, -0.92, 0.0),
  ]);
  const stemGeo = trackGeo(new THREE.TubeGeometry(stemCurve, 18, 0.052, 10, false));
  const stemMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5d9d9a,
      roughness: 0.56,
      metalness: 0.06,
    })
  );
  lotusGroup.add(new THREE.Mesh(stemGeo, stemMat));

  const collarGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.048, -0.08),
        new THREE.Vector2(0.16, -0.06),
        new THREE.Vector2(0.28, -0.02),
        new THREE.Vector2(0.26, 0.04),
      ],
      20
    )
  );
  const collarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x528f8e,
      roughness: 0.56,
      metalness: 0.05,
    })
  );
  lotusGroup.add(new THREE.Mesh(collarGeo, collarMat));

  // ── Pastel Eucalyptus-Teal Lily Pads ──
  const padMap = trackTex(createLilyPadMaps());
  const padMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: padMap,
      roughness: 0.44,
      metalness: 0.02,
      clearcoat: 0.3,
      clearcoatRoughness: 0.34,
      emissive: new THREE.Color(0x3b7a78),
      emissiveIntensity: 0.14,
      side: THREE.DoubleSide,
    })
  );

  const lilyPads = [];
  const padSpecs = [
    { r: 1.05, x: -1.35, z: -0.9, y: -0.68, rot: 0.6, notchStart: 0.14 },
    { r: 0.92, x: 1.38, z: -0.68, y: -0.69, rot: -2.1, notchStart: 0.14 },
    { r: 0.72, x: 0.96, z: 1.12, y: -0.7, rot: 2.3, notchStart: 0.16 },
  ];
  padSpecs.forEach((p, idx) => {
    const geo = trackGeo(new THREE.CircleGeometry(p.r, 32, p.notchStart, Math.PI * 2 - p.notchStart * 2));
    const mesh = new THREE.Mesh(geo, padMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = p.rot;
    mesh.position.set(p.x, p.y, p.z);
    scene.add(mesh);
    lilyPads.push({ mesh, baseY: p.y, baseRot: p.rot, phase: idx * 2.1 });
  });

  // ── Companion Closed Bud (reuses existing outer & sepal petal geometries!) ──
  const budGroup = new THREE.Group();
  budGroup.position.set(-0.98, -0.44, -0.56);
  budGroup.rotation.z = 0.2;
  budGroup.rotation.x = 0.1;
  budGroup.scale.setScalar(0.46);
  for (let i = 0; i < 6; i++) {
    const pm = new THREE.Mesh(layerGeos.outer, layerMats.outer);
    const piv = new THREE.Group();
    piv.rotation.y = (i / 6) * Math.PI * 2;
    pm.position.set(0, -0.01, 0.19 + (i % 2 === 0 ? 0.008 : -0.008));
    applyBezierMorph(pm, 0.0);
    piv.add(pm);
    budGroup.add(piv);

    const sm = new THREE.Mesh(layerGeos.sepals, layerMats.sepals);
    const spiv = new THREE.Group();
    spiv.rotation.y = (i / 6) * Math.PI * 2 + Math.PI / 6;
    sm.position.set(0, -0.05, 0.26);
    applyBezierMorph(sm, 0.04);
    spiv.add(sm);
    budGroup.add(spiv);
  }
  const budStem = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.036, 0.044, 0.62, 8)),
    stemMat
  );
  budStem.position.y = -0.3;
  budGroup.add(budStem);
  scene.add(budGroup);

  // ── Distant Pastel Sun-Halo & Dreamy Cloud Horizon Mist ──
  const sunTex = trackTex(createPastelSunMoonTexture());
  const sunSprite = new THREE.Sprite(
    trackMat(
      new THREE.SpriteMaterial({
        map: sunTex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      })
    )
  );
  sunSprite.position.set(1.55, 2.35, -8.5);
  sunSprite.scale.set(2.45, 2.45, 1);
  scene.add(sunSprite);

  const horizonGlowTex = trackTex(
    createGlowTexture([
      [0.0, 'rgba(255, 255, 255, 0.56)'],
      [0.45, 'rgba(210, 236, 255, 0.28)'],
      [1.0, 'rgba(196, 226, 255, 0.0)'],
    ])
  );
  const horizonMist = new THREE.Sprite(
    trackMat(
      new THREE.SpriteMaterial({
        map: horizonGlowTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    )
  );
  horizonMist.position.set(0, 0.35, -7.8);
  horizonMist.scale.set(11.5, 4.4, 1);
  scene.add(horizonMist);

  // ── Reflective GLSL Pastel Blue Lagoon Water Surface ──
  const waterMat = trackMat(createReflectiveWaterMaterial());
  const waterPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(9.6, 9.6)), waterMat);
  waterPlane.rotation.x = -Math.PI / 2;
  waterPlane.position.y = -0.715;
  scene.add(waterPlane);

  // Drifting baby-blue & butter-cream petals
  const driftPetalGeo = trackGeo(createTinyDriftingPetalGeometry());
  const driftPetalMatA = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xbce0ff,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const driftPetalMatB = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffe49c,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const driftingPetals = Array.from({ length: 7 }, (_, i) => {
    const mesh = new THREE.Mesh(driftPetalGeo, i % 2 === 0 ? driftPetalMatA : driftPetalMatB);
    mesh.scale.setScalar(0.85 + (i % 3) * 0.32);
    scene.add(mesh);
    return {
      mesh,
      radius: 1.35 + (i % 4) * 0.45,
      speed: 0.14 + (i % 3) * 0.05,
      phase: i * 1.15,
      yBase: 0.35 + (i % 4) * 0.45,
      fallAmp: 0.55 + (i % 2) * 0.25,
    };
  });

  const exitState = { active: false, dive: 0 };

  // ── Soft Sky Sparkles ──
  const starCount = 160;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 18;
    starPos[i * 3 + 1] = (Math.random() - 0.25) * 12;
    starPos[i * 3 + 2] = -3.8 - Math.random() * 14;
  }
  const starGeo = trackGeo(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starDotTex = trackTex(
    createGlowTexture([
      [0.0, 'rgba(255, 255, 255, 1.0)'],
      [0.45, 'rgba(255, 238, 178, 0.55)'],
      [1.0, 'rgba(175, 218, 255, 0.0)'],
    ])
  );
  const starMat = trackMat(
    new THREE.PointsMaterial({
      map: starDotTex,
      size: 0.15,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // ── Rising Sunny-Gold Helix Pollen Motes ──
  const pollenCount = 80;
  const pollenPos = new Float32Array(pollenCount * 3);
  const pollenPhase = new Float32Array(pollenCount);
  const pollenSpeed = new Float32Array(pollenCount);
  const pollenRadius = new Float32Array(pollenCount);
  for (let i = 0; i < pollenCount; i++) {
    pollenPhase[i] = Math.random();
    pollenSpeed[i] = 0.06 + Math.random() * 0.09;
    pollenRadius[i] = 0.09 + Math.random() * 0.78;
  }
  const pollenGeo = trackGeo(new THREE.BufferGeometry());
  pollenGeo.setAttribute('position', new THREE.BufferAttribute(pollenPos, 3));
  const pollenTex = trackTex(
    createGlowTexture([
      [0.0, 'rgba(255, 250, 216, 1.0)'],
      [0.42, 'rgba(255, 212, 102, 0.65)'],
      [1.0, 'rgba(182, 222, 255, 0.0)'],
    ])
  );
  const pollenMat = trackMat(
    new THREE.PointsMaterial({
      map: pollenTex,
      size: 0.125,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  const pollen = new THREE.Points(pollenGeo, pollenMat);
  lotusGroup.add(pollen);

  // ── Ambient Floating Pastel Bokeh Bubbles ──
  const fireflyCount = 24;
  const fireflyPos = new Float32Array(fireflyCount * 3);
  const fireflySeed = Array.from({ length: fireflyCount }, (_, i) => ({
    r: 1.5 + (i % 5) * 0.42,
    y: -0.25 + (i % 7) * 0.34,
    speed: 0.18 + (i % 4) * 0.06,
    phase: i * 1.618,
  }));
  const fireflyGeo = trackGeo(new THREE.BufferGeometry());
  fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
  const fireflyTex = trackTex(
    createGlowTexture([
      [0.0, 'rgba(255, 255, 255, 0.95)'],
      [0.45, 'rgba(176, 222, 255, 0.55)'],
      [1.0, 'rgba(150, 206, 255, 0.0)'],
    ])
  );
  const fireflyMat = trackMat(
    new THREE.PointsMaterial({
      map: fireflyTex,
      size: 0.19,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  const fireflies = new THREE.Points(fireflyGeo, fireflyMat);
  scene.add(fireflies);

  const animState = {
    stamenSpread: 0,
    coreGlow: 0,
    pollenAlpha: 0,
    rippleAlpha: 0,
    shaftAlpha: 0.5,
    shimmerBoost: 0,
    dewVisibility: 0,
    lotusScale: 0.84,
    lotusY: -0.06,
    lotusRotY: -0.7,
    breathActive: 0,
    heartScale: 0.01,
  };
  const layerScale = {
    sepals: 1.0,
    outer: 1.0,
    mid: 0.01,
    inner: 0.01,
    core: 0.01,
  };

  const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
  const onPointerMove = (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.targetX = (((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1) * 0.42;
    pointer.targetY = (((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1) * 0.25;
  };
  const onPointerLeave = () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
  };

  const killStandaloneTweens = () => {
    gsap.killTweensOf([
      animState,
      layerGlowEnergy,
      layerShimmerEnergy,
      exitState,
      waterMat.uniforms.uTapTime,
      waterMat.uniforms.uTapStrength,
    ]);
  };

  const triggerShimmer = () => {
    if (exitState.active) return;
    gsap.fromTo(
      animState,
      { shimmerBoost: 0.9 },
      { shimmerBoost: 0, duration: 1.4, ease: 'power2.out', overwrite: 'auto' }
    );
    // Additive radial shimmer wave (never wipes permanent layerGlowEnergy!)
    ['core', 'inner', 'mid', 'outer', 'sepals'].forEach((name, idx) => {
      gsap.fromTo(
        layerShimmerEnergy,
        { [name]: 0 },
        {
          [name]: 0.46 - idx * 0.06,
          duration: 0.34,
          delay: idx * 0.085,
          yoyo: true,
          repeat: 1,
          ease: 'sine.inOut',
          overwrite: 'auto',
        }
      );
    });
    gsap.fromTo(
      waterMat.uniforms.uTapTime,
      { value: 0.02 },
      { value: 1.05, duration: 2.0, ease: 'power1.out', overwrite: 'auto' }
    );
    gsap.fromTo(
      waterMat.uniforms.uTapStrength,
      { value: 1.0 },
      { value: 0.0, duration: 2.0, ease: 'power2.out', overwrite: 'auto' }
    );
  };

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerleave', onPointerLeave);
  renderer.domElement.addEventListener('pointerdown', triggerShimmer);

  const buildTimeline = () => {
    killStandaloneTweens();

    const tl = gsap.timeline({
      onUpdate: () => {
        if (onBloomProgress) onBloomProgress(tl.progress());
      },
      onComplete: () => {
        if (onBloomComplete) onBloomComplete();
      },
    });

    allPetals.forEach((p) => {
      p.bloom = 0;
      applyBezierMorph(p.mesh, 0);
    });
    Object.keys(layerGlowEnergy).forEach((k) => {
      layerGlowEnergy[k] = 0;
      layerShimmerEnergy[k] = 0;
    });
    Object.assign(layerScale, {
      sepals: 1.0,
      outer: 1.0,
      mid: 0.001,
      inner: 0.001,
      core: 0.001,
    });
    Object.assign(animState, {
      stamenSpread: 0,
      coreGlow: 0,
      pollenAlpha: 0,
      rippleAlpha: 0,
      shaftAlpha: 0.5,
      shimmerBoost: 0,
      dewVisibility: 0,
      lotusScale: 0.84,
      lotusY: -0.06,
      lotusRotY: -0.7,
      breathActive: 0,
      heartScale: 0.001,
    });
    camState.progress = 0;
    camState.lookY = 0.34;
    camState.orbitYaw = -0.32;
    exitState.active = false;
    exitState.dive = 0;
    waterMat.uniforms.uTapStrength.value = 0;
    waterMat.uniforms.uTapTime.value = 0;
    updateStamens(0, 0);

    tl.to(
      animState,
      {
        lotusScale: 0.98,
        lotusY: 0.08,
        lotusRotY: 0.08,
        rippleAlpha: 0.85,
        duration: 2.0,
        ease: 'power2.out',
      },
      0.0
    );

    tl.to(layerScale, { mid: 1, duration: 1.15, ease: 'power2.out' }, 1.65);
    tl.to(layerScale, { inner: 1, duration: 1.1, ease: 'power2.out' }, 3.0);
    tl.to(layerScale, { core: 1, duration: 1.0, ease: 'power2.out' }, 4.25);
    tl.to(animState, { heartScale: 1, duration: 0.95, ease: 'back.out(1.2)' }, 4.95);

    const layerSchedule = [
      { name: 'sepals', start: 0.85, stagger: 0.12, dur: 2.15, ease: 'power2.inOut' },
      { name: 'outer', start: 1.55, stagger: 0.11, dur: 2.6, ease: 'power2.inOut' },
      { name: 'mid', start: 2.85, stagger: 0.09, dur: 2.55, ease: 'power2.inOut' },
      { name: 'inner', start: 4.15, stagger: 0.09, dur: 2.3, ease: 'power2.inOut' },
      { name: 'core', start: 5.15, stagger: 0.08, dur: 2.05, ease: 'sine.inOut' },
    ];

    layerSchedule.forEach(({ name, start, stagger, dur, ease }) => {
      const list = petalsByLayer[name];
      const order = list
        .map((_, idx) => idx)
        .sort((a, b) => ((a * 137.508) % 360) - ((b * 137.508) % 360));
      order.forEach((petalIdx, step) => {
        const petal = list[petalIdx];
        tl.to(
          petal,
          {
            bloom: 1,
            duration: dur,
            ease,
          },
          start + step * stagger
        );
      });
    });

    tl.to(
      animState,
      {
        stamenSpread: 1,
        coreGlow: 1,
        dewVisibility: 1,
        shaftAlpha: 0.22,
        duration: 2.6,
        ease: 'power2.out',
      },
      4.95
    );

    ['core', 'inner', 'mid', 'outer', 'sepals'].forEach((name, idx) => {
      tl.to(
        layerGlowEnergy,
        {
          [name]: 0.28 - idx * 0.045,
          duration: 1.4,
          ease: 'sine.inOut',
        },
        5.05 + idx * 0.24
      );
    });

    tl.to(animState, { pollenAlpha: 0.9, duration: 2.2, ease: 'power1.out' }, 5.15);

    tl.to(
      camState,
      {
        progress: 1,
        lookY: 0.04,
        orbitYaw: 0.12,
        duration: 6.8,
        ease: 'power2.inOut',
      },
      0.9
    );

    tl.to(animState, { breathActive: reducedMotion ? 0.15 : 1, duration: 1.8, ease: 'sine.inOut' }, 6.8);

    if (reducedMotion) {
      tl.progress(1);
    }

    return tl;
  };

  let timeline = buildTimeline();

  const handleResize = () => {
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);

  const timer = new THREE.Timer();
  timer.connect(document);

  const animate = () => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = reducedMotion ? 0 : timer.getElapsed();

    pointer.x = THREE.MathUtils.damp(pointer.x, pointer.targetX, 3.0, dt);
    pointer.y = THREE.MathUtils.damp(pointer.y, pointer.targetY, 3.0, dt);

    lotusGroup.scale.setScalar(animState.lotusScale * (1 + Math.sin(t * 0.85) * 0.011));
    lotusGroup.position.y = animState.lotusY + Math.sin(t * 0.68) * 0.03;
    lotusGroup.rotation.y = animState.lotusRotY + t * 0.075;
    lotusGroup.rotation.x = Math.sin(t * 0.45) * 0.02;
    lotusGroup.rotation.z = Math.cos(t * 0.38) * 0.016;

    Object.keys(layerGroups).forEach((name) => {
      const s = layerScale[name];
      const g = layerGroups[name];
      g.visible = s > 0.02;
      if (g.visible) g.scale.setScalar(s);
    });
    heartGroup.visible = animState.heartScale > 0.02;
    if (heartGroup.visible) heartGroup.scale.setScalar(animState.heartScale);

    for (let i = 0; i < allPetals.length; i++) {
      const p = allPetals[i];
      const breath = Math.sin(t * p.breathSpeed + p.phase) * p.breathAmp * animState.breathActive;
      const b = p.bloom + breath;
      applyBezierMorph(p.mesh, b);
      p.mesh.rotation.z = p.baseRotZ + Math.cos(t * 0.65 + p.phase) * 0.016 * animState.breathActive;
      const dm = p.mesh.userData.dewMeta;
      if (dm) {
        const s = Math.max(0.001, animState.dewVisibility * Math.min(1, p.bloom * 1.4));
        dm.drop.visible = s > 0.05;
        if (dm.drop.visible) {
          const bc = Math.max(0, Math.min(1.06, b));
          const w0 = (1 - bc) * (1 - bc);
          const w1 = 2 * bc * (1 - bc);
          const w2 = bc * bc;
          dm.drop.position.set(
            w0 * dm.budP[0] + w1 * dm.halfP[0] + w2 * dm.openP[0],
            w0 * dm.budP[1] + w1 * dm.halfP[1] + w2 * dm.openP[1],
            w0 * dm.budP[2] + w1 * dm.halfP[2] + w2 * dm.openP[2] - 0.012
          );
          dm.drop.scale.set(s, s * 0.72, s * 1.12);
        }
      }
    }

    for (let i = 0; i < lilyPads.length; i++) {
      const lp = lilyPads[i];
      lp.mesh.position.y = lp.baseY + Math.sin(t * 0.62 + lp.phase) * 0.016;
      lp.mesh.rotation.z = lp.baseRot + Math.sin(t * 0.25 + lp.phase) * 0.025;
    }
    budGroup.position.y = -0.45 + Math.sin(t * 0.74 + 1.2) * 0.02;
    budGroup.rotation.z = 0.22 + Math.sin(t * 0.55) * 0.02;

    const glow = animState.coreGlow + animState.shimmerBoost * 0.4;
    const heartbeat = 1 + Math.sin(t * 1.9) * 0.08;
    coreLight.intensity = 4.2 * glow * heartbeat;
    haloMat.opacity = Math.min(0.55, 0.42 * glow * heartbeat);
    const haloScale = 0.62 + glow * 1.38 + Math.sin(t * 1.65) * 0.07;
    haloSprite.scale.set(haloScale, haloScale, 1);

    shaftMat.opacity = animState.shaftAlpha * (0.85 + Math.sin(t * 0.9) * 0.15);

    Object.keys(layerMats).forEach((name) => {
      layerMats[name].emissiveIntensity =
        layerEmissiveBase[name] + (layerGlowEnergy[name] + layerShimmerEnergy[name]) * heartbeat;
    });

    podMat.emissiveIntensity = 0.16 + glow * 0.48;
    seedMat.emissiveIntensity = 0.22 + glow * 0.88;
    antherMat.emissiveIntensity = 0.24 + glow * 0.76;
    filamentMat.emissiveIntensity = 0.15 + glow * 0.36;

    // Skip matrix updates while heartGroup is hidden
    if (heartGroup.visible) {
      updateStamens(animState.stamenSpread, t);
    }

    waterMat.uniforms.uTime.value = t;
    waterMat.uniforms.uGlow.value = glow * heartbeat;
    waterMat.uniforms.uRippleAlpha.value = animState.rippleAlpha;

    for (let i = 0; i < driftingPetals.length; i++) {
      const dp = driftingPetals[i];
      const ang = dp.phase + t * dp.speed;
      dp.mesh.position.set(
        Math.cos(ang) * dp.radius,
        dp.yBase + Math.sin(t * 0.55 + dp.phase) * dp.fallAmp,
        Math.sin(ang) * dp.radius - 0.15
      );
      dp.mesh.rotation.set(
        Math.sin(t * 0.8 + dp.phase) * 0.9,
        t * 0.45 + dp.phase,
        Math.cos(t * 0.65 + dp.phase) * 0.7
      );
    }

    sunSprite.position.x = 1.55 - pointer.x * 0.32;
    sunSprite.position.y = 2.35 + Math.sin(t * 0.25) * 0.05 + pointer.y * 0.18;

    const posArr = pollenGeo.attributes.position.array;
    const boost = 1 + animState.shimmerBoost * 1.8;
    for (let i = 0; i < pollenCount; i++) {
      pollenPhase[i] = (pollenPhase[i] + pollenSpeed[i] * dt * boost) % 1;
      const p = pollenPhase[i];
      const swirl = p * 3.2 + t * 0.42 + i * 0.7;
      const r = pollenRadius[i] * (0.42 + p * 1.08);
      posArr[i * 3] = Math.cos(swirl) * r;
      posArr[i * 3 + 1] = 0.34 + p * 2.9;
      posArr[i * 3 + 2] = Math.sin(swirl) * r;
    }
    pollenGeo.attributes.position.needsUpdate = true;
    pollenMat.opacity = Math.min(1, animState.pollenAlpha * (0.88 + animState.shimmerBoost * 0.3));

    const ffArr = fireflyGeo.attributes.position.array;
    for (let i = 0; i < fireflyCount; i++) {
      const s = fireflySeed[i];
      const a = s.phase + t * s.speed * 0.35;
      ffArr[i * 3] = Math.cos(a) * s.r;
      ffArr[i * 3 + 1] = s.y + Math.sin(t * s.speed * 2.2 + s.phase) * 0.24;
      ffArr[i * 3 + 2] = Math.sin(a) * s.r - 0.3;
    }
    fireflyGeo.attributes.position.needsUpdate = true;
    fireflyMat.opacity = 0.48 + Math.sin(t * 1.15) * 0.14;

    stars.rotation.y = t * 0.01;
    starMat.opacity = 0.68 + Math.sin(t * 1.05) * 0.1;

    const pose = computeCameraPose(camera.aspect);
    const diveScale = 1 - exitState.dive * 0.82;
    const yaw = camState.orbitYaw + pointer.x * 0.52 * (1 - exitState.dive);
    const camY = THREE.MathUtils.lerp(pose.y - pointer.y * 0.52, 0.72, exitState.dive);
    camera.position.set(
      Math.sin(yaw) * pose.dist * diveScale,
      camY,
      Math.cos(yaw) * pose.dist * diveScale
    );
    camera.lookAt(0, THREE.MathUtils.lerp(camState.lookY, 0.42, exitState.dive), 0);

    renderer.render(scene, camera);
  };

  renderer.setAnimationLoop(animate);

  return {
    restart() {
      if (timeline) timeline.kill();
      timeline = buildTimeline();
    },
    triggerShimmer,
    diveIntoHeart(onComplete) {
      if (exitState.active) return;
      exitState.active = true;
      killStandaloneTweens();
      if (timeline) timeline.pause();
      gsap.to(animState, {
        shimmerBoost: 1.4,
        duration: 0.78,
        ease: 'power2.in',
      });
      gsap.to(exitState, {
        dive: 1,
        duration: 0.82,
        ease: 'power2.inOut',
        onComplete: () => {
          if (onComplete) onComplete();
        },
      });
    },
    dispose() {
      killStandaloneTweens();
      if (timeline) timeline.kill();
      resizeObserver.disconnect();
      renderer.setAnimationLoop(null);
      timer.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('pointerdown', triggerShimmer);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      instancedMeshes.forEach((im) => im.dispose());
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envRT.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
