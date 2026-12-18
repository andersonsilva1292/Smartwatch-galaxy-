export type WatchMode = 'INTERACTIVE' | 'AMBIENT';

export type WatchModelId =
  | 'ios-glass-weather'
  | 'avatar-astral'
  | 'scarlet-sorceress'
  | 'arcane-relic-3d';

export type SorceressSpellMode = 'AUTO' | 'CHAOS_CAST' | 'HEX_VORTEX' | 'ASTRAL_TRANCE';

export type ArcaneStyleMode = 'AUTO' | 'ASTROLABE' | 'SANCTUM';

export type VideoPresetId = 'avatar-singularidade' | 'custom-webp';

export type AvatarGestureId =
  | 'awakening'
  | 'vigilance'
  | 'energy_strike'
  | 'lotus_meditation'
  | 'orbital_vortex';

export type AvatarTriggerSource =
  | 'idle'
  | 'wake_aod'
  | 'watch_tap'
  | 'heart_tap'
  | 'steps_tap'
  | 'battery_tap'
  | 'heart_rate'
  | 'steps_goal'
  | 'battery_low'
  | 'gyro_tilt'
  | 'complication_action'
  | 'export_action'
  | 'manual';

export interface AvatarGestureResolution {
  gestureId: AvatarGestureId;
  label: string;
  reason: string;
  source: AvatarTriggerSource;
  startSec: number;
  endSec: number;
  thumbnailSec: number;
  playbackRate: number;
  objectPosition: string;
  auraColor: string;
  energyIntensity: number;
}

export type WeatherConditionId =
  | 'CLEAR'
  | 'PARTLY_CLOUDY'
  | 'DRIZZLE'
  | 'RAIN'
  | 'STORM'
  | 'THUNDERSTORM'
  | 'FOG'
  | 'WINDY';

export type SkyTimeOfDayMode = 'AUTO' | 'DAY' | 'NIGHT';

export type MoonPhaseId =
  | 'AUTO'
  | 'NEW'
  | 'WAXING_CRESCENT'
  | 'FIRST_QUARTER'
  | 'WAXING_GIBBOUS'
  | 'FULL'
  | 'WANING_GIBBOUS'
  | 'LAST_QUARTER'
  | 'WANING_CRESCENT';

export type ComplicationType = 'SHORT_TEXT' | 'RANGED_VALUE';

export type ComplicationProviderId =
  | 'NEXT_EVENT'
  | 'UV_INDEX'
  | 'VO2_MAX'
  | 'WORLD_CLOCK'
  | 'STOPWATCH'
  | 'EMPTY';

export type AccentThemeId = 'sky-cyan' | 'emerald-vital' | 'amber-chrono' | 'crimson-sport';

export type AodStyleId = 'karma-eclipse' | 'orbital-ring' | 'amoled-minimal';

export interface VideoAssetConfig {
  presetId: VideoPresetId;
  customFileName: string | null;
  customPreviewUrl: string | null;
  customFileSizeBytes: number;
  frameCount: number;
  fps: number;
  width: number;
  height: number;
  avatarSyncEnabled: boolean;
  manualGesture: AvatarGestureId;
}

export interface WatchSensorState {
  watchModel: WatchModelId;
  mode: WatchMode;
  aodStyle: AodStyleId;
  timeOverrideEnabled: boolean;
  customTime: string; // HH:mm:ss
  gyroAngleX: number; // -60 to +60 input (clamped to -45..+45 in WFF)
  gyroAngleY: number; // -60 to +60 input (clamped to -45..+45 in WFF)
  heartRate: number; // raw float e.g. 74.6 -> round() = 75
  stepCount: number;
  stepGoal: number;
  batteryPercent: number;
  forceBatteryLow: boolean;
  weatherAvailable: boolean;
  weatherTempC: number;
  weatherCondition: WeatherConditionId;
  skyTimeOfDay: SkyTimeOfDayMode;
  moonPhase: MoonPhaseId;
  complicationType: ComplicationType;
  complicationProvider: ComplicationProviderId;
  accentTheme: AccentThemeId;
  showStepArc: boolean;
  sorceressSpell: SorceressSpellMode;
  arcaneStyle: ArcaneStyleMode;
  playStoreSafeExport: boolean;
  video: VideoAssetConfig;
  packageName: string;
  watchFaceName: string;
  targetSdk: number;
}

export interface MemoryBudgetReport {
  interactiveRamMb: number;
  interactiveLimitMb: number;
  interactiveWithinBudget: boolean;
  ambientRamMb: number;
  ambientLimitMb: number;
  ambientWithinBudget: boolean;
  xmlSizeBytes: number;
  xmlLimitBytes: number;
  xmlWithinBudget: boolean;
  videoFrameBufferMb: number;
  uiTextureLayersMb: number;
}

export interface ComplianceCheckItem {
  id: string;
  code: string;
  title: string;
  description: string;
  passed: boolean;
  detail: string;
}
