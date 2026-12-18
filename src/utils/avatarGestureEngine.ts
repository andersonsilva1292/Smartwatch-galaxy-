import type {
  AvatarGestureId,
  AvatarGestureResolution,
  AvatarTriggerSource,
  WatchSensorState,
} from '../types/wff';
import { clamp, computeStepPercent, formatHeartRate, isBatteryLow } from './wffMath';

export const AVATAR_VIDEO_SRC =
  '/assets/aistudio/dark-star-karma-watch-stream.mp4';

export const AVATAR_POSTER_SRC =
  '/assets/aistudio/dark-star-karma-poster.jpg';

export interface AvatarGestureSegment {
  id: AvatarGestureId;
  label: string;
  shortDesc: string;
  startSec: number;
  endSec: number;
  thumbnailSec: number;
  objectPosition: string;
  auraColor: string;
  energyIntensity: number;
}

export const AVATAR_GESTURE_SEGMENTS: Record<AvatarGestureId, AvatarGestureSegment> = {
  awakening: {
    id: 'awakening',
    label: 'Despertar Cósmico',
    shortDesc: 'Eclipse da singularidade e entrada energética',
    startSec: 0.0,
    endSec: 7.4,
    thumbnailSec: 3.4,
    objectPosition: '50% 42%',
    auraColor: '#e879f9',
    energyIntensity: 0.9,
  },
  vigilance: {
    id: 'vigilance',
    label: 'Vigília Estelar',
    shortDesc: 'Levitação equilibrada com halo de energia orbital',
    startSec: 7.8,
    endSec: 11.8,
    thumbnailSec: 9.5,
    objectPosition: '94% 36%',
    auraColor: '#38bdf8',
    energyIntensity: 0.4,
  },
  energy_strike: {
    id: 'energy_strike',
    label: 'Golpe de Energia',
    shortDesc: 'Giro dinâmico e disparo direcional sincronizado',
    startSec: 12.0,
    endSec: 17.5,
    thumbnailSec: 13.5,
    objectPosition: '94% 36%',
    auraColor: '#f43f5e',
    energyIntensity: 0.85,
  },
  lotus_meditation: {
    id: 'lotus_meditation',
    label: 'Meditação de Lótus',
    shortDesc: 'Postura em lótus flutuante para pulso calmo',
    startSec: 18.0,
    endSec: 29.8,
    thumbnailSec: 24.0,
    objectPosition: '91% 34%',
    auraColor: '#a855f7',
    energyIntensity: 0.55,
  },
  orbital_vortex: {
    id: 'orbital_vortex',
    label: 'Vórtice Orbital 360°',
    shortDesc: 'Rotação completa 360° com descarga cósmica máxima',
    startSec: 33.5,
    endSec: 43.0,
    thumbnailSec: 36.5,
    objectPosition: '94% 36%',
    auraColor: '#fb7185',
    energyIntensity: 1.0,
  },
};

export interface ActiveActionPulse {
  source: Exclude<
    AvatarTriggerSource,
    'idle' | 'heart_rate' | 'steps_goal' | 'battery_low' | 'manual'
  >;
  gestureId: AvatarGestureId;
  reason: string;
  expiresAtMs: number;
}

/**
 * Computes video playback speed proportional to heart rate so the avatar energy
 * visibly accelerates when BPM climbs and breathes calmly at resting BPM.
 */
export function computeAvatarPlaybackRate(heartRate: number): number {
  const bpm = formatHeartRate(heartRate);
  const rate = 0.85 + ((bpm - 50) / 135) * 0.65;
  return Math.round(clamp(rate, 0.85, 1.5) * 100) / 100;
}

function buildResolution(
  seg: AvatarGestureSegment,
  source: AvatarTriggerSource,
  reason: string,
  playbackRate: number
): AvatarGestureResolution {
  return {
    gestureId: seg.id,
    label: seg.label,
    reason,
    source,
    startSec: seg.startSec,
    endSec: seg.endSec,
    thumbnailSec: seg.thumbnailSec,
    playbackRate,
    objectPosition: seg.objectPosition,
    auraColor: seg.auraColor,
    energyIntensity: seg.energyIntensity,
  };
}

