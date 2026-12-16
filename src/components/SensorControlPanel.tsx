import type { ChangeEvent } from 'react';
import { Moon, Sparkles, Upload } from 'lucide-react';
import type {
  AccentThemeId,
  AodStyleId,
  AvatarGestureId,
  AvatarGestureResolution,
  ComplicationProviderId,
  ComplicationType,
  WatchSensorState,
  WeatherConditionId,
} from '../types/wff';
import { AVATAR_GESTURE_SEGMENTS } from '../utils/avatarGestureEngine';
import {
  computeParallaxLayers,
  computeStepPercent,
  formatHeartRate,
  isBatteryLow,
} from '../utils/wffMath';

interface SensorControlPanelProps {
  state: WatchSensorState;
  avatarGesture: AvatarGestureResolution;
  onUpdate: (patch: Partial<WatchSensorState>) => void;
  onUpdateVideo: (patch: Partial<WatchSensorState['video']>) => void;
  onTriggerQuickAction: (action: 'wake' | 'tap' | 'cardio' | 'goal100') => void;
}

const GESTURE_BUTTONS: { id: AvatarGestureId; label: string }[] = [
  { id: 'awakening', label: 'Despertar' },
  { id: 'vigilance', label: 'Vigília' },
  { id: 'energy_strike', label: 'Golpe' },
  { id: 'lotus_meditation', label: 'Lótus' },
  { id: 'orbital_vortex', label: 'Vórtice 360°' },
];

const ACCENT_OPTIONS: { id: AccentThemeId; label: string; dotClass: string }[] = [
  { id: 'sky-cyan', label: 'Azul Orbital', dotClass: 'bg-sky-400' },
  { id: 'emerald-vital', label: 'Verde Vital', dotClass: 'bg-emerald-400' },
  { id: 'amber-chrono', label: 'Âmbar Crono', dotClass: 'bg-amber-400' },
  { id: 'crimson-sport', label: 'Rubi Esporte', dotClass: 'bg-rose-400' },
];

const AOD_STYLE_OPTIONS: { id: AodStyleId; label: string; desc: string }[] = [
  { id: 'karma-eclipse', label: 'Eclipse Karma', desc: 'Coroa vetorial · ~11% OPR' },
  { id: 'orbital-ring', label: 'Anel Singularidade', desc: 'Anéis cósmicos · ~8% OPR' },
  { id: 'amoled-minimal', label: 'Puro AMOLED', desc: 'Economia máxima · ~5% OPR' },
];

