import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AVATAR_GESTURE_SEGMENTS,
  AVATAR_VIDEO_SRC,
  computeAvatarPlaybackRate,
  resolveAvatarGesture,
  type ActiveActionPulse,
} from './avatarGestureEngine';
import type { WatchSensorState } from '../types/wff';

const BASE_STATE: WatchSensorState = {
  watchModel: 'avatar-astral',
  mode: 'INTERACTIVE',
  aodStyle: 'karma-eclipse',
  timeOverrideEnabled: false,
  customTime: '10:08:32',
  gyroAngleX: 10,
  gyroAngleY: -5,
  heartRate: 72,
  stepCount: 4000,
  stepGoal: 10000,
  showStepArc: true,
  batteryPercent: 80,
  forceBatteryLow: false,
  weatherAvailable: true,
  weatherTempC: 24,
  weatherCondition: 'CLEAR',
  skyTimeOfDay: 'AUTO',
  moonPhase: 'AUTO',
  complicationType: 'SHORT_TEXT',
  complicationProvider: 'NEXT_EVENT',
  accentTheme: 'sky-cyan',
  sorceressSpell: 'AUTO',
  arcaneStyle: 'AUTO',
  video: {
    presetId: 'avatar-singularidade',
    customFileName: null,
    customPreviewUrl: null,
    customFileSizeBytes: 0,
    frameCount: 48,
    fps: 24,
    width: 450,
    height: 450,
    avatarSyncEnabled: true,
    manualGesture: 'vigilance',
  },
  packageName: 'com.watchstudio.gw7.dynamic',
  watchFaceName: 'Nebula Pulse Trio',
  targetSdk: 35,
  playStoreSafeExport: false,
};

test('Avatar uses cosmic singularity 46s asset and defaults to vigilance at normal resting BPM', () => {
  assert.ok(AVATAR_VIDEO_SRC.includes('dark-star-karma'));
  const res = resolveAvatarGesture(BASE_STATE, null, 1000);
  assert.equal(res.gestureId, 'vigilance');
  assert.equal(res.startSec, AVATAR_GESTURE_SEGMENTS.vigilance.startSec);
  assert.ok(computeAvatarPlaybackRate(150) > computeAvatarPlaybackRate(60));
});

test('BPM zones trigger lotus_meditation (<=64), energy_strike (95-134), and orbital_vortex (>=135)', () => {
  const calm = resolveAvatarGesture({ ...BASE_STATE, heartRate: 58 }, null, 1000);
  assert.equal(calm.gestureId, 'lotus_meditation');
  assert.equal(calm.source, 'heart_rate');

  const active = resolveAvatarGesture({ ...BASE_STATE, heartRate: 112 }, null, 1000);
  assert.equal(active.gestureId, 'energy_strike');
  assert.equal(active.source, 'heart_rate');

  const intense = resolveAvatarGesture({ ...BASE_STATE, heartRate: 145 }, null, 1000);
  assert.equal(intense.gestureId, 'orbital_vortex');
  assert.equal(intense.source, 'heart_rate');
});

test('Low battery overrides normal sensors with orbital_vortex alert', () => {
  const low = resolveAvatarGesture({ ...BASE_STATE, batteryPercent: 12 }, null, 1000);
  assert.equal(low.gestureId, 'orbital_vortex');
  assert.equal(low.source, 'battery_low');
});

test('Step goal >= 75% triggers orbital_vortex and strong gyro tilt triggers energy_strike', () => {
  const stepsHigh = resolveAvatarGesture({ ...BASE_STATE, stepCount: 8000 }, null, 1000);
  assert.equal(stepsHigh.gestureId, 'orbital_vortex');
  assert.equal(stepsHigh.source, 'steps_goal');

  const tilted = resolveAvatarGesture({ ...BASE_STATE, gyroAngleX: 36 }, null, 1000);
  assert.equal(tilted.gestureId, 'energy_strike');
  assert.equal(tilted.source, 'gyro_tilt');
});

test('Interactive pulses (wake AOD -> awakening, watch tap -> energy_strike) honor expiration and manual override', () => {
  const wakePulse: ActiveActionPulse = {
    source: 'wake_aod',
    gestureId: 'awakening',
    reason: 'Despertar da tela',
    expiresAtMs: 5000,
  };
  const duringPulse = resolveAvatarGesture(BASE_STATE, wakePulse, 2000);
  assert.equal(duringPulse.gestureId, 'awakening');
  assert.equal(duringPulse.source, 'wake_aod');

  const afterPulse = resolveAvatarGesture(BASE_STATE, wakePulse, 6000);
  assert.equal(afterPulse.gestureId, 'vigilance');

  const manual = resolveAvatarGesture(
    {
      ...BASE_STATE,
      video: { ...BASE_STATE.video, avatarSyncEnabled: false, manualGesture: 'lotus_meditation' },
    },
    wakePulse,
    2000
  );
  assert.equal(manual.gestureId, 'lotus_meditation');
  assert.equal(manual.source, 'manual');
});
