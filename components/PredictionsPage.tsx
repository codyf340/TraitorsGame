import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Crown,
  Flame,
  HelpCircle,
  Lock,
  Search,
  Skull,
  Target,
  Trophy,
  Users,
  X
} from 'lucide-react';
import {
  EpisodePrizePick,
  EpisodePrizeState,
  GameState,
  Houseguest,
  SeasonCalls,
  UserProfile
} from '../types';
import { AvatarDisplay } from './AvatarDisplay';

interface PredictionsPageProps {
  user: UserProfile;
  poolMembers: UserProfile[];
  gameState: GameState;
  episodePrize: EpisodePrizeState;
  currentPrizePot: number;
  prizePotTarget: number;
  isSavingEpisodePick: boolean;
  onSubmitEpisodePick: (houseguestId: string) => Promise<boolean>;
  onUpdateUser: (updatedUser: UserProfile) => Promise<any>;
  onInspectHouseguest: (hg: Houseguest) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

type BoardSlotKey =
  | 'episodePick'
  | 'winnerId'
  | 'traitorPickId'
  | 'firstBanishedId'
  | 'firstMurderedId';

type SeasonCallSlotKey = 'winnerId' | 'traitorPickId' | 'firstBanishedId' | 'firstMurderedId';

interface BoardSlotDef {
  id: BoardSlotKey;
  label: string;
  chipLabel: string;
  subtitle: string;
  icon: React.FC<{ size?: number; className?: string }>;
}

const isBanishedHg = (hg: Houseguest) => hg.status === 'banished' || hg.status === 'jury';
const isMurderedHg = (hg: Houseguest) => hg.status === 'murdered' || hg.status === 'evicted';
const isEliminatedHg = (hg: Houseguest) => isBanishedHg(hg) || isMurderedHg(hg);

export const PredictionsPage: React.FC<PredictionsPageProps> = ({
  user,
  poolMembers,
  gameState,
  episodePrize,
  currentPrizePot,
  prizePotTarget,
  isSavingEpisodePick,
  onSubmitEpisodePick,
  onUpdateUser,
  onInspectHouseguest,
  onNotify
}) => {
  const [activeTab, setActiveTab] = useState<'mine' | 'pool'>('mine');
  const [activeSlot, setActiveSlot] = useState<BoardSlotKey | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [isSavingCall, setIsSavingCall] = useState(false);

  const houseguests = gameState.houseguests || [];
  const currentEpisode = episodePrize.currentEpisode || 1;
  const remainingToCap = Math.max(0, prizePotTarget - currentPrizePot);
  const currentEpisodeReward = Math.min(remainingToCap, episodePrize.episodeReward || 5);
  const isEpisodeLocked = Boolean(episodePrize.isEpisodeLocked);
  const isGlobalBoardLocked = Boolean(
    gameState.lockedPages?.includes('predictions') || gameState.isGlobalLock
  );

  const currentEpPicksMap = useMemo(() => {
    const picks = episodePrize.picks || {};
    return (
      picks[currentEpisode] ||
      (picks as Record<string, Record<string, EpisodePrizePick>>)[String(currentEpisode)] ||
      {}
    );
  }, [episodePrize.picks, currentEpisode]);

  const myEpisodePick = currentEpPicksMap[user.id] || null;
  const [draftEpisodeHgId, setDraftEpisodeHgId] = useState<string>(
    myEpisodePick?.houseguestId || ''
  );

  useEffect(() => {
    setDraftEpisodeHgId(myEpisodePick?.houseguestId || '');
  }, [myEpisodePick?.houseguestId, currentEpisode]);

  const mySeasonCalls: SeasonCalls = user.seasonCalls || {};
  const lockedSeasonKeys = Array.isArray(mySeasonCalls.lockedKeys)
    ? mySeasonCalls.lockedKeys
    : [];

  const boardSlots: BoardSlotDef[] = useMemo(
    () => [
      {
        id: 'episodePick',
        label: currentEpisode === 1 ? `Ep ${currentEpisode} Traitor` : `Ep ${currentEpisode} Exit`,
        chipLabel: `Ep ${currentEpisode}`,
        subtitle:
          remainingToCap > 0
            ? currentEpisode === 1
              ? `Pick an Original Traitor (+$${currentEpisodeReward})`
              : `Pick who leaves in Ep ${currentEpisode} (+$${currentEpisodeReward})`
            : `Episode ${currentEpisode} call`,
        icon: Trophy
      },
      {
        id: 'winnerId',
        label: 'Season Winner',
        chipLabel: 'Winner',
        subtitle: 'Wins the castle finale',
        icon: Crown
      },
      {
        id: 'traitorPickId',
        label: 'Original Traitor',
        chipLabel: 'Traitor',
        subtitle: 'Chosen at the first table',
        icon: Flame
      },
      {
        id: 'firstBanishedId',
        label: 'First Banished',
        chipLabel: 'Banished',
        subtitle: 'First voted out at the table',
        icon: Users
      },
      {
        id: 'firstMurderedId',
        label: 'First Murdered',
        chipLabel: 'Murdered',
        subtitle: 'First taken in the night',
        icon: Skull
      }
    ],
    [currentEpisode, currentEpisodeReward, remainingToCap]
  );

  const seasonCallSlots = boardSlots.filter(
    (s): s is BoardSlotDef & { id: SeasonCallSlotKey } => s.id !== 'episodePick'
  );

  const customPredictions = Object.values(gameState.customPredictions || {});
  const episodeHistory = Array.isArray(episodePrize.history) ? episodePrize.history : [];

  const getSlotHgId = (slotId: BoardSlotKey): string | undefined => {
    if (slotId === 'episodePick') {
      return draftEpisodeHgId || undefined;
    }
    return mySeasonCalls[slotId];
  };

  const getSlotHouseguest = (slotId: BoardSlotKey): Houseguest | undefined => {
    const id = getSlotHgId(slotId);
    return id ? houseguests.find((h) => h.id === id) : undefined;
  };

  const getSlotOutcome = (
    slotId: BoardSlotKey,
    hg: Houseguest | undefined
  ): 'hit' | 'missed' | 'open' => {
    if (!hg || slotId === 'episodePick') return 'open';
    if (slotId === 'winnerId') {
      if (hg.status === 'winner') return 'hit';
      if (houseguests.some((h) => h.status === 'winner') || isEliminatedHg(hg)) return 'missed';
      return 'open';
    }
    if (slotId === 'traitorPickId') {
      if (hg.gameRole === 'traitor') return 'hit';
      if (hg.gameRole === 'faithful' || hg.gameRole === 'recruited_traitor') return 'missed';
      return 'open';
    }
    if (slotId === 'firstBanishedId') {
      const ep1Banished = houseguests.filter((h) => isBanishedHg(h) && h.eliminatedEpisode === 1);
      if (ep1Banished.some((h) => h.id === hg.id)) return 'hit';
      if (ep1Banished.length > 0) return 'missed';
      return 'open';
    }
    if (slotId === 'firstMurderedId') {
      const ep1Murdered = houseguests.filter((h) => isMurderedHg(h) && h.eliminatedEpisode === 1);
      if (ep1Murdered.some((h) => h.id === hg.id)) return 'hit';
      if (ep1Murdered.length > 0) return 'missed';
      return 'open';
    }
    return 'open';
  };

  const isSlotAdminClosed = (slotId: BoardSlotKey): boolean => {
    if (isGlobalBoardLocked) return true;
    if (slotId === 'episodePick') {
      return isEpisodeLocked || remainingToCap <= 0;
    }
    return getSlotOutcome(slotId, getSlotHouseguest(slotId)) !== 'open';
  };

  const isSlotLocked = (slotId: BoardSlotKey): boolean => {
    if (isSlotAdminClosed(slotId)) return true;
    if (slotId === 'episodePick') {
      return false;
    }
    return lockedSeasonKeys.includes(slotId);
  };

  const isEpisodePickSaved =
    Boolean(draftEpisodeHgId) && myEpisodePick?.houseguestId === draftEpisodeHgId;

  const filledCount = boardSlots.filter((s) => Boolean(getSlotHgId(s.id))).length;

  const handleSaveSeasonCall = async (
    key: SeasonCallSlotKey,
    houseguestId: string | undefined,
    lockSlot = false
  ) => {
    if (isGlobalBoardLocked || isSavingCall) return;
    setIsSavingCall(true);
    try {
      const nextLockedKeys = lockSlot
        ? Array.from(new Set([...lockedSeasonKeys, key]))
        : lockedSeasonKeys.filter((k) => k !== key);
      const nextCalls: SeasonCalls = {
        ...mySeasonCalls,
        lockedKeys: nextLockedKeys,
        updatedAt: Date.now()
      };
      if (houseguestId) {
        nextCalls[key] = houseguestId;
      } else {
        delete nextCalls[key];
      }
      await onUpdateUser({
        ...user,
        seasonCalls: nextCalls
      });
      const picked = houseguests.find((h) => h.id === houseguestId);
      const def = boardSlots.find((d) => d.id === key);
      if (lockSlot && picked) {
        onNotify(`${def?.label || 'Call'} locked: ${picked.name}.`);
      } else if (picked) {
        onNotify(`${def?.label || 'Call'} selected: ${picked.name}. Tap Confirm Pick to lock.`);
      } else {
        onNotify(`${def?.label || 'Call'} cleared.`);
      }
    } catch {
      // Handled by parent
    } finally {
      setIsSavingCall(false);
    }
  };

  const handleSlotClick = (slotId: BoardSlotKey) => {
    const hg = getSlotHouseguest(slotId);
    if (isSlotLocked(slotId)) {
      if (hg) onInspectHouseguest(hg);
      return;
    }
    setPickerSearch('');
    setActiveSlot((prev) => (prev === slotId ? null : slotId));
  };

  const handleClearSlot = async (e: React.MouseEvent, slotId: BoardSlotKey) => {
    e.stopPropagation();
    if (isSlotLocked(slotId)) return;
    if (slotId === 'episodePick') {
      setDraftEpisodeHgId('');
      if (activeSlot === 'episodePick') setActiveSlot(null);
      return;
    }
    await handleSaveSeasonCall(slotId, undefined, false);
    if (activeSlot === slotId) setActiveSlot(null);
  };

  const handleConfirmSlot = async (e: React.MouseEvent, slotId: BoardSlotKey) => {
    e.stopPropagation();
    const hgId = getSlotHgId(slotId);
    if (!hgId || isSlotLocked(slotId)) return;

    if (slotId === 'episodePick') {
      const saved = await onSubmitEpisodePick(hgId);
      if (saved && activeSlot === 'episodePick') {
        setActiveSlot(null);
      }
      return;
    }

    await handleSaveSeasonCall(slotId, hgId, true);
    if (activeSlot === slotId) setActiveSlot(null);
  };

  const handleRosterPlayerClick = async (hg: Houseguest, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeSlot || isSlotLocked(activeSlot)) return;
    if (activeSlot === 'episodePick' && isEliminatedHg(hg)) {
      onNotify(`${hg.name} is already out of the game.`, 'error');
      return;
    }

    if (activeSlot === 'episodePick') {
      setDraftEpisodeHgId(hg.id);
      setActiveSlot(null);
      setPickerSearch('');
      return;
    }

    await handleSaveSeasonCall(activeSlot, hg.id, false);
    setActiveSlot(null);
    setPickerSearch('');
  };

