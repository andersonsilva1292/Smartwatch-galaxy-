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

  const safeMode = state.playStoreSafeExport;
  const sorceressOptionId = safeMode ? '1' : '2';
  const arcaneOptionId = safeMode ? '2' : '3';
  const defaultModelId =
    state.watchModel === 'ios-glass-weather'
      ? '0'
      : state.watchModel === 'avatar-astral'
      ? safeMode
        ? '0'
        : '1'
      : state.watchModel === 'scarlet-sorceress'
      ? sorceressOptionId
      : arcaneOptionId;

  return `<?xml version="1.0" encoding="utf-8"?>
<WatchFace width="450" height="450">
  <Metadata key="CLOCK_TYPE" value="DIGITAL" />
  <Metadata key="PREVIEW_TIME" value="${escapeXmlAttr(previewTime)}" />

  <UserConfigurations>
    <ListConfiguration id="watchModel" displayName="@string/cfg_watch_model" defaultValue="${defaultModelId}">
      <ListOption id="0" displayName="@string/cfg_model_weather" />
      ${safeMode ? '' : '<ListOption id="1" displayName="@string/cfg_model_avatar" />\n      '}<ListOption id="${sorceressOptionId}" displayName="@string/cfg_model_sorceress" />
      <ListOption id="${arcaneOptionId}" displayName="@string/cfg_model_arcane" />
    </ListConfiguration>
    <ColorConfiguration id="accentColor" displayName="@string/cfg_accent_color" defaultValue="0">
      <ColorOption id="0" displayName="@string/cfg_color_orbital" colors="#ff38bdf8 #ff0284c7" />
      <ColorOption id="1" displayName="@string/cfg_color_vital" colors="#ff34d399 #ff059669" />
      <ColorOption id="2" displayName="@string/cfg_color_amber" colors="#fffbbf24 #ffd97706" />
      <ColorOption id="3" displayName="@string/cfg_color_crimson" colors="#fffb7185 #ffe11d48" />
    </ColorConfiguration>
    <BooleanConfiguration id="showSeconds" displayName="@string/cfg_show_seconds" defaultValue="TRUE" />
    <BooleanConfiguration id="showStepArc" displayName="@string/cfg_show_step_arc" defaultValue="${
      state.showStepArc ? 'TRUE' : 'FALSE'
    }" />
    <ListConfiguration id="aodStyle" displayName="@string/cfg_aod_style" defaultValue="${
      state.aodStyle === 'karma-eclipse' ? '0' : state.aodStyle === 'orbital-ring' ? '1' : '2'
    }">
      <ListOption id="0" displayName="@string/cfg_aod_eclipse" />
      <ListOption id="1" displayName="@string/cfg_aod_ring" />
      <ListOption id="2" displayName="@string/cfg_aod_pure" />
    </ListConfiguration>
  </UserConfigurations>

  <Scene backgroundColor="#ff000000">
    <ListConfiguration id="watchModel">
      <ListOption id="0">
        <!-- MODELO 1: Sistema de Clima Dinâmico Animado (Crystal Glassmorphism + Otimização Super AMOLED) -->
        <Group name="WeatherDynamicSkyLayer" x="0" y="0" width="450" height="450" alpha="255">
          <Variant mode="AMBIENT" target="alpha" value="0" />
          <Gyro
            x="clamp([ACCELEROMETER_ANGLE_X], -45, 45) * 0.1778"
            y="clamp([ACCELEROMETER_ANGLE_Y], -45, 45) * 0.1778" />
          <Condition>
            <Expressions>
              <Expression name="isNight">[HOUR_0_23] &gt;= 18 || [HOUR_0_23] &lt; 6</Expression>
              <Expression name="skyClearDay">[WEATHER.IS_AVAILABLE] == 1 &amp;&amp; !([HOUR_0_23] &gt;= 18 || [HOUR_0_23] &lt; 6) &amp;&amp; ([WEATHER.CONDITION_NAME] == "CLEAR" || [WEATHER.CONDITION_NAME] == "SUNNY")</Expression>
              <Expression name="skyClearNight">[WEATHER.IS_AVAILABLE] == 1 &amp;&amp; ([HOUR_0_23] &gt;= 18 || [HOUR_0_23] &lt; 6) &amp;&amp; ([WEATHER.CONDITION_NAME] == "CLEAR" || [WEATHER.CONDITION_NAME] == "SUNNY")</Expression>
              <Expression name="skyCloudyDay">[WEATHER.IS_AVAILABLE] == 1 &amp;&amp; !([HOUR_0_23] &gt;= 18 || [HOUR_0_23] &lt; 6) &amp;&amp; ([WEATHER.CONDITION_NAME] == "PARTLY_CLOUDY" || [WEATHER.CONDITION_NAME] == "CLOUDY")</Expression>
              <Expression name="skyCloudyNight">[WEATHER.IS_AVAILABLE] == 1 &amp;&amp; ([HOUR_0_23] &gt;= 18 || [HOUR_0_23] &lt; 6) &amp;&amp; ([WEATHER.CONDITION_NAME] == "PARTLY_CLOUDY" || [WEATHER.CONDITION_NAME] == "CLOUDY")</Expression>
              <Expression name="skyClear">[WEATHER.IS_AVAILABLE] == 1 &amp;&amp; ([WEATHER.CONDITION_NAME] == "CLEAR" || [WEATHER.CONDITION_NAME] == "SUNNY")</Expression>
              <Expression name="skyCloudy">[WEATHER.IS_AVAILABLE] == 1 &amp;&amp; ([WEATHER.CONDITION_NAME] == "PARTLY_CLOUDY" || [WEATHER.CONDITION_NAME] == "CLOUDY")</Expression>
              <Expression name="skyDrizzle">[WEATHER.IS_AVAILABLE] == 1 &amp;&amp; ([WEATHER.CONDITION_NAME] == "DRIZZLE" || [WEATHER.CONDITION_NAME] == "LIGHT_RAIN")</Expression>
              <Expression name="skyRain">[WEATHER.IS_AVAILABLE] == 1 &amp;&amp; ([WEATHER.CONDITION_NAME] == "RAIN" || [WEATHER.CONDITION_NAME] == "HEAVY_RAIN")</Expression>
              <Expression name="skyStorm">[WEATHER.IS_AVAILABLE] == 1 &amp;&amp; ([WEATHER.CONDITION_NAME] == "STORM" || [WEATHER.CONDITION_NAME] == "WINDY")</Expression>
              <Expression name="skyThunder">[WEATHER.IS_AVAILABLE] == 1 &amp;&amp; ([WEATHER.CONDITION_NAME] == "THUNDERSTORM" || [WEATHER.CONDITION_NAME] == "THUNDER")</Expression>
            </Expressions>
            <Compare expression="skyClearDay">
              <PartImage x="-24" y="-24" width="498" height="498">
                <Image resource="sky_clear" />
              </PartImage>
              <PartDraw name="SkyClearVignette" x="0" y="0" width="450" height="450">
                <Rectangle x="0" y="0" width="450" height="450">
                  <Fill color="#00000000">
                    <LinearGradient startX="225" startY="0" endX="225" endY="440" colors="#00000000 #55000000 #ff000000" positions="0 0.58 0.94" />
                  </Fill>
                </Rectangle>
              </PartDraw>
              <PartDraw name="SunMoveAndRays" x="210" y="-12" width="230" height="230" pivotX="0.5" pivotY="0.5" alpha="205">
                <Transform target="x" value="255">
                  <Animation interpolation="ACCELERATE_DECELERATE" duration="14" repeatMode="REVERSE" repeatCount="-1" />
                </Transform>
                <Transform target="y" value="16">
                  <Animation interpolation="ACCELERATE_DECELERATE" duration="11" repeatMode="REVERSE" repeatCount="-1" />
                </Transform>
                <Transform target="angle" value="360">
                  <Animation interpolation="LINEAR" duration="22" repeatCount="-1" />
                </Transform>
                <Ellipse x="35" y="35" width="160" height="160">
                  <Fill color="#88fde047">
                    <RadialGradient centerX="115" centerY="115" radius="80" colors="#eeffffff #77fde047 #00facc15" positions="0 0.35 1" />
                  </Fill>
                </Ellipse>
              </PartDraw>
              <PartDraw name="ClearHighWispsDrift" x="-160" y="64" width="260" height="72" alpha="95">
                <Transform target="x" value="490">
                  <Animation interpolation="LINEAR" duration="28" repeatCount="-1" />
                </Transform>
                <Ellipse x="10" y="18" width="140" height="42">
                  <Fill color="#55ffffff"><RadialGradient centerX="80" centerY="39" radius="68" colors="#77ffffff #00ffffff" positions="0 1" /></Fill>
                </Ellipse>
                <Ellipse x="95" y="8" width="150" height="48">
                  <Fill color="#44e0f2fe"><RadialGradient centerX="170" centerY="32" radius="72" colors="#66ffffff #00e0f2fe" positions="0 1" /></Fill>
                </Ellipse>
              </PartDraw>
            </Compare>
            <Compare expression="skyClearNight">
              <PartImage x="-28" y="-28" width="506" height="506">
                <Image resource="sky_night_clear" />
              </PartImage>
              <PartDraw name="SkyNightClearVignette" x="0" y="0" width="450" height="450">
                <Rectangle x="0" y="0" width="450" height="450">
                  <Fill color="#00000000">
                    <LinearGradient startX="225" startY="0" endX="225" endY="440" colors="#00000000 #66000000 #ff000000" positions="0 0.56 0.92" />
                  </Fill>
                </Rectangle>
              </PartDraw>
              <PartDraw name="TwinklingStarsNight" x="20" y="20" width="410" height="240" alpha="160">
                <Transform target="alpha" value="255">
                  <Animation interpolation="ACCELERATE_DECELERATE" duration="2.8" repeatMode="REVERSE" repeatCount="-1" />
                </Transform>
                <Ellipse x="42" y="34" width="3" height="3"><Fill color="#ffffffff" /></Ellipse>
                <Ellipse x="118" y="22" width="2.5" height="2.5"><Fill color="#ffe0f2fe" /></Ellipse>
                <Ellipse x="195" y="48" width="3" height="3"><Fill color="#fffef3c7" /></Ellipse>
                <Ellipse x="268" y="18" width="2.5" height="2.5"><Fill color="#ffffffff" /></Ellipse>
                <Ellipse x="364" y="64" width="3" height="3"><Fill color="#ffe0f2fe" /></Ellipse>
              </PartDraw>
              <Group name="MoonPhaseClearNight" x="196" y="72" width="100" height="100">
                <PartImage x="0" y="0" width="100" height="100">
                  <Image resource="moon_full" />
                </PartImage>
                <PartDraw name="MoonPhaseShadowMask" x="0" y="0" width="96" height="96">
                  <Condition>
                    <Expressions>
                      <Expression name="moonNew">((([UTC_TIMESTAMP] / 86400000 - 10962.76) % 29.53058867) / 29.53058867) &lt; 0.0625 || ((([UTC_TIMESTAMP] / 86400000 - 10962.76) % 29.53058867) / 29.53058867) &gt;= 0.9375</Expression>
                      <Expression name="moonWaxingCres">((([UTC_TIMESTAMP] / 86400000 - 10962.76) % 29.53058867) / 29.53058867) &gt;= 0.0625 &amp;&amp; ((([UTC_TIMESTAMP] / 86400000 - 10962.76) % 29.53058867) / 29.53058867) &lt; 0.1875</Expression>
                      <Expression name="moonFirstQtr">((([UTC_TIMESTAMP] / 86400000 - 10962.76) % 29.53058867) / 29.53058867) &gt;= 0.1875 &amp;&amp; ((([UTC_TIMESTAMP] / 86400000 - 10962.76) % 29.53058867) / 29.53058867) &lt; 0.3125</Expression>
                      <Expression name="moonWaxingGib">((([UTC_TIMESTAMP] / 86400000 - 10962.76) % 29.53058867) / 29.53058867) &gt;= 0.3125 &amp;&amp; ((([UTC_TIMESTAMP] / 86400000 - 10962.76) % 29.53058867) / 29.53058867) &lt; 0.4375</Expression>
                      <Expression name="moonWaningGib">((([UTC_TIMESTAMP] / 86400000 - 10962.76) % 29.53058867) / 29.53058867) &gt;= 0.5625 &amp;&amp; ((([UTC_TIMESTAMP] / 86400000 - 10962.76) % 29.53058867) / 29.53058867) &lt; 0.6875</Expression>
                      <Expression name="moonLastQtr">((([UTC_TIMESTAMP] / 86400000 - 10962.76) % 29.53058867) / 29.53058867) &gt;= 0.6875 &amp;&amp; ((([UTC_TIMESTAMP] / 86400000 - 10962.76) % 29.53058867) / 29.53058867) &lt; 0.8125</Expression>
                      <Expression name="moonWaningCres">((([UTC_TIMESTAMP] / 86400000 - 10962.76) % 29.53058867) / 29.53058867) &gt;= 0.8125 &amp;&amp; ((([UTC_TIMESTAMP] / 86400000 - 10962.76) % 29.53058867) / 29.53058867) &lt; 0.9375</Expression>
                    </Expressions>
                    <Compare expression="moonNew"><Ellipse x="8" y="8" width="80" height="80"><Fill color="#ee020617" /></Ellipse></Compare>
                    <Compare expression="moonWaxingCres"><Ellipse x="8" y="8" width="58" height="80"><Fill color="#e8020617" /></Ellipse></Compare>
                    <Compare expression="moonFirstQtr"><Rectangle x="8" y="8" width="40" height="80"><Fill color="#e8020617" /></Rectangle></Compare>
                    <Compare expression="moonWaxingGib"><Ellipse x="8" y="8" width="22" height="80"><Fill color="#d8020617" /></Ellipse></Compare>
                    <Compare expression="moonWaningGib"><Ellipse x="66" y="8" width="22" height="80"><Fill color="#d8020617" /></Ellipse></Compare>
                    <Compare expression="moonLastQtr"><Rectangle x="48" y="8" width="40" height="80"><Fill color="#e8020617" /></Rectangle></Compare>
                    <Compare expression="moonWaningCres"><Ellipse x="30" y="8" width="58" height="80"><Fill color="#e8020617" /></Ellipse></Compare>
                    <Default><Ellipse x="0" y="0" width="96" height="96"><Fill color="#00000000" /></Ellipse></Default>
                  </Condition>
                </PartDraw>
              </Group>
            </Compare>
            <Compare expression="skyCloudyDay">
              <PartImage x="-24" y="-24" width="498" height="498">
                <Image resource="sky_cloudy" />
              </PartImage>
              <PartDraw name="SkyCloudyVignette" x="0" y="0" width="450" height="450">
                <Rectangle x="0" y="0" width="450" height="450">
                  <Fill color="#00000000">
                    <LinearGradient startX="225" startY="0" endX="225" endY="440" colors="#00000000 #66000000 #ff000000" positions="0 0.56 0.94" />
                  </Fill>
                </Rectangle>
              </PartDraw>
              <PartDraw name="CloudySunMove" x="200" y="10" width="180" height="180" alpha="130">
                <Transform target="x" value="250">
                  <Animation interpolation="ACCELERATE_DECELERATE" duration="16" repeatMode="REVERSE" repeatCount="-1" />
                </Transform>
                <Ellipse x="30" y="30" width="120" height="120">
                  <Fill color="#66fde047">
                    <RadialGradient centerX="90" centerY="90" radius="60" colors="#ccffffff #44fde047 #00fde047" positions="0 0.45 1" />
                  </Fill>
                </Ellipse>
              </PartDraw>
              <PartDraw name="MovingCloudsFar" x="-180" y="48" width="240" height="90" alpha="175">
                <Transform target="x" value="490">
                  <Animation interpolation="LINEAR" duration="24" repeatCount="-1" />
                </Transform>
                <Ellipse x="10" y="24" width="120" height="58">
                  <Fill color="#bbffffff"><RadialGradient centerX="70" centerY="48" radius="58" colors="#eef8fafc #0094a3b8" positions="0 1" /></Fill>
                </Ellipse>
                <Ellipse x="88" y="10" width="138" height="68">
                  <Fill color="#bbffffff"><RadialGradient centerX="156" centerY="40" radius="66" colors="#ffffffff #0094a3b8" positions="0 1" /></Fill>
                </Ellipse>
              </PartDraw>
              <PartDraw name="MovingCloudsNear" x="-220" y="108" width="280" height="105" alpha="200">
                <Transform target="x" value="500">
                  <Animation interpolation="LINEAR" duration="15" repeatCount="-1" />
                </Transform>
                <Ellipse x="16" y="26" width="142" height="66">
                  <Fill color="#ccffffff"><RadialGradient centerX="86" centerY="55" radius="68" colors="#ffffffff #0064748b" positions="0 1" /></Fill>
                </Ellipse>
                <Ellipse x="115" y="14" width="150" height="76">
                  <Fill color="#ccffffff"><RadialGradient centerX="190" centerY="48" radius="72" colors="#eef1f5f9 #0064748b" positions="0 1" /></Fill>
                </Ellipse>
              </PartDraw>
            </Compare>
            <Compare expression="skyCloudyNight">
              <PartImage x="-28" y="-28" width="506" height="506">
                <Image resource="sky_night_clear" />
              </PartImage>
              <PartImage x="196" y="72" width="100" height="100" alpha="210">
                <Image resource="moon_full" />
              </PartImage>
              <PartDraw name="MovingNightClouds" x="-210" y="72" width="280" height="105" alpha="190">
                <Transform target="x" value="500">
                  <Animation interpolation="LINEAR" duration="16" repeatCount="-1" />
                </Transform>
                <Ellipse x="16" y="24" width="145" height="66">
                  <Fill color="#aa475569"><RadialGradient centerX="88" centerY="52" radius="68" colors="#cc94a3b8 #000f172a" positions="0 1" /></Fill>
                </Ellipse>
                <Ellipse x="115" y="14" width="150" height="74">
                  <Fill color="#aa334155"><RadialGradient centerX="190" centerY="48" radius="72" colors="#bbcbd5e1 #00020617" positions="0 1" /></Fill>
                </Ellipse>
              </PartDraw>
            </Compare>
            <Compare expression="skyDrizzle">
              <PartImage x="-24" y="-24" width="498" height="498">
                <Image resource="sky_drizzle" />
              </PartImage>
              <PartDraw name="SkyDrizzleVignette" x="0" y="0" width="450" height="450">
                <Rectangle x="0" y="0" width="450" height="450">
                  <Fill color="#00000000">
                    <LinearGradient startX="225" startY="0" endX="225" endY="440" colors="#00000000 #66000000 #ff000000" positions="0 0.56 0.94" />
                  </Fill>
                </Rectangle>
              </PartDraw>
              <PartDraw name="DrizzleCloudsDrift" x="-190" y="54" width="260" height="96" alpha="165">
                <Transform target="x" value="490">
                  <Animation interpolation="LINEAR" duration="17" repeatCount="-1" />
                </Transform>
                <Ellipse x="15" y="22" width="135" height="62">
                  <Fill color="#99cbd5e1"><RadialGradient centerX="82" centerY="50" radius="64" colors="#cccbd5e1 #00475569" positions="0 1" /></Fill>
                </Ellipse>
                <Ellipse x="108" y="12" width="142" height="70">
                  <Fill color="#99cbd5e1"><RadialGradient centerX="178" centerY="44" radius="68" colors="#bbe2e8f0 #00475569" positions="0 1" /></Fill>
                </Ellipse>
              </PartDraw>
              <PartDraw name="DrizzleStreaks" x="40" y="40" width="370" height="320" angle="14" alpha="165">
                <Transform target="y" value="180">
                  <Animation interpolation="LINEAR" duration="1.4" repeatCount="-1" />
                </Transform>
                <Line startX="45" startY="0" endX="45" endY="24"><Stroke color="#77bae6fd" thickness="1.5" cap="ROUND" /></Line>
                <Line startX="135" startY="40" endX="135" endY="66"><Stroke color="#77bae6fd" thickness="1.5" cap="ROUND" /></Line>
                <Line startX="235" startY="12" endX="235" endY="38"><Stroke color="#77bae6fd" thickness="1.5" cap="ROUND" /></Line>
                <Line startX="315" startY="55" endX="315" endY="80"><Stroke color="#77bae6fd" thickness="1.5" cap="ROUND" /></Line>
              </PartDraw>
            </Compare>
            <Compare expression="skyRain">
              <PartImage x="-24" y="-24" width="498" height="498">
                <Image resource="sky_rain" />
              </PartImage>
              <PartDraw name="SkyRainVignette" x="0" y="0" width="450" height="450">
                <Rectangle x="0" y="0" width="450" height="450">
                  <Fill color="#00000000">
                    <LinearGradient startX="225" startY="0" endX="225" endY="440" colors="#00000000 #66000000 #ff000000" positions="0 0.55 0.94" />
                  </Fill>
                </Rectangle>
              </PartDraw>
              <PartDraw name="RainCloudsDrift" x="-210" y="42" width="280" height="104" alpha="190">
                <Transform target="x" value="500">
                  <Animation interpolation="LINEAR" duration="13" repeatCount="-1" />
                </Transform>
                <Ellipse x="14" y="24" width="145" height="68">
                  <Fill color="#aa94a3b8"><RadialGradient centerX="86" centerY="54" radius="68" colors="#cc94a3b8 #001e293b" positions="0 1" /></Fill>
                </Ellipse>
                <Ellipse x="115" y="10" width="152" height="76">
                  <Fill color="#aa64748b"><RadialGradient centerX="190" centerY="44" radius="72" colors="#bbcbd5e1 #001e293b" positions="0 1" /></Fill>
                </Ellipse>
              </PartDraw>
              <PartDraw name="RainMultiLayer" x="30" y="20" width="390" height="360" angle="12" alpha="200">
                <Transform target="y" value="240">
                  <Animation interpolation="LINEAR" duration="0.8" repeatCount="-1" />
                </Transform>
                <Line startX="50" startY="0" endX="50" endY="38"><Stroke color="#aa7dd3fc" thickness="2" cap="ROUND" /></Line>
                <Line startX="125" startY="30" endX="125" endY="72"><Stroke color="#aa38bdf8" thickness="2.2" cap="ROUND" /></Line>
                <Line startX="205" startY="10" endX="205" endY="52"><Stroke color="#aa7dd3fc" thickness="2" cap="ROUND" /></Line>
                <Line startX="285" startY="45" endX="285" endY="86"><Stroke color="#aa38bdf8" thickness="2.2" cap="ROUND" /></Line>
                <Line startX="350" startY="20" endX="350" endY="60"><Stroke color="#aa7dd3fc" thickness="2" cap="ROUND" /></Line>
              </PartDraw>
            </Compare>
            <Compare expression="skyStorm">
              <PartImage x="-32" y="-32" width="514" height="514">
                <Image resource="sky_storm" />
              </PartImage>
              <PartDraw name="SkyStormVignette" x="0" y="0" width="450" height="450">
                <Rectangle x="0" y="0" width="450" height="450">
                  <Fill color="#00000000">
                    <LinearGradient startX="225" startY="0" endX="225" endY="440" colors="#00000000 #77000000 #ff000000" positions="0 0.52 0.92" />
                  </Fill>
                </Rectangle>
              </PartDraw>
              <PartDraw name="StormCloudsFast" x="-230" y="34" width="300" height="114" alpha="210">
                <Transform target="x" value="510">
                  <Animation interpolation="LINEAR" duration="9.5" repeatCount="-1" />
                </Transform>
                <Ellipse x="12" y="24" width="155" height="74">
                  <Fill color="#bb475569"><RadialGradient centerX="88" centerY="56" radius="74" colors="#cc64748b #000f172a" positions="0 1" /></Fill>
                </Ellipse>
                <Ellipse x="125" y="12" width="164" height="82">
                  <Fill color="#bb334155"><RadialGradient centerX="204" centerY="48" radius="78" colors="#cc94a3b8 #00020617" positions="0 1" /></Fill>
                </Ellipse>
              </PartDraw>
              <PartDraw name="StormIntenseRain" x="20" y="20" width="410" height="380" angle="18" alpha="220">
                <Transform target="y" value="280">
                  <Animation interpolation="LINEAR" duration="0.55" repeatCount="-1" />
                </Transform>
                <Line startX="40" startY="0" endX="40" endY="48"><Stroke color="#bb93c5fd" thickness="2.2" cap="ROUND" /></Line>
                <Line startX="115" startY="25" endX="115" endY="74"><Stroke color="#bb60a5fa" thickness="2.2" cap="ROUND" /></Line>
                <Line startX="195" startY="5" endX="195" endY="54"><Stroke color="#bb93c5fd" thickness="2.2" cap="ROUND" /></Line>
                <Line startX="275" startY="35" endX="275" endY="84"><Stroke color="#bb60a5fa" thickness="2.2" cap="ROUND" /></Line>
                <Line startX="355" startY="10" endX="355" endY="60"><Stroke color="#bb93c5fd" thickness="2.2" cap="ROUND" /></Line>
              </PartDraw>
            </Compare>
            <Compare expression="skyThunder">
              <PartImage x="-24" y="-24" width="498" height="498">
                <Image resource="sky_thunder" />
              </PartImage>
              <PartDraw name="SkyThunderVignette" x="0" y="0" width="450" height="450">
                <Rectangle x="0" y="0" width="450" height="450">
                  <Fill color="#00000000">
                    <LinearGradient startX="225" startY="0" endX="225" endY="440" colors="#00000000 #66000000 #ff000000" positions="0 0.54 0.92" />
                  </Fill>
                </Rectangle>
              </PartDraw>
              <PartDraw name="ThunderCloudsFast" x="-230" y="32" width="300" height="114" alpha="210">
                <Transform target="x" value="510">
                  <Animation interpolation="LINEAR" duration="9.0" repeatCount="-1" />
                </Transform>
                <Ellipse x="14" y="24" width="155" height="74">
                  <Fill color="#bb475569"><RadialGradient centerX="90" centerY="56" radius="74" colors="#cc818cf8 #000f172a" positions="0 1" /></Fill>
                </Ellipse>
                <Ellipse x="125" y="10" width="164" height="82">
                  <Fill color="#bb334155"><RadialGradient centerX="204" centerY="46" radius="78" colors="#cca78bfa #00020617" positions="0 1" /></Fill>
                </Ellipse>
              </PartDraw>
              <PartDraw name="LightningCloudFlash" x="65" y="24" width="320" height="160" alpha="0">
                <Transform target="alpha" value="195">
                  <Animation interpolation="ACCELERATE_DECELERATE" duration="3.8" repeatMode="REVERSE" repeatCount="-1" />
                </Transform>
                <Ellipse x="0" y="0" width="320" height="160">
                  <Fill color="#88c4b5fd">
                    <RadialGradient centerX="160" centerY="80" radius="150" colors="#ccf5f3ff #66818cf8 #00000000" positions="0 0.5 1" />
                  </Fill>
                </Ellipse>
              </PartDraw>
              <PartDraw name="ThunderHeavyRain" x="20" y="20" width="410" height="380" angle="18" alpha="220">
                <Transform target="y" value="280">
                  <Animation interpolation="LINEAR" duration="0.52" repeatCount="-1" />
                </Transform>
                <Line startX="55" startY="0" endX="55" endY="48"><Stroke color="#bbbae6fd" thickness="2.2" cap="ROUND" /></Line>
                <Line startX="155" startY="30" endX="155" endY="78"><Stroke color="#bbe0f2fe" thickness="2.2" cap="ROUND" /></Line>
                <Line startX="265" startY="10" endX="265" endY="58"><Stroke color="#bbbae6fd" thickness="2.2" cap="ROUND" /></Line>
                <Line startX="345" startY="35" endX="345" endY="84"><Stroke color="#bbe0f2fe" thickness="2.2" cap="ROUND" /></Line>
              </PartDraw>
            </Compare>
            <Default>
              <PartDraw name="SkyFallbackAmol" x="0" y="0" width="450" height="450">
                <Rectangle x="0" y="0" width="450" height="450">
                  <Fill color="#ff000000" />
                </Rectangle>
              </PartDraw>
            </Default>
          </Condition>
        </Group>

        <!-- Crystal Glassmorphism Frosted Cards (translúcidos na parte inferior-média deixando o céu/sol/lua livres) -->
        <Group name="WeatherGlassCardLayer" x="0" y="0" width="450" height="450">
          <Gyro
            x="clamp([ACCELEROMETER_ANGLE_X], -45, 45) * 0.16"
            y="clamp([ACCELEROMETER_ANGLE_Y], -45, 45) * 0.16" />
          <PartDraw name="GlassClockPanel" x="96" y="198" width="258" height="86" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <RoundRectangle x="0" y="0" width="258" height="86" cornerRadius="22">
              <Fill color="#1cffffff">
                <LinearGradient startX="129" startY="0" endX="129" endY="86" colors="#2cffffff #10ffffff" positions="0 1" />
              </Fill>
              <Stroke color="#66ffffff" thickness="1.4" />
            </RoundRectangle>
          </PartDraw>
          <PartDraw name="GlassMetricLeft" x="96" y="294" width="125" height="48" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <RoundRectangle x="0" y="0" width="125" height="48" cornerRadius="16">
              <Fill color="#1affffff" />
              <Stroke color="#55ffffff" thickness="1.2" />
            </RoundRectangle>
          </PartDraw>
          <PartDraw name="GlassMetricRight" x="229" y="294" width="125" height="48" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <RoundRectangle x="0" y="0" width="125" height="48" cornerRadius="16">
              <Fill color="#1affffff" />
              <Stroke color="#55ffffff" thickness="1.2" />
            </RoundRectangle>
          </PartDraw>
          <Condition>
            <Expressions>
              <Expression name="glassHasWeather">[WEATHER.IS_AVAILABLE] == 1</Expression>
            </Expressions>
            <Compare expression="glassHasWeather">
              <PartDraw name="GlassWeatherPill" x="126" y="44" width="198" height="32" alpha="255">
                <Variant mode="AMBIENT" target="alpha" value="0" />
                <RoundRectangle x="0" y="0" width="198" height="32" cornerRadius="16">
                  <Fill color="#20ffffff" />
                  <Stroke color="#66ffffff" thickness="1.2" />
                </RoundRectangle>
              </PartDraw>
              <PartText name="GlassWeatherText" x="132" y="47" width="186" height="24" alpha="255">
                <Variant mode="AMBIENT" target="alpha" value="0" />
                <Text align="CENTER">
                  <Font family="SYNC_TO_DEVICE" size="12" weight="SEMI_BOLD" color="#ffffffff">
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
          <DigitalClock name="GlassMainClock" x="96" y="210" width="258" height="64">
            <Variant mode="AMBIENT" target="y" value="182" />
            <TimeText format="HH:mm" align="CENTER" x="0" y="0" width="258" height="64">
              <Font family="SYNC_TO_DEVICE" size="52" weight="BOLD" color="#ffffffff" />
            </TimeText>
          </DigitalClock>
          <PartText name="GlassHeartText" x="100" y="305" width="117" height="28" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <Text align="CENTER">
              <Font family="SYNC_TO_DEVICE" size="14" weight="SEMI_BOLD" color="#fff8fafc">
                <Template>%d BPM
                  <Parameter expression="round([HEART_RATE])" />
                </Template>
              </Font>
            </Text>
          </PartText>
          <PartText name="GlassStepsText" x="233" y="305" width="117" height="28" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <Text align="CENTER">
              <Font family="SYNC_TO_DEVICE" size="14" weight="SEMI_BOLD" color="#fff8fafc">
                <Template>%d
                  <Parameter expression="[STEP_COUNT]" />
                </Template>
              </Font>
            </Text>
          </PartText>
          <PartText name="GlassBatteryText" x="155" y="348" width="140" height="20" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="190" />
            <Text align="CENTER">
              <Font family="SYNC_TO_DEVICE" size="11" weight="MEDIUM" color="#ffcbd5e1">
                <Template>Bateria %d%%
                  <Parameter expression="[BATTERY_PERCENT]" />
                </Template>
              </Font>
            </Text>
          </PartText>
        </Group>

        <!-- Camada frontal sobre o vidro: gotas reais de chuva escorrendo pela tela nos estados chuvosos -->
        <Group name="ScreenGlassDropletsOverlay" x="0" y="0" width="450" height="450" alpha="255">
          <Variant mode="AMBIENT" target="alpha" value="0" />
          <Condition>
            <Expressions>
              <Expression name="hasScreenRain">[WEATHER.IS_AVAILABLE] == 1 &amp;&amp; ([WEATHER.CONDITION_NAME] == "DRIZZLE" || [WEATHER.CONDITION_NAME] == "LIGHT_RAIN" || [WEATHER.CONDITION_NAME] == "RAIN" || [WEATHER.CONDITION_NAME] == "HEAVY_RAIN" || [WEATHER.CONDITION_NAME] == "STORM" || [WEATHER.CONDITION_NAME] == "THUNDERSTORM" || [WEATHER.CONDITION_NAME] == "THUNDER")</Expression>
            </Expressions>
            <Compare expression="hasScreenRain">
              <PartDraw name="GlassDropletsDripFast" x="70" y="45" width="310" height="320" alpha="195">
                <Transform target="y" value="230">
                  <Animation interpolation="ACCELERATE" duration="3.4" repeatCount="-1" />
                </Transform>
                <Ellipse x="34" y="18" width="8" height="11"><Fill color="#99e0f2fe" /><Stroke color="#aaffffff" thickness="0.8" /></Ellipse>
                <Ellipse x="148" y="64" width="7" height="10"><Fill color="#99e0f2fe" /><Stroke color="#aaffffff" thickness="0.8" /></Ellipse>
                <Ellipse x="258" y="34" width="9" height="12"><Fill color="#99e0f2fe" /><Stroke color="#aaffffff" thickness="0.8" /></Ellipse>
              </PartDraw>
              <PartDraw name="GlassDropletsDripSlow" x="95" y="70" width="260" height="300" alpha="175">
                <Transform target="y" value="190">
                  <Animation interpolation="ACCELERATE" duration="4.8" repeatCount="-1" />
                </Transform>
                <Ellipse x="42" y="32" width="6" height="8"><Fill color="#88bae6fd" /><Stroke color="#88ffffff" thickness="0.7" /></Ellipse>
                <Ellipse x="182" y="14" width="7" height="9"><Fill color="#88bae6fd" /><Stroke color="#88ffffff" thickness="0.7" /></Ellipse>
              </PartDraw>
            </Compare>
          </Condition>
        </Group>
      </ListOption>

      ${
        safeMode
          ? ''
          : `<ListOption id="1">
        <!-- MODELO 2 (Modo Dev): Fundo em Vídeo Animated WebP com Parallax 3D (±8 px) e ocultação no modo AMBIENT -->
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
      </ListOption>

      `
      }<ListOption id="${sorceressOptionId}">
        <!-- MODELO 3: Feiticeira do Caos AMOLED com Magia Escarlate 3D Reativa a Sensores -->
        <Group name="ScarletSorceressMagicLayer" x="0" y="0" width="450" height="450" alpha="255">
          <Variant mode="AMBIENT" target="alpha" value="0" />
          <Gyro
            x="clamp([ACCELEROMETER_ANGLE_X], -45, 45) * 0.1778"
            y="clamp([ACCELEROMETER_ANGLE_Y], -45, 45) * 0.1778" />
          <Condition>
            <Expressions>
              <Expression name="sorceressHexVortex">[BATTERY_IS_LOW] == 1 || round([HEART_RATE]) &gt;= 105 || [STEP_PERCENT] &gt;= 75 || abs([ACCELEROMETER_ANGLE_X]) &gt;= 25 || abs([ACCELEROMETER_ANGLE_Y]) &gt;= 25</Expression>
              <Expression name="sorceressAstralTrance">round([HEART_RATE]) &gt; 0 &amp;&amp; round([HEART_RATE]) &lt;= 64</Expression>
            </Expressions>
            <Compare expression="sorceressHexVortex">
              <PartImage x="-14" y="-14" width="478" height="478">
                <Image resource="sorceress_hex_vortex" />
              </PartImage>
            </Compare>
            <Compare expression="sorceressAstralTrance">
              <PartImage x="-14" y="-14" width="478" height="478">
                <Image resource="sorceress_astral_trance" />
              </PartImage>
            </Compare>
            <Default>
              <PartImage x="-14" y="-14" width="478" height="478">
                <Image resource="sorceress_chaos_cast" />
              </PartImage>
            </Default>
          </Condition>

          <!-- Mandalas Hexagramas Escarlates Girando em 3D -->
          <PartDraw name="SorceressHexMandala" x="115" y="128" width="220" height="220" pivotX="0.5" pivotY="0.5" alpha="160">
            <Transform target="angle" value="360">
              <Animation interpolation="LINEAR" duration="18" repeatCount="-1" />
            </Transform>
            <Arc x="0" y="0" width="220" height="220" startAngle="0" endAngle="360">
              <Stroke color="#88ff2a55" thickness="1.6" />
            </Arc>
            <Arc x="18" y="18" width="184" height="184" startAngle="20" endAngle="280">
              <Stroke color="#aaff4b76" thickness="1.4" cap="ROUND" />
            </Arc>
          </PartDraw>

          <PartDraw name="SorceressOrbLeft" x="136" y="216" width="64" height="64" pivotX="0.5" pivotY="0.5" alpha="190">
            <Transform target="angle" value="-360">
              <Animation interpolation="LINEAR" duration="8" repeatCount="-1" />
            </Transform>
            <Arc x="0" y="0" width="64" height="64" startAngle="0" endAngle="260">
              <Stroke color="#ccff1744" thickness="2.2" cap="ROUND" />
            </Arc>
          </PartDraw>
          <PartDraw name="SorceressOrbRight" x="250" y="216" width="64" height="64" pivotX="0.5" pivotY="0.5" alpha="190">
            <Transform target="angle" value="360">
              <Animation interpolation="LINEAR" duration="8" repeatCount="-1" />
            </Transform>
            <Arc x="0" y="0" width="64" height="64" startAngle="90" endAngle="350">
              <Stroke color="#ccff1744" thickness="2.2" cap="ROUND" />
            </Arc>
          </PartDraw>
        </Group>

        <!-- HUD Escarlate na borda segura (deixa o rosto e as esferas livres no centro) -->
        <Group name="ScarletSorceressHudLayer" x="0" y="0" width="450" height="450">
          <Gyro
            x="clamp([ACCELEROMETER_ANGLE_X], -45, 45) * 0.16"
            y="clamp([ACCELEROMETER_ANGLE_Y], -45, 45) * 0.16" />
          <PartDraw name="SorceressTopPill" x="126" y="44" width="198" height="32" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <RoundRectangle x="0" y="0" width="198" height="32" cornerRadius="16">
              <Fill color="#88000000" />
              <Stroke color="#55fb7185" thickness="1.2" />
            </RoundRectangle>
          </PartDraw>
          <Condition>
            <Expressions>
              <Expression name="sorceressHasWeather">[WEATHER.IS_AVAILABLE] == 1</Expression>
            </Expressions>
            <Compare expression="sorceressHasWeather">
              <PartText name="SorceressWeatherText" x="132" y="48" width="110" height="24" alpha="255">
                <Variant mode="AMBIENT" target="alpha" value="0" />
                <Text align="CENTER">
                  <Font family="SYNC_TO_DEVICE" size="11" weight="SEMI_BOLD" color="#ffffffff">
                    <Template>%s°%s
                      <Parameter expression="[WEATHER.TEMPERATURE]" />
                      <Parameter expression="[WEATHER.TEMPERATURE_UNIT] == 1 ? &quot;C&quot; : &quot;F&quot;" />
                    </Template>
                  </Font>
                </Text>
              </PartText>
            </Compare>
          </Condition>
          <PartText name="SorceressBatteryText" x="242" y="48" width="74" height="24" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <Text align="CENTER">
              <Font family="SYNC_TO_DEVICE" size="11" weight="SEMI_BOLD" color="#ffffe4e6">
                <Template>%d%%
                  <Parameter expression="[BATTERY_PERCENT]" />
                </Template>
              </Font>
            </Text>
          </PartText>
          <DigitalClock name="SorceressMainClock" x="96" y="294" width="258" height="54">
            <Variant mode="AMBIENT" target="y" value="182" />
            <TimeText format="HH:mm" align="CENTER" x="0" y="0" width="258" height="54">
              <Font family="SYNC_TO_DEVICE" size="46" weight="BOLD" color="#ffffffff" />
            </TimeText>
          </DigitalClock>
          <PartText name="SorceressHeartText" x="120" y="346" width="102" height="22" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <Text align="CENTER">
              <Font family="SYNC_TO_DEVICE" size="12" weight="SEMI_BOLD" color="#ffffe4e6">
                <Template>%d BPM
                  <Parameter expression="round([HEART_RATE])" />
                </Template>
              </Font>
            </Text>
          </PartText>
          <PartText name="SorceressStepsText" x="228" y="346" width="102" height="22" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <Text align="CENTER">
              <Font family="SYNC_TO_DEVICE" size="12" weight="SEMI_BOLD" color="#ffffe4e6">
                <Template>%d
                  <Parameter expression="[STEP_COUNT]" />
                </Template>
              </Font>
            </Text>
          </PartText>
        </Group>
      </ListOption>

      <ListOption id="${arcaneOptionId}">
        <!-- MODELO 4: Relíquia Arcana 3D AMOLED (Astrolábio Mecânico, Esfera Armilar & Ponteiros Híbridos) -->
        <Group name="ArcaneRelic3DLayer" x="0" y="0" width="450" height="450" alpha="255">
          <Variant mode="AMBIENT" target="alpha" value="0" />
          <Gyro
            x="clamp([ACCELEROMETER_ANGLE_X], -45, 45) * 0.1778"
            y="clamp([ACCELEROMETER_ANGLE_Y], -45, 45) * 0.1778" />
          <Condition>
            <Expressions>
              <Expression name="arcaneSanctum">[HOUR_0_23] &gt;= 18 || [HOUR_0_23] &lt; 6 || [BATTERY_IS_LOW] == 1 || round([HEART_RATE]) &gt;= 105 || [STEP_PERCENT] &gt;= 75</Expression>
            </Expressions>
            <Compare expression="arcaneSanctum">
              <PartImage x="-14" y="-14" width="478" height="478" pivotX="0.5" pivotY="0.5">
                <Transform target="angle" value="360">
                  <Animation interpolation="LINEAR" duration="90" repeatCount="-1" />
                </Transform>
                <Image resource="arcane_phoenix_ember" />
              </PartImage>
            </Compare>
            <Default>
              <PartImage x="-14" y="-14" width="478" height="478" pivotX="0.5" pivotY="0.5">
                <Transform target="angle" value="360">
                  <Animation interpolation="LINEAR" duration="90" repeatCount="-1" />
                </Transform>
                <Image resource="arcane_astrolabe_gold" />
              </PartImage>
            </Default>
          </Condition>

          <!-- Anéis Armilares Dourados 3D Girando em Profundidade -->
          <PartDraw name="ArcaneArmillaryOuter" x="61" y="61" width="328" height="328" pivotX="0.5" pivotY="0.5" alpha="210">
            <Transform target="angle" value="360">
              <Animation interpolation="LINEAR" duration="24" repeatCount="-1" />
            </Transform>
            <Arc x="0" y="0" width="328" height="328" startAngle="0" endAngle="285">
              <Stroke color="#ccfbbf24" thickness="2.0" cap="ROUND" />
            </Arc>
          </PartDraw>
          <PartDraw name="ArcaneArmillaryInner" x="93" y="93" width="264" height="264" pivotX="0.5" pivotY="0.5" alpha="195">
            <Transform target="angle" value="-360">
              <Animation interpolation="LINEAR" duration="16" repeatCount="-1" />
            </Transform>
            <Arc x="0" y="0" width="264" height="264" startAngle="40" endAngle="310">
              <Stroke color="#aafde047" thickness="1.6" cap="ROUND" />
            </Arc>
          </PartDraw>

          <!-- Ponteiros Analógicos 3D sobre o Astrolábio -->
          <AnalogClock x="0" y="0" width="450" height="450">
            <HourHand resource="hand_hour" x="219" y="139" width="12" height="104" pivotX="0.5" pivotY="0.82" />
            <MinuteHand resource="hand_minute" x="221" y="101" width="8" height="142" pivotX="0.5" pivotY="0.86" />
            <SecondHand resource="hand_second" x="223" y="83" width="4" height="168" pivotX="0.5" pivotY="0.84" />
          </AnalogClock>
        </Group>

        <!-- HUD Dourado da Relíquia na borda segura -->
        <Group name="ArcaneRelicHudLayer" x="0" y="0" width="450" height="450">
          <Gyro
            x="clamp([ACCELEROMETER_ANGLE_X], -45, 45) * 0.16"
            y="clamp([ACCELEROMETER_ANGLE_Y], -45, 45) * 0.16" />
          <PartDraw name="ArcaneTopPill" x="126" y="44" width="198" height="32" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <RoundRectangle x="0" y="0" width="198" height="32" cornerRadius="16">
              <Fill color="#99000000" />
              <Stroke color="#55fbbf24" thickness="1.2" />
            </RoundRectangle>
          </PartDraw>
          <Condition>
            <Expressions>
              <Expression name="arcaneHasWeather">[WEATHER.IS_AVAILABLE] == 1</Expression>
            </Expressions>
            <Compare expression="arcaneHasWeather">
              <PartText name="ArcaneWeatherText" x="132" y="48" width="110" height="24" alpha="255">
                <Variant mode="AMBIENT" target="alpha" value="0" />
                <Text align="CENTER">
                  <Font family="SYNC_TO_DEVICE" size="11" weight="SEMI_BOLD" color="#ffffffff">
                    <Template>%s°%s
                      <Parameter expression="[WEATHER.TEMPERATURE]" />
                      <Parameter expression="[WEATHER.TEMPERATURE_UNIT] == 1 ? &quot;C&quot; : &quot;F&quot;" />
                    </Template>
                  </Font>
                </Text>
              </PartText>
            </Compare>
          </Condition>
          <PartText name="ArcaneBatteryText" x="242" y="48" width="74" height="24" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <Text align="CENTER">
              <Font family="SYNC_TO_DEVICE" size="11" weight="SEMI_BOLD" color="#fffef3c7">
                <Template>%d%%
                  <Parameter expression="[BATTERY_PERCENT]" />
                </Template>
              </Font>
            </Text>
          </PartText>
          <DigitalClock name="ArcaneMainClock" x="135" y="302" width="180" height="38">
            <Variant mode="AMBIENT" target="x" value="96" />
            <Variant mode="AMBIENT" target="y" value="182" />
            <Variant mode="AMBIENT" target="width" value="258" />
            <Variant mode="AMBIENT" target="height" value="64" />
            <TimeText format="HH:mm" align="CENTER" x="0" y="0" width="180" height="38">
              <Font family="SYNC_TO_DEVICE" size="28" weight="BOLD" color="#ffffffff" />
            </TimeText>
          </DigitalClock>
          <PartText name="ArcaneHeartText" x="120" y="344" width="102" height="22" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <Text align="CENTER">
              <Font family="SYNC_TO_DEVICE" size="12" weight="SEMI_BOLD" color="#fffef3c7">
                <Template>%d BPM
                  <Parameter expression="round([HEART_RATE])" />
                </Template>
              </Font>
            </Text>
          </PartText>
          <PartText name="ArcaneStepsText" x="228" y="344" width="102" height="22" alpha="255">
            <Variant mode="AMBIENT" target="alpha" value="0" />
            <Text align="CENTER">
              <Font family="SYNC_TO_DEVICE" size="12" weight="SEMI_BOLD" color="#fffef3c7">
                <Template>%d
                  <Parameter expression="[STEP_COUNT]" />
                </Template>
              </Font>
            </Text>
          </PartText>
        </Group>
      </ListOption>
    </ListConfiguration>

    <!-- RF03: Arco circular de progresso fino na borda extrema (436x436, r=218), opcional via showStepArc -->
    <BooleanConfiguration id="showStepArc">
      <BooleanOption id="TRUE">
        <PartDraw name="StepProgressTrack" x="7" y="7" width="436" height="436" alpha="235">
          <Variant mode="AMBIENT" target="alpha" value="65" />
          <Arc x="0" y="0" width="436" height="436" startAngle="0" endAngle="360">
            <Stroke color="#24ffffff" thickness="3.5" cap="ROUND" />
          </Arc>
          <Arc x="0" y="0" width="436" height="436" startAngle="0" endAngle="360">
            <Transform target="endAngle" value="360 * clamp([STEP_PERCENT], 0, 100) / 100" />
            <Stroke color="${accent.primary.replace('#', '#ff')}" thickness="3.5" cap="ROUND" />
          </Arc>
        </PartDraw>
      </BooleanOption>
    </BooleanConfiguration>

    <!-- RNF03: Camada Vetorial Always-On Display (AOD AMOLED de baixo OPR, ativa apenas em AMBIENT) -->
    <Group name="AmbientArtworkLayer" x="0" y="0" width="450" height="450" alpha="0">
      <Variant mode="AMBIENT" target="alpha" value="255" />
      <ListConfiguration id="aodStyle">
        <ListOption id="0">
          <PartDraw name="AmbientAstralEclipse" x="43" y="43" width="364" height="364" alpha="220">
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

    ${
      safeMode
        ? ''
        : `<!-- RF02: Camada de Ícones e Telemetria na Borda com Parallax 3D (±16 px) (Ativa no Modelo Avatar Dev) -->
    <ListConfiguration id="watchModel">
      <ListOption id="1">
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
              <PartText name="WeatherWidget" x="112" y="46" width="152" height="22" alpha="255">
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
                <Template>%d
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
              <PartText name="BatteryAlertText" x="268" y="46" width="68" height="22" alpha="255">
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
              <PartText name="BatteryNormalText" x="268" y="46" width="68" height="22" alpha="255">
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
        </Group>
      </ListOption>
    </ListConfiguration>`
    }

    <!-- RF06: ComplicationSlot enxuto na base (compartilhado entre os modelos) -->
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
            <Fill color="#28ffffff" />
            <Stroke color="#66ffffff" thickness="1.2" />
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
            <Fill color="#28ffffff" />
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
  </Scene>
</WatchFace>`;
}

