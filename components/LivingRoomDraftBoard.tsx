import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Houseguest, UserProfile } from '../types';
import { Lock, Unlock, X, Check, Dices, ArrowLeftRight } from 'lucide-react';
import { ManorTartanStrip, TraitorsDaggerCrest } from './TraitorsCrestGraphics';

interface Props {
    user: UserProfile;
    houseguests: Houseguest[];
    allUsers?: UserProfile[];
    onUpdateUser: (user: UserProfile) => void;
    onAutoPick?: () => Promise<void> | void;
    isAutoPicking?: boolean;
    onSwapPlayer?: (fromId: string, toId: string) => Promise<void> | void;
    isSwappingPlayer?: boolean;
    isSwapEnabled?: boolean;
    isDraftLocked?: boolean;
    isGlobalDraftLocked?: boolean;
    onToggleGlobalDraftLock?: () => void;
    onInspectHouseguest?: (hg: Houseguest) => void;
}

export const LivingRoomDraftBoard: React.FC<Props> = ({
    user,
    houseguests,
    allUsers = [],
    onUpdateUser,
    onAutoPick,
    isAutoPicking = false,
    onSwapPlayer,
    isSwappingPlayer = false,
    isSwapEnabled = false,
    isDraftLocked: isDraftLockedProp,
    isGlobalDraftLocked = false,
    onToggleGlobalDraftLock,
    onInspectHouseguest
}) => {
    const [selectedSlot, setSelectedSlot] = useState<0 | 1 | null>(null);
    const [showConfirmLock, setShowConfirmLock] = useState(false);
    const [swapSourceHg, setSwapSourceHg] = useState<Houseguest | null>(null);
    const [pendingSwapTargetHg, setPendingSwapTargetHg] = useState<Houseguest | null>(null);

    const activeHouseguests = useMemo(
        () => houseguests.filter(h => h.status === 'active'),
        [houseguests]
    );

    const getOwner = (hgId: string) =>
        allUsers.find(
            u =>
                u.id !== user.id &&
                u.role !== 'admin' &&
                !u.isDemo &&
                !u.isBanned &&
                Array.isArray(u.draftedTeamIds) &&
                u.draftedTeamIds.includes(hgId)
        );

    const draftedIds = (user.draftedTeamIds || []).filter(Boolean);
    const draftedPicks = draftedIds
        .map(id => houseguests.find(h => h.id === id))
        .filter((h): h is Houseguest => Boolean(h));

    const femalePicks = draftedPicks.filter(h => h.gender === 'female');
    const malePicks = draftedPicks.filter(h => h.gender === 'male');

    const availableFemales = useMemo(
        () =>
            houseguests.filter(
                h =>
                    h.gender === 'female' &&
                    (h.status === 'active' || draftedIds.includes(h.id)) &&
                    (user.role === 'admin' || !getOwner(h.id))
            ),
        [houseguests, draftedIds, allUsers, user.id, user.role]
    );

    const availableMales = useMemo(
        () =>
            houseguests.filter(
                h =>
                    h.gender === 'male' &&
                    (h.status === 'active' || draftedIds.includes(h.id)) &&
                    (user.role === 'admin' || !getOwner(h.id))
            ),
        [houseguests, draftedIds, allUsers, user.id, user.role]
    );

    const noMalesLeft = availableMales.length === 0;
    const noFemalesLeft = availableFemales.length === 0;

    let slot0Pick: Houseguest | undefined;
    let slot1Pick: Houseguest | undefined;
    if (femalePicks.length >= 2) {
        slot0Pick = femalePicks[0];
        slot1Pick = femalePicks[1];
    } else if (malePicks.length >= 2) {
        slot0Pick = malePicks[1];
        slot1Pick = malePicks[0];
    } else {
        slot0Pick = femalePicks[0];
        slot1Pick = malePicks[0];
    }

    const slot0TakenBy = slot0Pick && user.role !== 'admin' ? getOwner(slot0Pick.id) : undefined;
    const slot1TakenBy = slot1Pick && user.role !== 'admin' ? getOwner(slot1Pick.id) : undefined;

    const totalAvailableCount = availableFemales.length + availableMales.length;
    const requiredTotal = Math.min(2, totalAvailableCount);
    const picksSatisfied =
        noMalesLeft || noFemalesLeft
            ? draftedPicks.length >= requiredTotal && requiredTotal > 0
            : !!slot0Pick && !!slot1Pick;

    const isReadyToLock = picksSatisfied && !slot0TakenBy && !slot1TakenBy;
    const isLocked = isDraftLockedProp !== undefined ? isDraftLockedProp : user.isDraftLocked;

    const hasUsedSwap = Boolean(user.hasUsedDraftSwap || user.draftSwapRecord);
    const canUseSwap = Boolean(
        onSwapPlayer &&
            isLocked &&
            draftedPicks.length > 0 &&
            isSwapEnabled &&
            !hasUsedSwap
    );

    const swapTargetConfig = useMemo(() => {
        if (!swapSourceHg) {
            return { candidates: [] as Houseguest[], targetGender: null as 'female' | 'male' | null, isFallback: false };
        }
        const keptPicks = draftedPicks.filter((h) => h.id !== swapSourceHg.id);
        const keptFemales = keptPicks.filter((h) => h.gender === 'female').length;
        const keptMales = keptPicks.filter((h) => h.gender === 'male').length;

        const isExempt = user.role === 'admin' || user.isDemo;
        const openActive = activeHouseguests.filter(
            (h) => !draftedIds.includes(h.id) && (isExempt || !getOwner(h.id))
        );
        const openActiveFemales = openActive.filter((h) => h.gender === 'female');
        const openActiveMales = openActive.filter((h) => h.gender === 'male');

        let targetGender: 'female' | 'male' | null = null;
        let isFallback = false;

        if (keptFemales >= 1 && keptMales === 0) {
            if (openActiveMales.length > 0) {
                targetGender = 'male';
            } else {
                targetGender = 'female';
                isFallback = true;
            }
        } else if (keptMales >= 1 && keptFemales === 0) {
            if (openActiveFemales.length > 0) {
                targetGender = 'female';
            } else {
                targetGender = 'male';
                isFallback = true;
            }
        }

        const candidates = targetGender
            ? activeHouseguests.filter(
                  (h) => h.gender === targetGender && !draftedIds.includes(h.id)
              )
            : activeHouseguests.filter((h) => !draftedIds.includes(h.id));

        return { candidates, targetGender, isFallback };
    }, [swapSourceHg, draftedPicks, activeHouseguests, draftedIds, allUsers, user.id, user.role, user.isDemo]);

    const handleConfirmSwap = async () => {
        if (!onSwapPlayer || !swapSourceHg || !pendingSwapTargetHg || isSwappingPlayer) return;
        await onSwapPlayer(swapSourceHg.id, pendingSwapTargetHg.id);
        setPendingSwapTargetHg(null);
        setSwapSourceHg(null);
    };

    const handleSelectHouseguest = (hg: Houseguest) => {
        if (isLocked || selectedSlot === null) return;

        const targetGender: 'female' | 'male' =
            selectedSlot === 0
                ? noFemalesLeft
                    ? 'male'
                    : 'female'
                : noMalesLeft
                    ? 'female'
                    : 'male';
        if (hg.gender !== targetGender) return;

        if (user.role !== 'admin' && !user.isDemo && getOwner(hg.id)) {
            return;
        }

        const otherSlotPick = selectedSlot === 0 ? slot1Pick : slot0Pick;
        if (otherSlotPick?.id === hg.id) return;

        const nextIds =
            selectedSlot === 0
                ? [hg.id, otherSlotPick?.id].filter((id): id is string => Boolean(id))
                : [otherSlotPick?.id, hg.id].filter((id): id is string => Boolean(id));

        onUpdateUser({
            ...user,
            draftedTeamIds: nextIds,
            winnerPickId: null
        });

        setSelectedSlot(null);
    };

    const handleRemoveAssignment = (slotIdx: 0 | 1, e: React.MouseEvent) => {
        e.stopPropagation();
        if (isLocked) return;

        const removeId = slotIdx === 0 ? slot0Pick?.id : slot1Pick?.id;
        const nextIds = draftedIds.filter(id => id !== removeId);

        onUpdateUser({
            ...user,
            draftedTeamIds: nextIds,
            winnerPickId: null
        });
    };

    const handleLockPicks = () => {
        if (!isReadyToLock) return;
        onUpdateUser({
            ...user,
            draftedTeamIds: draftedPicks.map(h => h.id),
            winnerPickId: null,
            isDraftLocked: true
        });
        setShowConfirmLock(false);
    };

    const HangingPortraitSlot = ({
        title,
        subtitle,
        hg,
        slotIdx,
        isFallbackSlot
    }: {
        title: string;
        subtitle: string;
        hg?: Houseguest;
        slotIdx: 0 | 1;
        isFallbackSlot: boolean;
    }) => {
        const isSelected = selectedSlot === slotIdx;
        const isBanished = hg && (hg.status === 'banished' || hg.status === 'jury');
        const isMurdered = hg && (hg.status === 'murdered' || hg.status === 'evicted');
        const isEliminated = !!isBanished || !!isMurdered;

        return (
            <div className="flex flex-col items-center w-full">
                {hg ? (
                    <>
                        {/* Framed Portrait */}
                        <div
                            onClick={() => !isLocked && setSelectedSlot(slotIdx)}
                            className={`group relative w-full manor-gilded-frame transition-all duration-200 ${
                                isLocked ? 'cursor-default' : 'cursor-pointer hover:-translate-y-0.5 active:scale-[0.99]'
                            } ${isSelected ? 'manor-gilded-frame-highlight' : ''}`}
                        >
                            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#100A08]">
                                <img
                                    src={hg.imageUrl}
                                    alt={hg.name}
                                    referrerPolicy="no-referrer"
                                    className={`w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500 ${
                                        isEliminated ? 'grayscale sepia-[0.35] opacity-55' : ''
                                    }`}
                                />

                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/35"
                                />

                                {/* Top Label & Controls */}
                                <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1 z-20">
                                    <span
                                        className={`px-2 py-0.5 rounded-[2px] text-[10px] font-semibold uppercase tracking-wider ${
                                            hg.gender === 'female'
                                                ? 'bg-[#7D1922] border border-[#A83842]/70 text-[#F6EFE0]'
                                                : 'bg-[#17110C]/92 border border-[#7C6030] text-[#E5C576]'
                                        }`}
                                    >
                                        <span className="sm:hidden">{hg.gender === 'female' ? 'F' : 'M'}</span>
                                        <span className="hidden sm:inline">{hg.gender === 'female' ? 'Female' : 'Male'}</span>
                                    </span>

                                    <div className="flex items-center gap-1">
                                        {onInspectHouseguest && (
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onInspectHouseguest(hg);
                                                }}
                                                className="px-2 py-0.5 rounded-[2px] bg-[#140E0A]/90 border border-[#6E5429] text-[#F6EFE0] hover:border-[#C9A44C] hover:text-[#E6C77A] text-[10px] font-semibold uppercase tracking-wider transition-colors"
                                            >
                                                Bio
                                            </button>
                                        )}
                                        {!isLocked && (
                                            <button
                                                type="button"
                                                onClick={(e) => handleRemoveAssignment(slotIdx, e)}
                                                aria-label={`Remove ${title}`}
                                                className="p-1 rounded-[2px] bg-[#140E0A]/90 border border-[#6E5429] text-[#F6EFE0] hover:bg-[#7D1922] hover:border-[#B53D47] transition-colors"
                                            >
                                                <X size={12} />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Elimination / Winner Seal */}
                                {isBanished && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 pointer-events-none">
                                        <span className="-rotate-6 px-3.5 py-1.5 border border-[#C9A44C] bg-[#140E0A]/95 text-[#E8C97B] text-xs font-semibold uppercase tracking-wider flex flex-col items-center leading-tight">
                                            <span>Banished</span>
                                            {hg.eliminatedEpisode && (
                                                <span className="text-[10px] text-[#F6EFE0] mt-0.5 font-medium">
                                                    Ep {hg.eliminatedEpisode}
                                                </span>
                                            )}
                                        </span>
                                    </div>
                                )}
                                {isMurdered && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 pointer-events-none">
                                        <span className="-rotate-6 px-3.5 py-1.5 border border-[#B53D47] bg-[#7A141D]/95 text-[#F6EFE0] text-xs font-semibold uppercase tracking-wider flex flex-col items-center leading-tight">
                                            <span>Murdered</span>
                                            {hg.eliminatedEpisode && (
                                                <span className="text-[10px] text-[#F2DC9B] mt-0.5 font-medium">
                                                    Ep {hg.eliminatedEpisode}
                                                </span>
                                            )}
                                        </span>
                                    </div>
                                )}
                                {hg.status === 'winner' && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/25 pointer-events-none">
                                        <span className="px-3.5 py-1.5 manor-gold-button text-xs font-semibold uppercase tracking-wider">
                                            Winner
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Clean Flat Nameplate Below Frame */}
                        <div
                            onClick={() => !isLocked && setSelectedSlot(slotIdx)}
                            className={`mt-2.5 w-full rounded-[3px] bg-[#16100C] border border-[#3E2E1D] px-3.5 py-2.5 text-center transition-colors ${
                                isLocked ? 'cursor-default' : 'cursor-pointer hover:border-[#C9A44C]'
                            }`}
                        >
                            <div className="space-y-1">
                                <h4 className="text-sm sm:text-[15px] font-semibold text-[#F6EFE0] leading-tight truncate">
                                    {hg.name}
                                </h4>
                                <div className="flex items-center justify-center gap-1.5 flex-wrap text-[11px]">
                                    <span
                                        className={`truncate ${
                                            isMurdered
                                                ? 'text-[#E3757E] font-medium'
                                                : isBanished
                                                    ? 'text-[#E0BE6B] font-medium'
                                                    : 'text-[#B8A68E]'
                                        }`}
                                    >
                                        {isEliminated
                                            ? `${isBanished ? 'Banished' : 'Murdered'}${hg.eliminatedEpisode ? ` · Ep ${hg.eliminatedEpisode}` : ''}`
                                            : hg.archetype}
                                    </span>
                                    {hg.gameRole === 'traitor' && (
                                        <span className="px-1.5 py-0.5 rounded-[2px] bg-[#7D1922] text-[#F6EFE0] text-[10px] font-semibold uppercase tracking-wider">
                                            Traitor
                                        </span>
                                    )}
                                    {hg.gameRole === 'recruited_traitor' && (
                                        <span className="px-1.5 py-0.5 rounded-[2px] bg-[#66121A] border border-[#C9A44C]/70 text-[#F3DC99] text-[10px] font-semibold uppercase tracking-wider">
                                            Recruited
                                        </span>
                                    )}
                                    {hg.gameRole === 'faithful' && (
                                        <span className="px-1.5 py-0.5 rounded-[2px] bg-[#183022] border border-[#47825F] text-[#A2DBB8] text-[10px] font-semibold uppercase tracking-wider">
                                            Faithful
                                        </span>
                                    )}
                                </div>
                            </div>

                            {canUseSwap && (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setPendingSwapTargetHg(null);
                                        setSwapSourceHg(hg);
                                    }}
                                    data-testid={`swap_slot_${slotIdx}_button`}
                                    className={`mt-2.5 w-full py-1.5 px-2.5 rounded-[2px] text-[11px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                        isEliminated
                                            ? 'manor-wax-seal text-[#F6EFE0] hover:brightness-115'
                                            : 'manor-brass-plaque text-[#E4C26F] hover:border-[#D8B45E] hover:text-[#F6EFE0]'
                                    }`}
                                >
                                    <ArrowLeftRight size={12} />
                                    <span>{isEliminated ? 'Swap Out' : 'Swap Player'}</span>
                                </button>
                            )}
                        </div>
                    </>
                ) : (
                    /* Clean Recessed Architectural Draft Slot */
                    <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => !isLocked && setSelectedSlot(slotIdx)}
                        className={`group w-full aspect-[4/5] rounded-[3px] border border-dashed bg-[#130D0A] flex flex-col items-center justify-center p-4 sm:p-6 text-center transition-all duration-200 ${
                            isSelected
                                ? 'border-[#C9A44C] bg-[#1A120D]'
                                : isLocked
                                    ? 'border-[#332518] cursor-default opacity-80'
                                    : 'border-[#523E25] hover:border-[#C9A44C] hover:bg-[#18110C] active:scale-[0.99] cursor-pointer'
                        }`}
                    >
                        <TraitorsDaggerCrest className="w-8 h-8 opacity-45 group-hover:opacity-75 transition-opacity mb-3" />
                        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9E8B72] mb-1.5">
                            {isFallbackSlot
                                ? 'Open Fallback'
                                : slotIdx === 0
                                    ? 'Female Spot'
                                    : 'Male Spot'}
                        </span>
                        <h4 className="text-xl sm:text-2xl font-display font-bold text-[#F6EFE0] leading-tight">
                            {title}
                        </h4>
                        <p className="text-xs text-[#9C8B76] mt-1.5">
                            {isLocked ? 'Locked' : subtitle}
                        </p>
                        {!isLocked && (
                            <span className="mt-5 px-4 py-2 rounded-[3px] manor-gold-button text-[11px] font-semibold uppercase tracking-[0.12em]">
                                Choose
                            </span>
                        )}
                    </button>
                )}
            </div>
        );
    };

    const modalTargetGender: 'female' | 'male' | null =
        selectedSlot === null
            ? null
            : selectedSlot === 0
                ? noFemalesLeft
                    ? 'male'
                    : 'female'
                : noMalesLeft
                    ? 'female'
                    : 'male';

    const modalIsFallback =
        (selectedSlot === 0 && noFemalesLeft) || (selectedSlot === 1 && noMalesLeft);

    const filteredCandidates = useMemo(() => {
        if (!modalTargetGender) return [];
        return activeHouseguests.filter(h => h.gender === modalTargetGender);
    }, [activeHouseguests, modalTargetGender]);

    const takenCount = useMemo(() => {
        return activeHouseguests.filter(hg => !!getOwner(hg.id)).length;
    }, [activeHouseguests, allUsers, user.id]);

    return (
        <section
            id="draft-board"
            className="relative w-full rounded-[4px] overflow-hidden border border-[#523C22] shadow-[0_22px_50px_rgba(0,0,0,0.8)] scroll-mt-24"
        >
            {/* Burgundy Damask & Oak Wall Backdrop */}
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-cover bg-center opacity-45"
                style={{ backgroundImage: "url('/assets/manor_gallery_wall.jpg')" }}
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#170C0C]/78 via-[#140A0A]/82 to-[#0F0908]/95"
            />
            <div className="relative z-20">
                <ManorTartanStrip />
            </div>

            <div className="relative z-10 p-5 sm:p-7 space-y-6">
                {/* Manor Mantle Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#523C22]/80 pb-4">
                    <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                            <TraitorsDaggerCrest className="w-6 h-6 shrink-0" />
                            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#F6EFE0] leading-tight">
                                Your Draft
                            </h2>
                            {isGlobalDraftLocked && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] manor-wax-seal text-[#F6EFE0] text-[10px] font-semibold uppercase tracking-wider">
                                    <Lock size={10} />
                                    <span>Draft Locked</span>
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-[#B8A68E] mt-1 tabular-nums">
                            {isGlobalDraftLocked && user.role !== 'admin' && isLocked
                                ? 'Draft is locked by the host'
                                : `${activeHouseguests.length - takenCount} of ${activeHouseguests.length} players open`}
                            {isLocked && draftedPicks.length > 0 && (hasUsedSwap || isSwapEnabled) && (
                                <span className="text-[#D8B45E]">
                                    {' · '}
                                    {hasUsedSwap
                                        ? `Swap used${user.draftSwapRecord?.toName ? ` (${user.draftSwapRecord.fromName || 'Out'} → ${user.draftSwapRecord.toName})` : ''}`
                                        : '1 season swap available'}
                                </span>
                            )}
                        </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap shrink-0">
                        {user.role === 'admin' && onToggleGlobalDraftLock && (
                            <button
                                type="button"
                                onClick={onToggleGlobalDraftLock}
                                className={`px-3.5 py-2 rounded-[3px] text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 ${
                                    isGlobalDraftLocked
                                        ? 'manor-wax-seal text-[#F6EFE0] hover:brightness-115'
                                        : 'manor-brass-plaque text-[#E4C26F] hover:border-[#D8B45E] hover:text-[#F6E2A8]'
                                }`}
                            >
                                {isGlobalDraftLocked ? <Unlock size={12} /> : <Lock size={12} />}
                                <span>{isGlobalDraftLocked ? 'Unlock Draft' : 'Lock Draft'}</span>
                            </button>
                        )}

                        {canUseSwap && (
                            <button
                                type="button"
                                onClick={() => {
                                    const eliminatedPick = draftedPicks.find((h) => h.status !== 'active');
                                    setPendingSwapTargetHg(null);
                                    setSwapSourceHg(eliminatedPick || slot0Pick || draftedPicks[0]);
                                }}
                                data-testid="season_swap_button"
                                className="px-3.5 py-2 rounded-[3px] manor-gold-button text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <ArrowLeftRight size={13} />
                                <span>Swap 1 Player</span>
                            </button>
                        )}

                        {!isLocked && onAutoPick && (
                            <button
                                type="button"
                                onClick={onAutoPick}
                                disabled={
                                    isAutoPicking ||
                                    (user.role !== 'admin'
                                        ? activeHouseguests.length -
                                              takenCount -
                                              draftedPicks.filter((h) => h.status === 'active').length <=
                                          0
                                        : activeHouseguests.length === 0)
                                }
                                data-testid="auto_pick_draft_button"
                                className="px-3.5 py-2 rounded-[3px] manor-brass-plaque text-[#E4C26F] hover:border-[#D8B45E] hover:text-[#F6E2A8] text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                            >
                                <Dices size={13} className={isAutoPicking ? 'animate-spin' : ''} />
                                <span>{isAutoPicking ? 'Picking...' : 'Auto Pick'}</span>
                            </button>
                        )}

                        {isLocked ? (
                            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[3px] manor-wax-seal text-[#F6EFE0] text-xs font-semibold tracking-wide">
                                <Lock size={12} />
                                <span>{isGlobalDraftLocked && !user.isDraftLocked ? 'Draft Locked' : 'Locked'}</span>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setShowConfirmLock(true)}
                                disabled={!isReadyToLock}
                                className={`px-4 py-2 rounded-[3px] text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 ${
                                    isReadyToLock
                                        ? 'manor-wax-seal text-[#F6EFE0] hover:brightness-115 cursor-pointer'
                                        : 'bg-[#1A120E]/85 text-[#9C8B76] border border-[#3E2E1C] cursor-not-allowed'
                                }`}
                            >
                                <Check size={13} />
                                <span>{isReadyToLock ? 'Lock Picks' : 'Pick Both'}</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Two Hanging Gilded Frames */}
                <div className="grid grid-cols-2 gap-4 sm:gap-7 w-full pt-1">
                    <HangingPortraitSlot
                        slotIdx={0}
                        isFallbackSlot={noFemalesLeft && !noMalesLeft}
                        title={noFemalesLeft && !noMalesLeft ? '2nd Pick' : 'Female Pick'}
                        subtitle={noFemalesLeft && !noMalesLeft ? 'No females left · pick male' : 'Not picked'}
                        hg={slot0Pick}
                    />
                    <HangingPortraitSlot
                        slotIdx={1}
                        isFallbackSlot={noMalesLeft && !noFemalesLeft}
                        title={noMalesLeft && !noFemalesLeft ? '2nd Pick' : 'Male Pick'}
                        subtitle={noMalesLeft && !noFemalesLeft ? 'No males left · pick female' : 'Not picked'}
                        hg={slot1Pick}
                    />
                </div>
            </div>

            {/* Player Selection Drawer */}
            <AnimatePresence>
                {selectedSlot !== null && !isLocked && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedSlot(null)}
                            className="fixed inset-0 bg-black/84 z-[60]"
                        />
                        <motion.div
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
                            className="fixed inset-x-0 bottom-0 h-[85vh] bg-[#130C0A] border-t-2 border-[#8F6E32] z-[70] flex flex-col p-5 sm:p-8 shadow-[0_-24px_60px_rgba(0,0,0,0.9)]"
                        >
                            <div className="max-w-[1160px] mx-auto w-full h-full flex flex-col">
                                <div className="flex justify-between items-start mb-6 border-b border-[#44311C] pb-5">
                                    <div>
                                        <span className="text-[10px] font-brand text-[#D4AF5A]">
                                            {modalIsFallback
                                                ? `Fallback Open · ${modalTargetGender === 'female' ? 'Female Cast' : 'Male Cast'}`
                                                : modalTargetGender === 'female'
                                                    ? 'Female Cast'
                                                    : 'Male Cast'}
                                        </span>
                                        <h3 className="text-2xl sm:text-3xl font-display font-bold text-[#F3EAD8] mt-1">
                                            {modalIsFallback
                                                ? 'Choose Your 2nd Player'
                                                : `Choose Your ${modalTargetGender === 'female' ? 'Female' : 'Male'} Player`}
                                        </h3>
                                        <p className="text-xs sm:text-sm text-[#B5A38A] mt-1">
                                            {modalIsFallback
                                                ? `No open ${modalTargetGender === 'female' ? 'male' : 'female'} players remain, so this spot unlocked to pick another ${modalTargetGender === 'female' ? 'female' : 'male'} player.`
                                                : 'Select an open player below. Players already claimed by another member are locked.'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setSelectedSlot(null)}
                                        aria-label="Close player picker"
                                        className="p-2 rounded-[2px] manor-brass-plaque text-[#D4AF5A] hover:text-[#F3EAD8] transition-colors"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>

                                <div className="flex-1 overflow-y-auto pb-8 custom-scrollbar">
                                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                                        {filteredCandidates.map(hg => {
                                            const owner = user.role !== 'admin' ? getOwner(hg.id) : undefined;
                                            const isInThisSlot =
                                                (selectedSlot === 0 && slot0Pick?.id === hg.id) ||
                                                (selectedSlot === 1 && slot1Pick?.id === hg.id);
                                            const isInOtherSlot =
                                                (selectedSlot === 0 && slot1Pick?.id === hg.id) ||
                                                (selectedSlot === 1 && slot0Pick?.id === hg.id);
                                            const isAvailable = (!owner && !isInOtherSlot) || isInThisSlot;

                                            return (
                                                <div
                                                    key={hg.id}
                                                    onClick={() => isAvailable && handleSelectHouseguest(hg)}
                                                    className={`group flex flex-col items-center transition-transform duration-200 ${
                                                        !isAvailable
                                                            ? 'cursor-not-allowed'
                                                            : 'hover:-translate-y-0.5 cursor-pointer'
                                                    }`}
                                                >
                                                    <div
                                                        className={`w-full manor-gilded-frame-sm ${
                                                            !isAvailable
                                                                ? 'manor-gilded-frame-dim opacity-70'
                                                                : isInThisSlot
                                                                    ? 'manor-gilded-frame-highlight'
                                                                    : ''
                                                        }`}
                                                    >
                                                        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#0E0908]">
                                                            <img
                                                                src={hg.imageUrl}
                                                                referrerPolicy="no-referrer"
                                                                className={`w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] ${
                                                                    !isAvailable ? 'grayscale opacity-65' : ''
                                                                }`}
                                                                alt={hg.name}
                                                            />

                                                            <div
                                                                aria-hidden="true"
                                                                className="pointer-events-none absolute inset-0 shadow-[inset_0_0_14px_rgba(0,0,0,0.82)]"
                                                            />

                                                            {onInspectHouseguest && (
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        onInspectHouseguest(hg);
                                                                    }}
                                                                    className="absolute top-2 left-2 z-20 px-2 py-0.5 rounded-[2px] bg-[#140E0A]/90 border border-[#7A5E2E] text-[#F3EAD8] hover:border-[#E6C77A] hover:text-[#E6C77A] text-[10px] font-medium uppercase tracking-wider"
                                                                >
                                                                    Bio
                                                                </button>
                                                            )}

                                                            {!isAvailable && owner && (
                                                                <div className="absolute inset-0 flex items-center justify-center bg-black/65 p-3 text-center">
                                                                    <span className="px-2.5 py-1 bg-[#140D0A] border border-[#8B1A24] text-[#F3EAD8] font-medium text-[11px] rounded-[2px] flex items-center gap-1.5">
                                                                        <Lock size={11} className="text-[#E3757E]" />
                                                                        Taken by {owner.username}
                                                                    </span>
                                                                </div>
                                                            )}

                                                            {!isAvailable && !owner && (
                                                                <div className="absolute inset-0 flex items-center justify-center bg-black/55 p-3 text-center">
                                                                    <span className="px-2.5 py-1 bg-[#140D0A] border border-[#9C7A38] text-[#E6C77A] font-medium text-[11px] rounded-[2px]">
                                                                        In Other Slot
                                                                    </span>
                                                                </div>
                                                            )}

                                                            {isInThisSlot && (
                                                                <div className="absolute top-2 right-2 px-2 py-0.5 rounded-[2px] manor-gold-button text-[9px] font-brand">
                                                                    Your Pick
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="mt-2.5 w-[94%] rounded-[2px] manor-brass-plaque px-2.5 py-2 space-y-0.5">
                                                        <div className="flex items-center justify-between gap-1.5">
                                                            <span className="text-[10px] text-[#B5A38A] truncate">
                                                                {hg.archetype}
                                                            </span>
                                                            {hg.gameRole === 'traitor' && (
                                                                <span className="text-[9px] font-brand text-[#E3757E] shrink-0">
                                                                    Traitor
                                                                </span>
                                                            )}
                                                            {hg.gameRole === 'recruited_traitor' && (
                                                                <span className="text-[9px] font-brand text-[#E0BE6B] shrink-0">
                                                                    Recruited
                                                                </span>
                                                            )}
                                                            {hg.gameRole === 'faithful' && (
                                                                <span className="text-[9px] font-brand text-[#9AD1B0] shrink-0">
                                                                    Faithful
                                                                </span>
                                                            )}
                                                        </div>
                                                        <h5 className="text-sm font-semibold text-[#F3EAD8] leading-tight truncate">
                                                            {hg.name}
                                                        </h5>
                                                        <span className="block text-[11px] text-[#9E8E78] truncate">
                                                            {hg.occupation}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Wax Seal Lock Confirmation Modal */}
            <AnimatePresence>
                {showConfirmLock && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowConfirmLock(false)}
                            className="fixed inset-0 bg-black/84"
                        />
                        <motion.div
                            initial={{ scale: 0.96, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.96, opacity: 0 }}
                            className="relative w-full max-w-md manor-leather-book rounded-[4px] p-6 sm:p-7 text-left"
                        >
                            <p className="text-[10px] font-brand text-[#D4AF5A]">
                                Seal Your Team
                            </p>
                            <h3 className="text-2xl font-display font-bold text-[#F3EAD8] mt-1 mb-2">
                                Lock in these picks?
                            </h3>
                            <p className="text-sm text-[#B5A38A] mb-5 leading-relaxed">
                                Once locked, your picks stay sealed unless unlocked by the host.
                            </p>

                            <div className="divide-y divide-[#3B2B1B] border-y border-[#3B2B1B] mb-6">
                                {[slot0Pick, slot1Pick].filter((p): p is Houseguest => Boolean(p)).map((pick) => (
                                    <div key={pick.id} className="flex items-center gap-3 py-3">
                                        <div className="w-11 h-11 p-0.5 bg-[#9C7A38] rounded-[2px] shrink-0">
                                            <img src={pick.imageUrl} alt={pick.name} referrerPolicy="no-referrer" className="w-full h-full object-cover object-top" />
                                        </div>
                                        <div>
                                            <span className="block text-[9px] font-brand text-[#C9A449]">
                                                {pick.gender === 'female' ? 'Female Pick' : 'Male Pick'}
                                            </span>
                                            <span className="text-base font-display font-bold text-[#F3EAD8]">{pick.name}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex items-center justify-end gap-3">
                                <button
                                    onClick={() => setShowConfirmLock(false)}
                                    className="px-4 py-2 text-xs font-brand text-[#B5A38A] hover:text-[#F3EAD8] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleLockPicks}
                                    className="px-5 py-2.5 manor-wax-seal text-[#F3EAD8] font-brand text-xs rounded-[2px] hover:brightness-115 transition-all"
                                >
                                    Lock Picks
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* One-Time Season Swap Drawer (Episodes 2–5, Active Players Only) */}
            <AnimatePresence>
                {swapSourceHg && canUseSwap && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => {
                                if (!isSwappingPlayer) {
                                    setPendingSwapTargetHg(null);
                                    setSwapSourceHg(null);
                                }
                            }}
                            className="fixed inset-0 bg-black/84 z-[60]"
                        />
                        <motion.div
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
                            className="fixed inset-x-0 bottom-0 h-[86vh] bg-[#130C0A] border-t-2 border-[#8F6E32] z-[70] flex flex-col p-5 sm:p-8 shadow-[0_-24px_60px_rgba(0,0,0,0.9)]"
                        >
                            <div className="max-w-[1160px] mx-auto w-full h-full flex flex-col">
                                <div className="flex justify-between items-start gap-4 mb-5 border-b border-[#44311C] pb-4">
                                    <div>
                                        <span className="text-[10px] font-brand text-[#D4AF5A]">
                                            1 Season Swap · Open
                                        </span>
                                        <h3 className="text-2xl sm:text-3xl font-display font-bold text-[#F3EAD8] mt-1">
                                            Swap {swapSourceHg.name}
                                        </h3>
                                        <p className="text-xs sm:text-sm text-[#B5A38A] mt-1">
                                            Pick an active open player to swap in. Eliminated players are not available. You only get one swap all season.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        disabled={isSwappingPlayer}
                                        onClick={() => {
                                            setPendingSwapTargetHg(null);
                                            setSwapSourceHg(null);
                                        }}
                                        aria-label="Close player swap drawer"
                                        className="p-2 rounded-[2px] manor-brass-plaque text-[#D4AF5A] hover:text-[#F3EAD8] transition-colors"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>

                                {/* Which slot to swap out switcher if user has 2 picks */}
                                {draftedPicks.length > 1 && (
                                    <div className="flex flex-wrap items-center gap-2 mb-5">
                                        <span className="text-xs text-[#A89882] mr-1">Swapping out:</span>
                                        {draftedPicks.map((pick) => {
                                            const isSelectedSource = swapSourceHg.id === pick.id;
                                            const isOut = pick.status !== 'active';
                                            return (
                                                <button
                                                    key={pick.id}
                                                    type="button"
                                                    disabled={isSwappingPlayer}
                                                    onClick={() => {
                                                        setSwapSourceHg(pick);
                                                        setPendingSwapTargetHg(null);
                                                    }}
                                                    className={`px-3 py-1.5 rounded-[3px] text-xs font-medium border flex items-center gap-2 transition-colors ${
                                                        isSelectedSource
                                                            ? 'manor-gold-button font-semibold'
                                                            : 'bg-[#18110D] border-[#3E2E1D] text-[#D9CBB5] hover:border-[#C9A44C]'
                                                    }`}
                                                >
                                                    <span>{pick.name}</span>
                                                    <span className="text-[10px] opacity-80">
                                                        ({isOut ? 'Eliminated' : pick.gender === 'female' ? 'F' : 'M'})
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}

                                {pendingSwapTargetHg ? (
                                    <div className="flex-1 flex items-center justify-center">
                                        <div className="w-full max-w-lg manor-leather-book rounded-[4px] p-6 sm:p-7 space-y-5 border border-[#8F6E32]">
                                            <div>
                                                <p className="text-[10px] font-brand text-[#D4AF5A]">
                                                    Confirm Season Swap
                                                </p>
                                                <h4 className="text-2xl font-display font-bold text-[#F3EAD8] mt-1">
                                                    Swap {swapSourceHg.name} for {pendingSwapTargetHg.name}?
                                                </h4>
                                                <p className="text-xs sm:text-sm text-[#B5A38A] mt-1.5 leading-relaxed">
                                                    This uses your only player swap for the entire season. Once confirmed, you cannot swap again.
                                                </p>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div className="p-3 rounded-[3px] bg-[#160D0C] border border-[#5C242A] flex items-center gap-3">
                                                    <img
                                                        src={swapSourceHg.imageUrl}
                                                        alt={swapSourceHg.name}
                                                        referrerPolicy="no-referrer"
                                                        className="w-12 h-14 object-cover object-top rounded-[2px] opacity-75 grayscale"
                                                    />
                                                    <div className="min-w-0">
                                                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#E3757E]">
                                                            Leaving Team
                                                        </span>
                                                        <p className="text-sm font-semibold text-[#F5EDE0] truncate">
                                                            {swapSourceHg.name}
                                                        </p>
                                                        <p className="text-[11px] text-[#A89882]">
                                                            {swapSourceHg.status === 'active' ? 'In Game' : 'Eliminated'}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="p-3 rounded-[3px] bg-[#14170E] border border-[#C9A44C]/70 flex items-center gap-3">
                                                    <img
                                                        src={pendingSwapTargetHg.imageUrl}
                                                        alt={pendingSwapTargetHg.name}
                                                        referrerPolicy="no-referrer"
                                                        className="w-12 h-14 object-cover object-top rounded-[2px]"
                                                    />
                                                    <div className="min-w-0">
                                                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#E5C675]">
                                                            Joining Team
                                                        </span>
                                                        <p className="text-sm font-semibold text-[#F5EDE0] truncate">
                                                            {pendingSwapTargetHg.name}
                                                        </p>
                                                        <p className="text-[11px] text-[#A2DBB8]">
                                                            In Game
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#3B2B1B]">
                                                <button
                                                    type="button"
                                                    disabled={isSwappingPlayer}
                                                    onClick={() => setPendingSwapTargetHg(null)}
                                                    className="px-4 py-2 text-xs font-semibold text-[#B5A38A] hover:text-[#F3EAD8] transition-colors"
                                                >
                                                    Back
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={isSwappingPlayer}
                                                    onClick={handleConfirmSwap}
                                                    data-testid="confirm_swap_button"
                                                    className="px-5 py-2.5 manor-gold-button text-xs font-semibold uppercase tracking-wider rounded-[3px] disabled:opacity-50"
                                                >
                                                    {isSwappingPlayer ? 'Swapping...' : 'Confirm Swap'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex-1 overflow-y-auto pb-8 custom-scrollbar">
                                        {swapTargetConfig.candidates.length === 0 ? (
                                            <div className="p-8 text-center rounded-[3px] bg-[#100B09] border border-[#3A2B1B] text-sm text-[#A89882]">
                                                No active players are currently open to swap in.
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                                                {swapTargetConfig.candidates.map((hg) => {
                                                    const owner =
                                                        user.role !== 'admin' && !user.isDemo
                                                            ? getOwner(hg.id)
                                                            : undefined;
                                                    const isAvailable = !owner;

                                                    return (
                                                        <div
                                                            key={hg.id}
                                                            onClick={() => isAvailable && setPendingSwapTargetHg(hg)}
                                                            className={`group flex flex-col items-center transition-transform duration-200 ${
                                                                !isAvailable
                                                                    ? 'cursor-not-allowed'
                                                                    : 'hover:-translate-y-0.5 cursor-pointer'
                                                            }`}
                                                        >
                                                            <div
                                                                className={`w-full manor-gilded-frame-sm ${
                                                                    !isAvailable ? 'manor-gilded-frame-dim opacity-70' : ''
                                                                }`}
                                                            >
                                                                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#0E0908]">
                                                                    <img
                                                                        src={hg.imageUrl}
                                                                        referrerPolicy="no-referrer"
                                                                        className={`w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] ${
                                                                            !isAvailable ? 'grayscale opacity-65' : ''
                                                                        }`}
                                                                        alt={hg.name}
                                                                    />
                                                                    <div
                                                                        aria-hidden="true"
                                                                        className="pointer-events-none absolute inset-0 shadow-[inset_0_0_14px_rgba(0,0,0,0.82)]"
                                                                    />
                                                                    {!isAvailable && owner && (
                                                                        <div className="absolute inset-0 flex items-center justify-center bg-black/65 p-3 text-center">
                                                                            <span className="px-2.5 py-1 bg-[#140D0A] border border-[#8B1A24] text-[#F3EAD8] font-medium text-[11px] rounded-[2px] flex items-center gap-1.5">
                                                                                <Lock size={11} className="text-[#E3757E]" />
                                                                                Taken by {owner.username}
                                                                            </span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <div className="mt-2.5 w-[94%] rounded-[2px] manor-brass-plaque px-2.5 py-2 space-y-0.5">
                                                                <div className="flex items-center justify-between gap-1.5">
                                                                    <span className="text-[10px] text-[#B5A38A] truncate">
                                                                        {hg.archetype}
                                                                    </span>
                                                                    <span className="text-[9px] font-brand text-[#9AD1B0] shrink-0">
                                                                        In Game
                                                                    </span>
                                                                </div>
                                                                <h5 className="text-sm font-semibold text-[#F3EAD8] leading-tight truncate">
                                                                    {hg.name}
                                                                </h5>
                                                                <span className="block text-[11px] text-[#9E8E78] truncate">
                                                                    {hg.occupation}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </section>
    );
};