export function SensorControlPanel({
  state,
  avatarGesture,
  onUpdate,
  onUpdateVideo,
  onTriggerQuickAction,
}: SensorControlPanelProps) {
  const parallax = computeParallaxLayers(state.gyroAngleX, state.gyroAngleY);
  const stepPct = Math.round(computeStepPercent(state.stepCount, state.stepGoal));
  const lowBattery = isBatteryLow(state.batteryPercent, state.forceBatteryLow);

  const handleVideoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (state.video.customPreviewUrl) {
      URL.revokeObjectURL(state.video.customPreviewUrl);
    }
    const url = URL.createObjectURL(file);
    onUpdateVideo({
      presetId: 'custom-webp',
      customFileName: file.name,
      customPreviewUrl: url,
      customFileSizeBytes: file.size,
    });
  };

  const restoreAvatarPreset = () => {
    if (state.video.customPreviewUrl) {
      URL.revokeObjectURL(state.video.customPreviewUrl);
    }
    onUpdateVideo({
      presetId: 'avatar-singularidade',
      customFileName: null,
      customPreviewUrl: null,
      customFileSizeBytes: 0,
    });
  };

  return (
    <div className="flex flex-col divide-y divide-slate-800/80 rounded-2xl border border-slate-800/90 bg-[#0F1523]">
      {/* Section 1: Avatar & Animated WebP Background (RF01) */}
      <div className="p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-slate-100 sm:text-base">
            01. Avatar Interativo (Animated WebP)
          </h3>
          <div className="flex items-center gap-3">
            {state.video.presetId === 'custom-webp' && (
              <button
                type="button"
                onClick={restoreAvatarPreset}
                className="text-xs font-medium text-sky-400 hover:text-sky-300"
              >
                Restaurar Avatar
              </button>
            )}
            <span className="text-xs text-slate-400">RF01</span>
          </div>
        </div>

        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-200">
              <input
                type="checkbox"
                checked={state.video.avatarSyncEnabled}
                onChange={(e) => onUpdateVideo({ avatarSyncEnabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-600 bg-slate-800 accent-sky-500"
              />
              <span>Sincronizar gestos com sensores e ações</span>
            </label>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {AVATAR_GESTURE_SEGMENTS[avatarGesture.gestureId].shortDesc}
            </span>
          </div>

          {/* 5 choreographed gesture selectors */}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
            {GESTURE_BUTTONS.map((gesture) => {
              const active =
                state.video.presetId === 'avatar-singularidade' &&
                avatarGesture.gestureId === gesture.id;
              return (
                <button
                  key={gesture.id}
                  type="button"
                  onClick={() => {
                    if (state.video.customPreviewUrl) {
                      URL.revokeObjectURL(state.video.customPreviewUrl);
                    }
                    onUpdateVideo({
                      presetId: 'avatar-singularidade',
                      customFileName: null,
                      customPreviewUrl: null,
                      customFileSizeBytes: 0,
                      avatarSyncEnabled: false,
                      manualGesture: gesture.id,
                    });
                  }}
                  title={AVATAR_GESTURE_SEGMENTS[gesture.id].shortDesc}
                  className={`rounded-lg border px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'border-sky-400/70 bg-sky-500/20 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {gesture.label}
                </button>
              );
            })}
          </div>

          {/* Interactive quick-action triggers */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 mr-1">
              <Sparkles className="h-3 w-3 text-fuchsia-400" aria-hidden="true" />
              Disparar interação:
            </span>
            <button
              type="button"
              onClick={() => onTriggerQuickAction('wake')}
              className="rounded-md border border-fuchsia-500/35 bg-fuchsia-500/10 px-2 py-1 text-[11px] font-medium text-fuchsia-200 transition-colors hover:bg-fuchsia-500/20"
            >
              Despertar Tela
            </button>
            <button
              type="button"
              onClick={() => onTriggerQuickAction('tap')}
              className="rounded-md border border-rose-500/35 bg-rose-500/10 px-2 py-1 text-[11px] font-medium text-rose-200 transition-colors hover:bg-rose-500/20"
            >
              Golpe ao Toque
            </button>
            <button
              type="button"
              onClick={() => onTriggerQuickAction('cardio')}
              className="rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-200 transition-colors hover:bg-amber-500/20"
            >
              Pico 148 BPM
            </button>
            <button
              type="button"
              onClick={() => onTriggerQuickAction('goal100')}
              className="rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-200 transition-colors hover:bg-emerald-500/20"
            >
              Meta 100%
            </button>
          </div>
        </div>

        <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="video-frames-range" className="text-slate-300">
                Quadros do WebP (RAM)
              </label>
              <span className="font-mono text-slate-200 tabular-nums">
                {state.video.frameCount} frames
              </span>
            </div>
            <input
              id="video-frames-range"
              type="range"
              min={12}
              max={160}
              step={4}
              value={state.video.frameCount}
              onChange={(e) => onUpdateVideo({ frameCount: Number(e.target.value) })}
              className="wff-slider w-full"
            />
          </div>

          <div className="flex items-end">
            <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="truncate">
                {state.video.customFileName
                  ? `WebP: ${state.video.customFileName}`
                  : 'Testar WebP/GIF local'}
              </span>
              <input
                type="file"
                accept="image/webp,image/gif,image/png,image/jpeg"
                onChange={handleVideoUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Section 2: Gyroscope Parallax 3D (RF02) */}
      <div className="p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-slate-100 sm:text-base">
            02. Giroscópio & Parallax 3D
          </h3>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            Clamp ±45° ({parallax.clampedAngleX}°, {parallax.clampedAngleY}°)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="gyro-x-range" className="text-slate-300">
                Inclinação Eixo X
              </label>
              <span className="font-mono text-slate-200 tabular-nums">
                {state.gyroAngleX}° {Math.abs(state.gyroAngleX) > 45 ? '(limitado)' : ''}
              </span>
            </div>
            <input
              id="gyro-x-range"
              type="range"
              min={-60}
              max={60}
              value={state.gyroAngleX}
              onChange={(e) => onUpdate({ gyroAngleX: Number(e.target.value) })}
              className="wff-slider w-full"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="gyro-y-range" className="text-slate-300">
                Inclinação Eixo Y
              </label>
              <span className="font-mono text-slate-200 tabular-nums">
                {state.gyroAngleY}° {Math.abs(state.gyroAngleY) > 45 ? '(limitado)' : ''}
              </span>
            </div>
            <input
              id="gyro-y-range"
              type="range"
              min={-60}
              max={60}
              value={state.gyroAngleY}
              onChange={(e) => onUpdate({ gyroAngleY: Number(e.target.value) })}
              className="wff-slider w-full"
            />
          </div>
        </div>
      </div>

      {/* Section 3: Health & Battery Sensors (RF03 / RF04) */}
      <div className="p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-slate-100 sm:text-base">
            03. Sensores de Saúde & Bateria
          </h3>
          <span className="text-xs text-slate-400">RF03 · RF04</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="hr-range" className="text-slate-300">
                Batimentos ([HEART_RATE])
              </label>
              <span className="font-mono text-slate-200 tabular-nums">
                {state.heartRate.toFixed(1)} → round: {formatHeartRate(state.heartRate)} BPM
              </span>
            </div>
            <input
              id="hr-range"
              type="range"
              min={45}
              max={185}
              step={0.3}
              value={state.heartRate}
              onChange={(e) => onUpdate({ heartRate: Number(e.target.value) })}
              className="wff-slider w-full"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="steps-range" className="text-slate-300">
                Passos ([STEP_COUNT])
              </label>
              <span className="font-mono text-slate-200 tabular-nums">
                {state.stepCount.toLocaleString('pt-BR')} ({stepPct}%)
              </span>
            </div>
            <input
              id="steps-range"
              type="range"
              min={0}
              max={state.stepGoal}
              step={250}
              value={state.stepCount}
              onChange={(e) => onUpdate({ stepCount: Number(e.target.value) })}
              className="wff-slider w-full"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="battery-range" className="text-slate-300">
                Bateria ([BATTERY_PERCENT])
              </label>
              <span
                className={`font-mono tabular-nums ${
                  lowBattery ? 'font-bold text-red-400' : 'text-slate-200'
                }`}
              >
                {state.batteryPercent}% {lowBattery ? '· ALERTA' : ''}
              </span>
            </div>
            <input
              id="battery-range"
              type="range"
              min={1}
              max={100}
              value={state.batteryPercent}
              onChange={(e) => onUpdate({ batteryPercent: Number(e.target.value) })}
              className="wff-slider w-full"
            />
          </div>

          <div className="flex items-end">
            <label className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-200">
              <span>Forçar [BATTERY_IS_LOW]</span>
              <input
                type="checkbox"
                checked={state.forceBatteryLow}
                onChange={(e) => onUpdate({ forceBatteryLow: e.target.checked })}
                className="h-4 w-4 rounded border-slate-600 bg-slate-800 accent-red-500"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Section 4: Weather & Personalization (RF05 / RF06) */}
      <div className="p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-slate-100 sm:text-base">
            04. Clima Nativo & Personalização
          </h3>
          <span className="text-xs text-slate-400">RF05 · RF06</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-200">
            <span>[WEATHER.IS_AVAILABLE]</span>
            <input
              type="checkbox"
              checked={state.weatherAvailable}
              onChange={(e) => onUpdate({ weatherAvailable: e.target.checked })}
              className="h-4 w-4 rounded border-slate-600 bg-slate-800 accent-sky-500"
            />
          </label>

          <div className="flex items-center gap-2">
            <label htmlFor="weather-temp-input" className="sr-only">
              Temperatura em graus Celsius
            </label>
            <input
              id="weather-temp-input"
              type="number"
              min={-15}
              max={48}
              disabled={!state.weatherAvailable}
              value={state.weatherTempC}
              onChange={(e) => onUpdate({ weatherTempC: Number(e.target.value) })}
              className="w-20 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums disabled:opacity-45"
            />
            <label htmlFor="weather-condition-select" className="sr-only">
              Condição climática
            </label>
            <select
              id="weather-condition-select"
              disabled={!state.weatherAvailable}
              value={state.weatherCondition}
              onChange={(e) =>
                onUpdate({ weatherCondition: e.target.value as WeatherConditionId })
              }
              className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 disabled:opacity-45"
            >
              <option value="CLEAR">Céu Limpo</option>
              <option value="PARTLY_CLOUDY">Parc. Nublado</option>
              <option value="RAIN">Chuva</option>
              <option value="THUNDERSTORM">Tempestade</option>
              <option value="FOG">Neblina</option>
              <option value="WINDY">Ventania</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="complication-provider-select"
              className="mb-1 block text-xs text-slate-300"
            >
              ComplicationSlot (Slot 0)
            </label>
            <select
              id="complication-provider-select"
              value={state.complicationProvider}
              onChange={(e) =>
                onUpdate({ complicationProvider: e.target.value as ComplicationProviderId })
              }
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-100"
            >
              <option value="NEXT_EVENT">Próximo Evento</option>
              <option value="UV_INDEX">Índice UV</option>
              <option value="VO2_MAX">VO2 Máx</option>
              <option value="WORLD_CLOCK">Relógio Mundial</option>
              <option value="STOPWATCH">Cronômetro</option>
              <option value="EMPTY">Vazio</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="complication-type-select"
              className="mb-1 block text-xs text-slate-300"
            >
              Tipo Suportado
            </label>
            <select
              id="complication-type-select"
              value={state.complicationType}
              onChange={(e) =>
                onUpdate({ complicationType: e.target.value as ComplicationType })
              }
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-100"
            >
              <option value="SHORT_TEXT">SHORT_TEXT</option>
              <option value="RANGED_VALUE">RANGED_VALUE</option>
            </select>
          </div>
        </div>

        {/* Accent Color Selector */}
        <div className="mt-2.5">
          <span className="mb-1.5 block text-xs text-slate-300">
            Paleta do Mostrador (UserConfigurations)
          </span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {ACCENT_OPTIONS.map((opt) => {
              const active = state.accentTheme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdate({ accentTheme: opt.id })}
                  className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'border-sky-500/60 bg-sky-500/15 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${opt.dotClass}`} aria-hidden="true" />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Always-On Display (AOD AMOLED) Selector */}
        <div className="mt-3 border-t border-slate-800/70 pt-3">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
              <Moon className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              Always-On Display (AOD AMOLED · RNF03)
            </span>
            <button
              type="button"
              onClick={() =>
                onUpdate({ mode: state.mode === 'AMBIENT' ? 'INTERACTIVE' : 'AMBIENT' })
              }
              className="text-[11px] font-medium text-amber-300 hover:text-amber-200"
            >
              {state.mode === 'AMBIENT' ? 'Voltar ao Interativo' : 'Testar AOD agora'}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
            {AOD_STYLE_OPTIONS.map((opt) => {
              const active = state.aodStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdate({ aodStyle: opt.id, mode: 'AMBIENT' })}
                  title={opt.desc}
                  aria-pressed={active}
                  className={`flex flex-col items-start rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                    active
                      ? 'border-amber-400/60 bg-amber-500/15 text-amber-100'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span className="text-xs font-medium">{opt.label}</span>
                  <span className="text-[10px] text-slate-400">{opt.desc}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
