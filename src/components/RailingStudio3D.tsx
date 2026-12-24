import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw, ZoomIn, ZoomOut, Eye, ArrowRight } from 'lucide-react';

export type StudioModelId =
  | 'straight'
  | 'glass_handrail'
  | 'staircase'
  | 'balcony'
  | 'glass_staircase';

export type StudioMetalFinish = 'brushed' | 'mirror' | 'matte';
export type StudioGlassStyle = 'clear' | 'tinted' | 'frosted' | 'toughened' | 'laminated';
export type StudioHandrailColorId =
  | 'silver'
  | 'golden_mirror'
  | 'black_matte'
  | 'brown'
  | 'champagne_gold'
  | 'graphite'
  | 'rose_gold';

export interface StudioSelection {
  model: StudioModelId;
  metalGrade: 'SS 304' | 'SS 316';
  metalFinish: StudioMetalFinish;
  glassStyle: StudioGlassStyle;
  handrailColor: StudioHandrailColorId;
}

const MODELS: Array<{ id: StudioModelId; label: string }> = [
  { id: 'straight', label: 'SS Handrail' },
  { id: 'glass_handrail', label: 'Glass Handrail' },
  { id: 'staircase', label: 'Staircase Railing' },
  { id: 'balcony', label: 'Glass Balcony' },
  { id: 'glass_staircase', label: 'Glass Staircase' },
];

const GLASS_OPTIONS: Array<{ id: StudioGlassStyle; label: string; desc: string }> = [
  { id: 'clear', label: 'Clear', desc: 'Open crystal view' },
  { id: 'tinted', label: 'Tinted', desc: 'Smoky glare control' },
  { id: 'frosted', label: 'Frosted', desc: 'Translucent privacy' },
  { id: 'toughened', label: 'Toughened', desc: 'Solid heat-treated edge' },
  { id: 'laminated', label: 'Laminated', desc: 'Twin-pane PVB seam' },
];

const HANDRAIL_COLORS: Array<{
  id: StudioHandrailColorId;
  label: string;
  swatch: string;
  hex: number;
  finishOverride?: StudioMetalFinish;
  metalness: number;
  roughness: number;
  clearcoat: number;
}> = [
  {
    id: 'silver',
    label: 'Natural Silver',
    swatch: 'linear-gradient(135deg, #cbd5e1 0%, #f8fafc 48%, #94a3b8 100%)',
    hex: 0xdce4ed,
    metalness: 0.96,
    roughness: 0.24,
    clearcoat: 0.3,
  },
  {
    id: 'golden_mirror',
    label: 'Golden Mirror',
    swatch: 'linear-gradient(135deg, #8b6508 0%, #f6d365 45%, #c9971c 100%)',
    hex: 0xe0b238,
    finishOverride: 'mirror',
    metalness: 1.0,
    roughness: 0.04,
    clearcoat: 1.0,
  },
  {
    id: 'black_matte',
    label: 'Black Matte',
    swatch: 'linear-gradient(135deg, #15181c 0%, #2b3038 55%, #111317 100%)',
    hex: 0x1b1f24,
    finishOverride: 'matte',
    metalness: 0.25,
    roughness: 0.72,
    clearcoat: 0.02,
  },
  {
    id: 'brown',
    label: 'Brown',
    swatch: 'linear-gradient(135deg, #4b2e19 0%, #7c4d2b 50%, #3d2413 100%)',
    hex: 0x6b4123,
    metalness: 0.38,
    roughness: 0.42,
    clearcoat: 0.2,
  },
  {
    id: 'champagne_gold',
    label: 'Champagne Gold',
    swatch: 'linear-gradient(135deg, #9c8256 0%, #d8c39b 50%, #8f7549 100%)',
    hex: 0xc5ab7e,
    metalness: 0.88,
    roughness: 0.28,
    clearcoat: 0.3,
  },
  {
    id: 'graphite',
    label: 'Dark Graphite',
    swatch: 'linear-gradient(135deg, #27303c 0%, #525d6d 50%, #1e252e 100%)',
    hex: 0x3b4554,
    metalness: 0.72,
    roughness: 0.38,
    clearcoat: 0.15,
  },
  {
    id: 'rose_gold',
    label: 'Rose Gold',
    swatch: 'linear-gradient(135deg, #8c5a4f 0%, #e0b0a2 50%, #875449 100%)',
    hex: 0xc78979,
    metalness: 0.94,
    roughness: 0.18,
    clearcoat: 0.55,
  },
];

