import * as THREE from 'three';
import { SharedMaterials } from '../materials';

function makeScreenMaterial(tex: THREE.Texture, emissiveTint = 0xffffff, intensity = 0.55) {
  return new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: emissiveTint,
    emissiveIntensity: intensity,
    roughness: 0.24,
    metalness: 0.05,
  });
}

/**
 * Nostalgic cream-beige CRT monitor + horizontal desktop chassis (matching reference image).
 * Bottom-center pivot at y = 0. Faces +Z (screen on +Z).
 */
export function createRetroCRT(
  mats: SharedMaterials,
  screenTex: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();

  // Horizontal retro desktop PC chassis at bottom
  const desktopBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.64, 0.14, 0.44),
    mats.plasticCream
  );
  desktopBox.position.y = 0.07;
  desktopBox.castShadow = true;
  desktopBox.receiveShadow = true;
  group.add(desktopBox);

  // Floppy drive slot + buttons
  const driveSlot = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.022, 0.02),
    mats.darkMetal
  );
  driveSlot.position.set(0.14, 0.08, 0.22);
  group.add(driveSlot);

  const powerBtn = new THREE.Mesh(
    new THREE.BoxGeometry(0.038, 0.026, 0.02),
    mats.chairOrange
  );
  powerBtn.position.set(-0.22, 0.06, 0.22);
  group.add(powerBtn);

  // Swivel pedestal
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.15, 0.06, 16),
    mats.plasticCream
  );
  neck.position.y = 0.17;
  group.add(neck);

  // CRT main housing (rounded boxy look)
  const crtBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.44, 0.36),
    mats.plasticCream
  );
  crtBody.position.set(0, 0.41, 0.01);
  crtBody.castShadow = true;
  crtBody.receiveShadow = true;
  group.add(crtBody);

  // Rear CRT tapered bulge
  const crtRear = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.3, 0.16),
    mats.plasticCream
  );
  crtRear.position.set(0, 0.4, -0.22);
  crtRear.castShadow = true;
  group.add(crtRear);

  // Dark bezel frame + glowing phosphor screen
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.34, 0.03),
    mats.plasticDark
  );
  bezel.position.set(0, 0.42, 0.185);
  group.add(bezel);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.41, 0.29),
    makeScreenMaterial(screenTex, 0xd1fae5, 0.72)
  );
  screen.position.set(0, 0.42, 0.203);
  group.add(screen);

  // Cute retro stickers on side of CRT (homage to reference image!)
  const sticker1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.01, 0.075, 0.075),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 })
  );
  sticker1.position.set(0.282, 0.34, 0.06);
  sticker1.rotation.x = 0.2;
  group.add(sticker1);

  const sticker2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.01, 0.06, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
  );
  sticker2.position.set(0.282, 0.42, 0.09);
  sticker2.rotation.x = -0.15;
  group.add(sticker2);

  return group;
}

/**
 * Modern thin-bezel flat monitor on articulated stand. Screen faces +Z.
 */
export function createFlatMonitor(
  mats: SharedMaterials,
  width: number,
  height: number,
  screenTex: THREE.Texture,
  accentTrim?: number
): THREE.Group {
  const group = new THREE.Group();

  // Weighted base
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.42, 0.018, 0.18),
    mats.darkMetal
  );
  base.position.y = 0.009;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Vertical stand pillar
  const standH = height * 0.55 + 0.14;
  const pillar = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, standH, 0.036),
    mats.darkMetal
  );
  pillar.position.set(0, standH / 2 + 0.01, -0.05);
  pillar.castShadow = true;
  group.add(pillar);

  // Display panel chassis
  const panelY = height / 2 + 0.15;
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.036, height + 0.036, 0.028),
    mats.plasticDark
  );
  chassis.position.set(0, panelY, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  // Screen surface
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    makeScreenMaterial(screenTex, 0xffffff, 0.65)
  );
  screen.position.set(0, panelY, 0.016);
  group.add(screen);

  // Optional subtle accent LED bar at bottom bezel
  if (accentTrim !== undefined) {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.3, 0.008, 0.01),
      new THREE.MeshBasicMaterial({ color: accentTrim })
    );
    led.position.set(0, panelY - height / 2 - 0.008, 0.016);
    group.add(led);
  }

  return group;
}

