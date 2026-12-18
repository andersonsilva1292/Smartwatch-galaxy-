import { useEffect, useMemo, useRef } from 'react';
import {
  SamsungBatteryIcon,
  SamsungHealthHeartIcon,
  SamsungHealthStepsIcon,
  SamsungWeatherIcon,
} from './SamsungOneUiIcons';
import chaosCastImg from '../assets/images/sorceress_chaos_cast_1797515486439.jpg';
import hexVortexImg from '../assets/images/sorceress_hex_vortex_1797515486028.jpg';
import astralTranceImg from '../assets/images/sorceress_astral_trance_1797515486746.jpg';
import type {
  AvatarGestureResolution,
  SorceressSpellMode,
  WatchSensorState,
} from '../types/wff';
import { clamp, isNightSkyActive, resolveMoonPhase } from '../utils/wffMath';

export interface ScarletSorceressFaceProps {
  state: WatchSensorState;
  avatarGesture: AvatarGestureResolution;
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

export type ActiveSorceressSpell = Exclude<SorceressSpellMode, 'AUTO'>;

export function resolveActiveSorceressSpell(
  state: WatchSensorState,
  avatarGesture: AvatarGestureResolution,
  stepPercent: number,
  batteryLow: boolean
): {
  spell: ActiveSorceressSpell;
  label: string;
  imageSrc: string;
  intensity: number;
} {
  let spell: ActiveSorceressSpell;
  if (state.sorceressSpell !== 'AUTO') {
    spell = state.sorceressSpell;
  } else if (
    batteryLow ||
    stepPercent >= 75 ||
    state.heartRate >= 105 ||
    Math.abs(state.gyroAngleX) >= 25 ||
    Math.abs(state.gyroAngleY) >= 25 ||
    avatarGesture.gestureId === 'orbital_vortex' ||
    avatarGesture.gestureId === 'energy_strike'
  ) {
    spell = 'HEX_VORTEX';
  } else if (state.heartRate <= 64 || avatarGesture.gestureId === 'lotus_meditation') {
    spell = 'ASTRAL_TRANCE';
  } else {
    spell = 'CHAOS_CAST';
  }

  switch (spell) {
    case 'HEX_VORTEX':
      return {
        spell,
        label: 'Vórtice Escarlate',
        imageSrc: hexVortexImg,
        intensity: 1.35,
      };
    case 'ASTRAL_TRANCE':
      return {
        spell,
        label: 'Transe Astral',
        imageSrc: astralTranceImg,
        intensity: 0.72,
      };
    case 'CHAOS_CAST':
    default:
      return {
        spell: 'CHAOS_CAST',
        label: 'Magia do Caos',
        imageSrc: chaosCastImg,
        intensity: 1.0,
      };
  }
}

interface ChaosParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  hue: number;
}

