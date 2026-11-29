import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  OVERVIEW_CAMERA,
  StationId,
  WORKSTATION_MAP,
  WORKSTATIONS,
} from '../data/workstations';
import {
  createAmbientWeather,
  WeatherPhaseMeta,
} from '../scene/ambientWeather';
import { createPandaIdleAnimations } from '../scene/animations/pandaIdleAnimations';
import {
  BackgroundManager,
  createBackgroundManager,
} from '../scene/backgroundManager';
import { buildWorkspaceScene } from '../scene/buildWorkspace';

interface WorkspaceCanvasProps {
  selectedStation: StationId | null;
  hoveredStation: StationId | null;
  autoOrbit: boolean;
  cameraRequestNonce: number;
  weatherAdvanceNonce: number;
  backgroundId: string;
  onSelectStation: (id: StationId | null) => void;
  onHoverStation: (id: StationId | null) => void;
  onWeatherChange: (phase: WeatherPhaseMeta) => void;
}

// Pre-allocated scratch math helpers (zero GC inside animation loop)
const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _pointer = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function WorkspaceCanvas({
  selectedStation,
  hoveredStation,
  autoOrbit,
  cameraRequestNonce,
  weatherAdvanceNonce,
  backgroundId,
  onSelectStation,
  onHoverStation,
  onWeatherChange,
}: WorkspaceCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Store reactive props in refs so WebGL scene never tears down on UI updates
  const selectedRef = useRef<StationId | null>(selectedStation);
  const hoveredRef = useRef<StationId | null>(hoveredStation);
  const autoOrbitRef = useRef<boolean>(autoOrbit);
  const backgroundIdRef = useRef<string>(backgroundId);
  const onSelectRef = useRef(onSelectStation);
  const onHoverRef = useRef(onHoverStation);
  const onWeatherRef = useRef(onWeatherChange);
  const advanceWeatherRef = useRef<(() => void) | null>(null);
  const bgManagerRef = useRef<BackgroundManager | null>(null);
  const weatherGroupRef = useRef<THREE.Group | null>(null);

  const cameraAnimRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...OVERVIEW_CAMERA.position),
    target: new THREE.Vector3(...OVERVIEW_CAMERA.target),
  });

  useEffect(() => {
    selectedRef.current = selectedStation;
  }, [selectedStation]);

  useEffect(() => {
    hoveredRef.current = hoveredStation;
  }, [hoveredStation]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
  }, [autoOrbit]);

  useEffect(() => {
    onSelectRef.current = onSelectStation;
    onHoverRef.current = onHoverStation;
    onWeatherRef.current = onWeatherChange;
  }, [onSelectStation, onHoverStation, onWeatherChange]);

  useEffect(() => {
    if (weatherAdvanceNonce > 0) {
      advanceWeatherRef.current?.();
    }
  }, [weatherAdvanceNonce]);

  useEffect(() => {
    backgroundIdRef.current = backgroundId;
    const container = mountRef.current;
    const w = container?.clientWidth || window.innerWidth;
    const h = container?.clientHeight || window.innerHeight;
    bgManagerRef.current?.setBackground(backgroundId, w, h);
  }, [backgroundId]);

  // Trigger smooth camera glide whenever station selection or reset nonce changes
  useEffect(() => {
    if (selectedStation) {
      const info = WORKSTATION_MAP[selectedStation];
      cameraAnimRef.current.pos.set(...info.cameraPosition);
      cameraAnimRef.current.target.set(...info.cameraTarget);
    } else {
      cameraAnimRef.current.pos.set(...OVERVIEW_CAMERA.position);
      cameraAnimRef.current.target.set(...OVERVIEW_CAMERA.target);
    }
    cameraAnimRef.current.active = true;
  }, [selectedStation, cameraRequestNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(0xf2e9f7);
    scene.background = bgColor;
    scene.fog = new THREE.Fog(0xf2e9f7, 28, 62);

    // Mandatory Studio Environment Reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 120);
    camera.position.set(...OVERVIEW_CAMERA.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...OVERVIEW_CAMERA.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.minDistance = 4.2;
    controls.maxDistance = 28;
    controls.minPolarAngle = 0.16;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.panSpeed = 0.75;
    controls.rotateSpeed = 0.75;
    controls.zoomSpeed = 0.85;
    controls.update();

    // Cancel scripted camera fly-to as soon as user grabs controls
    const handleControlsStart = () => {
      cameraAnimRef.current.active = false;
    };
    controls.addEventListener('start', handleControlsStart);

    // Three-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xf5f3ff, 0xd8cee6, 0.92);
    hemiLight.position.set(0, 20, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e9, 1.55);
    keyLight.position.set(11, 16, 10);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 42;
    const d = 10.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe4d9ff, 0.65);
    rimLight.position.set(-10, 9, -11);
    scene.add(rimLight);

    // Build Plus-Sign Panda Tech Workspace Scene
    const workspace = buildWorkspaceScene(renderer);
    scene.add(workspace.root);
    const pandaIdle = createPandaIdleAnimations(workspace.stations);

    const stationLights = WORKSTATIONS.map((ws) => {
      const light = workspace.stations[ws.id].accentLight;
      return { light, baseIntensity: light.intensity };
    });

    const ambientWeather = createAmbientWeather({
      scene,
      keyLight,
      hemiLight,
      rimLight,
      stationLights,
      onPhaseChange: (phase) => onWeatherRef.current(phase),
    });
    scene.add(ambientWeather.group);
    weatherGroupRef.current = ambientWeather.group;
    advanceWeatherRef.current = ambientWeather.advancePhase;

    const backgroundManager = createBackgroundManager({
      scene,
      renderer,
      keyLight,
      hemiLight,
      rimLight,
      stationLights,
    });
    bgManagerRef.current = backgroundManager;
    backgroundManager.setBackground(backgroundIdRef.current, width, height);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster strictly targeting simplified invisible station hit volumes on layer 1
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let lastHoverCheck = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointerNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickStation = (): StationId | null => {
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(workspace.hitTargets, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.stationId as StationId) ?? null;
      }
      return null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 32) return;
      lastHoverCheck = now;

      updatePointerNdc(e.clientX, e.clientY);
      const hit = pickStation();
      if (hit !== hoveredRef.current) {
        onHoverRef.current(hit);
      }
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      renderer.domElement.style.cursor = 'grabbing';
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      if (dist < 6) {
        updatePointerNdc(e.clientX, e.clientY);
        const hit = pickStation();
        if (hit) {
          onSelectRef.current(hit);
        }
      }
      renderer.domElement.style.cursor = hoveredRef.current ? 'pointer' : 'grab';
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };

    const handleContextRestored = () => {
      setContextLost(false);
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointermove', handlePointerMove);
    dom.addEventListener('pointerdown', handlePointerDown);
    dom.addEventListener('pointerup', handlePointerUp);
    dom.addEventListener('webglcontextlost', handleContextLost);
    dom.addEventListener('webglcontextrestored', handleContextRestored);

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      backgroundManager.onResize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop with software WebGL pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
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
      const dt = Math.min(clock.getDelta(), 0.08);
      const t = clock.elapsedTime;

      // Smooth scripted camera glide (damped exponentially)
      if (cameraAnimRef.current.active) {
        const alpha = 1 - Math.exp(-5.4 * dt);
        _desiredCamPos.copy(cameraAnimRef.current.pos);
        _desiredTarget.copy(cameraAnimRef.current.target);

        camera.position.lerp(_desiredCamPos, alpha);
        controls.target.lerp(_desiredTarget, alpha);

        if (
          camera.position.distanceTo(_desiredCamPos) < 0.03 &&
          controls.target.distanceTo(_desiredTarget) < 0.03
        ) {
          camera.position.copy(_desiredCamPos);
          controls.target.copy(_desiredTarget);
          cameraAnimRef.current.active = false;
        }
      }

      controls.autoRotate = !isSoftwareGl && autoOrbitRef.current && !selectedRef.current;
      controls.autoRotateSpeed = 0.65;
      controls.update();

      // Smooth hover / selected highlight ring opacity (GSAP handles panda idle animations)
      WORKSTATIONS.forEach((ws) => {
        const st = workspace.stations[ws.id];
        const isSel = selectedRef.current === ws.id;
        const isHov = hoveredRef.current === ws.id;
        const targetOpacity = isSel ? 0.65 : isHov ? 0.42 : 0.0;
        st.highlightMat.opacity = THREE.MathUtils.damp(
          st.highlightMat.opacity,
          targetOpacity,
          9,
          dt
        );
      });

      // Update gradual ambient weather cycle across all backgrounds
      ambientWeather.update(dt, t, {
        syncSkyColor: backgroundManager.isDynamicWeather(),
        isDarkBackdrop: backgroundManager.isDarkBackdrop(),
      });

      // Subtle central tech hub glow pulse
      workspace.hubCoreRing.rotation.z = t * 0.4;

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', handleControlsStart);
      dom.removeEventListener('pointermove', handlePointerMove);
      dom.removeEventListener('pointerdown', handlePointerDown);
      dom.removeEventListener('pointerup', handlePointerUp);
      dom.removeEventListener('webglcontextlost', handleContextLost);
      dom.removeEventListener('webglcontextrestored', handleContextRestored);
      pandaIdle.dispose();
      ambientWeather.dispose();
      backgroundManager.dispose();
      bgManagerRef.current = null;
      weatherGroupRef.current = null;
      advanceWeatherRef.current = null;
      controls.dispose();
      workspace.dispose();
      envTex.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden bg-[#f2e9f7]">
      <div ref={mountRef} className="w-full h-full" />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#f2e9f7]/90 z-30">
          <div className="rounded-2xl bg-white px-6 py-4 shadow-lg text-center border border-[#e3d7ee]">
            <p className="font-display font-semibold text-[#1f1b2e]">
              Restoring 3D Graphics Context
            </p>
            <p className="text-sm text-[#5c5370] mt-1">
              Please wait while the miniature workspace reloads.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
