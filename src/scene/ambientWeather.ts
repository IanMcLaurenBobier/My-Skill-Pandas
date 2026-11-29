import * as THREE from 'three';

export type WeatherPhaseId = 'clear' | 'breeze' | 'drizzle' | 'snow';

export interface WeatherPhaseMeta {
  id: WeatherPhaseId;
  label: string;
}

export const WEATHER_PHASES: WeatherPhaseMeta[] = [
  { id: 'clear', label: 'Clear Sky' },
  { id: 'breeze', label: 'Blossom Breeze' },
  { id: 'drizzle', label: 'Misty Drizzle' },
  { id: 'snow', label: 'Twilight Snow' },
];

interface WeatherPreset {
  id: WeatherPhaseId;
  bg: THREE.Color;
  keyColor: THREE.Color;
  keyIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  rimColor: THREE.Color;
  rimIntensity: number;
  fogNear: number;
  fogFar: number;
  cloudOpacity: number;
  cloudColor: THREE.Color;
  rainWeight: number;
  flakeWeight: number;
  flakeColor: THREE.Color;
  windSpeed: number;
  accentBoost: number;
}

const PRESETS: WeatherPreset[] = [
  {
    id: 'clear',
    bg: new THREE.Color(0xf2e9f7),
    keyColor: new THREE.Color(0xfff5e9),
    keyIntensity: 1.55,
    hemiSky: new THREE.Color(0xf5f3ff),
    hemiGround: new THREE.Color(0xd8cee6),
    hemiIntensity: 0.92,
    rimColor: new THREE.Color(0xe4d9ff),
    rimIntensity: 0.65,
    fogNear: 28,
    fogFar: 62,
    cloudOpacity: 0.36,
    cloudColor: new THREE.Color(0xffffff),
    rainWeight: 0.0,
    flakeWeight: 0.25, // Subtle warm sunlit motes
    flakeColor: new THREE.Color(0xfff3c4),
    windSpeed: 0.4,
    accentBoost: 1.0,
  },
  {
    id: 'breeze',
    bg: new THREE.Color(0xf6e8ee),
    keyColor: new THREE.Color(0xffe1c4),
    keyIntensity: 1.45,
    hemiSky: new THREE.Color(0xffeedf),
    hemiGround: new THREE.Color(0xdac9d8),
    hemiIntensity: 0.9,
    rimColor: new THREE.Color(0xffd6e0),
    rimIntensity: 0.68,
    fogNear: 26,
    fogFar: 58,
    cloudOpacity: 0.55,
    cloudColor: new THREE.Color(0xfff7f8),
    rainWeight: 0.0,
    flakeWeight: 0.85, // Pastel blossom petals
    flakeColor: new THREE.Color(0xf9a8d4),
    windSpeed: 1.8,
    accentBoost: 1.05,
  },
  {
    id: 'drizzle',
    bg: new THREE.Color(0xdce5f4),
    keyColor: new THREE.Color(0xdce8ff),
    keyIntensity: 1.05,
    hemiSky: new THREE.Color(0xd4e2fa),
    hemiGround: new THREE.Color(0xb6c1d8),
    hemiIntensity: 1.08,
    rimColor: new THREE.Color(0xc7d9ff),
    rimIntensity: 0.58,
    fogNear: 21,
    fogFar: 48,
    cloudOpacity: 0.82,
    cloudColor: new THREE.Color(0xe5ecf7),
    rainWeight: 1.0,
    flakeWeight: 0.0,
    flakeColor: new THREE.Color(0xe0f2fe),
    windSpeed: 1.15,
    accentBoost: 1.28,
  },
  {
    id: 'snow',
    bg: new THREE.Color(0xd8d4ec),
    keyColor: new THREE.Color(0xdce4ff),
    keyIntensity: 1.12,
    hemiSky: new THREE.Color(0xd4d0f2),
    hemiGround: new THREE.Color(0xa9a4c9),
    hemiIntensity: 0.96,
    rimColor: new THREE.Color(0xc4b5fd),
    rimIntensity: 0.72,
    fogNear: 23,
    fogFar: 52,
    cloudOpacity: 0.68,
    cloudColor: new THREE.Color(0xede9fe),
    rainWeight: 0.0,
    flakeWeight: 1.0, // Soft snowfall
    flakeColor: new THREE.Color(0xffffff),
    windSpeed: 0.75,
    accentBoost: 1.32,
  },
];

// Pre-allocated scratch math helpers (zero GC inside frame loop)
const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();

