import type {
  AccentThemeId,
  ComplianceCheckItem,
  MemoryBudgetReport,
  MoonPhaseId,
  SkyTimeOfDayMode,
  WatchSensorState,
  WeatherConditionId,
} from '../types/wff';

export const WATCH_CANVAS_SIZE = 450;
export const GYRO_CLAMP_DEG = 45;
export const BG_PARALLAX_MAX_PX = 8;
export const FG_PARALLAX_MAX_PX = 16;
export const INTERACTIVE_RAM_LIMIT_MB = 100;
export const AMBIENT_RAM_LIMIT_MB = 10;
export const XML_SIZE_LIMIT_BYTES = 10 * 1024 * 1024; // 10 MB (WO-G11)

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

/**
 * RF02: Computes parallax offset in pixels using WFF clamp([ACCELEROMETER_ANGLE_*], -45, 45).
 * Ensures the element displacement never exceeds maxDisplacementPx even on extreme wrist tilts.
 */
export function computeParallaxOffset(
  angleDeg: number,
  maxDisplacementPx: number,
  clampDeg: number = GYRO_CLAMP_DEG
): number {
  const clampedAngle = clamp(angleDeg, -clampDeg, clampDeg);
  const normalized = clampedAngle / clampDeg;
  const offset = normalized * maxDisplacementPx;
  return Math.round(offset * 100) / 100;
}

/**
 * RF02 / US02: Verifies that a layer of given bounds centered on the 450x450 circular watch
 * stays safely within clipping rules when offset by parallax.
 */
export function computeParallaxLayers(angleX: number, angleY: number) {
  return {
    clampedAngleX: clamp(angleX, -GYRO_CLAMP_DEG, GYRO_CLAMP_DEG),
    clampedAngleY: clamp(angleY, -GYRO_CLAMP_DEG, GYRO_CLAMP_DEG),
    backgroundX: computeParallaxOffset(angleX, BG_PARALLAX_MAX_PX),
    backgroundY: computeParallaxOffset(angleY, BG_PARALLAX_MAX_PX),
    foregroundX: computeParallaxOffset(angleX, FG_PARALLAX_MAX_PX),
    foregroundY: computeParallaxOffset(angleY, FG_PARALLAX_MAX_PX),
  };
}

/**
 * RF03: Computes rounded BPM integer matching WFF `round([HEART_RATE])`.
 */
export function formatHeartRate(bpm: number): number {
  return Math.round(clamp(bpm, 30, 220));
}

/**
 * RF03: Computes beat duration in milliseconds for continuous pulse animation.
 */
export function computeHeartPulseDurationMs(bpm: number): number {
  const safeBpm = formatHeartRate(bpm);
  return Math.round(60000 / safeBpm);
}

/**
 * RF03 / US03: Computes step goal percentage (0..100) and proportional arc sweep (0..360 deg).
 * E.g. 50% -> 180 deg of 360 deg.
 */
export function computeStepPercent(stepCount: number, stepGoal: number): number {
  if (stepGoal <= 0) return 0;
  return clamp((Math.max(0, stepCount) / stepGoal) * 100, 0, 100);
}

export function computeStepArcDegrees(stepPercent: number): number {
  const clamped = clamp(stepPercent, 0, 100);
  return Math.round((clamped / 100) * 360 * 100) / 100;
}

/**
 * RF04 / US04: Evaluates `[BATTERY_IS_LOW]`.
 * True when battery <= 15% or manually triggered via simulator override.
 */
export function isBatteryLow(batteryPercent: number, forceLow: boolean = false): boolean {
  if (forceLow) return true;
  return clamp(batteryPercent, 0, 100) <= 15;
}

export function getWeatherLabelPt(condition: WeatherConditionId): string {
  switch (condition) {
    case 'CLEAR':
      return 'Céu Limpo';
    case 'PARTLY_CLOUDY':
      return 'Parc. Nublado';
    case 'DRIZZLE':
      return 'Chuviscando';
    case 'RAIN':
      return 'Chovendo';
    case 'STORM':
      return 'Tempestade';
    case 'THUNDERSTORM':
      return 'Temp. c/ Raios';
    case 'FOG':
      return 'Neblina';
    case 'WINDY':
      return 'Ventania';
  }
}

