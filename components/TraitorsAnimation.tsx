import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Volume2, VolumeX, RotateCcw, X } from 'lucide-react';
import { startTraitorsThemeIntro, TraitorsThemeController } from '../utils/traitorsThemeAudio';
import { UserProfile } from '../types';

type ParticleKind = 'ash' | 'cinder' | 'spark';

interface EmberParticle {
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  angle: number;
  spin: number;
  alpha: number;
  maxAlpha: number;
  phase: number;
  driftSpeed: number;
  seed: number;
  life: number;
  maxLife: number;
  isBurst?: boolean;
}

/**
 * Grounded hearth cinders, drifting charcoal ash flecks, and crisp candle sparks.
 * Supports subtle mode (Great Hall hero) and cinematic mode (Intro sequence with subtle spark bursts).
 */
export const GreatHallAtmosphere: React.FC<{
  intensity?: 'subtle' | 'cinematic';
  burstSignal?: number;
}> = ({ intensity = 'subtle', burstSignal = 0 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstQueueRef = useRef<number>(0);

  useEffect(() => {
    if (burstSignal > 0) {
      burstQueueRef.current += 1;
    }
  }, [burstSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let animationId = 0;
    let width = 0;
    let height = 0;
    const particleCount = intensity === 'cinematic' ? 54 : 24;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const pickSpawnX = (w: number): number => {
      // Gently favor outer hearth/wall margins over dead center so text & medallion stay crisp
      const r = Math.random();
      if (r < 0.36) return Math.random() * w * 0.34;
      if (r < 0.72) return w * (0.66 + Math.random() * 0.34);
      return Math.random() * w;
    };

    const spawnEmber = (initial = false): EmberParticle => {
      const roll = Math.random();
      const kind: ParticleKind = roll < 0.48 ? 'ash' : roll < 0.86 ? 'cinder' : 'spark';
      const maxLife =
        kind === 'spark'
          ? 70 + Math.random() * 85
          : kind === 'cinder'
            ? 140 + Math.random() * 170
            : 190 + Math.random() * 210;
      const w = width || 1200;
      const h = height || 600;
      return {
        kind,
        x: pickSpawnX(w),
        y: initial
          ? h * (0.3 + Math.random() * 0.72)
          : h + 6 + Math.random() * 34,
        vx: (Math.random() - 0.5) * (kind === 'spark' ? 0.5 : 0.24),
        vy:
          kind === 'spark'
            ? -(0.65 + Math.random() * (intensity === 'cinematic' ? 0.85 : 0.55))
            : -(0.22 + Math.random() * (intensity === 'cinematic' ? 0.54 : 0.38)),
        size:
          kind === 'spark'
            ? 0.7 + Math.random() * 0.6
            : kind === 'cinder'
              ? 0.9 + Math.random() * 1.15
              : 1.0 + Math.random() * 1.4,
        aspect: 0.45 + Math.random() * 0.65,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * (kind === 'ash' ? 0.045 : 0.03),
        alpha: 0,
        maxAlpha:
          kind === 'ash'
            ? intensity === 'cinematic'
              ? 0.32 + Math.random() * 0.24
              : 0.2 + Math.random() * 0.18
            : intensity === 'cinematic'
              ? 0.48 + Math.random() * 0.34
              : 0.3 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
        driftSpeed: 0.014 + Math.random() * 0.022,
        seed: Math.random() * 10,
        life: initial ? Math.random() * maxLife : 0,
        maxLife
      };
    };

    const spawnBurstEmbers = (list: EmberParticle[]) => {
      const cx = width * 0.5;
      const cy = height * 0.5;
      for (let i = 0; i < 24; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 3.8;
        const isAsh = i % 4 === 0;
        list.push({
          kind: isAsh ? 'ash' : 'spark',
          x: cx + (Math.random() - 0.5) * 32,
          y: cy + (Math.random() - 0.5) * 28,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.7,
          size: isAsh ? 1.1 + Math.random() * 1.2 : 0.65 + Math.random() * 0.65,
          aspect: 0.5 + Math.random() * 0.5,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.09,
          alpha: 0.85,
          maxAlpha: isAsh ? 0.42 : 0.78,
          phase: Math.random() * Math.PI * 2,
          driftSpeed: 0.045,
          seed: Math.random() * 10,
          life: 0,
          maxLife: 32 + Math.random() * 34,
          isBurst: true
        });
      }
    };

    resize();
    const embers: EmberParticle[] = Array.from({ length: particleCount }, () => spawnEmber(true));

    const render = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);

        if (burstQueueRef.current > 0) {
          burstQueueRef.current -= 1;
          spawnBurstEmbers(embers);
        }

        // Subtle linear floor hearth haze along the bottom edge (no circular mist blobs)
        const floorHaze = ctx.createLinearGradient(0, height * 0.68, 0, height);
        const hazeAlpha = intensity === 'cinematic' ? 0.13 : 0.06;
        floorHaze.addColorStop(0, 'rgba(14, 9, 8, 0)');
        floorHaze.addColorStop(0.58, `rgba(110, 44, 24, ${hazeAlpha * 0.42})`);
        floorHaze.addColorStop(1, `rgba(168, 96, 46, ${hazeAlpha})`);
        ctx.fillStyle = floorHaze;
        ctx.fillRect(0, height * 0.68, width, height * 0.32);

        // Floating ash flecks, cooling cinders, and fine sparks
        for (let i = embers.length - 1; i >= 0; i--) {
          const p = embers[i];
          p.life += 1;
          p.phase += p.driftSpeed;
          p.angle += p.spin;

          if (p.isBurst) {
            p.vx *= 0.94;
            p.vy = p.vy * 0.94 - 0.035;
            p.x += p.vx;
            p.y += p.vy;
          } else {
            const flutter =
              Math.sin(p.phase) * 0.32 + Math.cos(p.phase * 2.15 + p.seed) * 0.16;
            p.x += p.vx + flutter;
            p.y += p.vy;
          }

          const progress = p.life / p.maxLife;
          const fadeIn = p.isBurst ? 1 : Math.min(1, progress * 6);
          const fadeOut = Math.max(0, 1 - Math.max(0, (progress - 0.5) / 0.5));
          const flicker =
            p.kind === 'ash' ? 1 : 0.72 + 0.28 * Math.sin(p.phase * 3.8 + p.seed);
          p.alpha = p.maxAlpha * fadeIn * fadeOut * flicker;

          if (p.life >= p.maxLife || p.y < -20 || p.x < -30 || p.x > width + 30) {
            if (p.isBurst) {
              embers.splice(i, 1);
            } else {
              embers[i] = spawnEmber(false);
            }
            continue;
          }

          if (p.kind === 'spark') {
            // Crisp hair-thin tapered spark streak aligned to motion (no halo orb)
            const tailScale = p.isBurst ? 2.6 : 4.2;
            const r = Math.round(238 - progress * 48);
            const g = Math.round(182 - progress * 110);
            const b = Math.round(104 - progress * 74);
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha})`;
            ctx.lineWidth = p.size;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * tailScale, p.y - p.vy * tailScale);
            ctx.stroke();
          } else if (p.kind === 'cinder') {
            // Tiny irregular cooling coal shard transitioning from ember orange -> cherry -> charcoal
            const cool = Math.min(1, progress * 1.15);
            const r = Math.round(218 - cool * 88);
            const g = Math.round(124 - cool * 88);
            const b = Math.round(52 - cool * 28);

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha})`;
            ctx.beginPath();
            ctx.moveTo(-p.size, -p.size * 0.4 * p.aspect);
            ctx.lineTo(p.size * 0.85, -p.size * 0.65 * p.aspect);
            ctx.lineTo(p.size * 0.95, p.size * 0.55 * p.aspect);
            ctx.lineTo(-p.size * 0.65, p.size * 0.7 * p.aspect);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          } else {
            // Tumbling matte charcoal / soot ash fleck
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.fillStyle = `rgba(154, 136, 118, ${p.alpha})`;
            ctx.fillRect(-p.size * 0.65, -p.size * 0.35 * p.aspect, p.size * 1.3, p.size * 0.7 * p.aspect);
            ctx.restore();
          }
        }
      }
      animationId = window.requestAnimationFrame(render);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    animationId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationId);
      observer.disconnect();
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-[2]"
    />
  );
};

