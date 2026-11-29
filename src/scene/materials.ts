import * as THREE from 'three';

export interface SceneTextures {
  feltMap: THREE.CanvasTexture;
  feltBump: THREE.CanvasTexture;
  floorMap: THREE.CanvasTexture;
  corkMap: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  posters: Record<string, THREE.CanvasTexture>;
  screens: Record<string, THREE.CanvasTexture>;
  disposables: Array<{ dispose: () => void }>;
}

export interface SharedMaterials {
  feltWall: THREE.MeshStandardMaterial;
  wallTrim: THREE.MeshStandardMaterial;
  deskTop: THREE.MeshStandardMaterial;
  deskEdge: THREE.MeshStandardMaterial;
  cabinetBody: THREE.MeshStandardMaterial;
  cabinetDrawer: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  darkMetal: THREE.MeshStandardMaterial;
  plasticCream: THREE.MeshStandardMaterial;
  plasticDark: THREE.MeshStandardMaterial;
  plasticWhite: THREE.MeshStandardMaterial;
  chairOrange: THREE.MeshStandardMaterial;
  chairCoral: THREE.MeshStandardMaterial;
  chairBlue: THREE.MeshStandardMaterial;
  chairPlum: THREE.MeshStandardMaterial;
  pandaWhite: THREE.MeshStandardMaterial;
  pandaBlack: THREE.MeshStandardMaterial;
  pandaNose: THREE.MeshPhysicalMaterial;
  woodWarm: THREE.MeshStandardMaterial;
  potTerracotta: THREE.MeshStandardMaterial;
  potCeramic: THREE.MeshStandardMaterial;
  leafGreen: THREE.MeshStandardMaterial;
  leafLight: THREE.MeshStandardMaterial;
  cactusGreen: THREE.MeshStandardMaterial;
  floorBase: THREE.MeshStandardMaterial;
  plinthSide: THREE.MeshStandardMaterial;
  hubPlatform: THREE.MeshStandardMaterial;
  disposables: Array<{ dispose: () => void }>;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function createFeltTextures(anisotropy: number) {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#8b8f96';
  ctx.fillRect(0, 0, 256, 256);

  const [b, bctx] = makeCanvas(256, 256);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);