/**
 * Hinged silver laptop. Screen faces +Z.
 */
export function createLaptop(
  mats: SharedMaterials,
  screenTex: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();

  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.016, 0.24),
    mats.chrome
  );
  deck.position.y = 0.008;
  deck.castShadow = true;
  group.add(deck);

  const kbPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.004, 0.11),
    mats.plasticDark
  );
  kbPad.position.set(0, 0.017, -0.03);
  group.add(kbPad);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.016, -0.115);
  lidPivot.rotation.x = -0.26;
  group.add(lidPivot);

  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.23, 0.012),
    mats.chrome
  );
  lid.position.set(0, 0.115, 0);
  lid.castShadow = true;
  lidPivot.add(lid);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.33, 0.2),
    makeScreenMaterial(screenTex, 0xffffff, 0.6)
  );
  screen.position.set(0, 0.115, 0.008);
  lidPivot.add(screen);

  return group;
}

/**
 * Mechanical keyboard with sculpted keycap clusters & optional desk mat.
 */
export function createKeyboard(
  mats: SharedMaterials,
  accentColor = 0xd9531e,
  withMat = true
): THREE.Group {
  const group = new THREE.Group();

  if (withMat) {
    const deskMat = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.004, 0.3),
      mats.wallTrim
    );
    deskMat.position.set(0.06, 0.002, 0.01);
    deskMat.receiveShadow = true;
    group.add(deskMat);
  }

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.022, 0.14),
    mats.plasticDark
  );
  body.position.y = 0.014;
  body.rotation.x = 0.06;
  body.castShadow = true;
  group.add(body);

  // Keycap rows
  const keyMat = mats.plasticWhite;
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.4,
  });

  const rows = 4;
  const cols = 12;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isAccent = (r === 0 && c === 0) || (r === 3 && c === 5);
      const kw = r === 3 && c === 5 ? 0.09 : 0.022;
      const key = new THREE.Mesh(
        new THREE.BoxGeometry(kw, 0.01, 0.022),
        isAccent ? accentMat : keyMat
      );
      key.position.set(
        -0.155 + c * 0.028,
        0.028 - r * 0.001,
        -0.042 + r * 0.028
      );
      group.add(key);
    }
  }

  return group;
}

/**
 * Sculpted wireless mouse.
 */
export function createMouse(
  mats: SharedMaterials,
  color?: number
): THREE.Group {
  const group = new THREE.Group();
  const mat = color
    ? new THREE.MeshStandardMaterial({ color, roughness: 0.35 })
    : mats.plasticWhite;

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 16, 12),
    mat
  );
  body.scale.set(0.82, 0.55, 1.35);
  body.position.y = 0.018;
  body.castShadow = true;
  group.add(body);

  const wheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.012, 10),
    mats.darkMetal
  );
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(0, 0.036, -0.022);
  group.add(wheel);

  return group;
}

/**
 * Articulated architect desk lamp (just like the reference image!).
 */
export function createDeskLamp(
  mats: SharedMaterials,
  shadeMat?: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  const sm = shadeMat ?? mats.plasticWhite;

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.095, 0.024, 20),
    sm
  );
  base.position.y = 0.012;
  base.castShadow = true;
  group.add(base);

  const lowerArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.32, 10),
    mats.chrome
  );
  lowerArm.position.set(0, 0.16, -0.05);
  lowerArm.rotation.x = -0.35;
  lowerArm.castShadow = true;
  group.add(lowerArm);

  const upperArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 0.3, 10),
    mats.chrome
  );
  upperArm.position.set(0, 0.38, 0.02);
  upperArm.rotation.x = 0.65;
  upperArm.castShadow = true;
  group.add(upperArm);

  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.14, 20, 1, false),
    sm
  );
  shade.position.set(0, 0.44, 0.14);
  shade.rotation.x = 0.72;
  shade.castShadow = true;
  group.add(shade);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.03, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
  );
  bulb.position.set(0, 0.41, 0.16);
  group.add(bulb);

  return group;
}

