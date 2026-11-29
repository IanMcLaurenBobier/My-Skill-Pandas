import * as THREE from 'three';
import { StationId, WORKSTATIONS } from '../data/workstations';
import {
  createCorkboard,
  createErgonomicChair,
  createLDesk,
  createPartitionWall,
  createStickyNote,
  createWallPoster,
} from './components/furniture';
import { createPanda, PandaRig } from './components/panda';
import {
  createBookStack,
  createCableTube,
  createCoffeeMug,
  createColorSwatches,
  createDeskCalendar,
  createDeskLamp,
  createDeskPhone,
  createDesktopTower,
  createDrawingTablet,
  createFlatMonitor,
  createFlipClock,
  createKeyboard,
  createLaptop,
  createMagazineHolder,
  createMouse,
  createNetworkSwitch,
  createPlant,
  createRetroCRT,
  createRubiksCube,
  createServerRack,
  createToolbox,
  createWifiRouter,
} from './components/techProps';
import {
  createSceneTextures,
  createSharedMaterials,
  SceneTextures,
  SharedMaterials,
} from './materials';

export interface StationSceneHandle {
  id: StationId;
  group: THREE.Group;
  hitBox: THREE.Mesh;
  highlightRing: THREE.Mesh;
  highlightMat: THREE.MeshBasicMaterial;
  panda: PandaRig;
  accentLight: THREE.PointLight;
}

export interface WorkspaceSceneBundle {
  root: THREE.Group;
  stations: Record<StationId, StationSceneHandle>;
  hitTargets: THREE.Mesh[];
  hubCoreRing: THREE.Mesh;
  dispose: () => void;
}

function createPlusFloorShape(armHalfW: number, armReach: number): THREE.Shape {
  const s = new THREE.Shape();
  const r = 0.28;
  // Start at top-left of North arm and trace clockwise in 2D (mapped to X, Z)
  s.moveTo(-armHalfW + r, -armReach);
  s.lineTo(armHalfW - r, -armReach);
  s.quadraticCurveTo(armHalfW, -armReach, armHalfW, -armReach + r);

  s.lineTo(armHalfW, -armHalfW);
  s.lineTo(armReach - r, -armHalfW);
  s.quadraticCurveTo(armReach, -armHalfW, armReach, -armHalfW + r);

  s.lineTo(armReach, armHalfW - r);
  s.quadraticCurveTo(armReach, armHalfW, armReach - r, armHalfW);

  s.lineTo(armHalfW, armHalfW);
  s.lineTo(armHalfW, armReach - r);
  s.quadraticCurveTo(armHalfW, armReach, armHalfW - r, armReach);

  s.lineTo(-armHalfW + r, armReach);
  s.quadraticCurveTo(-armHalfW, armReach, -armHalfW, armReach - r);

  s.lineTo(-armHalfW, armHalfW);
  s.lineTo(-armReach + r, armHalfW);
  s.quadraticCurveTo(-armReach, armHalfW, -armReach, armHalfW - r);

  s.lineTo(-armReach, -armHalfW + r);
  s.quadraticCurveTo(-armReach, -armHalfW, -armReach + r, -armHalfW);

  s.lineTo(-armHalfW, -armHalfW);
  s.lineTo(-armHalfW, -armReach + r);
  s.quadraticCurveTo(-armHalfW, -armReach, -armHalfW + r, -armReach);

  return s;
}

function addContactShadow(
  parent: THREE.Object3D,
  tex: THREE.Texture,
  x: number,
  z: number,
  w: number,
  d: number,
  opacity = 0.42
) {
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.008, z);
  parent.add(mesh);
}

