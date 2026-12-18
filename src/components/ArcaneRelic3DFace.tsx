import { useEffect, useMemo, useRef } from 'react';
import {
  SamsungBatteryIcon,
  SamsungHealthHeartIcon,
  SamsungHealthStepsIcon,
  SamsungWeatherIcon,
} from './SamsungOneUiIcons';
import arcaneAstrolabeImg from '../assets/images/arcane_astrolabe_gold_1797518052737.jpg';
import arcaneSanctumImg from '../assets/images/arcane_phoenix_ember_1797518053727.jpg';
import type { ArcaneStyleMode, WatchSensorState } from '../types/wff';
import { clamp, isNightSkyActive, resolveMoonPhase } from '../utils/wffMath';

export interface ArcaneRelic3DFaceProps {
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

export type ActiveArcaneStyle = Exclude<ArcaneStyleMode, 'AUTO'>;

export function resolveActiveArcaneStyle(
  state: WatchSensorState,
  isNight: boolean,
  stepPercent: number,
  batteryLow: boolean
): {
  style: ActiveArcaneStyle;
  label: string;
  imageSrc: string;
  accentHex: string;
} {
  let style: ActiveArcaneStyle;
  if (state.arcaneStyle !== 'AUTO') {
    style = state.arcaneStyle;
  } else if (
    isNight ||
    batteryLow ||
    stepPercent >= 75 ||
    state.heartRate >= 105 ||
    Math.abs(state.gyroAngleX) >= 25 ||
    Math.abs(state.gyroAngleY) >= 25
  ) {
    style = 'SANCTUM';
  } else {
    style = 'ASTROLABE';
  }

  if (style === 'SANCTUM') {
    return {
      style: 'SANCTUM',
      label: 'Portal Esmeralda 3D',
      imageSrc: arcaneSanctumImg,
      accentHex: '#34d399',
    };
  }
  return {
    style: 'ASTROLABE',
    label: 'Astrolábio Tourbillon 3D',
    imageSrc: arcaneAstrolabeImg,
    accentHex: '#fbbf24',
  };
}

interface StarParticle3D {
  theta: number;
  phi: number;
  radius: number;
  speed: number;
  size: number;
  emerald: boolean;
}

export function ArcaneRelic3DFace({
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
}: ArcaneRelic3DFaceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isNight = isNightSkyActive(currentHour24, state.skyTimeOfDay);
  const moonInfo = resolveMoonPhase(state.moonPhase, currentDate);

  const resolved = useMemo(
    () => resolveActiveArcaneStyle(state, isNight, stepPercent, batteryLow),
    [state, isNight, stepPercent, batteryLow]
  );

  // Extract hours/minutes/seconds for smooth analog cathedral watch hands
  const [hhStr, mmStr, ssStr] = (
    state.timeOverrideEnabled
      ? state.customTime
      : `${String(currentDate.getHours()).padStart(2, '0')}:${String(
          currentDate.getMinutes()
        ).padStart(2, '0')}:${String(currentDate.getSeconds()).padStart(2, '0')}`
  ).split(':');
  const hours = Number(hhStr) || 0;
  const minutes = Number(mmStr) || 0;
  const seconds = Number(ssStr) || 0;

  const stateRef = useRef({
    style: resolved.style,
    gyroX: state.gyroAngleX,
    gyroY: state.gyroAngleY,
    bpm: roundedBpm,
    isAmbient,
    hours,
    minutes,
    seconds,
    timeOverrideEnabled: state.timeOverrideEnabled,
  });
  stateRef.current = {
    style: resolved.style,
    gyroX: state.gyroAngleX,
    gyroY: state.gyroAngleY,
    bpm: roundedBpm,
    isAmbient,
    hours,
    minutes,
    seconds,
    timeOverrideEnabled: state.timeOverrideEnabled,
  };

  // Real-time 60fps True 3D Armillary Perspective Engine + 3D Depth Particles + Cathedral Hands
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motes: StarParticle3D[] = Array.from({ length: 48 }, (_, i) => ({
      theta: (i / 48) * Math.PI * 2,
      phi: Math.acos(2 * Math.random() - 1),
      radius: 105 + Math.random() * 92,
      speed: (0.25 + Math.random() * 0.55) * (i % 2 === 0 ? 1 : -1),
      size: 1.0 + Math.random() * 2.1,
      emerald: i % 3 === 0,
    }));

    const project3D = (
      x: number,
      y: number,
      z: number,
      rx: number,
      ry: number,
      rz: number
    ) => {
      // Rotate Z
      const cz = Math.cos(rz);
      const sz = Math.sin(rz);
      const x1 = x * cz - y * sz;
      const y1 = x * sz + y * cz;
      const z1 = z;

      // Rotate Y
      const cy = Math.cos(ry);
      const sy = Math.sin(ry);
      const x2 = x1 * cy + z1 * sy;
      const y2 = y1;
      const z2 = -x1 * sy + z1 * cy;

      // Rotate X
      const cx = Math.cos(rx);
      const sx = Math.sin(rx);
      const x3 = x2;
      const y3 = y2 * cx - z2 * sx;
      const z3 = y2 * sx + z2 * cx;

      const focal = 560;
      const scale = focal / (focal - z3);
      return {
        sx: 225 + x3 * scale,
        sy: 225 + y3 * scale,
        z: z3,
        scale,
      };
    };

    const draw3DArmillaryRing = (
      radius: number,
      rx: number,
      ry: number,
      rz: number,
      nearColor: string,
      farColor: string,
      width: number,
      withTicks: boolean
    ) => {
      const segs = 72;
      for (let i = 0; i < segs; i += 1) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const p0 = project3D(Math.cos(a0) * radius, Math.sin(a0) * radius, 0, rx, ry, rz);
        const p1 = project3D(Math.cos(a1) * radius, Math.sin(a1) * radius, 0, rx, ry, rz);
        const depthNorm = clamp((p0.z + radius) / (radius * 2), 0, 1);

        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy);
        ctx.lineTo(p1.sx, p1.sy);
        ctx.strokeStyle = depthNorm > 0.48 ? nearColor : farColor;
        ctx.lineWidth = width * (0.7 + depthNorm * 0.55);
        ctx.lineCap = 'round';
        ctx.stroke();

        if (withTicks && i % 6 === 0) {
          const pInner = project3D(
            Math.cos(a0) * (radius - 7),
            Math.sin(a0) * (radius - 7),
            0,
            rx,
            ry,
            rz
          );
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(pInner.sx, pInner.sy);
          ctx.strokeStyle = depthNorm > 0.48 ? nearColor : farColor;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    };

    let rafId = 0;
    const render = (now: number) => {
      const {
        style,
        gyroX,
        gyroY,
        bpm,
        isAmbient: ambient,
        hours: h,
        minutes: m,
        seconds: s,
        timeOverrideEnabled,
      } = stateRef.current;

      ctx.clearRect(0, 0, 450, 450);

      if (!ambient) {
        const t = now * 0.001;
        const tiltX = clamp(gyroY, -45, 45) * 0.011;
        const tiltY = clamp(gyroX, -45, 45) * 0.011;
        const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * clamp(bpm / 60, 0.85, 2.5));

        const primaryNear =
          style === 'SANCTUM' ? 'rgba(52, 211, 153, 0.85)' : 'rgba(253, 224, 71, 0.85)';
        const primaryFar =
          style === 'SANCTUM' ? 'rgba(16, 185, 129, 0.24)' : 'rgba(180, 83, 9, 0.28)';
        const goldNear = 'rgba(251, 191, 36, 0.9)';
        const goldFar = 'rgba(146, 64, 14, 0.28)';

        // 1) True 3D perspective armillary rings tilted by gyro + continuous rotation
        draw3DArmillaryRing(
          164,
          0.42 + tiltX + Math.sin(t * 0.55) * 0.24,
          -0.28 + tiltY + Math.cos(t * 0.45) * 0.24,
          t * 0.22,
          goldNear,
          goldFar,
          2.0,
          true
        );
        draw3DArmillaryRing(
          132,
          -0.48 + tiltX * 1.15 + Math.cos(t * 0.65) * 0.28,
          0.35 + tiltY * 1.15 + Math.sin(t * 0.5) * 0.28,
          -t * 0.34,
          primaryNear,
          primaryFar,
          1.7,
          false
        );
        draw3DArmillaryRing(
          94,
          0.25 + tiltX * 1.3 + Math.sin(t * 0.8) * 0.32,
          0.45 + tiltY * 1.3,
          t * 0.52,
          goldNear,
          goldFar,
          1.5,
          false
        );

        // 2) Core warm arcane heart glow synced with BPM
        const coreGrad = ctx.createRadialGradient(225, 225, 2, 225, 225, 58 + pulse * 14);
        coreGrad.addColorStop(
          0,
          style === 'SANCTUM'
            ? `rgba(110, 231, 183, ${0.32 + pulse * 0.18})`
            : `rgba(253, 224, 71, ${0.32 + pulse * 0.18})`
        );
        coreGrad.addColorStop(
          0.5,
          style === 'SANCTUM' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)'
        );
        coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(225, 225, 76, 0, Math.PI * 2);
        ctx.fill();

        // 3) 3D Depth-Projected Golden & Emerald Sparks orbiting around dial
        motes.forEach((p, idx) => {
          const curTheta = p.theta + t * p.speed;
          const x = p.radius * Math.sin(p.phi) * Math.cos(curTheta);
          const y = p.radius * Math.cos(p.phi) * 0.82;
          const z = p.radius * Math.sin(p.phi) * Math.sin(curTheta);
          const proj = project3D(x, y, z, tiltX, tiltY, 0);
          const depthAlpha = clamp((proj.z + 180) / 360, 0.18, 0.92);
          const radiusPx = p.size * proj.scale;
          const useEmerald = style === 'SANCTUM' && p.emerald;

          ctx.beginPath();
          ctx.arc(proj.sx, proj.sy, Math.max(0.7, radiusPx), 0, Math.PI * 2);
          ctx.fillStyle = useEmerald
            ? `rgba(110, 231, 183, ${depthAlpha * (0.7 + 0.3 * Math.sin(t * 3 + idx))})`
            : `rgba(253, 224, 71, ${depthAlpha * (0.7 + 0.3 * Math.sin(t * 3 + idx))})`;
          ctx.fill();
        });

        // 4) 3D Sculpted Luxury Cathedral Analog Hands with Gyro Drop Shadow
        const liveDate = new Date();
        const smoothSec = timeOverrideEnabled
          ? s
          : liveDate.getSeconds() + liveDate.getMilliseconds() / 1000;
        const smoothMin = (timeOverrideEnabled ? m : liveDate.getMinutes()) + smoothSec / 60;
        const smoothHour = ((timeOverrideEnabled ? h : liveDate.getHours()) % 12) + smoothMin / 60;

        const secAngle = (smoothSec / 60) * Math.PI * 2 - Math.PI / 2;
        const minAngle = (smoothMin / 60) * Math.PI * 2 - Math.PI / 2;
        const hourAngle = (smoothHour / 12) * Math.PI * 2 - Math.PI / 2;

        const shadowDx = 4 - clamp(gyroX, -45, 45) * 0.08;
        const shadowDy = 5 - clamp(gyroY, -45, 45) * 0.08;

        const drawHand = (
          angle: number,
          length: number,
          tail: number,
          baseW: number,
          color: string
        ) => {
          // Drop shadow
          ctx.save();
          ctx.translate(225 + shadowDx, 225 + shadowDy);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(-tail, -baseW * 0.45);
          ctx.lineTo(length, 0);
          ctx.lineTo(-tail, baseW * 0.45);
          ctx.closePath();
          ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
          ctx.fill();
          ctx.restore();

          // Metallic golden hand body
          ctx.save();
          ctx.translate(225, 225);
          ctx.rotate(angle);
          const g = ctx.createLinearGradient(-tail, -baseW, length, baseW);
          g.addColorStop(0, '#b45309');
          g.addColorStop(0.5, color);
          g.addColorStop(1, '#fef9c3');
          ctx.beginPath();
          ctx.moveTo(-tail, -baseW * 0.5);
          ctx.lineTo(length * 0.72, -baseW * 0.38);
          ctx.lineTo(length, 0);
          ctx.lineTo(length * 0.72, baseW * 0.38);
          ctx.lineTo(-tail, baseW * 0.5);
          ctx.closePath();
          ctx.fillStyle = g;
          ctx.fill();
          ctx.restore();
        };

        drawHand(hourAngle, 86, 18, 7.5, '#fbbf24');
        drawHand(minAngle, 124, 22, 5.2, '#fde047');

        // Precision sweeping second hand
        ctx.save();
        ctx.translate(225, 225);
        ctx.rotate(secAngle);
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.lineTo(142, 0);
        ctx.strokeStyle = style === 'SANCTUM' ? '#34d399' : '#fb7185';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();

        // Center 3D Jewel Pinion Cap
        const capGrad = ctx.createRadialGradient(223, 223, 1, 225, 225, 8);
        capGrad.addColorStop(0, '#fef9c3');
        capGrad.addColorStop(0.55, '#d97706');
        capGrad.addColorStop(1, '#451a03');
        ctx.beginPath();
        ctx.arc(225, 225, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = capGrad;
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const hudShiftX = isAmbient ? burnShiftX : Math.round(fgParallaxX * 0.45 * 100) / 100;
  const hudShiftY = isAmbient ? burnShiftY : Math.round(fgParallaxY * 0.45 * 100) / 100;

  return (
    <div
      className="relative h-[450px] w-[450px] overflow-hidden rounded-full bg-black select-none"
      data-testid="arcane-relic-3d-face"
      data-arcane-style={resolved.style}
    >
      {/* Slowly Rotating 3D Astrolabe / Sanctum Photorealistic Backdrop (hidden cleanly in AOD) */}
      <div
        className="absolute inset-0 will-change-transform transition-opacity duration-300"
        style={{
          opacity: isAmbient ? 0 : 1,
          transform: isAmbient
            ? 'translate3d(0px, 0px, 0px)'
            : `translate3d(${bgParallaxX}px, ${bgParallaxY}px, 0px) scale(1.06)`,
        }}
      >
        <img
          src={resolved.imageSrc}
          alt={`Relíquia Arcana 3D · ${resolved.label}`}
          referrerPolicy="no-referrer"
          className="h-full w-full rounded-full object-cover object-center"
          style={{
            animation: 'spin 90s linear infinite',
            WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,1) 66%, rgba(0,0,0,0) 97%)',
            maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 66%, rgba(0,0,0,0) 97%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.08) 38%, rgba(0,0,0,0.52) 72%, rgba(0,0,0,0.94) 98%)',
          }}
        />
      </div>

      {/* Live 60fps 3D Armillary Perspective Canvas + Analog Cathedral Hands */}
      <canvas
        ref={canvasRef}
        width={450}
        height={450}
        className="pointer-events-none absolute inset-0 h-[450px] w-[450px] transition-opacity duration-300"
        style={{ opacity: isAmbient ? 0 : 1 }}
        aria-hidden="true"
      />

      {/* True AMOLED Always-On Display (AOD): Golden Geometric Armillary Sigil (<8% OPR) */}
      {isAmbient && (
        <svg
          viewBox="0 0 450 450"
          className="pointer-events-none absolute inset-0 h-[450px] w-[450px] transition-transform duration-700"
          style={{ transform: `translate3d(${burnShiftX}px, ${burnShiftY}px, 0px)` }}
          aria-hidden="true"
          data-testid="arcane-aod-sigil"
        >
          <circle
            cx="225"
            cy="225"
            r="176"
            fill="none"
            stroke="rgba(251, 191, 36, 0.24)"
            strokeWidth="1"
            strokeDasharray="3 11"
          />
          {/* Sacred Geometric Triangle + Inscribed Circle Relic Sigil */}
          <polygon
            points="225,58 272,138 178,138"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.4"
            opacity="0.72"
          />
          <circle
            cx="225"
            cy="112"
            r="26"
            fill="none"
            stroke="#fde047"
            strokeWidth="1.2"
            opacity="0.75"
          />
          <line x1="225" y1="58" x2="225" y2="138" stroke="#fbbf24" strokeWidth="1.2" opacity="0.65" />
          <path
            d="M 155 292 A 96 96 0 0 0 295 292"
            fill="none"
            stroke="rgba(251, 191, 36, 0.28)"
            strokeWidth="1"
          />
        </svg>
      )}

      {/* Bezel-Safe Foreground HUD (Damped Parallax + Zero Overlap with Step Arc) */}
      <div
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between pt-[46px] pb-[82px] will-change-transform"
        style={{
          transform: `translate3d(${hudShiftX}px, ${hudShiftY}px, 0px)`,
          transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {!isAmbient ? (
          <div className="pointer-events-auto flex max-w-[216px] items-center justify-center gap-2 rounded-full border border-amber-300/35 bg-black/60 px-3 py-1 backdrop-blur-md shadow-[0_6px_18px_rgba(0,0,0,0.75)]">
            {state.weatherAvailable && (
              <div className="flex items-center gap-1" data-testid="watch-weather-widget">
                <SamsungWeatherIcon
                  condition={state.weatherCondition}
                  isNight={isNight}
                  moonPhaseId={moonInfo.id}
                  className="h-3.5 w-3.5 shrink-0"
                />
                <span className="font-sans text-[11px] font-semibold text-white tabular-nums">
                  {state.weatherTempC}°
                </span>
              </div>
            )}

            {state.weatherAvailable && (
              <span className="text-[10px] text-amber-200/45" aria-hidden="true">
                |
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                onSpawnRipple(225, 58, batteryLow ? '#ef4444' : resolved.accentHex);
                onBatteryTap();
              }}
              title="Toque para verificar bateria da relíquia"
              className="flex cursor-pointer items-center gap-1 transition-transform active:scale-95"
              data-testid="watch-battery-widget"
              data-battery-low={batteryLow ? 'true' : 'false'}
            >
              <SamsungBatteryIcon low={batteryLow} className="h-3.5 w-3.5 shrink-0" />
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  batteryLow ? 'font-bold text-red-400' : 'font-semibold text-amber-100'
                }`}
              >
                {state.batteryPercent}%{batteryLow ? '!' : ''}
              </span>
            </button>
          </div>
        ) : (
          <div className="h-5" />
        )}

        <div className="flex-1" />

        {isAmbient ? (
          <div className="mb-10 flex flex-col items-center">
            <span
              className="mb-1 font-sans text-[11px] font-medium tracking-[0.2em] text-amber-200/75 uppercase tabular-nums"
              data-testid="watch-aod-date"
            >
              {dateLabel}
            </span>
            <div
              className="font-display text-[76px] leading-none font-bold tracking-tight text-white/95 tabular-nums"
              data-testid="watch-clock-display"
            >
              {displayHoursMinutes}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            {/* Compact Frosted Obsidian Digital Time Readout */}
            <div
              className="inline-flex items-baseline rounded-full border border-amber-300/30 bg-black/60 px-3.5 py-0.5 backdrop-blur-md shadow-[0_4px_16px_rgba(0,0,0,0.85)]"
              data-testid="watch-clock-display"
            >
              <span className="font-display text-[26px] leading-tight font-bold tracking-tight text-white tabular-nums">
                {displayHoursMinutes}
              </span>
              <span className="ml-1 font-mono text-[12px] font-semibold text-amber-300 tabular-nums">
                :{displaySeconds}
              </span>
            </div>

            {/* Samsung Health BPM + Steps Capsules */}
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onSpawnRipple(165, 342, '#fbbf24');
                  onHeartTap();
                }}
                title="Toque para pulso cardíaco"
                className="flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-300/25 bg-black/60 px-2.5 py-1 backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
                data-testid="watch-heart-widget"
              >
                <div
                  className="animate-wff-heartbeat flex items-center justify-center"
                  style={{ ['--beat-duration' as string]: `${beatDurationMs}ms` }}
                >
                  <SamsungHealthHeartIcon className="h-3.5 w-3.5" />
                </div>
                <span className="font-mono text-[12px] font-semibold text-white tabular-nums">
                  {roundedBpm}
                </span>
                <span className="text-[9px] font-medium text-amber-200/75 uppercase">BPM</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSpawnRipple(285, 342, resolved.accentHex);
                  onStepsTap();
                }}
                title="Toque para sincronizar passos"
                className="flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-300/25 bg-black/60 px-2.5 py-1 backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
                data-testid="watch-steps-widget"
              >
                <SamsungHealthStepsIcon className="h-3.5 w-3.5" />
                <span className="font-mono text-[12px] font-semibold text-white tabular-nums">
                  {state.stepCount.toLocaleString('pt-BR')}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