/**
 * Stylized potted plant: 'cactus', 'succulent', 'ficus', or 'bamboo'.
 */
export function createPlant(
  mats: SharedMaterials,
  kind: 'cactus' | 'succulent' | 'ficus' | 'bamboo'
): THREE.Group {
  const group = new THREE.Group();

  const potMat =
    kind === 'cactus' || kind === 'ficus' ? mats.potTerracotta : mats.potCeramic;
  const potH = kind === 'ficus' || kind === 'bamboo' ? 0.16 : 0.12;
  const potR = kind === 'bamboo' ? 0.125 : kind === 'ficus' ? 0.11 : 0.095;

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(potR, potR * 0.72, potH, 18),
    potMat
  );
  pot.position.y = potH / 2;
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(potR * 0.9, potR * 0.9, 0.02, 16),
    mats.woodWarm
  );
  soil.position.y = potH - 0.008;
  group.add(soil);

  if (kind === 'cactus') {
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.048, 0.12, 8, 14),
      mats.cactusGreen
    );
    body.position.y = potH + 0.08;
    body.castShadow = true;
    group.add(body);

    const arm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.024, 0.055, 6, 10),
      mats.cactusGreen
    );
    arm.position.set(0.052, potH + 0.1, 0);
    arm.rotation.z = -0.55;
    arm.castShadow = true;
    group.add(arm);
  } else if (kind === 'succulent') {
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const leaf = new THREE.Mesh(
        new THREE.ConeGeometry(0.028, 0.075, 8),
        i % 2 === 0 ? mats.leafLight : mats.leafGreen
      );
      leaf.position.set(Math.cos(ang) * 0.036, potH + 0.03, Math.sin(ang) * 0.036);
      leaf.rotation.z = -Math.cos(ang) * 0.72;
      leaf.rotation.x = Math.sin(ang) * 0.72;
      leaf.castShadow = true;
      group.add(leaf);
    }
    const centerBud = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 10, 8),
      mats.leafLight
    );
    centerBud.position.y = potH + 0.038;
    group.add(centerBud);
  } else if (kind === 'bamboo') {
    const culmMat = new THREE.MeshStandardMaterial({
      color: 0x52b755,
      roughness: 0.46,
      metalness: 0.04,
    });
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xa7df88,
      roughness: 0.55,
      metalness: 0.02,
    });

    const stalks: Array<{
      x: number;
      z: number;
      height: number;
      radius: number;
      segments: number;
      tiltX: number;
      tiltZ: number;
    }> = [
      { x: 0, z: 0, height: 0.52, radius: 0.022, segments: 4, tiltX: 0.02, tiltZ: -0.02 },
      { x: -0.046, z: 0.028, height: 0.43, radius: 0.019, segments: 4, tiltX: 0.06, tiltZ: 0.07 },
      { x: 0.048, z: 0.022, height: 0.46, radius: 0.019, segments: 4, tiltX: 0.04, tiltZ: -0.07 },
      { x: -0.024, z: -0.046, height: 0.36, radius: 0.017, segments: 3, tiltX: -0.06, tiltZ: 0.05 },
      { x: 0.035, z: -0.04, height: 0.32, radius: 0.016, segments: 3, tiltX: -0.05, tiltZ: -0.06 },
    ];

    stalks.forEach((st, sIdx) => {
      const stalkGroup = new THREE.Group();
      stalkGroup.position.set(st.x, potH - 0.01, st.z);
      stalkGroup.rotation.set(st.tiltX, 0, st.tiltZ);
      group.add(stalkGroup);

      const segH = st.height / st.segments;
      for (let i = 0; i < st.segments; i++) {
        const seg = new THREE.Mesh(
          new THREE.CylinderGeometry(st.radius * 0.94, st.radius, segH - 0.008, 12),
          culmMat
        );
        seg.position.y = i * segH + segH / 2;
        seg.castShadow = true;
        stalkGroup.add(seg);

        // Distinct bamboo node ridge
        const ring = new THREE.Mesh(
          new THREE.CylinderGeometry(st.radius * 1.16, st.radius * 1.16, 0.012, 12),
          nodeMat
        );
        ring.position.y = (i + 1) * segH;
        stalkGroup.add(ring);

        // Sprout graceful bamboo leaf blades from upper nodes
        if (i >= st.segments - 2) {
          const leafCount = i === st.segments - 1 ? 3 : 2;
          for (let l = 0; l < leafCount; l++) {
            const yaw = (l / leafCount) * Math.PI * 2 + sIdx * 1.1 + i * 0.7;
            const leafPivot = new THREE.Group();
            leafPivot.position.y = (i + 1) * segH - 0.005;
            leafPivot.rotation.y = yaw;
            stalkGroup.add(leafPivot);

            const blade = new THREE.Mesh(
              new THREE.SphereGeometry(0.048, 10, 8),
              (l + i) % 2 === 0 ? mats.leafGreen : mats.leafLight
            );
            blade.scale.set(0.26, 0.09, 1.35);
            blade.position.set(0, 0.018, 0.068);
            blade.rotation.x = -0.38;
            blade.castShadow = true;
            leafPivot.add(blade);
          }
        }
      }
    });
  } else {
    // Mini ficus / bonsai tree
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.026, 0.18, 10),
      mats.woodWarm
    );
    trunk.position.y = potH + 0.08;
    trunk.rotation.z = 0.08;
    trunk.castShadow = true;
    group.add(trunk);

    const puffs: Array<[number, number, number, number]> = [
      [0, potH + 0.22, 0, 0.1],
      [-0.07, potH + 0.18, 0.04, 0.072],
      [0.075, potH + 0.19, -0.03, 0.076],
      [0.02, potH + 0.26, 0.05, 0.068],
    ];
    puffs.forEach(([px, py, pz, r], idx) => {
      const crown = new THREE.Mesh(
        new THREE.DodecahedronGeometry(r, 1),
        idx % 2 === 0 ? mats.leafGreen : mats.leafLight
      );
      crown.position.set(px, py, pz);
      crown.castShadow = true;
      group.add(crown);
    });
  }

  return group;
}