  const handleSelectCustomOption = async (predictionId: string, optionId: string) => {
    const pred = gameState.customPredictions?.[predictionId];
    if (!pred || !pred.isOpen || pred.resultId) return;
    try {
      await onUpdateUser({
        ...user,
        customPredictions: {
          ...(user.customPredictions || {}),
          [predictionId]: optionId
        }
      });
      onNotify(`Saved pick for "${pred.title}".`);
    } catch {
      // Handled by parent
    }
  };

  const activeSlotDef = activeSlot ? boardSlots.find((s) => s.id === activeSlot) || null : null;

  const filteredRoster = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return houseguests.filter((h) => {
      if (!q) return true;
      return h.name.toLowerCase().includes(q) || h.archetype.toLowerCase().includes(q);
    });
  }, [houseguests, pickerSearch]);

  const renderSlotCard = (slot: BoardSlotDef) => {
    const Icon = slot.icon;
    const selectedHg = getSlotHouseguest(slot.id);
    const isActive = activeSlot === slot.id;
    const locked = isSlotLocked(slot.id);
    const adminClosed = isSlotAdminClosed(slot.id);
    const outcome = getSlotOutcome(slot.id, selectedHg);
    const isEpisodeSlot = slot.id === 'episodePick';
    const showConfirmButton =
      Boolean(selectedHg) &&
      !locked &&
      (!isEpisodeSlot || !isEpisodePickSaved);

    return (
      <div
        key={slot.id}
        onClick={() => handleSlotClick(slot.id)}
        data-testid={`prediction-slot-${slot.id}`}
        className={`relative aspect-[3/4] border-[2px] rounded-xl transition-all duration-200 overflow-hidden group ${
          outcome === 'missed'
            ? 'border-[#E84855]/80 ring-2 ring-[#E84855]/40'
            : outcome === 'hit'
              ? 'border-[#06D6A0] ring-2 ring-[#06D6A0]/60'
              : isActive
                ? 'border-[#D4AF37] ring-2 ring-[#D4AF37] scale-[1.02] z-20'
                : 'border-[#D4AF37]/40 shadow-md'
        } ${!locked || selectedHg ? 'hover:border-[#D4AF37] cursor-pointer' : 'cursor-default'} ${
          isActive
            ? 'bg-gradient-to-b from-[#D4AF37] to-[#8B6508]'
            : 'bg-gradient-to-b from-[#1a1a1a] to-[#050505]'
        }`}
      >
        {selectedHg ? (
          <>
            <img
              src={selectedHg.imageUrl}
              alt={selectedHg.name}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover object-top filter contrast-125 saturate-125 relative z-0 transition-transform duration-300 group-hover:scale-[1.03] ${
                locked ? 'opacity-80' : ''
              } ${outcome === 'missed' ? 'grayscale opacity-55' : ''}`}
            />
            <div
              className="absolute inset-0 opacity-30 mix-blend-multiply pointer-events-none z-10"
              style={{
                backgroundImage: 'radial-gradient(circle, #1a1a1a 1px, transparent 1px)',
                backgroundSize: '4px 4px'
              }}
            />

            {/* Bottom Black Nameplate */}
            <div className="absolute bottom-0 left-0 right-0 p-2.5 sm:p-3 bg-[#000] border-t-4 border-[#D4AF37]/30 z-20">
              <p className="text-[9px] md:text-[10px] font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-[#D4AF37] uppercase tracking-widest mb-1 flex items-center gap-1.5 truncate">
                <Icon size={11} className="shrink-0" />
                <span className="truncate">{slot.label}</span>
              </p>
              <p className="text-sm md:text-base font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-white truncate leading-none">
                {selectedHg.name}
              </p>
              {isEpisodeSlot && isEpisodePickSaved && !isEpisodeLocked && (
                <p className="text-[9px] text-[#06D6A0] font-bold uppercase tracking-wider mt-1">
                  Saved for Ep {currentEpisode}
                </p>
              )}
              {outcome === 'hit' && (
                <p className="text-[9px] text-[#06D6A0] font-bold uppercase tracking-wider mt-1">
                  Hit
                </p>
              )}
              {outcome === 'missed' && (
                <p className="text-[9px] text-[#E84855] font-bold uppercase tracking-wider mt-1">
                  Missed
                </p>
              )}
            </div>

            {/* Clear Button */}
            {!locked && (
              <button
                type="button"
                aria-label={`Clear ${slot.label}`}
                onClick={(e) => handleClearSlot(e, slot.id)}
                className="absolute top-2 right-2 p-1.5 bg-gradient-to-b from-[#8B0000] to-[#4A0000] border border-[#D4AF37]/40 rounded-lg shadow-[0_2px_10px_rgba(0,0,0,0.6)] text-white hover:brightness-125 transition-all z-30 cursor-pointer"
              >
                <X size={14} strokeWidth={3} />
              </button>
            )}

            {/* Centered Confirm Pick Button */}
            {showConfirmButton && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full px-3 sm:px-4 z-30">
                <button
                  type="button"
                  disabled={isSavingCall || isSavingEpisodePick}
                  onClick={(e) => handleConfirmSlot(e, slot.id)}
                  className="w-full bg-gradient-to-b from-[#222] to-[#111] border border-[#D4AF37] rounded-lg shadow-[0_4px_15px_rgba(0,0,0,0.85)] text-white font-serif font-black text-[10px] uppercase tracking-widest py-2.5 sm:py-3 flex items-center justify-center gap-1.5 transition-all hover:bg-gradient-to-b hover:from-[#D4AF37] hover:to-[#8B6508] hover:text-black cursor-pointer disabled:opacity-50"
                >
                  <Lock size={13} strokeWidth={3} />
                  {isEpisodeSlot
                    ? isSavingEpisodePick
                      ? 'Saving...'
                      : 'Confirm Pick'
                    : isSavingCall
                      ? 'Saving...'
                      : 'Confirm Pick'}
                </button>
              </div>
            )}

            {/* Top-left Lock / Saved / Outcome Badge */}
            {(locked || (isEpisodeSlot && isEpisodePickSaved)) && (
              <div className="absolute top-2 left-2 z-30">
                <div
                  className={`px-2 py-1 border rounded-lg shadow-[0_2px_10px_rgba(0,0,0,0.6)] flex items-center gap-1 text-[9px] font-black uppercase tracking-wider ${
                    outcome === 'hit'
                      ? 'bg-[#06D6A0] border-black text-black'
                      : outcome === 'missed'
                        ? 'bg-gradient-to-b from-[#8B0000] to-[#4A0000] border-[#E84855]/60 text-white'
                        : adminClosed
                          ? 'bg-gradient-to-b from-[#8B0000] to-[#4A0000] border-[#D4AF37]/40 text-white'
                          : isEpisodeSlot && isEpisodePickSaved && !locked
                            ? 'bg-[#000] border-[#06D6A0]/70 text-[#06D6A0]'
                            : 'bg-[#000] border-[#D4AF37]/40 text-[#D4AF37]'
                  }`}
                >
                  {isEpisodeSlot && isEpisodePickSaved && !locked ? (
                    <>
                      <Check size={11} strokeWidth={3} />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <Lock size={11} strokeWidth={3} />
                      {outcome === 'hit' ? <span>Hit</span> : outcome === 'missed' ? <span>Out</span> : null}
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center p-3 text-center transition-colors relative z-10 text-white">
            <span className="text-[10px] md:text-[11px] font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase tracking-widest mb-3 sm:mb-4 flex flex-col items-center gap-2">
              <div className="bg-[#000] text-[#D4AF37] p-2 border border-[#D4AF37]/30 rounded-lg">
                <Icon size={16} />
              </div>
              <span className="bg-[#000] px-2 py-0.5 border border-[#D4AF37]/30 rounded-lg mt-0.5 leading-tight">
                {slot.label}
              </span>
            </span>

            <div
              className={`w-12 h-12 md:w-16 md:h-16 border-4 border-dashed border-[#D4AF37]/30 flex items-center justify-center transition-all ${
                isActive ? 'bg-[#000] shadow-[0_2px_10px_rgba(0,0,0,0.6)]' : 'bg-[#000]/40'
              }`}
            >
              {!locked ? (
                <span className="text-3xl font-black text-white leading-none">+</span>
              ) : (
                <Lock size={20} className="text-white" strokeWidth={2.5} />
              )}
            </div>

            {isActive && (
              <p className="text-[9px] mt-3 font-black uppercase tracking-widest bg-[#000] text-[#D4AF37] px-2 py-1 rounded">
                Select Below
              </p>
            )}

            <p
              className={`text-[9px] mt-3 font-black uppercase border border-[#D4AF37]/30 rounded-lg px-2.5 py-0.5 shadow-[1px_1px_0_#1a1a1a] ${
                adminClosed
                  ? 'bg-gradient-to-b from-[#8B0000] to-[#4A0000] text-white'
                  : locked
                    ? 'bg-[#000] text-[#D4AF37]'
                    : 'bg-gradient-to-b from-[#222] to-[#111] border-[#D4AF37] text-white'
              }`}
            >
              {adminClosed ? 'CLOSED' : locked ? 'LOCKED' : 'OPEN'}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 pb-28 space-y-6">
      {/* Compact Top Page Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-brand tracking-widest text-[#D4AF37]">
            <Target size={13} />
            <span>Season 5 Pool</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#F6EFE0] leading-tight">
            Predictions
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-[#0b0a0b] border border-[#D4AF37]/40 text-left">
            <p className="text-[9px] uppercase tracking-widest font-bold text-[#D4AF37]/75">
              Prize Pot
            </p>
            <p className="text-sm font-display font-bold text-[#F6EFE0] tabular-nums">
              ${currentPrizePot} / ${prizePotTarget}
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-[#090809] border border-[#D4AF37]/40 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('mine')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'mine'
                  ? 'bg-gradient-to-b from-[#D4AF37] to-[#8B6508] text-black shadow'
                  : 'text-[#C2B29C] hover:text-white'
              }`}
            >
              My Board
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pool')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'pool'
                  ? 'bg-gradient-to-b from-[#D4AF37] to-[#8B6508] text-black shadow'
                  : 'text-[#C2B29C] hover:text-white'
              }`}
            >
              Pool Board ({poolMembers.length})
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'mine' ? (
        <div className="space-y-8">
          {/* Main Big Brother Style Prediction Board */}
          <div className="space-y-8 p-5 sm:p-6 lg:p-10 bg-gradient-to-br from-[#141112] via-[#090809] to-[#090809] border-2 border-[#D4AF37]/70 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.9)] relative overflow-hidden">
            <div className="absolute inset-4 md:inset-6 border border-dashed border-[#D4AF37]/20 rounded-[1.5rem] pointer-events-none z-0" />

            {/* Schedule Banner */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-4 md:p-5 border border-[#D4AF37]/50 rounded-xl text-[10px] md:text-xs relative z-10 shadow-[0_10px_30px_rgba(0,0,0,0.8),inset_0_2px_10px_rgba(212,175,55,0.1)] bg-gradient-to-r from-[#111] to-[#0a0a0a] overflow-hidden">
              <div className="flex items-center gap-3 relative z-10">
                <div className="p-2 rounded-full shadow-[0_5px_15px_rgba(0,0,0,0.6),inset_0_2px_4px_rgba(255,255,255,0.2)] border border-[#D4AF37]/50 bg-gradient-to-b from-[#D4AF37] to-[#8B6508] text-black shrink-0">
                  <Clock size={20} strokeWidth={2.5} />
                </div>
                <div>
                  <span
                    className="font-bold uppercase tracking-widest text-[#D4AF37]/70 block mb-0.5"
                    style={{ fontSize: '9px' }}
                  >
                    Current Phase
                  </span>
                  <span className="font-serif font-black uppercase tracking-widest drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-sm md:text-base text-white">
                    EPISODE {currentEpisode} PICKS
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 font-bold relative z-10">
                {boardSlots.map((slot) => {
                  const open = !isSlotLocked(slot.id);
                  return (
                    <span
                      key={slot.id}
                      className={`px-3 py-1.5 border border-[#D4AF37]/30 rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] flex items-center gap-1.5 ${
                        open
                          ? 'bg-gradient-to-b from-[#222] to-[#111] border-[#D4AF37] text-white'
                          : 'bg-black/50 text-white/35'
                      }`}
                    >
                      {open ? (
                        <Check size={10} className="text-[#D4AF37]" />
                      ) : (
                        <Lock size={10} />
                      )}
                      {slot.chipLabel}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* 5-Card Vertical Slot Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-5 relative z-10">
              {boardSlots.map(renderSlotCard)}
            </div>

            {/* Instructions Bar */}
            <div
              className={`flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 sm:p-5 border-4 transition-all relative z-10 shadow-[0_8px_25px_rgba(0,0,0,0.9)] rounded-xl ${
                activeSlot
                  ? 'bg-gradient-to-b from-[#D4AF37] to-[#8B6508] border-[#D4AF37]/30'
                  : 'bg-[#000] border-[#D4AF37]/30'
              }`}
            >
              <div className="flex items-center gap-4 relative z-10">
                <div
                  className={`w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center shrink-0 border-4 transition-all ${
                    activeSlot
                      ? 'bg-[#000] text-[#D4AF37] border-[#D4AF37]/30 shadow-[4px_4px_0_#Fdfbf7]'
                      : 'bg-[#000] text-white border-[#D4AF37]/30 shadow-[0_4px_15px_rgba(0,0,0,0.8)]'
                  }`}
                >
                  <ChevronRight size={26} strokeWidth={3} />
                </div>
                <div>
                  <p className="text-sm sm:text-base font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase tracking-widest text-white">
                    {activeSlotDef ? `Select ${activeSlotDef.label}` : 'Make Predictions'}
                  </p>
                  <p
                    className={`text-xs font-bold ${
                      activeSlotDef ? 'text-black/85' : 'text-white/60'
                    }`}
                  >
                    {activeSlotDef
                      ? `${activeSlotDef.subtitle} · Tap a player below to fill slot`
                      : `Tap an open slot above to begin · ${filledCount} of ${boardSlots.length} filled`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 self-end md:self-center relative z-10">
                <span
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border ${
                    activeSlot
                      ? 'bg-black text-[#D4AF37] border-black/40'
                      : 'bg-[#111] text-[#D4AF37] border-[#D4AF37]/40'
                  }`}
                >
                  {remainingToCap > 0
                    ? `Ep ${currentEpisode} Reward: +$${currentEpisodeReward}`
                    : `Prize Pot Full ($${prizePotTarget})`}
                </span>
                {activeSlot && (
                  <button
                    type="button"
                    onClick={() => setActiveSlot(null)}
                    className="px-3 py-1.5 rounded-lg bg-black/85 text-white border border-white/25 text-[10px] font-black uppercase tracking-widest hover:bg-black cursor-pointer"
                  >
                    Close
                  </button>
                )}
              </div>
            </div>

            {/* Inline Bottom Available Players Roster Grid (only shown when a slot is active) */}
            {activeSlot && activeSlotDef && !isSlotLocked(activeSlot) && (
              <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-300 relative z-10 bg-[#000] p-5 border border-[#D4AF37]/50 rounded-xl shadow-[0_8px_25px_rgba(0,0,0,0.9)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-4 border-[#D4AF37]/30 pb-3">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h4 className="text-xs font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-white uppercase tracking-widest bg-gradient-to-b from-[#D4AF37] to-[#8B6508] border border-[#D4AF37]/30 rounded-lg px-2.5 py-1 shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
                      Available Players
                    </h4>
                    <span className="text-[10px] text-[#D4AF37] bg-[#0a0a0a] px-2.5 py-1 font-black uppercase tracking-widest border border-[#D4AF37]/30 rounded">
                      Select {activeSlotDef.label}
                    </span>
                  </div>

                  <div className="relative w-full sm:w-56">
                    <Search
                      size={13}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#D4AF37]/75 pointer-events-none"
                    />
                    <input
                      type="text"
                      value={pickerSearch}
                      onChange={(e) => setPickerSearch(e.target.value)}
                      placeholder="Filter players..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#0d0c0d] border border-[#D4AF37]/35 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
                  {filteredRoster.map((hg) => {
                    const usedInSlots = boardSlots.filter(
                      (s) => s.id !== activeSlot && getSlotHgId(s.id) === hg.id
                    );
                    const isUsedElsewhere = usedInSlots.length > 0;
                    const isSelectedForCurrent = getSlotHgId(activeSlot) === hg.id;
                    const isInvalid = activeSlot === 'episodePick' && isEliminatedHg(hg);

                    return (
                      <button
                        key={hg.id}
                        type="button"
                        disabled={isInvalid || isSavingCall}
                        onClick={(e) => handleRosterPlayerClick(hg, e)}
                        className={`relative aspect-square rounded-full transition-all duration-200 group shadow-md text-left ${
                          isSelectedForCurrent ? 'z-10 scale-105 ring-2 ring-emerald-400' : ''
                        } ${
                          !isInvalid
                            ? 'hover:scale-105 hover:z-20 cursor-pointer'
                            : 'opacity-30 grayscale cursor-not-allowed'
                        }`}
                      >
                        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#2a2a2a] via-[#111] to-[#000] border-2 border-[#D4AF37]/50 shadow-[inset_0_4px_10px_rgba(255,255,255,0.1),inset_0_-4px_10px_rgba(0,0,0,0.8)] overflow-hidden">
                          <div
                            className="absolute inset-0 border-[8px] md:border-[10px] border-dashed border-[#D4AF37]/80 group-hover:border-[#D4AF37] mix-blend-overlay rounded-full transition-all duration-500"
                            style={{ transform: isSelectedForCurrent ? 'rotate(15deg)' : '' }}
                          />
                          <div className="absolute inset-[15%] rounded-full border-[2px] border-[#D4AF37]/50 shadow-[0_0_8px_rgba(212,175,55,0.5)] bg-black" />
                        </div>

                        <div className="absolute inset-[16%] rounded-full overflow-hidden border-2 border-[#111] shadow-[inset_0_0_15px_rgba(0,0,0,1)] bg-black group-hover:border-[#D4AF37]/80 transition-colors">
                          <img
                            src={hg.imageUrl}
                            alt={hg.name}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover object-top filter contrast-125 saturate-125 transition-transform duration-500 group-hover:scale-110 relative z-0 ${
                              isSelectedForCurrent ? '' : 'opacity-85 group-hover:opacity-100'
                            } ${isEliminatedHg(hg) ? 'grayscale' : ''}`}
                          />
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/85 to-transparent pt-5 pb-1.5 md:pb-2 z-20 flex justify-center border-t border-[#D4AF37]/30">
                            <p className="text-[9px] md:text-[10px] font-sans font-black text-white uppercase tracking-widest drop-shadow-[0_2px_4px_rgba(0,0,0,1)] text-center w-full px-1 truncate">
                              {hg.name.split(' ')[0]}
                            </p>
                          </div>
                        </div>

                        {isUsedElsewhere && !isSelectedForCurrent && (
                          <div className="absolute top-[4%] right-[4%] z-30 transform translate-x-1 -translate-y-1">
                            <div className="bg-gradient-to-b from-[#8B0000] to-[#4A0000] text-white text-[10px] md:text-[11px] font-black w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded-full border-2 border-[#D4AF37] shadow-[0_4px_10px_rgba(0,0,0,0.8)]">
                              x{usedInSlots.length}
                            </div>
                          </div>
                        )}

                        {isSelectedForCurrent && (
                          <div className="absolute top-[4%] right-[4%] z-30 transform translate-x-1 -translate-y-1">
                            <div className="bg-gradient-to-b from-[#06D6A0] to-[#04916c] text-black w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded-full border-2 border-black shadow-md">
                              <Check size={14} strokeWidth={4} />
                            </div>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Prop Bets (Original CustomPredictionBoard Design) */}
          {customPredictions.length > 0 && (
            <div className="rounded-2xl bg-gradient-to-br from-[#111] to-[#0a0a0a] border-[2px] border-[#D4AF37]/50 shadow-[0_10px_30px_rgba(0,0,0,0.9),inset_0_2px_15px_rgba(212,175,55,0.1)] p-6">
              <h3 className="text-xl font-serif font-black text-white uppercase tracking-wider mb-6 flex items-center gap-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                <HelpCircle className="text-[#D4AF37]" strokeWidth={2} /> Prop Bets
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {customPredictions.map((pred) => {
                  const userSelection = user.customPredictions?.[pred.id];
                  const isResolved = Boolean(pred.resultId);
                  const isCorrect = isResolved && userSelection === pred.resultId;

                  return (
                    <div
                      key={pred.id}
                      className="bg-gradient-to-br from-[#222] to-[#111] border border-[#D4AF37]/30 rounded-xl p-4 relative overflow-hidden shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)]"
                    >
                      {!pred.isOpen && !isResolved && (
                        <div className="absolute top-0 right-0 bg-[#8B0000] border-l border-b border-[#E84855]/50 text-white text-[10px] font-bold uppercase px-3 py-1 rounded-bl-lg flex items-center gap-1 shadow-[0_2px_5px_rgba(0,0,0,0.5)]">
                          <Lock size={10} /> Bets Closed
                        </div>
                      )}
                      {isResolved && (
                        <div
                          className={`absolute top-0 right-0 text-[10px] font-bold uppercase px-3 py-1 rounded-bl-lg flex items-center gap-1 shadow-[0_2px_5px_rgba(0,0,0,0.5)] ${
                            isCorrect
                              ? 'bg-gradient-to-b from-[#D4AF37] to-[#8B6508] border-l border-b border-[#FFD700] text-black'
                              : 'bg-gradient-to-b from-[#222] to-[#111] border-l border-b border-stone-800 text-white'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 size={10} strokeWidth={3} /> +{pred.points} PTS
                            </>
                          ) : (
                            'Settled'
                          )}
                        </div>
                      )}

                      <h4 className="text-white font-serif font-black text-lg mb-1 pr-20 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                        {pred.title}
                      </h4>
                      {pred.description && (
                        <p className="text-[#D4AF37]/70 font-sans text-xs mb-3 font-medium">
                          {pred.description}
                        </p>
                      )}

                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest bg-black/50 border border-[#D4AF37]/30 px-2 py-1 rounded shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                          Points: {pred.points}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {pred.options.map((opt) => {
                          const isSelected = userSelection === opt.id;
                          const isWinningOption = isResolved && pred.resultId === opt.id;

                          let btnClass =
                            'w-full text-left p-3 rounded-lg border transition-all duration-200 text-sm font-bold flex justify-between items-center ';

                          if (isResolved) {
                            if (isWinningOption) {
                              btnClass +=
                                'bg-gradient-to-b from-[#D4AF37]/20 to-transparent border-[#D4AF37] text-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.2)]';
                            } else if (isSelected) {
                              btnClass += 'bg-[#8B0000]/20 border-[#E84855] text-[#E84855] opacity-70';
                            } else {
                              btnClass += 'bg-black/50 border-stone-800 text-stone-500 opacity-50';
                            }
                          } else if (!pred.isOpen) {
                            if (isSelected) {
                              btnClass +=
                                'bg-gradient-to-b from-[#222] to-[#111] border-[#D4AF37]/50 text-[#D4AF37]';
                            } else {
                              btnClass += 'bg-black/50 border-stone-800 text-stone-500 opacity-50';
                            }
                          } else if (isSelected) {
                            btnClass +=
                              'bg-gradient-to-b from-[#333] to-[#222] border-[#D4AF37] text-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.2)] cursor-pointer';
                          } else {
                            btnClass +=
                              'bg-[#0b0a0b] border-[#D4AF37]/25 text-gray-200 hover:border-[#D4AF37]/80 hover:bg-[#161314] cursor-pointer';
                          }

                          return (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={!pred.isOpen || isResolved}
                              onClick={() => handleSelectCustomOption(pred.id, opt.id)}
                              className={btnClass}
                            >
                              <span>{opt.label}</span>
                              {isSelected && (
                                <CheckCircle2
                                  size={16}
                                  className={
                                    isResolved
                                      ? isCorrect
                                        ? 'text-[#D4AF37]'
                                        : 'text-[#E84855]'
                                      : 'text-[#D4AF37]'
                                  }
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Settled Episodes Log */}
          {episodeHistory.length > 0 && (
            <div className="rounded-2xl bg-gradient-to-br from-[#111] to-[#0a0a0a] border-[2px] border-[#D4AF37]/40 shadow-[0_10px_30px_rgba(0,0,0,0.85)] p-6 space-y-4">
              <h3 className="text-lg font-serif font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Trophy size={18} className="text-[#D4AF37]" /> Settled Episodes
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[...episodeHistory].reverse().map((round) => (
                  <div
                    key={round.episode}
                    className="px-4 py-3 rounded-xl bg-[#0a090a] border border-[#D4AF37]/25 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-serif font-black text-sm text-white">
                        Episode {round.episode}
                      </p>
                      <p className="text-[11px] text-white/60 truncate">
                        {round.selectedNames.join(', ')}
                        {round.winnerUsernames.length > 0
                          ? ` · Called by ${round.winnerUsernames.join(', ')}`
                          : ' · No winners'}
                      </p>
                    </div>
                    <span
                      className={`font-black tabular-nums shrink-0 ${
                        round.earnedAmount > 0 ? 'text-[#D4AF37]' : 'text-white/40'
                      }`}
                    >
                      {round.earnedAmount > 0 ? `+$${round.earnedAmount}` : '$0'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Pool Board Tab */
        <div className="space-y-6 p-5 sm:p-6 lg:p-8 bg-gradient-to-br from-[#141112] via-[#090809] to-[#090809] border-2 border-[#D4AF37]/70 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.9)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D4AF37]/25 pb-4">
            <div>
              <h2 className="text-xl font-serif font-black text-white uppercase tracking-wider">
                Pool Board
              </h2>
              <p className="text-xs text-white/60 mt-0.5">
                Compare Episode {currentEpisode} and Season Calls across the pool.
              </p>
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37] bg-black px-3 py-1.5 rounded-lg border border-[#D4AF37]/35 self-start">
              {poolMembers.length} Players
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {poolMembers.map((member) => {
              const epPick = currentEpPicksMap[member.id];
              const epHg = epPick
                ? houseguests.find((h) => h.id === epPick.houseguestId)
                : undefined;
              const calls = member.seasonCalls || {};

              return (
                <div
                  key={member.id}
                  className={`rounded-xl border p-4 space-y-3 ${
                    member.id === user.id
                      ? 'bg-[#17120d] border-[#D4AF37]'
                      : 'bg-[#0c0b0c] border-[#D4AF37]/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#D4AF37]/60 bg-black shrink-0">
                        <AvatarDisplay user={member} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-serif font-black text-white truncate">
                          {member.username}
                          {member.id === user.id && (
                            <span className="ml-2 text-[10px] font-sans uppercase tracking-wider text-[#D4AF37]">
                              You
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-white/60 truncate">
                          Ep {currentEpisode}:{' '}
                          <span className="text-[#D4AF37] font-semibold">
                            {epHg?.name || epPick?.houseguestName || 'Open'}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#D4AF37]/20">
                    {seasonCallSlots.map((def) => {
                      const hgId = calls[def.id];
                      const hg = hgId ? houseguests.find((h) => h.id === hgId) : undefined;
                      return (
                        <button
                          key={def.id}
                          type="button"
                          disabled={!hg}
                          onClick={() => hg && onInspectHouseguest(hg)}
                          className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-left min-w-0 transition-colors ${
                            hg
                              ? 'bg-[#070607] border-[#D4AF37]/30 hover:border-[#D4AF37] cursor-pointer'
                              : 'bg-[#070607]/45 border-white/10 cursor-default'
                          }`}
                        >
                          {hg && (
                            <img
                              src={hg.imageUrl}
                              alt={hg.name}
                              referrerPolicy="no-referrer"
                              className="w-7 h-7 rounded object-cover object-top shrink-0 border border-[#D4AF37]/40"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-[9px] uppercase tracking-wider text-[#D4AF37]/70 truncate">
                              {def.label}
                            </p>
                            <p className="text-[11px] font-bold text-white truncate">
                              {hg ? hg.name.split(' ')[0] : 'Open'}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
