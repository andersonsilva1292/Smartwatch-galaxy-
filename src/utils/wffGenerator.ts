import type { WatchSensorState } from '../types/wff';
import { getAccentHex } from './wffMath';

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Generates a schema-compliant Wear OS 5 Watch Face Format (WFF v2+) declarative watchface.xml
 * satisfying RF01, RF02, RF03, RF04, RF05, RF06, and RNF01-RNF04.
 */
export function generateWatchFaceXml(state: WatchSensorState): string {
  const accent = getAccentHex(state.accentTheme);
  const defaultProviderMap: Record<string, string> = {
    NEXT_EVENT: 'NEXT_EVENT',
    UV_INDEX: 'DAY_AND_DATE',
    VO2_MAX: 'STEP_COUNT',
    WORLD_CLOCK: 'WORLD_CLOCK',
    STOPWATCH: 'WATCH_BATTERY',
    EMPTY: 'EMPTY',
  };
  const provider = defaultProviderMap[state.complicationProvider] ?? 'NEXT_EVENT';
  const previewTime = state.timeOverrideEnabled ? state.customTime : '10:08:32';

  return `<?xml version="1.0" encoding="utf-8"?>
<WatchFace width="450" height="450">
  <Metadata key="CLOCK_TYPE" value="DIGITAL" />
  <Metadata key="PREVIEW_TIME" value="${escapeXmlAttr(previewTime)}" />

  <UserConfigurations>
    <ColorConfiguration id="accentColor" displayName="Cor de Destaque" defaultValue="0">
      <ColorOption id="0" displayName="Azul Orbital" colors="#ff38bdf8 #ff0284c7" />
      <ColorOption id="1" displayName="Verde Vital" colors="#ff34d399 #ff059669" />
      <ColorOption id="2" displayName="Âmbar Crono" colors="#fffbbf24 #ffd97706" />
      <ColorOption id="3" displayName="Rubi Esporte" colors="#fffb7185 #ffe11d48" />
    </ColorConfiguration>
    <BooleanConfiguration id="showSeconds" displayName="Exibir Segundos" defaultValue="TRUE" />
    <ListConfiguration id="aodStyle" displayName="Estilo Always-On (AOD)" defaultValue="${
      state.aodStyle === 'karma-eclipse' ? '0' : state.aodStyle === 'orbital-ring' ? '1' : '2'
    }">
      <ListOption id="0" displayName="Eclipse Karma" />
      <ListOption id="1" displayName="Anel Singularidade" />
      <ListOption id="2" displayName="Puro AMOLED" />
    </ListConfiguration>
  </UserConfigurations>

  <Scene backgroundColor="#ff000000">
    <!-- RF01 + RF02 + RNF03: Fundo em Vídeo Animated WebP com Parallax 3D (±8 px) e ocultação no modo AMBIENT -->
    <Group name="ParallaxBackgroundLayer" x="0" y="0" width="450" height="450">
      <Gyro
        x="clamp([ACCELEROMETER_ANGLE_X], -45, 45) * 0.1778"
        y="clamp([ACCELEROMETER_ANGLE_Y], -45, 45) * 0.1778" />
      ${
        state.video.presetId === 'avatar-singularidade'
          ? `<!-- Avatar com 5 gestos sincronizados por sensores (Despertar, Vórtice 360°, Golpe, Lótus, Vigília) -->
      <Condition>
        <Expressions>
          <Expression name="avatarOrbitalVortex">[BATTERY_IS_LOW] == 1 || round([HEART_RATE]) &gt;= 135 || [STEP_PERCENT] &gt;= 75</Expression>
          <Expression name="avatarEnergyStrike">round([HEART_RATE]) &gt;= 95 || abs([ACCELEROMETER_ANGLE_X]) &gt;= 25 || abs([ACCELEROMETER_ANGLE_Y]) &gt;= 25</Expression>
          <Expression name="avatarLotusMeditation">round([HEART_RATE]) &gt; 0 &amp;&amp; round([HEART_RATE]) &lt;= 64</Expression>
        </Expressions>
        <Compare expression="avatarOrbitalVortex">
          <PartAnimatedImage name="AvatarOrbitalVortexWebP" x="-10" y="-10" width="470" height="470" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <AnimationController play="ON_VISIBLE" repeat="TRUE" resumePlayBack="TRUE" />
            <Thumbnail resource="bg_thumbnail" />
            <AnimatedImage resource="avatar_orbital_vortex" format="WEBP" />
          </PartAnimatedImage>
        </Compare>
        <Compare expression="avatarEnergyStrike">
          <PartAnimatedImage name="AvatarEnergyStrikeWebP" x="-10" y="-10" width="470" height="470" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <AnimationController play="ON_VISIBLE" repeat="TRUE" resumePlayBack="TRUE" />
            <Thumbnail resource="bg_thumbnail" />
            <AnimatedImage resource="avatar_energy_strike" format="WEBP" />
          </PartAnimatedImage>
        </Compare>
        <Compare expression="avatarLotusMeditation">
          <PartAnimatedImage name="AvatarLotusMeditationWebP" x="-10" y="-10" width="470" height="470" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <AnimationController play="ON_VISIBLE" repeat="TRUE" resumePlayBack="TRUE" />
            <Thumbnail resource="bg_thumbnail" />
            <AnimatedImage resource="avatar_lotus_meditation" format="WEBP" />
          </PartAnimatedImage>
        </Compare>
        <Default>
          <PartAnimatedImage name="AvatarVigilanceWebP" x="-10" y="-10" width="470" height="470" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <AnimationController play="ON_VISIBLE" repeat="TRUE" resumePlayBack="TRUE" />
            <Thumbnail resource="bg_thumbnail" />
            <AnimatedImage resource="avatar_vigilance" format="WEBP" />
          </PartAnimatedImage>
        </Default>
      </Condition>
      <!-- Halo orbital animado sobre a singularidade (oculto em AMBIENT) -->
      <PartDraw name="AvatarOrbitalHalo" x="45" y="45" width="360" height="360" pivotX="0.5" pivotY="0.5" alpha="165">
        <Variant mode="AMBIENT" target="alpha" value="0" />
        <Transform target="angle" value="360">
          <Animation interpolation="LINEAR" duration="12" repeatCount="-1" />
        </Transform>
        <Arc x="0" y="0" width="360" height="360" startAngle="0" endAngle="240">
          <Stroke color="#88e879f9" thickness="2.5" cap="ROUND" />
        </Arc>
      </PartDraw>`
          : `<PartAnimatedImage
        name="BackgroundVideoWebP"
        x="-10"
        y="-10"
        width="470"
        height="470"
        alpha="255">
        <Variant mode="AMBIENT" target="alpha" value="0" />
        <AnimationController play="ON_VISIBLE" repeat="TRUE" resumePlayBack="TRUE" />
        <Thumbnail resource="bg_thumbnail" />
        <AnimatedImage resource="bg_${escapeXmlAttr(state.video.presetId.replace(/-/g, '_'))}" format="WEBP" />
      </PartAnimatedImage>`
      }
      <!-- Scrim de contraste para garantir leitura AA sobre o vídeo -->
      <PartDraw x="0" y="0" width="450" height="450" alpha="145">
        <Variant mode="AMBIENT" target="alpha" value="0" />
        <Ellipse x="0" y="0" width="450" height="450">
          <Fill color="#ff050811" />
        </Ellipse>
      </PartDraw>
    </Group>

    <!-- RF03: Arco circular de progresso fixo na borda externa (424x424, r=212) -->
    <PartDraw name="StepProgressTrack" x="13" y="13" width="424" height="424" alpha="255">
      <Variant mode="AMBIENT" target="alpha" value="70" />
      <Arc x="0" y="0" width="424" height="424" startAngle="0" endAngle="360">
        <Stroke color="#33ffffff" thickness="5" cap="ROUND" />
      </Arc>
      <Arc x="0" y="0" width="424" height="424" startAngle="0" endAngle="360">
        <Transform target="endAngle" value="360 * clamp([STEP_PERCENT], 0, 100) / 100" />
        <Stroke color="${accent.primary.replace('#', '#ff')}" thickness="5" cap="ROUND" />
      </Arc>
    </PartDraw>

    <!-- RNF03: Camada Vetorial Always-On Display (AOD AMOLED de baixo OPR, ativa apenas em AMBIENT) -->
    <Group name="AmbientArtworkLayer" x="0" y="0" width="450" height="450" alpha="0">
      <Variant mode="AMBIENT" target="alpha" value="255" />
      <ListConfiguration id="aodStyle">
        <ListOption id="0">
          <PartDraw name="AmbientDarkStarEclipse" x="43" y="43" width="364" height="364" alpha="220">
            <Ellipse x="0" y="0" width="364" height="364">
              <Stroke color="#3da855f7" thickness="1" />
            </Ellipse>
            <Arc x="122" y="29" width="120" height="62" startAngle="200" endAngle="340">
              <Stroke color="#b8a855f7" thickness="1.6" cap="ROUND" />
            </Arc>
            <Ellipse x="158" y="41" width="48" height="48">
              <Stroke color="${accent.primary.replace('#', '#99')}" thickness="1.2" />
            </Ellipse>
            <Ellipse x="168" y="51" width="28" height="28">
              <Fill color="#ff000000" />
              <Stroke color="#d0e879f9" thickness="1.5" />
            </Ellipse>
          </PartDraw>
        </ListOption>
        <ListOption id="1">
          <PartDraw name="AmbientOrbitalRings" x="49" y="49" width="352" height="352" alpha="210">
            <Ellipse x="0" y="0" width="352" height="352">
              <Stroke color="${accent.primary.replace('#', '#73')}" thickness="1.2" />
            </Ellipse>
            <Ellipse x="24" y="24" width="304" height="304">
              <Stroke color="#59c084fc" thickness="1" />
            </Ellipse>
          </PartDraw>
        </ListOption>
        <ListOption id="2">
          <PartDraw name="AmbientMinimalDivider" x="195" y="142" width="60" height="2" alpha="160">
            <RoundRectangle x="0" y="0" width="60" height="2" cornerRadius="1">
              <Fill color="${accent.primary.replace('#', '#99')}" />
            </RoundRectangle>
          </PartDraw>
        </ListOption>
      </ListConfiguration>
      <PartText name="AmbientDateText" x="85" y="154" width="280" height="22" alpha="210">
        <Text align="CENTER">
          <Font family="SYNC_TO_DEVICE" size="12" weight="MEDIUM" color="#ff94a3b8">
            <Template>%s, %d %s
              <Parameter expression="[DAY_OF_WEEK_S]" />
              <Parameter expression="[DAY]" />
              <Parameter expression="[MONTH_S]" />
            </Template>
          </Font>
        </Text>
      </PartText>
    </Group>

    <!-- RF02: Camada de Ícones e Telemetria na Borda com Parallax 3D (±16 px) -->
    <Group name="ParallaxForegroundLayer" x="0" y="0" width="450" height="450">
      <Gyro
        x="clamp([ACCELEROMETER_ANGLE_X], -45, 45) * 0.3556"
        y="clamp([ACCELEROMETER_ANGLE_Y], -45, 45) * 0.3556" />

      <!-- RF05: Clima Nativo WFF v2+ na borda superior -->
      <Condition>
        <Expressions>
          <Expression name="hasWeather">[WEATHER.IS_AVAILABLE] == 1</Expression>
        </Expressions>
        <Compare expression="hasWeather">
          <PartText name="WeatherWidget" x="95" y="34" width="175" height="22" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <Text align="CENTER">
              <Font family="SYNC_TO_DEVICE" size="12" weight="MEDIUM" color="#ffe2e8f0">
                <Template>%s°%s · %s
                  <Parameter expression="[WEATHER.TEMPERATURE]" />
                  <Parameter expression="[WEATHER.TEMPERATURE_UNIT] == 1 ? &quot;C&quot; : &quot;F&quot;" />
                  <Parameter expression="[WEATHER.CONDITION_NAME]" />
                </Template>
              </Font>
            </Text>
          </PartText>
        </Compare>
      </Condition>

      <!-- Hora Digital compacta na borda inferior em Interativo (centro livre) e centralizada em AMBIENT -->
      <DigitalClock name="PrimaryClock" x="45" y="322" width="360" height="52">
        <Variant mode="AMBIENT" target="y" value="182" />
        <TimeText format="HH:mm" align="CENTER" x="0" y="0" width="360" height="52">
          <Font family="SYNC_TO_DEVICE" size="42" weight="BOLD" color="#ffffffff" />
        </TimeText>
      </DigitalClock>

      <!-- Segundos (controlados por UserConfiguration showSeconds e ocultos no modo AMBIENT) -->
      <BooleanConfiguration id="showSeconds">
        <BooleanOption id="TRUE">
          <DigitalClock name="SecondsClock" x="286" y="338" width="54" height="22" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <TimeText format=":ss" align="START" x="0" y="0" width="54" height="22">
              <Font family="SYNC_TO_DEVICE" size="16" weight="MEDIUM" color="${accent.primary.replace('#', '#ff')}" />
            </TimeText>
          </DigitalClock>
        </BooleanOption>
      </BooleanConfiguration>

      <!-- RF03: Batimentos Cardíacos discretos na lateral esquerda -->
      <Group name="HeartRateModule" x="34" y="202" width="64" height="52" alpha="255">
        <Variant mode="AMBIENT" target="alpha" value="0" />
        <PartImage x="24" y="2" width="16" height="16" pivotX="0.5" pivotY="0.5" scaleX="1.0" scaleY="1.0">
          <Transform target="scaleX" value="1.22">
            <Animation interpolation="ACCELERATE_DECELERATE" duration="0.85" repeatMode="REVERSE" repeatCount="-1" />
          </Transform>
          <Transform target="scaleY" value="1.22">
            <Animation interpolation="ACCELERATE_DECELERATE" duration="0.85" repeatMode="REVERSE" repeatCount="-1" />
          </Transform>
          <Image resource="ic_heart_pulse" />
        </PartImage>
        <PartText x="0" y="22" width="64" height="24">
          <Text align="CENTER">
            <Font family="SYNC_TO_DEVICE" size="14" weight="SEMI_BOLD" color="#fff8fafc">
              <Template>%d BPM
                <Parameter expression="round([HEART_RATE])" />
              </Template>
            </Font>
          </Text>
        </PartText>
      </Group>

      <!-- RF03: Contagem diária de passos discreta na lateral direita -->
      <PartText name="StepCountText" x="342" y="206" width="74" height="40" alpha="255">
        <Variant mode="AMBIENT" target="alpha" value="0" />
        <Text align="CENTER">
          <Font family="SYNC_TO_DEVICE" size="14" weight="MEDIUM" color="#ffcbd5e1">
            <Template>%d passos
              <Parameter expression="[STEP_COUNT]" />
            </Template>
          </Font>
        </Text>
      </PartText>

      <!-- RF04: Indicador Inteligente de Bateria na borda superior -->
      <Condition>
        <Expressions>
          <Expression name="batteryLow">[BATTERY_IS_LOW] == 1</Expression>
        </Expressions>
        <Compare expression="batteryLow">
          <PartText name="BatteryAlertText" x="270" y="34" width="80" height="22" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="220" />
            <Text align="CENTER">
              <Font family="SYNC_TO_DEVICE" size="12" weight="BOLD" color="#ffef4444">
                <Template>%d%%!
                  <Parameter expression="[BATTERY_PERCENT]" />
                </Template>
              </Font>
            </Text>
          </PartText>
        </Compare>
        <Default>
          <PartText name="BatteryNormalText" x="270" y="34" width="80" height="22" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="180" />
            <Text align="CENTER">
              <Font family="SYNC_TO_DEVICE" size="12" weight="MEDIUM" color="#ff94a3b8">
                <Template>%d%%
                  <Parameter expression="[BATTERY_PERCENT]" />
                </Template>
              </Font>
            </Text>
          </PartText>
        </Default>
      </Condition>

      <!-- RF06: ComplicationSlot enxuto na base -->
      <ComplicationSlot
        name="BottomComplication"
        slotId="0"
        x="149"
        y="372"
        width="152"
        height="28"
        supportedTypes="SHORT_TEXT RANGED_VALUE"
        isCustomizable="TRUE"
        alpha="255">
        <Variant mode="AMBIENT" target="alpha" value="160" />
        <BoundingRoundBox x="0" y="0" width="152" height="28" cornerRadius="14" />
        <DefaultProviderPolicy
          defaultSystemProvider="${provider}"
          defaultSystemProviderType="${state.complicationType}" />
        <Complication type="SHORT_TEXT">
          <PartDraw x="0" y="0" width="152" height="28">
            <RoundRectangle x="0" y="0" width="152" height="28" cornerRadius="14">
              <Fill color="#331e293b" />
              <Stroke color="#55475569" thickness="1.2" />
            </RoundRectangle>
          </PartDraw>
          <PartText x="10" y="4" width="132" height="20">
            <Text align="CENTER">
              <Font family="SYNC_TO_DEVICE" size="12" weight="MEDIUM" color="#fff1f5f9">
                <Template>%s
                  <Parameter expression="[COMPLICATION.TEXT]" />
                </Template>
              </Font>
            </Text>
          </PartText>
        </Complication>
        <Complication type="RANGED_VALUE">
          <PartDraw x="0" y="0" width="152" height="28">
            <RoundRectangle x="0" y="0" width="152" height="28" cornerRadius="14">
              <Fill color="#331e293b" />
              <Stroke color="${accent.primary.replace('#', '#88')}" thickness="1.2" />
            </RoundRectangle>
          </PartDraw>
          <PartText x="10" y="4" width="132" height="20">
            <Text align="CENTER">
              <Font family="SYNC_TO_DEVICE" size="12" weight="MEDIUM" color="#fff1f5f9">
                <Template>%s (%d)
                  <Parameter expression="[COMPLICATION.TEXT]" />
                  <Parameter expression="round([COMPLICATION.RANGED_VALUE_VALUE])" />
                </Template>
              </Font>
            </Text>
          </PartText>
        </Complication>
      </ComplicationSlot>
    </Group>
  </Scene>
</WatchFace>
`;
}

