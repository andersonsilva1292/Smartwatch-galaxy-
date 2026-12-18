import { useEffect, useRef, useState } from 'react';
import type {
  AvatarGestureResolution,
  VideoPresetId,
  WatchMode,
} from '../types/wff';
import {
  AVATAR_POSTER_SRC,
  AVATAR_VIDEO_SRC,
} from '../utils/avatarGestureEngine';

interface WatchVideoBackgroundProps {
  presetId: VideoPresetId;
  mode: WatchMode;
  showThumbnailOnly: boolean;
  customPreviewUrl: string | null;
  avatarGesture: AvatarGestureResolution;
}

const COSMIC_MOTES = [
  { cx: 88, cy: 132, r: 2.2, delay: '0s', duration: '3.2s' },
  { cx: 356, cy: 118, r: 2.5, delay: '0.6s', duration: '3.8s' },
  { cx: 64, cy: 245, r: 1.8, delay: '1.1s', duration: '2.9s' },
  { cx: 382, cy: 256, r: 2.2, delay: '0.3s', duration: '3.5s' },
  { cx: 112, cy: 368, r: 2.0, delay: '1.4s', duration: '4.1s' },
  { cx: 336, cy: 362, r: 2.4, delay: '0.8s', duration: '3.1s' },
];

export function WatchVideoBackground({
  presetId,
  mode,
  showThumbnailOnly,
  customPreviewUrl,
  avatarGesture,
}: WatchVideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [transitionPulseKey, setTransitionPulseKey] = useState(0);
  const [videoFrameReady, setVideoFrameReady] = useState(false);
  const prevGestureRef = useRef(avatarGesture.gestureId);
  const isAmbient = mode === 'AMBIENT';

  const {
    gestureId,
    startSec,
    endSec,
    thumbnailSec,
    playbackRate,
    objectPosition,
    auraColor,
    energyIntensity,
  } = avatarGesture;

  // Emit a brief cosmic energy shimmer whenever the active avatar gesture changes
  useEffect(() => {
    if (prevGestureRef.current !== gestureId) {
      prevGestureRef.current = gestureId;
      setTransitionPulseKey((k) => k + 1);
    }
  }, [gestureId]);

  // Update playback rate smoothly without restarting seek/loop effect
  useEffect(() => {
    const video = videoRef.current;
    if (!video || presetId !== 'avatar-singularidade') return;
    try {
      video.playbackRate = playbackRate;
    } catch {
      // Ignore if metadata not loaded yet
    }
  }, [presetId, playbackRate]);

  // Unlock autoplay on strict mobile browsers on first pointer gesture
  useEffect(() => {
    if (presetId !== 'avatar-singularidade' || isAmbient || showThumbnailOnly) return;
    const unlockPlay = () => {
      const video = videoRef.current;
      if (video && video.paused && video.readyState >= 2) {
        video.play().catch(() => {
          // Ignore
        });
      }
    };
    window.addEventListener('pointerdown', unlockPlay, { passive: true });
    return () => window.removeEventListener('pointerdown', unlockPlay);
  }, [presetId, isAmbient, showThumbnailOnly]);

  // Sync MP4 avatar playback window [startSec, endSec], thumbnail freeze & Ambient pause
  useEffect(() => {
    if (presetId !== 'avatar-singularidade') return;
    const video = videoRef.current;
    if (!video) return;

    const enforceSegmentBounds = () => {
      if (isAmbient) {
        if (!video.paused) video.pause();
        return;
      }

      // Never seek before metadata is available (readyState === 0) to prevent stalling slow streams
      if (video.readyState < 1) {
        return;
      }

      if (showThumbnailOnly) {
        if (!video.paused) video.pause();
        if (!video.seeking && Math.abs(video.currentTime - thumbnailSec) > 0.1) {
          video.currentTime = thumbnailSec;
        }
        return;
      }

      if (!video.seeking && (video.currentTime < startSec - 0.15 || video.currentTime >= endSec)) {
        video.currentTime = startSec;
      }
      if (video.paused && video.readyState >= 2) {
        video.play().catch(() => {
          // Autoplay guard fallback
        });
      }
    };

    const handleLoadedMetadata = () => {
      try {
        video.playbackRate = playbackRate;
      } catch {
        // Ignore
      }
      enforceSegmentBounds();
    };

    const handleFrameReady = () => {
      setVideoFrameReady(true);
      enforceSegmentBounds();
    };

    if (video.readyState >= 2) {
      setVideoFrameReady(true);
    }

    enforceSegmentBounds();
    const intervalId = window.setInterval(enforceSegmentBounds, 90);
    video.addEventListener('timeupdate', enforceSegmentBounds);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('loadeddata', handleFrameReady);
    video.addEventListener('canplay', handleFrameReady);
    video.addEventListener('playing', handleFrameReady);

    return () => {
      window.clearInterval(intervalId);
      video.removeEventListener('timeupdate', enforceSegmentBounds);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('loadeddata', handleFrameReady);
      video.removeEventListener('canplay', handleFrameReady);
      video.removeEventListener('playing', handleFrameReady);
    };
  }, [presetId, isAmbient, showThumbnailOnly, gestureId, startSec, endSec, thumbnailSec, playbackRate]);

  const orbitDurationSec = Math.max(7, Math.round(22 - energyIntensity * 12));

  return (
    <div
      className="pointer-events-none absolute -left-[10px] -top-[10px] h-[470px] w-[470px] transition-opacity duration-300"
      style={{ opacity: isAmbient ? 0 : 1 }}
      aria-hidden="true"
    >
      {presetId === 'custom-webp' && customPreviewUrl ? (
        <img
          src={customPreviewUrl}
          alt="Fundo Animated WebP personalizado"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      ) : (
        <>
          {/* Instant high-res poster underneath so the avatar is immediately visible while streaming */}
          <img
            src={AVATAR_POSTER_SRC}
            alt="Avatar Singularidade Astral"
            className="absolute inset-0 h-full w-full object-cover transition-[object-position,transform] duration-500 ease-out"
            style={{
              objectPosition,
              transformOrigin: '50% 30%',
              transform: `scale(${1.14 + energyIntensity * 0.035})`,
            }}
          />

          <video
            ref={videoRef}
            poster={AVATAR_POSTER_SRC}
            muted
            playsInline
            autoPlay={!isAmbient && !showThumbnailOnly}
            preload="auto"
            className={`relative h-full w-full object-cover transition-[opacity,object-position,transform] duration-500 ease-out ${
              videoFrameReady ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              objectPosition,
              transformOrigin: '50% 30%',
              transform: `scale(${1.14 + energyIntensity * 0.035})`,
            }}
            data-testid="avatar-video-element"
            data-gesture-id={gestureId}
          >
            <source src={AVATAR_VIDEO_SRC} type="video/mp4" />
          </video>

          {/* Dynamic orbital singularity aura & cosmic motes synchronized with gesture energy */}
          {!showThumbnailOnly && (
            <svg
              viewBox="0 0 470 470"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <g
                className="animate-wff-orbital-spin origin-center"
                style={{
                  transformOrigin: '235px 235px',
                  ['--orbit-duration' as string]: `${orbitDurationSec}s`,
                }}
              >
                <circle
                  cx="235"
                  cy="235"
                  r="176"
                  fill="none"
                  stroke={auraColor}
                  strokeOpacity={0.28 + energyIntensity * 0.28}
                  strokeWidth="2"
                  strokeDasharray="24 14 6 14"
                />
              </g>
              <g
                className="animate-wff-orbital-reverse origin-center"
                style={{
                  transformOrigin: '235px 235px',
                  ['--orbit-reverse-duration' as string]: `${orbitDurationSec + 8}s`,
                }}
              >
                <circle
                  cx="235"
                  cy="235"
                  r="152"
                  fill="none"
                  stroke={auraColor}
                  strokeOpacity={0.18 + energyIntensity * 0.2}
                  strokeWidth="1.25"
                  strokeDasharray="10 22"
                />
              </g>
              {COSMIC_MOTES.map((mote, index) => (
                <circle
                  key={index}
                  cx={mote.cx}
                  cy={mote.cy}
                  r={mote.r}
                  fill={auraColor}
                  className="animate-wff-mote"
                  style={{
                    transformOrigin: `${mote.cx}px ${mote.cy}px`,
                    animationDelay: mote.delay,
                    ['--mote-duration' as string]: mote.duration,
                  }}
                />
              ))}
            </svg>
          )}

          {/* Gesture change radial energy flash */}
          {transitionPulseKey > 0 && !showThumbnailOnly && (
            <div
              key={transitionPulseKey}
              className="animate-wff-gesture-flash pointer-events-none absolute inset-0 rounded-full"
              style={{
                background: `radial-gradient(circle at 50% 48%, ${auraColor}55 0%, ${auraColor}20 42%, transparent 72%)`,
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