export function generateAndroidManifestXml(_state: WatchSensorState): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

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
        versionCode = 9
        versionName = "1.1.1"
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
    inputs:
      allow_new_keystore:
        description: 'Permitir gerar keystore NOVA se Secrets nao existirem (NAO use para atualizar a 1.0.5!)'
        required: false
        default: 'false'
        type: choice
        options:
          - 'false'
          - 'true'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout projeto
        uses: actions/checkout@v4

      - name: Validar regra permanente de versionCode (Relogio 1..9999 | Celular 10000+)
        run: |
          WATCH_CODE=$(grep -E '^[[:space:]]*versionCode[[:space:]]*=' app/build.gradle.kts | head -n1 | tr -dc '0-9')
          PHONE_CODE=$(grep -E '^[[:space:]]*versionCode[[:space:]]*=' phone/build.gradle.kts | head -n1 | tr -dc '0-9')
          echo "WATCH versionCode = $WATCH_CODE"
          echo "PHONE versionCode = $PHONE_CODE"
          if [ -z "$WATCH_CODE" ] || [ -z "$PHONE_CODE" ]; then
            echo "ERRO: Nao foi possivel ler versionCode de app/ e phone/."
            exit 1
          fi
          if [ "$WATCH_CODE" -lt 1 ] || [ "$WATCH_CODE" -ge 10000 ]; then
            echo "ERRO: versionCode do relogio ($WATCH_CODE) deve ficar entre 1 e 9999 (subindo de 1 em 1)."
            exit 1
          fi
          EXPECTED_PHONE=$((10000 + WATCH_CODE))
          if [ "$PHONE_CODE" -lt 10000 ] || [ "$PHONE_CODE" -ne "$EXPECTED_PHONE" ]; then
            echo "ERRO: versionCode do telefone ($PHONE_CODE) deve seguir o padrao permanente 10000 + watch ($EXPECTED_PHONE)."
            exit 1
          fi
          echo "OK: Regra permanente validada (Watch $WATCH_CODE / Phone $PHONE_CODE)."

      - name: Configurar JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Configurar Android SDK
        uses: android-actions/setup-android@v3

      - name: Instalar plataformas Android (Wear OS API ${state.targetSdk} + Telefone API 36)
        run: sdkmanager "platforms;android-${state.targetSdk}" "platforms;android-36" "build-tools;35.0.0"

      - name: Conferir imagens de previa do modulo :phone
        run: |
          for img in preview_weather.jpg preview_sorceress.jpg preview_arcane.jpg; do
            if [ ! -f "phone/src/main/res/drawable-nodpi/$img" ]; then
              echo "ERRO: imagem obrigatoria ausente: phone/src/main/res/drawable-nodpi/$img"
              exit 1
            fi
          done
          echo "OK: todas as 3 previas do app companheiro presentes."

      - name: Configurar Gradle 8.7
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.7'

      - name: Gerar APK Debug (para instalar no relógio sem PC)
        run: gradle assembleDebug

      - name: Publicar artifact APK Debug (Relógio Wear OS)
        uses: actions/upload-artifact@v4
        with:
          name: watchface-debug-apk
          path: app/build/outputs/apk/debug/*.apk

      - name: Publicar artifact APK Debug (App Celular Companheiro)
        uses: actions/upload-artifact@v4
        with:
          name: companion-phone-debug-apk
          path: phone/build/outputs/apk/debug/*.apk

      - name: Preparar e validar chave de assinatura da 1.0.5 (Play Store)
        id: keystore
        env:
          SIGNING_KEY_BASE64: \${{ secrets.SIGNING_KEY_BASE64 }}
          SIGNING_STORE_PASSWORD: \${{ secrets.SIGNING_STORE_PASSWORD }}
          SIGNING_KEY_ALIAS: \${{ secrets.SIGNING_KEY_ALIAS }}
          SIGNING_KEY_PASSWORD: \${{ secrets.SIGNING_KEY_PASSWORD }}
          EXPECTED_UPLOAD_CERT_SHA256: \${{ secrets.EXPECTED_UPLOAD_CERT_SHA256 }}
          ALLOW_NEW_KEYSTORE: \${{ github.event.inputs.allow_new_keystore || 'false' }}
        run: |
          if [ -n "$SIGNING_KEY_BASE64" ]; then
            if [ -z "$SIGNING_STORE_PASSWORD" ] || [ -z "$SIGNING_KEY_ALIAS" ] || [ -z "$SIGNING_KEY_PASSWORD" ]; then
              echo "ERRO: Um ou mais Secrets estao vazios (SIGNING_STORE_PASSWORD, SIGNING_KEY_ALIAS, SIGNING_KEY_PASSWORD)."
              exit 1
            fi
            echo "$SIGNING_KEY_BASE64" | base64 --decode > release-keystore.jks
            CERT_SHA256=$(LC_ALL=C keytool -list -v -keystore release-keystore.jks -alias "$SIGNING_KEY_ALIAS" -storepass "$SIGNING_STORE_PASSWORD" | grep -m1 "SHA256:" | awk '{print $2}' | tr -d '[:space:]:' | tr 'a-f' 'A-F')
            if [ -z "$CERT_SHA256" ]; then
              echo "ERRO: Nao foi possivel ler o certificado SHA-256 com o alias/senha informados nos Secrets."
              exit 1
            fi
            echo "UPLOAD_CERT_SHA256 (keystore dos Secrets): $CERT_SHA256"
            if [ -n "$EXPECTED_UPLOAD_CERT_SHA256" ]; then
              NORM_EXPECTED=$(echo "$EXPECTED_UPLOAD_CERT_SHA256" | tr -d '[:space:]:' | tr 'a-f' 'A-F')
              NORM_ACTUAL=$(echo "$CERT_SHA256" | tr -d '[:space:]:' | tr 'a-f' 'A-F')
              GOOGLE_APP_SIGNING_SHA256="5259608953526F3C79D3D875A7747F998E25DBB9A07CFFF08985CF3056A87484"
              if [ "$NORM_EXPECTED" = "$GOOGLE_APP_SIGNING_SHA256" ]; then
                echo "ERRO: Voce colocou o SHA-256 da CHAVE DE ASSINATURA DO APP (Google Play) em EXPECTED_UPLOAD_CERT_SHA256!"
                echo "Use apenas o SHA-256 da CHAVE DE UPLOAD (40A0A01F...C507)."
                exit 1
              fi
              if [ "$NORM_ACTUAL" != "$NORM_EXPECTED" ]; then
                echo "ERRO CRITICO: A keystore dos Secrets DIVERGE da chave de upload da 1.0.5!"
                echo "Esperado (Play Console - upload): $NORM_EXPECTED"
                echo "Encontrado (Secrets):             $NORM_ACTUAL"
                exit 1
              fi
              echo "OK: Certificado SHA-256 da chave de upload identico ao esperado."
            else
              echo "AVISO: Secret EXPECTED_UPLOAD_CERT_SHA256 nao definido."
              echo "Confira se o SHA256 acima bate com a CHAVE DE UPLOAD (40A0A01F...C507 — nao confunda com a chave do Google)."
            fi
            echo "STORE_FILE=$(pwd)/release-keystore.jks" >> $GITHUB_ENV
            echo "STORE_PASS=$SIGNING_STORE_PASSWORD" >> $GITHUB_ENV
            echo "KEY_ALIAS=$SIGNING_KEY_ALIAS" >> $GITHUB_ENV
            echo "KEY_PASS=$SIGNING_KEY_PASSWORD" >> $GITHUB_ENV
            echo "generated=false" >> $GITHUB_OUTPUT
          elif [ "$ALLOW_NEW_KEYSTORE" = "true" ]; then
            RAND_PASS="WffWatch7Key2026!"
            keytool -genkeypair -v -keystore release-keystore.jks -storetype PKCS12 -keyalg RSA -keysize 2048 -validity 10000 -alias watchfacekey -storepass "$RAND_PASS" -keypass "$RAND_PASS" -dname "CN=WatchFace WFF, OU=WearOS, O=Studio, L=SaoPaulo, ST=SP, C=BR"
            echo "STORE_FILE=$(pwd)/release-keystore.jks" >> $GITHUB_ENV
            echo "STORE_PASS=$RAND_PASS" >> $GITHUB_ENV
            echo "KEY_ALIAS=watchfacekey" >> $GITHUB_ENV
            echo "KEY_PASS=$RAND_PASS" >> $GITHUB_ENV
            echo "generated=true" >> $GITHUB_OUTPUT
          else
            echo "ERRO: Secret SIGNING_KEY_BASE64 ausente!"
            echo "Para atualizar a versao 1.0.5 sem perder tempo com recusa no Console, configure nos Secrets do GitHub:"
            echo "  SIGNING_KEY_BASE64, SIGNING_STORE_PASSWORD, SIGNING_KEY_ALIAS, SIGNING_KEY_PASSWORD"
            echo "  (opcional: EXPECTED_UPLOAD_CERT_SHA256 copiado do Play Console > Integridade do app)"
            exit 1
          fi

      - name: Gerar App Bundles (.aab assinados para Google Play — Relógio + Celular)
        env:
          SIGNING_STORE_FILE: \${{ env.STORE_FILE }}
          SIGNING_STORE_PASSWORD: \${{ env.STORE_PASS }}
          SIGNING_KEY_ALIAS: \${{ env.KEY_ALIAS }}
          SIGNING_KEY_PASSWORD: \${{ env.KEY_PASS }}
        run: gradle bundleRelease

      - name: Confirmar SHA-256 dos 2 AABs e mesma assinatura nos dois
        run: |
          WATCH_AAB=$(ls app/build/outputs/bundle/release/*.aab | head -n1)
          PHONE_AAB=$(ls phone/build/outputs/bundle/release/*.aab | head -n1)
          sha256sum "$WATCH_AAB" "$PHONE_AAB"
          WATCH_CERT=$(LC_ALL=C keytool -printcert -jarfile "$WATCH_AAB" | grep -m1 "SHA256:" | awk '{print $2}' | tr -d '[:space:]:' | tr 'a-f' 'A-F')
          PHONE_CERT=$(LC_ALL=C keytool -printcert -jarfile "$PHONE_AAB" | grep -m1 "SHA256:" | awk '{print $2}' | tr -d '[:space:]:' | tr 'a-f' 'A-F')
          echo "Assinatura WATCH AAB: $WATCH_CERT"
          echo "Assinatura PHONE AAB: $PHONE_CERT"
          if [ -z "$WATCH_CERT" ] || [ "$WATCH_CERT" != "$PHONE_CERT" ]; then
            echo "ERRO: Os dois AABs NAO foram assinados com a mesma keystore!"
            exit 1
          fi
          echo "OK: Ambos os AABs assinados com a mesma keystore."

      - name: Validar ambos os AABs com bundletool e WFF validator
        run: |
          WATCH_AAB=$(ls app/build/outputs/bundle/release/*.aab | head -n1)
          PHONE_AAB=$(ls phone/build/outputs/bundle/release/*.aab | head -n1)
          curl -sSL -o bundletool.jar https://github.com/google/bundletool/releases/download/1.17.2/bundletool-all-1.17.2.jar
          java -jar bundletool.jar validate --bundle="$WATCH_AAB"
          java -jar bundletool.jar validate --bundle="$PHONE_AAB"
          echo "OK: bundletool validou os 2 AABs."
          if curl -sfL -o wff-validator.jar https://github.com/google/watchface/releases/latest/download/wff-validator.jar; then
            java -jar wff-validator.jar 2 app/src/main/res/raw/watchface.xml
          else
            echo "AVISO: download automatico do wff-validator indisponivel; valide tambem no Play Console."
          fi

      - name: Publicar artifact AAB Play Store (Relógio WFF v2 — versionCode 9)
        uses: actions/upload-artifact@v4
        with:
          name: watchface-playstore-aab
          path: app/build/outputs/bundle/release/*.aab

      - name: Publicar artifact AAB Play Store (Celular Companheiro — versionCode 10009)
        uses: actions/upload-artifact@v4
        with:
          name: companion-phone-playstore-aab
          path: phone/build/outputs/bundle/release/*.aab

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

export function generateLocalizedStringsFiles(
  state: WatchSensorState
): { path: string; content: string }[] {
  const baseName = state.watchFaceName.trim() || 'Nebula Pulse Trio';

  interface WatchStringsLocale {
    dir: string;
    name: string;
    watchModel: string;
    modelWeather: string;
    modelAvatar: string;
    modelSorceress: string;
    modelArcane: string;
    accentColor: string;
    colorOrbital: string;
    colorVital: string;
    colorAmber: string;
    colorCrimson: string;
    showSeconds: string;
    showStepArc: string;
    aodStyle: string;
    aodEclipse: string;
    aodRing: string;
    aodPure: string;
  }

  const locales: WatchStringsLocale[] = [
    {
      dir: 'values',
      name: baseName,
      watchModel: 'Watch Face Style',
      modelWeather: 'Crystal Weather Glass',
      modelAvatar: 'Astral Avatar',
      modelSorceress: 'Crimson Aura AMOLED',
      modelArcane: 'Arcane Astrolabe 3D',
      accentColor: 'Accent Color',
      colorOrbital: 'Orbital Blue',
      colorVital: 'Vital Green',
      colorAmber: 'Chrono Amber',
      colorCrimson: 'Crimson Ruby',
      showSeconds: 'Show Seconds',
      showStepArc: 'Step Goal Arc',
      aodStyle: 'Always-On Style (AOD)',
      aodEclipse: 'Astral Eclipse',
      aodRing: 'Singularity Ring',
      aodPure: 'Pure AMOLED',
    },
    {
      dir: 'values-pt-rBR',
      name: `${baseName} AMOLED`,
      watchModel: 'Modelo do Mostrador',
      modelWeather: 'Clima Crystal Glass AMOLED',
      modelAvatar: 'Avatar Astral',
      modelSorceress: 'Feiticeira do Caos AMOLED',
      modelArcane: 'Relíquia Arcana 3D AMOLED',
      accentColor: 'Cor de Destaque',
      colorOrbital: 'Azul Orbital',
      colorVital: 'Verde Vital',
      colorAmber: 'Âmbar Crono',
      colorCrimson: 'Rubi Esporte',
      showSeconds: 'Exibir Segundos',
      showStepArc: 'Arco de Passos na Borda',
      aodStyle: 'Estilo Always-On (AOD)',
      aodEclipse: 'Eclipse Astral',
      aodRing: 'Anel Singularidade',
      aodPure: 'Puro AMOLED',
    },
    {
      dir: 'values-es',
      name: `${baseName} AMOLED 3D`,
      watchModel: 'Estilo de Esfera',
      modelWeather: 'Clima Cristal AMOLED',
      modelAvatar: 'Avatar Astral',
      modelSorceress: 'Aura Carmesí AMOLED',
      modelArcane: 'Astrolabio Arcano 3D',
      accentColor: 'Color de Acento',
      colorOrbital: 'Azul Orbital',
      colorVital: 'Verde Vital',
      colorAmber: 'Ámbar Crono',
      colorCrimson: 'Rubí Deportivo',
      showSeconds: 'Mostrar Segundos',
      showStepArc: 'Arco de Pasos',
      aodStyle: 'Estilo Always-On (AOD)',
      aodEclipse: 'Eclipse Astral',
      aodRing: 'Anillo Singularidad',
      aodPure: 'AMOLED Puro',
    },
    {
      dir: 'values-de',
      name: `${baseName} 3D`,
      watchModel: 'Zifferblatt-Stil',
      modelWeather: 'Kristall-Wetter AMOLED',
      modelAvatar: 'Astral-Avatar',
      modelSorceress: 'Karmesin-Aura AMOLED',
      modelArcane: 'Arkanes Astrolabium 3D',
      accentColor: 'Akzentfarbe',
      colorOrbital: 'Orbitalblau',
      colorVital: 'Vitalgrün',
      colorAmber: 'Chrono-Bernstein',
      colorCrimson: 'Rubinrot',
      showSeconds: 'Sekunden anzeigen',
      showStepArc: 'Schrittbogen',
      aodStyle: 'Always-On-Stil (AOD)',
      aodEclipse: 'Astral-Finsternis',
      aodRing: 'Singularitätsring',
      aodPure: 'Reines AMOLED',
    },
    {
      dir: 'values-fr',
      name: `${baseName} 3D`,
      watchModel: 'Style de Cadran',
      modelWeather: 'Météo Cristal AMOLED',
      modelAvatar: 'Avatar Astral',
      modelSorceress: 'Aura Pourpre AMOLED',
      modelArcane: 'Astrolabe Arcane 3D',
      accentColor: 'Couleur d\\\'Accent',
      colorOrbital: 'Bleu Orbital',
      colorVital: 'Vert Vital',
      colorAmber: 'Ambre Chrono',
      colorCrimson: 'Rubis Sport',
      showSeconds: 'Afficher Secondes',
      showStepArc: 'Arc de Pas',
      aodStyle: 'Style Always-On (AOD)',
      aodEclipse: 'Éclipse Astrale',
      aodRing: 'Anneau Singularité',
      aodPure: 'AMOLED Pur',
    },
    {
      dir: 'values-ko',
      name: `${baseName} 3D 트리오`,
      watchModel: '워치 페이스 스타일',
      modelWeather: '크리스탈 날씨 AMOLED',
      modelAvatar: '아스트랄 아바타',
      modelSorceress: '크림슨 오라 AMOLED',
      modelArcane: '아케인 아스트롤라베 3D',
      accentColor: '강조 색상',
      colorOrbital: '오비탈 블루',
      colorVital: '바이탈 그린',
      colorAmber: '크로노 앰버',
      colorCrimson: '크림슨 루비',
      showSeconds: '초 표시',
      showStepArc: '걸음 아크 표시',
      aodStyle: 'AOD 스타일',
      aodEclipse: '아스트랄 이클립스',
      aodRing: '싱귤래리티 링',
      aodPure: '순수 AMOLED',
    },
    {
      dir: 'values-ja',
      name: `${baseName} 3D トリオ`,
      watchModel: '文字盤スタイル',
      modelWeather: 'クリスタル天気 AMOLED',
      modelAvatar: 'アストラルアバター',
      modelSorceress: 'クリムゾンオーラ AMOLED',
      modelArcane: 'アーケイン星盤 3D',
      accentColor: 'アクセントカラー',
      colorOrbital: 'オービタルブルー',
      colorVital: 'バイタルグリーン',
      colorAmber: 'クロノアンバー',
      colorCrimson: 'クリムゾンルビー',
      showSeconds: '秒を表示',
      showStepArc: '歩数アーク表示',
      aodStyle: 'AOD スタイル',
      aodEclipse: 'アストラルエクリプス',
      aodRing: 'シンギュラリティリング',
      aodPure: 'ピュア AMOLED',
    },
  ];

  return locales.map((loc) => ({
    path: `app/src/main/res/${loc.dir}/strings.xml`,
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="watch_face_name">${escapeXmlAttr(loc.name)}</string>
    <string name="cfg_watch_model">${escapeXmlAttr(loc.watchModel)}</string>
    <string name="cfg_model_weather">${escapeXmlAttr(loc.modelWeather)}</string>
    <string name="cfg_model_avatar">${escapeXmlAttr(loc.modelAvatar)}</string>
    <string name="cfg_model_sorceress">${escapeXmlAttr(loc.modelSorceress)}</string>
    <string name="cfg_model_arcane">${escapeXmlAttr(loc.modelArcane)}</string>
    <string name="cfg_accent_color">${escapeXmlAttr(loc.accentColor)}</string>
    <string name="cfg_color_orbital">${escapeXmlAttr(loc.colorOrbital)}</string>
    <string name="cfg_color_vital">${escapeXmlAttr(loc.colorVital)}</string>
    <string name="cfg_color_amber">${escapeXmlAttr(loc.colorAmber)}</string>
    <string name="cfg_color_crimson">${escapeXmlAttr(loc.colorCrimson)}</string>
    <string name="cfg_show_seconds">${escapeXmlAttr(loc.showSeconds)}</string>
    <string name="cfg_show_step_arc">${escapeXmlAttr(loc.showStepArc)}</string>
    <string name="cfg_aod_style">${escapeXmlAttr(loc.aodStyle)}</string>
    <string name="cfg_aod_eclipse">${escapeXmlAttr(loc.aodEclipse)}</string>
    <string name="cfg_aod_ring">${escapeXmlAttr(loc.aodRing)}</string>
    <string name="cfg_aod_pure">${escapeXmlAttr(loc.aodPure)}</string>
</resources>
`,
  }));
}

export function generateRootBuildGradleKts(): string {
  return `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.24" apply false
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
include(":app", ":phone")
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

export function generateHourHandVectorXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="12dp"
    android:height="104dp"
    android:viewportWidth="12"
    android:viewportHeight="104">
    <path
        android:fillColor="#FFFBBF24"
        android:pathData="M6,2 L10.5,24 L8.5,88 L6,101 L3.5,88 L1.5,24 Z" />
    <path
        android:fillColor="#FFFEF08A"
        android:pathData="M6,6 L7.8,25 L6.8,84 L6,88 Z" />
    <path
        android:fillColor="#FF0F172A"
        android:pathData="M6,82 A3.5,3.5 0 1,1 5.99,82 Z" />
</vector>
`;
}

export function generateMinuteHandVectorXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="8dp"
    android:height="142dp"
    android:viewportWidth="8"
    android:viewportHeight="142">
    <path
        android:fillColor="#FFF8FAFC"
        android:pathData="M4,2 L7.2,24 L5.8,125 L4,139 L2.2,125 L0.8,24 Z" />
    <path
        android:fillColor="#FFFBBF24"
        android:pathData="M4,8 L5.2,24 L4.6,120 L3.4,120 L2.8,24 Z" />
</vector>
`;
}

export function generateSecondHandVectorXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="4dp"
    android:height="168dp"
    android:viewportWidth="4"
    android:viewportHeight="168">
    <path
        android:fillColor="#FFFB7185"
        android:pathData="M2,1 L3,26 L2.7,166 L1.3,166 L1,26 Z" />
    <path
        android:fillColor="#FFFDE047"
        android:pathData="M2,138 A1.9,1.9 0 1,1 1.99,138 Z" />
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
   - app/src/main/res/values/strings.xml (+ values-pt-rBR, es, de, fr, ko, ja)
   - PLAY_STORE_LISTING_GLOBAL.txt (Preços globais, promo 50% OFF e textos em 6 idiomas)
   - app/src/main/res/xml/watch_face_info.xml
   - app/src/main/res/raw/watchface.xml
   - app/src/main/res/drawable/ic_heart_pulse.xml
   - app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml (ícone circular WO-G4)
   - ${
     state.playStoreSafeExport
       ? `Pacote Comercial Limpo (3 Modelos Originais AMOLED: Clima Crystal Glass, Feiticeira do Caos, Relíquia Arcana 3D)`
       : state.video.presetId === 'avatar-singularidade'
       ? `app/src/main/res/drawable-nodpi/avatar_vigilance.webp
   - app/src/main/res/drawable-nodpi/avatar_energy_strike.webp
   - app/src/main/res/drawable-nodpi/avatar_lotus_meditation.webp
   - app/src/main/res/drawable-nodpi/avatar_orbital_vortex.webp`
       : `app/src/main/res/drawable-nodpi/bg_${state.video.presetId.replace(/-/g, '_')}.webp`
   }
   - app/src/main/res/drawable-nodpi/bg_thumbnail.png
   - app/src/main/res/drawable-nodpi/sky_clear.jpg (e sky_cloudy, sky_drizzle, sky_rain, sky_storm, sky_thunder, sky_night_clear, moon_full, sorceress_*, arcane_*)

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
