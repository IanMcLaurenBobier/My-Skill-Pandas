/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { WorkspaceCanvas } from './components/WorkspaceCanvas';
import { WorkspaceOverlay } from './components/WorkspaceOverlay';
import { StationId } from './data/workstations';
import { WEATHER_PHASES, WeatherPhaseMeta } from './scene/ambientWeather';

export default function App() {
  const [selectedStation, setSelectedStation] = useState<StationId | null>(null);
  const [hoveredStation, setHoveredStation] = useState<StationId | null>(null);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [cameraRequestNonce, setCameraRequestNonce] = useState(0);
  const [weatherAdvanceNonce, setWeatherAdvanceNonce] = useState(0);
  const [weatherPhase, setWeatherPhase] = useState<WeatherPhaseMeta>(
    WEATHER_PHASES[0]
  );

  const handleSelectStation = useCallback((id: StationId | null) => {
    setSelectedStation(id);
    setCameraRequestNonce((n) => n + 1);
  }, []);

  const handleResetView = useCallback(() => {
    setSelectedStation(null);
    setCameraRequestNonce((n) => n + 1);
  }, []);

  const handleToggleAutoOrbit = useCallback(() => {
    setAutoOrbit((prev) => !prev);
  }, []);

  const handleAdvanceWeather = useCallback(() => {
    setWeatherAdvanceNonce((n) => n + 1);
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden select-none">
      <WorkspaceCanvas
        selectedStation={selectedStation}
        hoveredStation={hoveredStation}
        autoOrbit={autoOrbit}
        cameraRequestNonce={cameraRequestNonce}
        weatherAdvanceNonce={weatherAdvanceNonce}
        onSelectStation={handleSelectStation}
        onHoverStation={setHoveredStation}
        onWeatherChange={setWeatherPhase}
      />
      <WorkspaceOverlay
        selectedStation={selectedStation}
        hoveredStation={hoveredStation}
        autoOrbit={autoOrbit}
        weatherPhase={weatherPhase}
        onSelectStation={handleSelectStation}
        onResetView={handleResetView}
        onToggleAutoOrbit={handleToggleAutoOrbit}
        onAdvanceWeather={handleAdvanceWeather}
      />
    </main>
  );
}