export function generateAndroidManifestXml(state: WatchSensorState): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${escapeXmlAttr(state.packageName)}">

    <uses-feature android:name="android.hardware.type.watch" />

    <!-- RNF04: Pacote declarativo sem código (android:hasCode="false") -->
    <application
        android:allowBackup="true"
        android:hasCode="false"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/watch_face_name">

        <meta-data
            android:name="com.google.android.wearable.standalone"
            android:value="true" />

        <property
            android:name="com.google.wear.watchface.format.version"
            android:value="2" />
    </application>
</manifest>
`;
}

export function generateWatchFaceInfoXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<WatchFaceInfo>
    <Preview value="@drawable/bg_thumbnail" />
    <Category value="CATEGORY_EMPTY" />
    <AvailableInRetail value="true" />
    <MultipleInstancesAllowed value="true" />
    <Editable value="true" />
</WatchFaceInfo>
`;
}

export function generateBuildGradleKts(state: WatchSensorState): string {
  return `plugins {
    id("com.android.application")
}

android {
    namespace = "${state.packageName}"
    compileSdk = ${state.targetSdk}

    defaultConfig {
        applicationId = "${state.packageName}"
        minSdk = 34
        targetSdk = ${state.targetSdk}
        versionCode = 1
        versionName = "1.0.0"
    }

    signingConfigs {
        create("release") {
            val storePath = System.getenv("SIGNING_STORE_FILE")
            if (!storePath.isNullOrBlank()) {
                storeFile = file(storePath)
                storePassword = System.getenv("SIGNING_STORE_PASSWORD")
                keyAlias = System.getenv("SIGNING_KEY_ALIAS")
                keyPassword = System.getenv("SIGNING_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            val releaseConfig = signingConfigs.getByName("release")
            if (releaseConfig.storeFile != null) {
                signingConfig = releaseConfig
            }
        }
    }
}
`;
}

