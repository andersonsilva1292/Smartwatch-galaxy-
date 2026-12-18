import type { ChangeEvent } from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudLightning,
  CloudRain,
  Moon,
  Sparkles,
  Sun,
  Upload,
  Zap,
} from 'lucide-react';
import type {
  AccentThemeId,
  AodStyleId,
  AvatarGestureId,
  AvatarGestureResolution,
  ComplicationProviderId,
  ComplicationType,
  MoonPhaseId,
  SkyTimeOfDayMode,
  SorceressSpellMode,
  ArcaneStyleMode,
  WatchModelId,
  WatchSensorState,
  WeatherConditionId,
} from '../types/wff';
import { AVATAR_GESTURE_SEGMENTS } from '../utils/avatarGestureEngine';
import {
  computeParallaxLayers,
  computeStepPercent,
  formatHeartRate,
  isBatteryLow,
  resolveMoonPhase,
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
  { id: 'karma-eclipse', label: 'Eclipse Astral', desc: 'Coroa vetorial · ~11% OPR' },
  { id: 'orbital-ring', label: 'Anel Singularidade', desc: 'Anéis cósmicos · ~8% OPR' },
  { id: 'amoled-minimal', label: 'Puro AMOLED', desc: 'Economia máxima · ~5% OPR' },
];

const MODEL_OPTIONS: { id: WatchModelId; label: string; desc: string }[] = [
  { id: 'ios-glass-weather', label: 'Modelo 1 · Clima Glass', desc: 'Dia/Noite + Lua 3D · ~6.6 MB' },
  { id: 'avatar-astral', label: 'Modelo 2 · Avatar Astral', desc: 'Gestos em WebP · ~40.6 MB' },
  { id: 'scarlet-sorceress', label: 'Modelo 3 · Feiticeira Caos', desc: 'Magia Escarlate 3D · ~8.4 MB' },
  { id: 'arcane-relic-3d', label: 'Modelo 4 · Relíquia Arcana 3D', desc: 'Astrolábio + Ponteiros 3D · ~7.8 MB' },
];

const ARCANE_STYLE_OPTIONS: { id: ArcaneStyleMode; label: string; hint: string }[] = [
  { id: 'AUTO', label: 'Automático (Dia/Noite & Pulso)', hint: 'Astrolábio de dia · Portal à noite/cardio' },
  { id: 'ASTROLABE', label: 'Astrolábio Tourbillon 3D', hint: 'Engrenagens ouro 24k e esferas armilares' },
  { id: 'SANCTUM', label: 'Portal Esmeralda 3D', hint: 'Runas esmeralda-ouro e pó cósmico 3D' },
];

const SORCERESS_SPELLS: { id: SorceressSpellMode; label: string; hint: string }[] = [
  { id: 'AUTO', label: 'Automático (Sensores)', hint: 'Muda com BPM, passos e pulso' },
  { id: 'CHAOS_CAST', label: 'Magia do Caos', hint: 'Esferas escarlates nas mãos' },
  { id: 'HEX_VORTEX', label: 'Vórtice Escarlate', hint: 'Mandalas e tempestade de caos' },
  { id: 'ASTRAL_TRANCE', label: 'Transe Astral', hint: 'Meditação com brasas rubi' },
];

const WEATHER_STATES: { id: WeatherConditionId; label: string; hint: string }[] = [
  { id: 'CLEAR', label: 'Céu Limpo', hint: 'Sol / Estrelado + Lua' },
  { id: 'PARTLY_CLOUDY', label: 'Nublado', hint: 'Nuvens 3D em parallax' },
  { id: 'DRIZZLE', label: 'Chuviscando', hint: 'Garoa + gotas na tela' },
  { id: 'RAIN', label: 'Chovendo', hint: 'Chuva + gotas escorrendo' },
  { id: 'STORM', label: 'Tempestade', hint: 'Nuvens densas + vento' },
  { id: 'THUNDERSTORM', label: 'Temp. c/ Raios', hint: 'Raios + flash no vidro' },
];

const SKY_TIME_OPTIONS: { id: SkyTimeOfDayMode; label: string }[] = [
  { id: 'AUTO', label: 'Automático (18h–6h)' },
  { id: 'DAY', label: 'Dia (Sol)' },
  { id: 'NIGHT', label: 'Noite Estrelada' },
];

