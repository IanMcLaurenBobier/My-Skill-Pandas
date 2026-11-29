import * as THREE from 'three';
import { SharedMaterials } from '../materials';

export type PandaAccessory = 'headset' | 'visor' | 'headphones' | 'glasses';

export interface PandaOptions {
  hoodieColor: number;
  pantsColor?: number;
  accessory: PandaAccessory;
  accentColor?: number;
  headTiltY?: number;
  headTiltX?: number;
  armReachZ?: number;
}

export interface PandaRig {
  group: THREE.Group;
  head: THREE.Group;
  torso: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  baseHeadRotY: number;
  baseHeadRotX: number;
}

export function createPanda(
  mats: SharedMaterials,
  opts: PandaOptions
): PandaRig {
  const group = new THREE.Group();

  const hoodieMat = new THREE.MeshStandardMaterial({
    color: opts.hoodieColor,
    roughness: 0.85,
    metalness: 0.02,
  });
  const hoodieTrimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(opts.hoodieColor).multiplyScalar(0.82),
    roughness: 0.88,
    metalness: 0.02,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: opts.pantsColor ?? 0x262932,
    roughness: 0.8,
    metalness: 0.04,
  });
  const eyeShineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xf4a5ae,
    roughness: 0.7,
    metalness: 0,
  });

  // Seated height: hips sit at chair seat level ~0.48
  const torso = new THREE.Group();
  torso.position.set(0, 0.48, 0);
  group.add(torso);

  // Pelvis / seated lower body
  const hips = new THREE.Mesh(
    new THREE.SphereGeometry(0.255, 24, 18),
    pantsMat
  );
  hips.scale.set(1.06, 0.82, 0.98);
  hips.position.set(0, 0.06, 0.02);
  hips.castShadow = true;
  hips.receiveShadow = true;
  torso.add(hips);

  // Cute stubby white/black tail on back
  const tail = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 14, 12),
    mats.pandaBlack
  );
  tail.position.set(0, 0.06, 0.24);
  tail.castShadow = true;
  torso.add(tail);

  // Plump hoodie chest/torso
  const chest = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 26, 22),
    hoodieMat
  );
  chest.scale.set(1.04, 1.15, 0.94);
  chest.position.set(0, 0.28, 0);
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  // White belly peek at bottom front of sweater/hoodie
  const bellyPeek = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 18, 14),
    mats.pandaWhite
  );
  bellyPeek.scale.set(1.0, 0.65, 0.55);
  bellyPeek.position.set(0, 0.14, -0.17);
  torso.add(bellyPeek);

  // Hoodie kangaroo pocket
  const pocket = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.11, 0.06),
    hoodieTrimMat
  );
  pocket.position.set(0, 0.2, -0.22);
  torso.add(pocket);

  // Sculpted hoodie hood resting behind the neck (just like reference image!)
  const hoodCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.2, 0.065, 14, 24),
    hoodieTrimMat
  );
  hoodCollar.rotation.x = Math.PI * 0.42;
  hoodCollar.position.set(0, 0.53, 0.05);
  hoodCollar.castShadow = true;
  torso.add(hoodCollar);

  const hoodFold = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 18, 14),
    hoodieMat
  );
  hoodFold.scale.set(1.12, 0.55, 0.88);
  hoodFold.position.set(0, 0.52, 0.16);
  hoodFold.rotation.x = -0.3;
  hoodFold.castShadow = true;
  torso.add(hoodFold);

  // Seated legs & black panda feet hanging/resting forward (-Z is facing desk)
  [-1, 1].forEach((side) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * 0.14, 0.04, -0.06);
    torso.add(legGroup);

    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.088, 0.16, 8, 14),
      pantsMat
    );
    thigh.rotation.x = Math.PI * 0.44;
    thigh.position.set(0, -0.02, -0.14);
    thigh.castShadow = true;
    legGroup.add(thigh);

    const shin = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.078, 0.18, 8, 14),
      mats.pandaBlack
    );
    shin.position.set(0, -0.17, -0.24);
    shin.rotation.x = -0.15;
    shin.castShadow = true;
    legGroup.add(shin);

    const paw = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 16, 14),
      mats.pandaBlack
    );
    paw.scale.set(0.95, 0.68, 1.32);
    paw.position.set(0, -0.3, -0.28);
    paw.castShadow = true;
    legGroup.add(paw);
  });

  // Articulated arms reaching forward toward desk (-Z)
  const reachZ = opts.armReachZ ?? 0;
  const makeArm = (side: -1 | 1) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(side * 0.25, 0.42, -0.03);
    torso.add(armGroup);

    const sleeve = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.08, 0.18, 8, 14),
      hoodieMat
    );
    sleeve.rotation.x = Math.PI * 0.34;
    sleeve.rotation.z = side * -0.22;
    sleeve.position.set(side * 0.02, -0.09, -0.11);
    sleeve.castShadow = true;
    armGroup.add(sleeve);

    const forearm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.072, 0.14, 8, 14),
      hoodieTrimMat
    );
    forearm.rotation.x = Math.PI * 0.48;
    forearm.rotation.z = side * 0.2;
    forearm.position.set(side * -0.02, -0.17, -0.26 - reachZ);
    forearm.castShadow = true;
    armGroup.add(forearm);

    const paw = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 14, 12),
      mats.pandaBlack
    );
    paw.scale.set(1.0, 0.72, 1.15);
    paw.position.set(side * -0.06, -0.18, -0.37 - reachZ);
    paw.castShadow = true;
    armGroup.add(paw);

    return armGroup;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Cute large rounded Panda Head
  const head = new THREE.Group();
  head.position.set(0, 0.72, -0.04);
  const baseHeadRotY = opts.headTiltY ?? 0;
  const baseHeadRotX = opts.headTiltX ?? -0.05;
  head.rotation.set(baseHeadRotX, baseHeadRotY, 0);
  torso.add(head);

  // Main cranium
  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.275, 32, 24),
    mats.pandaWhite
  );
  skull.scale.set(1.08, 0.94, 0.98);
  skull.castShadow = true;
  skull.receiveShadow = true;
  head.add(skull);

  // Subtle snout/muzzle bump (-Z is front of face)
  const muzzle = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 20, 16),
    mats.pandaWhite
  );
  muzzle.scale.set(1.22, 0.82, 0.85);
  muzzle.position.set(0, -0.05, -0.22);
  head.add(muzzle);

  // Shiny black button nose
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 16, 12),
    mats.pandaNose
  );
  nose.scale.set(1.28, 0.82, 0.78);
  nose.position.set(0, -0.02, -0.3);
  head.add(nose);

  // Round black ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(
      new THREE.SphereGeometry(0.098, 20, 16),
      mats.pandaBlack
    );
    ear.scale.set(1.0, 1.0, 0.62);
    ear.position.set(side * 0.22, 0.21, 0.02);
    ear.rotation.z = side * -0.35;
    ear.castShadow = true;
    head.add(ear);

    // Characteristic panda eye patch (tilted oval)
    const patch = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 18, 14),
      mats.pandaBlack
    );
    patch.scale.set(0.95, 1.25, 0.42);
    patch.position.set(side * 0.115, 0.035, -0.245);
    patch.rotation.z = side * -0.32;
    patch.rotation.y = side * -0.26;
    head.add(patch);

    // Glossy eyeball + highlight
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 14, 12),
      mats.pandaNose
    );
    eye.position.set(side * 0.11, 0.04, -0.265);
    head.add(eye);

    const catchlight = new THREE.Mesh(
      new THREE.SphereGeometry(0.011, 8, 8),
      eyeShineMat
    );
    catchlight.position.set(side * 0.102, 0.052, -0.292);
    head.add(catchlight);

    // Soft rosy cheek blush
    const cheek = new THREE.Mesh(
      new THREE.SphereGeometry(0.038, 12, 10),
      cheekMat
    );
    cheek.scale.set(1.2, 0.75, 0.4);
    cheek.position.set(side * 0.17, -0.055, -0.22);
    cheek.rotation.y = side * -0.45;
    head.add(cheek);
  });

  // Department-specific wearable accessories
  const accentMat = new THREE.MeshStandardMaterial({
    color: opts.accentColor ?? 0x38bdf8,
    roughness: 0.3,
    metalness: 0.45,
    emissive: opts.accentColor ?? 0x38bdf8,
    emissiveIntensity: 0.25,
  });

  if (opts.accessory === 'headset') {
    // Support headset with boom microphone
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.285, 0.022, 10, 28, Math.PI * 1.05),
      mats.darkMetal
    );
    band.rotation.z = -Math.PI * 0.025;
    band.position.set(0, 0.04, 0.02);
    head.add(band);

    [-1, 1].forEach((side) => {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.068, 0.045, 16),
        mats.plasticDark
      );
      cup.rotation.z = Math.PI / 2;
      cup.position.set(side * 0.295, 0.01, 0.01);
      head.add(cup);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.055, 0.01, 8, 16),
        accentMat
      );
      ring.rotation.y = Math.PI / 2;
      ring.position.set(side * 0.318, 0.01, 0.01);
      head.add(ring);
    });

    // Boom mic curve
    const micCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.29, -0.01, -0.02),
      new THREE.Vector3(-0.26, -0.06, -0.18),
      new THREE.Vector3(-0.1, -0.07, -0.29),
    ]);
    const micArm = new THREE.Mesh(
      new THREE.TubeGeometry(micCurve, 12, 0.01, 8, false),
      mats.darkMetal
    );
    head.add(micArm);

    const micFoam = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 10, 10),
      mats.plasticDark
    );
    micFoam.position.set(-0.09, -0.07, -0.3);
    head.add(micFoam);
  } else if (opts.accessory === 'headphones') {
    // Chunky studio headphones
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.3, 0.032, 12, 28, Math.PI * 1.08),
      mats.plasticDark
    );
    band.rotation.z = -Math.PI * 0.04;
    band.position.set(0, 0.05, 0.02);
    head.add(band);

    [-1, 1].forEach((side) => {
      const earCup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.088, 0.088, 0.065, 18),
        mats.plasticDark
      );
      earCup.rotation.z = Math.PI / 2;
      earCup.position.set(side * 0.305, 0.01, 0.01);
      head.add(earCup);

      const accentDisk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.058, 0.058, 0.07, 16),
        accentMat
      );
      accentDisk.rotation.z = Math.PI / 2;
      accentDisk.position.set(side * 0.31, 0.01, 0.01);
      head.add(accentDisk);
    });
  } else if (opts.accessory === 'glasses') {
    // Stylish round designer glasses
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x3b2f2f,
      roughness: 0.25,
      metalness: 0.55,
    });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0.05,
    });

    [-1, 1].forEach((side) => {
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.065, 0.009, 10, 24),
        frameMat
      );
      rim.position.set(side * 0.11, 0.04, -0.295);
      rim.rotation.y = side * -0.18;
      head.add(rim);

      const lens = new THREE.Mesh(
        new THREE.CircleGeometry(0.06, 20),
        lensMat
      );
      lens.position.set(side * 0.11, 0.04, -0.296);
      lens.rotation.y = Math.PI + side * -0.18;
      head.add(lens);

      const temple = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, 0.012, 0.24),
        frameMat
      );
      temple.position.set(side * 0.19, 0.045, -0.18);
      temple.rotation.y = side * 0.32;
      head.add(temple);
    });

    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.01, 0.012),
      frameMat
    );
    bridge.position.set(0, 0.045, -0.302);
    head.add(bridge);
  } else if (opts.accessory === 'visor') {
    // Network Engineer subtle cyan tech earpiece + smart HUD monocle lens
    const earpiece = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.09, 0.07),
      mats.darkMetal
    );
    earpiece.position.set(0.285, 0.03, -0.02);
    head.add(earpiece);

    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.022, 0.05),
      accentMat
    );
    ledStrip.position.set(0.29, 0.045, -0.02);
    head.add(ledStrip);

    const visorArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.015, 0.25),
      mats.darkMetal
    );
    visorArm.position.set(0.25, 0.04, -0.14);
    visorArm.rotation.y = 0.38;
    head.add(visorArm);

    const glassEye = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.065, 0.012),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.48,
        roughness: 0.1,
      })
    );
    glassEye.position.set(0.125, 0.045, -0.295);
    glassEye.rotation.y = -0.16;
    head.add(glassEye);
  }

  return {
    group,
    head,
    torso,
    leftArm,
    rightArm,
    baseHeadRotY,
    baseHeadRotX,
  };
}
