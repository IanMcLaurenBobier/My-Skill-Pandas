import * as THREE from 'three';
import { BACKGROUND_MAP, BackgroundOption } from '../data/backgrounds';

export interface BackgroundManager {
  setBackground: (id: string, viewportWidth: number, viewportHeight: number) => void;
  onResize: (viewportWidth: number, viewportHeight: number) => void;
  isDynamicWeather: () => boolean;
  isDarkBackdrop: () => boolean;
  dispose: () => void;
}

export interface BackgroundManagerDeps {
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
  keyLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  rimLight: THREE.DirectionalLight;
  stationLights: Array<{ light: THREE.PointLight; baseIntensity: number }>;
}

function fitCoverTexture(
  texture: THREE.Texture,
  viewportW: number,
  viewportH: number,
  imgW = 16,
  imgH = 9
) {
  const viewAspect = Math.max(0.1, viewportW / Math.max(1, viewportH));
  const imgAspect = imgW / imgH;

  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;

  if (viewAspect > imgAspect) {
    const scaleY = imgAspect / viewAspect;
    texture.repeat.set(1, scaleY);
    texture.offset.set(0, (1 - scaleY) / 2);
  } else {
    const scaleX = viewAspect / imgAspect;
    texture.repeat.set(scaleX, 1);
    texture.offset.set((1 - scaleX) / 2, 0);
  }
  texture.needsUpdate = true;
}