interface TraitorsCinemaOverlayProps {
  isOpen: boolean;
  mandatory?: boolean;
  onClose: () => void;
  activeCount: number;
  prizePot: number;
  currentEpisode: number;
  members?: UserProfile[];
  currentUser?: UserProfile | null;
}

const COMPASS_TICKS = Array.from({ length: 24 }, (_, i) => i * 15);

interface FramedPortraitProps {
  member: UserProfile;
  index: number;
  entranceDelay: number;
  isCurrentUser: boolean;
  prefersReduced: boolean;
  arcOffsetY?: number;
  compact?: boolean;
}

const FramedPortrait: React.FC<FramedPortraitProps> = ({
  member,
  index,
  entranceDelay,
  isCurrentUser,
  prefersReduced,
  arcOffsetY = 0,
  compact = false
}) => {
  const [imgError, setImgError] = useState(false);
  const avatarSrc =
    member.avatar ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(member.username || 'guest')}`;
  const initials = (member.username || 'G').trim().slice(0, 2).toUpperCase();

  const frameDimensions = compact
    ? 'w-12 h-[60px] sm:w-14 sm:h-[70px]'
    : 'w-14 h-[68px] sm:w-16 sm:h-[80px]';

  const swingStart = index % 2 === 0 ? -10 : 10;
  const swingBounce = index % 2 === 0 ? 3.5 : -3.5;

  return (
    <motion.div
      initial={
        prefersReduced
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.62, y: -18 + arcOffsetY, rotate: swingStart }
      }
      animate={
        prefersReduced
          ? { opacity: 1, y: arcOffsetY }
          : {
              opacity: [0, 1, 1],
              scale: [0.62, 1.04, 1],
              y: [-18 + arcOffsetY, 2 + arcOffsetY, arcOffsetY],
              rotate: [swingStart, swingBounce, 0]
            }
      }
      transition={{
        duration: 0.95,
        delay: entranceDelay,
        times: [0, 0.62, 1],
        ease: [0.16, 1, 0.3, 1]
      }}
      whileHover={prefersReduced ? undefined : { scale: 1.12, y: arcOffsetY - 5, rotate: 0 }}
      style={{ transformOrigin: 'top center' }}
      className="group relative flex flex-col items-center shrink-0 cursor-default pt-2.5"
    >
      {/* Brass Hanging Pin & Picture Wire */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-b from-[#FFF2BF] to-[#9E7223] border border-[#24130A] shadow-[0_0_6px_rgba(246,216,126,0.75)] z-10" />
        <svg width="26" height="10" viewBox="0 0 26 10" className="-mt-0.5 opacity-80">
          <path
            d="M13 1 L2 9.5 M13 1 L24 9.5"
            stroke="#C99B3E"
            strokeWidth="0.95"
            fill="none"
          />
        </svg>
      </div>

      {/* Gentle Pendulum & Candlelight Sway Once Hung */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                rotate: [0, index % 2 === 0 ? 1.1 : -1.1, 0, index % 2 === 0 ? -0.9 : 0.9, 0],
                y: [0, -1.5, 0]
              }
        }
        transition={{
          duration: 4.2 + (index % 4) * 0.4,
          delay: entranceDelay + 0.9,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        style={{ transformOrigin: 'top center' }}
        className="relative flex flex-col items-center"
      >
        {/* Grounded Wall Shadow & Subtle Current-User Brass Rim */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-[4px] ${
            isCurrentUser
              ? 'shadow-[0_0_12px_rgba(216,180,94,0.38)]'
              : 'shadow-[0_4px_10px_rgba(0,0,0,0.75)]'
          }`}
        />

        {/* Ornate Layered Brass Picture Frame */}
        <div
          className={`relative ${frameDimensions} rounded-[4px] p-[3px] shadow-[0_10px_22px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,248,214,0.65)] ${
            isCurrentUser
              ? 'bg-gradient-to-br from-[#FFF2BF] via-[#DDA842] to-[#7A5214] ring-1 ring-[#F9E39A]/85'
              : 'bg-gradient-to-br from-[#F3DA90] via-[#BC8D32] to-[#583B10]'
          }`}
        >
          {/* 4 Decorative Brass Corner Finials */}
          <span aria-hidden="true" className="absolute top-[2px] left-[2px] w-1 h-1 rounded-full bg-[#FFF5CD]/85" />
          <span aria-hidden="true" className="absolute top-[2px] right-[2px] w-1 h-1 rounded-full bg-[#FFF5CD]/85" />
          <span aria-hidden="true" className="absolute bottom-[2px] left-[2px] w-1 h-1 rounded-full bg-[#FFF5CD]/85" />
          <span aria-hidden="true" className="absolute bottom-[2px] right-[2px] w-1 h-1 rounded-full bg-[#FFF5CD]/85" />

          {/* Dark Wood Inner Groove + Thin Inner Gold Fillet */}
          <div className="w-full h-full rounded-[2px] p-[2px] bg-[#1D110C] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9)]">
            <div className="relative w-full h-full rounded-[1px] overflow-hidden border border-[#C99B3E]/70 bg-[#120809]">
              {!imgError ? (
                <img
                  src={avatarSrc}
                  alt={member.username}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#2A1618] to-[#12090A] text-[#E6C574] font-brand text-xs font-bold">
                  {initials}
                </div>
              )}

              {/* Recessed Canvas Shadow & Subtle Framed Glass Sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 shadow-[inset_0_0_10px_rgba(0,0,0,0.75)] bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.11]"
              />

              {/* Sweeping Gold Glint Across Portrait Canvas */}
              {!prefersReduced && (
                <motion.div
                  aria-hidden="true"
                  initial={{ x: '-140%', opacity: 0 }}
                  animate={{ x: ['-140%', '190%'], opacity: [0, 0.78, 0] }}
                  transition={{
                    duration: 1.05,
                    delay: entranceDelay + 0.42,
                    ease: 'easeInOut'
                  }}
                  className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFF4C6]/65 to-transparent"
                />
              )}
            </div>
          </div>
        </div>

        {/* Mounted Engraved Brass Name Plaque */}
        <div
          className={`relative z-10 -mt-1.5 px-1.5 py-[2px] rounded-[2px] border shadow-[0_3px_8px_rgba(0,0,0,0.9)] max-w-[68px] sm:max-w-[78px] ${
            isCurrentUser
              ? 'bg-gradient-to-b from-[#3A2512] to-[#1A1008] border-[#F4D88A]'
              : 'bg-gradient-to-b from-[#26180E] to-[#120B07] border-[#B48735]/80'
          }`}
        >
          <span
            className={`block text-[9px] sm:text-[10px] leading-tight tracking-wide truncate ${
              isCurrentUser
                ? 'text-[#FCE7A2] font-semibold'
                : 'text-[#DFCFB8] group-hover:text-[#F6EFE0]'
            }`}
          >
            {member.username}
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
};

