import React from 'react';
import { Houseguest, HouseguestStatus, HouseguestRole } from '../types';
import { X, Trophy, MapPin, User, Lock, Shield, Flame } from 'lucide-react';

interface Props {
  hg: Houseguest;
  onClose: () => void;
  isTeamMember: boolean;
  isWinnerPick?: boolean;
  onAction: (type: 'team' | 'winner', id: string) => void;
  isDraftLocked: boolean;
  isSeasonStarted?: boolean;
  winnerPickTakenBy?: string;
  isAdmin?: boolean;
  onUpdateHg?: (hg: Houseguest) => void;
  currentEpisode?: number;
  hasUsedDraftSwap?: boolean;
  isSwapEnabled?: boolean;
}

const HouseguestProfileModal: React.FC<Props> = ({
  hg,
  onClose,
  isTeamMember,
  onAction,
  isDraftLocked,
  winnerPickTakenBy,
  isAdmin,
  onUpdateHg,
  currentEpisode = 1,
  hasUsedDraftSwap = false,
  isSwapEnabled = false
}) => {
  const isBanished = hg.status === 'banished' || hg.status === 'jury';
  const isMurdered = hg.status === 'murdered' || hg.status === 'evicted';
  const isEliminated = isBanished || isMurdered;
  const isTakenByOther = !!winnerPickTakenBy && !isTeamMember && !isAdmin;
  const borderColor = isTeamMember ? 'border-[#C9A44C]' : 'border-[#4A3720]';

  const canDraft = !isEliminated && !isDraftLocked;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/88 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-4xl bg-[#120C0A] rounded-[4px] overflow-hidden shadow-[0_28px_70px_rgba(0,0,0,0.9)] border ${borderColor} flex flex-col md:flex-row max-h-[90vh] relative`}
        onClick={e => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close player profile"
          className="absolute top-4 right-4 z-40 p-2 bg-[#16100C] text-[#F3EAD8] hover:bg-[#7D1922] hover:border-[#B53D47] rounded-[3px] border border-[#5B4527] transition-colors"
        >
          <X size={18} />
        </button>

        {/* Image Section */}
        <div className="w-full md:w-5/12 relative h-72 md:h-auto shrink-0 overflow-hidden border-b md:border-b-0 md:border-r border-[#3B2B1B]">
          <img
            src={hg.imageUrl}
            alt={hg.name}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover object-top ${isEliminated ? 'sepia-[0.35] grayscale opacity-70' : ''}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#120C0A] via-transparent to-transparent" />

          <div className="absolute bottom-5 left-5 right-5 z-10">
            <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
              {hg.gameRole === 'traitor' && (
                <div className="bg-[#7D1922] text-[#F6EFE0] font-semibold uppercase text-[11px] tracking-wider px-2.5 py-1 rounded-[2px] border border-[#B53D47]/70 inline-flex items-center gap-1.5">
                  <Flame size={12} /> Traitor
                </div>
              )}
              {hg.gameRole === 'recruited_traitor' && (
                <div className="bg-[#66121A] text-[#F3DC99] font-semibold uppercase text-[11px] tracking-wider px-2.5 py-1 rounded-[2px] border border-[#C9A44C]/75 inline-flex items-center gap-1.5">
                  <Flame size={12} className="text-[#C9A44C]" /> Recruited Traitor
                </div>
              )}
              {hg.gameRole === 'faithful' && (
                <div className="bg-[#163021] text-[#A4DFB9] font-semibold uppercase text-[11px] tracking-wider px-2.5 py-1 rounded-[2px] border border-[#447D5B] inline-flex items-center gap-1.5">
                  <Shield size={12} /> Faithful
                </div>
              )}
              {isBanished && (
                <div className="bg-[#140E0A] text-[#E6C77A] font-semibold uppercase text-[11px] tracking-wider px-2.5 py-1 rounded-[2px] border border-[#C9A44C]/75 inline-block">
                  Banished{hg.eliminatedEpisode ? ` · Ep ${hg.eliminatedEpisode}` : ''}
                </div>
              )}
              {isMurdered && (
                <div className="bg-[#7D1922] text-[#F6EFE0] font-semibold uppercase text-[11px] tracking-wider px-2.5 py-1 rounded-[2px] border border-[#B53D47]/70 inline-block">
                  Murdered{hg.eliminatedEpisode ? ` · Ep ${hg.eliminatedEpisode}` : ''}
                </div>
              )}
              {hg.status === 'winner' && (
                <div className="manor-gold-button font-semibold uppercase text-[11px] tracking-wider px-2.5 py-1 rounded-[2px] inline-block">
                  Season Winner
                </div>
              )}
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-[#F6EFE0] leading-tight">
              {hg.name}
            </h2>
            <p className="text-sm text-[#D4B668] mt-1">{hg.occupation}</p>
          </div>
        </div>

        {/* Info Section */}
        <div className="flex-1 p-6 md:p-8 overflow-y-auto custom-scrollbar flex flex-col">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 pr-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A44C] mb-2.5">
                {hg.archetype}
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="bg-[#18110D] border border-[#3E2E1D] text-[#E8DEC9] px-2.5 py-1 rounded-[3px] text-xs font-medium flex items-center gap-1.5">
                  <MapPin size={12} className="text-[#C9A44C]" /> {hg.hometown}
                </span>
                <span className="bg-[#18110D] border border-[#3E2E1D] text-[#E8DEC9] px-2.5 py-1 rounded-[3px] text-xs font-medium flex items-center gap-1.5">
                  <User size={12} className="text-[#C9A44C]" /> Age {hg.age}
                </span>
                <span className="bg-[#18110D] border border-[#3E2E1D] text-[#D8B45E] px-2.5 py-1 rounded-[3px] text-xs font-semibold">
                  {hg.gender === 'female' ? 'Female Spot' : 'Male Spot'}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-[3px] text-xs font-semibold flex items-center gap-1.5 border ${
                    hg.gameRole === 'traitor'
                      ? 'bg-[#7D1922]/30 border-[#B53D47]/60 text-[#F6EFE0]'
                      : hg.gameRole === 'recruited_traitor'
                        ? 'bg-[#66121A]/45 border-[#C9A44C]/70 text-[#F3DC99]'
                        : hg.gameRole === 'faithful'
                          ? 'bg-[#163021] border-[#447D5B] text-[#A4DFB9]'
                          : 'bg-[#18110D] border-[#3E2E1D] text-[#B5A38A]'
                  }`}
                >
                  {hg.gameRole === 'traitor' ? (
                    <>
                      <Flame size={12} className="text-[#E3757E]" /> Traitor
                    </>
                  ) : hg.gameRole === 'recruited_traitor' ? (
                    <>
                      <Flame size={12} className="text-[#C9A44C]" /> Recruited Traitor
                    </>
                  ) : hg.gameRole === 'faithful' ? (
                    <>
                      <Shield size={12} className="text-[#A4DFB9]" /> Faithful
                    </>
                  ) : (
                    'Role Unrevealed'
                  )}
                </span>
                {isEliminated && (
                  <span
                    className={`px-2.5 py-1 rounded-[3px] text-xs font-semibold border ${
                      isBanished
                        ? 'bg-[#251B10] border-[#C9A44C]/60 text-[#E6C77A]'
                        : 'bg-[#7D1922]/35 border-[#B53D47]/60 text-[#F6EFE0]'
                    }`}
                  >
                    {isBanished ? 'Banished' : 'Murdered'}
                    {hg.eliminatedEpisode ? ` · Episode ${hg.eliminatedEpisode}` : ''}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2 shrink-0">
              {isTakenByOther && (
                <div className="bg-[#381016] text-[#F6EFE0] border border-[#7D1922] px-3 py-2 rounded-[3px] font-semibold text-xs flex items-center gap-2">
                  <Lock size={13} className="text-[#E3757E]" />
                  Taken by {winnerPickTakenBy}
                </div>
              )}
              {isTeamMember && (
                <div className="bg-[#231A10] text-[#E6C77A] px-3 py-2 rounded-[3px] font-semibold text-xs border border-[#7C6030] flex items-center gap-2">
                  <Trophy size={13} />
                  Your {hg.gender === 'female' ? 'Female' : 'Male'} Pick
                </div>
              )}
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-2.5 mb-6">
            <h3 className="text-xs font-semibold text-[#C9A44C] uppercase tracking-[0.14em] border-b border-[#3B2B1B] pb-2">
              Player Info
            </h3>
            <p className="text-[#DFD5C3] leading-relaxed text-sm md:text-[15px]">
              {hg.description || 'No player notes available.'}
            </p>
          </div>

          {isAdmin && onUpdateHg && (
            <div className="mb-6 p-4 rounded-[3px] bg-[#18110D] border border-[#3E2E1D] space-y-3.5">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C9A44C]">
                  Admin Status
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { value: 'active', label: 'In Game' },
                      { value: 'banished', label: 'Banished' },
                      { value: 'murdered', label: 'Murdered' },
                      { value: 'winner', label: 'Winner' }
                    ] as { value: HouseguestStatus; label: string }[]
                  ).map((opt) => {
                    const isCurrent = hg.status === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          const isOut = opt.value === 'banished' || opt.value === 'murdered';
                          onUpdateHg({
                            ...hg,
                            status: opt.value,
                            eliminatedEpisode: isOut
                              ? (hg.eliminatedEpisode ?? currentEpisode ?? 1)
                              : undefined
                          });
                        }}
                        className={`py-2 px-3 rounded-[3px] text-xs font-semibold border transition-colors ${
                          isCurrent
                            ? opt.value === 'murdered'
                              ? 'bg-[#7D1922] border-[#B53D47] text-[#F6EFE0]'
                              : opt.value === 'banished'
                                ? 'bg-[#2C2012] border-[#C9A44C] text-[#E6C77A]'
                                : opt.value === 'winner'
                                  ? 'manor-gold-button'
                                  : 'bg-[#163021] border-[#447D5B] text-[#A4DFB9]'
                            : 'bg-[#110B09] border-[#3B2B1B] text-[#B5A38A] hover:border-[#7C6030] hover:text-[#F6EFE0]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {isEliminated && (
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#B5A38A]">
                      {isBanished ? 'Banished Episode' : 'Murdered Episode'}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {Array.from({ length: 12 }, (_, idx) => idx + 1).map((epNum) => {
                        const selected = hg.eliminatedEpisode === epNum;
                        return (
                          <button
                            key={epNum}
                            type="button"
                            onClick={() => onUpdateHg({ ...hg, eliminatedEpisode: epNum })}
                            className={`px-2 py-1 rounded-[2px] text-[11px] font-semibold tabular-nums border transition-colors ${
                              selected
                                ? isBanished
                                  ? 'manor-gold-button'
                                  : 'bg-[#7D1922] border-[#B53D47] text-[#F6EFE0]'
                                : 'bg-[#110B09] border-[#3B2B1B] text-[#B5A38A] hover:border-[#7C6030] hover:text-[#F6EFE0]'
                            }`}
                          >
                            Ep {epNum}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-3 border-t border-[#342618]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C9A44C]">
                  Player Role
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { value: 'unknown', label: 'Unrevealed' },
                      { value: 'faithful', label: 'Faithful' },
                      { value: 'traitor', label: 'Traitor' },
                      { value: 'recruited_traitor', label: 'Recruited' }
                    ] as { value: HouseguestRole; label: string }[]
                  ).map((opt) => {
                    const isCurrent = (hg.gameRole || 'unknown') === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onUpdateHg({ ...hg, gameRole: opt.value })}
                        className={`py-2 px-2 rounded-[3px] text-xs font-semibold border transition-colors truncate ${
                          isCurrent
                            ? opt.value === 'traitor'
                              ? 'bg-[#7D1922] border-[#B53D47] text-[#F6EFE0]'
                              : opt.value === 'recruited_traitor'
                                ? 'bg-[#66121A] border-[#C9A44C] text-[#F3DC99]'
                                : opt.value === 'faithful'
                                  ? 'bg-[#163021] border-[#447D5B] text-[#A4DFB9]'
                                  : 'bg-[#261D15] border-[#7C6030] text-[#F6EFE0]'
                            : 'bg-[#110B09] border-[#3B2B1B] text-[#B5A38A] hover:border-[#7C6030] hover:text-[#F6EFE0]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Action */}
          {canDraft && (
            <div className="mt-auto pt-5 border-t border-[#3B2B1B]">
              <button
                type="button"
                onClick={() => onAction('team', hg.id)}
                disabled={isTakenByOther}
                className={`w-full py-3 rounded-[3px] font-semibold uppercase tracking-[0.12em] text-xs transition-colors flex items-center justify-center gap-2 border ${
                  isTakenByOther
                    ? 'bg-[#18110D] text-[#7F705D] border-[#332518] cursor-not-allowed'
                    : isTeamMember
                      ? 'bg-[#7D1922] border-[#B53D47]/70 text-[#F6EFE0] hover:bg-[#8E1E28]'
                      : 'manor-gold-button'
                }`}
              >
                {isTakenByOther ? (
                  <>
                    <Lock size={15} /> Taken by {winnerPickTakenBy}
                  </>
                ) : isTeamMember ? (
                  <>
                    <X size={15} /> Remove {hg.gender === 'female' ? 'Female' : 'Male'} Pick
                  </>
                ) : (
                  <>
                    <User size={15} /> Pick as {hg.gender === 'female' ? 'Female' : 'Male'} Player
                  </>
                )}
              </button>
            </div>
          )}

          {isDraftLocked && !isEliminated && (
            <div className="mt-auto pt-5 text-center">
              <p className="text-[#C9A44C] text-xs font-semibold flex items-center justify-center gap-2 bg-[#18110D] py-3 px-3 rounded-[3px] border border-[#3E2E1D]">
                <Lock size={13} />
                {isSwapEnabled && !hasUsedDraftSwap
                  ? 'Picks locked · Use your 1 season swap from Your Draft'
                  : 'Your picks are locked for the season'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HouseguestProfileModal;