/**
 * Coffee mug with handle & dark espresso fill.
 */
export function createCoffeeMug(
  mats: SharedMaterials,
  color = 0x65a30d
): THREE.Group {
  const group = new THREE.Group();
  const mugMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.28,
    metalness: 0.04,
  });

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.044, 0.105, 18),
    mugMat
  );
  body.position.y = 0.0525;
  body.castShadow = true;
  group.add(body);

  const coffee = new THREE.Mesh(
    new THREE.CircleGeometry(0.042, 16),
    mats.woodWarm
  );
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.102;
  group.add(coffee);

  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.028, 0.008, 8, 16, Math.PI),
    mugMat
  );
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.046, 0.054, 0);
  group.add(handle);

  return group;
}

/**
 * Mini IT Support red toolbox + screwdrivers.
 */
export function createToolbox(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.38,
    metalness: 0.25,
  });

  const box = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.16), redMat);
  box.position.y = 0.07;
  box.castShadow = true;
  group.add(box);

  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.03, 0.17), redMat);
  lid.position.y = 0.145;
  lid.castShadow = true;
  group.add(lid);

  const latch = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.035, 0.015),
    mats.chrome
  );
  latch.position.set(0, 0.125, 0.085);
  group.add(latch);

  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.045, 0.009, 8, 14, Math.PI),
    mats.darkMetal
  );
  handle.position.y = 0.16;
  group.add(handle);

  return group;
}

/**
 * Rack-mounted networking/server cabinet with glowing status LEDs.
 */
export function createServerRack(
  mats: SharedMaterials,
  ledColor = 0x38bdf8,
  height = 0.92
): THREE.Group {
  const group = new THREE.Group();

  const cabinet = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, height, 0.42),
    mats.darkMetal
  );
  cabinet.position.y = height / 2;
  cabinet.castShadow = true;
  cabinet.receiveShadow = true;
  group.add(cabinet);

  const ledMat = new THREE.MeshBasicMaterial({ color: ledColor });
  const greenLedMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });

  const units = Math.floor((height - 0.12) / 0.14);
  for (let i = 0; i < units; i++) {
    const uy = 0.12 + i * 0.14;
    const face = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.1, 0.02),
      mats.plasticDark
    );
    face.position.set(0, uy, 0.21);
    group.add(face);

    for (let j = 0; j < 4; j++) {
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.016, 0.016, 0.01),
        (i + j) % 2 === 0 ? ledMat : greenLedMat
      );
      led.position.set(-0.14 + j * 0.032, uy, 0.222);
      group.add(led);
    }
  }

  return group;
}

