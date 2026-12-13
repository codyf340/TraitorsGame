import React, { useState } from 'react';
import { UserProfile, GameState, Houseguest } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, 
  Unlock, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldAlert, 
  ChevronLeft,
  Info,
  Coins,
  Dices,
  Trophy
} from 'lucide-react';
import { AvatarDisplay } from './AvatarDisplay';

interface Props {
  user: UserProfile;
  gameState: GameState;
  allUsers: UserProfile[];
  onUpdateUser: (update: Partial<UserProfile>) => void;
  onUpdateOtherUser?: (userId: string, update: Partial<UserProfile>) => void;
  onPatchState?: (update: Partial<GameState>) => void;
  onNotification?: (msg: string, type?: 'success' | 'error') => void;
  setView?: (view: string) => void;
}

const SUITS = [
  { symbol: '♠', color: 'text-amber-500' }, // Gold Spades
  { symbol: '♥', color: 'text-red-500' },   // Emerald Crimson Hearts
  { symbol: '♦', color: 'text-amber-400' }, // Gold Diamonds
  { symbol: '♣', color: 'text-red-400' }    // Clubs
];

const RANKS = ['JACK', 'QUEEN', 'KING', 'ACE'];

export default function DoubleDownPage({ 
  user, 
  gameState, 
  allUsers, 
  onUpdateUser,
  onUpdateOtherUser,
  onPatchState, 
  onNotification,
  setView
}: Props) {
    const { currentWeek, houseguests, lockedPages = [] } = gameState;
    const activeWeek = gameState.doubleDownWeek ?? currentWeek;
    const isCustomWeekActive = gameState.doubleDownWeek !== undefined && gameState.doubleDownWeek !== null;

    const isLocked = lockedPages.includes('double-down') || gameState.isGlobalLock;

    // Admin week filter state for viewing/editing picks
    const [selectedAdminWeek, setSelectedAdminWeek] = useState<number>(activeWeek);

    // Get double down picks
    const doubleDownPicks = user.doubleDownPicks || {};
    const confirmedPickedHgId = doubleDownPicks[activeWeek];
    const isUserConfirmedLocked = !!confirmedPickedHgId && user.role !== 'admin';
    
    // Local Selection state
    const [selectedHgId, setSelectedHgId] = useState<string | null>(confirmedPickedHgId || null);

    // Keep active selection in sync with confirmed selection if locked/loaded
    React.useEffect(() => {
        setSelectedHgId(confirmedPickedHgId || null);
    }, [confirmedPickedHgId, activeWeek]);

    React.useEffect(() => {
        setSelectedAdminWeek(activeWeek);
    }, [activeWeek]);

    // Get drafted houseguests
    const draftedHgIds = user.draftedTeamIds || [];
    const draftedHouseguests = draftedHgIds.map(id => houseguests.find(h => h.id === id)).filter(Boolean) as Houseguest[];

    const activeDraftCount = draftedHouseguests.length;

    // Selection mechanics
    const handleSelectCard = (id: string) => {
        if (isUserConfirmedLocked) {
            onNotification?.(`Your Double Down pick for Week ${activeWeek} is already locked!`, 'error');
            return;
        }
        if (isLocked && user.role !== 'admin') {
            onNotification?.('Double Down is currently locked.', 'error');
            return;
        }
        setSelectedHgId(id);
    };

    const handleConfirmSelection = () => {
        if (isUserConfirmedLocked) {
            onNotification?.('Your Double Down pick is already locked in!', 'error');
            return;
        }

        if (!selectedHgId) {
            onNotification?.('Please select a player first.', 'error');
            return;
        }

        if (isLocked && user.role !== 'admin') {
            onNotification?.('Double Down is currently locked.', 'error');
            return;
        }

        const updatedPicks = { ...doubleDownPicks, [activeWeek]: selectedHgId };
        onUpdateUser({ doubleDownPicks: updatedPicks });
        
        const hg = houseguests.find(h => h.id === selectedHgId);
        onNotification?.(`2x Double Down placed on ${hg?.name || 'Contender'} for Week ${activeWeek}!`, 'success');
    };

    // Admin change user pick
    const handleAdminUserPickChange = (targetUser: UserProfile, newHgId: string) => {
        const userPicks = { ...(targetUser.doubleDownPicks || {}) };
        if (newHgId) {
            userPicks[selectedAdminWeek] = newHgId;
        } else {
            delete userPicks[selectedAdminWeek];
        }

        const hgName = newHgId ? houseguests.find(h => h.id === newHgId)?.name || 'Contender' : 'None';
        
        if (targetUser.id === user.id) {
            onUpdateUser({ doubleDownPicks: userPicks });
        } else if (onUpdateOtherUser) {
            onUpdateOtherUser(targetUser.id, { doubleDownPicks: userPicks });
        } else {
            onUpdateUser({ ...targetUser, doubleDownPicks: userPicks });
        }

        onNotification?.(`Updated Double Down pick for ${targetUser.username} to ${hgName} (Week ${selectedAdminWeek})`, 'success');
    };

    // Toggle locks (for admins directly on the page)
    const handleToggleLock = () => {
        if (!onPatchState) return;
        const currentLocked = [...lockedPages];
        const nextLocked = currentLocked.includes('double-down')
            ? currentLocked.filter(id => id !== 'double-down')
            : [...currentLocked, 'double-down'];

        onPatchState({ lockedPages: nextLocked });
        const name = nextLocked.includes('double-down') ? 'LOCKED' : 'UNLOCKED';
        onNotification?.(`Double Down picks are now ${name}.`, 'success');
    };

    // Custom week setter for admin
    const handleSetCustomWeek = (weekNum: number | null) => {
        if (!onPatchState) return;
        if (weekNum === null) {
            onPatchState({ doubleDownWeek: undefined });
            onNotification?.(`Double Down reset to default system week (Week ${currentWeek}).`, 'success');
        } else {
            onPatchState({ doubleDownWeek: weekNum });
            onNotification?.(`Double Down points week set to Week ${weekNum}!`, 'success');
        }
    };

    // Count how many users picked who helper for league overview
    const getPickStatistics = (targetWeek: number) => {
        const stats: Record<string, number> = {};
        allUsers.forEach(u => {
            const pick = u.doubleDownPicks?.[targetWeek];
            if (pick) {
                stats[pick] = (stats[pick] || 0) + 1;
            }
        });
        return stats;
    };

    const pickStats = getPickStatistics(activeWeek);

    return (
        <div id="double-down-page" className="w-full max-w-md mx-auto p-4 select-none font-sans text-neutral-100 min-h-screen pb-24 relative overflow-hidden">
            
            {/* Scottish Manor Obsidian & Crimson Background */}
            <div className="absolute inset-0 -z-20 bg-[#090809] overflow-hidden rounded-[2.5rem] shadow-2xl border-4 border-[#2b1215]">
                <div className="absolute inset-0 bg-[#141112]" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,17,28,0.22),transparent_75%)]"></div>
                <div className="absolute inset-1.5 rounded-[2.2rem] border-[3px] border-[#D4AF37]/25 pointer-events-none" />
                <div className="absolute inset-3.5 rounded-[2.1rem] border border-dashed border-[#D4AF37]/15 pointer-events-none" />
            </div>

            {/* SCREEN HEADER */}
            <div className="flex items-center justify-between py-4 border-b border-[#D4AF37]/30 mb-6 relative">
                <button 
                    id="double-down-back-btn"
                    onClick={() => setView?.('dashboard')}
                    className="w-10 h-10 flex items-center justify-center bg-black/60 border border-[#D4AF37]/50 rounded-full text-[#D4AF37] hover:bg-[#D4AF37]/20 transition-all shadow-[0_3px_6px_rgba(0,0,0,0.6)] z-10 cursor-pointer"
                >
                    <ChevronLeft size={18} strokeWidth={2.5} />
                </button>
                <div className="text-center flex-1 pr-10 relative">
                    <h1 className="text-xl font-black font-serif tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#FFF] via-[#FFD700] to-[#E5A93C] uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                        DOUBLE DOWN
                    </h1>
                    <div className="flex items-center justify-center gap-1.5 mt-1">
                        <p className="text-[9px] font-black text-[#D4AF37] uppercase tracking-[0.2em] bg-black/40 px-3 py-0.5 rounded-full inline-block border border-[#D4AF37]/20">
                            WEEK {activeWeek}
                        </p>
                        {isCustomWeekActive && (
                            <span className="text-[8px] font-black text-amber-300 uppercase tracking-wider bg-amber-500/20 px-2 py-0.5 rounded border border-amber-400/40">
                                CUSTOM WEEK
                            </span>
                        )}
                    </div>
                </div>
                {isLocked && (
                    <div className="absolute right-4 top-5 text-[#E84855]">
                        <Lock size={16} />
                    </div>
                )}
            </div>

            {/* MANOR GUIDE BAR */}
            <div className="relative overflow-hidden p-5 rounded-2xl border-2 border-[#D4AF37]/45 bg-gradient-to-b from-[#1a0d0f] to-[#090809] shadow-[0_6px_25px_rgba(0,0,0,0.8),_inset_0_2px_10px_rgba(212,175,55,0.15)] mb-6 text-center">
                <h2 className="text-lg font-black font-serif text-[#F5F0E6] tracking-wider uppercase mb-1 flex items-center justify-center gap-2">
                    <Coins className="text-[#D4AF37]" size={18} />
                    SELECT YOUR 2X PLAYER
                </h2>
                <p className="text-[9.5px] font-bold text-[#F5F0E6]/75 tracking-wider uppercase max-w-xs mx-auto leading-relaxed">
                    Choose one of your drafted players to earn <span className="text-[#D4AF37] font-black underline decoration-[#D4AF37]/50 underline-offset-2">2X Points</span> for all scoring categories in <span className="text-amber-300 font-extrabold">Week {activeWeek}</span>!
                </p>
            </div>

            {/* DRAFTED TEAM GRID */}
            {activeDraftCount === 0 ? (
                <div className="text-center py-12 px-6 border-2 border-dashed border-[#D4AF37]/20 bg-black/75 rounded-2xl mb-6">
                    <AlertTriangle size={32} className="text-[#D4AF37] mx-auto mb-3" />
                    <h3 className="text-sm font-black text-white uppercase tracking-widest mb-1">
                        NO PLAYERS DRAFTED
                    </h3>
                    <p className="text-[10px] text-gray-400 uppercase leading-relaxed font-mono">
                        You have not picked your 1 female and 1 male player yet!
                    </p>
                    <button 
                        onClick={() => setView?.('drafting')}
                        className="mt-5 px-5 py-2.5 bg-gradient-to-b from-[#8B111C] to-[#52080E] text-xs font-bold text-white rounded-full tracking-wider uppercase hover:brightness-110 border border-[#D4AF37]/40 cursor-pointer shadow-lg"
                    >
                        GO TO DRAFT BOARD
                    </button>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* CASINO PLAYING CARD DECK */}
                    <div className="grid grid-cols-2 gap-4">
                        {draftedHouseguests.map((hg, idx) => {
                            const isSelected = selectedHgId === hg.id;
                            const isEvicted = hg.status === 'evicted' || gameState.virtualGame?.evictedUserIds?.includes(hg.id);

                            // Dynamically assign card traits for casino vibe! Let's pair them as royal cards
                            const suit = SUITS[idx % SUITS.length];
                            const rank = RANKS[idx % RANKS.length];

                            return (
                                <div 
                                    key={hg.id}
                                    onClick={() => !isEvicted && handleSelectCard(hg.id)}
                                    className={`relative p-3 rounded-2xl flex flex-col items-center justify-between text-center select-none cursor-pointer transition-all duration-300 aspect-[4/5] min-h-[225px] overflow-hidden border-2
                                        ${isEvicted 
                                            ? 'bg-black/90 border-[#8B0000]/20 text-gray-600 opacity-40 cursor-not-allowed shadow-none' 
                                            : isSelected 
                                                ? 'bg-gradient-to-b from-[#FFFDF0] to-[#E3CBB3] border-[#D4AF37] text-black shadow-[0_12px_24px_rgba(0,0,0,0.8),_0_0_20px_rgba(212,175,55,0.45)] scale-[1.03]' 
                                                : 'bg-black/85 border-zinc-800 text-white hover:border-[#D4AF37]/50 hover:bg-black'}`}
                                >
                                    
                                    {/* Evicted Felt Stamp */}
                                    {isEvicted && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-20">
                                            <div className="bg-[#8b0000] border border-[#ff3747] text-white font-black uppercase tracking-[0.2em] px-3 py-1 -rotate-12 shadow-[0_4px_10px_rgba(0,0,0,0.7)] text-[9px] rounded-lg">
                                                ELIMINATED
                                            </div>
                                        </div>
                                    )}

                                    {/* CASINO PLAYING CARD MARKINGS (Top-Left & Bottom-Right Ranks) */}
                                    {!isEvicted && (
                                        <>
                                            {/* Top-Left Card Mark */}
                                            <div className={`absolute top-2.5 left-3.5 flex flex-col items-center text-[11px] font-black ${isSelected ? 'text-black' : 'text-gray-400'} leading-none`}>
                                                <span>{rank.charAt(0)}</span>
                                                <span className={`${suit.color} text-[10px] mt-0.5`}>{suit.symbol}</span>
                                            </div>

                                            {/* Bottom-Right Card Mark */}
                                            <div className={`absolute bottom-2.5 right-3.5 flex flex-col items-center text-[11px] font-black ${isSelected ? 'text-black' : 'text-gray-400'} rotate-180 leading-none`}>
                                                <span>{rank.charAt(0)}</span>
                                                <span className={`${suit.color} text-[10px] mt-0.5`}>{suit.symbol}</span>
                                            </div>

                                            {/* Card Emblem Frame Background */}
                                            <div className={`absolute inset-3 border rounded-xl pointer-events-none opacity-[0.25]
                                                ${isSelected ? 'border-[#332211]' : 'border-dashed border-[#D4AF37]/30'}`} 
                                            />
                                        </>
                                    )}

                                    {/* CONTENDER CASINO FRONT PORTRAIT */}
                                    <div className="relative mt-5">
                                        <div className={`w-16 h-16 rounded-full overflow-hidden p-0.5 border-2 relative z-10 bg-black
                                            ${isSelected ? 'border-[#8B6508]' : 'border-zinc-800'}`}>
                                            <AvatarDisplay user={hg} className="w-full h-full object-cover" />
                                        </div>
                                        
                                        {/* Dynamic spinning poker chip overlay when selected */}
                                        {isSelected && (
                                            <motion.div 
                                                initial={{ scale: 3, rotate: -180, opacity: 0 }}
                                                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                                                className="absolute -top-3 -right-3 z-20 w-8 h-8 rounded-full bg-gradient-to-r from-red-600 to-amber-600 border border-white text-white flex items-center justify-center font-black shadow-lg text-[9px]"
                                                style={{ backgroundImage: 'repeating-conic-gradient(from 0deg, #8B0000 0deg 30deg, #d4af37 30deg 60deg)' }}
                                            >
                                                <div className="w-6 h-6 rounded-full bg-black flex items-center justify-center text-[#ffea85] font-mono font-extrabold text-[8px] tracking-tight">
                                                    2X
                                                </div>
                                            </motion.div>
                                        )}
                                    </div>

                                    {/* Name and Deck Multipliers */}
                                    <div className="space-y-1 mb-5 z-10">
                                        <h3 className={`text-xs font-black uppercase tracking-wider truncate max-w-[110px] ${isSelected ? 'text-neutral-900 font-serif' : 'text-white'}`}>
                                            {hg.name}
                                        </h3>
                                        <div className={`text-[8.5px] font-mono uppercase tracking-widest block font-bold
                                            ${isSelected ? 'text-[#8B5A2B]' : 'text-amber-500'}`}>
                                            {rank} OF {idx % 2 === 0 ? 'SPADES' : 'HEARTS'}
                                        </div>
                                        <div className={`text-[7.5px] font-bold uppercase tracking-wider space-y-0.5 mt-2
                                            ${isSelected ? 'text-black/60' : 'text-gray-500'}`}>
                                            <div>SHIELD: {hg.hohWins} WIN{hg.hohWins !== 1 ? 'S' : ''}</div>
                                            <div>SAVE: {hg.vetoWins} WIN{hg.vetoWins !== 1 ? 'S' : ''}</div>
                                        </div>
                                    </div>

                                    {/* Interactive chip action label */}
                                    <div className="w-full relative z-10 bottom-1">
                                        {isEvicted ? (
                                            <div className="w-full text-center py-1 bg-[#8B0000]/20 border border-[#8B0000]/60 text-[#ff717b] font-black rounded-lg text-[7px] uppercase tracking-wider">
                                                ELIMINATED
                                            </div>
                                        ) : isSelected ? (
                                            <div className="w-full text-center py-1 bg-gradient-to-r from-[#173a1f] to-[#041a0b] text-white font-extrabold rounded-lg text-[7.5px] uppercase tracking-widest border border-[#D4AF37]">
                                                2X SELECTED
                                            </div>
                                        ) : (
                                            <div className="w-full text-center py-1 bg-[#111] hover:bg-black text-gray-400 hover:text-white font-extrabold rounded-lg text-[7.5px] uppercase tracking-widest border border-zinc-800 transition-colors">
                                                SELECT 2X
                                            </div>
                                        )}
                                    </div>

                                </div>
                            );
                        })}
                    </div>

                    {/* CONFIRM / LOCK IN CONSOLE */}
                    <div className="mt-4">
                        <button
                            id="double-down-confirm-btn"
                            disabled={(isLocked || isUserConfirmedLocked) && user.role !== 'admin'}
                            onClick={handleConfirmSelection}
                            className={`w-full py-4 px-6 rounded-2xl text-xs font-black tracking-widest uppercase transition-all flex items-center justify-center gap-2.5 border-2 cursor-pointer shadow-[0_6px_20px_rgba(0,0,0,0.6)]
                                ${(isLocked || isUserConfirmedLocked) && user.role !== 'admin'
                                    ? 'bg-zinc-900/60 border-zinc-950 text-zinc-600 shadow-none cursor-not-allowed'
                                    : selectedHgId === confirmedPickedHgId && confirmedPickedHgId
                                        ? 'bg-[#031c0e] border-[#D4AF37] text-[#D4AF37]'
                                        : 'bg-gradient-to-b from-[#8B0000] to-[#4A0000] hover:brightness-115 border-[#E84855] text-white'}`}
                        >
                            <Dices size={14} />
                            {isUserConfirmedLocked ? (
                                <>
                                    <CheckCircle2 size={13} strokeWidth={3} className="text-emerald-500" />
                                    2X PICK LOCKED (WEEK {activeWeek})
                                </>
                            ) : isLocked && user.role !== 'admin' ? (
                                <>
                                    <Lock size={12} />
                                    PICKS ARE LOCKED
                                </>
                            ) : selectedHgId === confirmedPickedHgId && confirmedPickedHgId ? (
                                <>
                                    <CheckCircle2 size={13} strokeWidth={3} className="text-[#D4AF37]" />
                                    PICK SAVED FOR WEEK {activeWeek}
                                </>
                            ) : (
                                `LOCK IN 2X PICK (WEEK ${activeWeek})`
                            )}
                        </button>
                    </div>

                    {/* DEPOSITED BET CONSOLE RECEIPT */}
                    {confirmedPickedHgId && (
                        <div className="mt-4 bg-[#D4AF37]/10 border-2 border-[#D4AF37]/35 p-4 rounded-2xl flex items-center gap-3.5 text-left relative overflow-hidden shadow-lg bg-black/40">
                            <CheckCircle2 size={16} className="text-[#D4AF37] shrink-0" />
                            <p className="text-[9px] font-black text-[#eaffef] uppercase tracking-wider leading-relaxed">
                                2X PICK CONFIRMED: <span className="text-[#D4AF37] underline decoration-dashed decoration-[#D4AF37] underline-offset-2">{houseguests.find(h => h.id === confirmedPickedHgId)?.name}</span> will earn double points for Week {activeWeek}!
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* CASINO MASTER CROUPIER ADMIN STATION */}
            {user.role === 'admin' && (
                <div id="double-down-admin-dashboard" className="mt-10 bg-gradient-to-b from-[#1c0a0c] to-[#0a0203] border-2 border-[#8B0000]/50 p-5 rounded-3xl relative text-left overflow-hidden shadow-2xl space-y-5">
                    <div className="absolute top-0 right-0 p-1 text-xs opacity-25">♠</div>
                    <div className="absolute bottom-1 right-2 p-1 text-xs opacity-25 text-red-500">♦</div>
                    
                    <h4 className="text-xs font-black text-[#E84855] uppercase tracking-widest flex items-center gap-2 border-b border-zinc-900 pb-2">
                        <ShieldAlert size={14} /> ADMIN CONTROLS
                    </h4>

                    {/* Custom Double Points Week Selector */}
                    <div className="p-3.5 rounded-2xl bg-black/70 border border-amber-500/30 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                                <Coins size={12} className="text-amber-400" /> Custom Double Points Week
                            </span>
                            {isCustomWeekActive ? (
                                <span className="text-[8px] font-black text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-400/40">
                                    ACTIVE: WEEK {gameState.doubleDownWeek}
                                </span>
                            ) : (
                                <span className="text-[8px] font-black text-gray-400 bg-zinc-800 px-2 py-0.5 rounded">
                                    DEFAULT: WEEK {currentWeek}
                                </span>
                            )}
                        </div>

                        <p className="text-[9px] text-gray-400 uppercase font-bold leading-tight">
                            Select which week should receive the Double Points / Double Down multiplier.
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                            {Array.from({ length: 12 }, (_, i) => i + 1).map(w => {
                                const isSelected = activeWeek === w;
                                return (
                                    <button
                                        key={w}
                                        onClick={() => handleSetCustomWeek(w)}
                                        className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all border cursor-pointer ${
                                            isSelected 
                                                ? 'bg-amber-500 text-black border-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.5)]' 
                                                : 'bg-zinc-900 text-gray-300 border-zinc-800 hover:border-amber-500/50'
                                        }`}
                                    >
                                        Week {w}
                                    </button>
                                );
                            })}
                        </div>

                        {isCustomWeekActive && (
                            <div className="pt-1">
                                <button
                                    onClick={() => handleSetCustomWeek(null)}
                                    className="text-[9px] font-black text-red-400 hover:text-red-300 uppercase tracking-widest underline decoration-dashed cursor-pointer"
                                >
                                    Reset to Default System Week (Week {currentWeek})
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Lock Status Switch */}
                    <div className="space-y-1.5">
                        <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest block">
                            Double Down Status
                        </span>
                        <button
                            onClick={handleToggleLock}
                            className={`w-full py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all border-2 cursor-pointer shadow-md
                                ${isLocked 
                                    ? 'bg-[#8B0000]/10 border-[#8B0000] text-[#E84855]' 
                                    : 'bg-emerald-500/10 border-emerald-500 text-emerald-400'}`}
                        >
                            {isLocked ? <Lock size={12} /> : <Unlock size={12} />}
                            {isLocked ? 'PICKS CLOSED (LOCKED)' : 'PICKS OPEN'}
                        </button>
                    </div>

                    {/* Manage Other Users' Double Down Picks */}
                    <div className="p-3.5 rounded-2xl bg-black/80 border border-zinc-800 space-y-3">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                            <span className="text-[10px] font-black text-[#E84855] uppercase tracking-widest">
                                Manage Player Double Down Picks
                            </span>
                            <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                                <span className="text-[8px] font-bold text-gray-400 uppercase px-1">Week:</span>
                                <select 
                                    value={selectedAdminWeek}
                                    onChange={(e) => setSelectedAdminWeek(Number(e.target.value))}
                                    className="bg-black text-amber-400 font-mono text-[9px] font-black uppercase px-1.5 py-0.5 rounded border border-amber-500/30 focus:outline-none cursor-pointer"
                                >
                                    {Array.from({ length: 12 }, (_, i) => i + 1).map(w => (
                                        <option key={w} value={w}>Week {w}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1 no-scrollbar">
                            {allUsers.map(u => {
                                const pickHgId = u.doubleDownPicks?.[selectedAdminWeek];
                                const pickHg = houseguests.find(h => h.id === pickHgId);

                                return (
                                    <div key={u.id} className="p-2.5 rounded-xl bg-zinc-900/90 border border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 border border-amber-500/40 bg-black">
                                                <AvatarDisplay user={u} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-[10px] font-black text-white truncate max-w-[100px]">{u.username}</span>
                                                    {u.role === 'admin' && (
                                                        <span className="text-[7px] font-mono text-amber-400 font-extrabold bg-amber-500/20 px-1 rounded border border-amber-500/30">ADMIN</span>
                                                    )}
                                                </div>
                                                <p className="text-[8px] font-mono text-gray-400 uppercase tracking-tight">
                                                    {pickHg ? (
                                                        <span className="text-amber-300 font-bold">LOCKED: {pickHg.name}</span>
                                                    ) : (
                                                        <span className="text-gray-500 italic">No pick locked</span>
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Dropdown to change user pick */}
                                        <div className="shrink-0">
                                            <select
                                                value={pickHgId || ''}
                                                onChange={(e) => handleAdminUserPickChange(u, e.target.value)}
                                                className="w-full sm:w-auto bg-black text-white text-[9px] font-bold uppercase py-1 px-2 rounded-lg border border-amber-500/40 focus:outline-none focus:border-amber-400 cursor-pointer"
                                            >
                                                <option value="">-- NO PICK (CLEAR) --</option>
                                                {houseguests.map(h => (
                                                    <option key={h.id} value={h.id}>
                                                        {h.name} {h.status === 'evicted' ? '(Eliminated)' : ''}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Summary of League Choices */}
                    <div className="space-y-1.5">
                        <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest block">
                            2X Picks Across Pool (Week {activeWeek})
                        </span>
                        <div className="bg-black/80 border border-zinc-900 p-4 rounded-2xl max-h-[120px] overflow-y-auto space-y-2 shadow-[inset_0_2px_5px_rgba(0,0,0,0.8)] no-scrollbar">
                            {houseguests.map(h => {
                                const voteCount = pickStats[h.id] || 0;
                                if (voteCount === 0) return null;
                                return (
                                    <div key={h.id} className="flex justify-between items-center text-[9px] uppercase font-black text-gray-300">
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-[10px] text-amber-500">♠</span>
                                            <span>{h.name}</span>
                                        </div>
                                        <span className="text-[#D4AF37] font-black font-mono bg-[#D4AF37]/15 px-2.5 py-0.5 rounded border border-[#D4AF37]/35">
                                            {voteCount} PICK{voteCount > 1 ? 'S' : ''}
                                        </span>
                                    </div>
                                );
                            })}
                            {Object.keys(pickStats).length === 0 && (
                                <div className="text-[8.5px] text-zinc-600 uppercase text-center py-3 italic font-black">
                                    No 2X picks placed yet this week.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}


