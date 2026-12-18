import { useEffect, useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import type { AvatarGestureId, ComplicationProviderId, WatchSensorState } from './types/wff';
import { computeMemoryBudget, evaluateComplianceChecks } from './utils/wffMath';
import {
  resolveAvatarGesture,
  type ActiveActionPulse,
} from './utils/avatarGestureEngine';
import {
  generateAdbReadme,
  generateAndroidManifestXml,
  generateBuildGradleKts,
  generateGithubWorkflowYml,
  generateGradleProperties,
  generateHeartPulseVectorXml,
  generateHourHandVectorXml,
  generateLauncherBackgroundXml,
  generateLauncherForegroundXml,
  generateLauncherMipmapXml,
  generateLocalizedStringsFiles,
  generateMinuteHandVectorXml,
  generateRootBuildGradleKts,
  generateSecondHandVectorXml,
  generateSettingsGradleKts,
  generateWatchFaceInfoXml,
  generateWatchFaceXml,
} from './utils/wffGenerator';
import {
  generatePlayStoreListingTxt,
  generatePrivacyPolicyHtml,
} from './utils/playStoreListing';
import {
  generatePhoneCompanionFiles,
  generatePlayConsoleNotepadTxt,
  generateRevisedRequirementsMd,
} from './utils/phoneCompanionGenerator';
import { buildZipArchive, type ZipEntryInput } from './utils/zipBuilder';
import { GalaxyWatchSimulator } from './components/GalaxyWatchSimulator';
import { SensorControlPanel } from './components/SensorControlPanel';
import { WffCodeInspector } from './components/WffCodeInspector';
import { ComplianceAuditView } from './components/ComplianceAuditView';
import { AdbDeployGuideView } from './components/AdbDeployGuideView';
import skyClearImg from './assets/images/weather_sky_clear_1797513779919.jpg';
import skyCloudyImg from './assets/images/weather_sky_cloudy_1797513780339.jpg';
import skyDrizzleImg from './assets/images/weather_sky_drizzle_1797513781486.jpg';
import skyRainImg from './assets/images/weather_sky_rain_1797513781604.jpg';
import skyStormImg from './assets/images/weather_sky_storm_1797513781638.jpg';
import skyThunderImg from './assets/images/weather_sky_thunder_1797513782439.jpg';
import skyNightClearImg from './assets/images/weather_sky_night_clear_1797514540280.jpg';
import moonFullDiscImg from './assets/images/moon_full_disc_1797514539750.jpg';
import sorceressChaosCastImg from './assets/images/sorceress_chaos_cast_1797515486439.jpg';
import sorceressHexVortexImg from './assets/images/sorceress_hex_vortex_1797515486028.jpg';
import sorceressAstralTranceImg from './assets/images/sorceress_astral_trance_1797515486746.jpg';
import arcaneAstrolabeImg from './assets/images/arcane_astrolabe_gold_1797518052737.jpg';
import arcaneSanctumImg from './assets/images/arcane_phoenix_ember_1797518053727.jpg';

type StudioTabId = 'simulator' | 'code' | 'compliance' | 'deploy';

const PROVIDER_ORDER: ComplicationProviderId[] = [
  'NEXT_EVENT',
  'UV_INDEX',
  'VO2_MAX',
  'WORLD_CLOCK',
  'STOPWATCH',
  'EMPTY',
];

const TAP_CYCLE_GESTURES: AvatarGestureId[] = [
  'energy_strike',
  'orbital_vortex',
  'lotus_meditation',
  'awakening',
];

const INITIAL_STATE: WatchSensorState = {
  watchModel: 'arcane-relic-3d',
  mode: 'INTERACTIVE',
  aodStyle: 'karma-eclipse',
  timeOverrideEnabled: false,
  customTime: '10:08:32',
  gyroAngleX: 12,
  gyroAngleY: -8,
  heartRate: 74.6,
  stepCount: 6420,
  stepGoal: 10000,
  batteryPercent: 78,
  forceBatteryLow: false,
  weatherAvailable: true,
  weatherTempC: 24,
  weatherCondition: 'CLEAR',
  skyTimeOfDay: 'AUTO',
  moonPhase: 'AUTO',
  complicationType: 'SHORT_TEXT',
  complicationProvider: 'NEXT_EVENT',
  accentTheme: 'amber-chrono',
  showStepArc: true,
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
  playStoreSafeExport: true,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<StudioTabId>('simulator');
  const [state, setState] = useState<WatchSensorState>(INITIAL_STATE);
  const [actionPulse, setActionPulse] = useState<ActiveActionPulse | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [isExporting, setIsExporting] = useState(false);
  const tapGestureIndexRef = useRef(0);

  useEffect(() => {
    if (!actionPulse) return;
    const remaining = actionPulse.expiresAtMs - Date.now();
    if (remaining <= 0) {
      setActionPulse(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setNowMs(Date.now());
      setActionPulse(null);
    }, remaining + 20);
    return () => window.clearTimeout(timer);
  }, [actionPulse]);

  const triggerActionPulse = (
    source: ActiveActionPulse['source'],
    gestureId: ActiveActionPulse['gestureId'],
    reason: string,
    durationMs: number = 5500
  ) => {
    const now = Date.now();
    setNowMs(now);
    setActionPulse({
      source,
      gestureId,
      reason,
      expiresAtMs: now + durationMs,
    });
  };

  const updateState = (patch: Partial<WatchSensorState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  };

  const updateVideo = (patch: Partial<WatchSensorState['video']>) => {
    setState((prev) => ({
      ...prev,
      video: { ...prev.video, ...patch },
    }));
  };

  const handleToggleMode = () => {
    const nextMode = state.mode === 'INTERACTIVE' ? 'AMBIENT' : 'INTERACTIVE';
    updateState({ mode: nextMode });
    if (nextMode === 'INTERACTIVE') {
      triggerActionPulse('wake_aod', 'awakening', 'Despertar da tela (AOD → Ativo)', 6800);
    }
  };

  const handleWatchTap = () => {
    const nextGesture = TAP_CYCLE_GESTURES[tapGestureIndexRef.current % TAP_CYCLE_GESTURES.length];
    tapGestureIndexRef.current += 1;
    if (!state.video.avatarSyncEnabled) {
      updateVideo({ avatarSyncEnabled: true });
    }
    triggerActionPulse('watch_tap', nextGesture, 'Toque interativo no mostrador', 5500);
  };

  const handleHeartTap = () => {
    if (!state.video.avatarSyncEnabled) {
      updateVideo({ avatarSyncEnabled: true });
    }
    triggerActionPulse('heart_tap', 'energy_strike', 'Leitura cardíaca instantânea', 5200);
  };

  const handleStepsTap = () => {
    if (!state.video.avatarSyncEnabled) {
      updateVideo({ avatarSyncEnabled: true });
    }
    triggerActionPulse('steps_tap', 'orbital_vortex', 'Pulso da meta de passos', 6500);
  };

  const handleBatteryTap = () => {
    if (!state.video.avatarSyncEnabled) {
      updateVideo({ avatarSyncEnabled: true });
    }
    triggerActionPulse('battery_tap', 'lotus_meditation', 'Calibração de energia do núcleo', 5500);
  };

  const handleCycleComplication = () => {
    const idx = PROVIDER_ORDER.indexOf(state.complicationProvider);
    const next = PROVIDER_ORDER[(idx + 1) % PROVIDER_ORDER.length];
    updateState({ complicationProvider: next });
    triggerActionPulse('complication_action', 'orbital_vortex', 'Troca de ComplicationSlot', 5500);
  };

  const handleQuickAction = (action: 'wake' | 'tap' | 'cardio' | 'goal100') => {
    if (state.mode === 'AMBIENT') {
      updateState({ mode: 'INTERACTIVE' });
    }
    if (!state.video.avatarSyncEnabled || state.video.presetId !== 'avatar-singularidade') {
      updateVideo({
        presetId: 'avatar-singularidade',
        avatarSyncEnabled: true,
      });
    }

    if (action === 'wake') {
      triggerActionPulse('wake_aod', 'awakening', 'Despertar Cósmico da Singularidade', 7000);
    } else if (action === 'tap') {
      triggerActionPulse('watch_tap', 'energy_strike', 'Disparo de Energia ao Toque', 5500);
    } else if (action === 'cardio') {
      setActionPulse(null);
      updateState({ mode: 'INTERACTIVE', heartRate: 148, stepCount: 6420 });
    } else if (action === 'goal100') {
      setActionPulse(null);
      updateState({ mode: 'INTERACTIVE', stepCount: state.stepGoal });
    }
  };

  const avatarGesture = useMemo(
    () => resolveAvatarGesture(state, actionPulse, nowMs),
    [state, actionPulse, nowMs]
  );

  const watchFaceXml = useMemo(() => generateWatchFaceXml(state), [state]);
  const memoryBudget = useMemo(
    () => computeMemoryBudget(state, watchFaceXml),
    [state, watchFaceXml]
  );
  const complianceChecks = useMemo(
    () => evaluateComplianceChecks(state, memoryBudget, watchFaceXml),
    [state, memoryBudget, watchFaceXml]
  );

  const handleExportProjectZip = async () => {
    if (isExporting) return;
    setIsExporting(true);
    triggerActionPulse('export_action', 'awakening', 'Exportação do Projeto WFF', 6500);

    try {
      const entries: ZipEntryInput[] = [
        { path: '.github/workflows/build-wff.yml', content: generateGithubWorkflowYml(state) },
        { path: 'settings.gradle.kts', content: generateSettingsGradleKts(state) },
        { path: 'build.gradle.kts', content: generateRootBuildGradleKts() },
        { path: 'gradle.properties', content: generateGradleProperties() },
        { path: 'app/build.gradle.kts', content: generateBuildGradleKts(state) },
        { path: 'app/src/main/AndroidManifest.xml', content: generateAndroidManifestXml(state) },
        { path: 'app/src/main/res/raw/watchface.xml', content: watchFaceXml },
        { path: 'app/src/main/res/xml/watch_face_info.xml', content: generateWatchFaceInfoXml() },
        ...generateLocalizedStringsFiles(state),
        { path: 'app/src/main/res/drawable/ic_heart_pulse.xml', content: generateHeartPulseVectorXml() },
        { path: 'app/src/main/res/drawable/hand_hour.xml', content: generateHourHandVectorXml() },
        { path: 'app/src/main/res/drawable/hand_minute.xml', content: generateMinuteHandVectorXml() },
        { path: 'app/src/main/res/drawable/hand_second.xml', content: generateSecondHandVectorXml() },
        { path: 'app/src/main/res/drawable/ic_launcher_background.xml', content: generateLauncherBackgroundXml() },
        { path: 'app/src/main/res/drawable/ic_launcher_foreground.xml', content: generateLauncherForegroundXml() },
        { path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml', content: generateLauncherMipmapXml() },
        { path: 'PLAY_STORE_LISTING_GLOBAL.txt', content: generatePlayStoreListingTxt(state) },
        { path: 'REQUISITOS_REVISADO_V2.md', content: generateRevisedRequirementsMd(state) },
        { path: 'NOTAS_CONSOLE_PLAY_STORE.txt', content: generatePlayConsoleNotepadTxt(state) },
        ...generatePhoneCompanionFiles(state),
        { path: 'docs/index.html', content: generatePrivacyPolicyHtml(state) },
        { path: 'docs/privacy.html', content: generatePrivacyPolicyHtml(state) },
        { path: 'README_ADB.txt', content: generateAdbReadme(state) },
      ];

      const fetchBinary = async (url: string): Promise<Uint8Array | null> => {
        try {
          const res = await fetch(url);
          if (!res.ok) return null;
          return new Uint8Array(await res.arrayBuffer());
        } catch {
          return null;
        }
      };

      const assetQueue: { url: string; zipPath: string }[] = [
        { url: '/assets/wff/bg_thumbnail.png', zipPath: 'app/src/main/res/drawable-nodpi/bg_thumbnail.png' },
        { url: skyClearImg, zipPath: 'app/src/main/res/drawable-nodpi/sky_clear.jpg' },
        { url: skyCloudyImg, zipPath: 'app/src/main/res/drawable-nodpi/sky_cloudy.jpg' },
        { url: skyDrizzleImg, zipPath: 'app/src/main/res/drawable-nodpi/sky_drizzle.jpg' },
        { url: skyRainImg, zipPath: 'app/src/main/res/drawable-nodpi/sky_rain.jpg' },
        { url: skyStormImg, zipPath: 'app/src/main/res/drawable-nodpi/sky_storm.jpg' },
        { url: skyThunderImg, zipPath: 'app/src/main/res/drawable-nodpi/sky_thunder.jpg' },
        { url: skyNightClearImg, zipPath: 'app/src/main/res/drawable-nodpi/sky_night_clear.jpg' },
        { url: moonFullDiscImg, zipPath: 'app/src/main/res/drawable-nodpi/moon_full.jpg' },
        { url: sorceressChaosCastImg, zipPath: 'app/src/main/res/drawable-nodpi/sorceress_chaos_cast.jpg' },
        { url: sorceressHexVortexImg, zipPath: 'app/src/main/res/drawable-nodpi/sorceress_hex_vortex.jpg' },
        { url: sorceressAstralTranceImg, zipPath: 'app/src/main/res/drawable-nodpi/sorceress_astral_trance.jpg' },
        { url: arcaneAstrolabeImg, zipPath: 'app/src/main/res/drawable-nodpi/arcane_astrolabe_gold.jpg' },
        { url: arcaneSanctumImg, zipPath: 'app/src/main/res/drawable-nodpi/arcane_phoenix_ember.jpg' },
        { url: skyClearImg, zipPath: 'phone/src/main/res/drawable-nodpi/preview_weather.jpg' },
        { url: sorceressChaosCastImg, zipPath: 'phone/src/main/res/drawable-nodpi/preview_sorceress.jpg' },
        { url: arcaneAstrolabeImg, zipPath: 'phone/src/main/res/drawable-nodpi/preview_arcane.jpg' },
      ];

      if (!state.playStoreSafeExport) {
        if (state.video.presetId === 'avatar-singularidade' || watchFaceXml.includes('avatar_vigilance')) {
          assetQueue.push(
            { url: '/assets/wff/avatar_vigilance.webp', zipPath: 'app/src/main/res/drawable-nodpi/avatar_vigilance.webp' },
            { url: '/assets/wff/avatar_energy_strike.webp', zipPath: 'app/src/main/res/drawable-nodpi/avatar_energy_strike.webp' },
            { url: '/assets/wff/avatar_lotus_meditation.webp', zipPath: 'app/src/main/res/drawable-nodpi/avatar_lotus_meditation.webp' },
            { url: '/assets/wff/avatar_orbital_vortex.webp', zipPath: 'app/src/main/res/drawable-nodpi/avatar_orbital_vortex.webp' }
          );
        } else if (state.video.customPreviewUrl) {
          assetQueue.push({
            url: state.video.customPreviewUrl,
            zipPath: `app/src/main/res/drawable-nodpi/bg_${state.video.presetId.replace(/-/g, '_')}.webp`,
          });
        }
      }

      const binaries = await Promise.all(
        assetQueue.map(async (item) => ({ path: item.zipPath, bytes: await fetchBinary(item.url) }))
      );
      for (const item of binaries) {
        if (item.bytes) {
          entries.push({ path: item.path, content: item.bytes });
        }
      }

      const zipBytes = buildZipArchive(entries);
      const blob = new Blob([zipBytes.slice().buffer], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'galaxy-watch7-wff-project.zip';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  const navTabs: { id: StudioTabId; label: string }[] = [
    { id: 'simulator', label: 'Simulador' },
    { id: 'code', label: 'Código WFF XML' },
    { id: 'compliance', label: 'Conformidade & RAM' },
    { id: 'deploy', label: 'Deploy ADB & Play' },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0B0F17]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-3 px-4 py-3 sm:gap-8 sm:px-6">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="#simulator"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('simulator');
            }}
            className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0 sm:text-lg"
          >
            WatchFace WFF Studio
          </a>

          {/* Zone 2: 4 single-line text nav tabs */}
          <nav aria-label="Navegação principal" className="hidden items-center gap-6 md:flex">
            {navTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`border-b-2 pb-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'border-sky-400 text-white'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleExportProjectZip}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold text-slate-950 whitespace-nowrap shrink-0 transition-colors hover:bg-sky-400 disabled:cursor-wait disabled:opacity-75 sm:gap-2 sm:px-4"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {isExporting ? 'Gerando .zip...' : 'Exportar Projeto .zip'}
              </span>
              <span className="sm:hidden">
                {isExporting ? 'Gerando...' : 'Exportar .zip'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <nav
          aria-label="Navegação móvel"
          className="flex items-center gap-2 overflow-x-auto border-t border-slate-800/70 px-4 py-2 md:hidden"
        >
          {navTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-sky-500/20 text-sky-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-[1360px] px-4 py-5 sm:px-6 lg:py-7">
        {/* Quiet Headline Context */}
        <div className="mb-5 flex flex-col justify-between gap-3 border-b border-slate-800/70 pb-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Watch Face Dinâmica com Vídeo e Sensores
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>Samsung Galaxy Watch 7</span>
              <span aria-hidden="true">·</span>
              <span>Wear OS 5 (API {state.targetSdk})</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">android:hasCode=&quot;false&quot;</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                RAM Interativo: {memoryBudget.interactiveRamMb.toFixed(1)}/{memoryBudget.interactiveLimitMb} MB
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span>
              Requisitos conformes:{' '}
              <strong className="font-mono text-emerald-400 tabular-nums">
                {complianceChecks.filter((c) => c.passed).length}/{complianceChecks.length}
              </strong>
            </span>
          </div>
        </div>

        {activeTab === 'simulator' && (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <GalaxyWatchSimulator
                state={state}
                avatarGesture={avatarGesture}
                onChangeGyro={(gyroAngleX, gyroAngleY) => updateState({ gyroAngleX, gyroAngleY })}
                onToggleMode={handleToggleMode}
                onCycleComplication={handleCycleComplication}
                onWatchTap={handleWatchTap}
                onHeartTap={handleHeartTap}
                onStepsTap={handleStepsTap}
                onBatteryTap={handleBatteryTap}
              />
            </div>
            <div className="lg:col-span-7">
              <SensorControlPanel
                state={state}
                avatarGesture={avatarGesture}
                onUpdate={updateState}
                onUpdateVideo={updateVideo}
                onTriggerQuickAction={handleQuickAction}
              />
            </div>
          </div>
        )}

        {activeTab === 'code' && (
          <WffCodeInspector
            state={state}
            watchFaceXml={watchFaceXml}
            budget={memoryBudget}
          />
        )}

        {activeTab === 'compliance' && (
          <ComplianceAuditView
            state={state}
            budget={memoryBudget}
            checks={complianceChecks}
            onUpdate={updateState}
          />
        )}

        {activeTab === 'deploy' && <AdbDeployGuideView state={state} />}
      </main>
    </div>
  );
}