const SYNODIC_MONTH_DAYS = 29.53058867;
const NEW_MOON_EPOCH_MS = Date.UTC(2000, 0, 6, 18, 14, 0);

export type ConcreteMoonPhaseId = Exclude<MoonPhaseId, 'AUTO'>;

export function computeSynodicMoonFraction(date: Date = new Date()): number {
  const daysSince = (date.getTime() - NEW_MOON_EPOCH_MS) / 86400000;
  const cycles = daysSince / SYNODIC_MONTH_DAYS;
  const frac = cycles - Math.floor(cycles);
  return frac < 0 ? frac + 1 : frac;
}

const CONCRETE_PHASE_FRACTIONS: Record<ConcreteMoonPhaseId, number> = {
  NEW: 0,
  WAXING_CRESCENT: 0.125,
  FIRST_QUARTER: 0.25,
  WAXING_GIBBOUS: 0.375,
  FULL: 0.5,
  WANING_GIBBOUS: 0.625,
  LAST_QUARTER: 0.75,
  WANING_CRESCENT: 0.875,
};

export function resolveMoonPhase(
  mode: MoonPhaseId,
  date: Date = new Date()
): { id: ConcreteMoonPhaseId; fraction: number; label: string; illuminationPct: number } {
  const fraction = mode === 'AUTO' ? computeSynodicMoonFraction(date) : CONCRETE_PHASE_FRACTIONS[mode];
  let id: ConcreteMoonPhaseId;
  if (mode !== 'AUTO') {
    id = mode;
  } else if (fraction < 0.0625 || fraction >= 0.9375) {
    id = 'NEW';
  } else if (fraction < 0.1875) {
    id = 'WAXING_CRESCENT';
  } else if (fraction < 0.3125) {
    id = 'FIRST_QUARTER';
  } else if (fraction < 0.4375) {
    id = 'WAXING_GIBBOUS';
  } else if (fraction < 0.5625) {
    id = 'FULL';
  } else if (fraction < 0.6875) {
    id = 'WANING_GIBBOUS';
  } else if (fraction < 0.8125) {
    id = 'LAST_QUARTER';
  } else {
    id = 'WANING_CRESCENT';
  }

  return {
    id,
    fraction,
    label: getMoonPhaseLabelPt(id),
    illuminationPct: Math.round(((1 - Math.cos(fraction * Math.PI * 2)) / 2) * 100),
  };
}

export function getMoonPhaseLabelPt(phase: ConcreteMoonPhaseId): string {
  switch (phase) {
    case 'NEW':
      return 'Lua Nova';
    case 'WAXING_CRESCENT':
      return 'Lua Crescente';
    case 'FIRST_QUARTER':
      return 'Quarto Crescente';
    case 'WAXING_GIBBOUS':
      return 'Gibosa Crescente';
    case 'FULL':
      return 'Lua Cheia';
    case 'WANING_GIBBOUS':
      return 'Gibosa Minguante';
    case 'LAST_QUARTER':
      return 'Quarto Minguante';
    case 'WANING_CRESCENT':
      return 'Lua Minguante';
  }
}

export function isNightSkyActive(hour24: number, skyTimeOfDay: SkyTimeOfDayMode): boolean {
  if (skyTimeOfDay === 'NIGHT') return true;
  if (skyTimeOfDay === 'DAY') return false;
  return hour24 >= 18 || hour24 < 6;
}

export function getAccentHex(theme: AccentThemeId): {
  primary: string;
  secondary: string;
  label: string;
} {
  switch (theme) {
    case 'sky-cyan':
      return { primary: '#38BDF8', secondary: '#0284C7', label: 'Azul Orbital' };
    case 'emerald-vital':
      return { primary: '#34D399', secondary: '#059669', label: 'Verde Vital' };
    case 'amber-chrono':
      return { primary: '#FBBF24', secondary: '#D97706', label: 'Âmbar Crono' };
    case 'crimson-sport':
      return { primary: '#FB7185', secondary: '#E11D48', label: 'Rubi Esporte' };
  }
}

/**
 * RNF01 & RNF02: Calculates uncompressed memory budget for Wear OS 5 WFF Watch Faces.
 * In WFF, animated WebP frames decoded into RGBA_8888 (4 bytes/pixel) in memory or GPU textures
 * count against the 100 MB Interactive ceiling, while Ambient mode hides video (alpha="0")
 * and retains only bitmap/vector font glyphs & crisp time layers (<= 10 MB ceiling).
 */