type CameraPreset = 'iso' | 'front' | 'side' | 'top' | 'detail';

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number]; label: string }> = {
  iso: { pos: [5.4, 2.5, 6.2], target: [0, 0.85, 0], label: '3D Angle' },
  front: { pos: [0, 1.35, 7.2], target: [0, 0.9, 0], label: 'Front' },
  side: { pos: [6.8, 1.35, 0.1], target: [0, 0.9, 0], label: 'Side' },
  top: { pos: [0.1, 7.4, 1.6], target: [0, 0.7, 0], label: 'Top' },
  detail: { pos: [2.1, 1.55, 2.1], target: [0.6, 1.15, 0.45], label: 'Detail' },
};

function createBrushedTextures() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#cfcfcf';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y++) {
    const v = 185 + Math.floor(Math.sin(y * 1.7) * 16 + Math.random() * 28);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.needsUpdate = true;

  // Roughness map gives unmistakable hairline streaks on brushed finish
  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;
  for (let y = 0; y < size; y++) {
    const v = 65 + Math.floor(Math.random() * 55);
    rCtx.fillStyle = `rgb(${v},${v},${v})`;
    rCtx.fillRect(0, y, size, 1);
  }
  const roughTex = new THREE.CanvasTexture(rCanvas);
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.RepeatWrapping;
  roughTex.repeat.set(3, 1);
  roughTex.needsUpdate = true;

  return { tex, roughTex };
}

function createFrostedTexture() {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#dce4ec';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = 210 + Math.floor(Math.random() * 35);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 6},0.45)`;
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  return tex;
}

