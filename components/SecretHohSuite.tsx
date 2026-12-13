import React, { useState, useMemo } from 'react';
import { UserProfile, GameState } from '../types';
import { Key, Lock, Gift, ShieldCheck, Search, Ban, X, ShieldAlert, Zap, Target, Activity, Sparkles, AlertCircle, EyeOff, RotateCcw } from 'lucide-react';
import { AvatarDisplay } from './AvatarDisplay';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
    user: UserProfile;
    allUsers: UserProfile[];
    gameState: GameState;
    onClaimReward: () => void;
    onClose: () => void;
    onBlockPrediction: (targetUserId: string, slotId: string) => void;
    onStartPenaltyPoll: (nominee1Id: string, nominee2Id: string) => void;
    onReopenPenaltyPoll?: () => void;
}

const SecretHohSuite: React.FC<Props> = ({ user, allUsers, gameState, onClaimReward, onClose, onBlockPrediction, onStartPenaltyPoll, onReopenPenaltyPoll }) => {
    const activePredWeek = gameState.predictionOverrideWeek ?? gameState.currentWeek;
    
    const isAlreadyClaimed = useMemo(() => {
        if ((user.claimedSecretHohRewardWeeks || []).includes(activePredWeek)) return true;
        if ((user.pointsHistory || []).some(entry => entry.reason.includes('Secret HOH Reward'))) return true;
        return false;
    }, [user, activePredWeek]);

    const [claimed, setClaimed] = useState(false);
    const hasClaimed = claimed || isAlreadyClaimed;

    const [targetUserId, setTargetUserId] = useState<string | null>(null);
    const [nominee1, setNominee1] = useState('');
    const [nominee2, setNominee2] = useState('');
    const [activeTab, setActiveTab] = useState<'sabotage' | 'penalty'>('sabotage');

    const handleClaim = () => {
        if (!hasClaimed) {
            onClaimReward();
            setClaimed(true);
        }
    };

    const handleStartPoll = () => {
        if (nominee1 && nominee2 && nominee1 !== nominee2) {
            onStartPenaltyPoll(nominee1, nominee2);
        }
    };

    const poll = gameState.penaltyPoll;
    const pollActive = poll?.isActive;

    const voteCounts = useMemo(() => {
        if (!poll) return { n1: 0, n2: 0, total: 0 };
        const counts: Record<string, number> = { [poll.nominee1Id]: 0, [poll.nominee2Id]: 0 };
        Object.values(poll.votes).forEach(vId => {
            if (counts[vId] !== undefined) counts[vId]++;
        });
        return { 
            n1: counts[poll.nominee1Id], 
            n2: counts[poll.nominee2Id],
            total: Object.keys(poll.votes).length || 0
        };
    }, [poll]);

    const n1 = allUsers.find(u => u.id === poll?.nominee1Id);
    const n2 = allUsers.find(u => u.id === poll?.nominee2Id);

    const targetUser = allUsers.find(u => u.id === targetUserId);
    const followingWeek = activePredWeek + 1;
    const followingPeriodId = `w${followingWeek}-p1`;
    const targetPrediction = targetUser?.weeklyPredictions[followingPeriodId];

    // Check if the Secret HOH has already sabotaged anyone for next week
    const hasUsedSabotagePower = allUsers.some(u => 
        u.weeklyPredictions[followingPeriodId]?.blockedSlots && 
        u.weeklyPredictions[followingPeriodId].blockedSlots.length > 0
    );

    // Identify which slot has been sabotaged next week and for whom
    const sabotagedDetail = useMemo(() => {
        for (const u of allUsers) {
            const blocked = u.weeklyPredictions[followingPeriodId]?.blockedSlots;
            if (blocked && blocked.length > 0) {
                return {
                    username: u.username,
                    slot: blocked[0]
                };
            }
        }
        return null;
    }, [allUsers, followingPeriodId]);

    const renderSabotageSlot = (label: string, slotId: string) => {
        const isBlocked = targetPrediction?.blockedSlots?.includes(slotId);
        
        return (
            <div className={`relative overflow-hidden group p-3.5 sm:p-4 rounded-xl border transition-all ${
                isBlocked 
                    ? 'bg-[#8B0000]/20 border-[#E84855]/50 shadow-[0_0_15px_rgba(232,72,85,0.2)]' 
                    : 'bg-black/60 border-[#D4AF37]/20 shadow-[inset_0_2px_10px_rgba(212,175,55,0.05)] hover:border-[#D4AF37]/40'
            }`}>
                {isBlocked && (
                    <div className="absolute inset-0 opacity-15 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#8B0000_10px,#8B0000_20px)] pointer-events-none"></div>
                )}
                
                <div className="flex justify-between items-center mb-2.5 sm:mb-3 relative z-10 gap-2">
                    <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider sm:tracking-widest text-[#D4AF37] truncate">{label}</span>
                    {isBlocked ? (
                        <span className="text-[8px] sm:text-[9px] font-bold uppercase px-2 py-0.5 rounded bg-[#8B0000] text-white border border-[#E84855]/30 shrink-0">SABOTAGED</span>
                    ) : (
                        <span className="text-[8px] sm:text-[9px] font-bold uppercase px-2 py-0.5 rounded bg-white/5 text-gray-400 border border-white/10 shrink-0">AVAILABLE</span>
                    )}
                </div>

                <div className="relative z-10 py-1 mb-2">
                    <p className="text-[11px] sm:text-xs text-gray-400 leading-relaxed font-medium">
                        {slotId === 'hohId' && 'Blocks their ability to pick the next Shield Winner.'}
                        {slotId === 'vetoId' && 'Blocks them from picking the Save / Twist Winner.'}
                        {slotId === 'nominee1Id' && 'Locks their Suspect 1 pick for the week.'}
                        {slotId === 'nominee2Id' && 'Locks their Suspect 2 pick for the week.'}
                        {slotId === 'evictedId' && 'Blocks them from picking who gets eliminated.'}
                    </p>
                </div>

                <div className="relative z-10 mt-2 sm:mt-3 flex justify-end">
                    {isBlocked ? (
                        <div className="flex items-center gap-1.5 text-[#E84855] text-[11px] sm:text-xs font-black uppercase tracking-wider">
                            <Ban size={14} /> SABOTAGE ACTIVE
                        </div>
                    ) : hasUsedSabotagePower ? (
                        <div className="text-gray-600 text-[11px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <Lock size={14} /> POWER SPENT
                        </div>
                    ) : (
                        <button 
                            onClick={() => {
                                if (targetUserId) {
                                    onBlockPrediction(targetUserId, slotId);
                                }
                            }}
                            className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-[#8B0000] to-[#E84855] hover:from-[#E84855] hover:to-[#ff5a6b] text-white font-sans font-black uppercase text-[10px] tracking-wider sm:tracking-widest rounded-lg border border-[#ff5a6b]/30 shadow-[0_2px_8px_rgba(139,0,0,0.4)] active:scale-95 transition-all cursor-pointer text-center flex items-center justify-center gap-1.5"
                        >
                            SABOTAGE SLOT
                        </button>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-[100] bg-gradient-to-br from-[#141112] via-[#090809] to-black overflow-y-auto custom-scrollbar">
            {/* Ambient Manor Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: "radial-gradient(circle, #D4AF37 1.5px, transparent 1.5px)", backgroundSize: "14px 14px" }}></div>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-48 bg-gradient-to-b from-[#D4AF37]/10 to-transparent blur-3xl pointer-events-none"></div>
                <div className="absolute top-24 left-10 text-[60px] opacity-[0.03] select-none pointer-events-none text-white font-serif">♠</div>
                <div className="absolute top-1/3 right-12 text-[70px] opacity-[0.03] select-none pointer-events-none text-[#ff2e43] font-serif">♥</div>
                <div className="absolute bottom-1/4 left-16 text-[60px] opacity-[0.03] select-none pointer-events-none text-[#ff2e43] font-serif">♦</div>
                <div className="absolute bottom-20 right-20 text-[80px] opacity-[0.03] select-none pointer-events-none text-white font-serif">♣</div>
            </div>

            <div className="relative z-10 max-w-7xl mx-auto p-3 sm:p-5 md:p-8 pt-4 sm:pt-6 pb-28 sm:pb-32 md:pb-12 min-h-screen flex flex-col">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-8 bg-black/50 p-3.5 sm:p-5 rounded-2xl border border-[#D4AF37]/30 backdrop-blur-md shadow-[0_8px_25px_rgba(0,0,0,0.6)]">
                    <div className="flex flex-col flex-1 items-start text-left relative z-20 w-full sm:w-auto">
                        <div className="flex items-center justify-between w-full sm:w-auto gap-2 mb-1.5">
                            <div className="inline-flex bg-[#D4AF37]/10 px-2.5 py-1 border border-[#D4AF37]/30 rounded-full">
                                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.15em] sm:tracking-[0.2em] text-[#D4AF37] flex items-center gap-1.5">
                                    <Key size={12} /> RESTRICTED ACCESS
                                </span>
                            </div>
                            {/* Mobile close button at top right of badge */}
                            <button 
                                onClick={onClose}
                                className="sm:hidden bg-black/80 hover:bg-[#8B0000] text-[#D4AF37] hover:text-white rounded-full border border-[#D4AF37]/50 p-2 transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
                                aria-label="Close Secret Suite"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-serif font-black uppercase tracking-wider sm:tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#FFF] via-[#FFD700] to-[#E5A93C] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] leading-tight">
                            THE SECRET SUITE
                        </h1>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto flex-shrink-0 relative z-20 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
                        <button 
                            onClick={handleClaim}
                            disabled={hasClaimed}
                            className={`group flex-1 sm:flex-initial px-4 sm:px-6 h-10 sm:h-12 rounded-full border border-[#D4AF37]/50 flex items-center justify-center gap-2 transition-all ${
                                hasClaimed 
                                    ? 'bg-black/50 text-gray-500 cursor-not-allowed opacity-80' 
                                    : 'bg-gradient-to-r from-[#8B0000] to-[#4A0000] text-white hover:border-[#D4AF37] shadow-[0_4px_15px_rgba(139,0,0,0.4)] hover:shadow-[0_4px_20px_rgba(212,175,55,0.3)] active:scale-95'
                            }`}
                        >
                            <Gift size={hasClaimed ? 14 : 16} className={hasClaimed ? 'opacity-50' : 'text-[#D4AF37] group-hover:scale-110 transition-transform'} />
                            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider sm:tracking-widest whitespace-nowrap">
                                {hasClaimed ? 'CLAIMED' : 'CLAIM REWARD (+25 PTS)'}
                            </span>
                        </button>

                        <button 
                            onClick={onClose}
                            className="hidden sm:flex bg-black/80 hover:bg-[#8B0000] text-[#D4AF37] hover:text-white rounded-full border border-[#D4AF37]/50 hover:border-[#D4AF37] p-2.5 sm:p-3 transition-all shadow-[0_4px_12px_rgba(0,0,0,0.7)] hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                            aria-label="Close Secret Suite"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid lg:grid-cols-12 gap-5 sm:gap-6 md:gap-8 flex-1">
                    
                    {/* Left Status Panel */}
                    <div className="lg:col-span-4 space-y-4 sm:space-y-6">
                        <div className="bg-[#0a0a0a]/90 backdrop-blur-md border border-[#D4AF37]/20 rounded-2xl p-4 sm:p-6 relative overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.8)]">
                            <h3 className="text-base sm:text-lg font-serif font-black uppercase text-white mb-4 sm:mb-6 flex items-center gap-2.5">
                                <ShieldCheck className="text-[#D4AF37]" size={18} /> 
                                SUITE STATUS
                            </h3>
                            
                            <div className="space-y-2.5 sm:space-y-3 relative z-10">
                                {[
                                    { icon: EyeOff, label: 'SABOTAGE PROTOCOL', status: hasUsedSabotagePower ? 'DEPLOYED' : 'READY', color: hasUsedSabotagePower ? 'text-amber-400' : 'text-emerald-400' },
                                    { icon: ShieldAlert, label: 'PENALTY POLL', status: 'READY', color: 'text-amber-400' },
                                    { icon: Lock, label: 'IDENTITY HIDDEN', status: 'SECURE', color: 'text-blue-400' }
                                ].map((sys, i) => (
                                    <div key={i} className="flex items-center justify-between p-2.5 sm:p-3.5 bg-black/60 rounded-xl border border-white/5">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="p-1.5 sm:p-2 bg-white/5 rounded-lg border border-white/10 shrink-0">
                                                <sys.icon size={14} className={`${sys.color} sm:w-4 sm:h-4`} />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-[10px] sm:text-[11px] font-bold uppercase text-white tracking-wider truncate">{sys.label}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center shrink-0 ml-2">
                                            <span className={`text-[8px] sm:text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/5 border border-white/10 ${sys.color}`}>{sys.status}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-4 sm:mt-6 p-4 sm:p-5 bg-gradient-to-br from-[#1a1a1a] to-black rounded-xl border border-[#D4AF37]/30 shadow-[inset_0_2px_15px_rgba(212,175,55,0.05)] relative z-10">
                                <div className="flex items-center gap-2.5 mb-2 sm:mb-3">
                                    <Sparkles className="text-[#D4AF37]" size={15} />
                                    <span className="font-serif font-bold uppercase text-[#D4AF37] text-xs sm:text-sm tracking-wider sm:tracking-widest">SECRET PERKS</span>
                                </div>
                                <p className="text-gray-400 text-[11px] sm:text-xs leading-relaxed font-normal">
                                    Your identity is completely hidden from the other players in the Season 4 Pool.
                                </p>
                            </div>
                        </div>

                        <div className="bg-[#0a0a0a]/90 backdrop-blur-md border border-[#8B0000]/30 rounded-2xl p-4 sm:p-6 relative overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.8)]">
                            <div className="flex items-center justify-between mb-3 sm:mb-4 relative z-10">
                                <h4 className="font-serif font-bold uppercase text-white text-xs sm:text-sm tracking-wider sm:tracking-widest">ACTIVITY LOG</h4>
                                <Activity size={14} className="text-[#D4AF37] animate-pulse" />
                            </div>
                            <div className="font-mono text-[10px] sm:text-xs text-[#D4AF37]/70 flex flex-col gap-1.5 sm:gap-2 relative z-10 bg-black/80 p-3 sm:p-4 rounded-xl border border-[#D4AF37]/10 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]">
                                <span>&gt; SNEAKING IN... [OK]</span>
                                <span className="animate-pulse">&gt; CHARGING SABOTAGE SYSTEMS... [OK]</span>
                                <span className="text-[#D4AF37]">&gt; TARGET SELECTOR ONLINE.</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Power Panel */}
                    <div className="lg:col-span-8 flex flex-col gap-4 sm:gap-6">
                        {/* Tab Switcher */}
                        <div className="flex bg-[#0a0a0a]/80 backdrop-blur-md rounded-xl sm:rounded-2xl border border-[#D4AF37]/20 p-1 shadow-[0_4px_20px_rgba(0,0,0,0.5)] w-full max-w-xl mx-auto md:mx-0">
                            <button 
                                onClick={() => setActiveTab('sabotage')}
                                className={`flex-1 py-2.5 sm:py-3 px-2 sm:px-4 font-bold uppercase tracking-wider sm:tracking-widest text-[11px] sm:text-xs md:text-sm rounded-lg sm:rounded-xl transition-all whitespace-nowrap text-center
                                    ${activeTab === 'sabotage' ? 'bg-[#D4AF37] text-black shadow-[0_2px_10px_rgba(212,175,55,0.4)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}
                                `}
                            >
                                SABOTAGE
                            </button>
                            <button 
                                onClick={() => setActiveTab('penalty')}
                                className={`flex-1 py-2.5 sm:py-3 px-2 sm:px-4 font-bold uppercase tracking-wider sm:tracking-widest text-[11px] sm:text-xs md:text-sm rounded-lg sm:rounded-xl transition-all whitespace-nowrap text-center
                                    ${activeTab === 'penalty' ? 'bg-[#8B0000] text-white shadow-[0_2px_10px_rgba(139,0,0,0.4)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}
                                `}
                            >
                                PENALTY STRIKE
                            </button>
                        </div>

                        {/* Power Panes */}
                        <div className="flex-1 min-h-[400px] sm:min-h-[500px]">
                            <AnimatePresence mode="wait">
                                {activeTab === 'sabotage' ? (
                                    <motion.div 
                                        key="sabotage"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="h-full bg-[#0a0a0a]/90 backdrop-blur-md border border-[#D4AF37]/20 rounded-2xl sm:rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] p-4 sm:p-6 md:p-8 lg:p-10"
                                    >
                                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-6 mb-6 border-b border-white/10 pb-5 sm:pb-6">
                                            <div>
                                                <h3 className="text-lg sm:text-xl md:text-2xl font-serif font-black uppercase text-white tracking-wider mb-1.5">
                                                    SABOTAGE <span className="text-[#D4AF37]">BOARD</span>
                                                </h3>
                                                <p className="text-gray-400 font-medium text-xs sm:text-sm max-w-md leading-relaxed">
                                                    Select a player to sabotage their prediction picks for the upcoming <strong className="text-white">Week {followingWeek}</strong>.
                                                </p>
                                            </div>
                                            
                                            <div className="relative w-full md:w-64 mt-1 md:mt-0">
                                                <select 
                                                    value={targetUserId || ''}
                                                    onChange={(e) => setTargetUserId(e.target.value)}
                                                    className="w-full bg-[#111] border border-[#D4AF37]/30 rounded-xl text-white p-3 sm:p-3.5 pl-10 sm:pl-11 focus:outline-none focus:border-[#D4AF37] cursor-pointer font-bold uppercase text-[10px] sm:text-xs tracking-wider sm:tracking-widest appearance-none shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                                                >
                                                    <option value="" disabled>SELECT TARGET</option>
                                                    {allUsers.filter(u => u.id !== user.id && u.role !== 'admin' && !u.isBanned).map(u => (
                                                        <option key={u.id} value={u.id}>{u.username}</option>
                                                    ))}
                                                </select>
                                                <Search size={15} className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 text-[#D4AF37]" />
                                            </div>
                                        </div>

                                        {targetUser ? (
                                            <motion.div 
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8"
                                            >
                                                <div className="lg:col-span-4 flex flex-col items-center justify-center p-4 sm:p-6 bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0a] rounded-2xl border border-white/5 self-start w-full">
                                                    <AvatarDisplay user={targetUser} className="w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full border-[3px] border-[#D4AF37] bg-black shadow-[0_0_20px_rgba(212,175,55,0.2)] mb-3 sm:mb-4" />
                                                    <h4 className="text-base sm:text-lg font-serif font-black text-white uppercase mb-3 text-center tracking-wider">{targetUser.username}</h4>
                                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-rose-500/10 border border-rose-500/30 rounded-full">
                                                        <Target size={13} className="text-[#E84855] animate-pulse" />
                                                        <span className="text-[9px] font-bold uppercase text-[#E84855] tracking-widest leading-none">TARGET LOCKED</span>
                                                    </div>
                                                </div>

                                                <div className="lg:col-span-8 flex flex-col gap-3.5 sm:gap-4 w-full">
                                                    <div className="bg-black/40 p-3 sm:p-4 rounded-xl border border-white/5 mb-1">
                                                        <p className="text-[10px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider sm:tracking-widest flex items-center gap-2">
                                                            <Activity size={14} className="text-[#D4AF37] shrink-0" /> SABOTAGE WEEK: <span className="text-white">WEEK {followingWeek} (PART 1)</span>
                                                        </p>
                                                    </div>

                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                                        {renderSabotageSlot('Shield Winner', 'hohId')}
                                                        {renderSabotageSlot('Save / Twist Winner', 'vetoId')}
                                                        {renderSabotageSlot('Suspect 1', 'nominee1Id')}
                                                        {renderSabotageSlot('Suspect 2', 'nominee2Id')}
                                                    </div>
                                                    {renderSabotageSlot('Eliminated Player', 'evictedId')}
                                                    
                                                    {hasUsedSabotagePower && sabotagedDetail && (
                                                        <div className="mt-3 sm:mt-4 p-3.5 sm:p-4 rounded-xl bg-[#8B0000]/10 border border-[#8B0000]/30 flex items-start gap-3 sm:gap-4 animate-in fade-in">
                                                            <AlertCircle size={18} className="text-[#E84855] shrink-0 mt-0.5" />
                                                            <div>
                                                                <p className="text-xs font-bold text-white uppercase tracking-wider mb-1">SABOTAGE ACTIVE</p>
                                                                <p className="text-[11px] sm:text-xs text-gray-300 leading-relaxed font-medium">
                                                                    You blocked <strong className="text-[#D4AF37]">{sabotagedDetail.username}</strong>&apos;s <strong className="text-white">{sabotagedDetail.slot === 'hohId' ? 'Shield Winner' : sabotagedDetail.slot === 'vetoId' ? 'Save / Twist Winner' : sabotagedDetail.slot === 'nominee1Id' ? 'Suspect 1' : sabotagedDetail.slot === 'nominee2Id' ? 'Suspect 2' : 'Eliminated Player'}</strong> pick for Week {followingWeek}. Their entry for this slot is locked.
                                                                </p>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {!hasUsedSabotagePower && (
                                                        <div className="mt-3 sm:mt-4 p-3.5 sm:p-4 rounded-xl bg-[#D4AF37]/5 border border-[#D4AF37]/20 flex items-start gap-3 sm:gap-4">
                                                            <AlertCircle size={18} className="text-[#D4AF37] shrink-0 mt-0.5" />
                                                            <div>
                                                                <p className="text-xs font-bold text-white uppercase tracking-wider mb-1">HOW IT WORKS</p>
                                                                <p className="text-[11px] sm:text-xs text-gray-400 leading-relaxed font-medium">
                                                                    Select <strong className="text-white">ONE</strong> player and block <strong className="text-white">ONE</strong> of their weekly picks for next week.
                                                                </p>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </motion.div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center py-16 sm:py-24 text-center">
                                                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#111] border border-[#D4AF37]/20 flex items-center justify-center mb-4 sm:mb-6 shadow-[inset_0_2px_15px_rgba(212,175,55,0.05)]">
                                                    <EyeOff size={28} className="text-[#D4AF37]/50 sm:w-8 sm:h-8" />
                                                </div>
                                                <h3 className="text-base sm:text-lg md:text-xl font-serif font-bold text-white uppercase tracking-wider sm:tracking-widest mb-2">CHOOSE A PLAYER</h3>
                                                <p className="text-gray-500 font-medium text-xs md:text-sm max-w-xs sm:max-w-none">Select a pool member from the menu above to target them.</p>
                                            </div>
                                        )}
                                    </motion.div>
                                ) : (
                                    <motion.div 
                                        key="penalty"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="h-full bg-[#0a0a0a]/90 backdrop-blur-md border border-[#8B0000]/30 rounded-2xl sm:rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] p-4 sm:p-6 md:p-10 relative overflow-hidden"
                                    >
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-[#8B0000]/10 rounded-full blur-[80px] pointer-events-none -translate-y-1/2 translate-x-1/4"></div>
                                        
                                        <div className="relative z-10 h-full flex flex-col">
                                            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-6 mb-6 md:mb-8 border-b border-white/10 pb-5 sm:pb-6">
                                                <div>
                                                    <h3 className="text-lg sm:text-xl md:text-2xl font-serif font-black uppercase text-white tracking-wider mb-1.5">PENALTY <span className="text-[#E84855]">STRIKE</span></h3>
                                                    <p className="text-gray-400 font-medium text-xs sm:text-sm max-w-md leading-relaxed">Launch a public penalty referendum. The loser will suffer a 25 point reduction in their season standing.</p>
                                                </div>
                                                
                                                <div className="px-3 py-1.5 rounded-full border border-[#E84855]/30 bg-[#8B0000]/20">
                                                    <span className="text-[10px] font-bold uppercase text-[#E84855] tracking-widest flex items-center gap-2">
                                                        <Zap size={12} /> POWER READY
                                                    </span>
                                                </div>
                                            </div>

                                            {!pollActive ? (
                                                <div className="flex-1 grid md:grid-cols-12 gap-6 md:gap-8 items-center">
                                                    <div className="md:col-span-7 space-y-4 sm:space-y-5">
                                                        {poll?.resolved && (
                                                            <div className="bg-amber-500/10 border border-amber-500/30 p-3.5 rounded-xl space-y-2">
                                                                <div className="flex justify-between items-center">
                                                                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">Previous Nomination Referendum Concluded</span>
                                                                    <span className="text-[9px] text-gray-400 font-bold">{Object.keys(poll.votes || {}).length} Votes Cast</span>
                                                                </div>
                                                                <p className="text-xs text-gray-300">
                                                                    {poll.victimId ? `Penalized: ${allUsers.find(u => u.id === poll.victimId)?.username || 'Nominee'} (-25 pts)` : 'Referendum ended with no victim.'}
                                                                </p>
                                                                {user.role === 'admin' && onReopenPenaltyPoll && (
                                                                    <button
                                                                        onClick={onReopenPenaltyPoll}
                                                                        className="w-full mt-1 py-1.5 px-3 bg-amber-600 hover:bg-amber-500 text-white font-bold text-[10px] uppercase rounded-lg transition-colors flex items-center justify-center gap-1.5"
                                                                    >
                                                                        <RotateCcw size={12} /> Reopen Previous Nomination Vote
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}

                                                        <div className="space-y-1.5 sm:space-y-2">
                                                            <label className="text-[10px] font-bold uppercase text-gray-400 tracking-widest pl-1">Primary Target</label>
                                                            <select 
                                                                value={nominee1}
                                                                onChange={(e) => setNominee1(e.target.value)}
                                                                className="w-full bg-[#111] text-white p-3.5 sm:p-4 rounded-xl border border-white/10 focus:border-[#E84855] outline-none font-bold uppercase text-[10px] sm:text-xs tracking-wider sm:tracking-widest cursor-pointer appearance-none shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] transition-colors"
                                                            >
                                                                <option value="" disabled>SELECT NOMINEE 1</option>
                                                                {allUsers.filter(u => u.id !== user.id && u.id !== nominee2 && u.role !== 'admin' && !u.isBanned).map(u => (
                                                                    <option key={u.id} value={u.id}>{u.username}</option>
                                                                ))}
                                                            </select>
                                                        </div>

                                                        <div className="space-y-1.5 sm:space-y-2">
                                                            <label className="text-[10px] font-bold uppercase text-gray-400 tracking-widest pl-1">Secondary Target</label>
                                                            <select 
                                                                value={nominee2}
                                                                onChange={(e) => setNominee2(e.target.value)}
                                                                className="w-full bg-[#111] text-white p-3.5 sm:p-4 rounded-xl border border-white/10 focus:border-[#E84855] outline-none font-bold uppercase text-[10px] sm:text-xs tracking-wider sm:tracking-widest cursor-pointer appearance-none shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] transition-colors"
                                                            >
                                                                <option value="" disabled>SELECT NOMINEE 2</option>
                                                                {allUsers.filter(u => u.id !== user.id && u.id !== nominee1 && u.role !== 'admin' && !u.isBanned).map(u => (
                                                                    <option key={u.id} value={u.id}>{u.username}</option>
                                                                ))}
                                                            </select>
                                                        </div>

                                                        <motion.button 
                                                            whileHover={{ scale: 1.02 }}
                                                            whileTap={{ scale: 0.98 }}
                                                            onClick={handleStartPoll}
                                                            disabled={!nominee1 || !nominee2}
                                                            className="w-full py-3.5 sm:py-4 mt-2 sm:mt-4 rounded-xl bg-gradient-to-r from-[#8B0000] to-[#E84855] text-white font-serif font-black uppercase text-base sm:text-lg tracking-wider sm:tracking-widest transition-all shadow-[0_5px_20px_rgba(232,72,85,0.3)] hover:shadow-[0_8px_25px_rgba(232,72,85,0.5)] disabled:opacity-50 disabled:cursor-not-allowed border border-[#ff5a6b]"
                                                        >
                                                            LAUNCH POLL
                                                        </motion.button>
                                                    </div>
                                                    
                                                    <div className="hidden md:flex md:col-span-5 flex-col items-center justify-center p-6 sm:p-8 bg-black/40 rounded-2xl border border-white/5 h-full">
                                                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#8B0000]/20 flex items-center justify-center mb-4 sm:mb-6 border border-[#E84855]/30 shadow-[0_0_20px_rgba(232,72,85,0.2)]">
                                                            <ShieldAlert size={26} className="text-[#E84855]" />
                                                        </div>
                                                        <h4 className="text-xs sm:text-sm font-serif font-bold text-white uppercase text-center mb-2.5 tracking-widest">TACTICAL ENGAGEMENT</h4>
                                                        <p className="text-gray-400 text-xs text-center leading-relaxed font-medium">
                                                            You are about to initiate a public poll. The whole house will receive a notification to vote. Your identity as the source remains hidden.
                                                        </p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex-1 flex flex-col gap-6 sm:gap-10 items-center justify-center py-4 sm:py-6">
                                                    <div className="flex items-center justify-center gap-3 sm:gap-8 md:gap-12 w-full max-w-2xl px-2 sm:px-4">
                                                        {[
                                                            { u: n1, votes: voteCounts.n1, color: 'text-[#E84855]' },
                                                            { label: 'VS', isCenter: true },
                                                            { u: n2, votes: voteCounts.n2, color: 'text-[#00E5FF]' }
                                                        ].map((item, i) => item.isCenter ? (
                                                            <div key={i} className="text-xl sm:text-3xl md:text-4xl font-serif font-black text-gray-600 italic shrink-0">VS</div>
                                                        ) : (
                                                            <div key={i} className="flex-1 flex flex-col items-center min-w-0">
                                                                <AvatarDisplay user={item.u} className={`w-16 h-16 sm:w-24 sm:h-24 md:w-32 md:h-32 rounded-full border-[3px] border-white/10 relative z-10 bg-[#111] shadow-[0_10px_30px_rgba(0,0,0,0.5)] mb-2 sm:mb-4`} />
                                                                <h4 className="text-xs sm:text-sm md:text-base font-bold text-white uppercase tracking-wider mb-2 text-center truncate w-full">{item.u?.username}</h4>
                                                                <div className={`text-2xl sm:text-4xl md:text-5xl font-serif font-black ${item.color} drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]`}>{item.votes}</div>
                                                                <span className="text-[8px] sm:text-[9px] font-bold uppercase text-gray-500 tracking-widest mt-0.5">VOTES</span>
                                                                
                                                                <div className="w-full max-w-[100px] sm:max-w-[120px] mt-3 sm:mt-5 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                                                    <motion.div 
                                                                        initial={{ width: 0 }}
                                                                        animate={{ width: `${(item.votes / (voteCounts.total || 1)) * 100}%` }}
                                                                        className={`h-full ${item.color.replace('text-', 'bg-')} rounded-full shadow-[0_0_10px_currentColor]`}
                                                                    />
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    
                                                    <div className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2.5">
                                                        <Activity className="text-emerald-400 animate-pulse" size={15} />
                                                        <span className="text-[9px] sm:text-[10px] md:text-xs font-bold uppercase text-emerald-400 tracking-widest">POLL LIVE: WAITING FOR ADMIN</span>
                                                    </div>


                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SecretHohSuite;
