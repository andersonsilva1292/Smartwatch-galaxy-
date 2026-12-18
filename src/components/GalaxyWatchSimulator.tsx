import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import {
  BatteryCharging,
  Calendar,
  Cloud,
  CloudDrizzle,
  CloudLightning,
  CloudRain,
  Compass,
  Eye,
  Heart,
  Moon,
  RotateCcw,
  Sun,
  Timer,
  Watch,
  Wind,
} from 'lucide-react';
import type {
  AvatarGestureResolution,
  ComplicationProviderId,
  WatchSensorState,
  WeatherConditionId,
} from '../types/wff';
import {
  clamp,
  computeHeartPulseDurationMs,
  computeParallaxLayers,
  computeStepArcDegrees,
  computeStepPercent,
  formatHeartRate,
  getAccentHex,
  getWeatherLabelPt,
  isBatteryLow,
  isNightSkyActive,
  resolveMoonPhase,
} from '../utils/wffMath';
import { WatchVideoBackground } from './WatchVideoBackground';
import { IosWeatherGlassFace } from './IosWeatherGlassFace';
import {
  ScarletSorceressFace,
  resolveActiveSorceressSpell,
} from './ScarletSorceressFace';
import {
  ArcaneRelic3DFace,
  resolveActiveArcaneStyle,
} from './ArcaneRelic3DFace';

interface TouchRipple {
  id: number;
  x: number;
  y: number;
  color: string;
}

interface GalaxyWatchSimulatorProps {
  state: WatchSensorState;
  avatarGesture: AvatarGestureResolution;
  onChangeGyro: (angleX: number, angleY: number) => void;
  onToggleMode: () => void;
  onCycleComplication: () => void;
  onWatchTap: () => void;
  onHeartTap: () => void;
  onStepsTap: () => void;
  onBatteryTap: () => void;
}

const PROVIDER_DATA: Record<
  ComplicationProviderId,
  { label: string; shortText: string; rangedValue: number; rangedMax: number }
> = {
  NEXT_EVENT: { label: 'Próx. Evento', shortText: 'Daily · 14:30', rangedValue: 65, rangedMax: 100 },
  UV_INDEX: { label: 'Índice UV', shortText: 'UV 6 · Alto', rangedValue: 6, rangedMax: 11 },
  VO2_MAX: { label: 'VO2 Máx', shortText: 'VO2 48', rangedValue: 48, rangedMax: 70 },
  WORLD_CLOCK: { label: 'Relógio Global', shortText: 'LON 17:08', rangedValue: 72, rangedMax: 100 },
  STOPWATCH: { label: 'Cronômetro', shortText: '00:42.8', rangedValue: 42, rangedMax: 60 },
  EMPTY: { label: 'Vazio', shortText: 'Toque p/ editar', rangedValue: 0, rangedMax: 100 },
};

function WeatherIcon({ condition }: { condition: WeatherConditionId }) {
  switch (condition) {
    case 'CLEAR':
      return <Sun className="h-4 w-4 text-amber-300" aria-hidden="true" />;
    case 'PARTLY_CLOUDY':
      return <Cloud className="h-4 w-4 text-slate-200" aria-hidden="true" />;
    case 'DRIZZLE':
      return <CloudDrizzle className="h-4 w-4 text-sky-200" aria-hidden="true" />;
    case 'RAIN':
    case 'STORM':
      return <CloudRain className="h-4 w-4 text-sky-300" aria-hidden="true" />;
    case 'THUNDERSTORM':
      return <CloudLightning className="h-4 w-4 text-amber-300" aria-hidden="true" />;
    case 'FOG':
      return <Cloud className="h-4 w-4 text-slate-400" aria-hidden="true" />;
    case 'WINDY':
      return <Wind className="h-4 w-4 text-teal-300" aria-hidden="true" />;
  }
}