export function computeMemoryBudget(
  state: WatchSensorState,
  xmlContent: string
): MemoryBudgetReport {
  const xmlSizeBytes = new TextEncoder().encode(xmlContent).length;

  if (state.watchModel === 'ios-glass-weather') {
    const videoFrameBufferMb = 0.8; // Single active 450x450 photorealistic sky layer decoded in RAM
    const uiTextureLayersMb = 5.8;
    const interactiveRamMb = 6.6;
    const ambientRamMb = 2.2;

    return {
      interactiveRamMb,
      interactiveLimitMb: INTERACTIVE_RAM_LIMIT_MB,
      interactiveWithinBudget: interactiveRamMb <= INTERACTIVE_RAM_LIMIT_MB,
      ambientRamMb,
      ambientLimitMb: AMBIENT_RAM_LIMIT_MB,
      ambientWithinBudget: ambientRamMb <= AMBIENT_RAM_LIMIT_MB,
      xmlSizeBytes,
      xmlLimitBytes: XML_SIZE_LIMIT_BYTES,
      xmlWithinBudget: xmlSizeBytes <= XML_SIZE_LIMIT_BYTES,
      videoFrameBufferMb,
      uiTextureLayersMb,
    };
  }

  if (state.watchModel === 'scarlet-sorceress') {
    const videoFrameBufferMb = 2.4; // 3 expressive spell bitmaps + vector/particle chaos rings
    const uiTextureLayersMb = 6.0;
    const interactiveRamMb = 8.4;
    const ambientRamMb = 2.3;

    return {
      interactiveRamMb,
      interactiveLimitMb: INTERACTIVE_RAM_LIMIT_MB,
      interactiveWithinBudget: interactiveRamMb <= INTERACTIVE_RAM_LIMIT_MB,
      ambientRamMb,
      ambientLimitMb: AMBIENT_RAM_LIMIT_MB,
      ambientWithinBudget: ambientRamMb <= AMBIENT_RAM_LIMIT_MB,
      xmlSizeBytes,
      xmlLimitBytes: XML_SIZE_LIMIT_BYTES,
      xmlWithinBudget: xmlSizeBytes <= XML_SIZE_LIMIT_BYTES,
      videoFrameBufferMb,
      uiTextureLayersMb,
    };
  }

  if (state.watchModel === 'arcane-relic-3d') {
    const videoFrameBufferMb = 1.8; // 2 astrolabe/sanctum textures + 3D armillary vectors
    const uiTextureLayersMb = 6.0;
    const interactiveRamMb = 7.8;
    const ambientRamMb = 2.1;

    return {
      interactiveRamMb,
      interactiveLimitMb: INTERACTIVE_RAM_LIMIT_MB,
      interactiveWithinBudget: interactiveRamMb <= INTERACTIVE_RAM_LIMIT_MB,
      ambientRamMb,
      ambientLimitMb: AMBIENT_RAM_LIMIT_MB,
      ambientWithinBudget: ambientRamMb <= AMBIENT_RAM_LIMIT_MB,
      xmlSizeBytes,
      xmlLimitBytes: XML_SIZE_LIMIT_BYTES,
      xmlWithinBudget: xmlSizeBytes <= XML_SIZE_LIMIT_BYTES,
      videoFrameBufferMb,
      uiTextureLayersMb,
    };
  }

  const bytesPerPixel = 4; // RGBA_8888
  const w = clamp(state.video.width, 64, 1080);
  const h = clamp(state.video.height, 64, 1080);
  const frames = clamp(state.video.frameCount, 1, 240);

  // WFF keeps active animation frame buffers + thumbnail + double buffer
  const videoFrameBufferMb =
    Math.round(((w * h * bytesPerPixel * frames) / (1024 * 1024)) * 100) / 100;

  // Interactive UI textures (fonts, step arc surface, icons, complication slot buffer)
  const uiTextureLayersMb = 3.45;
  const interactiveRamMb =
    Math.round((videoFrameBufferMb + uiTextureLayersMb) * 100) / 100;

  // Ambient mode hides PartAnimatedImage (alpha="0") and continuous animations, keeping only time + essential vector/font cache
  const ambientRamMb = 2.85;

  return {
    interactiveRamMb,
    interactiveLimitMb: INTERACTIVE_RAM_LIMIT_MB,
    interactiveWithinBudget: interactiveRamMb <= INTERACTIVE_RAM_LIMIT_MB,
    ambientRamMb,
    ambientLimitMb: AMBIENT_RAM_LIMIT_MB,
    ambientWithinBudget: ambientRamMb <= AMBIENT_RAM_LIMIT_MB,
    xmlSizeBytes,
    xmlLimitBytes: XML_SIZE_LIMIT_BYTES,
    xmlWithinBudget: xmlSizeBytes <= XML_SIZE_LIMIT_BYTES,
    videoFrameBufferMb,
    uiTextureLayersMb,
  };
}