  // Subtle organic felt mottling & weave
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 0.6 + Math.random() * 1.4;
    const v = Math.floor(126 + (Math.random() - 0.5) * 32);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 6},0.32)`;
    ctx.fillRect(x, y, r, r);

    const bv = Math.floor(128 + (Math.random() - 0.5) * 70);
    bctx.fillStyle = `rgba(${bv},${bv},${bv},0.38)`;
    bctx.fillRect(x, y, r, r);
  }

  const feltMap = finalizeColorTexture(c, anisotropy, 2, 2);
  const feltBump = new THREE.CanvasTexture(b);
  feltBump.wrapS = THREE.RepeatWrapping;
  feltBump.wrapT = THREE.RepeatWrapping;
  feltBump.repeat.set(3, 3);
  feltBump.needsUpdate = true;
  return { feltMap, feltBump };
}

function createFloorTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#e7e1ee';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural tile seams
  ctx.strokeStyle = 'rgba(130, 120, 150, 0.16)';
  ctx.lineWidth = 2;
  const step = 64;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Soft terrazzo flecks
  const flecks = ['#d6cde2', '#f4eff9', '#cbc1d8', '#ddd5e8'];
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = flecks[i % flecks.length];
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const s = 1 + Math.random() * 2.2;
    ctx.fillRect(x, y, s, s);
  }

  return finalizeColorTexture(c, anisotropy, 4, 4);
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, 'rgba(38, 28, 56, 0.42)');
  grad.addColorStop(0.55, 'rgba(38, 28, 56, 0.18)');
  grad.addColorStop(1, 'rgba(38, 28, 56, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createCorkboardTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 360);
  ctx.fillStyle = '#b48456';
  ctx.fillRect(0, 0, 512, 360);

  for (let i = 0; i < 4000; i++) {
    const shade = Math.random() > 0.5 ? 'rgba(92,62,34,0.18)' : 'rgba(218,175,130,0.15)';
    ctx.fillStyle = shade;
    ctx.fillRect(Math.random() * 512, Math.random() * 360, 2, 2);
  }

  const drawNote = (
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    rot: number,
    lines: string[],
    pinColor: string
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(4, 5, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2a2630';
    ctx.font = 'bold 12px sans-serif';
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, 8, 24 + idx * 16);
    });
    // Pushpin
    ctx.fillStyle = pinColor;
    ctx.beginPath();
    ctx.arc(w / 2, 8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Printed sheet on left
  drawNote(26, 30, 128, 170, '#f8fafc', -0.04, ['PANDA OPS', 'Checklist v2', '1. Reboot node', '2. Check ping', '3. Bamboo break'], '#ef4444');
  drawNote(175, 42, 74, 74, '#fde68a', 0.08, ['CHECK', 'VLAN 42'], '#3b82f6');
  drawNote(270, 34, 78, 76, '#bae6fd', -0.07, ['TICKET', '#408 OK'], '#f97316');
  drawNote(372, 46, 86, 84, '#fbcfe8', 0.05, ['PANDA', 'UI REVIEW'], '#10b981');
  drawNote(190, 150, 82, 82, '#bbf7d0', -0.05, ['DEPLOY', '14:30'], '#ef4444');
  drawNote(300, 148, 86, 84, '#fef08a', 0.06, ['API /v2', '200 OK'], '#8b5cf6');
  drawNote(396, 165, 82, 92, '#e9d5ff', -0.04, ['SSH KEY', 'ROTATED'], '#2563eb');

  // Cute mini panda doodle on one card
  ctx.save();
  ctx.translate(320, 260);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 74, 74);
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(24, 24, 7, 0, Math.PI * 2);
  ctx.arc(50, 24, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(37, 40, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(31, 38, 4, 0, Math.PI * 2);
  ctx.arc(43, 38, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return finalizeColorTexture(c, anisotropy);
}

function createPosterVitruvian(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(320, 420);
  ctx.fillStyle = '#f5efe6';
  ctx.fillRect(0, 0, 320, 420);
  ctx.strokeStyle = '#2d2926';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 52, 272, 300);

  ctx.fillStyle = '#2d2926';
  ctx.font = 'bold 20px serif';
  ctx.textAlign = 'center';
  ctx.fillText('VITRUVIAN PANDA', 160, 36);

  // Geometric Mondrian accents like reference poster
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(36, 72, 54, 70);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(230, 88, 52, 62);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(40, 250, 62, 74);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(220, 260, 56, 62);

  // Circle
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(160, 204, 96, 0, Math.PI * 2);
  ctx.stroke();

  // Panda silhouette inside
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(138, 128, 12, 0, Math.PI * 2);
  ctx.arc(182, 128, 12, 0, Math.PI * 2);
  ctx.fill();
  // Arms stretched
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(80, 178);
  ctx.lineTo(240, 178);
  ctx.moveTo(94, 146);
  ctx.lineTo(226, 206);
  ctx.moveTo(140, 224);
  ctx.lineTo(126, 294);
  ctx.moveTo(180, 224);
  ctx.lineTo(194, 294);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(160, 202, 34, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(160, 148, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.ellipse(149, 146, 7, 9, -0.3, 0, Math.PI * 2);
  ctx.ellipse(171, 146, 7, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();

  return finalizeColorTexture(c, anisotropy);
}

function createPosterBamboo(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(320, 420);
  const grad = ctx.createLinearGradient(0, 0, 0, 420);
  grad.addColorStop(0, '#dbeafe');
  grad.addColorStop(0.55, '#a7f3d0');
  grad.addColorStop(1, '#1e3a5f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 420);

  // Sun
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(235, 95, 36, 0, Math.PI * 2);
  ctx.fill();

  // Bamboo stalks
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 10;
  [54, 84, 268].forEach((x) => {
    ctx.beginPath();
    ctx.moveTo(x, 420);
    ctx.lineTo(x + 6, 40);
    ctx.stroke();
  });

  // Bridge & Panda
  ctx.fillStyle = '#78350f';
  ctx.fillRect(40, 280, 240, 24);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(160, 224, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(136, 244, 48, 42);
  ctx.beginPath();
  ctx.arc(144, 206, 8, 0, Math.PI * 2);
  ctx.arc(176, 206, 8, 0, Math.PI * 2);
  ctx.fill();

  return finalizeColorTexture(c, anisotropy);
}

function createPosterNetwork(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(320, 420);
  ctx.fillStyle = '#0c1c30';
  ctx.fillRect(0, 0, 320, 420);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 320; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 420);
    ctx.stroke();
  }
  for (let j = 0; j <= 420; j += 24) {
    ctx.beginPath();
    ctx.moveTo(0, j);
    ctx.lineTo(320, j);
    ctx.stroke();
  }

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('CORE TOPOLOGY', 26, 42);

  const nodes = [
    [160, 110],
    [80, 200],
    [240, 200],
    [60, 310],
    [160, 310],
    [260, 310],
  ];
  const edges = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 4],
    [2, 5],
    [3, 4],
    [4, 5],
  ];

  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 3;
  edges.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(nodes[a][0], nodes[a][1]);
    ctx.lineTo(nodes[b][0], nodes[b][1]);
    ctx.stroke();
  });

  nodes.forEach(([nx, ny], idx) => {
    ctx.fillStyle = idx === 0 ? '#22d3ee' : '#0284c7';
    ctx.beginPath();
    ctx.arc(nx, ny, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  ctx.fillStyle = '#7dd3fc';
  ctx.font = '13px monospace';
  ctx.fillText('VLAN 10 · 10.0.1.0/24', 26, 376);
  ctx.fillText('UPLINK · 40 Gbps FIBER', 26, 398);
  return finalizeColorTexture(c, anisotropy);
}

function createPosterBackend(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(320, 420);
  ctx.fillStyle = '#18122b';
  ctx.fillRect(0, 0, 320, 420);
  ctx.fillStyle = '#c4b5fd';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('SYSTEM ARCHITECTURE', 26, 42);

  const boxes = [
    { x: 40, y: 80, w: 240, h: 52, label: 'API GATEWAY :443', col: '#7c3aed' },
    { x: 40, y: 162, w: 110, h: 60, label: 'AUTH SVC', col: '#6d28d9' },
    { x: 170, y: 162, w: 110, h: 60, label: 'WORKER', col: '#059669' },
    { x: 40, y: 260, w: 240, h: 62, label: 'POSTGRESQL + REDIS', col: '#10b981' },
  ];

  ctx.strokeStyle = '#a78bfa';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(160, 132);
  ctx.lineTo(95, 162);
  ctx.moveTo(160, 132);
  ctx.lineTo(225, 162);
  ctx.moveTo(95, 222);
  ctx.lineTo(160, 260);
  ctx.moveTo(225, 222);
  ctx.lineTo(160, 260);
  ctx.stroke();

  boxes.forEach((b) => {
    ctx.fillStyle = b.col;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(b.label, b.x + 12, b.y + 32);
  });

  ctx.fillStyle = '#6ee7b7';
  ctx.font = '12px monospace';
  ctx.fillText('P99 LATENCY < 14ms', 40, 368);
  return finalizeColorTexture(c, anisotropy);
}

function createPosterFrontend(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(320, 420);
  ctx.fillStyle = '#fff7ed';
  ctx.fillRect(0, 0, 320, 420);

  ctx.fillStyle = '#1e1b4b';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('DESIGN SYSTEM', 28, 46);
  ctx.fillStyle = '#64748b';
  ctx.font = '13px sans-serif';
  ctx.fillText('TOKENS · GRID · TYPE', 28, 68);

  const palette = ['#fb7185', '#f97316', '#facc15', '#38bdf8', '#818cf8', '#34d399'];
  palette.forEach((col, i) => {
    const colX = 28 + (i % 3) * 92;
    const rowY = 92 + Math.floor(i / 3) * 102;
    ctx.fillStyle = col;
    ctx.fillRect(colX, rowY, 80, 68);
    ctx.fillStyle = '#334155';
    ctx.font = '11px monospace';
    ctx.fillText(col, colX, rowY + 84);
  });

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(28, 306, 264, 82);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('Aa Bb Cc', 48, 358);
  return finalizeColorTexture(c, anisotropy);
}

function createScreenTexture(
  anisotropy: number,
  drawFn: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  w = 512,
  h = 320
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(w, h);
  drawFn(ctx, w, h);
  return finalizeColorTexture(c, anisotropy);
}

export function createSceneTextures(anisotropy: number): SceneTextures {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const { feltMap, feltBump } = createFeltTextures(anisotropy);
  track(feltMap);
  track(feltBump);

  const floorMap = track(createFloorTexture(anisotropy));
  const corkMap = track(createCorkboardTexture(anisotropy));
  const contactShadow = track(createContactShadowTexture());

  const posters = {
    vitruvian: track(createPosterVitruvian(anisotropy)),
    bamboo: track(createPosterBamboo(anisotropy)),
    network: track(createPosterNetwork(anisotropy)),
    backend: track(createPosterBackend(anisotropy)),
    frontend: track(createPosterFrontend(anisotropy)),
  };

  const screens = {
    // IT Support screens
    crtDiagnostics: track(
      createScreenTexture(anisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#06190e';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#166534';
        ctx.lineWidth = 4;
        ctx.strokeRect(12, 12, w - 24, h - 24);
        ctx.fillStyle = '#4ade80';
        ctx.font = 'bold 18px monospace';
        ctx.fillText('PANDA-OS DIAGNOSTICS v3.2', 26, 44);
        ctx.font = '14px monospace';
        const rows = [
          '> CPU TEMP ........ 42.1 C [OK]',
          '> DISK SMART ...... HEALTHY',
          '> TICKET #402 ..... PRINTER SPOOLER',
          '> FIX: RESTART CUPS DAEMON',
          '> MEMORY CHECK .... 16384 MB PASS',
          '> PING GATEWAY .... 0.8 ms',
          '> [ALL SUBSYSTEMS NOMINAL]_',
        ];
        rows.forEach((r, i) => ctx.fillText(r, 26, 82 + i * 30));
      })
    ),
    itTickets: track(
      createScreenTexture(anisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 0, w, 46);
        ctx.fillStyle = '#f97316';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('IT Helpdesk · Live Ticket Queue', 20, 30);

        const tickets = [
          { id: '#408', title: 'Monitor flicker on Desk W2', status: 'OPEN', col: '#f59e0b' },
          { id: '#407', title: 'VPN token reset for Chuchu', status: 'IN PROG', col: '#38bdf8' },
          { id: '#406', title: 'Mechanical keycap swap', status: 'SOLVED', col: '#34d399' },
          { id: '#405', title: 'USB-C hub firmware patch', status: 'SOLVED', col: '#34d399' },
        ];
        tickets.forEach((t, idx) => {
          const y = 66 + idx * 58;
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(18, y, w - 36, 46);
          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 14px monospace';
          ctx.fillText(t.id, 30, y + 28);
          ctx.font = '14px sans-serif';
          ctx.fillText(t.title, 86, y + 28);
          ctx.fillStyle = t.col;
          ctx.font = 'bold 12px monospace';
          ctx.fillText(t.status, w - 95, y + 28);
        });
      })
    ),
    itLogs: track(
      createScreenTexture(anisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#fca5a5';
        ctx.font = 'bold 16px monospace';
        ctx.fillText('SYSTEM EVENT LOGS', 18, 34);
        ctx.font = '13px monospace';
        const lines = [
          ['[WARN] USB port 3 power surge', '#fbbf24'],
          ['[ERR ] Print job #88 timeout', '#f87171'],
          ['[INFO] Driver v4.11 verified', '#60a5fa'],
          ['[OK  ] Patch applied to WS-04', '#34d399'],
          ['[INFO] Remote session closed', '#94a3b8'],
          ['[OK  ] Backup snapshot saved', '#34d399'],
        ];
        lines.forEach(([txt, col], i) => {
          ctx.fillStyle = col;
          ctx.fillText(txt, 18, 70 + i * 36);
        });
      })
    ),

    // Networking screens
    netTopology: track(
      createScreenTexture(anisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#071324';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(0, 0, w, 40);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px monospace';
        ctx.fillText('NETFLOW TOPOLOGY · LIVE NOC', 18, 26);

        const pts = [
          [256, 95, 'CORE-SW01'],
          [115, 175, '10.0.1.12'],
          [395, 175, '10.0.2.14'],
          [90, 265, 'NORTH-IT'],
          [256, 265, 'SOUTH-BE'],
          [420, 265, 'WEST-FE'],
        ] as Array<[number, number, string]>;
        const links = [
          [0, 1],
          [0, 2],
          [1, 3],
          [1, 4],
          [2, 4],
          [2, 5],
        ];
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        links.forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(pts[a][0], pts[a][1]);
          ctx.lineTo(pts[b][0], pts[b][1]);
          ctx.stroke();
        });
        pts.forEach(([px, py, label]) => {
          ctx.fillStyle = '#0284c7';
          ctx.beginPath();
          ctx.arc(px, py, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#e0f2fe';
          ctx.font = '11px monospace';
          ctx.fillText(label, px - 32, py + 32);
        });
      })
    ),
    netTraffic: track(
      createScreenTexture(anisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#091526';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 16px monospace';
        ctx.fillText('THROUGHPUT: 9.4 Gbps  |  PING: 1.2ms', 20, 34);

        // Waveform chart
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = 20; x < w - 20; x += 14) {
          const y = 175 - Math.sin(x * 0.04) * 44 - Math.cos(x * 0.09) * 24;
          if (x === 20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 20; x < w - 20; x += 14) {
          const y = 235 - Math.cos(x * 0.05) * 28;
          if (x === 20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '13px monospace';
        ctx.fillText('eth0 UP  |  eth1 UP  |  0% PACKET LOSS', 20, 294);
      })
    ),

    // Backend screens
    beCode: track(
      createScreenTexture(anisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#13111c';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1f1b2e';
        ctx.fillRect(0, 0, 90, h);
        ctx.fillRect(0, 0, w, 34);
        ctx.fillStyle = '#c4b5fd';
        ctx.font = '13px monospace';
        ctx.fillText('server.ts   schema.sql   routes.py', 106, 22);

        const code = [
          ['app.post("/api/v1/orders", async (req, res) => {', '#c084fc'],
          ['  const user = await db.query("SELECT * FROM users");', '#93c5fd'],
          ['  const cached = await redis.get(req.params.id);', '#6ee7b7'],
          ['  if (cached) return res.json({ ok: true, cached });', '#fde68a'],
          ['  const result = await pipeline.execute(user);', '#f9a8d4'],
          ['  return res.status(201).json(result);', '#6ee7b7'],
          ['});', '#c084fc'],
        ];
        ctx.font = '14px monospace';
        code.forEach(([ln, col], i) => {
          ctx.fillStyle = '#64748b';
          ctx.fillText(String(i + 1), 104, 72 + i * 32);
          ctx.fillStyle = col;
          ctx.fillText(ln, 128, 72 + i * 32);
        });
      })
    ),
    beDatabase: track(
      createScreenTexture(anisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#12151f';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 16px monospace';
        ctx.fillText('POSTGRESQL · TABLES & ENDPOINTS', 20, 34);

        const rows = [
          'id   | service      | latency | status',
          '001  | /api/auth    |  4.2 ms | 200 OK',
          '002  | /api/orders  |  8.7 ms | 200 OK',
          '003  | /api/billing | 11.4 ms | 201 OK',
          '004  | /api/metrics |  2.1 ms | 200 OK',
        ];
        ctx.font = '14px monospace';
        rows.forEach((r, i) => {
          ctx.fillStyle = i === 0 ? '#a78bfa' : '#e2e8f0';
          ctx.fillText(r, 20, 78 + i * 38);
        });
      })
    ),
    beTerminal: track(
      createScreenTexture(anisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#0d0f14';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#a78bfa';
        ctx.font = 'bold 15px monospace';
        ctx.fillText('~/backend $ docker compose logs -f', 18, 36);
        ctx.font = '13px monospace';
        const logs = [
          ['[api] listening on port 8080', '#6ee7b7'],
          ['[db ] pool connected (16/16)', '#6ee7b7'],
          ['[cache] redis hit ratio: 98.4%', '#c4b5fd'],
          ['[worker] processed 1,420 jobs', '#93c5fd'],
          ['[api] GET /health 200 1ms', '#6ee7b7'],
        ];
        logs.forEach(([txt, col], i) => {
          ctx.fillStyle = col;
          ctx.fillText(txt, 18, 76 + i * 38);
        });
      })
    ),

    // Frontend screens
    feUI: track(
      createScreenTexture(anisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, w, h);
        // Top nav
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, 40);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText('PandaUI Studio', 20, 26);

        // Hero block
        const g = ctx.createLinearGradient(20, 54, w - 20, 175);
        g.addColorStop(0, '#fb7185');
        g.addColorStop(0.5, '#f97316');
        g.addColorStop(1, '#38bdf8');
        ctx.fillStyle = g;
        ctx.fillRect(20, 54, w - 40, 120);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText('Build Delightful Interfaces', 40, 108);
        ctx.font = '14px sans-serif';
        ctx.fillText('Responsive Design System & Components', 40, 136);

        // Cards row
        ['#f43f5e', '#f59e0b', '#0ea5e9'].forEach((col, i) => {
          const cx = 20 + i * 160;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(cx, 192, 148, 106);
          ctx.fillStyle = col;
          ctx.fillRect(cx, 192, 148, 14);
          ctx.fillStyle = '#334155';
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText(`Card 0${i + 1}`, cx + 14, 232);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(cx + 14, 248, 110, 8);
          ctx.fillRect(cx + 14, 264, 84, 8);
        });
      })
    ),
    feCode: track(
      createScreenTexture(
        anisotropy,
        (ctx, w, h) => {
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 14px monospace';
          ctx.fillText('Button.tsx', 18, 30);
          const lines = [
            ['<button', '#f472b6'],
            ['  className="px-5 py-2.5', '#a5f3fc'],
            ['   bg-orange-500', '#fdba74'],
            ['   text-white', '#fde047'],
            ['   rounded-xl">', '#a5f3fc'],
            ['  Launch App', '#ffffff'],
            ['</button>', '#f472b6'],
          ];
          ctx.font = '15px monospace';
          lines.forEach(([ln, col], i) => {
            ctx.fillStyle = col;
            ctx.fillText(ln, 18, 72 + i * 36);
          });
        },
        320,
        512
      )
    ),
    feTablet: track(
      createScreenTexture(anisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#fff1f2';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(24, 24, w - 48, 90);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('Mobile Layout Mockup', 42, 76);
        ['#fb7185', '#fb923c', '#38bdf8', '#a78bfa'].forEach((col, i) => {
          ctx.fillStyle = col;
          ctx.fillRect(24 + i * 118, 140, 104, 140);
        });
      })
    ),
  };

  return {
    feltMap,
    feltBump,
    floorMap,
    corkMap,
    contactShadow,
    posters,
    screens,
    disposables,
  };
}

export function createSharedMaterials(textures: SceneTextures): SharedMaterials {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(mat: T): T => {
    disposables.push(mat);
    return mat;
  };

  return {
    feltWall: track(
      new THREE.MeshStandardMaterial({
        map: textures.feltMap,
        bumpMap: textures.feltBump,
        bumpScale: 0.015,
        roughness: 0.9,
        metalness: 0.02,
      })
    ),
    wallTrim: track(
      new THREE.MeshStandardMaterial({
        color: 0x5c6068,
        roughness: 0.65,
        metalness: 0.15,
      })
    ),
    deskTop: track(
      new THREE.MeshStandardMaterial({
        color: 0xe9e6ee,
        roughness: 0.42,
        metalness: 0.04,
      })
    ),
    deskEdge: track(
      new THREE.MeshStandardMaterial({
        color: 0xd1cdd8,
        roughness: 0.52,
        metalness: 0.08,
      })
    ),
    cabinetBody: track(
      new THREE.MeshStandardMaterial({
        color: 0xb7b4bf,
        roughness: 0.58,
        metalness: 0.12,
      })
    ),
    cabinetDrawer: track(
      new THREE.MeshStandardMaterial({
        color: 0xd6d3de,
        roughness: 0.48,
        metalness: 0.08,
      })
    ),
    chrome: track(
      new THREE.MeshStandardMaterial({
        color: 0xe2e6ee,
        roughness: 0.18,
        metalness: 0.92,
      })
    ),
    darkMetal: track(
      new THREE.MeshStandardMaterial({
        color: 0x262933,
        roughness: 0.38,
        metalness: 0.72,
      })
    ),
    plasticCream: track(
      new THREE.MeshStandardMaterial({
        color: 0xf1ece1,
        roughness: 0.36,
        metalness: 0.05,
      })
    ),
    plasticDark: track(
      new THREE.MeshStandardMaterial({
        color: 0x20222a,
        roughness: 0.42,
        metalness: 0.12,
      })
    ),
    plasticWhite: track(
      new THREE.MeshStandardMaterial({
        color: 0xf7f7fa,
        roughness: 0.32,
        metalness: 0.06,
      })
    ),
    chairOrange: track(
      new THREE.MeshStandardMaterial({
        color: 0xdc5822,
        roughness: 0.46,
        metalness: 0.06,
      })
    ),
    chairCoral: track(
      new THREE.MeshStandardMaterial({
        color: 0xe05d44,
        roughness: 0.46,
        metalness: 0.06,
      })
    ),
    chairBlue: track(
      new THREE.MeshStandardMaterial({
        color: 0x2b7cb3,
        roughness: 0.46,
        metalness: 0.06,
      })
    ),
    chairPlum: track(
      new THREE.MeshStandardMaterial({
        color: 0x6f429c,
        roughness: 0.46,
        metalness: 0.06,
      })
    ),
    pandaWhite: track(
      new THREE.MeshStandardMaterial({
        color: 0xf9f7f4,
        roughness: 0.78,
        metalness: 0.0,
      })
    ),
    pandaBlack: track(
      new THREE.MeshStandardMaterial({
        color: 0x1c1c22,
        roughness: 0.72,
        metalness: 0.02,
      })
    ),
    pandaNose: track(
      new THREE.MeshPhysicalMaterial({
        color: 0x18181c,
        roughness: 0.2,
        metalness: 0.05,
        clearcoat: 0.8,
      })
    ),
    woodWarm: track(
      new THREE.MeshStandardMaterial({
        color: 0x9b6b43,
        roughness: 0.65,
        metalness: 0.02,
      })
    ),
    potTerracotta: track(
      new THREE.MeshStandardMaterial({
        color: 0xc97352,
        roughness: 0.78,
        metalness: 0.02,
      })
    ),
    potCeramic: track(
      new THREE.MeshStandardMaterial({
        color: 0xf2eff6,
        roughness: 0.3,
        metalness: 0.04,
      })
    ),
    leafGreen: track(
      new THREE.MeshStandardMaterial({
        color: 0x2f855a,
        roughness: 0.58,
        metalness: 0.02,
      })
    ),
    leafLight: track(
      new THREE.MeshStandardMaterial({
        color: 0x48bb78,
        roughness: 0.54,
        metalness: 0.02,
      })
    ),
    cactusGreen: track(
      new THREE.MeshStandardMaterial({
        color: 0x38a169,
        roughness: 0.68,
        metalness: 0.0,
      })
    ),
    floorBase: track(
      new THREE.MeshStandardMaterial({
        map: textures.floorMap,
        roughness: 0.65,
        metalness: 0.04,
      })
    ),
    plinthSide: track(
      new THREE.MeshStandardMaterial({
        color: 0xd3cadf,
        roughness: 0.72,
        metalness: 0.05,
      })
    ),
    hubPlatform: track(
      new THREE.MeshStandardMaterial({
        color: 0xf4eff9,
        roughness: 0.45,
        metalness: 0.08,
      })
    ),
    disposables,
  };
}