/**
 * Full-screen Traitors Castle Intro Sequence.
 * Mandatory on initial dashboard open (no Skip; stays open until the user clicks
 * "Click to Enter the Manor" once the sequence finishes), and replayable anytime from The Great Hall.
 */
export const TraitorsCinemaOverlay: React.FC<TraitorsCinemaOverlayProps> = ({
  isOpen,
  mandatory = false,
  onClose,
  activeCount: _activeCount,
  prizePot: _prizePot,
  currentEpisode: _currentEpisode,
  members = [],
  currentUser = null
}) => {
  const prefersReduced = !!useReducedMotion();
  const [runId, setRunId] = useState(0);
  const [phase, setPhase] = useState<'doors' | 'crest' | 'title' | 'ready'>('doors');
  const [burstSignal, setBurstSignal] = useState(0);
  const [muted, setMuted] = useState(false);
  const [needsAudioTap, setNeedsAudioTap] = useState(false);
  const onCloseRef = useRef(onClose);
  const audioRef = useRef<TraitorsThemeController | null>(null);
  const mutedRef = useRef(muted);

  const displayMembers = useMemo(() => {
    const seen = new Set<string>();
    const list: UserProfile[] = [];
    if (currentUser && !currentUser.isBanned && !seen.has(currentUser.id)) {
      seen.add(currentUser.id);
      list.push(currentUser);
    }
    for (const m of members) {
      if (m && !m.isBanned && !seen.has(m.id)) {
        seen.add(m.id);
        list.push(m);
      }
    }
    return list;
  }, [members, currentUser]);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    mutedRef.current = muted;
    audioRef.current?.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    if (!isOpen) {
      audioRef.current?.stop(0.45);
      audioRef.current = null;
      setNeedsAudioTap(false);
      return;
    }

    setPhase('doors');
    setNeedsAudioTap(false);
    audioRef.current?.stop(0.2);
    const controller = startTraitorsThemeIntro(mutedRef.current, () => {
      if (!mutedRef.current) {
        setNeedsAudioTap(true);
      }
    });
    audioRef.current = controller;

    // Fallback check in case browser delayed autoplay suspension state
    const checkAudio = window.setTimeout(() => {
      if (controller && controller.isSuspended() && !mutedRef.current) {
        setNeedsAudioTap(true);
      }
    }, 300);

    // Unlock audio cleanly on any tap, click, touch, or keypress during the intro
    const unlockAudio = () => {
      if (!audioRef.current) return;
      audioRef.current.resume().then((ok) => {
        if (ok) setNeedsAudioTap(false);
      });
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio);

    // Burst 1 right as doors swing open
    const b1 = window.setTimeout(() => setBurstSignal((n) => n + 1), 1350);
    // Act 2: Brass medallion & Traitors hood emblem reveal
    const t1 = window.setTimeout(() => setPhase('crest'), 2100);
    // Act 3: Title sweep + Wax seal impact burst
    const t2 = window.setTimeout(() => setPhase('title'), 4400);
    const b2 = window.setTimeout(() => setBurstSignal((n) => n + 1), 6150);
    // Act 4: Ready to enter — wait for user click on "Click to Enter the Manor"
    const t3 = window.setTimeout(() => setPhase('ready'), 7350);

    return () => {
      window.clearTimeout(checkAudio);
      window.clearTimeout(b1);
      window.clearTimeout(b2);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      controller?.stop(0.5);
    };
  }, [isOpen, runId, mandatory]);

  useEffect(() => {
    if (!isOpen || mandatory) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, mandatory]);

  const handleReplay = () => {
    setRunId((n) => n + 1);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Traitors Castle Intro"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
          className="fixed inset-0 z-[1100] bg-[#070404] overflow-hidden flex items-center justify-center select-none"
        >
          {/* Slow Dolly-In Castle Great Hall Depth Backdrop */}
          <motion.div
            key={`bg-${runId}`}
            initial={{ scale: 1.24, opacity: 0.14 }}
            animate={{ scale: 1.03, opacity: 0.56 }}
            transition={{ duration: 9.8, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url('/assets/manor_great_hall.jpg')" }}
          />

          {/* Deep Torchlit Oxblood & Obsidian Vignette */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(148,24,36,0.26)_0%,rgba(14,8,8,0.82)_56%,#050303_100%)]"
          />

          {/* Subtle Directional Stone-Wall Candlelight Wash on Left & Right Edges */}
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.4, 0.65, 0.46, 0.6, 0.4] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 left-0 w-36 sm:w-56 bg-gradient-to-r from-[#5C2312]/30 via-[#38140B]/10 to-transparent"
          />
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.46, 0.62, 0.38, 0.66, 0.46] }}
            transition={{ duration: 3.9, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 right-0 w-36 sm:w-56 bg-gradient-to-l from-[#5C2312]/30 via-[#38140B]/10 to-transparent"
          />

          {/* Subtle Hearth Ash, Cinders & Sparks */}
          <GreatHallAtmosphere intensity="cinematic" burstSignal={burstSignal} />

          {/* Top Bar Controls (No Skip when mandatory) */}
          <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-40 flex items-center gap-2">
            {needsAudioTap && !muted && (
              <button
                type="button"
                onClick={() => {
                  audioRef.current?.resume().then((ok) => {
                    if (ok) setNeedsAudioTap(false);
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] manor-brass-plaque text-[11px] font-semibold text-[#F0D68D] border-[#C9A449] hover:text-[#F6EFE0] transition-colors"
              >
                <Volume2 size={13} />
                <span>Tap for Sound</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMuted((m) => {
                  const next = !m;
                  if (!next) {
                    audioRef.current?.resume().then((ok) => {
                      if (ok) setNeedsAudioTap(false);
                    });
                  }
                  return next;
                });
              }}
              aria-label={muted ? 'Unmute sound' : 'Mute sound'}
              className="p-2 rounded-[3px] manor-brass-plaque text-[#D8B45E] hover:text-[#F6EFE0] hover:border-[#D8B45E] transition-colors"
            >
              {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
            {!mandatory && (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] manor-brass-plaque text-xs font-semibold text-[#D6C6AE] hover:text-[#F6EFE0] hover:border-[#D8B45E] transition-colors"
              >
                <span>Skip</span>
                <X size={13} />
              </button>
            )}
          </div>

          {/* ACT 1: Detailed 3D Heavy Oak & Wrought-Iron Castle Doors With Split Emblem Crest */}
          <div
            key={`doors-${runId}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 flex"
            style={{ perspective: '1650px' }}
          >
            {/* Left Gothic Manor Door */}
            <motion.div
              initial={{ rotateY: 0, x: 0, opacity: 1 }}
              animate={{ rotateY: -102, x: '-16%', opacity: 0 }}
              transition={{ duration: 2.55, delay: 1.05, ease: [0.64, 0, 0.34, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="w-1/2 h-full bg-gradient-to-r from-[#0F0907] via-[#1B110C] to-[#130C09] border-r-2 border-[#8D6B30] shadow-[inset_-24px_0_48px_rgba(0,0,0,0.92)] relative overflow-hidden flex items-center justify-end"
            >
              {/* Carved Oak Paneling & Iron Hinge Straps */}
              <div className="absolute inset-6 sm:inset-10 border border-[#5C4321]/50" />
              <div className="absolute inset-10 sm:inset-14 border border-[#3E2C15]/60" />
              <div className="absolute top-[22%] left-0 right-6 h-3 bg-gradient-to-b from-[#2A221E] to-[#110D0B] border-y border-[#5A4424]/50" />
              <div className="absolute bottom-[22%] left-0 right-6 h-3 bg-gradient-to-b from-[#2A221E] to-[#110D0B] border-y border-[#5A4424]/50" />

              {/* Left Half of Split Center Traitors Emblem */}
              <div className="relative flex items-center">
                <div className="w-4 h-20 sm:h-24 mr-5 rounded-full bg-gradient-to-b from-[#ECCB78] via-[#A88032] to-[#573E16] border border-[#F4DC94]/50 shadow-[0_0_24px_rgba(216,180,94,0.38)]" />
                <div className="relative w-14 h-28 sm:w-20 sm:h-40 rounded-l-full overflow-hidden border-y-2 border-l-2 border-[#D8B45E] bg-[#16080B] shadow-[0_0_32px_rgba(216,180,94,0.35)]">
                  <img
                    src="/assets/aistudio/images__33__a5296e92.jpeg"
                    alt=""
                    className="absolute top-0 left-0 w-28 h-28 sm:w-40 sm:h-40 max-w-none object-cover scale-[1.12] brightness-95"
                  />
                  <div className="absolute inset-0 shadow-[inset_0_0_16px_rgba(0,0,0,0.65)]" />
                </div>
              </div>
            </motion.div>

            {/* Right Gothic Manor Door */}
            <motion.div
              initial={{ rotateY: 0, x: 0, opacity: 1 }}
              animate={{ rotateY: 102, x: '16%', opacity: 0 }}
              transition={{ duration: 2.55, delay: 1.05, ease: [0.64, 0, 0.34, 1] }}
              style={{ transformOrigin: 'right center' }}
              className="w-1/2 h-full bg-gradient-to-l from-[#0F0907] via-[#1B110C] to-[#130C09] border-l-2 border-[#8D6B30] shadow-[inset_24px_0_48px_rgba(0,0,0,0.92)] relative overflow-hidden flex items-center justify-start"
            >
              {/* Carved Oak Paneling & Iron Hinge Straps */}
              <div className="absolute inset-6 sm:inset-10 border border-[#5C4321]/50" />
              <div className="absolute inset-10 sm:inset-14 border border-[#3E2C15]/60" />
              <div className="absolute top-[22%] left-6 right-0 h-3 bg-gradient-to-b from-[#2A221E] to-[#110D0B] border-y border-[#5A4424]/50" />
              <div className="absolute bottom-[22%] left-6 right-0 h-3 bg-gradient-to-b from-[#2A221E] to-[#110D0B] border-y border-[#5A4424]/50" />

              {/* Right Half of Split Center Traitors Emblem */}
              <div className="relative flex items-center">
                <div className="relative w-14 h-28 sm:w-20 sm:h-40 rounded-r-full overflow-hidden border-y-2 border-r-2 border-[#D8B45E] bg-[#16080B] shadow-[0_0_32px_rgba(216,180,94,0.35)]">
                  <img
                    src="/assets/aistudio/images__33__a5296e92.jpeg"
                    alt=""
                    className="absolute top-0 right-0 w-28 h-28 sm:w-40 sm:h-40 max-w-none object-cover scale-[1.12] brightness-95"
                  />
                  <div className="absolute inset-0 shadow-[inset_0_0_16px_rgba(0,0,0,0.65)]" />
                </div>
                <div className="w-4 h-20 sm:h-24 ml-5 rounded-full bg-gradient-to-b from-[#ECCB78] via-[#A88032] to-[#573E16] border border-[#F4DC94]/50 shadow-[0_0_24px_rgba(216,180,94,0.38)]" />
              </div>
            </motion.div>

            {/* Golden Volumetric Light Burst Flooding Through Opening Seam */}
            <motion.div
              initial={{ opacity: 0, scaleX: 0.08 }}
              animate={{ opacity: [0, 1, 0], scaleX: [0.08, 2.2, 4.2] }}
              transition={{ duration: 2.5, delay: 0.85, ease: 'easeOut' }}
              className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-32 bg-gradient-to-r from-transparent via-[#F2CA74]/75 to-transparent blur-lg"
            />
          </div>

          {/* ACT 2 & 3: Engraved Brass Medallion with Traitors Hood Emblem & Embossed Title Reveal */}
          <motion.div
            key={`stage-${runId}`}
            animate={
              phase === 'title' || phase === 'ready'
                ? { x: [0, -2.5, 2.5, -1.2, 0.6, 0], y: [0, 2, -1.2, 0.6, 0] }
                : { x: 0, y: 0 }
            }
            transition={{ duration: 0.36, delay: 1.75 }}
            className="relative z-20 w-full max-w-2xl px-4 sm:px-6 text-center flex flex-col items-center"
          >
            {/* Rotating Antique Brass Compass Bezel + Official Traitors Hood Emblem */}
            <motion.div
              initial={{ opacity: 0, scale: 0.78, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.7, delay: 1.85, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-40 h-40 sm:w-56 sm:h-56 mb-3 sm:mb-4 flex items-center justify-center"
            >
              {/* Restrained Deep Crimson Shadow Behind Medallion */}
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(120,18,34,0.36)_0%,rgba(18,8,8,0.45)_56%,transparent_76%)] blur-md"
              />

              <svg
                viewBox="0 0 260 260"
                className="relative z-10 w-full h-full drop-shadow-[0_18px_36px_rgba(0,0,0,0.95)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="trGoldGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FAEAAC" />
                    <stop offset="45%" stopColor="#D3A548" />
                    <stop offset="100%" stopColor="#77551B" />
                  </linearGradient>
                  <radialGradient id="trEmblemVignette" cx="50%" cy="48%" r="54%">
                    <stop offset="58%" stopColor="rgba(0,0,0,0)" />
                    <stop offset="100%" stopColor="rgba(7,3,5,0.78)" />
                  </radialGradient>
                  <clipPath id="trEmblemClip">
                    <circle cx="130" cy="130" r="95" />
                  </clipPath>
                </defs>

                {/* Slowly Rotating Outer Engraved Compass Ring */}
                <motion.g
                  animate={{ rotate: 360 }}
                  transition={{ duration: 72, repeat: Infinity, ease: 'linear' }}
                  style={{ transformOrigin: '130px 130px' }}
                >
                  <circle cx="130" cy="130" r="118" fill="none" stroke="url(#trGoldGrad2)" strokeWidth="1.2" strokeOpacity="0.65" />
                  {COMPASS_TICKS.map((deg) => (
                    <line
                      key={deg}
                      x1="130"
                      y1={deg % 90 === 0 ? '8' : '12'}
                      x2="130"
                      y2="20"
                      stroke="url(#trGoldGrad2)"
                      strokeWidth={deg % 90 === 0 ? '2.2' : '1'}
                      strokeOpacity={deg % 90 === 0 ? '0.95' : '0.55'}
                      transform={`rotate(${deg} 130 130)`}
                    />
                  ))}
                </motion.g>

                {/* Main Carved Gold Bezel Drawing Itself */}
                <motion.circle
                  cx="130"
                  cy="130"
                  r="108"
                  fill="#12070A"
                  stroke="url(#trGoldGrad2)"
                  strokeWidth="3.2"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 2.1, delay: 2.0, ease: [0.4, 0, 0.2, 1] }}
                />

                {/* Counter-Rotating Inner Filigree Ring */}
                <motion.circle
                  cx="130"
                  cy="130"
                  r="101"
                  fill="none"
                  stroke="#B8903E"
                  strokeWidth="1.1"
                  strokeDasharray="4 6"
                  animate={{ rotate: -360 }}
                  transition={{ duration: 96, repeat: Infinity, ease: 'linear' }}
                  style={{ transformOrigin: '130px 130px' }}
                />

                {/* Cardinal Brass Diamonds */}
                {[0, 90, 180, 270].map((deg) => (
                  <g key={deg} transform={`rotate(${deg} 130 130)`}>
                    <polygon points="130,14 135,23 130,30 125,23" fill="url(#trGoldGrad2)" />
                  </g>
                ))}

                {/* Uploaded Traitors Hooded Person Emblem Clipped Seamlessly Inside Circular Medallion */}
                <g clipPath="url(#trEmblemClip)">
                  <motion.image
                    href="/assets/aistudio/images__33__a5296e92.jpeg"
                    x="22"
                    y="22"
                    width="216"
                    height="216"
                    preserveAspectRatio="xMidYMid slice"
                    initial={{ opacity: 0, scale: 1.18 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1.75, delay: 2.2, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: '130px 130px' }}
                  />

                  {/* Recessed Inner Edge Shadow So Emblem Sits Inside Brass Bezel */}
                  <circle cx="130" cy="130" r="95" fill="url(#trEmblemVignette)" />

                  {/* Double Sweeping Golden Light Glint Across Emblem */}
                  <motion.rect
                    x="-40"
                    y="20"
                    width="48"
                    height="230"
                    fill="rgba(255, 244, 198, 0.45)"
                    transform="skewX(-24)"
                    initial={{ x: -70, opacity: 0 }}
                    animate={{ x: [-70, 320], opacity: [0, 0.9, 0] }}
                    transition={{ duration: 1.35, delay: 3.45, ease: 'easeInOut' }}
                  />
                  <motion.rect
                    x="-40"
                    y="20"
                    width="22"
                    height="230"
                    fill="rgba(255, 248, 220, 0.35)"
                    transform="skewX(-24)"
                    initial={{ x: -70, opacity: 0 }}
                    animate={{ x: [-70, 320], opacity: [0, 0.75, 0] }}
                    transition={{ duration: 1.1, delay: 4.0, ease: 'easeInOut' }}
                  />
                </g>

                {/* Fine Gold Inner Lip Around Emblem */}
                <circle cx="130" cy="130" r="95" fill="none" stroke="url(#trGoldGrad2)" strokeWidth="1.6" strokeOpacity="0.9" />

                {/* Top Hood Apex Spark Star */}
                <motion.g
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0, 1.4, 0], opacity: [0, 1, 0] }}
                  transition={{ duration: 1.05, delay: 3.9 }}
                  style={{ transformOrigin: '130px 54px' }}
                >
                  <line x1="130" y1="40" x2="130" y2="68" stroke="#FFF4CC" strokeWidth="1.8" />
                  <line x1="116" y1="54" x2="144" y2="54" stroke="#FFF4CC" strokeWidth="1.8" />
                </motion.g>
              </svg>
            </motion.div>

            {/* Horizontal Candlelight Flare + Embossed Gold Title Reveal */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.4, delay: 4.05, ease: [0.16, 1, 0.3, 1] }}
              className="relative space-y-2.5 w-full"
            >
              {/* Warm Gold Light Sweep Line Behind Title */}
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: [0, 1.15, 0.6], opacity: [0, 0.75, 0] }}
                transition={{ duration: 2.0, delay: 4.2, ease: 'easeOut' }}
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[2px] bg-gradient-to-r from-transparent via-[#F6DA8E] to-transparent blur-[1px]"
              />

              <div className="flex items-center justify-center gap-3">
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.15, delay: 4.3 }}
                  className="h-px w-10 sm:w-20 bg-gradient-to-r from-transparent to-[#D8B45E] origin-right"
                />
                <span className="text-[11px] sm:text-xs font-brand tracking-[0.28em] text-[#E0BE6B]">
                  Big Coco&apos;s Manor
                </span>
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.15, delay: 4.3 }}
                  className="h-px w-10 sm:w-20 bg-gradient-to-l from-transparent to-[#D8B45E] origin-left"
                />
              </div>

              <motion.h2
                initial={{ letterSpacing: '0.28em', opacity: 0 }}
                animate={{ letterSpacing: '0.11em', opacity: 1 }}
                transition={{ duration: 1.7, delay: 4.35, ease: [0.16, 1, 0.3, 1] }}
                className="font-brand text-3xl sm:text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-[#FCF0C2] via-[#DCBA63] to-[#8F6A25] drop-shadow-[0_6px_26px_rgba(0,0,0,0.95)]"
              >
                THE TRAITORS
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.15, delay: 5.25 }}
                className="text-sm sm:text-base font-display italic text-[#D9CBB5]"
              >
                Trust no one at the Round Table.
              </motion.p>
            </motion.div>

            {/* Animated Framed User Portraits Gallery */}
            {displayMembers.length > 0 && (
              <div className="mt-4 sm:mt-5 w-full flex flex-col items-center">
                {displayMembers.length <= 7 ? (
                  <div className="flex flex-wrap items-start justify-center gap-3 sm:gap-4 px-2 py-1">
                    {displayMembers.map((member, idx) => {
                      const mid = (displayMembers.length - 1) / 2;
                      const dist = Math.abs(idx - mid);
                      const arcOffsetY = displayMembers.length >= 3 ? Math.round(dist * dist * 1.2) : 0;
                      const staggerFromCenter = Math.round(dist * 10) * 0.014;
                      return (
                        <FramedPortrait
                          key={`${member.id}-${runId}`}
                          member={member}
                          index={idx}
                          entranceDelay={4.9 + staggerFromCenter + idx * 0.075}
                          isCurrentUser={currentUser?.id === member.id}
                          prefersReduced={prefersReduced}
                          arcOffsetY={arcOffsetY}
                        />
                      );
                    })}
                  </div>
                ) : (
                  <motion.div
                    key={`portrait-ribbon-${runId}`}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 4.85, ease: [0.16, 1, 0.3, 1] }}
                    className="relative w-full max-w-xl overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
                  >
                    {prefersReduced ? (
                      <div className="flex items-start justify-start gap-3 overflow-x-auto px-4 pb-1">
                        {displayMembers.map((member, idx) => (
                          <FramedPortrait
                            key={`${member.id}-${runId}`}
                            member={member}
                            index={idx}
                            entranceDelay={0}
                            isCurrentUser={currentUser?.id === member.id}
                            prefersReduced={true}
                            compact
                          />
                        ))}
                      </div>
                    ) : (
                      <motion.div
                        key={`portrait-track-${runId}`}
                        initial={{ x: '0%' }}
                        animate={{ x: ['0%', '-50%'] }}
                        transition={{
                          duration: Math.max(20, displayMembers.length * 2.0),
                          delay: 5.65,
                          repeat: Infinity,
                          ease: 'linear'
                        }}
                        className="flex w-max items-start"
                      >
                        {[0, 1].map((dup) => (
                          <div key={dup} className="flex items-start gap-3.5 sm:gap-4 pr-3.5 sm:pr-4">
                            {displayMembers.map((member, idx) => (
                              <FramedPortrait
                                key={`${dup}-${member.id}-${runId}`}
                                member={member}
                                index={idx}
                                entranceDelay={dup === 0 ? 4.95 + Math.min(idx, 8) * 0.08 : 4.95}
                                isCurrentUser={currentUser?.id === member.id}
                                prefersReduced={false}
                                compact
                              />
                            ))}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </div>
            )}

            {/* Finale Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: phase === 'ready' ? 1 : 0, y: phase === 'ready' ? 0 : 10 }}
              transition={{ duration: 0.65 }}
              className="mt-5 sm:mt-6 flex items-center justify-center gap-3"
            >
              <button
                type="button"
                disabled={mandatory && phase !== 'ready'}
                onClick={onClose}
                className="px-7 py-3 rounded-[3px] manor-gold-button text-xs font-brand tracking-[0.14em] shadow-[0_0_26px_rgba(216,180,94,0.32)] transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:pointer-events-none"
              >
                Click to Enter the Manor
              </button>
              {!mandatory && (
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[3px] manor-brass-plaque text-xs font-semibold text-[#E4C26F] hover:border-[#D8B45E] hover:text-[#F6EFE0] transition-colors"
                >
                  <RotateCcw size={13} />
                  <span>Replay</span>
                </button>
              )}
            </motion.div>
          </motion.div>

          {/* Subtle Bottom Brass Timeline Bar During Mandatory Intro Until Button Unlocks */}
          {mandatory && (
            <div
              aria-hidden="true"
              className="fixed inset-x-0 bottom-0 h-[3px] bg-[#1E140E] z-40"
            >
              <motion.div
                key={`progress-${runId}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 7.35, ease: 'linear' }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full bg-gradient-to-r from-[#8B1A24] via-[#D8B45E] to-[#F5DE9B]"
              />
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
