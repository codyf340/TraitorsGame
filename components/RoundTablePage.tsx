import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, Lock, X } from 'lucide-react';
import { DraftOrderEntry, Houseguest, UserProfile } from '../types';
import { AvatarDisplay } from './AvatarDisplay';

interface RoundTablePageProps {
  user: UserProfile;
  poolMembers: UserProfile[];
  houseguests: Houseguest[];
  draftOrder: DraftOrderEntry[];
  onInspectHouseguest: (hg: Houseguest) => void;
  onBack: () => void;
}

const isBanishedHg = (hg: Houseguest) => hg.status === 'banished' || hg.status === 'jury';
const isMurderedHg = (hg: Houseguest) => hg.status === 'murdered' || hg.status === 'evicted';
const isEliminatedHg = (hg: Houseguest) => isBanishedHg(hg) || isMurderedHg(hg);

const MOON_PHASES: Array<{
  angleDeg: number;
  type:
    | 'full'
    | 'waning_gibbous'
    | 'last_quarter'
    | 'waning_crescent'
    | 'waxing_crescent'
    | 'first_quarter'
    | 'waxing_gibbous'
    | 'crescent_top';
}> = [
  { angleDeg: -90, type: 'crescent_top' },
  { angleDeg: -45, type: 'full' },
  { angleDeg: 0, type: 'waning_gibbous' },
  { angleDeg: 45, type: 'last_quarter' },
  { angleDeg: 90, type: 'waning_crescent' },
  { angleDeg: 135, type: 'full' },
  { angleDeg: 180, type: 'waxing_gibbous' },
  { angleDeg: 225, type: 'first_quarter' }
];

interface SeatVisualSpec {
  id: string;
  angleRad: number;
  slot1Lit: boolean;
  slot2Lit: boolean;
  hasSlot1: boolean;
  hasSlot2: boolean;
  isFocus: boolean;
  delaySec: number;
}

const TableBrassDagger: React.FC<{
  angleDeg: number;
  isSpinning: boolean;
  idPrefix: string;
}> = ({ angleDeg, isSpinning, idPrefix }) => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 rounded-full z-10"
    style={{
      transform: `rotate(${angleDeg}deg)`,
      transition: isSpinning
        ? 'transform 1450ms cubic-bezier(0.12, 0.92, 0.22, 1)'
        : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)'
    }}
  >
    <svg viewBox="0 0 800 800" className="w-full h-full block">
      <defs>
        <linearGradient id={`${idPrefix}-dagger-blade-l`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8F6E2E" />
          <stop offset="100%" stopColor="#F5DC93" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-dagger-blade-r`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#B88E3D" />
          <stop offset="100%" stopColor="#654918" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-dagger-hilt`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6C4E1B" />
          <stop offset="50%" stopColor="#E9CA7A" />
          <stop offset="100%" stopColor="#6C4E1B" />
        </linearGradient>
      </defs>

      <g transform="translate(4, 7)" opacity="0.52">
        <polygon points="400,118 411,366 389,366" fill="#050303" />
        <rect x="372" y="432" width="56" height="8" rx="3" fill="#050303" />
        <rect x="394" y="438" width="12" height="44" rx="3" fill="#050303" />
        <circle cx="400" cy="488" r="9" fill="#050303" />
      </g>

      <polygon
        points="400,118 400,365 389,365"
        fill={`url(#${idPrefix}-dagger-blade-l)`}
        stroke="#483012"
        strokeWidth="0.9"
      />
      <polygon
        points="400,118 411,365 400,365"
        fill={`url(#${idPrefix}-dagger-blade-r)`}
        stroke="#483012"
        strokeWidth="0.9"
      />

      <circle
        cx="400"
        cy="400"
        r="34"
        fill="none"
        stroke={`url(#${idPrefix}-dagger-hilt)`}
        strokeWidth="4.5"
      />

      <path
        d="M370,434 Q400,427 430,434 L426,442 Q400,437 374,442 Z"
        fill={`url(#${idPrefix}-dagger-hilt)`}
        stroke="#452E11"
        strokeWidth="1.2"
      />

      <rect
        x="394.5"
        y="441"
        width="11"
        height="40"
        rx="2"
        fill="#24130F"
        stroke="#9A7634"
        strokeWidth="1.2"
      />
      <line x1="395" y1="452" x2="405" y2="452" stroke="#C8A252" strokeWidth="1.2" />
      <line x1="395" y1="464" x2="405" y2="464" stroke="#C8A252" strokeWidth="1.2" />
      <circle
        cx="400"
        cy="488"
        r="8"
        fill={`url(#${idPrefix}-dagger-hilt)`}
        stroke="#452E11"
        strokeWidth="1.2"
      />
      <circle cx="400" cy="488" r="3.5" fill="#7D1922" />
    </svg>
  </div>
);