export function GalaxyWatchSimulator({
  state,
  avatarGesture,
  onChangeGyro,
  onToggleMode,
  onCycleComplication,
  onWatchTap,
  onHeartTap,
  onStepsTap,
  onBatteryTap,
}: GalaxyWatchSimulatorProps) {
  const [now, setNow] = useState(() => new Date());
  const [showThumbnailOnly, setShowThumbnailOnly] = useState(false);
  const [pointerDragActive, setPointerDragActive] = useState(false);
  const [ripples, setRipples] = useState<TouchRipple[]>([]);
  const dragRef = useRef({ active: false, moved: false, originX: 0, originY: 0 });

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const isAmbient = state.mode === 'AMBIENT';
  const parallax = computeParallaxLayers(state.gyroAngleX, state.gyroAngleY);
  const roundedBpm = formatHeartRate(state.heartRate);
  const beatDurationMs = computeHeartPulseDurationMs(state.heartRate);
  const stepPercent = computeStepPercent(state.stepCount, state.stepGoal);
  const stepArcDeg = computeStepArcDegrees(stepPercent);
  const batteryLow = isBatteryLow(state.batteryPercent, state.forceBatteryLow);
  const accent = getAccentHex(state.accentTheme);

  const displayHoursMinutes = state.timeOverrideEnabled
    ? state.customTime.slice(0, 5)
    : `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const displaySeconds = state.timeOverrideEnabled
    ? state.customTime.slice(6, 8) || '00'
    : String(now.getSeconds()).padStart(2, '0');
  const currentHour24 = state.timeOverrideEnabled
    ? Number(state.customTime.slice(0, 2)) || 0
    : now.getHours();
  const isNight = isNightSkyActive(currentHour24, state.skyTimeOfDay);
  const moonInfo = resolveMoonPhase(state.moonPhase, now);

  const arcRadius = 218;
  const arcCircumference = 2 * Math.PI * arcRadius;
  const arcDashOffset = arcCircumference * (1 - stepArcDeg / 360);

  // Formatted Brazilian Portuguese compact date for Always-On Display (e.g. QUA, 16 DEZ)
  const weekdayShort = now
    .toLocaleDateString('pt-BR', { weekday: 'short' })
    .replace('.', '')
    .toUpperCase();
  const dayNum = now.getDate();
  const monthShort = now
    .toLocaleDateString('pt-BR', { month: 'short' })
    .replace('.', '')
    .toUpperCase();
  const aodDateText = `${weekdayShort}, ${dayNum} ${monthShort}`;

  // Authentic Wear OS AMOLED burn-in pixel shift (±1.5 px cycle per minute in Ambient)
  const burnShiftPhase = now.getMinutes() % 4;
  const burnShiftX = isAmbient ? (burnShiftPhase === 1 ? 1.5 : burnShiftPhase === 3 ? -1.5 : 0) : 0;
  const burnShiftY = isAmbient ? (burnShiftPhase === 2 ? 1.5 : burnShiftPhase === 0 ? -1 : 0) : 0;

  const aodMeta =
    state.aodStyle === 'karma-eclipse'
      ? { label: 'Eclipse Astral', opr: '~11% OPR AMOLED' }
      : state.aodStyle === 'orbital-ring'
      ? { label: 'Anel Singularidade', opr: '~8% OPR AMOLED' }
      : { label: 'Puro AMOLED', opr: '~5% OPR AMOLED' };

  const compInfo = PROVIDER_DATA[state.complicationProvider];

  const spawnRipple = (logicalX: number, logicalY: number, color: string) => {
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-4), { id, x: logicalX, y: logicalY, color }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 780);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (isAmbient) return;
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    dragRef.current = { active: true, moved: false, originX: e.clientX, originY: e.clientY };
    setPointerDragActive(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || isAmbient) return;
    const dist = Math.hypot(
      e.clientX - dragRef.current.originX,
      e.clientY - dragRef.current.originY
    );
    if (dist < 6 && !dragRef.current.moved) return;
    dragRef.current.moved = true;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    onChangeGyro(Math.round(clamp(nx * 55, -60, 60)), Math.round(clamp(ny * 55, -60, 60)));
  };

  const endPointerDrag = (resetMoved: boolean = false) => {
    dragRef.current.active = false;
    if (resetMoved) {
      dragRef.current.moved = false;
    }
    setPointerDragActive(false);
  };

  const handleWatchSurfaceClick = (e: MouseEvent<HTMLDivElement>) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    if (isAmbient) {
      onToggleMode();
      return;
    }
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const logicalX = ((e.clientX - rect.left) / rect.width) * 450;
    const logicalY = ((e.clientY - rect.top) / rect.height) * 450;
    spawnRipple(logicalX, logicalY, avatarGesture.auraColor);
    onWatchTap();
  };

  return (
    <section
      aria-label="Simulador Galaxy Watch 7"
      className="flex flex-col items-center justify-between gap-5 rounded-2xl border border-slate-800/90 bg-[#0F1523] p-5"
      data-testid="watch-simulator-card"
      data-watch-mode={state.mode}
    >
      {/* Top context line */}
      <div className="flex w-full items-center justify-between gap-4 border-b border-slate-800/80 pb-3.5">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-100">
            Galaxy Watch 7 · Super AMOLED
          </h2>
          <p className="text-xs text-slate-400">
            Wear OS 5 (API {state.targetSdk}) ·{' '}
            {state.watchModel === 'ios-glass-weather'
              ? 'Clima Glass AMOLED (480px)'
              : state.watchModel === 'scarlet-sorceress'
              ? 'Feiticeira do Caos AMOLED (450px)'
              : state.watchModel === 'arcane-relic-3d'
              ? 'Relíquia Arcana 3D AMOLED (450px)'
              : 'Avatar Astral (450px)'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMode}
            aria-pressed={isAmbient}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              isAmbient
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/20'
                : 'border-sky-500/40 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
            }`}
          >
            {isAmbient ? (
              <>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                Modo Ambient (AOD)
              </>
            ) : (
              <>
                <Watch className="h-3.5 w-3.5" aria-hidden="true" />
                Modo Interativo
              </>
            )}
          </button>
        </div>
      </div>

      {/* Physical Galaxy Watch 7 Hardware Shell */}
      <div className="relative flex h-[306px] w-full items-center justify-center overflow-visible sm:h-[390px]">
        <div className="origin-center scale-[0.76] sm:scale-100">
          {/* Titanium bezel shell */}
          <div
            className="relative flex items-center justify-center rounded-full bg-gradient-to-b from-slate-700 via-slate-800 to-slate-900 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)] ring-1 ring-slate-600/40"
            style={{ width: '382px', height: '382px' }}
          >
            {/* Side physical Galaxy Watch 7 crown/buttons */}
            <button
              type="button"
              onClick={onToggleMode}
              title="Botão Início / Alternar Ambient AOD"
              aria-label="Botão físico superior: alternar modo Interativo ou Ambient"
              className="absolute -right-2.5 top-[110px] h-11 w-2.5 cursor-pointer rounded-r-md border border-l-0 border-slate-500/70 bg-slate-600 transition-colors hover:bg-sky-400"
            />
            <button
              type="button"
              onClick={onWatchTap}
              title="Botão Voltar / Acionar Gesto do Avatar"
              aria-label="Botão físico inferior: acionar gesto interativo do avatar"
              className="absolute -right-2.5 bottom-[110px] h-11 w-2.5 cursor-pointer rounded-r-md border border-l-0 border-slate-500/70 bg-slate-600 transition-colors hover:bg-fuchsia-400"
            />

            {/* Inner dark bezel ring */}
            <div className="relative flex h-full w-full items-center justify-center rounded-full bg-[#04060C] p-2 ring-1 ring-slate-800">
              {/* Scaled 450x450 circular Wear OS viewport */}
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={() => endPointerDrag(false)}
                onPointerCancel={() => endPointerDrag(true)}
                onPointerLeave={() => endPointerDrag(true)}
                onClick={handleWatchSurfaceClick}
                className="relative isolate cursor-pointer overflow-hidden rounded-full bg-black select-none"
                style={{ width: '334px', height: '334px' }}
                data-testid="watch-viewport"
              >
                {/* Exact 450x450 logical coordinate system scaled cleanly */}
                <div
                  className="relative h-[450px] w-[450px] origin-top-left"
                  style={{ transform: 'scale(0.742222)' }}
                >
                  {state.watchModel === 'ios-glass-weather' ? (
                    <IosWeatherGlassFace
                      state={state}
                      isAmbient={isAmbient}
                      currentHour24={currentHour24}
                      currentDate={now}
                      displayHoursMinutes={displayHoursMinutes}
                      displaySeconds={displaySeconds}
                      dateLabel={aodDateText}
                      roundedBpm={roundedBpm}
                      beatDurationMs={beatDurationMs}
                      stepPercent={stepPercent}
                      batteryLow={batteryLow}
                      accentPrimary={accent.primary}
                      bgParallaxX={parallax.backgroundX}
                      bgParallaxY={parallax.backgroundY}
                      fgParallaxX={parallax.foregroundX}
                      fgParallaxY={parallax.foregroundY}
                      burnShiftX={burnShiftX}
                      burnShiftY={burnShiftY}
                      onHeartTap={onHeartTap}
                      onStepsTap={onStepsTap}
                      onBatteryTap={onBatteryTap}
                      onSpawnRipple={spawnRipple}
                    />
                  ) : state.watchModel === 'scarlet-sorceress' ? (
                    <ScarletSorceressFace
                      state={state}
                      avatarGesture={avatarGesture}
                      isAmbient={isAmbient}
                      currentHour24={currentHour24}
                      currentDate={now}
                      displayHoursMinutes={displayHoursMinutes}
                      displaySeconds={displaySeconds}
                      dateLabel={aodDateText}
                      roundedBpm={roundedBpm}
                      beatDurationMs={beatDurationMs}
                      stepPercent={stepPercent}
                      batteryLow={batteryLow}
                      bgParallaxX={parallax.backgroundX}
                      bgParallaxY={parallax.backgroundY}
                      fgParallaxX={parallax.foregroundX}
                      fgParallaxY={parallax.foregroundY}
                      burnShiftX={burnShiftX}
                      burnShiftY={burnShiftY}
                      onHeartTap={onHeartTap}
                      onStepsTap={onStepsTap}
                      onBatteryTap={onBatteryTap}
                      onSpawnRipple={spawnRipple}
                    />
                  ) : state.watchModel === 'arcane-relic-3d' ? (
                    <ArcaneRelic3DFace
                      state={state}
                      isAmbient={isAmbient}
                      currentHour24={currentHour24}
                      currentDate={now}
                      displayHoursMinutes={displayHoursMinutes}
                      displaySeconds={displaySeconds}
                      dateLabel={aodDateText}
                      roundedBpm={roundedBpm}
                      beatDurationMs={beatDurationMs}
                      stepPercent={stepPercent}
                      batteryLow={batteryLow}
                      bgParallaxX={parallax.backgroundX}
                      bgParallaxY={parallax.backgroundY}
                      fgParallaxX={parallax.foregroundX}
                      fgParallaxY={parallax.foregroundY}
                      burnShiftX={burnShiftX}
                      burnShiftY={burnShiftY}
                      onHeartTap={onHeartTap}
                      onStepsTap={onStepsTap}
                      onBatteryTap={onBatteryTap}
                      onSpawnRipple={spawnRipple}
                    />
                  ) : (
                    /* RF01 + RF02 Background Parallax Layer (±8 px) */
                    <div
                      className="absolute inset-0 will-change-transform"
                      style={{
                        transform: isAmbient
                          ? 'translate3d(0px, 0px, 0px)'
                          : `translate3d(${parallax.backgroundX}px, ${parallax.backgroundY}px, 0px)`,
                        transition: pointerDragActive ? 'none' : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                      data-testid="parallax-bg-layer"
                      data-offset-x={isAmbient ? 0 : parallax.backgroundX}
                      data-offset-y={isAmbient ? 0 : parallax.backgroundY}
                    >
                      <WatchVideoBackground
                        presetId={state.video.presetId}
                        mode={state.mode}
                        showThumbnailOnly={showThumbnailOnly}
                        customPreviewUrl={state.video.customPreviewUrl}
                        avatarGesture={avatarGesture}
                      />
                      {/* Scrim overlay: completely transparent in the center so the avatar shines, dark gradient only at top/bottom rims for text contrast */}
                      <div
                        className="absolute inset-0 bg-gradient-to-b from-[#050811]/70 via-transparent to-[#050811]/90 transition-opacity duration-300"
                        style={{ opacity: isAmbient ? 0 : 1 }}
                      />
                    </div>
                  )}

                  {/* Interactive Shockwave Ripples on Touch / Widget Click */}
                  {!isAmbient &&
                    ripples.map((ripple) => (
                      <div
                        key={ripple.id}
                        className="animate-wff-touch-ripple pointer-events-none absolute h-20 w-20 rounded-full border-2"
                        style={{
                          left: `${ripple.x}px`,
                          top: `${ripple.y}px`,
                          borderColor: ripple.color,
                          boxShadow: `0 0 24px ${ripple.color}`,
                        }}
                        data-testid="watch-touch-ripple"
                      />
                    ))}

                  {/* RNF03 / Wear OS 5 Always-On Display (AOD) Vector Layer (0 video, low OPR true-black AMOLED) */}
                  {isAmbient && state.watchModel === 'avatar-astral' && (
                    <svg
                      viewBox="0 0 450 450"
                      className="pointer-events-none absolute inset-0 h-[450px] w-[450px] transition-transform duration-700"
                      style={{
                        transform: `translate3d(${burnShiftX}px, ${burnShiftY}px, 0px)`,
                      }}
                      aria-hidden="true"
                      data-testid="watch-aod-artwork"
                      data-aod-style={state.aodStyle}
                    >
                      {state.aodStyle === 'karma-eclipse' && (
                        <g opacity="0.88">
                          {/* Subtle dashed cosmic horizon */}
                          <circle
                            cx="225"
                            cy="225"
                            r="182"
                            fill="none"
                            stroke="rgba(168, 85, 247, 0.24)"
                            strokeWidth="1"
                            strokeDasharray="3 9"
                          />
                          {/* Astral Eclipse Twin Crown Horns */}
                          <path
                            d="M 164 134 C 156 104 176 78 206 72 C 188 86 186 108 194 126"
                            fill="none"
                            stroke="#a855f7"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            opacity="0.72"
                          />
                          <path
                            d="M 286 134 C 294 104 274 78 244 72 C 262 86 264 108 256 126"
                            fill="none"
                            stroke="#a855f7"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            opacity="0.72"
                          />
                          {/* Outer Eclipse Halo */}
                          <circle
                            cx="225"
                            cy="108"
                            r="24"
                            fill="none"
                            stroke={accent.primary}
                            strokeWidth="1.2"
                            opacity="0.58"
                          />
                          {/* Black Hole Singularity Core */}
                          <circle
                            cx="225"
                            cy="108"
                            r="14"
                            fill="#000000"
                            stroke="#e879f9"
                            strokeWidth="1.5"
                            opacity="0.82"
                          />
                          {/* Third-Eye Diamond Spark above Crown */}
                          <path
                            d="M 225 63 L 229 70 L 225 77 L 221 70 Z"
                            fill="#e879f9"
                            opacity="0.75"
                          />
                          {/* Delicate lower symmetry arc */}
                          <path
                            d="M 155 292 A 96 96 0 0 0 295 292"
                            fill="none"
                            stroke="rgba(148, 163, 184, 0.25)"
                            strokeWidth="1"
                          />
                        </g>
                      )}

                      {state.aodStyle === 'orbital-ring' && (
                        <g opacity="0.85">
                          <circle
                            cx="225"
                            cy="225"
                            r="176"
                            fill="none"
                            stroke={accent.primary}
                            strokeWidth="1.2"
                            strokeDasharray="6 10"
                            opacity="0.45"
                          />
                          <circle
                            cx="225"
                            cy="225"
                            r="152"
                            fill="none"
                            stroke="rgba(192, 132, 252, 0.35)"
                            strokeWidth="1"
                          />
                          {/* Cardinal precision ticks */}
                          <line x1="225" y1="54" x2="225" y2="66" stroke={accent.primary} strokeWidth="1.8" opacity="0.7" />
                          <line x1="225" y1="384" x2="225" y2="396" stroke={accent.primary} strokeWidth="1.8" opacity="0.7" />
                          <line x1="54" y1="225" x2="66" y2="225" stroke="rgba(226,232,240,0.45)" strokeWidth="1.5" />
                          <line x1="384" y1="225" x2="396" y2="225" stroke="rgba(226,232,240,0.45)" strokeWidth="1.5" />
                        </g>
                      )}

                      {state.aodStyle === 'amoled-minimal' && (
                        <g opacity="0.7">
                          <line
                            x1="195"
                            y1="142"
                            x2="255"
                            y2="142"
                            stroke={accent.primary}
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            opacity="0.55"
                          />
                        </g>
                      )}
                    </svg>
                  )}

                  {/* RF03: Step Progress Circular <Arc> pinned concentric to outer bezel (r=218) — togglable */}
                  {state.showStepArc && (
                    <svg
                      viewBox="0 0 450 450"
                      className="pointer-events-none absolute inset-0 h-[450px] w-[450px] -rotate-90 transition-opacity duration-300"
                      style={{
                        opacity: isAmbient ? (state.aodStyle === 'amoled-minimal' ? 0.14 : 0.32) : 0.92,
                        filter:
                          !isAmbient && stepPercent >= 75
                            ? `drop-shadow(0 0 8px ${accent.primary})`
                            : 'none',
                      }}
                      aria-hidden="true"
                    >
                      <circle
                        cx="225"
                        cy="225"
                        r={arcRadius}
                        fill="none"
                        stroke="rgba(255,255,255,0.12)"
                        strokeWidth={isAmbient ? '2' : '3.5'}
                      />
                      <circle
                        cx="225"
                        cy="225"
                        r={arcRadius}
                        fill="none"
                        stroke={accent.primary}
                        strokeWidth={isAmbient ? '2' : '3.5'}
                        strokeLinecap="round"
                        strokeDasharray={arcCircumference}
                        strokeDashoffset={arcDashOffset}
                        className="transition-[stroke-dashoffset] duration-300 ease-out"
                        data-testid="step-progress-arc"
                        data-arc-degrees={stepArcDeg}
                      />
                    </svg>
                  )}

                  {/* RF02 Foreground / Gyro-Reactive Perimeter HUD (±16 px) */}
                  <div
                    className="pointer-events-none absolute inset-0 will-change-transform"
                    style={{
                      transform: isAmbient
                        ? `translate3d(${burnShiftX}px, ${burnShiftY}px, 0px)`
                        : `translate3d(${parallax.foregroundX}px, ${parallax.foregroundY}px, 0px)`,
                      transition: pointerDragActive ? 'none' : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                    data-testid="parallax-fg-layer"
                    data-offset-x={isAmbient ? 0 : parallax.foregroundX}
                    data-offset-y={isAmbient ? 0 : parallax.foregroundY}
                  >
                    {state.watchModel === 'avatar-astral' && (
                      <>
                    {/* Top Rim Compact Telemetry: Native Weather (RF05) + Smart Battery (RF04) */}
                    <div className="pointer-events-auto absolute left-[105px] top-[44px] flex w-[240px] items-center justify-center gap-2 drop-shadow-[0_2px_6px_rgba(0,0,0,0.98)]">
                      {state.weatherAvailable && !isAmbient && (
                        <div
                          className="flex items-center gap-1"
                          data-testid="watch-weather-widget"
                        >
                          <WeatherIcon condition={state.weatherCondition} />
                          <span className="font-sans text-[12px] font-medium text-slate-100 tabular-nums">
                            {state.weatherTempC}°C
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="text-[12px] font-medium text-slate-200">
                            {getWeatherLabelPt(state.weatherCondition)}
                          </span>
                        </div>
                      )}

                      {state.weatherAvailable && !isAmbient && (
                        <span className="text-[11px] text-slate-500" aria-hidden="true">
                          |
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if (!isAmbient) {
                            spawnRipple(225, 42, batteryLow ? '#ef4444' : '#38bdf8');
                            onBatteryTap();
                          }
                        }}
                        title="Toque para verificar núcleo de bateria"
                        className="flex cursor-pointer items-center gap-1 rounded-full py-0.5 transition-transform active:scale-95"
                        data-testid="watch-battery-widget"
                        data-battery-low={batteryLow ? 'true' : 'false'}
                      >
                        <BatteryCharging
                          className={`h-3.5 w-3.5 ${batteryLow ? 'text-red-400' : 'text-slate-300'}`}
                          aria-hidden="true"
                        />
                        <span
                          className={`font-mono text-[12px] tabular-nums ${
                            batteryLow
                              ? 'font-bold text-red-400'
                              : isAmbient
                              ? 'font-medium text-slate-400'
                              : 'font-medium text-slate-200'
                          }`}
                        >
                          {state.batteryPercent}%{batteryLow ? '!' : ''}
                        </span>
                      </button>
                    </div>

                    {/* RF03: Minimal Rim-Hugging Health Icons without bulky boxes so center stays spacious */}
                    {!isAmbient && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            spawnRipple(56, 224, '#f43f5e');
                            onHeartTap();
                          }}
                          title="Toque para disparar reação cardíaca no avatar"
                          className="absolute left-[34px] top-[202px] flex cursor-pointer flex-col items-center gap-0.5 px-1 py-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.98)] transition-transform hover:scale-105 active:scale-95"
                          data-testid="watch-heart-widget"
                        >
                          <div
                            className="animate-wff-heartbeat flex h-4 w-4 items-center justify-center"
                            style={{ ['--beat-duration' as string]: `${beatDurationMs}ms` }}
                          >
                            <Heart
                              className="h-3.5 w-3.5 fill-rose-500 text-rose-400"
                              aria-hidden="true"
                            />
                          </div>
                          <span className="font-mono text-[14px] leading-none font-semibold text-slate-100 tabular-nums">
                            {roundedBpm}
                          </span>
                          <span className="text-[9px] font-medium uppercase tracking-wider text-slate-300">
                            BPM
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            spawnRipple(394, 224, accent.primary);
                            onStepsTap();
                          }}
                          title="Toque para acionar Vórtice de Meta de Passos"
                          className="absolute right-[34px] top-[206px] flex cursor-pointer flex-col items-center gap-0.5 px-1 py-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.98)] transition-transform hover:scale-105 active:scale-95"
                          data-testid="watch-steps-widget"
                        >
                          <span className="font-mono text-[14px] leading-none font-semibold text-slate-100 tabular-nums">
                            {state.stepCount.toLocaleString('pt-BR')}
                          </span>
                          <span className="text-[9px] font-medium uppercase tracking-wider text-slate-300">
                            passos
                          </span>
                        </button>
                      </>
                    )}

                    {/* Always-On Display Date Line above AOD Clock */}
                    {isAmbient && (
                      <div
                        className={`pointer-events-none absolute left-[85px] flex w-[280px] justify-center font-sans text-[12px] font-medium tracking-[0.2em] text-slate-400 uppercase tabular-nums ${
                          state.aodStyle === 'karma-eclipse' ? 'top-[154px]' : 'top-[152px]'
                        }`}
                        data-testid="watch-aod-date"
                      >
                        {aodDateText}
                      </div>
                    )}

                    {/* Digital Clock: sleek lower-rim framing in Interactive, AMOLED high-contrast center in Ambient AOD */}
                    <div
                      className={`pointer-events-none absolute left-[45px] flex w-[360px] justify-center text-center drop-shadow-[0_4px_14px_rgba(0,0,0,0.98)] transition-all duration-300 ${
                        isAmbient
                          ? state.aodStyle === 'karma-eclipse'
                            ? 'top-[182px]'
                            : 'top-[176px]'
                          : 'top-[322px]'
                      }`}
                      data-testid="watch-clock-display"
                    >
                      <div className="relative inline-flex items-baseline">
                        <span
                          className={`font-display leading-none font-bold tracking-tight tabular-nums ${
                            isAmbient
                              ? state.aodStyle === 'amoled-minimal'
                                ? 'text-[82px] text-slate-100/90'
                                : 'text-[76px] text-slate-100/95'
                              : 'text-[42px] text-white'
                          }`}
                        >
                          {displayHoursMinutes}
                        </span>
                        {!isAmbient && (
                          <span
                            className="absolute left-full bottom-0.5 ml-1.5 font-mono text-[16px] font-semibold tabular-nums"
                            style={{ color: accent.primary }}
                          >
                            :{displaySeconds}
                          </span>
                        )}
                      </div>
                    </div>
                      </>
                    )}

                    {/* RF06: Slim bottom-rim <ComplicationSlot slotId="0"> */}
                    <button
                      type="button"
                      onClick={() => {
                        if (!isAmbient) {
                          spawnRipple(225, 386, '#a855f7');
                        }
                        onCycleComplication();
                      }}
                      title="Clique para alternar o provedor do ComplicationSlot"
                      aria-label={`ComplicationSlot: ${compInfo.label} (${compInfo.shortText}). Clique para alternar`}
                      className={`pointer-events-auto absolute left-[149px] top-[372px] flex h-[28px] w-[152px] cursor-pointer items-center justify-center gap-1.5 rounded-full border px-2.5 transition-all active:scale-95 ${
                        isAmbient
                          ? 'border-slate-700/70 bg-transparent text-slate-300'
                          : 'border-white/25 bg-white/[0.11] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-md hover:border-sky-300/70'
                      }`}
                      data-testid="watch-complication-slot"
                    >
                      {state.complicationProvider === 'NEXT_EVENT' && (
                        <Calendar className="h-3 w-3 shrink-0 text-sky-400" aria-hidden="true" />
                      )}
                      {state.complicationProvider === 'UV_INDEX' && (
                        <Sun className="h-3 w-3 shrink-0 text-amber-400" aria-hidden="true" />
                      )}
                      {state.complicationProvider === 'VO2_MAX' && (
                        <Compass className="h-3 w-3 shrink-0 text-emerald-400" aria-hidden="true" />
                      )}
                      {state.complicationProvider === 'STOPWATCH' && (
                        <Timer className="h-3 w-3 shrink-0 text-rose-400" aria-hidden="true" />
                      )}
                      <span className="truncate font-sans text-[11px] font-medium tabular-nums">
                        {state.complicationType === 'RANGED_VALUE' && state.complicationProvider !== 'EMPTY'
                          ? `${compInfo.shortText} (${compInfo.rangedValue}/${compInfo.rangedMax})`
                          : compInfo.shortText}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Hardware Simulation Bar */}
      <div className="flex w-full flex-col gap-2.5 border-t border-slate-800/80 pt-3.5 text-xs text-slate-400">
        {state.watchModel === 'ios-glass-weather' ? (
          <div
            className="flex flex-wrap items-center justify-between gap-2 text-xs"
            data-testid="weather-model-readout"
          >
            <span className="text-slate-300">
              {isAmbient ? 'Always-On:' : isNight ? 'Céu Noturno:' : 'Clima Dinâmico:'}{' '}
              <strong className="font-medium text-sky-300">
                {isAmbient
                  ? 'Puro AMOLED #000000 (AOD)'
                  : state.weatherAvailable
                  ? isNight
                    ? `${getWeatherLabelPt(state.weatherCondition)} (${state.weatherTempC}°C) · ${moonInfo.label} (${moonInfo.illuminationPct}%)`
                    : `${getWeatherLabelPt(state.weatherCondition)} (${state.weatherTempC}°C)`
                  : 'Céu Noturno AMOLED (sem sinal)'}
              </strong>
            </span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {isAmbient ? 'alpha=0 · <8% OPR · anti burn-in' : 'Clima 3D 60fps · Crystal Glass · ~6.6 MB RAM'}
            </span>
          </div>
        ) : state.watchModel === 'scarlet-sorceress' ? (
          <div
            className="flex flex-wrap items-center justify-between gap-2 text-xs"
            data-testid="sorceress-model-readout"
          >
            <span className="text-slate-300">
              {isAmbient ? 'Always-On:' : 'Conjuração Ativa:'}{' '}
              <strong className="font-medium text-rose-300">
                {isAmbient
                  ? 'Coroa Escarlate AMOLED (AOD)'
                  : resolveActiveSorceressSpell(state, avatarGesture, stepPercent, batteryLow).label}
              </strong>
            </span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {isAmbient ? 'alpha=0 · <8% OPR · anti burn-in' : 'Magia 3D 60fps · #000000 AMOLED · ~8.4 MB RAM'}
            </span>
          </div>
        ) : state.watchModel === 'arcane-relic-3d' ? (
          <div
            className="flex flex-wrap items-center justify-between gap-2 text-xs"
            data-testid="arcane-model-readout"
          >
            <span className="text-slate-300">
              {isAmbient ? 'Always-On:' : 'Modo 3D:'}{' '}
              <strong className="font-medium text-amber-300">
                {isAmbient
                  ? 'Sigilo Dourado AMOLED (AOD)'
                  : resolveActiveArcaneStyle(state, isNight, stepPercent, batteryLow).label}
              </strong>
            </span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {isAmbient ? 'alpha=0 · <8% OPR · anti burn-in' : 'Astrolábio 3D 60fps · #000000 AMOLED · ~7.8 MB RAM'}
            </span>
          </div>
        ) : state.video.presetId === 'avatar-singularidade' ? (
          <div
            className="flex flex-wrap items-center justify-between gap-2 text-xs"
            data-testid="avatar-gesture-readout"
          >
            <span className="text-slate-300">
              {isAmbient ? 'Always-On:' : 'Gesto:'}{' '}
              <strong className="font-medium text-sky-300">
                {isAmbient ? `${aodMeta.label} (AOD)` : avatarGesture.label}
              </strong>
            </span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {isAmbient
                ? `alpha=0 · ${aodMeta.opr} · anti burn-in`
                : `${avatarGesture.reason} · ${avatarGesture.startSec.toFixed(1)}s–${avatarGesture.endSec.toFixed(1)}s (${avatarGesture.playbackRate}×)`}
            </span>
          </div>
        ) : null}

        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 tabular-nums">
            <span>
              Parallax Fundo:{' '}
              <strong className="font-mono text-slate-200">
                {isAmbient ? 0 : parallax.backgroundX}px, {isAmbient ? 0 : parallax.backgroundY}px
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Parallax Frente:{' '}
              <strong className="font-mono text-slate-200">
                {isAmbient ? 0 : parallax.foregroundX}px, {isAmbient ? 0 : parallax.foregroundY}px
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {state.watchModel === 'avatar-astral' && (
              <button
                type="button"
                onClick={() => setShowThumbnailOnly((prev) => !prev)}
                disabled={isAmbient}
                aria-pressed={showThumbnailOnly}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                {showThumbnailOnly ? 'Reproduzir Vídeo' : 'Ver Thumbnail'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onChangeGyro(0, 0)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Zerar Giroscópio
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
