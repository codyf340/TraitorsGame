import React from 'react';
import { Houseguest } from '../types';
import { Lock, Trophy, User, Shield, ShieldCheck } from 'lucide-react';

interface Props {
  hg: Houseguest;
  isTeamMember: boolean;
  isWinnerPick?: boolean;
  onAction?: (type: 'team' | 'winner', id: string) => void;
  onViewProfile: (id: string) => void;
  isSelectionDisabled?: boolean;
  isDraftLocked?: boolean;
  winnerPickTakenBy?: string;
}

const HouseguestCard: React.FC<Props> = ({
  hg,
  isTeamMember,
  onViewProfile,
  winnerPickTakenBy
}) => {
  const isEliminated = hg.status === 'evicted' || hg.status === 'jury';
  const isWinner = hg.status === 'winner';
  const isTakenByOther = !!winnerPickTakenBy && !isTeamMember;

  let containerClass = 'border-[#D4AF37]/25 hover:border-[#D4AF37]/60';
  let glowClass = '';

  if (isTeamMember) {
    containerClass = 'border-[#D4AF37] bg-gradient-to-b from-[#251c0a] to-[#0d0b0a]';
    glowClass = 'shadow-[0_0_24px_rgba(212,175,55,0.28)]';
  } else if (isTakenByOther) {
    containerClass = 'border-white/10 opacity-75';
  } else if (isEliminated) {
    containerClass = 'border-stone-800 opacity-55 grayscale';
  }

  return (
    <div
      onClick={() => onViewProfile(hg.id)}
      className={`
        relative group rounded-2xl overflow-hidden cursor-pointer transition-all duration-300
        border ${containerClass} ${glowClass} bg-[#141112] h-full flex flex-col
        ${!isEliminated ? 'hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(0,0,0,0.8)]' : ''}
      `}
    >
      <div className="relative flex-1 aspect-[3/4] overflow-hidden">
        <img
          src={hg.imageUrl}
          alt={hg.name}
          className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${isEliminated ? 'sepia-[0.25]' : ''}`}
          loading="lazy"
          referrerPolicy="no-referrer"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#090809] via-[#090809]/25 to-transparent" />

        {/* Gender Badge */}
        <div className="absolute top-3 left-3 z-10">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] border shadow-md backdrop-blur-sm ${
              hg.gender === 'male'
                ? 'bg-[#141112]/90 border-[#D4AF37]/50 text-[#D4AF37]'
                : 'bg-[#8B111C]/90 border-[#E84855]/50 text-[#F5F0E6]'
            }`}
          >
            {hg.gender === 'male' ? 'M' : hg.gender === 'female' ? 'F' : 'NB'}
          </div>
        </div>

        {/* Status Indicators */}
        <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5 z-10">
          {isTakenByOther && (
            <div className="bg-black/90 text-[10px] text-[#F5F0E6]/85 font-bold px-2.5 py-1 rounded-full border border-[#8B111C]/70 shadow-lg flex items-center gap-1">
              <Lock size={10} className="text-[#E84855]" />
              Taken by {winnerPickTakenBy}
            </div>
          )}
          {isTeamMember && (
            <div className="bg-[#D4AF37] text-[#090809] px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-md flex items-center gap-1">
              <User size={11} />
              Your Pick
            </div>
          )}
          {isWinner && <Trophy size={22} className="text-[#D4AF37] drop-shadow-md" />}
        </div>

        {/* Eliminated Overlay */}
        {isEliminated && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55 z-10">
            <div className="bg-[#8B111C] text-[#F5F0E6] text-xs font-bold uppercase tracking-[0.25em] px-5 py-2 -rotate-6 border border-[#D4AF37]/40 shadow-xl">
              Eliminated
            </div>
          </div>
        )}

        {/* Bottom Info */}
        <div className="absolute bottom-0 left-0 right-0 p-4 pt-10 bg-gradient-to-t from-[#090809] via-[#090809]/95 to-transparent">
          <div className="mb-1.5">
            <span className="bg-[#141112]/90 text-[#D4AF37] border border-[#D4AF37]/30 text-[9px] font-bold uppercase tracking-[0.15em] px-2 py-0.5 rounded inline-block">
              {hg.archetype || 'Contestant'}
            </span>
          </div>

          <h3 className="text-[#F5F0E6] font-brand text-lg md:text-xl leading-tight mb-0.5 group-hover:text-[#D4AF37] transition-colors">
            {hg.name}
          </h3>
          <p className="text-[11px] text-[#F5F0E6]/60 truncate">{hg.occupation}</p>

          <div className="flex items-center gap-3 mt-3 border-t border-white/10 pt-2.5 text-xs">
            <div className="flex items-center gap-1.5 text-[#F5F0E6]/80" title="Shield Wins">
              <Shield size={13} className={hg.hohWins > 0 ? 'text-[#D4AF37]' : 'text-white/30'} />
              <span className="font-mono font-semibold">{hg.hohWins}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#F5F0E6]/80" title="Saves">
              <ShieldCheck size={13} className={hg.vetoWins > 0 ? 'text-emerald-400' : 'text-white/30'} />
              <span className="font-mono font-semibold">{hg.vetoWins}</span>
            </div>

            <span className="ml-auto text-[10px] font-bold uppercase tracking-wider text-[#D4AF37]/80">
              {hg.gender === 'female' ? 'Female Spot' : 'Male Spot'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HouseguestCard;