const MOON_PHASE_OPTIONS: { id: MoonPhaseId; label: string }[] = [
  { id: 'AUTO', label: 'Automática (Data Real)' },
  { id: 'NEW', label: 'Lua Nova (0%)' },
  { id: 'WAXING_CRESCENT', label: 'Lua Crescente' },
  { id: 'FIRST_QUARTER', label: 'Quarto Crescente' },
  { id: 'WAXING_GIBBOUS', label: 'Gibosa Crescente' },
  { id: 'FULL', label: 'Lua Cheia (100%)' },
  { id: 'WANING_GIBBOUS', label: 'Gibosa Minguante' },
  { id: 'LAST_QUARTER', label: 'Quarto Minguante' },
  { id: 'WANING_CRESCENT', label: 'Lua Minguante' },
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
      {/* Section 1: Watch Face Model Selector & Weather / Avatar Controls */}
      <div className="p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-slate-100 sm:text-base">
                01. Modelo do Mostrador & Cena Dinâmica
              </h3>
              <span className="font-mono text-xs text-slate-400">
                {state.watchModel === 'ios-glass-weather'
                  ? 'Clima 3D ~6.6 MB'
                  : state.watchModel === 'scarlet-sorceress'
                  ? 'Magia 3D ~8.4 MB'
                  : state.watchModel === 'arcane-relic-3d'
                  ? 'Relíquia 3D ~7.8 MB'
                  : 'WebP ~40.6 MB'}
              </span>
            </div>

            {/* Model Selector (2x2 Quartet Grid) */}
            <div className="mb-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {MODEL_OPTIONS.map((opt) => {
                const active = state.watchModel === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate({ watchModel: opt.id, mode: 'INTERACTIVE' })}
                    aria-pressed={active}
                    data-testid={`select-model-${opt.id}`}
                    className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-sky-400/75 bg-sky-500/15 text-white'
                        : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-xs font-semibold">{opt.label}</span>
                    <span className="text-[11px] text-slate-400">{opt.desc}</span>
                  </button>
                );
              })}
            </div>

            {state.watchModel === 'ios-glass-weather' ? (
              <div className="space-y-3">
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-200">
                      Preview dos 6 Estados Animados do Céu (Crystal Glass + AMOLED)
                    </span>
                    <span className="font-mono text-[11px] text-sky-300">
                      [WEATHER.CONDITION_NAME]
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {WEATHER_STATES.map((item) => {
                      const active = state.weatherAvailable && state.weatherCondition === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            onUpdate({
                              mode: 'INTERACTIVE',
                              weatherAvailable: true,
                              weatherCondition: item.id,
                            })
                          }
                          aria-pressed={active}
                          data-testid={`weather-preset-${item.id}`}
                          className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-colors ${
                            active
                              ? 'border-sky-400/75 bg-sky-500/20 text-white'
                              : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:text-white'
                          }`}
                        >
                          <span className="shrink-0">
                            {item.id === 'CLEAR' && <Sun className="h-4 w-4 text-amber-300" aria-hidden="true" />}
                            {item.id === 'PARTLY_CLOUDY' && <Cloud className="h-4 w-4 text-slate-200" aria-hidden="true" />}
                            {item.id === 'DRIZZLE' && <CloudDrizzle className="h-4 w-4 text-sky-200" aria-hidden="true" />}
                            {item.id === 'RAIN' && <CloudRain className="h-4 w-4 text-sky-400" aria-hidden="true" />}
                            {item.id === 'STORM' && <CloudLightning className="h-4 w-4 text-indigo-300" aria-hidden="true" />}
                            {item.id === 'THUNDERSTORM' && <Zap className="h-4 w-4 text-amber-300" aria-hidden="true" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-medium">{item.label}</span>
                            <span className="block truncate text-[10px] text-slate-400">{item.hint}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Day / Night Starry Sky & Astronomical Moon Phase Controls */}
                <div className="rounded-xl border border-slate-800/90 bg-slate-900/50 p-3">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
                      <Sparkles className="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
                      Ciclo Dia / Noite Estrelada & Fases da Lua
                    </span>
                    <span className="font-mono text-[11px] text-indigo-300">
                      {resolveMoonPhase(state.moonPhase).label} ·{' '}
                      {resolveMoonPhase(state.moonPhase).illuminationPct}%
                    </span>
                  </div>

                  <div className="mb-2.5 grid grid-cols-3 gap-1.5">
                    {SKY_TIME_OPTIONS.map((tOpt) => {
                      const active = state.skyTimeOfDay === tOpt.id;
                      return (
                        <button
                          key={tOpt.id}
                          type="button"
                          onClick={() => onUpdate({ mode: 'INTERACTIVE', skyTimeOfDay: tOpt.id })}
                          aria-pressed={active}
                          data-testid={`sky-time-${tOpt.id}`}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                            active
                              ? 'border-indigo-400/75 bg-indigo-500/20 text-white'
                              : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          {tOpt.id === 'DAY' && <Sun className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />}
                          {tOpt.id === 'NIGHT' && <Moon className="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />}
                          <span className="truncate">{tOpt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <label className="flex items-center justify-between gap-2 text-xs text-slate-300">
                    <span className="shrink-0">Fase da Lua (preview):</span>
                    <select
                      value={state.moonPhase}
                      onChange={(e) =>
                        onUpdate({
                          mode: 'INTERACTIVE',
                          skyTimeOfDay: 'NIGHT',
                          moonPhase: e.target.value as MoonPhaseId,
                        })
                      }
                      aria-label="Selecionar fase da Lua"
                      data-testid="select-moon-phase"
                      className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-indigo-400 focus:outline-none"
                    >
                      {MOON_PHASE_OPTIONS.map((mp) => (
                        <option key={mp.id} value={mp.id}>
                          {mp.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            ) : state.watchModel === 'scarlet-sorceress' ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-200">
                    Postura & Conjuração Escarlate (Magia 3D em #000000 AMOLED)
                  </span>
                  <span className="font-mono text-[11px] text-rose-300">
                    [HEART_RATE] · [GYRO]
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {SORCERESS_SPELLS.map((sp) => {
                    const active = state.sorceressSpell === sp.id;
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => onUpdate({ mode: 'INTERACTIVE', sorceressSpell: sp.id })}
                        aria-pressed={active}
                        data-testid={`sorceress-spell-${sp.id}`}
                        className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors ${
                          active
                            ? 'border-rose-400/75 bg-rose-500/20 text-white'
                            : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:text-white'
                        }`}
                      >
                        <span className="text-xs font-semibold">{sp.label}</span>
                        <span className="text-[10px] text-slate-400">{sp.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : state.watchModel === 'arcane-relic-3d' ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-200">
                    Modo 3D da Relíquia Arcana (Esfera Armilar & Ponteiros com Sombra)
                  </span>
                  <span className="font-mono text-[11px] text-amber-300">
                    [GYRO] · [HOUR_0_23]
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {ARCANE_STYLE_OPTIONS.map((ar) => {
                    const active = state.arcaneStyle === ar.id;
                    return (
                      <button
                        key={ar.id}
                        type="button"
                        onClick={() => onUpdate({ mode: 'INTERACTIVE', arcaneStyle: ar.id })}
                        aria-pressed={active}
                        data-testid={`arcane-style-${ar.id}`}
                        className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors ${
                          active
                            ? 'border-amber-400/75 bg-amber-500/20 text-white'
                            : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:text-white'
                        }`}
                      >
                        <span className="text-xs font-semibold">{ar.label}</span>
                        <span className="text-[10px] text-slate-400">{ar.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              {state.video.presetId === 'custom-webp' ? (
                <button
                  type="button"
                  onClick={restoreAvatarPreset}
                  className="text-xs font-medium text-sky-400 hover:text-sky-300"
                >
                  Restaurar Avatar
                </button>
              ) : (
                <span className="text-xs text-slate-400">Animated WebP com Thumbnail</span>
              )}
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {AVATAR_GESTURE_SEGMENTS[avatarGesture.gestureId].shortDesc}
              </span>
            </div>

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
              <span className="mr-1 inline-flex items-center gap-1 text-[11px] text-slate-400">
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
        )}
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
              <option value="CLEAR">Céu Limpo / Ensolarado</option>
              <option value="PARTLY_CLOUDY">Nublado / Parc. Nublado</option>
              <option value="DRIZZLE">Chuviscando / Garoa</option>
              <option value="RAIN">Chovendo</option>
              <option value="STORM">Tempestade</option>
              <option value="THUNDERSTORM">Tempestade com Raios</option>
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

        {/* Toggle do Círculo Azul de Passos na Borda */}
        <label className="mt-2.5 flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-200 transition-colors hover:border-slate-700">
          <div>
            <span className="block font-medium text-slate-100">
              Círculo Azul de Passos (Borda Externa)
            </span>
            <span className="block text-[11px] text-slate-400">
              Exibe ou oculta o anel de meta diária na borda sem invadir bateria e clima
            </span>
          </div>
          <input
            type="checkbox"
            checked={state.showStepArc}
            onChange={(e) => onUpdate({ showStepArc: e.target.checked })}
            className="h-4 w-4 shrink-0 rounded border-slate-600 bg-slate-800 accent-sky-500"
          />
        </label>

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
