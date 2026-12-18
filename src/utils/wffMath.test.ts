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
  isNightSkyActive,
  resolveMoonPhase,
} from './wffMath';
import {
  generateAndroidManifestXml,
  generateBuildGradleKts,
  generateGithubWorkflowYml,
  generateHeartPulseVectorXml,
  generateHourHandVectorXml,
  generateLauncherMipmapXml,
  generateLocalizedStringsFiles,
  generateMinuteHandVectorXml,
  generateRootBuildGradleKts,
  generateSecondHandVectorXml,
  generateSettingsGradleKts,
  generateWatchFaceInfoXml,
  generateWatchFaceXml,
} from './wffGenerator';
import {
  generatePlayStoreListingTxt,
  generatePrivacyPolicyHtml,
  generatePrivacyPolicyPlainText,
  GLOBAL_PRICING_MATRIX,
  LOCALIZED_STORE_LISTINGS,
} from './playStoreListing';
import {
  generatePhoneCompanionFiles,
  generatePlayConsoleNotepadTxt,
  generateRevisedRequirementsMd,
  PHONE_VERSION_CODE,
  WATCH_VERSION_CODE,
} from './phoneCompanionGenerator';
import { buildZipArchive } from './zipBuilder';
import type { WatchSensorState } from '../types/wff';

