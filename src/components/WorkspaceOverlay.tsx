import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CloudRain,
  Compass,
  RotateCcw,
  Snowflake,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import {
  StationId,
  WORKSTATION_MAP,
  WORKSTATIONS,
} from '../data/workstations';
import { WeatherPhaseMeta } from '../scene/ambientWeather';

interface WorkspaceOverlayProps {
  selectedStation: StationId | null;
  hoveredStation: StationId | null;
  autoOrbit: boolean;
  weatherPhase: WeatherPhaseMeta;
  onSelectStation: (id: StationId | null) => void;
  onResetView: () => void;
  onToggleAutoOrbit: () => void;
  onAdvanceWeather: () => void;
}

export function WorkspaceOverlay({
  selectedStation,
  hoveredStation,
  autoOrbit,
  weatherPhase,
  onSelectStation,
  onResetView,
  onToggleAutoOrbit,
  onAdvanceWeather,
}: WorkspaceOverlayProps) {
  const [dockCollapsed, setDockCollapsed] = useState(false);

  // Keyboard shortcut H to toggle Cinema/Zen mode, Escape to return to overview
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape' && selectedStation) {
        onResetView();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedStation, onResetView]);

  const activeInfo = selectedStation ? WORKSTATION_MAP[selectedStation] : null;
  const hoverInfo =
    !selectedStation && hoveredStation ? WORKSTATION_MAP[hoveredStation] : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Row: Minimal Title (Top-Left) + Optional Station Info Card (Top-Right) */}
      <div className="flex items-start justify-between gap-4">
        <div className="pointer-events-auto rounded-2xl bg-[#ffffffeb] px-4 py-3 shadow-sm border border-[#e3d7ee]">
          <h1 className="font-display text-lg font-semibold tracking-tight text-[#1f1b2e] whitespace-nowrap">
            Panda Tech Workspace
          </h1>
          <p className="text-xs text-[#645a7a] mt-0.5 whitespace-nowrap">
            Plus-Sign 3D Office Diorama · Drag to orbit · Click any station
          </p>
        </div>

        {/* Hover preview prompt (non-intrusive, top-right) */}
        {hoverInfo && (
          <div className="pointer-events-none hidden sm:block rounded-xl bg-[#ffffffeb] px-3.5 py-2 shadow-sm border border-[#e3d7ee]">
            <p className="text-xs font-medium text-[#1f1b2e] whitespace-nowrap">
              {hoverInfo.direction} · {hoverInfo.department} ({hoverInfo.pandaName})
            </p>
            <p className="text-[11px] text-[#645a7a] whitespace-nowrap">
              Click to inspect workstation
            </p>
          </div>
        )}

        {/* Selected Workstation Information Panel */}
        {activeInfo && (
          <aside
            aria-label="Workstation details"
            className="pointer-events-auto w-full max-w-[340px] rounded-2xl bg-[#fffffff2] p-5 shadow-md border border-[#e2d6ed]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#645a7a]">
                  <span
                    className="inline-block h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: activeInfo.accentCss }}
                    aria-hidden="true"
                  />
                  <span>{activeInfo.direction} Wing</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeInfo.pandaName}</span>
                </div>
                <h2 className="font-display text-xl font-semibold text-[#1f1b2e] mt-1">
                  {activeInfo.department}
                </h2>
                <p className="text-sm font-medium text-[#4e4563]">
                  {activeInfo.role}
                </p>
              </div>
              <button
                type="button"
                onClick={onResetView}
                aria-label="Close workstation details"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#645a7a] hover:bg-[#f2e9f7] hover:text-[#1f1b2e] transition-colors focus-visible:outline-2 focus-visible:outline-[#1f1b2e]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#423a54]">
              {activeInfo.description}
            </p>

            <div className="mt-4 pt-3 border-t border-[#ede4f5]">
              <p className="text-xs font-medium text-[#645a7a]">
                Main Technologies
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#1f1b2e] font-mono-tech">
                {activeInfo.technologies.join(' · ')}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-end">
              <button
                type="button"
                onClick={onResetView}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1f1b2e] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#322b47] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b2e]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset View
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* Bottom Center Collapsible Control Dock */}
      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1 rounded-t-lg bg-[#ffffffeb] px-3 py-1 text-[11px] font-medium text-[#564c6b] border border-[#e2d6ed] hover:text-[#1f1b2e] transition-colors whitespace-nowrap shrink-0"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              Show Controls
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              Hide Controls
            </>
          )}
        </button>

        <div
          className={`pointer-events-auto transition-all duration-200 ${
            dockCollapsed
              ? 'translate-y-24 opacity-0 pointer-events-none h-0 overflow-hidden'
              : 'translate-y-0 opacity-100'
          }`}
        >
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-[#fffffff2] p-1.5 shadow-md border border-[#e2d6ed] max-w-[94vw]">
            <button
              type="button"
              onClick={onResetView}
              className={`px-3 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                selectedStation === null
                  ? 'bg-[#1f1b2e] text-white'
                  : 'text-[#4e4563] hover:bg-[#f2e9f7] hover:text-[#1f1b2e]'
              }`}
            >
              Full Layout (+)
            </button>

            {WORKSTATIONS.map((ws) => {
              const isSelected = selectedStation === ws.id;
              return (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => onSelectStation(ws.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'text-white shadow-xs'
                      : 'text-[#4e4563] hover:bg-[#f2e9f7] hover:text-[#1f1b2e]'
                  }`}
                  style={
                    isSelected ? { backgroundColor: ws.accentCss } : undefined
                  }
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: isSelected ? '#ffffff' : ws.accentCss,
                    }}
                    aria-hidden="true"
                  />
                  <span>{ws.direction}:</span>
                  <span>{ws.department}</span>
                </button>
              );
            })}

            <div className="mx-1 h-5 w-px bg-[#e2d6ed] hidden sm:block" />

            <button
              type="button"
              onClick={onAdvanceWeather}
              title="Ambient weather gradually cycles automatically — click to preview next weather"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl text-[#4e4563] hover:bg-[#f2e9f7] hover:text-[#1f1b2e] transition-colors whitespace-nowrap shrink-0"
            >
              {weatherPhase.id === 'clear' && <Sun className="h-3.5 w-3.5 text-amber-500" />}
              {weatherPhase.id === 'breeze' && <Wind className="h-3.5 w-3.5 text-rose-400" />}
              {weatherPhase.id === 'drizzle' && <CloudRain className="h-3.5 w-3.5 text-sky-500" />}
              {weatherPhase.id === 'snow' && <Snowflake className="h-3.5 w-3.5 text-indigo-400" />}
              <span>{weatherPhase.label}</span>
            </button>

            <button
              type="button"
              onClick={onToggleAutoOrbit}
              aria-pressed={autoOrbit}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                autoOrbit
                  ? 'bg-[#efe6f7] text-[#1f1b2e]'
                  : 'text-[#645a7a] hover:bg-[#f2e9f7] hover:text-[#1f1b2e]'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              Auto-Orbit
            </button>

            <button
              type="button"
              onClick={onResetView}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl text-[#4e4563] hover:bg-[#f2e9f7] hover:text-[#1f1b2e] transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
