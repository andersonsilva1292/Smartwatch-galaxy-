import { useEffect, useMemo, useRef, useState } from 'react';
import {
  SamsungBatteryIcon,
  SamsungHealthHeartIcon,
  SamsungHealthStepsIcon,
  SamsungWeatherIcon,
} from './SamsungOneUiIcons';
import skyClearImg from '../assets/images/weather_sky_clear_1797513779919.jpg';
import skyCloudyImg from '../assets/images/weather_sky_cloudy_1797513780339.jpg';
import skyDrizzleImg from '../assets/images/weather_sky_drizzle_1797513781486.jpg';
import skyRainImg from '../assets/images/weather_sky_rain_1797513781604.jpg';
import skyStormImg from '../assets/images/weather_sky_storm_1797513781638.jpg';
import skyThunderImg from '../assets/images/weather_sky_thunder_1797513782439.jpg';
import skyNightClearImg from '../assets/images/weather_sky_night_clear_1797514540280.jpg';
import moonFullDiscImg from '../assets/images/moon_full_disc_1797514539750.jpg';
import type { WatchSensorState, WeatherConditionId } from '../types/wff';
import {
  getWeatherLabelPt,
  isNightSkyActive,
  resolveMoonPhase,
  type ConcreteMoonPhaseId,
} from '../utils/wffMath';

export const WEATHER_SKY_IMAGES: Record<WeatherConditionId, string> = {
  CLEAR: skyClearImg,
  PARTLY_CLOUDY: skyCloudyImg,
  DRIZZLE: skyDrizzleImg,
  RAIN: skyRainImg,
  STORM: skyStormImg,
  THUNDERSTORM: skyThunderImg,
  FOG: skyDrizzleImg,
  WINDY: skyStormImg,
};

interface IosWeatherGlassFaceProps {
  state: WatchSensorState;
  isAmbient: boolean;
  currentHour24: number;
  currentDate: Date;
  displayHoursMinutes: string;
  displaySeconds: string;
  dateLabel: string;
  roundedBpm: number;
  beatDurationMs: number;
  stepPercent: number;
  batteryLow: boolean;
  accentPrimary: string;
  bgParallaxX: number;
  bgParallaxY: number;
  fgParallaxX: number;
  fgParallaxY: number;
  burnShiftX: number;
  burnShiftY: number;
  onHeartTap: () => void;
  onStepsTap: () => void;
  onBatteryTap: () => void;
  onSpawnRipple: (x: number, y: number, color: string) => void;
}

interface CloudLobe {
  ox: number;
  oy: number;
  r: number;
}

interface VolumetricCloud {
  x: number;
  y: number;
  z: number;
  speed: number;
  driftYPhase: number;
  scale: number;
  opacity: number;
  lobes: CloudLobe[];
}

interface RainDrop {
  x: number;
  y: number;
  z: number;
  len: number;
  speed: number;
  thickness: number;
  alpha: number;
}

interface RimSplash {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface SunMote {
  x: number;
  y: number;
  z: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
}

interface StarParticle {
  x: number;
  y: number;
  z: number;
  r: number;
  phase: number;
  twinkleSpeed: number;
  rgb: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
  maxLife: number;
}

interface ScreenDroplet {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  mass: number;
  dripping: boolean;
  wobblePhase: number;
  life: number;
  maxLife: number;
  impactRing: number;
  trail: { x: number; y: number; r: number; alpha: number }[];
}

interface BoltSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
}

function createCloudCluster(z: number, yRange: [number, number], scaleBase: number): VolumetricCloud {
  const lobeCount = 5 + Math.floor(Math.random() * 4);
  const lobes: CloudLobe[] = [];
  for (let i = 0; i < lobeCount; i++) {
    const t = lobeCount > 1 ? i / (lobeCount - 1) - 0.5 : 0;
    const centerBias = 1 - Math.abs(t) * 0.7;
    lobes.push({
      ox: t * 115 + (Math.random() - 0.5) * 18,
      oy: -centerBias * 16 + (Math.random() - 0.5) * 14,
      r: (24 + centerBias * 26 + Math.random() * 12) * scaleBase,
    });
  }
  return {
    x: Math.random() * 580 - 90,
    y: yRange[0] + Math.random() * (yRange[1] - yRange[0]),
    z,
    speed: 0.28 + z * 0.68,
    driftYPhase: Math.random() * Math.PI * 2,
    scale: (0.65 + z * 0.55) * scaleBase,
    opacity: 0.38 + z * 0.44,
    lobes,
  };
}

function createScreenDroplet(randomInitialY: boolean, heavy: boolean): ScreenDroplet {
  const r = heavy ? 2.4 + Math.random() * 3.8 : 1.7 + Math.random() * 2.5;
  const dripping = r > (heavy ? 3.4 : 2.9);
  return {
    x: 42 + Math.random() * 366,
    y: randomInitialY ? 35 + Math.random() * 360 : 25 + Math.random() * 210,
    r,
    vy: dripping ? 0.45 + Math.random() * 0.85 : 0,
    vx: 0,
    mass: r * r,
    dripping,
    wobblePhase: Math.random() * Math.PI * 2,
    life: 0,
    maxLife: 190 + Math.random() * 220,
    impactRing: randomInitialY ? 0 : 1,
    trail: [],
  };
}

function createLightningBolt(): BoltSegment[] {
  const segments: BoltSegment[] = [];
  let x = 135 + Math.random() * 190;
  let y = 16;
  const steps = 8 + Math.floor(Math.random() * 4);
  for (let i = 0; i < steps; i++) {
    const nx = x + (Math.random() - 0.5) * 48;
    const ny = y + 18 + Math.random() * 22;
    segments.push({ x1: x, y1: y, x2: nx, y2: ny, width: 2.7 - i * 0.14 });
    if (i >= 1 && i <= steps - 2 && Math.random() < 0.6) {
      let bx = nx;
      let by = ny;
      const dir = Math.random() < 0.5 ? -1 : 1;
      for (let b = 0; b < 3; b++) {
        const bnx = bx + dir * (14 + Math.random() * 22);
        const bny = by + 12 + Math.random() * 18;
        segments.push({ x1: bx, y1: by, x2: bnx, y2: bny, width: 1.25 - b * 0.25 });
        bx = bnx;
        by = bny;
      }
    }
    x = nx;
    y = ny;
  }
  return segments;
}

