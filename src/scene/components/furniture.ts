import * as THREE from 'three';
import { SharedMaterials } from '../materials';

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

/**
 * Rounded gray felt cubicle partition wall matching the reference image aesthetic.
 * Pivot is bottom-center (y = 0).
 */
export function createPartitionWall(
  mats: SharedMaterials,
  width: number,
  height: number,
  thickness = 0.15
): THREE.Group {
  const group = new THREE.Group();

  const shape = createRoundedRectShape(width, height, 0.08);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness - 0.04,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  geo.center();

  const panel = new THREE.Mesh(geo, mats.feltWall);
  panel.position.y = height / 2 + 0.03;
  panel.castShadow = true;
  panel.receiveShadow = true;
  group.add(panel);

  // Subtle dark trim plinth along bottom
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.06, 0.05, thickness + 0.01),
    mats.wallTrim
  );
  plinth.position.y = 0.025;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  return group;
}

/**
 * Rounded L-shaped workstation desk with 3-drawer pedestal cabinet & rolling side drawer unit.
 * Desk top sits at y = 0.74. Local origin is near the L-corner inner footprint.
 */
export function createLDesk(
  mats: SharedMaterials,
  options: {
    mainWidth?: number;
    returnDepth?: number;
    wingWidth?: number;
    mirrorX?: boolean;
  } = {}
): THREE.Group {
  const group = new THREE.Group();
  const mainW = options.mainWidth ?? 3.1;
  const mainD = 0.92;
  const wingW = options.wingWidth ?? 0.88;
  const wingD = options.returnDepth ?? 2.35;
  const mirror = options.mirrorX ? -1 : 1;

  // Build smooth rounded L-shape tabletop in 2D then extrude vertically
  const r = 0.12;
  const x0 = -mainW / 2;
  const x1 = mainW / 2;
  const zBack = -mainD / 2;
  const zFront = mainD / 2;
  const zWingEnd = zBack + wingD;

  const s = new THREE.Shape();
  if (!options.mirrorX) {
    // Wing on left (-X)
    const xWingInner = x0 + wingW;
    s.moveTo(x0 + r, zBack);
    s.lineTo(x1 - r, zBack);
    s.quadraticCurveTo(x1, zBack, x1, zBack + r);
    s.lineTo(x1, zFront - r);
    s.quadraticCurveTo(x1, zFront, x1 - r, zFront);
    s.lineTo(xWingInner + r, zFront);
    s.quadraticCurveTo(xWingInner, zFront, xWingInner, zFront + r);
    s.lineTo(xWingInner, zWingEnd - r);
    s.quadraticCurveTo(xWingInner, zWingEnd, xWingInner - r, zWingEnd);
    s.lineTo(x0 + r, zWingEnd);
    s.quadraticCurveTo(x0, zWingEnd, x0, zWingEnd - r);
    s.lineTo(x0, zBack + r);
    s.quadraticCurveTo(x0, zBack, x0 + r, zBack);
  } else {
    // Wing on right (+X)
    const xWingInner = x1 - wingW;
    s.moveTo(x0 + r, zBack);
    s.lineTo(x1 - r, zBack);
    s.quadraticCurveTo(x1, zBack, x1, zBack + r);
    s.lineTo(x1, zWingEnd - r);
    s.quadraticCurveTo(x1, zWingEnd, x1 - r, zWingEnd);
    s.lineTo(xWingInner + r, zWingEnd);
    s.quadraticCurveTo(xWingInner, zWingEnd, xWingInner, zWingEnd - r);
    s.lineTo(xWingInner, zFront + r);
    s.quadraticCurveTo(xWingInner, zFront, xWingInner - r, zFront);
    s.lineTo(x0 + r, zFront);
    s.quadraticCurveTo(x0, zFront, x0, zFront - r);
    s.lineTo(x0, zBack + r);
    s.quadraticCurveTo(x0, zBack, x0 + r, zBack);
  }

  const topGeo = new THREE.ExtrudeGeometry(s, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 3,
  });
  topGeo.rotateX(Math.PI / 2);

  const tabletop = new THREE.Mesh(topGeo, mats.deskTop);
  tabletop.position.y = 0.74;
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  group.add(tabletop);

  // Main 3-drawer cabinet pedestal under non-wing end (like reference image right side!)
  const cabW = 0.74;
  const cabH = 0.68;
  const cabD = 0.82;
  const cabX = mirror * (mainW / 2 - cabW / 2 - 0.14);

  const cab = new THREE.Group();
  cab.position.set(cabX, 0, 0.01);
  group.add(cab);

  const cabBox = new THREE.Mesh(
    new THREE.BoxGeometry(cabW, cabH, cabD),
    mats.cabinetBody
  );
  cabBox.position.y = cabH / 2 + 0.02;
  cabBox.castShadow = true;
  cabBox.receiveShadow = true;
  cab.add(cabBox);

  // 3 Drawer fronts + metallic handles
  const drawerHeights = [0.16, 0.16, 0.25];
  const drawerYs = [0.56, 0.37, 0.15];
  drawerHeights.forEach((dh, i) => {
    const face = new THREE.Mesh(
      new THREE.BoxGeometry(cabW - 0.05, dh, 0.03),
      mats.cabinetDrawer
    );
    face.position.set(0, drawerYs[i], cabD / 2 + 0.012);
    face.castShadow = true;
    cab.add(face);

    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.022, 0.028),
      mats.chrome
    );
    handle.position.set(0, drawerYs[i] + 0.01, cabD / 2 + 0.032);
    cab.add(handle);
  });

  // Compact secondary drawer chest under the return wing (like reference image left side!)
  const smallCab = new THREE.Group();
  const smallX = -mirror * (mainW / 2 - wingW / 2);
  smallCab.position.set(smallX, 0, zWingEnd - 0.36);
  group.add(smallCab);

  const smallBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.5, 0.56),
    mats.cabinetBody
  );
  smallBody.position.y = 0.26;
  smallBody.castShadow = true;
  smallBody.receiveShadow = true;
  smallCab.add(smallBody);

  [0.1, 0.22, 0.34, 0.44].forEach((dy) => {
    const df = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.085, 0.026),
      mats.cabinetDrawer
    );
    df.position.set(0, dy, 0.285);
    smallCab.add(df);

    const h = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.016, 0.022),
      mats.chrome
    );
    h.position.set(0, dy, 0.302);
    smallCab.add(h);
  });

  // Sleek steel support legs at outer wing corner & back
  const legGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.69, 12);
  const legPositions: Array<[number, number]> = [
    [-mirror * (mainW / 2 - 0.1), zBack + 0.1],
    [-mirror * (mainW / 2 - wingW + 0.1), zWingEnd - 0.12],
    [mirror * (mainW / 2 - 0.1), zBack + 0.1],
  ];
  legPositions.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, mats.chrome);
    leg.position.set(lx, 0.345, lz);
    leg.castShadow = true;
    group.add(leg);
  });

  return group;
}