/**
 * Managed network switch + patch panel module.
 */
export function createNetworkSwitch(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.055, 0.22),
    mats.darkMetal
  );
  body.position.y = 0.0275;
  body.castShadow = true;
  group.add(body);

  const cyanLed = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const greenLed = new THREE.MeshBasicMaterial({ color: 0x4ade80 });

  for (let i = 0; i < 8; i++) {
    const port = new THREE.Mesh(
      new THREE.BoxGeometry(0.024, 0.018, 0.012),
      i % 3 === 0 ? cyanLed : greenLed
    );
    port.position.set(-0.14 + i * 0.04, 0.03, 0.112);
    group.add(port);
  }
  return group;
}

/**
 * Wi-Fi router with dual antennas and glowing indicators.
 */
export function createWifiRouter(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.04, 0.15),
    mats.plasticDark
  );
  base.position.y = 0.02;
  base.castShadow = true;
  group.add(base);

  [-0.08, 0.08].forEach((ax) => {
    const ant = new THREE.Mesh(
      new THREE.CylinderGeometry(0.007, 0.01, 0.18, 8),
      mats.plasticDark
    );
    ant.position.set(ax, 0.11, -0.05);
    ant.rotation.x = -0.18;
    ant.castShadow = true;
    group.add(ant);
  });

  const glow = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.01, 0.01),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  glow.position.set(0, 0.024, 0.076);
  group.add(glow);

  return group;
}

/**
 * Desktop tower PC (for Backend Developer).
 */
export function createDesktopTower(
  mats: SharedMaterials,
  glowColor = 0x8b5cf6
): THREE.Group {
  const group = new THREE.Group();
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.44, 0.42),
    mats.darkMetal
  );
  chassis.position.y = 0.22;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(0.016, 0.34, 0.015),
    new THREE.MeshBasicMaterial({ color: glowColor })
  );
  strip.position.set(0.08, 0.22, 0.212);
  group.add(strip);

  const glassSide = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.34, 0.32),
    new THREE.MeshStandardMaterial({
      color: 0x1e1b2e,
      emissive: glowColor,
      emissiveIntensity: 0.22,
      roughness: 0.15,
      metalness: 0.3,
    })
  );
  glassSide.position.set(-0.112, 0.22, 0);
  group.add(glassSide);

  return group;
}

/**
 * Office VoIP desk phone.
 */
export function createDeskPhone(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.045, 0.18),
    mats.plasticDark
  );
  base.position.y = 0.0225;
  base.rotation.x = 0.15;
  base.castShadow = true;
  group.add(base);

  const handset = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.022, 0.14, 6, 10),
    mats.plasticDark
  );
  handset.position.set(-0.055, 0.06, 0);
  handset.rotation.x = Math.PI / 2 + 0.15;
  group.add(handset);

  const lcd = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.008, 0.05),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  lcd.position.set(0.03, 0.052, -0.03);
  lcd.rotation.x = 0.15;
  group.add(lcd);

  return group;
}

/**
 * Stack of colorful technical or design books.
 */
export function createBookStack(colors: number[]): THREE.Group {
  const group = new THREE.Group();
  let y = 0;
  colors.forEach((col, i) => {
    const h = 0.036;
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.24 - i * 0.015, h, 0.18 - i * 0.01),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 })
    );
    book.position.y = y + h / 2;
    book.rotation.y = (i - 1) * 0.09;
    book.castShadow = true;
    group.add(book);
    y += h;
  });
  return group;
}

/**
 * Retro yellow digital flip clock (from reference image!).
 */