export function generateGithubWorkflowYml(state: WatchSensorState): string {
  return `name: Build Galaxy Watch 7 WFF (APK & AAB)

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout projeto
        uses: actions/checkout@v4

      - name: Configurar JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Configurar Android SDK
        uses: android-actions/setup-android@v3

      - name: Instalar plataforma Wear OS (API ${state.targetSdk})
        run: sdkmanager "platforms;android-${state.targetSdk}" "build-tools;35.0.0"

      - name: Configurar Gradle 8.7
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.7'

      - name: Gerar APK Debug (para instalar no relógio sem PC)
        run: gradle assembleDebug

      - name: Publicar artifact APK Debug
        uses: actions/upload-artifact@v4
        with:
          name: watchface-debug-apk
          path: app/build/outputs/apk/debug/*.apk

      - name: Preparar chave de assinatura Play Store
        id: keystore
        env:
          SIGNING_KEY_BASE64: \${{ secrets.SIGNING_KEY_BASE64 }}
          SIGNING_STORE_PASSWORD: \${{ secrets.SIGNING_STORE_PASSWORD }}
          SIGNING_KEY_ALIAS: \${{ secrets.SIGNING_KEY_ALIAS }}
          SIGNING_KEY_PASSWORD: \${{ secrets.SIGNING_KEY_PASSWORD }}
        run: |
          if [ -n "$SIGNING_KEY_BASE64" ]; then
            echo "$SIGNING_KEY_BASE64" | base64 --decode > release-keystore.jks
            echo "STORE_FILE=$(pwd)/release-keystore.jks" >> $GITHUB_ENV
            echo "STORE_PASS=$SIGNING_STORE_PASSWORD" >> $GITHUB_ENV
            echo "KEY_ALIAS=$SIGNING_KEY_ALIAS" >> $GITHUB_ENV
            echo "KEY_PASS=$SIGNING_KEY_PASSWORD" >> $GITHUB_ENV
            echo "generated=false" >> $GITHUB_OUTPUT
          else
            RAND_PASS="WffWatch7Key2026!"
            keytool -genkeypair -v -keystore release-keystore.jks -storetype PKCS12 -keyalg RSA -keysize 2048 -validity 10000 -alias watchfacekey -storepass "$RAND_PASS" -keypass "$RAND_PASS" -dname "CN=WatchFace WFF, OU=WearOS, O=Studio, L=SaoPaulo, ST=SP, C=BR"
            echo "STORE_FILE=$(pwd)/release-keystore.jks" >> $GITHUB_ENV
            echo "STORE_PASS=$RAND_PASS" >> $GITHUB_ENV
            echo "KEY_ALIAS=watchfacekey" >> $GITHUB_ENV
            echo "KEY_PASS=$RAND_PASS" >> $GITHUB_ENV
            echo "generated=true" >> $GITHUB_OUTPUT
          fi

      - name: Gerar App Bundle (.aab assinado para Google Play)
        env:
          SIGNING_STORE_FILE: \${{ env.STORE_FILE }}
          SIGNING_STORE_PASSWORD: \${{ env.STORE_PASS }}
          SIGNING_KEY_ALIAS: \${{ env.KEY_ALIAS }}
          SIGNING_KEY_PASSWORD: \${{ env.KEY_PASS }}
        run: gradle bundleRelease

      - name: Publicar artifact AAB Play Store
        uses: actions/upload-artifact@v4
        with:
          name: watchface-playstore-aab
          path: app/build/outputs/bundle/release/*.aab

      - name: Salvar backup da keystore gerada (guarde para atualizações futuras!)
        if: steps.keystore.outputs.generated == 'true'
        uses: actions/upload-artifact@v4
        with:
          name: IMPORTANTE-upload-keystore-backup
          path: release-keystore.jks
`;
}