/**
 * Ribbed leather ergonomic office chair with 5-star chrome base & casters.
 * Faces -Z in local coordinates.
 */
export function createErgonomicChair(
  mats: SharedMaterials,
  seatMaterial: THREE.Material
): THREE.Group {
  const group = new THREE.Group();

  // 5-star chrome base + dual casters
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.055, 0.06, 16),
    mats.chrome
  );
  hub.position.y = 0.11;
  group.add(hub);

  const casterMat = mats.plasticDark;
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const arm = new THREE.Group();
    arm.rotation.y = ang;
    group.add(arm);

    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.034, 0.024, 0.28),
      mats.chrome
    );
    leg.position.set(0, 0.09, 0.14);
    leg.rotation.x = 0.14;
    leg.castShadow = true;
    arm.add(leg);

    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.032, 14),
      casterMat
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(0, 0.032, 0.27);
    wheel.castShadow = true;
    arm.add(wheel);
  }

  // Pneumatic stem
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.032, 0.3, 14),
    mats.chrome
  );
  stem.position.y = 0.27;
  stem.castShadow = true;
  group.add(stem);

  // Seat cushion (ribbed style)
  const seatShape = createRoundedRectShape(0.52, 0.48, 0.09);
  const seatGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 3,
  });
  seatGeo.rotateX(Math.PI / 2);
  const seat = new THREE.Mesh(seatGeo, seatMaterial);
  seat.position.set(0, 0.48, 0.02);
  seat.castShadow = true;
  seat.receiveShadow = true;
  group.add(seat);

  // Ribbed backrest (two plush horizontal bolsters)
  const backGroup = new THREE.Group();
  backGroup.position.set(0, 0.5, 0.24);
  backGroup.rotation.x = 0.12;
  group.add(backGroup);

  const lowerBackShape = createRoundedRectShape(0.48, 0.24, 0.07);
  const lowerBackGeo = new THREE.ExtrudeGeometry(lowerBackShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.022,
    bevelSegments: 3,
  });
  lowerBackGeo.center();

  const lowerBack = new THREE.Mesh(lowerBackGeo, seatMaterial);
  lowerBack.position.set(0, 0.19, 0);
  lowerBack.castShadow = true;
  backGroup.add(lowerBack);

  const upperBack = new THREE.Mesh(lowerBackGeo, seatMaterial);
  upperBack.position.set(0, 0.47, 0);
  upperBack.castShadow = true;
  backGroup.add(upperBack);

  // Chrome side frame rails + padded armrests
  [-1, 1].forEach((side) => {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.52, 10),
      mats.chrome
    );
    rail.position.set(side * 0.26, 0.29, 0.02);
    backGroup.add(rail);

    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.26, 0.51, 0.24),
      new THREE.Vector3(side * 0.285, 0.65, 0.19),
      new THREE.Vector3(side * 0.285, 0.65, -0.09),
      new THREE.Vector3(side * 0.26, 0.45, -0.07),
    ]);
    const armTube = new THREE.Mesh(
      new THREE.TubeGeometry(armCurve, 16, 0.014, 8, false),
      mats.chrome
    );
    armTube.castShadow = true;
    group.add(armTube);

    const armPad = new THREE.Mesh(
      new THREE.BoxGeometry(0.056, 0.026, 0.24),
      seatMaterial
    );
    armPad.position.set(side * 0.285, 0.662, 0.04);
    armPad.castShadow = true;
    group.add(armPad);
  });

  return group;
}