const BASE_STATE: WatchSensorState = {
  watchModel: 'avatar-astral',
  mode: 'INTERACTIVE',
  aodStyle: 'karma-eclipse',
  timeOverrideEnabled: false,
  customTime: '10:08:32',
  gyroAngleX: 0,
  gyroAngleY: 0,
  heartRate: 74.6,
  stepCount: 5000,
  stepGoal: 10000,
  showStepArc: true,
  batteryPercent: 72,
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
  assert.equal(manifest.includes('package='), false);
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

test('Clima Glass AMOLED model uses low-RAM vector sky states and all 6 WFF weather conditions', () => {
  const weatherState: WatchSensorState = {
    ...BASE_STATE,
    watchModel: 'ios-glass-weather',
    weatherCondition: 'THUNDERSTORM',
  };
  const xml = generateWatchFaceXml(weatherState);
  const budget = computeMemoryBudget(weatherState, xml);
  const checks = evaluateComplianceChecks(weatherState, budget, xml);

  assert.equal(budget.videoFrameBufferMb, 0.8);
  assert.equal(budget.interactiveRamMb, 6.6);
  assert.equal(budget.ambientRamMb, 2.2);
  assert.equal(checks.every((c) => c.passed), true);

  assert.ok(xml.includes('<ListConfiguration id="watchModel"'));
  assert.ok(xml.includes('displayName="@string/cfg_model_weather"'));
  assert.ok(xml.includes('resource="sky_clear"'));
  assert.ok(xml.includes('resource="sky_thunder"'));
  assert.ok(xml.includes('skyClear'));
  assert.ok(xml.includes('skyCloudy'));
  assert.ok(xml.includes('skyDrizzle'));
  assert.ok(xml.includes('skyRain'));
  assert.ok(xml.includes('skyStorm'));
  assert.ok(xml.includes('skyThunder'));
  assert.ok(xml.includes('[WEATHER.TEMPERATURE_UNIT]'));
  assert.ok(xml.includes('[WEATHER.CONDITION_NAME]'));
  assert.equal(xml.includes('[WEATHER.CONDITION]'), false);
  assert.ok(xml.includes('resource="sky_night_clear"'));
  assert.ok(xml.includes('resource="moon_full"'));
  assert.ok(xml.includes('[HOUR_0_23]'));
  assert.ok(xml.includes('[UTC_TIMESTAMP]'));
  assert.ok(xml.includes('ScreenGlassDropletsOverlay'));
  assert.ok(xml.includes('<BooleanConfiguration id="showStepArc"'));
  assert.ok(xml.includes('width="436" height="436"'));
});

test('Night sky mode & astronomical moon phase math resolve all 8 phases accurately', () => {
  assert.equal(isNightSkyActive(22, 'AUTO'), true);
  assert.equal(isNightSkyActive(4, 'AUTO'), true);
  assert.equal(isNightSkyActive(12, 'AUTO'), false);
  assert.equal(isNightSkyActive(12, 'NIGHT'), true);
  assert.equal(isNightSkyActive(23, 'DAY'), false);

  const fullMoon = resolveMoonPhase('FULL');
  assert.equal(fullMoon.label, 'Lua Cheia');
  assert.equal(fullMoon.illuminationPct, 100);

  const newMoon = resolveMoonPhase('NEW');
  assert.equal(newMoon.label, 'Lua Nova');
  assert.equal(newMoon.illuminationPct, 0);

  const firstQtr = resolveMoonPhase('FIRST_QUARTER');
  assert.equal(firstQtr.label, 'Quarto Crescente');
  assert.equal(firstQtr.illuminationPct, 50);

  // Reference Full Moon date: 2025-12-04T23:14Z -> near 100% illumination
  const autoFull = resolveMoonPhase('AUTO', new Date(Date.UTC(2025, 11, 4, 23, 14, 0)));
  assert.equal(autoFull.id, 'FULL');
  assert.ok(autoFull.illuminationPct >= 95);
});

test('Scarlet Sorceress AMOLED Model 3 outputs 3D magic XML, all 3 poses, and stays under RAM budget', () => {
  const sorceressState: WatchSensorState = {
    ...BASE_STATE,
    watchModel: 'scarlet-sorceress',
    accentTheme: 'crimson-sport',
    sorceressSpell: 'AUTO',
  };
  const xml = generateWatchFaceXml(sorceressState);
  const budget = computeMemoryBudget(sorceressState, xml);
  const checks = evaluateComplianceChecks(sorceressState, budget, xml);

  assert.equal(budget.interactiveRamMb, 8.4);
  assert.equal(budget.ambientRamMb, 2.3);
  assert.equal(checks.every((c) => c.passed), true);
  assert.ok(xml.includes('displayName="@string/cfg_model_sorceress"'));
  assert.ok(xml.includes('ScarletSorceressMagicLayer'));
  assert.ok(xml.includes('resource="sorceress_chaos_cast"'));
  assert.ok(xml.includes('resource="sorceress_hex_vortex"'));
  assert.ok(xml.includes('resource="sorceress_astral_trance"'));
  assert.ok(xml.includes('SorceressHexMandala'));
});

test('Arcane Relic 3D AMOLED Model 4 outputs 3D astrolabe XML, armillary rings, and stays under RAM budget', () => {
  const arcaneState: WatchSensorState = {
    ...BASE_STATE,
    watchModel: 'arcane-relic-3d',
    accentTheme: 'amber-chrono',
    arcaneStyle: 'AUTO',
  };
  const xml = generateWatchFaceXml(arcaneState);
  const budget = computeMemoryBudget(arcaneState, xml);
  const checks = evaluateComplianceChecks(arcaneState, budget, xml);

  assert.equal(budget.interactiveRamMb, 7.8);
  assert.equal(budget.ambientRamMb, 2.1);
  assert.equal(checks.every((c) => c.passed), true);
  assert.ok(xml.includes('displayName="@string/cfg_model_arcane"'));
  assert.ok(xml.includes('ArcaneRelic3DLayer'));
  assert.ok(xml.includes('resource="arcane_astrolabe_gold"'));
  assert.ok(xml.includes('resource="arcane_phoenix_ember"'));
  assert.ok(xml.includes('resource="hand_hour"'));
  assert.ok(xml.includes('resource="hand_minute"'));
  assert.ok(xml.includes('resource="hand_second"'));
  assert.equal(xml.includes('<HourHand resource="ic_heart_pulse"'), false);
  assert.ok(generateHourHandVectorXml().includes('<vector'));
  assert.ok(generateMinuteHandVectorXml().includes('<vector'));
  assert.ok(generateSecondHandVectorXml().includes('<vector'));
  assert.ok(xml.includes('ArcaneArmillaryOuter'));
});

test('Play Store Safe commercial export excludes third-party avatar assets, generates 7 locales, and has zero restricted brand terms', () => {
  const commercialState: WatchSensorState = {
    ...BASE_STATE,
    watchModel: 'arcane-relic-3d',
    playStoreSafeExport: true,
  };
  const xml = generateWatchFaceXml(commercialState);
  const listingTxt = generatePlayStoreListingTxt(commercialState);
  const localizedStrings = generateLocalizedStringsFiles(commercialState);

  assert.equal(xml.includes('PartAnimatedImage'), false);
  assert.equal(xml.includes('avatar_vigilance'), false);
  assert.ok(xml.includes('displayName="@string/cfg_model_weather"'));
  assert.ok(xml.includes('displayName="@string/cfg_model_sorceress"'));
  assert.ok(xml.includes('displayName="@string/cfg_model_arcane"'));

  assert.equal(localizedStrings.length, 7);
  const ptStrings = localizedStrings.find((s) => s.path.includes('values-pt-rBR'))?.content ?? '';
  const enStrings = localizedStrings.find((s) => s.path === 'app/src/main/res/values/strings.xml')?.content ?? '';
  assert.ok(ptStrings.includes('Clima Crystal Glass AMOLED'));
  assert.ok(enStrings.includes('Crystal Weather Glass'));
  assert.ok(localizedStrings.some((s) => s.path.includes('values-ko')));
  assert.ok(localizedStrings.some((s) => s.path.includes('values-ja')));

  const forbiddenPattern = /\b(iOS|iPhone|Apple|Karma|Marvel|Avengers|Vingadores|Wanda|Potter)\b/i;
  assert.equal(forbiddenPattern.test(xml), false);
  assert.equal(forbiddenPattern.test(listingTxt), false);

  assert.equal(GLOBAL_PRICING_MATRIX.length, 5);
  assert.equal(LOCALIZED_STORE_LISTINGS.length, 6);
  for (const loc of LOCALIZED_STORE_LISTINGS) {
    assert.ok(loc.title.length <= 30, `${loc.locale} title too long: ${loc.title.length}`);
    assert.ok(
      loc.shortDescription.length <= 80,
      `${loc.locale} shortDescription too long: ${loc.shortDescription.length}`
    );
  }

  const privacyHtml = generatePrivacyPolicyHtml(
    commercialState,
    'Nebula Pulse: 3D AMOLED Trio',
    'support@example.com'
  );
  const privacyTxt = generatePrivacyPolicyPlainText(
    commercialState,
    'Nebula Pulse: 3D AMOLED Trio',
    'support@example.com'
  );
  assert.ok(privacyHtml.includes('<!doctype html>'));
  assert.ok(privacyHtml.includes('Nebula Pulse: 3D AMOLED Trio'));
  assert.ok(privacyHtml.includes('android:hasCode=&quot;false&quot;') || privacyHtml.includes('android:hasCode="false"'));
  assert.ok(privacyHtml.includes('support@example.com'));
  assert.ok(privacyTxt.includes('Zero Data Collection'));
  assert.equal(forbiddenPattern.test(privacyHtml), false);
});

test('Phone companion module (:phone) uses separate versionCode, NodeClient, RemoteActivityHelper, and clean v2 requirements', () => {
  const commercialState: WatchSensorState = {
    ...BASE_STATE,
    playStoreSafeExport: true,
  };
  const phoneFiles = generatePhoneCompanionFiles(commercialState);
  const phoneGradle = phoneFiles.find((f) => f.path === 'phone/build.gradle.kts')?.content ?? '';
  const phoneManifest = phoneFiles.find((f) => f.path === 'phone/src/main/AndroidManifest.xml')?.content ?? '';
  const mainActivity = phoneFiles.find((f) => f.path.endsWith('/MainActivity.kt'))?.content ?? '';
  const watchGradle = generateBuildGradleKts(commercialState);
  const settings = generateSettingsGradleKts(commercialState);
  const workflow = generateGithubWorkflowYml(commercialState);
  const notepad = generatePlayConsoleNotepadTxt(commercialState);
  const revisedMd = generateRevisedRequirementsMd(commercialState);

  assert.ok(settings.includes('include(":app", ":phone")'));
  assert.equal(WATCH_VERSION_CODE, 9);
  assert.equal(PHONE_VERSION_CODE, 10009);
  assert.ok(watchGradle.includes(`versionCode = ${WATCH_VERSION_CODE}`));
  assert.ok(phoneGradle.includes(`versionCode = ${PHONE_VERSION_CODE}`));
  assert.ok(phoneGradle.includes('targetSdk = 36'));
  assert.notEqual(WATCH_VERSION_CODE, PHONE_VERSION_CODE);
  assert.equal(phoneManifest.includes('android.hardware.type.watch'), false);
  const phoneLayout = phoneFiles.find((f) => f.path.endsWith('activity_main.xml'))?.content ?? '';
  assert.ok(phoneLayout.includes('android:fitsSystemWindows="true"'));
  const phoneStringLocales = phoneFiles.filter((f) => f.path.endsWith('strings.xml'));
  assert.equal(phoneStringLocales.length, 7);
  assert.ok(mainActivity.includes('NodeClient'));
  assert.ok(mainActivity.includes('RemoteActivityHelper'));
  assert.ok(mainActivity.includes('WindowInsetsCompat'));
  assert.ok(mainActivity.includes('ContextCompat.getMainExecutor'));
  assert.ok(mainActivity.includes('executor.shutdown()'));
  assert.ok(workflow.includes('companion-phone-playstore-aab'));
  assert.ok(workflow.includes('watchface-playstore-aab'));
  assert.ok(workflow.includes('platforms;android-36'));
  assert.ok(workflow.includes('bundletool.jar validate'));
  assert.ok(workflow.includes('wff-validator.jar'));
  assert.ok(workflow.includes('EXPECTED_UPLOAD_CERT_SHA256'));
  assert.ok(workflow.includes("tr -d '[:space:]:'"));
  assert.ok(workflow.includes('LC_ALL=C keytool'));
  assert.ok(workflow.includes('allow_new_keystore'));
  assert.ok(workflow.includes('EXPECTED_PHONE=$((10000 + WATCH_CODE))'));
  assert.ok(workflow.includes('keytool -printcert -jarfile'));
  assert.ok(notepad.includes('10009'));
  assert.ok(notepad.includes('10008'));
  assert.ok(notepad.includes('EXPECTED_UPLOAD_CERT_SHA256'));
  assert.ok(workflow.includes('GOOGLE_APP_SIGNING_SHA256'));
  assert.ok(notepad.includes('40A0A01F7FDEED2C6FD72DC30B5B2D92F6376C3B14C67419836AFCD8F35EC507'));
  assert.ok(notepad.includes('52:59:60:89:53:52:6F:3C:79:D3:D8:75:A7:74:7F:99:8E:25:DB:B9:A0:7C:FF:F0:89:85:CF:30:56:A8:74:84'));
  assert.ok(notepad.includes('NAO MISTURAR'));
  assert.ok(revisedMd.includes('NodeClient'));
  assert.ok(revisedMd.includes('RemoteActivityHelper'));
  assert.ok(revisedMd.includes('10000 + watchVersionCode'));
  assert.equal(/firebase|admob/i.test(phoneGradle), false);
});