const PhysicalRoundTableTop: React.FC<{
  idPrefix: string;
  seats: SeatVisualSpec[];
  rippleKey: number;
  hideMoonCenter?: boolean;
}> = ({ idPrefix, seats, rippleKey, hideMoonCenter = false }) => {
  const starAngles = useMemo(() => Array.from({ length: 12 }, (_, i) => i * 30 - 90), []);
  const rayAngles = useMemo(() => Array.from({ length: 72 }, (_, i) => i * 5), []);
  const compassPoints = useMemo(() => Array.from({ length: 8 }, (_, i) => i * 45 - 90), []);

  const focusSeat = seats.find((s) => s.isFocus) || null;

  return (
    <svg
      viewBox="0 0 800 800"
      className="w-full h-full block select-none rounded-full"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${idPrefix}-crimson-wood`} cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#8E2421" />
          <stop offset="55%" stopColor="#6D1917" />
          <stop offset="88%" stopColor="#4F1110" />
          <stop offset="100%" stopColor="#350A0A" />
        </radialGradient>
        <radialGradient id={`${idPrefix}-bezel-wood`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#3C291B" />
          <stop offset="70%" stopColor="#261810" />
          <stop offset="100%" stopColor="#160D08" />
        </radialGradient>
        <radialGradient id={`${idPrefix}-obsidian`} cx="50%" cy="42%" r="56%">
          <stop offset="0%" stopColor="#231E1C" />
          <stop offset="65%" stopColor="#141110" />
          <stop offset="100%" stopColor="#0B0908" />
        </radialGradient>
        <radialGradient id={`${idPrefix}-table-sheen`} cx="46%" cy="32%" r="62%">
          <stop offset="0%" stopColor="rgba(255, 232, 180, 0.14)" />
          <stop offset="48%" stopColor="rgba(255, 224, 160, 0.03)" />
          <stop offset="100%" stopColor="rgba(0, 0, 0, 0.34)" />
        </radialGradient>
        <radialGradient id={`${idPrefix}-candle-halo`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(246, 188, 78, 0.72)" />
          <stop offset="45%" stopColor="rgba(218, 128, 38, 0.28)" />
          <stop offset="100%" stopColor="rgba(218, 128, 38, 0)" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-gold-ivory`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5ECD4" />
          <stop offset="60%" stopColor="#DFCFA9" />
          <stop offset="100%" stopColor="#BFA978" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-brass`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E6C775" />
          <stop offset="50%" stopColor="#C19A45" />
          <stop offset="100%" stopColor="#846425" />
        </linearGradient>
      </defs>

      {/* Outer Dark Carved Walnut Bezel */}
      <circle cx="400" cy="400" r="396" fill={`url(#${idPrefix}-bezel-wood)`} />

      {/* Outer Gold Segmented Border */}
      <circle
        cx="400"
        cy="400"
        r="384"
        fill="none"
        stroke={`url(#${idPrefix}-brass)`}
        strokeWidth="8"
        strokeDasharray="28 7"
      />
      <circle cx="400" cy="400" r="376" fill="none" stroke="#180F09" strokeWidth="3" />
      <circle cx="400" cy="400" r="372" fill="none" stroke="#B78F3D" strokeWidth="2" />

      {/* Slow Clockwork Brass Star & Vesica Ring */}
      <g opacity="0.88" className="rt-dial-spin">
        {starAngles.map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const sx = 400 + Math.cos(rad) * 353;
          const sy = 400 + Math.sin(rad) * 353;
          const arcMidRad = ((deg + 15) * Math.PI) / 180;
          const ax = 400 + Math.cos(arcMidRad) * 353;
          const ay = 400 + Math.sin(arcMidRad) * 353;
          return (
            <g key={deg}>
              <ellipse
                cx={ax}
                cy={ay}
                rx="38"
                ry="14"
                transform={`rotate(${deg + 105} ${ax} ${ay})`}
                fill="none"
                stroke="#9C7A3A"
                strokeWidth="1.2"
                opacity="0.7"
              />
              <g transform={`translate(${sx}, ${sy})`}>
                <path
                  d="M0,-9 L2,-2 L9,0 L2,2 L0,9 L-2,2 L-9,0 L-2,-2 Z"
                  fill="#C8A252"
                />
                <path
                  d="M-6,-6 L-1.5,-1.5 L6,6 L1.5,1.5 Z M6,-6 L1.5,-1.5 L-6,6 L-1.5,1.5 Z"
                  stroke="#C8A252"
                  strokeWidth="1.2"
                />
              </g>
            </g>
          );
        })}
      </g>

      {/* Deep Crimson Lacquered Wood Field */}
      <circle
        cx="400"
        cy="400"
        r="334"
        fill={`url(#${idPrefix}-crimson-wood)`}
        stroke="#D4AF5A"
        strokeWidth="3"
      />
      <circle cx="400" cy="400" r="326" fill="none" stroke="#9B7732" strokeWidth="1.2" opacity="0.8" />
      <circle cx="400" cy="400" r="286" fill="none" stroke="#C8A252" strokeWidth="1.3" opacity="0.65" />
      <circle cx="400" cy="400" r="279" fill="none" stroke="#C8A252" strokeWidth="0.9" opacity="0.5" />

      {/* Sunburst Hairlines */}
      <g opacity="0.28">
        {rayAngles.map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const inner = deg % 15 === 0 ? 116 : 165;
          const outer = deg % 10 === 0 ? 324 : 284;
          return (
            <line
              key={deg}
              x1={400 + Math.cos(rad) * inner}
              y1={400 + Math.sin(rad) * inner}
              x2={400 + Math.cos(rad) * outer}
              y2={400 + Math.sin(rad) * outer}
              stroke="#DFBC68"
              strokeWidth={deg % 15 === 0 ? '1.1' : '0.7'}
            />
          );
        })}
      </g>

      {/* Golden Ripple Pulse on Entry & Dagger Spin */}
      {rippleKey > 0 && (
        <g key={rippleKey} transform="translate(400, 400)">
          <circle
            cx="0"
            cy="0"
            r="332"
            fill="none"
            stroke="#F0D488"
            strokeWidth="3"
            className="rt-table-ripple"
          />
        </g>
      )}

      {/* 8 Moon-Phase Medallions */}
      {MOON_PHASES.map((m, i) => {
        const rad = (m.angleDeg * Math.PI) / 180;
        const mx = 400 + Math.cos(rad) * 296;
        const my = 400 + Math.sin(rad) * 296;
        const clipId = `${idPrefix}-moon-clip-${i}`;
        return (
          <g key={i} transform={`translate(${mx}, ${my})`}>
            <defs>
              <clipPath id={clipId}>
                <circle cx="0" cy="0" r="20" />
              </clipPath>
            </defs>
            <circle cx="0" cy="0" r="23.5" fill="#181210" stroke="#C9A44C" strokeWidth="2" />
            <circle cx="0" cy="0" r="20" fill="#14100E" />
            <g clipPath={`url(#${clipId})`}>
              {m.type === 'full' && <circle cx="0" cy="0" r="20" fill="#E6D9BD" />}
              {m.type === 'crescent_top' && (
                <>
                  <circle cx="0" cy="0" r="20" fill="#E6D9BD" />
                  <circle cx="0" cy="-12" r="16" fill="#14100E" />
                </>
              )}
              {m.type === 'waning_gibbous' && (
                <>
                  <circle cx="0" cy="0" r="20" fill="#E6D9BD" />
                  <circle cx="13" cy="0" r="15" fill="#14100E" />
                </>
              )}
              {m.type === 'last_quarter' && (
                <>
                  <circle cx="0" cy="0" r="20" fill="#E6D9BD" />
                  <rect x="0" y="-22" width="22" height="44" transform="rotate(35)" fill="#14100E" />
                </>
              )}
              {m.type === 'waning_crescent' && (
                <>
                  <circle cx="0" cy="0" r="20" fill="#E6D9BD" />
                  <circle cx="0" cy="11" r="16" fill="#14100E" />
                </>
              )}
              {m.type === 'waxing_gibbous' && (
                <>
                  <circle cx="0" cy="0" r="20" fill="#E6D9BD" />
                  <circle cx="-13" cy="0" r="15" fill="#14100E" />
                </>
              )}
              {m.type === 'first_quarter' && (
                <>
                  <circle cx="0" cy="0" r="20" fill="#E6D9BD" />
                  <rect x="-22" y="-22" width="22" height="44" transform="rotate(42)" fill="#14100E" />
                </>
              )}
            </g>
            <circle cx="0" cy="0" r="20" fill="none" stroke="#9C7A38" strokeWidth="1" />
          </g>
        );
      })}

      {/* Engraved Brass Sightline to Focused Seat */}
      {focusSeat && (
        <line
          x1={400 + Math.cos(focusSeat.angleRad) * 104}
          y1={400 + Math.sin(focusSeat.angleRad) * 104}
          x2={400 + Math.cos(focusSeat.angleRad) * 328}
          y2={400 + Math.sin(focusSeat.angleRad) * 328}
          stroke="#E8C97A"
          strokeWidth="2.2"
          opacity="0.72"
        />
      )}

      {/* Inner Carved Obsidian Ring */}
      <circle
        cx="400"
        cy="400"
        r="182"
        fill={`url(#${idPrefix}-obsidian)`}
        stroke="#C8A252"
        strokeWidth="2.2"
      />
      <circle cx="400" cy="400" r="172" fill="none" stroke="#8C6B2E" strokeWidth="1" />
      <circle
        cx="400"
        cy="400"
        r="152"
        fill="none"
        stroke="#C8A252"
        strokeWidth="5"
        strokeDasharray="2 7"
        opacity="0.72"
        className="rt-dial-spin-reverse"
      />
      <circle cx="400" cy="400" r="142" fill="none" stroke="#8C6B2E" strokeWidth="1" />

      {/* 8-Point Two-Tone Compass Star */}
      <g>
        {compassPoints.map((deg, idx) => {
          const isCardinal = idx % 2 === 0;
          const tipRadius = isCardinal ? 270 : 238;
          const baseRadius = 92;
          const sideSpread = isCardinal ? 16 : 14;
          const rad = (deg * Math.PI) / 180;
          const perp = rad + Math.PI / 2;

          const tipX = 400 + Math.cos(rad) * tipRadius;
          const tipY = 400 + Math.sin(rad) * tipRadius;
          const baseX = 400 + Math.cos(rad) * baseRadius;
          const baseY = 400 + Math.sin(rad) * baseRadius;
          const midR = baseRadius + 30;
          const leftX = 400 + Math.cos(rad) * midR + Math.cos(perp) * sideSpread;
          const leftY = 400 + Math.sin(rad) * midR + Math.sin(perp) * sideSpread;
          const rightX = 400 + Math.cos(rad) * midR - Math.cos(perp) * sideSpread;
          const rightY = 400 + Math.sin(rad) * midR - Math.sin(perp) * sideSpread;

          return (
            <g key={deg}>
              <polygon
                points={`${tipX},${tipY} ${leftX},${leftY} ${baseX},${baseY}`}
                fill={`url(#${idPrefix}-gold-ivory)`}
                stroke="#B58E3E"
                strokeWidth="1.2"
              />
              <polygon
                points={`${tipX},${tipY} ${baseX},${baseY} ${rightX},${rightY}`}
                fill="#141110"
                stroke="#B58E3E"
                strokeWidth="1.2"
              />
            </g>
          );
        })}
      </g>

      {/* Dual Flickering Brass Candlesticks Per Seat */}
      {seats.map((seat) => {
        const perp = seat.angleRad + Math.PI / 2;
        const baseX = 400 + Math.cos(seat.angleRad) * 248;
        const baseY = 400 + Math.sin(seat.angleRad) * 248;
        const candles = [
          { offset: -9, hasPick: seat.hasSlot1, lit: seat.slot1Lit },
          { offset: 9, hasPick: seat.hasSlot2, lit: seat.slot2Lit }
        ];

        return (
          <g key={seat.id}>
            {candles.map((c, cIdx) => {
              const cx = baseX + Math.cos(perp) * c.offset;
              const cy = baseY + Math.sin(perp) * c.offset;
              return (
                <g key={cIdx} transform={`translate(${cx}, ${cy})`}>
                  {c.lit && (
                    <circle
                      cx="0"
                      cy="0"
                      r={seat.isFocus ? 19 : 13}
                      fill={`url(#${idPrefix}-candle-halo)`}
                      className="rt-candle-glow"
                      style={{ animationDelay: `${seat.delaySec + cIdx * 0.45}s` }}
                    />
                  )}
                  <circle
                    cx="0"
                    cy="0"
                    r="6.8"
                    fill={seat.isFocus ? '#4A3318' : '#261A0E'}
                    stroke={seat.isFocus ? '#F0D488' : '#A9833C'}
                    strokeWidth={seat.isFocus ? '1.6' : '1.1'}
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="4"
                    fill={c.lit ? '#EFE4CC' : c.hasPick ? '#463A32' : '#2B221C'}
                    stroke="#6C5226"
                    strokeWidth="0.6"
                  />
                  {c.lit ? (
                    <>
                      <circle cx="0" cy="0" r="2.4" fill="#F5A63B" />
                      <circle cx="0" cy="0" r="1.1" fill="#FFF3C9" />
                    </>
                  ) : (
                    <circle cx="0" cy="0" r="1" fill="#16100D" />
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* Central Obsidian Sun/Moon Medallion */}
      <circle
        cx="400"
        cy="400"
        r="98"
        fill={`url(#${idPrefix}-obsidian)`}
        stroke="#D4AF5A"
        strokeWidth="2.5"
      />
      <circle cx="400" cy="400" r="88" fill="none" stroke="#9B7732" strokeWidth="1.2" />
      <circle cx="400" cy="400" r="68" fill="none" stroke="#C8A252" strokeWidth="1.4" />
      <circle cx="400" cy="400" r="46" fill="none" stroke="#C8A252" strokeWidth="1.4" />

      {Array.from({ length: 16 }, (_, i) => {
        const rad = (i * 22.5 * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={400 + Math.cos(rad) * 46}
            y1={400 + Math.sin(rad) * 46}
            x2={400 + Math.cos(rad) * 68}
            y2={400 + Math.sin(rad) * 68}
            stroke="#B6903E"
            strokeWidth="1.1"
          />
        );
      })}

      {!hideMoonCenter && (
        <g transform="translate(400, 400)">
          <defs>
            <clipPath id={`${idPrefix}-center-moon`}>
              <circle cx="0" cy="0" r="26" />
            </clipPath>
          </defs>
          <circle cx="0" cy="0" r="27" fill="#0B0908" stroke="#9E7A38" strokeWidth="1" />
          <g clipPath={`url(#${idPrefix}-center-moon)`}>
            <circle cx="2" cy="0" r="24" fill="#D98E3A" />
            <circle cx="-10" cy="0" r="22" fill="#0E0B0A" />
          </g>
        </g>
      )}

      {/* Lacquered Sheen & Rim Shadow */}
      <circle cx="400" cy="400" r="396" fill={`url(#${idPrefix}-table-sheen)`} pointerEvents="none" />
      <circle
        cx="400"
        cy="400"
        r="395"
        fill="none"
        stroke="rgba(0,0,0,0.65)"
        strokeWidth="6"
        pointerEvents="none"
      />
    </svg>
  );
};

export const RoundTablePage: React.FC<RoundTablePageProps> = ({
  user,
  poolMembers,
  houseguests,
  draftOrder,
  onInspectHouseguest
}) => {
  const orderedMembers = useMemo(() => {
    return [...poolMembers].sort((a, b) => {
      const posA =
        draftOrder.find(
          (o) => o.userId === a.id || o.name.toLowerCase() === a.username.toLowerCase()
        )?.position ?? 9999;
      const posB =
        draftOrder.find(
          (o) => o.userId === b.id || o.name.toLowerCase() === b.username.toLowerCase()
        )?.position ?? 9999;
      return posA - posB;
    });
  }, [poolMembers, draftOrder]);

  const getMemberSeatData = (member: UserProfile) => {
    const memberIds = (member.draftedTeamIds || []).filter(Boolean);
    const memberPicks = memberIds
      .map((id) => houseguests.find((h) => h.id === id))
      .filter((h): h is Houseguest => Boolean(h));
    const slot1Pick = memberPicks.find((h) => h.gender === 'female') || memberPicks[0];
    const slot2Pick =
      memberPicks.find((h) => h.id !== slot1Pick?.id && h.gender === 'male') ||
      memberPicks.find((h) => h.id !== slot1Pick?.id);
    const draftSpot = draftOrder.find(
      (o) => o.userId === member.id || o.name.toLowerCase() === member.username.toLowerCase()
    )?.position;
    const pickedPlayers = [slot1Pick, slot2Pick].filter(Boolean) as Houseguest[];
    const aliveCount = pickedPlayers.filter((p) => !isEliminatedHg(p)).length;

    return {
      slot1Pick,
      slot2Pick,
      draftSpot,
      pickedPlayers,
      aliveCount
    };
  };

  const initialSelectedId = useMemo(() => {
    const self = orderedMembers.find((m) => m.id === user.id);
    return self?.id || orderedMembers[0]?.id || null;
  }, [orderedMembers, user.id]);

  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(initialSelectedId);
  const [hoveredMemberId, setHoveredMemberId] = useState<string | null>(null);
  const [inspectedMemberId, setInspectedMemberId] = useState<string | null>(null);
  const [rippleKey, setRippleKey] = useState(1);

  const initialIdx = Math.max(
    0,
    orderedMembers.findIndex((m) => m.id === initialSelectedId)
  );
  const [daggerAngleDeg, setDaggerAngleDeg] = useState<number>(() =>
    orderedMembers.length > 0 ? (initialIdx / orderedMembers.length) * 360 : 0
  );
  const [isSpinningDagger, setIsSpinningDagger] = useState(false);

  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!selectedMemberId && initialSelectedId) {
      setSelectedMemberId(initialSelectedId);
      const idx = orderedMembers.findIndex((m) => m.id === initialSelectedId);
      if (idx >= 0 && orderedMembers.length > 0) {
        setDaggerAngleDeg((idx / orderedMembers.length) * 360);
      }
    }
  }, [selectedMemberId, initialSelectedId, orderedMembers]);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current) window.clearTimeout(spinTimerRef.current);
    };
  }, []);

  const rotateDaggerToIndex = (targetIdx: number) => {
    if (orderedMembers.length === 0 || targetIdx < 0) return;
    const targetBase = (targetIdx / orderedMembers.length) * 360;
    setDaggerAngleDeg((prev) => {
      const currentNorm = ((prev % 360) + 360) % 360;
      const shortestDelta = ((targetBase - currentNorm + 540) % 360) - 180;
      return prev + shortestDelta;
    });
  };

  const selectSeat = (member: UserProfile, openModal: boolean) => {
    if (spinTimerRef.current) window.clearTimeout(spinTimerRef.current);
    setIsSpinningDagger(false);
    const idx = orderedMembers.findIndex((m) => m.id === member.id);
    if (idx >= 0) rotateDaggerToIndex(idx);
    setSelectedMemberId(member.id);
    if (openModal) {
      setInspectedMemberId(member.id);
    }
  };

  const handleSpinDagger = () => {
    if (orderedMembers.length === 0) return;
    if (spinTimerRef.current) window.clearTimeout(spinTimerRef.current);

    const pool =
      orderedMembers.length > 1
        ? orderedMembers.filter((m) => m.id !== selectedMemberId)
        : orderedMembers;
    const chosen = pool[Math.floor(Math.random() * pool.length)] || orderedMembers[0];
    const chosenIdx = orderedMembers.findIndex((m) => m.id === chosen.id);
    if (chosenIdx < 0) return;

    const targetBase = (chosenIdx / orderedMembers.length) * 360;
    setRippleKey((k) => k + 1);
    setIsSpinningDagger(true);
    setDaggerAngleDeg((prev) => {
      const currentNorm = ((prev % 360) + 360) % 360;
      const forwardDelta = (targetBase - currentNorm + 360) % 360;
      return prev + 720 + forwardDelta;
    });

    spinTimerRef.current = window.setTimeout(() => {
      setIsSpinningDagger(false);
      setSelectedMemberId(chosen.id);
      setRippleKey((k) => k + 1);
    }, 1450);
  };

  const stepInspectedSeat = (direction: -1 | 1) => {
    if (!inspectedMemberId || orderedMembers.length === 0) return;
    const currentIdx = orderedMembers.findIndex((m) => m.id === inspectedMemberId);
    if (currentIdx < 0) return;
    const nextIdx = (currentIdx + direction + orderedMembers.length) % orderedMembers.length;
    selectSeat(orderedMembers[nextIdx], true);
  };

  useEffect(() => {
    if (!inspectedMemberId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInspectedMemberId(null);
      } else if (e.key === 'ArrowLeft') {
        stepInspectedSeat(-1);
      } else if (e.key === 'ArrowRight') {
        stepInspectedSeat(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedMemberId, orderedMembers]);

  const activeMember =
    orderedMembers.find((m) => m.id === (hoveredMemberId || selectedMemberId)) ||
    orderedMembers[0] ||
    null;

  const seatSpecs: SeatVisualSpec[] = useMemo(() => {
    const total = orderedMembers.length;
    return orderedMembers.map((member, idx) => {
      const seatData = getMemberSeatData(member);
      const isFocus = (hoveredMemberId || selectedMemberId) === member.id;
      return {
        id: member.id,
        angleRad: (idx / Math.max(total, 1)) * Math.PI * 2 - Math.PI / 2,
        hasSlot1: Boolean(seatData.slot1Pick),
        hasSlot2: Boolean(seatData.slot2Pick),
        slot1Lit: Boolean(seatData.slot1Pick && !isEliminatedHg(seatData.slot1Pick)),
        slot2Lit: Boolean(seatData.slot2Pick && !isEliminatedHg(seatData.slot2Pick)),
        isFocus,
        delaySec: (idx % 6) * 0.35
      };
    });
  }, [orderedMembers, houseguests, hoveredMemberId, selectedMemberId]);

  const inspectedMember = inspectedMemberId
    ? orderedMembers.find((m) => m.id === inspectedMemberId) || null
    : null;
  const inspectedSeat = inspectedMember ? getMemberSeatData(inspectedMember) : null;
  const selfMember = orderedMembers.find((m) => m.id === user.id) || user;
  const selfSeat = useMemo(
    () => getMemberSeatData(selfMember),
    [selfMember, houseguests, draftOrder]
  );

  const isCompactTableSeats = orderedMembers.length > 10;
  const hoveredMember = hoveredMemberId
    ? orderedMembers.find((m) => m.id === hoveredMemberId) || null
    : null;
  const hoveredSeat = hoveredMember ? getMemberSeatData(hoveredMember) : null;

  return (
    <div className="min-h-[calc(100vh-4rem)] relative overflow-hidden bg-[#13080A] flex items-center justify-center">
      {/* Castle Chamber Backdrop (Unchanged) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20"
        style={{ backgroundImage: "url('/assets/castle_round_table_room.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(104,24,30,0.28)_0%,rgba(19,8,10,0.92)_62%,#0D0707_100%)]"
      />

      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 pt-4 pb-24">
        {/* Physical Round Table Arena */}
        <div className="relative flex flex-col items-center">
          {/* Desktop & Tablet: Radial Seats Around the Physical Table */}
          <div className="hidden md:block relative w-full max-w-[920px] mx-auto aspect-square">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[66%] h-[66%] rounded-full bg-black/75 blur-2xl"
            />

            {/* Carved Wood Rim + Table Surface + Brass Dagger */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[58%] h-[58%] rounded-full p-3 bg-gradient-to-b from-[#492D1B] via-[#26160D] to-[#120A06] border-2 border-[#8D6B35] shadow-[0_30px_70px_rgba(0,0,0,0.92),inset_0_2px_4px_rgba(245,212,135,0.28)]">
              <div className="relative w-full h-full rounded-full">
                <PhysicalRoundTableTop
                  idPrefix="rt-desktop"
                  seats={seatSpecs}
                  rippleKey={rippleKey}
                  hideMoonCenter={Boolean(hoveredMember)}
                />
                {orderedMembers.length > 0 && (
                  <TableBrassDagger
                    angleDeg={daggerAngleDeg}
                    isSpinning={isSpinningDagger}
                    idPrefix="rt-desktop"
                  />
                )}
                {!hoveredMember && (
                  <button
                    type="button"
                    onClick={handleSpinDagger}
                    aria-label="Spin brass dagger"
                    title="Spin the brass dagger"
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-[18%] h-[18%] rounded-full cursor-pointer hover:bg-[#D8B45E]/10 transition-colors"
                  />
                )}
                {hoveredMember && hoveredSeat && (
                  <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-[21%] h-[21%] rounded-full bg-[#110C0A]/94 border border-[#9E7B3A]/85 flex flex-col items-center justify-center text-center px-1.5 shadow-[0_0_20px_rgba(0,0,0,0.92)]">
                    <span className="text-[10px] font-semibold text-[#F6EFE0] truncate max-w-full leading-tight">
                      {hoveredMember.username}
                    </span>
                    <span className="text-[9px] text-[#D8B45E] tabular-nums mt-0.5">
                      {hoveredSeat.aliveCount}/{hoveredSeat.pickedPlayers.length || 2} alive
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Seated Members Around the Perimeter */}
            {orderedMembers.map((member, idx) => {
              const total = orderedMembers.length;
              const angle = (idx / Math.max(total, 1)) * Math.PI * 2 - Math.PI / 2;
              const radiusPct = isCompactTableSeats ? 40.5 : 41;
              const xPct = 50 + Math.cos(angle) * radiusPct;
              const yPct = 50 + Math.sin(angle) * radiusPct;
              const { slot1Pick, slot2Pick, draftSpot, pickedPlayers, aliveCount } =
                getMemberSeatData(member);
              const isSelf = member.id === user.id;
              const isSelected = activeMember?.id === member.id;

              return (
                <div
                  key={member.id}
                  style={{
                    left: `${xPct}%`,
                    top: `${yPct}%`,
                    animationDelay: `${idx * 45}ms`
                  }}
                  className="rt-seat-enter absolute z-20"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect ${member.username}'s picks`}
                    onMouseEnter={() => {
                      setHoveredMemberId(member.id);
                      if (!isSpinningDagger) rotateDaggerToIndex(idx);
                    }}
                    onMouseLeave={() =>
                      setHoveredMemberId((prev) => (prev === member.id ? null : prev))
                    }
                    onClick={() => selectSeat(member, true)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectSeat(member, true);
                      }
                    }}
                    className={`group cursor-pointer text-left rounded-[4px] border transition-all duration-200 shadow-[0_12px_28px_rgba(0,0,0,0.85)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C675] ${
                      isCompactTableSeats ? 'px-2.5 py-2 w-[124px]' : 'px-3 py-2.5 w-[158px]'
                    } ${
                      isSelected
                        ? 'bg-[#211510] border-[#D8B45E] shadow-[0_16px_32px_rgba(0,0,0,0.9),0_0_0_1px_rgba(216,180,94,0.45)] -translate-y-0.5'
                        : isSelf
                          ? 'bg-[#1A110E] border-[#8D6B35] hover:border-[#D8B45E]'
                          : 'bg-[#150E0B]/95 border-[#4D3821] hover:border-[#B68E3B]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="relative shrink-0">
                        <div
                          className={`w-8 h-8 rounded-full overflow-hidden border bg-[#120B09] ${
                            isSelected || isSelf ? 'border-[#D8B45E]' : 'border-[#7D5E2F]'
                          }`}
                        >
                          <AvatarDisplay user={member} className="w-full h-full object-cover" />
                        </div>
                        {draftSpot && (
                          <span
                            className={`absolute -top-1.5 -left-1.5 w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center tabular-nums shadow ${
                              draftSpot === 1
                                ? 'manor-gold-button'
                                : 'bg-[#18100C] border border-[#8D6B35] text-[#E5C675]'
                            }`}
                          >
                            {draftSpot}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="text-xs font-semibold text-[#F6EFE0] truncate">
                              {member.username}
                            </span>
                            {isSelf && (
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-[#D8B45E] shrink-0"
                                title="You"
                              />
                            )}
                          </div>
                          <Flame
                            size={10}
                            className={
                              aliveCount > 0 ? 'text-[#E5A74B] shrink-0' : 'text-[#4D3A2A] shrink-0'
                            }
                          />
                        </div>

                        <div className="flex items-center gap-1.5 text-[10px] text-[#A89680] tabular-nums mt-0.5">
                          {pickedPlayers.length > 0 && (
                            <span
                              className={
                                aliveCount === 0
                                  ? 'text-[#E3757E]'
                                  : aliveCount === 1
                                    ? 'text-[#E0BE6B]'
                                    : 'text-[#B8A68E]'
                              }
                            >
                              {aliveCount}/{pickedPlayers.length} alive
                            </span>
                          )}
                          {member.isDraftLocked ? (
                            <Lock size={9} className="text-[#C94A55] shrink-0" />
                          ) : (
                            <span className="text-[#8F7D66]">Open</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {!isCompactTableSeats && (
                      <div className="grid grid-cols-2 gap-1.5 mt-2 pt-2 border-t border-[#362618]">
                        {[slot1Pick, slot2Pick].map((pick, slotIdx) => {
                          if (!pick) {
                            return (
                              <div
                                key={slotIdx}
                                className="flex items-center gap-1 px-1.5 py-1 rounded-[2px] bg-[#100A08] border border-[#2C2016] text-[10px] text-[#786855]"
                              >
                                <span className="truncate">Empty</span>
                              </div>
                            );
                          }
                          const eliminated = isEliminatedHg(pick);
                          return (
                            <button
                              key={pick.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onInspectHouseguest(pick);
                              }}
                              title={`Inspect ${pick.name}`}
                              className="flex items-center gap-1 px-1 py-0.5 rounded-[2px] bg-[#100A08] border border-[#3E2D1B] hover:border-[#D8B45E] transition-colors min-w-0 text-left cursor-pointer"
                            >
                              <img
                                src={pick.imageUrl}
                                alt={pick.name}
                                referrerPolicy="no-referrer"
                                className={`w-4 h-4 rounded-[1px] object-cover object-top shrink-0 ${
                                  eliminated ? 'grayscale opacity-55' : ''
                                }`}
                              />
                              <span
                                className={`text-[10px] truncate ${
                                  eliminated ? 'text-[#8F7D66] line-through' : 'text-[#EADFCC]'
                                }`}
                              >
                                {pick.name.split(' ')[0]}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile: Compact Physical Round Table + Clickable Seat Markers */}
          <div className="md:hidden relative w-full max-w-[350px] mx-auto aspect-square my-8">
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[62%] h-[62%] rounded-full p-2 bg-gradient-to-b from-[#492D1B] via-[#26160D] to-[#120A06] border-2 border-[#8D6B35] shadow-[0_20px_50px_rgba(0,0,0,0.92)]">
              <div className="relative w-full h-full rounded-full">
                <PhysicalRoundTableTop
                  idPrefix="rt-mobile"
                  seats={seatSpecs}
                  rippleKey={rippleKey}
                />
                {orderedMembers.length > 0 && (
                  <TableBrassDagger
                    angleDeg={daggerAngleDeg}
                    isSpinning={isSpinningDagger}
                    idPrefix="rt-mobile"
                  />
                )}
                <button
                  type="button"
                  onClick={handleSpinDagger}
                  aria-label="Spin brass dagger"
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-[22%] h-[22%] rounded-full cursor-pointer"
                />
              </div>
            </div>

            {orderedMembers.map((member, idx) => {
              const total = orderedMembers.length;
              const angle = (idx / Math.max(total, 1)) * Math.PI * 2 - Math.PI / 2;
              const xPct = 50 + Math.cos(angle) * 41.5;
              const yPct = 50 + Math.sin(angle) * 41.5;
              const isSelected = activeMember?.id === member.id;
              const isSelf = member.id === user.id;
              const { slot1Pick, slot2Pick } = getMemberSeatData(member);

              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => selectSeat(member, true)}
                  aria-label={`Inspect ${member.username}'s picks`}
                  style={{
                    left: `${xPct}%`,
                    top: `${yPct}%`,
                    animationDelay: `${idx * 45}ms`
                  }}
                  className="rt-seat-enter absolute z-20 flex flex-col items-center gap-0.5 group cursor-pointer"
                >
                  <span
                    className={`w-9 h-9 rounded-full p-[2px] transition-transform block ${
                      isSelected
                        ? 'bg-[#E5C675] scale-110 shadow-[0_0_0_2px_rgba(19,8,10,0.9),0_6px_16px_rgba(0,0,0,0.85)]'
                        : isSelf
                          ? 'bg-[#9E7B3A]'
                          : 'bg-[#4E3821]'
                    }`}
                  >
                    <span className="block w-full h-full rounded-full overflow-hidden bg-[#120B09]">
                      <AvatarDisplay user={member} className="w-full h-full object-cover" />
                    </span>
                  </span>

                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] bg-[#140B0A]/92 border border-[#3E2D1B] text-[9px] font-medium text-[#F6EFE0] max-w-[74px] leading-none">
                    <span className="truncate">{member.username}</span>
                    <span className="flex items-center gap-[2px] shrink-0" aria-hidden="true">
                      {[slot1Pick, slot2Pick].map((pick, pipIdx) => {
                        const pipEliminated = pick ? isEliminatedHg(pick) : false;
                        return (
                          <span
                            key={pipIdx}
                            className={`w-1 h-1 rounded-full ${
                              !pick
                                ? 'bg-[#463423]'
                                : pipEliminated
                                  ? 'bg-[#9E363E]'
                                  : 'bg-[#9AD1B0]'
                            }`}
                          />
                        );
                      })}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Seat Picks Inspection Modal */}
      {inspectedMember && inspectedSeat && (
        <div
          onClick={() => setInspectedMemberId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${inspectedMember.username}'s picks`}
            onClick={(e) => e.stopPropagation()}
            className="animate-in relative w-full max-w-md rounded-[6px] border-[6px] border-[#3B2414] bg-[#100D0B] shadow-[0_28px_70px_rgba(0,0,0,0.96),0_0_0_1px_rgba(141,107,53,0.5)]"
          >
            <div className="bg-gradient-to-b from-[#17110E] to-[#0E0A09] rounded-[2px] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full overflow-hidden border border-[#C9A44C] shrink-0 bg-[#120B09]">
                    <AvatarDisplay user={inspectedMember} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {inspectedSeat.draftSpot && (
                        <span className="px-1.5 py-0.5 rounded-[2px] manor-gold-button text-[10px] font-bold tabular-nums">
                          #{inspectedSeat.draftSpot}
                        </span>
                      )}
                      <h2 className="text-lg font-display font-bold text-[#F6EFE0] truncate">
                        {inspectedMember.username}
                      </h2>
                      {inspectedMember.id === user.id && (
                        <span className="px-1.5 py-0.5 rounded-[2px] bg-[#2B1F14] border border-[#8D6B35] text-[#E5C675] text-[10px] font-semibold uppercase tracking-wider">
                          You
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#A89680] mt-0.5 tabular-nums">
                      <span>
                        {inspectedSeat.aliveCount} of {inspectedSeat.pickedPlayers.length || 2} alive
                      </span>
                      <span>·</span>
                      {inspectedMember.isDraftLocked ? (
                        <span className="inline-flex items-center gap-1 text-[#E3757E]">
                          <Lock size={10} /> Locked
                        </span>
                      ) : (
                        <span>Open</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {orderedMembers.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => stepInspectedSeat(-1)}
                        aria-label="Previous seat"
                        title="Previous seat"
                        className="w-8 h-8 rounded-[3px] flex items-center justify-center border border-[#423221] bg-[#1C1410] text-[#B8A68E] hover:text-[#F6EFE0] hover:border-[#8D6B35] transition-colors cursor-pointer"
                      >
                        <ChevronLeft size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepInspectedSeat(1)}
                        aria-label="Next seat"
                        title="Next seat"
                        className="w-8 h-8 rounded-[3px] flex items-center justify-center border border-[#423221] bg-[#1C1410] text-[#B8A68E] hover:text-[#F6EFE0] hover:border-[#8D6B35] transition-colors cursor-pointer"
                      >
                        <ChevronRight size={15} />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setInspectedMemberId(null)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-[3px] flex items-center justify-center border border-[#423221] bg-[#1C1410] text-[#B8A68E] hover:text-[#F6EFE0] hover:border-[#8D6B35] transition-colors cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { label: 'Pick 1', hg: inspectedSeat.slot1Pick },
                  { label: 'Pick 2', hg: inspectedSeat.slot2Pick }
                ].map((slot) => {
                  const banished = slot.hg ? isBanishedHg(slot.hg) : false;
                  const murdered = slot.hg ? isMurderedHg(slot.hg) : false;

                  return (
                    <button
                      key={slot.label}
                      type="button"
                      disabled={!slot.hg}
                      onClick={() => {
                        if (!slot.hg) return;
                        onInspectHouseguest(slot.hg);
                      }}
                      className={`flex items-center gap-3 p-2.5 rounded-[3px] border text-left transition-colors ${
                        slot.hg
                          ? 'bg-[#0E0A09] border-[#523C22] hover:border-[#D8B45E] cursor-pointer'
                          : 'bg-[#0E0A09]/60 border-[#2C2016] cursor-default'
                      }`}
                    >
                      {slot.hg ? (
                        <div className="w-11 h-11 p-[1.5px] bg-[#9E7B3A] rounded-[2px] shrink-0">
                          <img
                            src={slot.hg.imageUrl}
                            alt={slot.hg.name}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover object-top ${
                              banished || murdered ? 'grayscale opacity-55' : ''
                            }`}
                          />
                        </div>
                      ) : (
                        <div className="w-11 h-11 rounded-[2px] bg-[#18100C] border border-[#322316] shrink-0 flex items-center justify-center text-[10px] font-medium text-[#7A6A56]">
                          Open
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-[#9E8E78]">
                          {slot.hg ? (slot.hg.gender === 'female' ? 'Female' : 'Male') : slot.label}
                        </p>
                        <p
                          className={`text-sm font-semibold truncate ${
                            slot.hg
                              ? banished || murdered
                                ? 'text-[#9E8E78] line-through'
                                : 'text-[#F6EFE0]'
                              : 'text-[#7A6A56]'
                          }`}
                        >
                          {slot.hg ? slot.hg.name : 'Not picked'}
                        </p>
                        {slot.hg && (
                          <p className="text-[10px] truncate mt-0.5">
                            {banished ? (
                              <span className="text-[#E0BE6B]">
                                Banished
                                {slot.hg.eliminatedEpisode ? ` · Ep ${slot.hg.eliminatedEpisode}` : ''}
                              </span>
                            ) : murdered ? (
                              <span className="text-[#E3757E]">
                                Murdered
                                {slot.hg.eliminatedEpisode ? ` · Ep ${slot.hg.eliminatedEpisode}` : ''}
                              </span>
                            ) : slot.hg.gameRole === 'traitor' ? (
                              <span className="text-[#E3757E]">Traitor</span>
                            ) : slot.hg.gameRole === 'recruited_traitor' ? (
                              <span className="text-[#E0BE6B]">Recruited</span>
                            ) : slot.hg.gameRole === 'faithful' ? (
                              <span className="text-[#9AD1B0]">Faithful</span>
                            ) : (
                              <span className="text-[#9E8E78]">{slot.hg.archetype}</span>
                            )}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {inspectedMember.id !== user.id && selfSeat.pickedPlayers.length > 0 && (
                <div className="pt-2 border-t border-[#2E2115] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex -space-x-1.5 shrink-0">
                      {selfSeat.pickedPlayers.map((hg) => {
                        const dead = isEliminatedHg(hg);
                        return (
                          <button
                            key={hg.id}
                            type="button"
                            onClick={() => onInspectHouseguest(hg)}
                            title={`Inspect ${hg.name}`}
                            className="w-7 h-7 rounded-full overflow-hidden border border-[#8D6B35] bg-[#120B09] hover:border-[#E5C675] transition-colors cursor-pointer"
                          >
                            <img
                              src={hg.imageUrl}
                              alt={hg.name}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full object-cover object-top ${
                                dead ? 'grayscale opacity-55' : ''
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-[#9E8E78]">Your Team</p>
                      <p className="text-xs font-medium text-[#EADFCC] tabular-nums">
                        {selfSeat.aliveCount}/{selfSeat.pickedPlayers.length} alive
                      </p>
                    </div>
                  </div>

                  {(() => {
                    const diff = selfSeat.aliveCount - inspectedSeat.aliveCount;
                    return (
                      <span
                        className={`px-2 py-0.5 rounded-[2px] text-[10px] font-semibold border tabular-nums shrink-0 ${
                          diff > 0
                            ? 'bg-[#122119] border-[#38614B] text-[#9AD1B0]'
                            : diff < 0
                              ? 'bg-[#251215] border-[#692B32] text-[#E3757E]'
                              : 'bg-[#1E1610] border-[#4E3B23] text-[#D8C7AF]'
                        }`}
                      >
                        {diff > 0 ? `You lead +${diff}` : diff < 0 ? `Trailing ${diff}` : 'Tied'}
                      </span>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