/**
 * Pre-renders a 112x112 3D-shaded phased lunar sphere offscreen canvas from the NASA-style
 * full-moon photo so craters/maria remain realistic across all 8 lunar phases.
 */
function buildPhasedMoonBuffer(moonImg: HTMLImageElement, phaseFraction: number): HTMLCanvasElement {
  const size = 112;
  const half = size / 2;
  const moonR = 46;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const oCtx = off.getContext('2d');
  if (!oCtx) return off;

  // Draw the circular cropped full-moon texture (zoomed in slightly to exclude outer black margin)
  oCtx.save();
  oCtx.beginPath();
  oCtx.arc(half, half, moonR, 0, Math.PI * 2);
  oCtx.clip();

  const imgW = moonImg.naturalWidth || 1024;
  const imgH = moonImg.naturalHeight || 1024;
  // Generated moon occupies ~72% of source width; crop tightly around disc
  const srcCropSize = Math.min(imgW, imgH) * 0.74;
  const srcX = (imgW - srcCropSize) / 2;
  const srcY = (imgH - srcCropSize) / 2;
  oCtx.drawImage(moonImg, srcX, srcY, srcCropSize, srcCropSize, half - moonR, half - moonR, moonR * 2, moonR * 2);
  oCtx.restore();

  // Apply physically accurate 3D spherical Lambertian terminator shadow per pixel
  const imgData = oCtx.getImageData(0, 0, size, size);
  const data = imgData.data;
  const theta = phaseFraction * Math.PI * 2;
  const lx = Math.sin(theta);
  const ly = -0.12;
  const lz = -Math.cos(theta);

  for (let y = 0; y < size; y++) {
    const dy = y - half;
    for (let x = 0; x < size; x++) {
      const dx = x - half;
      const distSq = dx * dx + dy * dy;
      const idx = (y * size + x) * 4;
      if (distSq > moonR * moonR) {
        data[idx + 3] = 0;
        continue;
      }
      const dist = Math.sqrt(distSq);
      const nx = dx / moonR;
      const ny = dy / moonR;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const dot = nx * lx + ny * ly + nz * lz;

      // Soft lunar terminator transition + subtle bluish earthshine on the dark side
      const t = Math.min(1, Math.max(0, (dot + 0.08) / 0.24));
      const smooth = t * t * (3 - 2 * t);
      const earthshine = 0.07;
      const litFactor = earthshine + (1 - earthshine) * smooth;

      // Subtle cool silver lunar tint on sunlit rim, deep slate earthshine on shadow side
      const limbFade = dist > moonR - 1.5 ? Math.max(0, (moonR - dist) / 1.5) : 1;
      data[idx] = Math.min(255, Math.round(data[idx] * (litFactor * 1.04 + 0.01)));
      data[idx + 1] = Math.min(255, Math.round(data[idx + 1] * (litFactor * 1.04 + 0.015)));
      data[idx + 2] = Math.min(255, Math.round(data[idx + 2] * (litFactor * 1.06 + 0.03)));
      data[idx + 3] = Math.round(255 * limbFade);
    }
  }
  oCtx.putImageData(imgData, 0, 0);
  return off;
}

function SkyWeatherBadgeIcon({
  condition,
  isNight,
  moonPhaseId,
}: {
  condition: WeatherConditionId;
  isNight: boolean;
  moonPhaseId: ConcreteMoonPhaseId;
}) {
  return (
    <SamsungWeatherIcon
      condition={condition}
      isNight={isNight}
      moonPhaseId={moonPhaseId}
      className="h-[18px] w-[18px] shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
    />
  );
}