interface ParticleSeed {
  x: number;
  y: number;
  z: number;
  speed: number;
  phase: number;
  size: number;
  sway: number;
}

interface CloudCluster {
  group: THREE.Group;
  angle: number;
  radius: number;
  baseY: number;
  orbitSpeed: number;
  bobPhase: number;
}

export interface AmbientWeatherUpdateOptions {
  syncSkyColor: boolean;
  isDarkBackdrop: boolean;
}

export interface AmbientWeatherController {
  group: THREE.Group;
  update: (dt: number, elapsed: number, opts?: AmbientWeatherUpdateOptions) => void;
  advancePhase: () => void;
  setAutoCycle: (enabled: boolean) => void;
  dispose: () => void;
}

export interface AmbientWeatherDeps {
  scene: THREE.Scene;
  keyLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  rimLight: THREE.DirectionalLight;
  stationLights: Array<{ light: THREE.PointLight; baseIntensity: number }>;
  onPhaseChange?: (phase: WeatherPhaseMeta) => void;
}

const PHASE_DURATION = 16; // seconds per phase (~64s full gradual cycle)

export function createAmbientWeather(
  deps: AmbientWeatherDeps
): AmbientWeatherController {
  const group = new THREE.Group();
  const { scene, keyLight, hemiLight, rimLight, stationLights, onPhaseChange } = deps;

  // 1. Distant Stylized Multi-Puff Background Clouds
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.0,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const cloudPuffGeo = new THREE.SphereGeometry(1, 16, 12);
  const clouds: CloudCluster[] = [];

  for (let i = 0; i < 8; i++) {
    const cluster = new THREE.Group();
    const puffs: Array<[number, number, number, number]> = [
      [0, 0.15, 0, 1.05],
      [-0.85, -0.05, 0.18, 0.78],
      [0.88, -0.08, -0.14, 0.82],
      [0.25, 0.38, -0.25, 0.68],
    ];
    puffs.forEach(([px, py, pz, s]) => {
      const puff = new THREE.Mesh(cloudPuffGeo, cloudMat);
      puff.position.set(px, py, pz);
      puff.scale.set(s * 1.25, s * 0.72, s * 0.95);
      cluster.add(puff);
    });

    const angle = (i / 8) * Math.PI * 2 + (i % 2) * 0.22;
    const radius = 15.5 + (i % 3) * 2.4;
    const baseY = 5.4 + (i % 3) * 1.45;
    cluster.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
    cluster.lookAt(0, baseY, 0);
    group.add(cluster);

    clouds.push({
      group: cluster,
      angle,
      radius,
      baseY,
      orbitSpeed: 0.014 + (i % 3) * 0.004,
      bobPhase: i * 1.3,
    });
  }

  // Helper to spawn positions in a wide background ring around the diorama
  const makeRingSeed = (yMax: number, speedMin: number, speedMax: number): ParticleSeed => {
    const ang = Math.random() * Math.PI * 2;
    const rad = 7.4 + Math.random() * 11.5; // Outside main diorama desks
    return {
      x: Math.cos(ang) * rad,
      y: Math.random() * yMax,
      z: Math.sin(ang) * rad,
      speed: speedMin + Math.random() * (speedMax - speedMin),
      phase: Math.random() * Math.PI * 2,
      size: 0.65 + Math.random() * 0.75,
      sway: 0.35 + Math.random() * 0.55,
    };
  };

  // 2. Rain Streaks InstancedMesh
  const RAIN_COUNT = 160;
  const rainGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.52, 5);
  const rainMat = new THREE.MeshBasicMaterial({
    color: 0xbfe0ff,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const rainMesh = new THREE.InstancedMesh(rainGeo, rainMat, RAIN_COUNT);
  rainMesh.frustumCulled = false;
  const rainSeeds: ParticleSeed[] = Array.from({ length: RAIN_COUNT }, () =>
    makeRingSeed(13, 8.5, 13.0)
  );
  group.add(rainMesh);

  // 3. Soft Drifting Petals / Motes / Snowflakes InstancedMesh
  const FLAKE_COUNT = 135;
  const flakeGeo = new THREE.SphereGeometry(0.058, 8, 6);
  const flakeMat = new THREE.MeshBasicMaterial({
    color: 0xfff3c4,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const flakeMesh = new THREE.InstancedMesh(flakeGeo, flakeMat, FLAKE_COUNT);
  flakeMesh.frustumCulled = false;
  const flakeSeeds: ParticleSeed[] = Array.from({ length: FLAKE_COUNT }, () =>
    makeRingSeed(12, 0.75, 1.55)
  );
  group.add(flakeMesh);

  let weatherClock = 0;
  let manualTargetPhase: number | null = null;
  let autoCycle = true;
  let lastReportedIdx = -1;

  const darkCloudTint = new THREE.Color(0x524d75);
  const darkKeyColor = new THREE.Color(0xcbd7ff);
  const darkHemiSky = new THREE.Color(0xbab4e8);
  const darkHemiGround = new THREE.Color(0x474166);
  const darkRimColor = new THREE.Color(0xa78bfa);

  const update = (
    dt: number,
    elapsed: number,
    opts: AmbientWeatherUpdateOptions = { syncSkyColor: true, isDarkBackdrop: false }
  ) => {
    if (manualTargetPhase !== null) {
      const targetTime = manualTargetPhase * PHASE_DURATION;
      const totalDuration = PRESETS.length * PHASE_DURATION;
      let diff = targetTime - (weatherClock % totalDuration);
      if (diff < -totalDuration / 2) diff += totalDuration;
      if (diff > totalDuration / 2) diff -= totalDuration;
      weatherClock += diff * Math.min(1, dt * 2.6);
      if (Math.abs(diff) < 0.08) {
        weatherClock = targetTime;
        manualTargetPhase = null;
      }
    } else if (autoCycle) {
      weatherClock += dt;
    }

    const cyclePos = (weatherClock / PHASE_DURATION) % PRESETS.length;
    const idxA = Math.floor(cyclePos) % PRESETS.length;
    const idxB = (idxA + 1) % PRESETS.length;
    const rawFrac = cyclePos - Math.floor(cyclePos);
    // Smooth cosine ease for ultra-gradual atmospheric blending
    const blend = 0.5 - 0.5 * Math.cos(rawFrac * Math.PI);

    const a = PRESETS[idxA];
    const b = PRESETS[idxB];

    const dominantIdx = rawFrac < 0.5 ? idxA : idxB;
    if (dominantIdx !== lastReportedIdx) {
      lastReportedIdx = dominantIdx;
      onPhaseChange?.(WEATHER_PHASES[dominantIdx]);
    }

    // Interpolate background color only when dynamic Pastel Gradient mode is active
    if (opts.syncSkyColor) {
      if (scene.background instanceof THREE.Color) {
        scene.background.copy(a.bg).lerp(b.bg, blend);
      }
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.copy(a.bg).lerp(b.bg, blend);
      }
    }

    if (scene.fog instanceof THREE.Fog) {
      scene.fog.near = THREE.MathUtils.lerp(a.fogNear, b.fogNear, blend);
      scene.fog.far = THREE.MathUtils.lerp(a.fogFar, b.fogFar, blend);
    }

    // Interpolate 3-point studio lighting (preserving dark-mode balance when dark backdrop is active)
    if (opts.isDarkBackdrop) {
      keyLight.color.copy(darkKeyColor);
      keyLight.intensity = THREE.MathUtils.lerp(a.keyIntensity, b.keyIntensity, blend) * 0.72;

      hemiLight.color.copy(darkHemiSky);
      hemiLight.groundColor.copy(darkHemiGround);
      hemiLight.intensity = THREE.MathUtils.lerp(a.hemiIntensity, b.hemiIntensity, blend) * 0.92;

      rimLight.color.copy(darkRimColor);
      rimLight.intensity = 0.82;
    } else {
      keyLight.color.copy(a.keyColor).lerp(b.keyColor, blend);
      keyLight.intensity = THREE.MathUtils.lerp(a.keyIntensity, b.keyIntensity, blend);

      hemiLight.color.copy(a.hemiSky).lerp(b.hemiSky, blend);
      hemiLight.groundColor.copy(a.hemiGround).lerp(b.hemiGround, blend);
      hemiLight.intensity = THREE.MathUtils.lerp(a.hemiIntensity, b.hemiIntensity, blend);

      rimLight.color.copy(a.rimColor).lerp(b.rimColor, blend);
      rimLight.intensity = THREE.MathUtils.lerp(a.rimIntensity, b.rimIntensity, blend);
    }

    const accentBoost =
      THREE.MathUtils.lerp(a.accentBoost, b.accentBoost, blend) *
      (opts.isDarkBackdrop ? 1.35 : 1.0);
    for (let i = 0; i < stationLights.length; i++) {
      stationLights[i].light.intensity = stationLights[i].baseIntensity * accentBoost;
    }

    // Interpolate background cloud cluster color, opacity & gentle orbit
    cloudMat.color.copy(a.cloudColor).lerp(b.cloudColor, blend);
    if (opts.isDarkBackdrop) {
      cloudMat.color.lerp(darkCloudTint, 0.72);
    }
    cloudMat.opacity = THREE.MathUtils.lerp(a.cloudOpacity, b.cloudOpacity, blend);
    const windSpeed = THREE.MathUtils.lerp(a.windSpeed, b.windSpeed, blend);

    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      c.angle += dt * c.orbitSpeed * (0.6 + windSpeed * 0.4);
      const bob = Math.sin(elapsed * 0.45 + c.bobPhase) * 0.22;
      c.group.position.set(
        Math.cos(c.angle) * c.radius,
        c.baseY + bob,
        Math.sin(c.angle) * c.radius
      );
      c.group.lookAt(0, c.baseY, 0);
    }

    // Update rain streaks (visible during drizzle phase)
    const rainWeight = THREE.MathUtils.lerp(a.rainWeight, b.rainWeight, blend);
    rainMesh.visible = rainWeight > 0.02;
    rainMat.opacity = rainWeight * 0.46;
    if (rainMesh.visible) {
      _euler.set(0.06, 0, -0.14);
      _quat.setFromEuler(_euler);
      for (let i = 0; i < RAIN_COUNT; i++) {
        const s = rainSeeds[i];
        s.y -= s.speed * dt;
        s.x += windSpeed * 0.9 * dt;
        if (s.y < -0.5) {
          s.y = 12.5;
          const ang = s.phase + elapsed * 0.1;
          const rad = 7.4 + (i % 12) * 0.95;
          s.x = Math.cos(ang) * rad;
          s.z = Math.sin(ang) * rad;
        }
        _pos.set(s.x, s.y, s.z);
        _scale.set(1, s.size, 1);
        _mat4.compose(_pos, _quat, _scale);
        rainMesh.setMatrixAt(i, _mat4);
      }
      rainMesh.instanceMatrix.needsUpdate = true;
    }

    // Update floating motes / blossom petals / snowflakes
    const flakeWeight = THREE.MathUtils.lerp(a.flakeWeight, b.flakeWeight, blend);
    flakeMesh.visible = flakeWeight > 0.02;
    flakeMat.opacity = flakeWeight * 0.72;
    _color.copy(a.flakeColor).lerp(b.flakeColor, blend);
    flakeMat.color.copy(_color);

    if (flakeMesh.visible) {
      // Flatten slightly during blossom breeze to look like petals, rounder during snow
      const isBreezeDominant =
        WEATHER_PHASES[dominantIdx].id === 'breeze' ? 1 : 0;
      for (let i = 0; i < FLAKE_COUNT; i++) {
        const s = flakeSeeds[i];
        s.y -= s.speed * dt;
        s.x += (Math.sin(elapsed * 0.9 + s.phase) * s.sway + windSpeed * 0.45) * dt;
        s.z += Math.cos(elapsed * 0.7 + s.phase) * s.sway * dt;
        if (s.y < -0.4) {
          s.y = 11.8;
          const ang = s.phase + elapsed * 0.15;
          const rad = 7.2 + (i % 14) * 0.85;
          s.x = Math.cos(ang) * rad;
          s.z = Math.sin(ang) * rad;
        }
        _pos.set(s.x, s.y, s.z);
        _euler.set(elapsed + s.phase, elapsed * 0.6 + s.phase, 0);
        _quat.setFromEuler(_euler);
        const flatY = isBreezeDominant ? 0.38 : 0.92;
        _scale.set(s.size, s.size * flatY, s.size);
        _mat4.compose(_pos, _quat, _scale);
        flakeMesh.setMatrixAt(i, _mat4);
      }
      flakeMesh.instanceMatrix.needsUpdate = true;
    }
  };

  const advancePhase = () => {
    const currentIdx = Math.floor((weatherClock / PHASE_DURATION) % PRESETS.length);
    manualTargetPhase = (currentIdx + 1) % PRESETS.length;
  };

  const setAutoCycle = (enabled: boolean) => {
    autoCycle = enabled;
  };

  const dispose = () => {
    cloudPuffGeo.dispose();
    cloudMat.dispose();
    rainGeo.dispose();
    rainMat.dispose();
    flakeGeo.dispose();
    flakeMat.dispose();
  };

  return {
    group,
    update,
    advancePhase,
    setAutoCycle,
    dispose,
  };
}