/**
 * Framed corkboard with pinned colorful notes & pushpins.
 */
export function createCorkboard(
  mats: SharedMaterials,
  corkTexture: THREE.Texture,
  w = 0.96,
  h = 0.68
): THREE.Group {
  const group = new THREE.Group();

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.036),
    mats.darkMetal
  );
  frame.castShadow = true;
  group.add(frame);

  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({
      map: corkTexture,
      roughness: 0.9,
      metalness: 0.0,
    })
  );
  board.position.z = 0.02;
  group.add(board);

  return group;
}

/**
 * Framed or unframed wall poster.
 */
export function createWallPoster(
  mats: SharedMaterials,
  texture: THREE.Texture,
  w = 0.48,
  h = 0.64,
  framed = true
): THREE.Group {
  const group = new THREE.Group();
  if (framed) {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.045, h + 0.045, 0.026),
      mats.darkMetal
    );
    frame.castShadow = true;
    group.add(frame);
  } else {
    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 0.008),
      mats.plasticWhite
    );
    backing.castShadow = true;
    group.add(backing);
  }

  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.55,
      metalness: 0.02,
    })
  );
  art.position.z = framed ? 0.015 : 0.006;
  group.add(art);

  return group;
}

/**
 * Individual 3D sticky note stuck to a partition wall or monitor bezel.
 */
export function createStickyNote(
  color: number,
  size = 0.13,
  rotZ = 0.08
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(size, size, 0.004),
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.85,
      metalness: 0.0,
    })
  );
  mesh.rotation.z = rotZ;
  return mesh;
}
