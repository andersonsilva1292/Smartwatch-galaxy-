import { useId } from 'react';
import type { WeatherConditionId } from '../types/wff';
import type { ConcreteMoonPhaseId } from '../utils/wffMath';

interface SamsungWeatherIconProps {
  condition: WeatherConditionId;
  isNight: boolean;
  moonPhaseId: ConcreteMoonPhaseId;
  className?: string;
}

/**
 * Samsung One UI Watch inspired glossy 3D-shaded weather icons
 * with warm radial sun gradients, soft volumetric clouds, cyan drops,
 * golden lightning bolts, and phase-accurate crescent/full moon icons.
 */
export function SamsungWeatherIcon({
  condition,
  isNight,
  moonPhaseId,
  className = 'h-5 w-5 shrink-0',
}: SamsungWeatherIconProps) {
  const uid = useId().replace(/:/g, '');

  // Night Clear & Night Partly Cloudy -> Samsung-style luminous Moon (+ cloud/stars)
  if (isNight && (condition === 'CLEAR' || condition === 'PARTLY_CLOUDY')) {
    const moonPathMap: Record<ConcreteMoonPhaseId, string> = {
      NEW: '',
      WAXING_CRESCENT: 'M12 4.5A7.5 7.5 0 0 1 12 19.5A4.2 7.5 0 0 0 12 4.5Z',
      FIRST_QUARTER: 'M12 4.5A7.5 7.5 0 0 1 12 19.5Z',
      WAXING_GIBBOUS: 'M12 4.5A7.5 7.5 0 1 1 12 19.5A4 7.5 0 0 1 12 4.5Z',
      FULL: 'M12 4.5A7.5 7.5 0 1 1 11.99 4.5Z',
      WANING_GIBBOUS: 'M12 4.5A7.5 7.5 0 1 0 12 19.5A4 7.5 0 0 0 12 4.5Z',
      LAST_QUARTER: 'M12 4.5A7.5 7.5 0 0 0 12 19.5Z',
      WANING_CRESCENT: 'M12 4.5A7.5 7.5 0 0 0 12 19.5A4.2 7.5 0 0 1 12 4.5Z',
    };
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`moon-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id={`ncloud-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
        </defs>
        <circle cx="12" cy="12" r="7.5" fill="rgba(15, 23, 42, 0.55)" stroke="rgba(253, 224, 71, 0.35)" strokeWidth="0.9" />
        {moonPathMap[moonPhaseId] && <path d={moonPathMap[moonPhaseId]} fill={`url(#moon-${uid})`} />}
        {condition === 'CLEAR' ? (
          <>
            <path d="M5 5.5L5.6 7L7 7.6L5.6 8.2L5 9.6L4.4 8.2L3 7.6L4.4 7Z" fill="#FEF08A" />
            <circle cx="19.5" cy="5.5" r="1" fill="#FDE047" />
          </>
        ) : (
          <path
            d="M8.5 19.8H18.2C19.8 19.8 21 18.6 21 17C21 15.5 19.9 14.3 18.5 14.2C18 12.1 16.2 10.6 14 10.6C11.6 10.6 9.6 12.3 9.4 14.6C8 14.8 7 15.9 7 17.3C7 18.7 7.7 19.8 8.5 19.8Z"
            fill={`url(#ncloud-${uid})`}
          />
        )}
      </svg>
    );
  }

  switch (condition) {
    case 'CLEAR':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <defs>
            <radialGradient id={`sun-${uid}`} cx="38%" cy="34%" r="65%">
              <stop offset="0%" stopColor="#FFF7AE" />
              <stop offset="55%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#F97316" />
            </radialGradient>
          </defs>
          <circle cx="12" cy="12" r="9.2" fill="rgba(251, 191, 36, 0.22)" />
          <circle cx="12" cy="12" r="6.4" fill={`url(#sun-${uid})`} />
        </svg>
      );

    case 'PARTLY_CLOUDY':
    case 'FOG':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <defs>
            <radialGradient id={`psun-${uid}`} cx="38%" cy="34%" r="65%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#F97316" />
            </radialGradient>
            <linearGradient id={`pcloud-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <circle cx="15.6" cy="8.4" r="4.8" fill={`url(#psun-${uid})`} />
          <path
            d="M6.8 18.8H17.4C19.4 18.8 21 17.2 21 15.3C21 13.5 19.6 12 17.8 11.9C17.2 9.4 15 7.6 12.4 7.6C9.5 7.6 7.1 9.8 6.9 12.6C5.1 12.8 3.8 14.3 3.8 16.1C3.8 17.6 5.1 18.8 6.8 18.8Z"
            fill={`url(#pcloud-${uid})`}
          />
        </svg>
      );

    case 'DRIZZLE':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`dcloud-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <path
            d="M6.5 14.8H17.5C19.4 14.8 21 13.3 21 11.4C21 9.6 19.6 8.2 17.9 8.1C17.3 5.7 15.2 4 12.6 4C9.7 4 7.3 6.1 7 8.9C5.3 9.1 4 10.5 4 12.2C4 13.6 5.1 14.8 6.5 14.8Z"
            fill={`url(#dcloud-${uid})`}
          />
          <circle cx="8.5" cy="18.2" r="1.2" fill="#7DD3FC" />
          <circle cx="12.5" cy="19.6" r="1.2" fill="#38BDF8" />
          <circle cx="16.5" cy="18.0" r="1.2" fill="#7DD3FC" />
        </svg>
      );

    case 'RAIN':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`rcloud-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
          </defs>
          <path
            d="M6.5 14.4H17.5C19.4 14.4 21 12.9 21 11C21 9.2 19.6 7.8 17.9 7.7C17.3 5.3 15.2 3.6 12.6 3.6C9.7 3.6 7.3 5.7 7 8.5C5.3 8.7 4 10.1 4 11.8C4 13.2 5.1 14.4 6.5 14.4Z"
            fill={`url(#rcloud-${uid})`}
          />
          <path d="M8.5 16.5L7.3 19.8" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M12.6 16.5L11.4 20.5" stroke="#0EA5E9" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M16.7 16.5L15.5 19.8" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );

    case 'STORM':
    case 'WINDY':
    case 'THUNDERSTORM':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`scloud-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id={`bolt-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <path
            d="M6.5 14.4H17.5C19.4 14.4 21 12.9 21 11C21 9.2 19.6 7.8 17.9 7.7C17.3 5.3 15.2 3.6 12.6 3.6C9.7 3.6 7.3 5.7 7 8.5C5.3 8.7 4 10.1 4 11.8C4 13.2 5.1 14.4 6.5 14.4Z"
            fill={`url(#scloud-${uid})`}
          />
          <path d="M13 13.5L9.8 18.2H12.4L11.2 21.8L15.6 16.6H12.8L14.2 13.5Z" fill={`url(#bolt-${uid})`} />
        </svg>
      );
  }
}