/**
 * Resolves which gesture sequence of the Singularidade Astral avatar should be active,
 * honoring manual mode, critical low battery, interactive action bursts, biometric zones,
 * step milestones, resting meditation, and gyro tilt.
 */
export function resolveAvatarGesture(
  state: WatchSensorState,
  actionPulse: ActiveActionPulse | null,
  nowMs: number = Date.now()
): AvatarGestureResolution {
  const playbackRate = computeAvatarPlaybackRate(state.heartRate);

  if (!state.video.avatarSyncEnabled) {
    const seg = AVATAR_GESTURE_SEGMENTS[state.video.manualGesture] ?? AVATAR_GESTURE_SEGMENTS.vigilance;
    return buildResolution(seg, 'manual', 'Seleção manual de gesto', playbackRate);
  }

  // 1. Critical battery alert ([BATTERY_IS_LOW]) overrides to high-energy Vortex alert
  if (isBatteryLow(state.batteryPercent, state.forceBatteryLow)) {
    return buildResolution(
      AVATAR_GESTURE_SEGMENTS.orbital_vortex,
      'battery_low',
      `Alerta [BATTERY_IS_LOW] (${state.batteryPercent}%)`,
      1.25
    );
  }

  // 2. Active user-triggered interaction burst (wake AOD, watch tap, complication tap, export, telemetry tap)
  if (actionPulse && actionPulse.expiresAtMs > nowMs) {
    const seg = AVATAR_GESTURE_SEGMENTS[actionPulse.gestureId] ?? AVATAR_GESTURE_SEGMENTS.energy_strike;
    return buildResolution(
      seg,
      actionPulse.source,
      actionPulse.reason,
      Math.max(playbackRate, 1.05)
    );
  }

  // 3. Peak heart rate (>= 135 BPM) triggers Orbital Vortex 360°
  const bpm = formatHeartRate(state.heartRate);
  if (bpm >= 135) {
    return buildResolution(
      AVATAR_GESTURE_SEGMENTS.orbital_vortex,
      'heart_rate',
      `Zona intensa (${bpm} BPM)`,
      playbackRate
    );
  }

  // 4. Step goal milestone (>= 75%) triggers Orbital Vortex 360°
  const stepPct = computeStepPercent(state.stepCount, state.stepGoal);
  if (stepPct >= 75) {
    return buildResolution(
      AVATAR_GESTURE_SEGMENTS.orbital_vortex,
      'steps_goal',
      `Meta de passos em ${Math.round(stepPct)}%`,
      playbackRate
    );
  }

  // 5. Elevated heart rate (>= 95 BPM) triggers Energy Strike
  if (bpm >= 95) {
    return buildResolution(
      AVATAR_GESTURE_SEGMENTS.energy_strike,
      'heart_rate',
      `Pulso ativo (${bpm} BPM)`,
      playbackRate
    );
  }

  // 6. Strong wrist tilt (|angle| >= 25 deg) triggers Energy Strike
  if (Math.abs(state.gyroAngleX) >= 25 || Math.abs(state.gyroAngleY) >= 25) {
    return buildResolution(
      AVATAR_GESTURE_SEGMENTS.energy_strike,
      'gyro_tilt',
      'Inclinação acentuada do giroscópio',
      playbackRate
    );
  }

  // 7. Deep resting BPM (<= 64 BPM) enters Lotus Meditation
  if (bpm <= 64) {
    return buildResolution(
      AVATAR_GESTURE_SEGMENTS.lotus_meditation,
      'heart_rate',
      `Foco sereno (${bpm} BPM)`,
      0.9
    );
  }

  // 8. Default balanced stance
  return buildResolution(
    AVATAR_GESTURE_SEGMENTS.vigilance,
    'idle',
    `Repouso estável (${bpm} BPM)`,
    playbackRate
  );
}