export function buildWorkspaceScene(
  renderer: THREE.WebGLRenderer
): WorkspaceSceneBundle {
  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures: SceneTextures = createSceneTextures(maxAnisotropy);
  const mats: SharedMaterials = createSharedMaterials(textures);

  const root = new THREE.Group();

  // ---------------------------------------------------------------------------
  // 1. PLUS-SIGN (+) DIORAMA BASE PLINTH & FLOOR
  // ---------------------------------------------------------------------------
  const plusShape = createPlusFloorShape(2.35, 7.25);
  const plinthGeo = new THREE.ExtrudeGeometry(plusShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  plinthGeo.rotateX(Math.PI / 2);

  const plinth = new THREE.Mesh(plinthGeo, [mats.floorBase, mats.plinthSide]);
  plinth.position.y = 0.0;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  root.add(plinth);

  // Subtle soft diorama drop shadow beneath the entire + slab
  const groundShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(19, 19),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    })
  );
  groundShadow.rotation.x = -Math.PI / 2;
  groundShadow.position.y = -0.29;
  root.add(groundShadow);

  // ---------------------------------------------------------------------------
  // 2. CENTRAL INTERSECTION SHARED TECH HUB (0, 0, 0)
  // ---------------------------------------------------------------------------
  const hubGroup = new THREE.Group();
  root.add(hubGroup);

  const hubDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.42, 1.5, 0.07, 48),
    mats.hubPlatform
  );
  hubDisc.position.y = 0.035;
  hubDisc.receiveShadow = true;
  hubDisc.castShadow = true;
  hubGroup.add(hubDisc);

  const hubRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.44, 0.024, 12, 48),
    mats.chrome
  );
  hubRim.rotation.x = Math.PI / 2;
  hubRim.position.y = 0.068;
  hubGroup.add(hubRim);

  // Central mini shared tech-planter totem
  const totemBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.52, 0.42, 32),
    mats.plasticWhite
  );
  totemBase.position.y = 0.27;
  totemBase.castShadow = true;
  totemBase.receiveShadow = true;
  hubGroup.add(totemBase);

  const hubCoreRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.47, 0.02, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0x8b5cf6 })
  );
  hubCoreRing.rotation.x = Math.PI / 2;
  hubCoreRing.position.y = 0.36;
  hubGroup.add(hubCoreRing);

  const centerBamboo = createPlant(mats, 'bamboo');
  centerBamboo.scale.setScalar(1.35);
  centerBamboo.position.set(0, 0.48, 0);
  hubGroup.add(centerBamboo);

  // Shared coffee pot & mini mug set on central hub rim
  const hubMug1 = createCoffeeMug(mats, 0xf97316);
  hubMug1.scale.setScalar(0.95);
  hubMug1.position.set(0.32, 0.48, 0.16);
  hubGroup.add(hubMug1);

  const hubMug2 = createCoffeeMug(mats, 0x0ea5e9);
  hubMug2.scale.setScalar(0.95);
  hubMug2.position.set(-0.3, 0.48, -0.18);
  hubGroup.add(hubMug2);

  // Radial fiber-optic conduit cables connecting central hub to all 4 arms
  const conduitSpecs: Array<{ pts: THREE.Vector3[]; col: number }> = [
    {
      pts: [
        new THREE.Vector3(0, 0.12, -0.45),
        new THREE.Vector3(0, 0.025, -1.6),
        new THREE.Vector3(0, 0.025, -4.4),
      ],
      col: 0xf97316,
    },
    {
      pts: [
        new THREE.Vector3(0.45, 0.12, 0),
        new THREE.Vector3(1.6, 0.025, 0),
        new THREE.Vector3(4.4, 0.025, 0),
      ],
      col: 0x0ea5e9,
    },
    {
      pts: [
        new THREE.Vector3(0, 0.12, 0.45),
        new THREE.Vector3(0, 0.025, 1.6),
        new THREE.Vector3(0, 0.025, 4.4),
      ],
      col: 0x8b5cf6,
    },
    {
      pts: [
        new THREE.Vector3(-0.45, 0.12, 0),
        new THREE.Vector3(-1.6, 0.025, 0),
        new THREE.Vector3(-4.4, 0.025, 0),
      ],
      col: 0xe11d48,
    },
  ];
  conduitSpecs.forEach(({ pts, col }) => {
    hubGroup.add(createCableTube(pts, col, 0.024));
  });

  // ---------------------------------------------------------------------------
  // Helper to create interactive highlight ring + invisible hit volume per station
  // ---------------------------------------------------------------------------
  const hitTargets: THREE.Mesh[] = [];
  const createStationInteraction = (
    id: StationId,
    cx: number,
    cz: number,
    accentColor: number
  ) => {
    const highlightMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const highlightRing = new THREE.Mesh(
      new THREE.RingGeometry(1.92, 2.08, 48),
      highlightMat
    );
    highlightRing.rotation.x = -Math.PI / 2;
    highlightRing.position.set(cx, 0.015, cz);
    root.add(highlightRing);

    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 2.3, 4.2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.set(cx, 1.15, cz);
    hitBox.layers.set(1);
    hitBox.userData.stationId = id;
    root.add(hitBox);
    hitTargets.push(hitBox);

    return { hitBox, highlightRing, highlightMat };
  };

  // ---------------------------------------------------------------------------
  // 3. STATION 01 — NORTH (IT SUPPORT)
  // ---------------------------------------------------------------------------
  const itGroup = new THREE.Group();
  root.add(itGroup);

  // Walls: North back wall + West side wall + low East wing
  const itBackWall = createPartitionWall(mats, 4.1, 2.05);
  itBackWall.position.set(0, 0, -6.72);
  itGroup.add(itBackWall);

  const itSideWall = createPartitionWall(mats, 2.35, 1.85);
  itSideWall.rotation.y = Math.PI / 2;
  itSideWall.position.set(-2.05, 0, -5.58);
  itGroup.add(itSideWall);

  const itLowWing = createPartitionWall(mats, 1.3, 1.2);
  itLowWing.rotation.y = Math.PI / 2;
  itLowWing.position.set(2.05, 0, -6.1);
  itGroup.add(itLowWing);

  // L-Desk facing +Z (back against z = -6.72)
  const itDesk = createLDesk(mats, { mainWidth: 3.25, returnDepth: 2.25, mirrorX: false });
  itDesk.position.set(0.05, 0, -5.92);
  itGroup.add(itDesk);

  // Desk equipment (y = 0.74 + desk offset)
  const deskY = 0.752;
  const itCRT = createRetroCRT(mats, textures.screens.crtDiagnostics);
  itCRT.position.set(0.28, deskY, -6.08);
  itGroup.add(itCRT);

  const itTicketMon = createFlatMonitor(mats, 0.68, 0.42, textures.screens.itTickets, 0xd9531e);
  itTicketMon.position.set(-0.52, deskY, -6.06);
  itTicketMon.rotation.y = 0.24;
  itGroup.add(itTicketMon);

  const itLogMon = createFlatMonitor(mats, 0.52, 0.34, textures.screens.itLogs);
  itLogMon.position.set(0.95, deskY, -5.98);
  itLogMon.rotation.y = -0.34;
  itGroup.add(itLogMon);

  const itLaptop = createLaptop(mats, textures.screens.itTickets);
  itLaptop.position.set(-1.12, deskY, -4.92);
  itLaptop.rotation.y = 0.75;
  itGroup.add(itLaptop);

  const itKB = createKeyboard(mats, 0xd9531e);
  itKB.position.set(0.05, deskY, -5.62);
  itGroup.add(itKB);

  const itMouse = createMouse(mats);
  itMouse.position.set(0.36, deskY, -5.62);
  itGroup.add(itMouse);

  const itLamp = createDeskLamp(mats, mats.plasticWhite);
  itLamp.position.set(-1.18, deskY, -5.52);
  itLamp.rotation.y = 0.72;
  itGroup.add(itLamp);

  const itToolbox = createToolbox(mats);
  itToolbox.position.set(1.28, deskY, -5.72);
  itToolbox.rotation.y = -0.25;
  itGroup.add(itToolbox);

  const itPhone = createDeskPhone(mats);
  itPhone.position.set(0.75, deskY, -5.62);
  itPhone.rotation.y = -0.35;
  itGroup.add(itPhone);

  const itClock = createFlipClock(mats);
  itClock.position.set(0.72, deskY, -6.18);
  itGroup.add(itClock);

  const itCalendar = createDeskCalendar(mats);
  itCalendar.position.set(1.06, deskY, -6.16);
  itCalendar.rotation.y = -0.3;
  itGroup.add(itCalendar);

  const itMug = createCoffeeMug(mats, 0x84cc16);
  itMug.position.set(0.56, deskY, -5.8);
  itGroup.add(itMug);

  const itMagHolder = createMagazineHolder(mats, 0x5c8ab8);
  itMagHolder.position.set(-1.26, deskY, -5.92);
  itMagHolder.rotation.y = 1.1;
  itGroup.add(itMagHolder);

  const itRubik = createRubiksCube();
  itRubik.position.set(-1.35, deskY, -5.25);
  itRubik.rotation.y = 0.4;
  itGroup.add(itRubik);

  const itCactus = createPlant(mats, 'cactus');
  itCactus.position.set(-1.38, deskY, -4.45);
  itGroup.add(itCactus);

  const itSucculent = createPlant(mats, 'succulent');
  itSucculent.position.set(-1.38, deskY, -4.75);
  itGroup.add(itSucculent);

  const itFicus = createPlant(mats, 'ficus');
  itFicus.position.set(1.45, deskY, -6.08);
  itGroup.add(itFicus);

  // Wall decor on North & West walls
  const itCork = createCorkboard(mats, textures.corkMap, 0.92, 0.64);
  itCork.position.set(0.98, 1.38, -6.62);
  itGroup.add(itCork);

  const itPoster1 = createWallPoster(mats, textures.posters.vitruvian, 0.44, 0.58, false);
  itPoster1.rotation.y = Math.PI / 2;
  itPoster1.position.set(-1.95, 1.36, -6.15);
  itGroup.add(itPoster1);

  const itPoster2 = createWallPoster(mats, textures.posters.bamboo, 0.42, 0.58, true);
  itPoster2.rotation.y = Math.PI / 2;
  itPoster2.position.set(-1.95, 1.36, -5.45);
  itGroup.add(itPoster2);

  // Sticky notes
  [
    [-0.45, 1.56, -6.62, 0xfef08a, 0.08],
    [-0.28, 1.44, -6.62, 0xbae6fd, -0.1],
    [-0.4, 1.32, -6.62, 0xbbf7d0, 0.05],
  ].forEach(([nx, ny, nz, col, rz]) => {
    const note = createStickyNote(col as number, 0.12, rz as number);
    note.position.set(nx as number, ny as number, nz as number);
    itGroup.add(note);
  });

  // Chair + IT Panda (Bella)
  const itChair = createErgonomicChair(mats, mats.chairOrange);
  itChair.position.set(0.05, 0, -4.98);
  itGroup.add(itChair);

  const itPanda = createPanda(mats, {
    hoodieColor: 0x4a2533,
    accessory: 'headset',
    accentColor: 0xf97316,
    headTiltY: 0.1,
  });
  itPanda.group.position.set(0.05, 0, -5.0);
  itGroup.add(itPanda.group);
  addContactShadow(itGroup, textures.contactShadow, 0.05, -4.98, 1.05, 1.05, 0.36);

  const itLight = new THREE.PointLight(0xffedd5, 0.75, 4.5, 2);
  itLight.position.set(0.1, 1.65, -5.5);
  itGroup.add(itLight);

  const itInter = createStationInteraction('it-support', 0, -4.8, 0xd9531e);

  // ---------------------------------------------------------------------------
  // 4. STATION 02 — EAST (NETWORKING)
  // ---------------------------------------------------------------------------
  const netGroup = new THREE.Group();
  root.add(netGroup);

  // North back wall of East arm (fully unobstructed from SE camera!) + stepped East wall
  const netBackWall = createPartitionWall(mats, 4.1, 2.05);
  netBackWall.position.set(4.65, 0, -2.05);
  netGroup.add(netBackWall);

  const netEndWall = createPartitionWall(mats, 2.35, 1.32);
  netEndWall.rotation.y = Math.PI / 2;
  netEndWall.position.set(6.72, 0, -0.92);
  netGroup.add(netEndWall);

  const netDesk = createLDesk(mats, { mainWidth: 3.15, returnDepth: 2.25, mirrorX: true });
  netDesk.position.set(4.65, 0, -1.25);
  netGroup.add(netDesk);

  // Equipment on Networking desk
  const netMainMon = createFlatMonitor(mats, 0.88, 0.48, textures.screens.netTopology, 0x0ea5e9);
  netMainMon.position.set(4.55, deskY, -1.42);
  netGroup.add(netMainMon);

  const netSecMon = createFlatMonitor(mats, 0.62, 0.38, textures.screens.netTraffic, 0x22d3ee);
  netSecMon.position.set(3.68, deskY, -1.32);
  netSecMon.rotation.y = 0.38;
  netGroup.add(netSecMon);

  const netSwitch = createNetworkSwitch(mats);
  netSwitch.position.set(5.58, deskY, -1.25);
  netSwitch.rotation.y = -0.35;
  netGroup.add(netSwitch);

  const netRouter = createWifiRouter(mats);
  netRouter.position.set(5.68, deskY, -0.58);
  netRouter.rotation.y = -0.6;
  netGroup.add(netRouter);

  const netKB = createKeyboard(mats, 0x0ea5e9);
  netKB.position.set(4.55, deskY, -0.95);
  netGroup.add(netKB);

  const netMouse = createMouse(mats, 0xe0f2fe);
  netMouse.position.set(4.88, deskY, -0.95);
  itGroup.add(new THREE.Object3D());
  netGroup.add(netMouse);

  const netMug = createCoffeeMug(mats, 0x0284c7);
  netMug.position.set(5.06, deskY, -1.16);
  netGroup.add(netMug);

  const netLamp = createDeskLamp(mats, mats.plasticDark);
  netLamp.position.set(3.32, deskY, -1.45);
  netLamp.rotation.y = -0.55;
  netGroup.add(netLamp);

  const netPlant = createPlant(mats, 'succulent');
  netPlant.position.set(5.78, deskY, -0.05);
  netGroup.add(netPlant);

  const netBooks = createBookStack([0x0284c7, 0x1e293b, 0x38bdf8]);
  netBooks.position.set(5.75, deskY, -1.55);
  netGroup.add(netBooks);

  // Floor Rack-mounted Networking Cabinet beside right wing
  const netRack = createServerRack(mats, 0x38bdf8, 1.05);
  netRack.position.set(6.2, 0, 0.65);
  netRack.rotation.y = -0.4;
  netGroup.add(netRack);
  addContactShadow(netGroup, textures.contactShadow, 6.2, 0.65, 0.75, 0.75, 0.38);

  // Multi-colored Ethernet cables arcing from switch to rack!
  [
    [0x0ea5e9, 0.0],
    [0xfacc15, 0.06],
    [0x22c55e, 0.12],
    [0xf97316, -0.06],
  ].forEach(([col, offset]) => {
    netGroup.add(
      createCableTube(
        [
          new THREE.Vector3(5.65 + (offset as number), deskY + 0.03, -1.12),
          new THREE.Vector3(5.98, 0.62, -0.35 + (offset as number)),
          new THREE.Vector3(6.15 + (offset as number), 0.72, 0.45),
        ],
        col as number,
        0.011
      )
    );
  });

  // Wall decor on East arm's North wall
  const netPoster = createWallPoster(mats, textures.posters.network, 0.46, 0.6, true);
  netPoster.position.set(3.65, 1.38, -1.95);
  netGroup.add(netPoster);

  const netCork = createCorkboard(mats, textures.corkMap, 0.88, 0.6);
  netCork.position.set(5.45, 1.38, -1.95);
  netGroup.add(netCork);

  // Chair + Networking Panda (Pipoy)
  const netChair = createErgonomicChair(mats, mats.chairBlue);
  netChair.position.set(4.55, 0, -0.32);
  netGroup.add(netChair);

  const netPanda = createPanda(mats, {
    hoodieColor: 0x263f59,
    accessory: 'visor',
    accentColor: 0x22d3ee,
    headTiltY: -0.14,
  });
  netPanda.group.position.set(4.55, 0, -0.34);
  netGroup.add(netPanda.group);
  addContactShadow(netGroup, textures.contactShadow, 4.55, -0.32, 1.05, 1.05, 0.36);

  const netLight = new THREE.PointLight(0x38bdf8, 0.95, 4.8, 2);
  netLight.position.set(4.65, 1.6, -0.8);
  netGroup.add(netLight);

  const netInter = createStationInteraction('networking', 4.65, 0, 0x0284c7);

  // ---------------------------------------------------------------------------
  // 5. STATION 03 — SOUTH (BACKEND DEVELOPER)
  // Built in local space oriented to North, then rotated +90 deg around Y!
  // Wait: let's build South in its own local space where -Z maps to -X (West wall)!
  // Let's verify: group rotated +PI/2 around Y -> local (x, y, z) => world (z, y, -x).
  // Wait: if we want world center at (0, 0, +4.6), and West wall at world x = -2.05,
  // South end wall at world z = +6.72:
  // If we build in local coords around (0, 0, 0) and rotate +PI/2:
  // local z = -1.25 => world x = -1.25 (near West wall x = -2.05!)
  // local x = -4.65 => world z = +4.65 (South arm center!)
  // Even simpler: put local center at (0, 0, 0) inside a container at (0, 0, 4.65) rotated -Math.PI / 2 or +Math.PI / 2!
  // Let's check: container at (0, 0, 4.65) with rotation.y = +Math.PI / 2:
  // local (lx, ly, lz) -> world (lz, ly, 4.65 - lx).
  // So local z = -2.05 -> world x = -2.05 (West wall of South arm!)
  // local x = -2.07 -> world z = 4.65 + 2.07 = 6.72 (South end wall!)
  // local z = -0.32 -> world x = -0.32 (panda sitting facing -X toward monitors!)
  // ---------------------------------------------------------------------------
  const beGroup = new THREE.Group();
  beGroup.position.set(0, 0, 4.65);
  beGroup.rotation.y = Math.PI / 2;
  root.add(beGroup);

  // West back wall of South arm + stepped South end wall
  const beBackWall = createPartitionWall(mats, 4.1, 2.05);
  beBackWall.position.set(0, 0, -2.05);
  beGroup.add(beBackWall);

  const beEndWall = createPartitionWall(mats, 2.35, 1.32);
  beEndWall.rotation.y = Math.PI / 2;
  beEndWall.position.set(-2.07, 0, -0.92);
  beGroup.add(beEndWall);

  const beDesk = createLDesk(mats, { mainWidth: 3.15, returnDepth: 2.25, mirrorX: false });
  beDesk.position.set(0, 0, -1.25);
  beGroup.add(beDesk);

  // Triple Monitors: Code Editor + DB Schema + Server Terminal
  const beCenterMon = createFlatMonitor(mats, 0.74, 0.44, textures.screens.beCode, 0x8b5cf6);
  beCenterMon.position.set(0.02, deskY, -1.42);
  beGroup.add(beCenterMon);

  const beLeftMon = createFlatMonitor(mats, 0.56, 0.38, textures.screens.beDatabase, 0x10b981);
  beLeftMon.position.set(-0.72, deskY, -1.32);
  beLeftMon.rotation.y = 0.42;
  beGroup.add(beLeftMon);

  const beRightMon = createFlatMonitor(mats, 0.56, 0.38, textures.screens.beTerminal, 0x8b5cf6);
  beRightMon.position.set(0.76, deskY, -1.32);
  beRightMon.rotation.y = -0.42;
  beGroup.add(beRightMon);

  // Desktop Tower PC with purple/green glow
  const beTower = createDesktopTower(mats, 0x8b5cf6);
  beTower.position.set(1.22, deskY, -1.25);
  beTower.rotation.y = -0.22;
  beGroup.add(beTower);

  const beKB = createKeyboard(mats, 0x8b5cf6);
  beKB.position.set(0.02, deskY, -0.95);
  beGroup.add(beKB);

  const beMouse = createMouse(mats, 0xede9fe);
  beMouse.position.set(0.34, deskY, -0.95);
  beGroup.add(beMouse);

  const beMug = createCoffeeMug(mats, 0x7c3aed);
  beMug.position.set(0.55, deskY, -1.06);
  beGroup.add(beMug);

  const beBooks = createBookStack([0x4c1d95, 0x047857, 0x6d28d9]);
  beBooks.position.set(-1.18, deskY, -0.48);
  beGroup.add(beBooks);

  const beLamp = createDeskLamp(mats, mats.chairPlum);
  beLamp.position.set(-1.18, deskY, -1.38);
  beLamp.rotation.y = 0.68;
  beGroup.add(beLamp);

  const bePlant = createPlant(mats, 'ficus');
  bePlant.position.set(-1.2, deskY, 0.05);
  beGroup.add(bePlant);

  const beMiniServer = createNetworkSwitch(mats);
  beMiniServer.position.set(1.15, deskY, -0.95);
  beMiniServer.scale.setScalar(0.8);
  beGroup.add(beMiniServer);

  // Wall decor
  const bePoster = createWallPoster(mats, textures.posters.backend, 0.46, 0.6, true);
  bePoster.position.set(-0.98, 1.38, -1.95);
  beGroup.add(bePoster);

  const beCork = createCorkboard(mats, textures.corkMap, 0.88, 0.6);
  beCork.position.set(0.88, 1.38, -1.95);
  beGroup.add(beCork);

  [
    [-0.18, 1.54, -1.95, 0xe9d5ff, -0.06],
    [0.02, 1.48, -1.95, 0xbbf7d0, 0.08],
  ].forEach(([nx, ny, nz, col, rz]) => {
    const note = createStickyNote(col as number, 0.12, rz as number);
    note.position.set(nx as number, ny as number, nz as number);
    beGroup.add(note);
  });

  // Chair + Backend Panda (Chuchu)
  const beChair = createErgonomicChair(mats, mats.chairPlum);
  beChair.position.set(0.02, 0, -0.32);
  beGroup.add(beChair);

  const bePanda = createPanda(mats, {
    hoodieColor: 0x3b2b54,
    accessory: 'headphones',
    accentColor: 0x10b981,
    headTiltY: -0.08,
  });
  bePanda.group.position.set(0.02, 0, -0.34);
  beGroup.add(bePanda.group);
  addContactShadow(beGroup, textures.contactShadow, 0.02, -0.32, 1.05, 1.05, 0.36);

  const beLight = new THREE.PointLight(0xa855f7, 0.9, 4.8, 2);
  beLight.position.set(0.1, 1.6, -0.8);
  beGroup.add(beLight);

  const beInter = createStationInteraction('backend', 0, 4.65, 0x7c3aed);

  // ---------------------------------------------------------------------------
  // 6. STATION 04 — WEST (FRONTEND DEVELOPER)
  // Container at (-4.65, 0, 0) rotated +Math.PI / 2:
  // local (lx, ly, lz) -> world (-4.65 + lz, ly, -lx).
  // So local z = -2.05 => world x = -6.70 (West back wall!)
  // local x = +2.07 => world z = -2.07 (North side wall of West arm!)
  // local z = -0.32 => world x = -4.97 (panda facing -X toward monitors!)
  // ---------------------------------------------------------------------------
  const feGroup = new THREE.Group();
  feGroup.position.set(-4.65, 0, 0);
  feGroup.rotation.y = Math.PI / 2;
  root.add(feGroup);

  const feBackWall = createPartitionWall(mats, 4.1, 2.05);
  feBackWall.position.set(0, 0, -2.05);
  feGroup.add(feBackWall);

  const feSideWall = createPartitionWall(mats, 2.35, 1.85);
  feSideWall.rotation.y = Math.PI / 2;
  feSideWall.position.set(2.07, 0, -0.92);
  feGroup.add(feSideWall);

  const feLowWing = createPartitionWall(mats, 1.3, 1.2);
  feLowWing.rotation.y = Math.PI / 2;
  feLowWing.position.set(-2.07, 0, -1.45);
  feGroup.add(feLowWing);

  const feDesk = createLDesk(mats, { mainWidth: 3.15, returnDepth: 2.25, mirrorX: true });
  feDesk.position.set(0, 0, -1.25);
  feGroup.add(feDesk);

  // Large widescreen UI monitor + vertical code monitor + drawing tablet
  const feWideMon = createFlatMonitor(mats, 0.96, 0.48, textures.screens.feUI, 0xf43f5e);
  feWideMon.position.set(-0.08, deskY, -1.44);
  feGroup.add(feWideMon);

  const feVertMon = createFlatMonitor(mats, 0.34, 0.56, textures.screens.feCode, 0x38bdf8);
  feVertMon.position.set(0.68, deskY, -1.32);
  feVertMon.rotation.y = -0.38;
  feGroup.add(feVertMon);

  const feTablet = createDrawingTablet(mats, textures.screens.feTablet);
  feTablet.position.set(1.12, deskY, -0.58);
  feTablet.rotation.y = -0.65;
  feGroup.add(feTablet);

  const feKB = createKeyboard(mats, 0xf97316);
  feKB.position.set(-0.08, deskY, -0.95);
  feGroup.add(feKB);

  const feMouse = createMouse(mats, 0xfda4af);
  feMouse.position.set(0.24, deskY, -0.95);
  feGroup.add(feMouse);

  const feSwatches = createColorSwatches();
  feSwatches.position.set(0.62, deskY, -0.88);
  feGroup.add(feSwatches);

  const feBooks = createBookStack([0xf43f5e, 0xf97316, 0x38bdf8]);
  feBooks.position.set(-1.18, deskY, -1.35);
  feGroup.add(feBooks);

  const feMug = createCoffeeMug(mats, 0xfb7185);
  feMug.position.set(-0.68, deskY, -1.06);
  feGroup.add(feMug);

  const feLamp = createDeskLamp(mats, mats.chairOrange);
  feLamp.position.set(1.18, deskY, -1.35);
  feLamp.rotation.y = -0.6;
  feGroup.add(feLamp);

  const feSucculent = createPlant(mats, 'succulent');
  feSucculent.position.set(1.22, deskY, -0.05);
  feGroup.add(feSucculent);

  const feCactus = createPlant(mats, 'cactus');
  feCactus.position.set(-1.26, deskY, -0.95);
  feGroup.add(feCactus);

  // Wall decor
  const fePoster = createWallPoster(mats, textures.posters.frontend, 0.46, 0.6, true);
  fePoster.position.set(-0.98, 1.38, -1.95);
  feGroup.add(fePoster);

  const feCork = createCorkboard(mats, textures.corkMap, 0.88, 0.6);
  feCork.position.set(0.88, 1.38, -1.95);
  feGroup.add(feCork);

  const feSidePoster = createWallPoster(mats, textures.posters.bamboo, 0.42, 0.56, true);
  feSidePoster.rotation.y = -Math.PI / 2;
  feSidePoster.position.set(1.97, 1.36, -0.95);
  feGroup.add(feSidePoster);

  [
    [-0.18, 1.54, -1.95, 0xfbcfe8, 0.08],
    [0.02, 1.46, -1.95, 0xfdba74, -0.06],
    [-0.1, 1.32, -1.95, 0xbae6fd, 0.04],
  ].forEach(([nx, ny, nz, col, rz]) => {
    const note = createStickyNote(col as number, 0.12, rz as number);
    note.position.set(nx as number, ny as number, nz as number);
    feGroup.add(note);
  });

  // Chair + Frontend Panda (Kuykuy)
  const feChair = createErgonomicChair(mats, mats.chairCoral);
  feChair.position.set(-0.08, 0, -0.32);
  feGroup.add(feChair);

  const fePanda = createPanda(mats, {
    hoodieColor: 0xc8504b,
    accessory: 'glasses',
    accentColor: 0xf97316,
    headTiltY: 0.12,
  });
  fePanda.group.position.set(-0.08, 0, -0.34);
  feGroup.add(fePanda.group);
  addContactShadow(feGroup, textures.contactShadow, -0.08, -0.32, 1.05, 1.05, 0.36);

  const feLight = new THREE.PointLight(0xfb7185, 0.85, 4.8, 2);
  feLight.position.set(-0.1, 1.6, -0.8);
  feGroup.add(feLight);

  const feInter = createStationInteraction('frontend', -4.65, 0, 0xe11d48);

  // Check station order aligns with WORKSTATIONS
  void WORKSTATIONS;

  const stations: Record<StationId, StationSceneHandle> = {
    'it-support': {
      id: 'it-support',
      group: itGroup,
      ...itInter,
      panda: itPanda,
      accentLight: itLight,
    },
    networking: {
      id: 'networking',
      group: netGroup,
      ...netInter,
      panda: netPanda,
      accentLight: netLight,
    },
    backend: {
      id: 'backend',
      group: beGroup,
      ...beInter,
      panda: bePanda,
      accentLight: beLight,
    },
    frontend: {
      id: 'frontend',
      group: feGroup,
      ...feInter,
      panda: fePanda,
      accentLight: feLight,
    },
  };

  const dispose = () => {
    textures.disposables.forEach((t) => t.dispose());
    mats.disposables.forEach((m) => m.dispose());
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else if (mesh.material) {
          mesh.material.dispose();
        }
      }
    });
  };

  return {
    root,
    stations,
    hitTargets,
    hubCoreRing,
    dispose,
  };
}