export function generateStringsXml(state: WatchSensorState): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="watch_face_name">${escapeXmlAttr(state.watchFaceName)}</string>
</resources>
`;
}

export function generateRootBuildGradleKts(): string {
  return `plugins {
    id("com.android.application") version "8.5.2" apply false
}
`;
}

export function generateSettingsGradleKts(state: WatchSensorState): string {
  const safeRoot = state.watchFaceName.replace(/[^a-zA-Z0-9_-]/g, '') || 'GalaxyWatch7WFF';
  return `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "${safeRoot}"
include(":app")
`;
}

export function generateGradleProperties(): string {
  return `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
`;
}

export function generateHeartPulseVectorXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFF43F5E"
        android:pathData="M12,21.35l-1.45,-1.32C5.4,15.36 2,12.28 2,8.5 2,5.42 4.42,3 7.5,3c1.74,0 3.41,0.81 4.5,2.09C13.09,3.81 14.76,3 16.5,3 19.58,3 22,5.42 22,8.5c0,3.78 -3.4,6.86 -8.55,11.54L12,21.35z" />
</vector>
`;
}

export function generateLauncherBackgroundXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#FF070B14"
        android:pathData="M0,0h108v108h-108z" />
    <path
        android:fillColor="#00000000"
        android:strokeColor="#FF38BDF8"
        android:strokeWidth="3"
        android:pathData="M54,14 A40,40 0 1,1 53.99,14 Z" />
