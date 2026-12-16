import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp,
  computeMemoryBudget,
  computeParallaxLayers,
  computeParallaxOffset,
  computeStepArcDegrees,
  computeStepPercent,
  evaluateComplianceChecks,
  formatHeartRate,
  isBatteryLow,
} from './wffMath';
import {
  generateAndroidManifestXml,
  generateBuildGradleKts,
  generateGithubWorkflowYml,
  generateHeartPulseVectorXml,
  generateLauncherMipmapXml,
  generateRootBuildGradleKts,
  generateSettingsGradleKts,
  generateWatchFaceInfoXml,
  generateWatchFaceXml,
} from './wffGenerator';
import { buildZipArchive } from './zipBuilder';
import type { WatchSensorState } from '../types/wff';

const BASE_STATE: WatchSensorState = {
  mode: 'INTERACTIVE',
  aodStyle: 'karma-eclipse',
  timeOverrideEnabled: false,
  customTime: '10:08:32',
  gyroAngleX: 0,
  gyroAngleY: 0,
  heartRate: 74.6,
  stepCount: 5000,
  stepGoal: 10000,
  batteryPercent: 72,
  forceBatteryLow: false,
  weatherAvailable: true,
  weatherTempC: 24,
  weatherCondition: 'CLEAR',
  complicationType: 'SHORT_TEXT',
  complicationProvider: 'NEXT_EVENT',
  accentTheme: 'sky-cyan',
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
  watchFaceName: 'Nebula Pulse WFF',
  targetSdk: 35,
};

test('RF02: parallax clamps extreme wrist tilts (>45 deg) to ±8px background and ±16px foreground', () => {
  assert.equal(clamp(80, -45, 45), 45);
  assert.equal(computeParallaxOffset(90, 8), 8);
  assert.equal(computeParallaxOffset(-75, 16), -16);
  const layers = computeParallaxLayers(60, -60);
  assert.equal(layers.clampedAngleX, 45);
  assert.equal(layers.clampedAngleY, -45);
  assert.equal(layers.backgroundX, 8);
  assert.equal(layers.foregroundX, 16);
  assert.equal(layers.backgroundY, -8);
  assert.equal(layers.foregroundY, -16);
});

test('RF03: step progress arc fills 180 deg at 50% and rounds heart rate', () => {
  const pct = computeStepPercent(5000, 10000);
  assert.equal(pct, 50);
  assert.equal(computeStepArcDegrees(pct), 180);
  assert.equal(computeStepArcDegrees(150), 360);
  assert.equal(formatHeartRate(74.6), 75);
});

test('RF04: battery low alert triggers at <= 15% or force override', () => {
  assert.equal(isBatteryLow(15, false), true);
  assert.equal(isBatteryLow(16, false), false);
  assert.equal(isBatteryLow(85, true), true);
});

test('RNF01 & RNF02: memory budget stays within 100 MB Interactive and 10 MB Ambient', () => {
  const xml = generateWatchFaceXml(BASE_STATE);
  const budget = computeMemoryBudget(BASE_STATE, xml);
  assert.equal(budget.interactiveWithinBudget, true);
  assert.equal(budget.ambientWithinBudget, true);
  assert.equal(budget.xmlWithinBudget, true);

  const overBudgetState: WatchSensorState = {
    ...BASE_STATE,
    video: { ...BASE_STATE.video, frameCount: 160, width: 450, height: 450 },
  };
  const overBudget = computeMemoryBudget(overBudgetState, xml);
  assert.equal(overBudget.interactiveWithinBudget, false);
});

test('WFF XML & AndroidManifest satisfy RF01-RF06 and RNF03-RNF04', () => {
  const xml = generateWatchFaceXml(BASE_STATE);
  const manifest = generateAndroidManifestXml(BASE_STATE);
  const budget = computeMemoryBudget(BASE_STATE, xml);
  const checks = evaluateComplianceChecks(BASE_STATE, budget, xml);

  assert.equal(checks.every((c) => c.passed), true);
  assert.ok(manifest.includes('android:hasCode="false"'));
  assert.ok(manifest.includes('com.google.wear.watchface.format.version'));
  assert.equal(manifest.includes('com.google.android.wearable.watchface.format.version'), false);
  const infoXml = generateWatchFaceInfoXml();
  assert.ok(infoXml.includes('<WatchFaceInfo>'));
  assert.ok(infoXml.includes('@drawable/bg_thumbnail'));
  assert.ok(xml.includes('<PartAnimatedImage'));
  assert.ok(xml.includes('format="WEBP"'));
  assert.ok(xml.includes('<Variant mode="AMBIENT" target="alpha" value="0" />'));
  assert.ok(xml.includes('[WEATHER.IS_AVAILABLE]'));
  assert.ok(xml.includes('[WEATHER.CONDITION_NAME]'));
  assert.equal(xml.includes('[WEATHER.CONDITION]'), false);
  assert.ok(xml.includes('<ComplicationSlot'));
  assert.ok(xml.includes('round([COMPLICATION.RANGED_VALUE_VALUE])'));
  assert.ok(xml.includes('<Transform target="scaleX" value="1.22">'));
  assert.ok(xml.includes('<BooleanConfiguration id="showSeconds">'));
  assert.ok(xml.includes('<BooleanOption id="TRUE">'));
  assert.ok(xml.includes('round([HEART_RATE]) &gt; 0 &amp;&amp; round([HEART_RATE]) &lt;= 64'));
  assert.ok(xml.includes('abs([ACCELEROMETER_ANGLE_Y])'));
  assert.ok(xml.includes('<ListConfiguration id="aodStyle"'));
  assert.ok(xml.includes('<ListOption id="0">'));
  assert.ok(xml.includes('<Group name="AmbientArtworkLayer"'));
  assert.ok(xml.includes('<Variant mode="AMBIENT" target="alpha" value="255" />'));
  assert.ok(xml.includes('[DAY_OF_WEEK_S]'));

  const badPkgChecks = evaluateComplianceChecks(
    { ...BASE_STATE, packageName: 'invalid-pkg' },
    budget,
    xml
  );
  assert.equal(badPkgChecks.find((c) => c.id === 'rnf03-04')?.passed, false);
});

test('ZIP project export packages Gradle, vector drawables, and valid PK header', () => {
  const zip = buildZipArchive([
    { path: 'settings.gradle.kts', content: generateSettingsGradleKts(BASE_STATE) },
    { path: 'build.gradle.kts', content: generateRootBuildGradleKts() },
    { path: 'app/build.gradle.kts', content: generateBuildGradleKts(BASE_STATE) },
    { path: 'app/src/main/res/drawable/ic_heart_pulse.xml', content: generateHeartPulseVectorXml() },
    { path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml', content: generateLauncherMipmapXml() },
  ]);

  assert.equal(zip[0], 0x50); // 'P'
  assert.equal(zip[1], 0x4b); // 'K'
  assert.equal(zip[2], 0x03);
  assert.equal(zip[3], 0x04);
  const workflow = generateGithubWorkflowYml(BASE_STATE);
  assert.ok(workflow.includes('gradle assembleDebug'));
  assert.ok(workflow.includes('gradle bundleRelease'));
  assert.ok(workflow.includes('platforms;android-35'));
  assert.ok(workflow.includes('actions/upload-artifact@v4'));
  assert.ok(generateBuildGradleKts(BASE_STATE).includes('signingConfigs'));
  assert.ok(generateHeartPulseVectorXml().includes('<vector'));
  assert.ok(generateLauncherMipmapXml().includes('<adaptive-icon'));
});