/**
 * Builds the real-time compliance audit list covering RF01-RF06 and RNF01-RNF04.
 */
export function evaluateComplianceChecks(
  state: WatchSensorState,
  budget: MemoryBudgetReport,
  xmlContent: string
): ComplianceCheckItem[] {
  const hasAnimatedWebp =
    xmlContent.includes('<PartAnimatedImage') &&
    xmlContent.includes('format="WEBP"') &&
    xmlContent.includes('play="ON_VISIBLE"') &&
    xmlContent.includes('<Thumbnail');

  const hasVectorWeatherEngine =
    xmlContent.includes('WeatherDynamicSkyLayer') &&
    xmlContent.includes('<LinearGradient');

  const hasGyroClamp =
    xmlContent.includes('<Gyro') &&
    xmlContent.includes('clamp([ACCELEROMETER_ANGLE_X], -45, 45)') &&
    xmlContent.includes('clamp([ACCELEROMETER_ANGLE_Y], -45, 45)');

  const hasHealthSensors =
    xmlContent.includes('round([HEART_RATE])') &&
    xmlContent.includes('[STEP_COUNT]') &&
    xmlContent.includes('[STEP_PERCENT]') &&
    xmlContent.includes('<Arc');

  const hasBatteryAndWeatherConditions =
    xmlContent.includes('[BATTERY_IS_LOW]') &&
    xmlContent.includes('[BATTERY_PERCENT]') &&
    xmlContent.includes('[WEATHER.IS_AVAILABLE]') &&
    xmlContent.includes('[WEATHER.TEMPERATURE]') &&
    xmlContent.includes('[WEATHER.TEMPERATURE_UNIT]') &&
    xmlContent.includes('[WEATHER.CONDITION_NAME]');

  const hasComplication =
    xmlContent.includes('<ComplicationSlot') &&
    xmlContent.includes('SHORT_TEXT') &&
    xmlContent.includes('RANGED_VALUE');

  const hasAmbientVariant =
    xmlContent.includes('<Variant mode="AMBIENT" target="alpha" value="0"') &&
    budget.ambientWithinBudget;

  const validPackageName = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(state.packageName.trim());

  const hasSorceressMagicEngine =
    xmlContent.includes('ScarletSorceressMagicLayer') &&
    xmlContent.includes('sorceress_chaos_cast');

  const hasArcaneRelicEngine =
    xmlContent.includes('ArcaneRelic3DLayer') &&
    xmlContent.includes('arcane_astrolabe_gold');

  const isWeatherModel = state.watchModel === 'ios-glass-weather';
  const isSorceressModel = state.watchModel === 'scarlet-sorceress';
  const isArcaneModel = state.watchModel === 'arcane-relic-3d';

  return [
    {
      id: 'rf01',
      code: 'RF01',
      title: isWeatherModel
        ? 'Motor Realista de Clima Dinâmico + Crystal Glass AMOLED'
        : isSorceressModel
        ? 'Motor Escarlate 3D com Magia Reativa a Sensores'
        : isArcaneModel
        ? 'Motor 3D Astrolábio & Relíquia Arcana AMOLED'
        : 'Fundo em Animated WebP com Thumbnail',
      description: isWeatherModel
        ? 'Céu fotorrealista + partículas/gradientes WFF sem vídeos pesados, controlado por [WEATHER.CONDITION_NAME].'
        : isSorceressModel
        ? 'Camadas de magia rúnica escarlate em tempo real com 3 estados reativos a batimentos, passos e giroscópio.'
        : isArcaneModel
        ? 'Astrolábio mecânico 3D + esferas armilares giratórias, ponteiros híbridos e alternância dia/noite AMOLED.'
        : '<PartAnimatedImage format="WEBP"> controlado por AnimationController (ON_VISIBLE) e <Thumbnail /> estático.',
      passed: isWeatherModel
        ? hasVectorWeatherEngine
        : isSorceressModel
        ? hasSorceressMagicEngine
        : isArcaneModel
        ? hasArcaneRelicEngine
        : state.playStoreSafeExport || hasAnimatedWebp,
      detail: isWeatherModel
        ? '6 céus reais + Crystal Glass · ~6.6 MB RAM'
        : isSorceressModel
        ? '3 posturas + anéis hex 3D · ~8.4 MB RAM'
        : isArcaneModel
        ? 'Astrolábio & Portal 3D · ~7.8 MB RAM'
        : `${state.video.width}×${state.video.height}px · ${state.video.frameCount} frames @ ${state.video.fps} fps`,
    },
    {
      id: 'rf02',
      code: 'RF02',
      title: 'Parallax 3D via Giroscópio com Clamp ±45°',
      description:
        'Camada de fundo (±8 px) e primeiro plano (±16 px) limitadas por clamp([ACCELEROMETER_ANGLE_X/Y], -45, 45).',
      passed: hasGyroClamp,
      detail: 'Deslocamento diferencial 1:2 dentro da tela 450×450',
    },
    {
      id: 'rf03',
      code: 'RF03',
      title: 'Sensores de Saúde (BPM Pulsante & Arco de Passos)',
      description:
        'round([HEART_RATE]) com animação contínua de escala e <Arc> proporcional a [STEP_PERCENT].',
      passed: hasHealthSensors,
      detail: `BPM: ${formatHeartRate(state.heartRate)} · Passos: ${state.stepCount.toLocaleString('pt-BR')}`,
    },
    {
      id: 'rf04-05',
      code: 'RF04 / RF05',
      title: 'Alertas de Bateria e Clima Condicional',
      description:
        'Alerta vermelho em [BATTERY_IS_LOW] e exibição de clima protegida por [WEATHER.IS_AVAILABLE].',
      passed: hasBatteryAndWeatherConditions,
      detail: state.weatherAvailable
        ? `Clima ativo (${state.weatherTempC}°C)`
        : 'Clima oculto sem erro "0°C"',
    },
    {
      id: 'rf06',
      code: 'RF06',
      title: 'Personalização via ComplicationSlot',
      description:
        'Slot editável suportando SHORT_TEXT e RANGED_VALUE diretamente no relógio ou Galaxy Wearable.',
      passed: hasComplication,
      detail: `Slot 0 (${state.complicationType})`,
    },
    {
      id: 'rnf01',
      code: 'RNF01',
      title: 'Orçamento de RAM (≤ 100 MB Interativo / ≤ 10 MB Ambient)',
      description:
        'Memória descomprimida de buffers de vídeo WebP e camadas UI dentro dos limites do Wear OS 5.',
      passed: budget.interactiveWithinBudget && budget.ambientWithinBudget,
      detail: `Interativo: ${budget.interactiveRamMb.toFixed(1)} MB · Ambient: ${budget.ambientRamMb.toFixed(1)} MB`,
    },
    {
      id: 'rnf02',
      code: 'RNF02',
      title: 'Tamanho do XML watchface.xml (≤ 10 MB · WO-G11)',
      description: 'Arquivo declarativo enxuto para validação no Google Play.',
      passed: budget.xmlWithinBudget,
      detail: `${(budget.xmlSizeBytes / 1024).toFixed(2)} KB de 10.240 KB`,
    },
    {
      id: 'rnf03-04',
      code: 'RNF03 / RNF04',
      title: 'Modo Ambient (AOD) & Pacote sem Código (hasCode="false")',
      description:
        'Vídeo ocultado em mode="AMBIENT" (alpha="0"), android:hasCode="false", targetSdk >= 34 e ícone WO-G4.',
      passed: hasAmbientVariant && state.targetSdk >= 34 && validPackageName,
      detail: validPackageName
        ? `targetSdk ${state.targetSdk} · android:hasCode="false"`
        : 'package inválido (use ex: com.empresa.watchface)',
    },
  ];
}