export function ScarletSorceressFace({
  state,
  avatarGesture,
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
}: ScarletSorceressFaceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const resolved = useMemo(
    () => resolveActiveSorceressSpell(state, avatarGesture, stepPercent, batteryLow),
    [state, avatarGesture, stepPercent, batteryLow]
  );

  const isNight = isNightSkyActive(currentHour24, state.skyTimeOfDay);
  const moonInfo = resolveMoonPhase(state.moonPhase, currentDate);

  const stateRef = useRef({
    intensity: resolved.intensity,
    spell: resolved.spell,
    gyroX: state.gyroAngleX,
    gyroY: state.gyroAngleY,
    bpm: roundedBpm,
    isAmbient,
  });
  stateRef.current = {
    intensity: resolved.intensity,
    spell: resolved.spell,
    gyroX: state.gyroAngleX,
    gyroY: state.gyroAngleY,
    bpm: roundedBpm,
    isAmbient,
  };

  // Real-time 60fps 3D Chaos Magic Engine (orbiting hex mandalas, energy tendrils, crimson embers)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: ChaosParticle[] = [];
    const spawnEmber = (intensity: number) => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 30 + Math.random() * 145;
      particles.push({
        x: 225 + Math.cos(angle) * dist,
        y: 215 + Math.sin(angle) * dist * 0.85,
        vx: (Math.random() - 0.5) * 0.55 * intensity,
        vy: -(0.45 + Math.random() * 1.15) * intensity,
        radius: 1.0 + Math.random() * 2.2,
        life: 0,
        maxLife: 45 + Math.random() * 55,
        hue: Math.random() < 0.72 ? 348 + Math.random() * 14 : 322 + Math.random() * 16,
      });
    };

    for (let i = 0; i < 34; i += 1) {
      spawnEmber(1);
    }

    let rafId = 0;
    let lastTime = performance.now();

    const drawHexagram = (
      cx: number,
      cy: number,
      r: number,
      rot: number,
      tiltX: number,
      tiltY: number,
      alpha: number,
      lineWidth: number
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1 - Math.abs(tiltX) * 0.0022, 1 - Math.abs(tiltY) * 0.0022);
      ctx.strokeStyle = `rgba(255, 42, 85, ${alpha})`;
      ctx.lineWidth = lineWidth;

      // Outer rune ring
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      // Inner dashed arcane ring
      ctx.save();
      ctx.setLineDash([4, 7]);
      ctx.strokeStyle = `rgba(251, 113, 133, ${alpha * 0.8})`;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Twin counter-oriented triangles (Hex sigil)
      for (let t = 0; t < 2; t += 1) {
        const offset = rot + (t === 1 ? Math.PI / 3 : 0);
        ctx.beginPath();
        for (let k = 0; k < 3; k += 1) {
          const a = offset + (k * Math.PI * 2) / 3;
          const px = Math.cos(a) * r * 0.82;
          const py = Math.sin(a) * r * 0.82;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(255, 56, 100, ${alpha * 0.72})`;
        ctx.stroke();
      }
      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const { intensity, spell, gyroX, gyroY, bpm, isAmbient: ambient } = stateRef.current;
      ctx.clearRect(0, 0, 450, 450);

      if (!ambient) {
        const t = now * 0.001;
        const pulseRate = clamp(bpm / 60, 0.8, 2.6);
        const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * pulseRate);
        const tiltShiftX = clamp(gyroX, -45, 45) * 0.18;
        const tiltShiftY = clamp(gyroY, -45, 45) * 0.18;

        // Ambient scarlet magic halo behind hands/chest
        const centerY = spell === 'CHAOS_CAST' ? 236 : spell === 'HEX_VORTEX' ? 210 : 225;
        const halo = ctx.createRadialGradient(
          225 + tiltShiftX,
          centerY + tiltShiftY,
          8,
          225 + tiltShiftX,
          centerY + tiltShiftY,
          spell === 'HEX_VORTEX' ? 195 : 150
        );
        halo.addColorStop(0, `rgba(255, 24, 72, ${(0.22 + pulse * 0.14) * intensity})`);
        halo.addColorStop(0.5, `rgba(225, 29, 72, ${0.1 * intensity})`);
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, 450, 450);

        // Rotating 3D sacred chaos hex rings
        drawHexagram(
          225 + tiltShiftX * 1.1,
          centerY + tiltShiftY * 1.1,
          spell === 'HEX_VORTEX' ? 158 : 112,
          t * 0.42 * intensity,
          gyroX,
          gyroY,
          0.22 + pulse * 0.16,
          1.25
        );

        // Twin orbiting magic hand sigils for CHAOS_CAST / HEX_VORTEX
        if (spell !== 'ASTRAL_TRANCE') {
          const leftHandX = (spell === 'CHAOS_CAST' ? 168 : 136) + tiltShiftX * 1.4;
          const rightHandX = (spell === 'CHAOS_CAST' ? 282 : 314) + tiltShiftX * 1.4;
          const handY = (spell === 'CHAOS_CAST' ? 248 : 222) + tiltShiftY * 1.4;
          const sigilRadius = (spell === 'CHAOS_CAST' ? 32 : 38) + pulse * 4;

          drawHexagram(leftHandX, handY, sigilRadius, -t * 1.25 * intensity, gyroX, gyroY, 0.46, 1.3);
          drawHexagram(rightHandX, handY, sigilRadius, t * 1.25 * intensity, gyroX, gyroY, 0.46, 1.3);

          // Connecting living crimson chaos energy tendril between hands
          ctx.save();
          ctx.beginPath();
          const steps = 16;
          for (let i = 0; i <= steps; i += 1) {
            const p = i / steps;
            const px = leftHandX + (rightHandX - leftHandX) * p;
            const wave =
              Math.sin(p * Math.PI * 3 - t * 6.5 * intensity) *
              Math.sin(p * Math.PI) *
              (12 + pulse * 10);
            const py = handY + wave;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = `rgba(255, 75, 118, ${0.42 + pulse * 0.25})`;
          ctx.lineWidth = 2.1;
          ctx.shadowColor = '#ff1744';
          ctx.shadowBlur = 12;
          ctx.stroke();
          ctx.restore();
        }

        // Update & draw floating crimson magic embers
        const targetCount = spell === 'HEX_VORTEX' ? 48 : spell === 'CHAOS_CAST' ? 34 : 22;
        while (particles.length < targetCount) {
          spawnEmber(intensity);
        }

        for (let i = particles.length - 1; i >= 0; i -= 1) {
          const p = particles[i];
          p.x += p.vx * (dt * 60) + Math.sin(t * 2 + i) * 0.22;
          p.y += p.vy * (dt * 60);
          p.life += dt * 60;

          if (p.life >= p.maxLife || p.y < 30) {
            particles.splice(i, 1);
            continue;
          }

          const alpha = Math.sin((p.life / p.maxLife) * Math.PI) * 0.88;
          ctx.beginPath();
          ctx.arc(p.x + tiltShiftX * 0.7, p.y + tiltShiftY * 0.7, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${p.hue}, 96%, 64%, ${alpha})`;
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Damped HUD parallax (0.45x -> max ±7.2 px) so top/bottom pills never touch outer step ring
  const hudShiftX = isAmbient ? burnShiftX : Math.round(fgParallaxX * 0.45 * 100) / 100;
  const hudShiftY = isAmbient ? burnShiftY : Math.round(fgParallaxY * 0.45 * 100) / 100;

  return (
    <div
      className="relative h-[450px] w-[450px] overflow-hidden rounded-full bg-black select-none"
      data-testid="scarlet-sorceress-face"
      data-sorceress-spell={resolved.spell}
    >
      {/* Interactive Background Art Layer (hidden cleanly in Ambient AOD) */}
      <div
        className="absolute inset-0 will-change-transform transition-opacity duration-300"
        style={{
          opacity: isAmbient ? 0 : 1,
          transform: isAmbient
            ? 'translate3d(0px, 0px, 0px) scale(1.03)'
            : `translate3d(${bgParallaxX}px, ${bgParallaxY}px, 0px) scale(1.06)`,
        }}
      >
        <img
          src={resolved.imageSrc}
          alt={`Feiticeira do Caos · ${resolved.label}`}
          referrerPolicy="no-referrer"
          className="h-full w-full rounded-full object-cover object-center"
          style={{
            WebkitMaskImage:
              resolved.spell === 'ASTRAL_TRANCE'
                ? 'radial-gradient(circle, rgba(0,0,0,1) 56%, rgba(0,0,0,0) 68%)'
                : 'radial-gradient(circle, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 98%)',
            maskImage:
              resolved.spell === 'ASTRAL_TRANCE'
                ? 'radial-gradient(circle, rgba(0,0,0,1) 56%, rgba(0,0,0,0) 68%)'
                : 'radial-gradient(circle, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 98%)',
          }}
        />

        {/* Edge-only AMOLED vignette so top & bottom telemetry stay razor-sharp while keeping center crisp */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.42) 68%, rgba(0,0,0,0.92) 96%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[175px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.74) 48%, rgba(0,0,0,0.96) 100%)',
          }}
        />
      </div>

      {/* Live 60fps Crimson Chaos Magic Canvas (hidden in Ambient) */}
      <canvas
        ref={canvasRef}
        width={450}
        height={450}
        className="pointer-events-none absolute inset-0 h-[450px] w-[450px] mix-blend-screen transition-opacity duration-300"
        style={{ opacity: isAmbient ? 0 : 1 }}
        aria-hidden="true"
      />

      {/* True AMOLED Always-On Display (AOD): Glowing Scarlet Crescent Crown & Hex Sigil (<8% OPR) */}
      {isAmbient && (
        <svg
          viewBox="0 0 450 450"
          className="pointer-events-none absolute inset-0 h-[450px] w-[450px] transition-transform duration-700"
          style={{ transform: `translate3d(${burnShiftX}px, ${burnShiftY}px, 0px)` }}
          aria-hidden="true"
          data-testid="sorceress-aod-sigil"
        >
          {/* Delicate outer hex ring */}
          <circle
            cx="225"
            cy="225"
            r="176"
            fill="none"
            stroke="rgba(244, 63, 94, 0.22)"
            strokeWidth="1"
            strokeDasharray="4 10"
          />
          {/* Sculpted Scarlet Crescent Tiara Vector */}
          <path
            d="M 168 122 C 166 94 188 74 210 66 C 196 82 198 104 212 114 L 225 82 L 238 114 C 252 104 254 82 240 66 C 262 74 284 94 282 122 C 266 106 244 102 225 110 C 206 102 184 106 168 122 Z"
            fill="none"
            stroke="#fb7185"
            strokeWidth="1.5"
            strokeLinejoin="round"
            opacity="0.82"
          />
          {/* Central Ruby Diamond */}
          <path
            d="M 225 52 L 230 62 L 225 72 L 220 62 Z"
            fill="#f43f5e"
            opacity="0.78"
          />
          {/* Lower arcane balance arc */}
          <path
            d="M 152 292 A 98 98 0 0 0 298 292"
            fill="none"
            stroke="rgba(251, 113, 133, 0.28)"
            strokeWidth="1"
          />
        </svg>
      )}

      {/* Foreground HUD Layer (Damped Parallax + Zero Bezel Overlap) */}
      <div
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between pt-[46px] pb-[84px] will-change-transform"
        style={{
          transform: `translate3d(${hudShiftX}px, ${hudShiftY}px, 0px)`,
          transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Top Crimson Glass Pill: Weather + Battery safely inside r=218 step ring */}
        {!isAmbient ? (
          <div className="pointer-events-auto flex max-w-[216px] items-center justify-center gap-2 rounded-full border border-rose-300/30 bg-black/55 px-3 py-1 backdrop-blur-md shadow-[0_6px_18px_rgba(0,0,0,0.65)]">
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
              <span className="text-[10px] text-rose-200/45" aria-hidden="true">
                |
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                onSpawnRipple(225, 58, batteryLow ? '#ef4444' : '#f43f5e');
                onBatteryTap();
              }}
              title="Toque para calibrar energia do caos"
              className="flex cursor-pointer items-center gap-1 transition-transform active:scale-95"
              data-testid="watch-battery-widget"
              data-battery-low={batteryLow ? 'true' : 'false'}
            >
              <SamsungBatteryIcon low={batteryLow} className="h-3.5 w-3.5 shrink-0" />
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  batteryLow ? 'font-bold text-red-400' : 'font-semibold text-rose-100'
                }`}
              >
                {state.batteryPercent}%{batteryLow ? '!' : ''}
              </span>
            </button>
          </div>
        ) : (
          <div className="h-5" />
        )}

        {/* Open Center Stage — Sorceress Face, Crown & Glowing Chaos Orbs stay 100% Unobstructed */}
        <div className="flex-1" />

        {/* Ambient AOD Date + Time OR Interactive Lower-Rim Clock + Samsung Health Pills */}
        {isAmbient ? (
          <div className="mb-10 flex flex-col items-center">
            <span
              className="mb-1 font-sans text-[11px] font-medium tracking-[0.2em] text-rose-200/75 uppercase tabular-nums"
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
            {/* Digital Clock floating cleanly on lower dark rim */}
            <div
              className="relative inline-flex items-baseline drop-shadow-[0_3px_14px_rgba(0,0,0,0.98)]"
              data-testid="watch-clock-display"
            >
              <span className="font-display text-[44px] leading-none font-bold tracking-tight text-white tabular-nums">
                {displayHoursMinutes}
              </span>
              <span className="ml-1 font-mono text-[15px] font-semibold text-rose-400 tabular-nums">
                :{displaySeconds}
              </span>
            </div>

            {/* Compact Samsung Health BPM + Steps Capsules flanking lower zone */}
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onSpawnRipple(165, 342, '#f43f5e');
                  onHeartTap();
                }}
                title="Toque para pulso cardíaco escarlate"
                className="flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-300/25 bg-black/55 px-2.5 py-1 backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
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
                <span className="text-[9px] font-medium text-rose-200/75 uppercase">BPM</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSpawnRipple(285, 342, '#fb7185');
                  onStepsTap();
                }}
                title="Toque para vórtice de passos"
                className="flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-300/25 bg-black/55 px-2.5 py-1 backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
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
