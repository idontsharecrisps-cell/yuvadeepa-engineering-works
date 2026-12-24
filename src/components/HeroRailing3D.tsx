import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const STAGES = [
  'Structural Outline',
  'Support Posts',
  'Handrail Assembly',
  'Toughened Glass Panels',
  'Finished Railing',
];

export function HeroRailing3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x071324);
    scene.fog = new THREE.Fog(0x071324, 10, 26);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(4.8, 2.35, 6.2);
    camera.lookAt(0, 0.65, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Procedural Studio Reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Lighting rig (warm key + cool hemisphere + golden rim)
    const hemi = new THREE.HemisphereLight(0xc8dcf5, 0x0a192f, 1.0);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.1);
    keyLight.position.set(5, 7, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe0ad29, 0.9);
    rimLight.position.set(-5, 3.5, -4);
    scene.add(rimLight);

    // Ground architectural slab & subtle grid
    const deckGeo = new THREE.BoxGeometry(7.2, 0.24, 2.2);
    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x0f2036,
      roughness: 0.78,
      metalness: 0.12,
    });
    const deck = new THREE.Mesh(deckGeo, deckMat);
    deck.position.y = -0.12;
    deck.receiveShadow = true;
    scene.add(deck);

    const grid = new THREE.GridHelper(18, 24, 0x243b5e, 0x10223b);
    grid.position.y = -0.25;
    scene.add(grid);

    // Golden front edge architectural trim
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(7.22, 0.025, 0.025),
      new THREE.MeshStandardMaterial({ color: 0xe0ad29, metalness: 0.85, roughness: 0.25 })
    );
    trim.position.set(0, -0.005, 1.1);
    scene.add(trim);

    // Shared PBR Materials
    const brushedSteel = new THREE.MeshPhysicalMaterial({
      color: 0xd9e1ea,
      metalness: 0.95,
      roughness: 0.22,
      anisotropy: 0.75,
      clearcoat: 0.3,
    });
    const darkFlange = new THREE.MeshStandardMaterial({
      color: 0x2a394f,
      metalness: 0.8,
      roughness: 0.42,
    });
    const goldAccentMat = new THREE.MeshStandardMaterial({
      color: 0xe0ad29,
      metalness: 0.9,
      roughness: 0.2,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xc2e2ec,
      metalness: 0.05,
      roughness: 0.06,
      transmission: isSoftwareGl ? 0 : 0.85,
      transparent: true,
      opacity: isSoftwareGl ? 0.38 : 0.92,
      ior: 1.52,
      thickness: 0.14,
      depthWrite: false,
    });

    const assembly = new THREE.Group();
    scene.add(assembly);

    // Stage 1: Blueprint wireframe outline
    const outlineMat = new THREE.LineBasicMaterial({ color: 0xe0ad29, transparent: true, opacity: 0.85 });
    const outlinePts = [
      new THREE.Vector3(-2.7, 0, 0),
      new THREE.Vector3(-2.7, 1.25, 0),
      new THREE.Vector3(2.7, 1.25, 0),
      new THREE.Vector3(2.7, 0, 0),
      new THREE.Vector3(-2.7, 0, 0),
    ];
    const outline = new THREE.Line(new THREE.BufferGeometry().setFromPoints(outlinePts), outlineMat);
    assembly.add(outline);

    // Stage 2: Posts with base flanges & anchor bolts
    const postPositions = [-2.55, -0.85, 0.85, 2.55];
    const postsGroup: THREE.Group[] = [];
    postPositions.forEach((x) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.18), darkFlange);
      base.position.y = 0.0125;
      base.castShadow = true;
      g.add(base);

      // 4 corner bolt caps
      [
        [-0.065, -0.065],
        [0.065, -0.065],
        [-0.065, 0.065],
        [0.065, 0.065],
      ].forEach(([bx, bz]) => {
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 8), brushedSteel);
        bolt.position.set(bx, 0.032, bz);
        g.add(bolt);
      });

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.2, 20), brushedSteel);
      shaft.position.y = 0.61;
      shaft.castShadow = true;
      g.add(shaft);

      // Clamps
      [0.35, 0.95].forEach((cy) => {
        const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.07), darkFlange);
        clamp.position.y = cy;
        g.add(clamp);
      });

      // Top saddle collar
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 14), goldAccentMat);
      collar.position.y = 1.24;
      g.add(collar);

      g.position.set(x, 0, 0);
      assembly.add(g);
      postsGroup.push(g);
    });

    // Stage 3: Top Handrail + end caps
    const railGroup = new THREE.Group();
    const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 5.55, 24), brushedSteel);
    topRail.rotation.z = Math.PI / 2;
    topRail.castShadow = true;
    railGroup.add(topRail);

    [-2.78, 2.78].forEach((ex) => {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.039, 16, 12), goldAccentMat);
      cap.position.x = ex;
      railGroup.add(cap);
    });
    railGroup.position.set(0, 1.3, 0);
    assembly.add(railGroup);

    // Stage 4: Toughened Glass Panels
    const glassPanels: THREE.Mesh[] = [];
    for (let i = 0; i < postPositions.length - 1; i++) {
      const centerX = (postPositions[i] + postPositions[i + 1]) / 2;
      const panelW = postPositions[i + 1] - postPositions[i] - 0.13;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(panelW, 0.92, 0.028), glassMat);
      panel.position.set(centerX, 0.65, 0);
      panel.renderOrder = 2;
      assembly.add(panel);
      glassPanels.push(panel);
    }

    const totalCycle = 9.5; // seconds
    let startTime = performance.now();
    let frameId = 0;
    let lastStage = -1;
    let disposed = false;

    const applyProgress = (progressSec: number) => {
      // Smooth repeating construction reveal
      const p = prefersReduced ? totalCycle - 0.5 : progressSec % totalCycle;

      const stage = p < 1.2 ? 0 : p < 2.8 ? 1 : p < 4.5 ? 2 : p < 6.4 ? 3 : 4;
      if (stage !== lastStage) {
        lastStage = stage;
        setStageIndex(stage);
      }

      // Outline fades softly once finished
      outlineMat.opacity = p < 6.4 ? 0.85 : Math.max(0.15, 0.85 - (p - 6.4) * 0.4);

      // Posts rise smoothly
      postsGroup.forEach((g, idx) => {
        const t = THREE.MathUtils.clamp((p - (0.8 + idx * 0.25)) / 0.75, 0, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        g.scale.y = Math.max(0.001, eased);
        g.visible = t > 0.005;
      });

      // Top rail glides down onto saddles
      const railT = THREE.MathUtils.clamp((p - 2.6) / 1.1, 0, 1);
      const railEased = 1 - Math.pow(1 - railT, 3);
      railGroup.visible = railT > 0.005;
      railGroup.position.y = THREE.MathUtils.lerp(2.2, 1.3, railEased);
      railGroup.scale.x = Math.max(0.01, railEased);

      // Glass panels slide into position
      glassPanels.forEach((panel, idx) => {
        const gT = THREE.MathUtils.clamp((p - (4.2 + idx * 0.35)) / 0.9, 0, 1);
        const gEased = 1 - Math.pow(1 - gT, 3);
        panel.visible = gT > 0.005;
        panel.position.y = THREE.MathUtils.lerp(1.9, 0.65, gEased);
      });

      // Subtle architectural orbit drift
      const angle = prefersReduced ? 0.45 : Math.sin(progressSec * 0.28) * 0.36 + 0.32;
      const dist = 6.7;
      camera.position.set(Math.sin(angle) * dist, 2.15 + Math.cos(progressSec * 0.22) * 0.12, Math.cos(angle) * dist);
      camera.lookAt(0, 0.62, 0);
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function tick() {
      if (disposed) return;
      const elapsed = (performance.now() - startTime) / 1000;
      applyProgress(elapsed);
      renderer.render(scene, camera);
      if (prefersReduced) return;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[380px] sm:h-[440px] lg:h-[500px] rounded-2xl overflow-hidden border border-ink-800 bg-ink-950">
      <div ref={mountRef} className="w-full h-full" />
      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-3 pointer-events-none">
        <div className="bg-ink-950/85 border border-ink-700/80 px-3 py-1.5 rounded-lg text-xs text-slate-200">
          <span className="font-mono text-gold-400 mr-2">0{stageIndex + 1}/05</span>
          <span>{STAGES[stageIndex]}</span>
        </div>
        <span className="hidden sm:inline-block bg-ink-950/85 border border-ink-700/80 px-2.5 py-1.5 rounded-lg text-[11px] text-slate-300">
          Illustrative 3D Assembly Preview
        </span>
      </div>
    </div>
  );
}