export function RailingStudio3D({
  initialModel = 'glass_handrail',
  onApplyToQuote,
}: {
  initialModel?: StudioModelId;
  onApplyToQuote?: (selection: StudioSelection) => void;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [model, setModel] = useState<StudioModelId>(initialModel);
  const [metalGrade, setMetalGrade] = useState<'SS 304' | 'SS 316'>('SS 304');
  const [metalFinish, setMetalFinish] = useState<StudioMetalFinish>('brushed');
  const [glassStyle, setGlassStyle] = useState<StudioGlassStyle>('clear');
  const [handrailColor, setHandrailColor] = useState<StudioHandrailColorId>('silver');
  const [matchPostsToColor, setMatchPostsToColor] = useState(false);
  const [showTopRail, setShowTopRail] = useState(true);
  const [exploded, setExploded] = useState(0);
  const [activePreset, setActivePreset] = useState<CameraPreset>('iso');

  const stateRef = useRef({
    model,
    metalGrade,
    metalFinish,
    glassStyle,
    handrailColor,
    matchPostsToColor,
    showTopRail,
    exploded,
  });
  const rebuildRef = useRef<(() => void) | null>(null);
  const applyPresetRef = useRef<((p: CameraPreset) => void) | null>(null);
  const zoomStepRef = useRef<((factor: number) => void) | null>(null);

  useEffect(() => {
    stateRef.current = {
      model,
      metalGrade,
      metalFinish,
      glassStyle,
      handrailColor,
      matchPostsToColor,
      showTopRail,
      exploded,
    };
    rebuildRef.current?.();
  }, [model, metalGrade, metalFinish, glassStyle, handrailColor, matchPostsToColor, showTopRail, exploded]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c1b30);
    scene.fog = new THREE.Fog(0x0c1b30, 14, 34);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS.iso.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const brushed = createBrushedTextures();
    const frostedTex = createFrostedTexture();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.target.set(...CAMERA_PRESETS.iso.target);
    controls.minDistance = 2.0;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI * 0.495;

    // Multi-point studio lighting so mirror/matte/brushed & colours read crisply
    const hemi = new THREE.HemisphereLight(0xeef5ff, 0x0c1b30, 1.2);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff6e5, 2.6);
    key.position.set(6, 9, 6);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xbcd8ff, 1.15);
    fill.position.set(-7, 4, 4);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xf2c94c, 1.0);
    rim.position.set(-4, 5, -7);
    scene.add(rim);

    // Subtle concrete-toned architectural floor pedestal
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(7.5, 7.8, 0.16, 48),
      new THREE.MeshStandardMaterial({ color: 0x16263c, roughness: 0.86, metalness: 0.05 })
    );
    floor.position.y = -0.08;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(16, 20, 0x2c4a73, 0x182e4d);
    grid.position.y = 0.006;
    scene.add(grid);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('change', requestRender);

    const makeStainlessMat = (finish: StudioMetalFinish, grade: 'SS 304' | 'SS 316') => {
      const baseColor = grade === 'SS 316' ? 0xd0dae6 : 0xe2e8f0;
      if (finish === 'mirror') {
        return new THREE.MeshPhysicalMaterial({
          color: baseColor,
          roughness: 0.04,
          metalness: 1.0,
          clearcoat: 1.0,
          clearcoatRoughness: 0.03,
          reflectivity: 1.0,
        });
      }
      if (finish === 'matte') {
        return new THREE.MeshPhysicalMaterial({
          color: grade === 'SS 316' ? 0xadb6c2 : 0xbac2cc,
          roughness: 0.62,
          metalness: 0.52,
          clearcoat: 0.0,
        });
      }
      return new THREE.MeshPhysicalMaterial({
        color: baseColor,
        map: brushed.tex,
        roughnessMap: brushed.roughTex,
        roughness: 0.34,
        metalness: 0.94,
        clearcoat: 0.12,
        anisotropy: 0.7,
      });
    };

    const makeHandrailMat = (
      colorId: StudioHandrailColorId,
      fallbackFinish: StudioMetalFinish,
      grade: 'SS 304' | 'SS 316'
    ) => {
      if (colorId === 'silver') return makeStainlessMat(fallbackFinish, grade);
      const spec = HANDRAIL_COLORS.find((c) => c.id === colorId) || HANDRAIL_COLORS[0];
      const effectiveFinish = spec.finishOverride || fallbackFinish;
      const roughness =
        effectiveFinish === 'mirror'
          ? Math.min(0.06, spec.roughness)
          : effectiveFinish === 'matte'
          ? Math.max(0.62, spec.roughness)
          : spec.roughness;

      return new THREE.MeshPhysicalMaterial({
        color: spec.hex,
        map: effectiveFinish === 'brushed' ? brushed.tex : undefined,
        roughness,
        metalness: spec.metalness,
        clearcoat: effectiveFinish === 'mirror' ? 1.0 : spec.clearcoat,
        clearcoatRoughness: effectiveFinish === 'mirror' ? 0.03 : 0.25,
        anisotropy: effectiveFinish === 'brushed' ? 0.55 : 0,
      });
    };

    const makeMaterials = () => {
      const st = stateRef.current;
      const railMat = makeHandrailMat(st.handrailColor, st.metalFinish, st.metalGrade);
      const postMat = st.matchPostsToColor
        ? makeHandrailMat(st.handrailColor, st.metalFinish, st.metalGrade)
        : makeStainlessMat(st.metalFinish, st.metalGrade);

      const hardwareMat = new THREE.MeshStandardMaterial({
        color: st.handrailColor === 'black_matte' && st.matchPostsToColor ? 0x16191d : 0x2a394f,
        roughness: 0.38,
        metalness: 0.8,
      });

      const isFrosted = st.glassStyle === 'frosted';
      const isTinted = st.glassStyle === 'tinted';
      const isLaminated = st.glassStyle === 'laminated';
      const isToughened = st.glassStyle === 'toughened';

      const glassColor = isTinted
        ? 0x23303d
        : isFrosted
        ? 0xdce3ea
        : isToughened
        ? 0xa4d6c8
        : isLaminated
        ? 0xbddce6
        : 0xcbeaf5;

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: glassColor,
        map: isFrosted ? frostedTex : undefined,
        metalness: 0.05,
        roughness: isFrosted ? 0.72 : 0.05,
        transmission: isSoftwareGl ? 0 : isFrosted ? 0.45 : 0.86,
        transparent: true,
        opacity: isSoftwareGl
          ? isFrosted
            ? 0.82
            : isTinted
            ? 0.7
            : isToughened
            ? 0.44
            : isLaminated
            ? 0.52
            : 0.34
          : isFrosted
          ? 0.9
          : 0.94,
        ior: 1.52,
        thickness: 0.14,
        depthWrite: false,
      });

      // Distinct bright green polished edge for toughened; crisp frosted white PVB seam for laminated
      const glassEdgeColor = isToughened
        ? 0x4ea88e
        : isTinted
        ? 0x3b4d5e
        : isFrosted
        ? 0xe2e8f0
        : isLaminated
        ? 0x8cc9d9
        : 0x7ec8e3;

      const glassEdgeMat = new THREE.MeshStandardMaterial({
        color: glassEdgeColor,
        roughness: 0.25,
        metalness: 0.1,
      });

      const pvbSeamMat = new THREE.MeshStandardMaterial({
        color: 0xf4f7fa,
        emissive: 0x9fb8c9,
        emissiveIntensity: 0.35,
        roughness: 0.45,
      });

      // Granite / concrete step material (strictly ZERO wood)
      const slabMat = new THREE.MeshStandardMaterial({
        color: 0x566170,
        roughness: 0.72,
        metalness: 0.08,
      });
      const nosingMat = new THREE.MeshStandardMaterial({
        color: 0x364150,
        roughness: 0.55,
        metalness: 0.2,
      });

      return { railMat, postMat, hardwareMat, glassMat, glassEdgeMat, pvbSeamMat, slabMat, nosingMat };
    };

    const addGlassPanel = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      mats: ReturnType<typeof makeMaterials>,
      style: StudioGlassStyle
    ) => {
      const group = new THREE.Group();
      group.position.set(x, y, z);

      if (style === 'laminated') {
        // Two clearly visible glass panes + white translucent PVB interlayer seam!
        const front = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.012), mats.glassMat);
        front.position.z = 0.01;
        front.renderOrder = 2;
        const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.012), mats.glassMat);
        back.position.z = -0.01;
        back.renderOrder = 2;
        const pvb = new THREE.Mesh(new THREE.BoxGeometry(w + 0.004, h + 0.004, 0.007), mats.pvbSeamMat);
        group.add(front, back, pvb);
      } else {
        const thickness = style === 'toughened' ? 0.036 : 0.026;
        const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, thickness), mats.glassMat);
        pane.renderOrder = 2;
        group.add(pane);
        const edge = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.002, h + 0.002, thickness + 0.002)),
          new THREE.LineBasicMaterial({ color: mats.glassEdgeMat.color })
        );
        group.add(edge);
      }

      rootGroup.add(group);
    };

    const clearGroup = (group: THREE.Group) => {
      while (group.children.length > 0) {
        const child = group.children[0];
        child.traverse((obj) => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
            obj.geometry.dispose();
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
        group.remove(child);
      }
    };

    const rebuild = () => {
      clearGroup(rootGroup);
      const st = stateRef.current;
      const mats = makeMaterials();
      const exp = st.exploded * 0.55;

      const isStair = st.model === 'staircase' || st.model === 'glass_staircase';
      const hasGlass =
        st.model === 'glass_handrail' ||
        st.model === 'balcony' ||
        st.model === 'glass_staircase';

      if (isStair) {
        // Granite & concrete steps (NO wood!)
        const steps = 6;
        const stepRun = 0.72;
        const stepRise = 0.28;
        const startX = -((steps * stepRun) / 2);
        const startY = 0.02;

        for (let i = 0; i < steps; i++) {
          const h = (i + 1) * stepRise;
          const tread = new THREE.Mesh(new THREE.BoxGeometry(stepRun + 0.02, h, 1.38), mats.slabMat);
          tread.position.set(startX + (i + 0.5) * stepRun, startY + h / 2, 0);
          tread.receiveShadow = true;
          tread.castShadow = true;
          rootGroup.add(tread);

          const nosing = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 1.4), mats.nosingMat);
          nosing.position.set(startX + i * stepRun + 0.02, startY + h - 0.01, 0);
          rootGroup.add(nosing);
        }

        const railX0 = startX + 0.25;
        const railY0 = startY + stepRise;
        const railX1 = startX + (steps - 0.25) * stepRun;
        const railY1 = startY + steps * stepRise;
        const postH = 1.08;
        const posts = 4;

        for (let i = 0; i < posts; i++) {
          const t = i / (posts - 1);
          const px = THREE.MathUtils.lerp(railX0, railX1, t);
          const py = THREE.MathUtils.lerp(railY0, railY1, t);

          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, postH, 20), mats.postMat);
          post.position.set(px, py + postH / 2 + exp * 0.25, 0.54);
          post.castShadow = true;
          rootGroup.add(post);

          const flange = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.026, 0.15), mats.hardwareMat);
          flange.position.set(px, py + 0.013, 0.54);
          rootGroup.add(flange);

          // Saddle bracket connecting post to handrail
          const saddle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.09, 12), mats.postMat);
          saddle.position.set(px, py + postH + 0.03 + exp * 0.65, 0.54);
          rootGroup.add(saddle);
        }

        const slopeLen = Math.hypot(railX1 - railX0, railY1 - railY0);
        const slopeAngle = Math.atan2(railY1 - railY0, railX1 - railX0);

        if (st.showTopRail) {
          const rail = new THREE.Mesh(
            new THREE.CylinderGeometry(0.042, 0.042, slopeLen + 0.42, 24),
            mats.railMat
          );
          rail.position.set(
            (railX0 + railX1) / 2,
            (railY0 + railY1) / 2 + postH + 0.07 + exp,
            0.54
          );
          rail.rotation.z = slopeAngle - Math.PI / 2;
          rail.castShadow = true;
          rootGroup.add(rail);
        }

        if (hasGlass) {
          const gShape = new THREE.Shape();
          gShape.moveTo(0, 0.12);
          gShape.lineTo(railX1 - railX0, railY1 - railY0 + 0.12);
          gShape.lineTo(railX1 - railX0, railY1 - railY0 + postH - 0.08);
          gShape.lineTo(0, postH - 0.08);
          gShape.closePath();

          if (st.glassStyle === 'laminated') {
            const p1 = new THREE.Mesh(new THREE.ExtrudeGeometry(gShape, { depth: 0.012, bevelEnabled: false }), mats.glassMat);
            p1.position.set(railX0, railY0 + exp * 0.5, 0.545 + exp * 0.65);
            p1.renderOrder = 2;
            const p2 = new THREE.Mesh(new THREE.ExtrudeGeometry(gShape, { depth: 0.012, bevelEnabled: false }), mats.glassMat);
            p2.position.set(railX0, railY0 + exp * 0.5, 0.525 + exp * 0.65);
            p2.renderOrder = 2;
            const pvb = new THREE.Mesh(new THREE.ExtrudeGeometry(gShape, { depth: 0.007, bevelEnabled: false }), mats.pvbSeamMat);
            pvb.position.set(railX0, railY0 + exp * 0.5, 0.537 + exp * 0.65);
            rootGroup.add(p1, p2, pvb);
          } else {
            const depth = st.glassStyle === 'toughened' ? 0.034 : 0.024;
            const extrude = new THREE.ExtrudeGeometry(gShape, { depth, bevelEnabled: false });
            const panel = new THREE.Mesh(extrude, mats.glassMat);
            panel.position.set(railX0, railY0 + exp * 0.5, 0.54 - depth / 2 + exp * 0.65);
            panel.renderOrder = 2;
            rootGroup.add(panel);
            const edges = new THREE.LineSegments(
              new THREE.EdgesGeometry(extrude),
              new THREE.LineBasicMaterial({ color: mats.glassEdgeMat.color })
            );
            edges.position.copy(panel.position);
            rootGroup.add(edges);
          }
        } else {
          [0.34, 0.6, 0.86].forEach((offset) => {
            const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, slopeLen, 14), mats.postMat);
            bar.position.set(
              (railX0 + railX1) / 2,
              (railY0 + railY1) / 2 + offset + exp * 0.4,
              0.54 + exp * 0.4
            );
            bar.rotation.z = slopeAngle - Math.PI / 2;
            rootGroup.add(bar);
          });
        }
      } else {
        // Straight / Balcony / Glass Handrail
        const span = 5.0;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(span + 0.8, 0.24, 1.85), mats.slabMat);
        slab.position.set(0, 0.12, 0);
        slab.receiveShadow = true;
        rootGroup.add(slab);

        const baseY = 0.24;
        const postH = 1.15;
        const postXs = [-2.35, -0.78, 0.78, 2.35];
        const zRail = st.model === 'balcony' ? 0.56 : 0.45;

        if (st.model === 'balcony') {
          postXs.forEach((px) => {
            const spigot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.25, 0.095), mats.postMat);
            spigot.position.set(px, baseY + 0.125 + exp * 0.15, zRail);
            spigot.castShadow = true;
            rootGroup.add(spigot);

            const base = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.028, 0.17), mats.hardwareMat);
            base.position.set(px, baseY + 0.014, zRail);
            rootGroup.add(base);
          });
        } else {
          postXs.forEach((px) => {
            const flange = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.03, 0.19), mats.hardwareMat);
            flange.position.set(px, baseY + 0.015, zRail);
            rootGroup.add(flange);

            const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, postH, 22), mats.postMat);
            shaft.position.set(px, baseY + postH / 2 + exp * 0.2, zRail);
            shaft.castShadow = true;
            rootGroup.add(shaft);

            // Clamps or mid-rail collars
            if (hasGlass) {
              [0.36, 0.88].forEach((cy) => {
                const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.06), mats.hardwareMat);
                clamp.position.set(px, baseY + cy + exp * 0.2, zRail);
                rootGroup.add(clamp);
              });
            }
          });
        }

        if (st.showTopRail) {
          const capGeo =
            st.model === 'balcony'
              ? new THREE.BoxGeometry(span + 0.14, 0.06, 0.085)
              : new THREE.CylinderGeometry(0.045, 0.045, span + 0.28, 28);
          const rail = new THREE.Mesh(capGeo, mats.railMat);
          if (st.model !== 'balcony') rail.rotation.z = Math.PI / 2;
          rail.position.set(0, baseY + postH + 0.045 + exp, zRail);
          rail.castShadow = true;
          rootGroup.add(rail);
        }

        if (hasGlass) {
          for (let i = 0; i < postXs.length - 1; i++) {
            const cx = (postXs[i] + postXs[i + 1]) / 2;
            const pw = postXs[i + 1] - postXs[i] - (st.model === 'balcony' ? 0.06 : 0.12);
            const ph = st.model === 'balcony' ? 1.0 : 0.88;
            addGlassPanel(
              cx,
              baseY + (st.model === 'balcony' ? 0.62 : 0.62) + exp * 0.45,
              zRail + exp * 0.75,
              pw,
              ph,
              mats,
              st.glassStyle
            );
          }
        } else {
          [0.34, 0.6, 0.86].forEach((off) => {
            const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 4.72, 16), mats.postMat);
            mid.rotation.z = Math.PI / 2;
            mid.position.set(0, baseY + off + exp * 0.4, zRail + exp * 0.55);
            rootGroup.add(mid);
          });
        }
      }

      requestRender();
    };

    rebuildRef.current = rebuild;
    applyPresetRef.current = (preset: CameraPreset) => {
      const cfg = CAMERA_PRESETS[preset];
      camera.position.set(...cfg.pos);
      controls.target.set(...cfg.target);
      controls.update();
      requestRender();
    };
    zoomStepRef.current = (factor: number) => {
      const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
      const nextLen = THREE.MathUtils.clamp(dir.length() * factor, controls.minDistance, controls.maxDistance);
      dir.setLength(nextLen);
      camera.position.copy(controls.target).add(dir);
      controls.update();
      requestRender();
    };

    rebuild();

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      brushed.tex.dispose();
      brushed.roughTex.dispose();
      frostedTex.dispose();
      clearGroup(rootGroup);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentColor = HANDRAIL_COLORS.find((c) => c.id === handrailColor)!;
  const currentGlass = GLASS_OPTIONS.find((g) => g.id === glassStyle)!;
  const showGlassControls =
    model === 'glass_handrail' || model === 'balcony' || model === 'glass_staircase';

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-950 shadow-sm">
      {/* Unobstructed Interactive 3D Viewport */}
      <div className="relative w-full h-[360px] sm:h-[460px] lg:h-[520px] bg-[#0c1b30]">
        <div ref={mountRef} className="w-full h-full touch-none" />

        {/* Live Selection Summary */}
        <div className="absolute top-3 left-3 max-w-[75%] bg-ink-950/90 border border-ink-700 px-3 py-2 rounded-lg text-[11px] sm:text-xs text-slate-200 pointer-events-none">
          <p className="font-display font-semibold text-white truncate">
            {MODELS.find((m) => m.id === model)?.label} · {metalGrade} ·{' '}
            <span className="capitalize">{metalFinish}</span>
          </p>
          <p className="text-[10px] sm:text-[11px] text-gold-400 truncate">
            Rail: {currentColor.label}
            {showGlassControls ? ` · Glass: ${currentGlass.label}` : ''}
          </p>
        </div>

        {/* Camera Zoom & Reset Controls */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => zoomStepRef.current?.(0.8)}
            aria-label="Zoom in 3D view"
            className="p-2 bg-ink-950/90 hover:bg-ink-900 border border-ink-700 rounded-lg text-slate-200 transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => zoomStepRef.current?.(1.25)}
            aria-label="Zoom out 3D view"
            className="p-2 bg-ink-950/90 hover:bg-ink-900 border border-ink-700 rounded-lg text-slate-200 transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setActivePreset('iso');
              applyPresetRef.current?.('iso');
            }}
            className="inline-flex items-center gap-1 bg-ink-950/90 hover:bg-ink-900 border border-ink-700 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-gold-400" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>

        {/* Viewing Angle Presets */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="flex flex-wrap items-center gap-1 pointer-events-auto">
            {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setActivePreset(p);
                  applyPresetRef.current?.(p);
                }}
                className={`px-2.5 py-1 rounded text-[10px] sm:text-[11px] font-medium border transition-colors ${
                  activePreset === p
                    ? 'bg-gold-500 border-gold-400 text-ink-950'
                    : 'bg-ink-950/85 border-ink-700 text-slate-300 hover:text-white'
                }`}
              >
                {CAMERA_PRESETS[p].label}
              </button>
            ))}
          </div>
          <p className="hidden md:block text-[10px] text-slate-300 bg-ink-950/80 px-2.5 py-1 rounded border border-ink-800">
            Drag to rotate 360° · Scroll/Pinch to zoom · Right-drag to pan
          </p>
        </div>
      </div>

      {/* Organized Responsive Controls Panel (Never Obstructs the 3D Model) */}
      <div className="p-4 sm:p-6 bg-slate-50 dark:bg-ink-900/90 border-t border-slate-200 dark:border-ink-800 space-y-5">
        {/* 1. Railing Model */}
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            1. Railing Design
          </p>
          <div className="flex flex-wrap gap-2">
            {MODELS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setModel(m.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  model === m.id
                    ? 'bg-ink-900 text-white dark:bg-gold-500 dark:text-ink-950'
                    : 'bg-white dark:bg-ink-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-ink-700 hover:border-gold-500'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-4 border-t border-slate-200 dark:border-ink-800">
          {/* 2. Stainless Steel Grade & Finish */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              2. Stainless Steel Grade &amp; Finish
            </p>
            <div className="flex flex-wrap gap-2">
              {(['SS 304', 'SS 316'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setMetalGrade(g)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                    metalGrade === g
                      ? 'bg-ink-900 text-white border-ink-900 dark:bg-white dark:text-ink-950'
                      : 'bg-white dark:bg-ink-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-ink-700'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {(['mirror', 'matte', 'brushed'] as StudioMetalFinish[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setMetalFinish(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition-colors ${
                    metalFinish === f
                      ? 'bg-gold-500 border-gold-500 text-ink-950 font-semibold'
                      : 'bg-white dark:bg-ink-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-ink-700 hover:border-gold-400'
                  }`}
                >
                  {f} Finish
                </button>
              ))}
            </div>
          </div>

          {/* 3. Handrail Colour & Finish Options */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                3. Handrail Colour
              </p>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={matchPostsToColor}
                  onChange={(e) => setMatchPostsToColor(e.target.checked)}
                  className="accent-gold-500"
                />
                <span>Match posts</span>
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {HANDRAIL_COLORS.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setHandrailColor(col.id)}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-left text-[11px] border transition-colors ${
                    handrailColor === col.id
                      ? 'border-gold-500 bg-white dark:bg-ink-800 text-ink-900 dark:text-white font-semibold ring-1 ring-gold-500'
                      : 'border-slate-200 dark:border-ink-700 bg-white/70 dark:bg-ink-900 text-slate-700 dark:text-slate-300 hover:border-gold-400'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-slate-300 dark:border-ink-600 shrink-0"
                    style={{ background: col.swatch }}
                  />
                  <span className="leading-tight truncate">{col.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Glass Type Selection & Assembly View */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              4. Glass Type {showGlassControls ? '' : '(Select a glass model)'}
            </p>
            <div className={`flex flex-wrap gap-1.5 ${showGlassControls ? '' : 'opacity-45 pointer-events-none'}`}>
              {GLASS_OPTIONS.map((gl) => (
                <button
                  key={gl.id}
                  type="button"
                  onClick={() => setGlassStyle(gl.id)}
                  title={gl.desc}
                  className={`px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
                    glassStyle === gl.id
                      ? 'bg-ink-900 text-white border-ink-900 dark:bg-gold-500 dark:border-gold-500 dark:text-ink-950 font-semibold'
                      : 'bg-white dark:bg-ink-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-ink-700'
                  }`}
                >
                  {gl.label}
                </button>
              ))}
            </div>
            {showGlassControls && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Selected: <strong className="text-ink-900 dark:text-white">{currentGlass.label}</strong> — {currentGlass.desc}
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowTopRail((r) => !r)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
                  showTopRail
                    ? 'border-gold-500 bg-white dark:bg-ink-800 text-ink-900 dark:text-gold-400 font-medium'
                    : 'border-slate-300 dark:border-ink-700 text-slate-500'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showTopRail ? 'Top Rail On' : 'Top Rail Off'}</span>
              </button>

              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span>Explode</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={exploded}
                  onChange={(e) => setExploded(Number(e.target.value))}
                  className="w-24 accent-gold-500"
                />
              </label>
            </div>
          </div>
        </div>

        {onApplyToQuote && (
          <div className="pt-3 border-t border-slate-200 dark:border-ink-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Previewing: <strong>{MODELS.find((m) => m.id === model)?.label}</strong> ·{' '}
              <strong>{metalGrade}</strong> · <strong className="capitalize">{metalFinish}</strong> ·{' '}
              <strong>{currentColor.label}</strong>
              {showGlassControls ? ` · ${currentGlass.label} Glass` : ''}
            </p>
            <button
              type="button"
              onClick={() => onApplyToQuote({ model, metalGrade, metalFinish, glassStyle, handrailColor })}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 text-xs font-semibold hover:bg-ink-800 dark:hover:bg-gold-400 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Request Quote with This Selection</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