export function IosWeatherGlassFace({
  state,
  isAmbient,
  currentHour24,
  currentDate,
  displayHoursMinutes,
  displaySeconds,
  dateLabel,
  roundedBpm,
  beatDurationMs,
  stepPercent,
  batteryLow,
  accentPrimary,
  bgParallaxX,
  bgParallaxY,
  fgParallaxX,
  fgParallaxY,
  burnShiftX,
  burnShiftY,
  onHeartTap,
  onStepsTap,
  onBatteryTap,
  onSpawnRipple,
}: IosWeatherGlassFaceProps) {
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const glassRainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const moonImgRef = useRef<HTMLImageElement | null>(null);
  const phasedMoonBufferRef = useRef<HTMLCanvasElement | null>(null);

  const [lightningFlash, setLightningFlash] = useState(0);
  const [moonReadyTick, setMoonReadyTick] = useState(0);
  const [ambientCam, setAmbientCam] = useState({ rx: 0, ry: 0, panX: 0, panY: 0 });
  const parallaxRef = useRef({ bgX: bgParallaxX, bgY: bgParallaxY, gyroX: state.gyroAngleX, gyroY: state.gyroAngleY });

  useEffect(() => {
    parallaxRef.current = {
      bgX: bgParallaxX,
      bgY: bgParallaxY,
      gyroX: state.gyroAngleX,
      gyroY: state.gyroAngleY,
    };
  }, [bgParallaxX, bgParallaxY, state.gyroAngleX, state.gyroAngleY]);

  const condition = state.weatherCondition;
  const isNight = isNightSkyActive(currentHour24, state.skyTimeOfDay);
  const moonInfo = useMemo(
    () => resolveMoonPhase(state.moonPhase, currentDate),
    [state.moonPhase, currentDate]
  );

  // Load full moon photograph once and rebuild offscreen phased moon sphere whenever phase changes
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      moonImgRef.current = img;
      phasedMoonBufferRef.current = buildPhasedMoonBuffer(img, moonInfo.fraction);
      setMoonReadyTick((t) => t + 1);
    };
    img.src = moonFullDiscImg;
  }, []);

  useEffect(() => {
    if (moonImgRef.current && moonImgRef.current.complete) {
      phasedMoonBufferRef.current = buildPhasedMoonBuffer(moonImgRef.current, moonInfo.fraction);
      setMoonReadyTick((t) => t + 1);
    }
  }, [moonInfo.fraction]);

  const activeSkyImage =
    isNight && (condition === 'CLEAR' || condition === 'PARTLY_CLOUDY')
      ? skyNightClearImg
      : WEATHER_SKY_IMAGES[condition] ?? skyClearImg;

  useEffect(() => {
    const skyCanvas = skyCanvasRef.current;
    const glassCanvas = glassRainCanvasRef.current;
    if (!skyCanvas || !glassCanvas) return;
    const sCtx = skyCanvas.getContext('2d');
    const gCtx = glassCanvas.getContext('2d');
    if (!sCtx || !gCtx) return;

    if (isAmbient || !state.weatherAvailable) {
      sCtx.clearRect(0, 0, 450, 450);
      gCtx.clearRect(0, 0, 450, 450);
      setLightningFlash(0);
      setAmbientCam({ rx: 0, ry: 0, panX: 0, panY: 0 });
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const isClear = condition === 'CLEAR';
    const isCloudy = condition === 'PARTLY_CLOUDY' || condition === 'FOG';
    const isDrizzle = condition === 'DRIZZLE';
    const isRain = condition === 'RAIN';
    const isStorm = condition === 'STORM' || condition === 'WINDY';
    const isThunder = condition === 'THUNDERSTORM';
    const hasRain = isDrizzle || isRain || isStorm || isThunder;

    // 3D Starfield for Clear & Partly Cloudy Night Skies
    const starColors = ['255,255,255', '224,242,254', '254,243,199', '199,210,254'];
    const starCount = isNight ? (isClear ? 130 : isCloudy ? 75 : isDrizzle ? 18 : 0) : 0;
    const stars: StarParticle[] = Array.from({ length: starCount }, () => {
      const z = 0.28 + Math.random() * 0.72;
      return {
        x: Math.random() * 460 - 5,
        y: Math.random() * 340,
        z,
        r: (0.65 + Math.random() * 1.35) * (0.55 + z * 0.5),
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.025 + Math.random() * 0.055,
        rgb: starColors[Math.floor(Math.random() * starColors.length)],
      };
    });

    let shootingStar: ShootingStar | null = null;
    let nextMeteorTimer = 110 + Math.random() * 190;

    // 3D Volumetric Clouds
    const clouds: VolumetricCloud[] = [];
    if (isClear) {
      for (let i = 0; i < (isNight ? 3 : 4); i++) {
        clouds.push(createCloudCluster(0.38 + (i % 3) * 0.18, [55, 165], 0.8));
      }
    } else if (isCloudy) {
      for (let i = 0; i < 9; i++) {
        const z = 0.35 + (i / 8) * 0.68;
        clouds.push(createCloudCluster(z, [35, 225], 1.15));
      }
    } else if (isDrizzle) {
      for (let i = 0; i < 8; i++) {
        const z = 0.38 + (i / 7) * 0.62;
        clouds.push(createCloudCluster(z, [30, 210], 1.2));
      }
    } else if (isRain) {
      for (let i = 0; i < 9; i++) {
        const z = 0.35 + (i / 8) * 0.68;
        clouds.push(createCloudCluster(z, [25, 205], 1.25));
      }
    } else if (isStorm || isThunder) {
      for (let i = 0; i < 11; i++) {
        const z = 0.35 + (i / 10) * 0.72;
        clouds.push(createCloudCluster(z, [20, 215], 1.35));
      }
    }
    clouds.sort((a, b) => a.z - b.z);

    // 3D Depth Rain Streaks
    const dropCount = isDrizzle ? 85 : isRain ? 150 : isStorm || isThunder ? 210 : 0;
    const windAngle = isDrizzle ? 0.2 : isRain ? 0.22 : 0.36;
    const baseSpeed = isDrizzle ? 5.2 : isRain ? 10.5 : 14.5;

    const drops: RainDrop[] = Array.from({ length: dropCount }, () => {
      const z = 0.4 + Math.random() * 0.85;
      return {
        x: Math.random() * 540 - 45,
        y: Math.random() * 480 - 30,
        z,
        len: (isDrizzle ? 13 : isRain ? 24 : 34) * z,
        speed: baseSpeed * z,
        thickness: (isDrizzle ? 0.95 : 1.5) * z,
        alpha: (isDrizzle ? 0.38 : 0.55) * z,
      };
    });

    const rimSplashes: RimSplash[] = [];

    // 3D Sunlit dust motes (daytime clear)
    const motes: SunMote[] =
      !isNight && isClear
        ? Array.from({ length: 30 }, () => {
            const z = 0.4 + Math.random() * 0.75;
            return {
              x: Math.random() * 450,
              y: Math.random() * 360,
              z,
              r: (1 + Math.random() * 2.1) * z,
              vx: (Math.random() - 0.5) * 0.35 * z,
              vy: (-0.15 - Math.random() * 0.25) * z,
              phase: Math.random() * Math.PI * 2,
            };
          })
        : [];

    // Foreground 3D Glass Water Droplets (OVER the glass HUD cards)
    const screenDropCount = isDrizzle ? 18 : isRain ? 28 : isStorm || isThunder ? 36 : 0;
    const heavyRain = isRain || isStorm || isThunder;
    const screenDrops: ScreenDroplet[] = hasRain
      ? Array.from({ length: screenDropCount }, () => createScreenDroplet(true, heavyRain))
      : [];

    let activeBolt: BoltSegment[] = [];
    let boltAlpha = 0;
    let nextBoltTimer = 40 + Math.random() * 85;
    let rafId = 0;
    let tick = 0;

    const render = () => {
      tick += 1;
      const { bgX, bgY, gyroX, gyroY } = parallaxRef.current;

      const autoTiltX = reducedMotion ? 0 : Math.sin(tick * 0.015) * 2.4;
      const autoTiltY = reducedMotion ? 0 : Math.cos(tick * 0.012) * 2.6;
      const autoPanX = reducedMotion ? 0 : Math.sin(tick * 0.014) * 7;
      const autoPanY = reducedMotion ? 0 : Math.cos(tick * 0.011) * 5;

      if (tick % 2 === 0 && !reducedMotion) {
        setAmbientCam({
          rx: Number((autoTiltX - gyroY * 0.14).toFixed(2)),
          ry: Number((autoTiltY + gyroX * 0.14).toFixed(2)),
          panX: Number(autoPanX.toFixed(2)),
          panY: Number(autoPanY.toFixed(2)),
        });
      }

      sCtx.clearRect(0, 0, 450, 450);
      gCtx.clearRect(0, 0, 450, 450);

      // ================================================================
      // 1A. NIGHT MODE: 3D TWINKLING STARFIELD + SHOOTING STARS + PHASED MOON
      // ================================================================
      if (isNight) {
        if (stars.length > 0) {
          sCtx.save();
          stars.forEach((st) => {
            const sx = st.x + bgX * st.z * 0.9 + autoPanX * st.z * 0.35;
            const sy = st.y + bgY * st.z * 0.9 + autoPanY * st.z * 0.35;
            const twinkle = reducedMotion
              ? 0.72
              : 0.3 + 0.7 * Math.abs(Math.sin(tick * st.twinkleSpeed + st.phase));
            sCtx.fillStyle = `rgba(${st.rgb}, ${twinkle.toFixed(2)})`;
            sCtx.beginPath();
            sCtx.arc(sx, sy, st.r, 0, Math.PI * 2);
            sCtx.fill();

            // Subtle 4-point diffraction sparkle on brightest foreground stars
            if (st.z > 0.86 && twinkle > 0.82) {
              sCtx.strokeStyle = `rgba(${st.rgb}, ${(twinkle * 0.55).toFixed(2)})`;
              sCtx.lineWidth = 0.7;
              sCtx.beginPath();
              sCtx.moveTo(sx - st.r * 2.8, sy);
              sCtx.lineTo(sx + st.r * 2.8, sy);
              sCtx.moveTo(sx, sy - st.r * 2.8);
              sCtx.lineTo(sx, sy + st.r * 2.8);
              sCtx.stroke();
            }
          });

          // Occasional diagonal shooting star in Clear Night
          if (isClear && !reducedMotion) {
            if (!shootingStar) {
              nextMeteorTimer -= 1;
              if (nextMeteorTimer <= 0) {
                shootingStar = {
                  x: 85 + Math.random() * 160,
                  y: 35 + Math.random() * 90,
                  vx: 5.5 + Math.random() * 3,
                  vy: 2.2 + Math.random() * 1.6,
                  len: 52 + Math.random() * 26,
                  life: 0,
                  maxLife: 28,
                };
                nextMeteorTimer = 150 + Math.random() * 220;
              }
            } else {
              shootingStar.life += 1;
              shootingStar.x += shootingStar.vx;
              shootingStar.y += shootingStar.vy;
              const fade = Math.sin((shootingStar.life / shootingStar.maxLife) * Math.PI);
              const mg = sCtx.createLinearGradient(
                shootingStar.x,
                shootingStar.y,
                shootingStar.x - shootingStar.vx * 6,
                shootingStar.y - shootingStar.vy * 6
              );
              mg.addColorStop(0, `rgba(255, 255, 255, ${(fade * 0.95).toFixed(2)})`);
              mg.addColorStop(0.5, `rgba(186, 230, 253, ${(fade * 0.5).toFixed(2)})`);
              mg.addColorStop(1, 'rgba(186, 230, 253, 0)');
              sCtx.strokeStyle = mg;
              sCtx.lineWidth = 1.6;
              sCtx.beginPath();
              sCtx.moveTo(shootingStar.x, shootingStar.y);
              sCtx.lineTo(
                shootingStar.x - shootingStar.vx * 6,
                shootingStar.y - shootingStar.vy * 6
              );
              sCtx.stroke();
              if (shootingStar.life >= shootingStar.maxLife) {
                shootingStar = null;
              }
            }
          }
          sCtx.restore();
        }

        // Render REAL 3D Phased Moon prominently in the open upper sky window
        if (isClear || isCloudy || isDrizzle) {
          const moonOrbit = tick * 0.008;
          const moonX = 246 + Math.sin(moonOrbit) * 34 + bgX * 1.5;
          const moonY = 122 + Math.cos(moonOrbit * 0.9) * 14 + bgY * 1.3;
          const moonOpacity = isClear ? 1 : isCloudy ? 0.9 : 0.45;
          const haloScale = 0.25 + (moonInfo.illuminationPct / 100) * 0.75;

          sCtx.save();
          sCtx.globalAlpha = moonOpacity;

          // Soft atmospheric silver-blue lunar halo proportional to current lunar illumination
          const halo = sCtx.createRadialGradient(moonX, moonY, 24, moonX, moonY, 118);
          halo.addColorStop(0, `rgba(226, 232, 240, ${(0.32 * haloScale).toFixed(2)})`);
          halo.addColorStop(0.45, `rgba(148, 163, 184, ${(0.12 * haloScale).toFixed(2)})`);
          halo.addColorStop(1, 'rgba(15, 23, 42, 0)');
          sCtx.fillStyle = halo;
          sCtx.beginPath();
          sCtx.arc(moonX, moonY, 118, 0, Math.PI * 2);
          sCtx.fill();

          if (phasedMoonBufferRef.current) {
            const drawSize = 102;
            sCtx.drawImage(
              phasedMoonBufferRef.current,
              moonX - drawSize / 2,
              moonY - drawSize / 2,
              drawSize,
              drawSize
            );
          }
          sCtx.restore();
        }
      }

      // ================================================================
      // 1B. DAY MODE: MOVING 3D SUN & VOLUMETRIC GOD-RAYS IN OPEN SKY STAGE
      // ================================================================
      if (!isNight && (isClear || isCloudy)) {
        const sunAngle = tick * 0.012;
        const sunX = (isClear ? 255 : 245) + Math.sin(sunAngle) * 52 + bgX * 1.8;
        const sunY = (isClear ? 114 : 118) + Math.cos(sunAngle * 0.85) * 18 + bgY * 1.6;

        sCtx.save();
        sCtx.globalCompositeOperation = 'screen';
        const intensity = isClear ? 1 : 0.45;
        const pulse = 0.94 + Math.sin(tick * 0.04) * 0.08;

        const rayCount = isClear ? 10 : 6;
        for (let r = 0; r < rayCount; r++) {
          const rayBase = tick * 0.006 + (r / rayCount) * Math.PI * 2;
          const beamLen = (isClear ? 340 : 250) * pulse;
          const spread = 0.11 + (r % 2) * 0.05;
          const rayGrad = sCtx.createLinearGradient(
            sunX,
            sunY,
            sunX + Math.cos(rayBase) * beamLen,
            sunY + Math.sin(rayBase) * beamLen
          );
          rayGrad.addColorStop(0, `rgba(255, 250, 210, ${(0.22 * intensity).toFixed(2)})`);
          rayGrad.addColorStop(0.45, `rgba(253, 224, 71, ${(0.08 * intensity).toFixed(2)})`);
          rayGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
          sCtx.fillStyle = rayGrad;
          sCtx.beginPath();
          sCtx.moveTo(sunX, sunY);
          sCtx.lineTo(
            sunX + Math.cos(rayBase - spread) * beamLen,
            sunY + Math.sin(rayBase - spread) * beamLen
          );
          sCtx.lineTo(
            sunX + Math.cos(rayBase + spread) * beamLen,
            sunY + Math.sin(rayBase + spread) * beamLen
          );
          sCtx.closePath();
          sCtx.fill();
        }

        const corona = sCtx.createRadialGradient(
          sunX,
          sunY,
          4,
          sunX,
          sunY,
          (isClear ? 145 : 95) * pulse
        );
        corona.addColorStop(0, `rgba(255, 255, 255, ${(0.92 * intensity).toFixed(2)})`);
        corona.addColorStop(0.14, `rgba(254, 240, 138, ${(0.62 * intensity).toFixed(2)})`);
        corona.addColorStop(0.42, `rgba(251, 191, 36, ${(0.22 * intensity).toFixed(2)})`);
        corona.addColorStop(1, 'rgba(56, 189, 248, 0)');
        sCtx.fillStyle = corona;
        sCtx.beginPath();
        sCtx.arc(sunX, sunY, (isClear ? 145 : 95) * pulse, 0, Math.PI * 2);
        sCtx.fill();

        sCtx.fillStyle = `rgba(255, 253, 235, ${(0.95 * intensity).toFixed(2)})`;
        sCtx.beginPath();
        sCtx.arc(sunX, sunY, isClear ? 18 : 13, 0, Math.PI * 2);
        sCtx.fill();

        const flares = [
          { t: 0.42, r: 16, col: 'rgba(254, 240, 138, 0.22)' },
          { t: 0.72, r: 24, col: 'rgba(125, 211, 252, 0.16)' },
          { t: 1.08, r: 11, col: 'rgba(251, 191, 36, 0.20)' },
          { t: 1.38, r: 30, col: 'rgba(167, 243, 208, 0.12)' },
        ];
        flares.forEach((fl) => {
          const fx = sunX + (225 - sunX) * fl.t;
          const fy = sunY + (225 - sunY) * fl.t;
          const fg = sCtx.createRadialGradient(fx, fy, 1, fx, fy, fl.r);
          fg.addColorStop(0, fl.col);
          fg.addColorStop(0.75, fl.col);
          fg.addColorStop(1, 'rgba(255,255,255,0)');
          sCtx.fillStyle = fg;
          sCtx.beginPath();
          sCtx.arc(fx, fy, fl.r, 0, Math.PI * 2);
          sCtx.fill();
        });

        motes.forEach((m) => {
          if (!reducedMotion) {
            m.x += m.vx;
            m.y += m.vy;
            if (m.y < -10) {
              m.y = 365;
              m.x = Math.random() * 450;
            }
          }
          const twinkle = 0.28 + 0.6 * Math.abs(Math.sin(tick * 0.035 + m.phase));
          const mx = m.x + bgX * m.z * 0.9;
          const my = m.y + bgY * m.z * 0.9;
          sCtx.fillStyle = `rgba(255, 249, 224, ${twinkle.toFixed(2)})`;
          sCtx.beginPath();
          sCtx.arc(mx, my, m.r, 0, Math.PI * 2);
          sCtx.fill();
        });
        sCtx.restore();
      }

      // ================================================================
      // 2. VOLUMETRIC 3D MOVING CLOUDS (DAY OR MOONLIT NIGHT)
      // ================================================================
      const cloudSpeedFactor = isStorm || isThunder ? 1.85 : isRain ? 1.3 : isCloudy ? 1.0 : 0.65;
      clouds.forEach((cloud) => {
        if (!reducedMotion) {
          cloud.x += cloud.speed * cloudSpeedFactor;
          if (cloud.x > 575) {
            cloud.x = -155;
          }
        }
        const bobY = reducedMotion ? 0 : Math.sin(tick * 0.018 + cloud.driftYPhase) * (3 * cloud.z);
        const cx = cloud.x + bgX * (cloud.z * 1.45);
        const cy = cloud.y + bobY + bgY * (cloud.z * 1.15);

        const lightningBoost = isThunder ? boltAlpha * 0.55 : 0;
        const topRgb = isNight
          ? lightningBoost > 0.1
            ? '233, 213, 255'
            : isClear
            ? '148, 163, 184'
            : isCloudy
            ? '148, 163, 184'
            : '71, 85, 105'
          : isClear
          ? '255, 255, 255'
          : isCloudy
          ? '248, 250, 252'
          : isDrizzle
          ? '203, 213, 225'
          : isRain
          ? '148, 163, 184'
          : lightningBoost > 0.1
          ? '233, 213, 255'
          : '100, 116, 139';
        const baseRgb = isNight
          ? '15, 23, 42'
          : isClear
          ? '224, 242, 254'
          : isCloudy
          ? '148, 163, 184'
          : isDrizzle
          ? '100, 116, 139'
          : isRain
          ? '51, 65, 85'
          : '15, 23, 42';

        cloud.lobes.forEach((lobe) => {
          const lx = cx + lobe.ox * cloud.scale;
          const ly = cy + lobe.oy * cloud.scale;
          const lr = lobe.r * cloud.scale;
          const grad = sCtx.createRadialGradient(
            lx - lr * 0.22,
            ly - lr * 0.32,
            lr * 0.1,
            lx,
            ly + lr * 0.15,
            lr
          );
          const baseScale = isNight && isClear ? 0.18 : isNight ? 0.72 : 1;
          const alphaTop = Math.min(
            0.92,
            (isClear ? 0.32 : cloud.opacity) * baseScale + lightningBoost * 0.35
          );
          const alphaMid = Math.min(
            0.88,
            (isClear ? 0.18 : cloud.opacity * 0.78) * baseScale + lightningBoost * 0.25
          );
          grad.addColorStop(0, `rgba(${topRgb}, ${alphaTop.toFixed(2)})`);
          grad.addColorStop(0.55, `rgba(${baseRgb}, ${alphaMid.toFixed(2)})`);
          grad.addColorStop(1, `rgba(${baseRgb}, 0)`);
          sCtx.fillStyle = grad;
          sCtx.beginPath();
          sCtx.ellipse(lx, ly, lr * 1.25, lr * 0.78, 0, 0, Math.PI * 2);
          sCtx.fill();
        });
      });

      // ================================================================
      // 3. THUNDERSTORM: FORKED LIGHTNING BOLTS + SKY FLASH
      // ================================================================
      if (isThunder) {
        if (!reducedMotion) {
          nextBoltTimer -= 1;
          if (nextBoltTimer <= 0) {
            activeBolt = createLightningBolt();
            boltAlpha = 1;
            nextBoltTimer = 70 + Math.random() * 140;
          }
        } else if (activeBolt.length === 0) {
          activeBolt = createLightningBolt();
          boltAlpha = 0.65;
        }

        if (boltAlpha > 0.02) {
          const skyGlow = sCtx.createRadialGradient(225, 95, 10, 225, 140, 240);
          skyGlow.addColorStop(0, `rgba(216, 180, 254, ${(boltAlpha * 0.5).toFixed(2)})`);
          skyGlow.addColorStop(0.55, `rgba(129, 140, 248, ${(boltAlpha * 0.2).toFixed(2)})`);
          skyGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          sCtx.fillStyle = skyGlow;
          sCtx.fillRect(0, 0, 450, 450);

          sCtx.save();
          sCtx.lineCap = 'round';
          sCtx.lineJoin = 'round';
          sCtx.shadowColor = `rgba(216, 180, 254, ${boltAlpha.toFixed(2)})`;
          sCtx.shadowBlur = 18;
          activeBolt.forEach((seg) => {
            sCtx.strokeStyle = `rgba(255, 253, 240, ${boltAlpha.toFixed(2)})`;
            sCtx.lineWidth = Math.max(0.85, seg.width);
            sCtx.beginPath();
            sCtx.moveTo(seg.x1, seg.y1);
            sCtx.lineTo(seg.x2, seg.y2);
            sCtx.stroke();
          });
          sCtx.restore();

          if (!reducedMotion) {
            boltAlpha *= 0.87;
            if (boltAlpha < 0.35 && Math.random() < 0.085) {
              boltAlpha = 0.74;
            }
          }
        }

        if (tick % 3 === 0) {
          setLightningFlash(boltAlpha > 0.1 ? Number(boltAlpha.toFixed(2)) : 0);
        }
      } else {
        setLightningFlash(0);
      }

      // ================================================================
      // 4. 3D PERSPECTIVE RAIN CURTAINS + GLASS CARD RIM SPLASHES
      // ================================================================
      if (drops.length > 0) {
        sCtx.save();
        sCtx.lineCap = 'round';
        drops.forEach((d) => {
          if (!reducedMotion) {
            d.x += d.speed * windAngle;
            d.y += d.speed;
            if (
              (isRain || isStorm || isThunder) &&
              d.z > 0.75 &&
              d.x > 100 &&
              d.x < 350 &&
              d.y >= 196 &&
              d.y <= 210 &&
              Math.random() < 0.24 &&
              rimSplashes.length < 28
            ) {
              rimSplashes.push({
                x: d.x,
                y: 199,
                vx: (Math.random() - 0.5) * 2.2,
                vy: -1.1 - Math.random() * 1.4,
                r: 1.1 + Math.random() * 1.1,
                life: 0,
                maxLife: 16 + Math.random() * 10,
              });
            }
            if (d.y > 465) {
              d.y = -35 - Math.random() * 40;
              d.x = Math.random() * 540 - 65;
            }
          }
          const dx = d.len * windAngle;
          const dy = d.len;
          const grad = sCtx.createLinearGradient(d.x, d.y, d.x + dx, d.y + dy);
          grad.addColorStop(0, 'rgba(224, 242, 254, 0)');
          grad.addColorStop(1, `rgba(224, 242, 254, ${d.alpha.toFixed(2)})`);
          sCtx.strokeStyle = grad;
          sCtx.lineWidth = d.thickness;
          sCtx.beginPath();
          sCtx.moveTo(d.x, d.y);
          sCtx.lineTo(d.x + dx, d.y + dy);
          sCtx.stroke();
        });

        for (let i = rimSplashes.length - 1; i >= 0; i--) {
          const sp = rimSplashes[i];
          if (!reducedMotion) {
            sp.life += 1;
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.vy += 0.18;
          }
          if (sp.life >= sp.maxLife) {
            rimSplashes.splice(i, 1);
            continue;
          }
          const fade = 1 - sp.life / sp.maxLife;
          sCtx.fillStyle = `rgba(224, 242, 254, ${(fade * 0.7).toFixed(2)})`;
          sCtx.beginPath();
          sCtx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
          sCtx.fill();
        }
        sCtx.restore();
      }

      // ================================================================
      // 5. FOREGROUND 3D WATER DROPS PINGING & DRIPPING ON THE GLASS SCREEN
      // ================================================================
      if (screenDrops.length > 0) {
        gCtx.save();
        const tiltPushX = gyroX * 0.015;

        screenDrops.forEach((sd, idx) => {
          if (!reducedMotion) {
            sd.life += 1;
            if (sd.impactRing > 0) {
              sd.impactRing = Math.max(0, sd.impactRing - 0.08);
            }
            if (sd.dripping) {
              sd.vy = Math.min(2.65, sd.vy + 0.014);
              sd.vx = tiltPushX + Math.sin(tick * 0.08 + sd.wobblePhase) * 0.22;
              sd.x += sd.vx;
              sd.y += sd.vy;
              if (tick % 2 === 0) {
                sd.trail.push({
                  x: sd.x,
                  y: sd.y - sd.r * 0.55,
                  r: Math.max(0.8, sd.r * 0.34),
                  alpha: 0.62,
                });
                if (sd.trail.length > 16) sd.trail.shift();
              }
            } else {
              sd.y += 0.03;
              if (Math.random() < 0.004) {
                sd.dripping = true;
                sd.vy = 0.45;
              }
            }

            for (let t = sd.trail.length - 1; t >= 0; t--) {
              sd.trail[t].alpha *= 0.94;
              if (sd.trail[t].alpha < 0.05) sd.trail.splice(t, 1);
            }

            if (sd.y > 432 || sd.life > sd.maxLife) {
              screenDrops[idx] = createScreenDroplet(false, heavyRain);
              return;
            }
          }

          sd.trail.forEach((tr) => {
            gCtx.fillStyle = `rgba(224, 242, 254, ${(tr.alpha * 0.45).toFixed(2)})`;
            gCtx.beginPath();
            gCtx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2);
            gCtx.fill();
            gCtx.fillStyle = `rgba(255, 255, 255, ${(tr.alpha * 0.55).toFixed(2)})`;
            gCtx.beginPath();
            gCtx.arc(tr.x - tr.r * 0.3, tr.y - tr.r * 0.3, tr.r * 0.35, 0, Math.PI * 2);
            gCtx.fill();
          });

          if (sd.impactRing > 0) {
            const ringR = sd.r + (1 - sd.impactRing) * 10;
            gCtx.strokeStyle = `rgba(224, 242, 254, ${(sd.impactRing * 0.65).toFixed(2)})`;
            gCtx.lineWidth = 1.1;
            gCtx.beginPath();
            gCtx.arc(sd.x, sd.y, ringR, 0, Math.PI * 2);
            gCtx.stroke();
          }

          const rx = sd.r * (sd.dripping ? 0.92 : 1.06);
          const ry = sd.r * (sd.dripping ? 1.24 : 1.0);

          gCtx.fillStyle = 'rgba(2, 6, 23, 0.38)';
          gCtx.beginPath();
          gCtx.ellipse(sd.x + 1.2, sd.y + 1.8, rx, ry, 0, 0, Math.PI * 2);
          gCtx.fill();

          const beadGrad = gCtx.createRadialGradient(
            sd.x + rx * 0.2,
            sd.y + ry * 0.35,
            ry * 0.1,
            sd.x,
            sd.y,
            Math.max(rx, ry)
          );
          const flashLit = isThunder ? boltAlpha * 0.35 : 0;
          beadGrad.addColorStop(0, `rgba(186, 230, 253, ${(0.52 + flashLit).toFixed(2)})`);
          beadGrad.addColorStop(0.65, `rgba(148, 163, 184, ${(0.22 + flashLit).toFixed(2)})`);
          beadGrad.addColorStop(1, 'rgba(255, 255, 255, 0.62)');
          gCtx.fillStyle = beadGrad;
          gCtx.beginPath();
          gCtx.ellipse(sd.x, sd.y, rx, ry, 0, 0, Math.PI * 2);
          gCtx.fill();

          gCtx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
          gCtx.lineWidth = 0.7;
          gCtx.stroke();

          gCtx.fillStyle = 'rgba(255, 255, 255, 0.94)';
          gCtx.beginPath();
          gCtx.arc(sd.x - rx * 0.34, sd.y - ry * 0.34, Math.max(0.75, sd.r * 0.28), 0, Math.PI * 2);
          gCtx.fill();
        });
        gCtx.restore();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [condition, isAmbient, isNight, state.weatherAvailable, moonReadyTick]);

  const weatherPillText =
    isNight && condition === 'CLEAR'
      ? moonInfo.label
      : isNight && condition === 'PARTLY_CLOUDY'
      ? `${moonInfo.label} · Nuvens`
      : getWeatherLabelPt(condition);

  return (
    <div
      className="pointer-events-none absolute inset-0 h-[450px] w-[450px] overflow-hidden rounded-full bg-black"
      style={{ perspective: '680px' }}
      data-testid="ios-weather-glass-face"
      data-weather-state={state.weatherAvailable ? condition : 'UNAVAILABLE'}
      data-sky-period={isNight ? 'NIGHT' : 'DAY'}
      data-moon-phase={moonInfo.id}
    >
      {/* Z-Plane 0: Photorealistic Sky Dome + Real 3D Perspective Tilt + Continuous Drift */}
      {!isAmbient && (
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: `translate3d(${bgParallaxX + ambientCam.panX}px, ${
              bgParallaxY + ambientCam.panY
            }px, 0px) rotateX(${ambientCam.rx}deg) rotateY(${ambientCam.ry}deg) scale(1.24)`,
            transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {state.weatherAvailable ? (
            <img
              src={activeSkyImage}
              alt={`Céu realista ${isNight ? 'noturno' : 'diurno'}: ${weatherPillText}`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-opacity duration-500"
              style={{
                filter:
                  lightningFlash > 0
                    ? `brightness(${isNight ? 0.8 + lightningFlash * 0.6 : 1 + lightningFlash * 0.45}) contrast(1.08)`
                    : isNight
                    ? condition === 'CLEAR' || condition === 'PARTLY_CLOUDY'
                      ? 'brightness(0.95) contrast(1.12)'
                      : 'brightness(0.42) contrast(1.12) saturate(0.75)'
                    : 'brightness(0.95) contrast(1.06)',
              }}
            />
          ) : (
            <div
              className="h-full w-full"
              style={{
                background: 'radial-gradient(circle at 50% 28%, #0f172a 0%, #000000 76%)',
              }}
            />
          )}

          {/* Smooth AMOLED black bottom & edge vignette for infinite OLED contrast */}
          <div
            className="absolute inset-0"
            style={{
              background: isNight
                ? 'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.34) 55%, rgba(0,0,0,0.94) 88%, #000000 100%)'
                : 'linear-gradient(180deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.22) 54%, rgba(0,0,0,0.9) 87%, #000000 100%)',
            }}
          />
        </div>
      )}

      {/* Z-Planes 1..3: 60fps Stars/Phased Moon or Moving Sun, 3D Volumetric Clouds, Lightning & 3D Rain */}
      <canvas
        ref={skyCanvasRef}
        width={450}
        height={450}
        className="pointer-events-none absolute inset-0 h-[450px] w-[450px]"
        aria-hidden="true"
      />

      {/* Z-Plane 4: Foreground HUD Layer (Crystal Liquid Glass in Interactive / Minimal AMOLED in Ambient) */}
      <div
        className="pointer-events-auto relative z-10 h-[450px] w-[450px] will-change-transform"
        style={{
          transform: isAmbient
            ? `translate3d(${burnShiftX}px, ${burnShiftY}px, 0px)`
            : `translate3d(${fgParallaxX * 0.45 + ambientCam.panX * 0.2}px, ${
                fgParallaxY * 0.45 + ambientCam.panY * 0.2
              }px, 16px) rotateX(${ambientCam.rx * 0.55}deg) rotateY(${ambientCam.ry * 0.55}deg)`,
          transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {isAmbient ? (
          /* Pure #000000 AMOLED Always-On Display (AOD) — < 8% OPR */
          <div className="flex h-full w-full flex-col items-center justify-center pb-5 text-center">
            <span className="font-sans text-[12px] font-medium tracking-[0.2em] text-slate-400 uppercase tabular-nums">
              {dateLabel}
            </span>
            <span className="mt-1 font-display text-[74px] leading-none font-bold tracking-tight text-slate-100/95 tabular-nums">
              {displayHoursMinutes}
            </span>
            {state.weatherAvailable && (
              <div className="mt-3 flex items-center gap-1.5 font-mono text-[13px] text-slate-300 tabular-nums">
                <SkyWeatherBadgeIcon
                  condition={condition}
                  isNight={isNight}
                  moonPhaseId={moonInfo.id}
                />
                <span>{state.weatherTempC}°C</span>
                <span className="text-slate-600">·</span>
                <span>{state.batteryPercent}%</span>
              </div>
            )}
          </div>
        ) : (
          /* Interactive Open-Sky + Crystal-Clear Liquid Glass HUD (Positioned safely inside outer ring & below top bezel) */
          <div className="flex h-full w-full flex-col items-center pt-[46px]">
            {/* Top Slim Frosted Liquid Glass Weather + Samsung Icons + Battery Pill */}
            <div
              className="flex max-w-[216px] items-center gap-1.5 rounded-full border border-white/35 bg-white/[0.11] px-2.5 py-1 backdrop-blur-md transition-shadow duration-150"
              style={{
                boxShadow:
                  lightningFlash > 0
                    ? `inset 0 1px 0 rgba(255,255,255,${0.5 + lightningFlash * 0.4}), 0 6px 18px rgba(0,0,0,0.42)`
                    : 'inset 0 1px 0 rgba(255,255,255,0.48), 0 6px 16px rgba(0,0,0,0.38)',
              }}
            >
              {state.weatherAvailable ? (
                <div className="flex items-center gap-1" data-testid="watch-weather-widget">
                  <SkyWeatherBadgeIcon
                    condition={condition}
                    isNight={isNight}
                    moonPhaseId={moonInfo.id}
                  />
                  <span className="font-display text-[12px] font-bold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)] tabular-nums">
                    {state.weatherTempC}°C
                  </span>
                  <span className="text-[10px] text-white/55">·</span>
                  <span className="max-w-[78px] truncate font-sans text-[10.5px] font-medium text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]">
                    {weatherPillText}
                  </span>
                </div>
              ) : (
                <span className="text-[10.5px] font-medium text-slate-200">Sem clima</span>
              )}

              <span className="text-white/35" aria-hidden="true">
                |
              </span>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSpawnRipple(272, 60, batteryLow ? '#ef4444' : '#34d399');
                  onBatteryTap();
                }}
                className="flex shrink-0 cursor-pointer items-center gap-1 text-xs transition-transform active:scale-95"
                data-testid="watch-battery-widget"
                data-battery-low={batteryLow ? 'true' : 'false'}
              >
                <SamsungBatteryIcon low={batteryLow} className="h-3.5 w-3.5 shrink-0" />
                <span
                  className={`font-mono text-[10.5px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)] tabular-nums ${
                    batteryLow ? 'font-bold text-red-400' : 'font-semibold text-white'
                  }`}
                >
                  {state.batteryPercent}%
                </span>
              </button>
            </div>

            {/* Open 3D Sky Stage Window (~122px tall unobstructed view of Sun, Moon, Stars & 3D Clouds) */}
            <div className="h-[122px] w-full shrink-0" aria-hidden="true" />

            {/* Compact Crystal-Clear Liquid Glass Clock Card */}
            <div
              className="relative flex w-[252px] flex-col items-center overflow-hidden rounded-[24px] border border-white/35 bg-white/[0.08] px-4 py-2.5 backdrop-blur-md transition-all duration-150"
              style={{
                boxShadow:
                  lightningFlash > 0
                    ? `inset 0 1px 0 rgba(255,255,255,${0.55 + lightningFlash * 0.4}), 0 14px 32px rgba(0,0,0,0.5)`
                    : 'inset 0 1px 0 rgba(255,255,255,0.48), 0 12px 26px rgba(0,0,0,0.46)',
              }}
              data-testid="watch-clock-display"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/22 via-transparent to-black/15"
              />
              <span className="relative font-sans text-[10px] font-semibold tracking-[0.2em] text-white/95 uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)] tabular-nums">
                {dateLabel}
              </span>
              <div className="relative mt-0.5 flex items-baseline justify-center">
                <span className="font-display text-[54px] leading-none font-bold tracking-tight text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.8)] tabular-nums">
                  {displayHoursMinutes}
                </span>
                <span
                  className="ml-1 font-mono text-[16px] font-semibold drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] tabular-nums"
                  style={{ color: accentPrimary }}
                >
                  :{displaySeconds}
                </span>
              </div>
            </div>

            {/* Dual Compact Samsung One UI Frosted Health Cards (Heart + Steps) */}
            <div className="mt-2 grid w-[252px] grid-cols-2 gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSpawnRipple(156, 322, '#fb7185');
                  onHeartTap();
                }}
                className="relative flex cursor-pointer items-center justify-between overflow-hidden rounded-[18px] border border-white/30 bg-white/[0.08] px-3 py-2 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_8px_18px_rgba(0,0,0,0.44)] backdrop-blur-md transition-transform hover:scale-[1.02] active:scale-95"
                data-testid="watch-heart-widget"
              >
                <div className="flex flex-col">
                  <span className="font-mono text-[16px] leading-none font-bold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)] tabular-nums">
                    {roundedBpm}
                  </span>
                  <span className="mt-0.5 text-[9px] font-semibold tracking-wider text-slate-200 uppercase">
                    BPM
                  </span>
                </div>
                <div
                  className="animate-wff-heartbeat flex h-7 w-7 items-center justify-center rounded-full bg-rose-500/20"
                  style={{ ['--beat-duration' as string]: `${beatDurationMs}ms` }}
                >
                  <SamsungHealthHeartIcon className="h-4 w-4" />
                </div>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSpawnRipple(294, 322, '#34d399');
                  onStepsTap();
                }}
                className="relative flex cursor-pointer flex-col justify-center overflow-hidden rounded-[18px] border border-white/30 bg-white/[0.08] px-3 py-2 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_8px_18px_rgba(0,0,0,0.44)] backdrop-blur-md transition-transform hover:scale-[1.02] active:scale-95"
                data-testid="watch-steps-widget"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[14px] leading-none font-bold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)] tabular-nums">
                    {state.stepCount.toLocaleString('pt-BR')}
                  </span>
                  <SamsungHealthStepsIcon className="h-4 w-4" />
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round(stepPercent))}%`,
                      backgroundColor: accentPrimary,
                    }}
                  />
                </div>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Z-Plane 5 (FOREGROUND OVERLAY ABOVE GLASS): 3D Raindrops Hitting & Dripping Down the Screen */}
      <canvas
        ref={glassRainCanvasRef}
        width={450}
        height={450}
        className="pointer-events-none absolute inset-0 z-20 h-[450px] w-[450px]"
        aria-hidden="true"
      />
    </div>
  );
}
