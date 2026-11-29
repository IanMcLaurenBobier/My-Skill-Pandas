export type StationId = 'it-support' | 'networking' | 'backend' | 'frontend';

export interface WorkstationInfo {
  id: StationId;
  direction: 'North' | 'East' | 'South' | 'West';
  department: string;
  pandaName: string;
  role: string;
  description: string;
  technologies: string[];
  accentHex: string;
  accentCss: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  stationCenter: [number, number, number];
}

export const OVERVIEW_CAMERA = {
  position: [13.2, 13.6, 13.2] as [number, number, number],
  target: [0, 0.7, 0] as [number, number, number],
};

export const WORKSTATIONS: WorkstationInfo[] = [
  {
    id: 'it-support',
    direction: 'North',
    department: 'IT Support',
    pandaName: 'Bella',
    role: 'IT Support Specialist',
    description:
      'Diagnoses hardware and software issues, triages live helpdesk tickets, maintains legacy CRT terminals, and keeps every panda workstation running smoothly.',
    technologies: [
      'ServiceDesk Ticketing',
      'Hardware Diagnostics',
      'macOS & Linux CLI',
      'Remote Desktop',
      'USB Recovery Kits',
    ],
    accentHex: '#d9531e',
    accentCss: '#d9531e',
    cameraPosition: [3.2, 4.6, 0.2],
    cameraTarget: [-0.2, 1.0, -4.8],
    stationCenter: [0, 0, -4.6],
  },
  {
    id: 'networking',
    direction: 'East',
    department: 'Networking',
    pandaName: 'Pipoy',
    role: 'Network Engineer',
    description:
      'Monitors live packet flow across switches and routers, manages structured Ethernet patch panels, and keeps low-latency Wi-Fi and fiber uplinks online.',
    technologies: [
      'TCP/IP & BGP Routing',
      'Managed Switches',
      'VLAN Patch Panels',
      'Prometheus & Grafana',
      'Wi-Fi 7 Mesh',
    ],
    accentHex: '#0284c7',
    accentCss: '#0284c7',
    cameraPosition: [7.6, 4.6, 4.4],
    cameraTarget: [4.6, 1.0, -0.3],
    stationCenter: [4.6, 0, 0],
  },
  {
    id: 'backend',
    direction: 'South',
    department: 'Backend Developer',
    pandaName: 'Chuchu',
    role: 'Backend Systems Engineer',
    description:
      'Architects resilient REST and GraphQL APIs, optimizes relational database schemas, and tails production server logs for sub-millisecond performance.',
    technologies: [
      'Node.js & TypeScript',
      'Python FastAPI',
      'PostgreSQL',
      'Redis Caching',
      'Docker Containers',
    ],
    accentHex: '#7c3aed',
    accentCss: '#7c3aed',
    cameraPosition: [4.4, 4.6, 7.6],
    cameraTarget: [-0.3, 1.0, 4.6],
    stationCenter: [0, 0, 4.6],
  },
  {
    id: 'frontend',
    direction: 'West',
    department: 'Frontend Developer',
    pandaName: 'Kuykuy',
    role: 'Frontend Engineer & UI Designer',
    description:
      'Crafts responsive web interfaces, maintains reusable component libraries and color systems, and prototypes pixel-accurate layouts across desktop and tablet.',
    technologies: [
      'React & TypeScript',
      'Tailwind CSS',
      'Three.js / WebGL',
      'Figma Design Systems',
      'Motion & Accessibility',
    ],
    accentHex: '#e11d48',
    accentCss: '#e11d48',
    cameraPosition: [-0.2, 4.6, 3.2],
    cameraTarget: [-4.8, 1.0, -0.2],
    stationCenter: [-4.6, 0, 0],
  },
];

export const WORKSTATION_MAP: Record<StationId, WorkstationInfo> = WORKSTATIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<StationId, WorkstationInfo>
);