function createBlueprintPattern(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#eef2ff');
  grad.addColorStop(1, '#e0e7fa');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Minor grid
  ctx.strokeStyle = 'rgba(99, 102, 241, 0.1)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Major grid
  ctx.strokeStyle = 'rgba(79, 70, 229, 0.18)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Subtle architectural crosshairs
  ctx.strokeStyle = 'rgba(79, 70, 229, 0.28)';
  ctx.lineWidth = 1.5;
  for (let x = 128; x < 512; x += 128) {
    for (let y = 128; y < 512; y += 128) {
      ctx.beginPath();
      ctx.moveTo(x - 6, y);
      ctx.lineTo(x + 6, y);
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x, y + 6);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createPolkaPattern(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#fdf4f9');
  grad.addColorStop(1, '#efe8fa');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const dots = ['#fbcfe8', '#c7d2fe', '#fde68a', '#bae6fd', '#d8b4fe'];
  const spacing = 64;
  let idx = 0;
  for (let y = 32; y < 512; y += spacing) {
    const rowOffset = ((y / spacing) | 0) % 2 === 0 ? 0 : spacing / 2;
    for (let x = 32; x < 512; x += spacing) {
      ctx.fillStyle = dots[idx % dots.length];
      ctx.globalAlpha = 0.48;
      ctx.beginPath();
      ctx.arc((x + rowOffset) % 512, y, 8 + (idx % 3) * 2, 0, Math.PI * 2);
      ctx.fill();
      idx++;
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createGradientFallback(colorHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const base = new THREE.Color(colorHex);
  const lighter = base.clone().offsetHSL(0, 0, 0.08);
  const grad = ctx.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, `#${lighter.getHexString()}`);
  grad.addColorStop(1, `#${base.getHexString()}`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createBackgroundManager(
  deps: BackgroundManagerDeps
): BackgroundManager {
  const { scene, renderer, keyLight, hemiLight, rimLight, stationLights } = deps;
  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const loader = new THREE.TextureLoader();

  const textureCache = new Map<string, THREE.Texture>();
  let currentId = 'ambient';
  let currentPatternRepeat = false;
  let lastW = window.innerWidth;
  let lastH = window.innerHeight;

  const applyStudioMood = (opt: BackgroundOption) => {
    const isDark = Boolean(opt.isDark);

    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.set(opt.fogColor);
      scene.fog.near = 30;
      scene.fog.far = 68;
    }

    if (isDark) {
      keyLight.color.set(0xcbd7ff);
      keyLight.intensity = 1.05;
      hemiLight.color.set(0xbab4e8);
      hemiLight.groundColor.set(0x474166);
      hemiLight.intensity = 0.85;
      rimLight.color.set(0xa78bfa);
      rimLight.intensity = 0.82;
      stationLights.forEach((s) => {
        s.light.intensity = s.baseIntensity * 1.45;
      });
    } else {
      keyLight.color.set(0xfff5e9);
      keyLight.intensity = 1.55;
      hemiLight.color.set(0xf5f3ff);
      hemiLight.groundColor.set(0xd8cee6);
      hemiLight.intensity = 0.92;
      rimLight.color.set(0xe4d9ff);
      rimLight.intensity = 0.65;
      stationLights.forEach((s) => {
        s.light.intensity = s.baseIntensity;
      });
    }
  };

  const applyPatternTile = (tex: THREE.Texture, w: number, h: number) => {
    const aspect = Math.max(0.2, w / Math.max(1, h));
    tex.repeat.set(3.2 * aspect, 3.2);
    tex.offset.set(0, 0);
    tex.needsUpdate = true;
  };

  const setBackground = (id: string, viewportW: number, viewportH: number) => {
    lastW = viewportW;
    lastH = viewportH;
    currentId = id;
    currentPatternRepeat = false;

    const opt = BACKGROUND_MAP[id] ?? BACKGROUND_MAP.ambient;
    if (opt.id === 'ambient') {
      if (!(scene.background instanceof THREE.Color)) {
        scene.background = new THREE.Color(0xf2e9f7);
      }
      return;
    }

    applyStudioMood(opt);

    if (opt.category === 'color') {
      scene.background = new THREE.Color(opt.swatchColor);
      return;
    }

    if (opt.patternKind) {
      currentPatternRepeat = true;
      let tex = textureCache.get(opt.id);
      if (!tex) {
        tex =
          opt.patternKind === 'blueprint'
            ? createBlueprintPattern(maxAnisotropy)
            : createPolkaPattern(maxAnisotropy);
        textureCache.set(opt.id, tex);
      }
      applyPatternTile(tex, viewportW, viewportH);
      scene.background = tex;
      return;
    }

    if (opt.imageUrl) {
      const cached = textureCache.get(opt.id);
      if (cached) {
        const img = cached.image as { width?: number; height?: number } | undefined;
        fitCoverTexture(cached, viewportW, viewportH, img?.width || 16, img?.height || 9);
        scene.background = cached;
        return;
      }

      // Immediately show matching fallback tone while texture resolves
      scene.background = new THREE.Color(opt.swatchColor);
      loader.load(
        opt.imageUrl,
        (loaded) => {
          loaded.colorSpace = THREE.SRGBColorSpace;
          loaded.anisotropy = maxAnisotropy;
          textureCache.set(opt.id, loaded);
          if (currentId === opt.id) {
            const img = loaded.image as { width?: number; height?: number } | undefined;
            fitCoverTexture(loaded, lastW, lastH, img?.width || 16, img?.height || 9);
            scene.background = loaded;
          }
        },
        undefined,
        () => {
          const fallback = createGradientFallback(opt.swatchColor);
          textureCache.set(opt.id, fallback);
          if (currentId === opt.id) {
            scene.background = fallback;
          }
        }
      );
    }
  };

  const onResize = (viewportW: number, viewportH: number) => {
    lastW = viewportW;
    lastH = viewportH;
    if (scene.background instanceof THREE.Texture) {
      if (currentPatternRepeat) {
        applyPatternTile(scene.background, viewportW, viewportH);
      } else {
        const img = scene.background.image as { width?: number; height?: number } | undefined;
        fitCoverTexture(
          scene.background,
          viewportW,
          viewportH,
          img?.width || 16,
          img?.height || 9
        );
      }
    }
  };

  const isDynamicWeather = () => currentId === 'ambient';

  const isDarkBackdrop = () => Boolean(BACKGROUND_MAP[currentId]?.isDark);

  const dispose = () => {
    textureCache.forEach((tex) => tex.dispose());
    textureCache.clear();
  };

  return {
    setBackground,
    onResize,
    isDynamicWeather,
    isDarkBackdrop,
    dispose,
  };
}