/**
 * Samsung Health One UI Watch 3D glossy Heart icon
 */
export function SamsungHealthHeartIcon({ className = 'h-4 w-4 shrink-0' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`sheart-${uid}`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="45%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#E11D48" />
        </radialGradient>
      </defs>
      <path
        d="M12 20.6C12 20.6 3.8 15.4 3.8 9.2C3.8 6.4 6 4.2 8.7 4.2C10.3 4.2 11.5 5 12 6C12.5 5 13.7 4.2 15.3 4.2C18 4.2 20.2 6.4 20.2 9.2C20.2 15.4 12 20.6 12 20.6Z"
        fill={`url(#sheart-${uid})`}
      />
    </svg>
  );
}

/**
 * Samsung Health One UI Watch twin-footprints glossy Steps icon
 */
export function SamsungHealthStepsIcon({ className = 'h-4 w-4 shrink-0' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ssteps-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>
      {/* Left shoe/foot silhouette */}
      <path
        d="M7.8 4.2C9.4 4.2 10.6 5.7 10.4 8.1C10.2 10.3 9.7 11.8 9.4 12.8C9.2 13.4 6.6 13.4 6.4 12.6C6 11.1 5.6 9.3 5.7 7.4C5.8 5.4 6.6 4.2 7.8 4.2ZM6.6 14.5H9.3C9.6 16.4 9 17.6 7.8 17.6C6.7 17.6 6.2 16.4 6.6 14.5Z"
        fill={`url(#ssteps-${uid})`}
      />
      {/* Right shoe/foot silhouette */}
      <path
        d="M16.2 7.2C17.8 7.2 18.8 8.7 18.6 11.1C18.4 13.3 17.9 14.8 17.6 15.8C17.4 16.4 14.8 16.4 14.6 15.6C14.2 14.1 13.8 12.3 13.9 10.4C14 8.4 14.9 7.2 16.2 7.2ZM14.8 17.5H17.5C17.8 19.4 17.2 20.6 16 20.6C14.9 20.6 14.4 19.4 14.8 17.5Z"
        fill={`url(#ssteps-${uid})`}
      />
    </svg>
  );
}

/**
 * Samsung One UI Watch battery capsule icon
 */
export function SamsungBatteryIcon({
  low,
  className = 'h-4 w-4 shrink-0',
}: {
  low: boolean;
  className?: string;
}) {
  const fill = low ? '#EF4444' : '#34D399';
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="4" y="7" width="14.5" height="10" rx="3" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.55)" strokeWidth="1.2" />
      <rect x="19.2" y="10" width="1.8" height="4" rx="0.9" fill="rgba(255,255,255,0.65)" />
      <rect x="5.6" y="8.6" width={low ? '4.2' : '11.2'} height="6.8" rx="1.8" fill={fill} />
    </svg>
  );
}