export function createFlipClock(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();
  const yellowMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.35,
  });
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.085, 0.06),
    yellowMat
  );
  body.position.y = 0.055;
  body.castShadow = true;
  group.add(body);

  const face = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.052, 0.01),
    mats.plasticDark
  );
  face.position.set(0, 0.055, 0.03);
  group.add(face);

  [-0.065, 0.065].forEach((lx) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.025, 8),
      yellowMat
    );
    leg.position.set(lx, 0.012, 0);
    group.add(leg);
  });

  return group;
}

/**
 * Colorful Rubik's cube (from reference image!).
 */
export function createRubiksCube(): THREE.Group {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.085, 0.085),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 })
  );
  base.position.y = 0.0425;
  base.castShadow = true;
  group.add(base);

  const colors = [0xef4444, 0x3b82f6, 0xfacc15, 0x22c55e, 0xf97316, 0xffffff];
  for (let r = -1; r <= 1; r++) {
    for (let c = -1; c <= 1; c++) {
      const tileTop = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, 0.005, 0.022),
        new THREE.MeshStandardMaterial({
          color: colors[(r + c + 6) % colors.length],
          roughness: 0.3,
        })
      );
      tileTop.position.set(r * 0.026, 0.086, c * 0.026);
      group.add(tileTop);

      const tileFront = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, 0.022, 0.005),
        new THREE.MeshStandardMaterial({
          color: colors[(r * 2 + c + 8) % colors.length],
          roughness: 0.3,
        })
      );
      tileFront.position.set(r * 0.026, 0.0425 + c * 0.026, 0.043);
      group.add(tileFront);
    }
  }
  return group;
}

/**
 * Blue triangular desk calendar (from reference image!).
 */
export function createDeskCalendar(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();
  const standMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.45,
  });

  const front = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.16, 0.01),
    mats.plasticWhite
  );
  front.position.set(0, 0.075, 0.032);
  front.rotation.x = -0.35;
  front.castShadow = true;
  group.add(front);

  const back = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.16, 0.01),
    standMat
  );
  back.position.set(0, 0.075, -0.032);
  back.rotation.x = 0.35;
  back.castShadow = true;
  group.add(back);

  return group;
}

/**
 * Blue magazine/file holder with paper folders (from reference image!).
 */
export function createMagazineHolder(
  mats: SharedMaterials,
  color = 0x5c8ab8
): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.48 });

  const holder = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.24), mat);
  holder.position.y = 0.14;
  holder.castShadow = true;
  group.add(holder);

  const papers = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.31, 0.21),
    mats.plasticWhite
  );
  papers.position.y = 0.165;
  group.add(papers);

  return group;
}

/**
 * Drawing tablet + stylus for Frontend UI Designer.
 */
export function createDrawingTablet(
  mats: SharedMaterials,
  screenTex: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.018, 0.22),
    mats.plasticDark
  );
  pad.position.y = 0.018;
  pad.rotation.x = 0.12;
  pad.castShadow = true;
  group.add(pad);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.3, 0.18),
    makeScreenMaterial(screenTex, 0xffffff, 0.55)
  );
  screen.position.set(0, 0.028, 0);
  screen.rotation.x = -Math.PI / 2 + 0.12;
  group.add(screen);

  const stylus = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.004, 0.16, 8),
    mats.chrome
  );
  stylus.rotation.z = Math.PI / 2;
  stylus.rotation.y = 0.35;
  stylus.position.set(0.22, 0.008, 0.04);
  group.add(stylus);

  return group;
}

/**
 * Fanned color palette swatches on desk for Frontend Developer.
 */
export function createColorSwatches(): THREE.Group {
  const group = new THREE.Group();
  const swatches = [0xf43f5e, 0xf97316, 0xfacc15, 0x38bdf8, 0xa855f7];
  swatches.forEach((col, i) => {
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.006, 0.12),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
    );
    card.position.set(0, 0.004 + i * 0.004, 0);
    card.rotation.y = -0.35 + i * 0.18;
    group.add(card);
  });
  return group;
}

/**
 * Curved Ethernet / power cable using TubeGeometry.
 */
export function createCableTube(
  points: THREE.Vector3[],
  color: number,
  radius = 0.012
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 24, radius, 8, false);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.45,
    metalness: 0.08,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}