</vector>
`;
}

export function generateLauncherForegroundXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#00000000"
        android:strokeColor="#FFA855F7"
        android:strokeWidth="2.5"
        android:pathData="M34,58 C31,42 39,30 50,28 C44,35 44,44 47,52 M74,58 C77,42 69,30 58,28 C64,35 64,44 61,52" />
    <path
        android:fillColor="#FF000000"
        android:strokeColor="#FFE879F9"
        android:strokeWidth="2.5"
        android:pathData="M54,38 A10,10 0 1,1 53.99,38 Z" />
    <path
        android:fillColor="#FFE879F9"
        android:pathData="M54,23 L56.5,28 L54,33 L51.5,28 Z" />
</vector>
`;
}

export function generateLauncherMipmapXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;
}

export function generateAdbReadme(state: WatchSensorState): string {
  return `Galaxy Watch 7 — WFF v2+ Deploy & Google Play Checklist
======================================================

Projeto: ${state.watchFaceName}
Pacote: ${state.packageName}
Alvo: Wear OS 5 (API ${state.targetSdk}) / android:hasCode="false"

1. Estrutura completa pronta no pacote .zip:
   - .github/workflows/build-wff.yml (compilação em nuvem sem PC via GitHub Actions)
   - settings.gradle.kts / build.gradle.kts / gradle.properties
   - app/build.gradle.kts
   - app/src/main/AndroidManifest.xml
   - app/src/main/res/values/strings.xml
   - app/src/main/res/xml/watch_face_info.xml
   - app/src/main/res/raw/watchface.xml
   - app/src/main/res/drawable/ic_heart_pulse.xml
   - app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml (ícone circular WO-G4)
   - ${
     state.video.presetId === 'avatar-singularidade'
       ? `app/src/main/res/drawable-nodpi/avatar_vigilance.webp
   - app/src/main/res/drawable-nodpi/avatar_energy_strike.webp
   - app/src/main/res/drawable-nodpi/avatar_lotus_meditation.webp
   - app/src/main/res/drawable-nodpi/avatar_orbital_vortex.webp`
       : `app/src/main/res/drawable-nodpi/bg_${state.video.presetId.replace(/-/g, '_')}.webp`
   }
   - app/src/main/res/drawable-nodpi/bg_thumbnail.png

2. Como compilar e enviar SEM PC (usando apenas celular Android):
   - Extraia o .zip no celular e envie os arquivos para um repositório no GitHub (incluindo .github/workflows/build-wff.yml).
   - Na aba Actions do GitHub no navegador do celular, baixe os artifacts watchface-debug-apk (.apk) e watchface-playstore-aab (.aab assinado).
   - Para testar no relógio pelo celular: use Bugjaeger ou Wear Installer 2 (Play Store) com Depuração por Wi-Fi ligada no Galaxy Watch 7.
   - Para enviar à Play Store: abra play.google.com/console no Chrome em "Para computador" e envie o .aab na faixa Teste Interno.

3. Depuração via Wi-Fi com PC / Android Studio (US05):
   adb pair <IP_RELOGIO>:<PORTA_PAREAMENTO>
   adb connect <IP_RELOGIO>:<PORTA_CONEXAO>
   ./gradlew installDebug
   adb shell am broadcast -a com.google.android.wearable.app.DEBUG_SURFACE --es operation set-watchface --es watchFaceId ${state.packageName}

4. Publicação na Google Play (RNF04):
   - Usar .aab assinado (gerado via GitHub Actions ou Build -> Generate Signed Bundle / APK)
   - Ativar fator de forma "Wear OS" no Google Play Console
   - Desativar proteção automática de código (pacote hasCode="false")
   - Enviar ícone circular centralizado 512x512 px na ficha da loja (WO-G4)
`;
}
