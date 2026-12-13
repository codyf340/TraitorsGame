import React, { useMemo, useState } from 'react';
import { UserProfile, GameState, PointHistoryEntry, Houseguest } from '../types';
import { 
    Coins, Search, X, Trophy, Calendar, Sparkles, ChevronRight, Dices
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
    user: UserProfile;
    gameState?: GameState;
}

const PointsHistoryPage: React.FC<Props> = ({ user, gameState }) => {
    const history = useMemo(() => {
        return [...(user.pointsHistory || [])].sort((a, b) => b.timestamp - a.timestamp);
    }, [user.pointsHistory]);

    // Search and filters
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState<'all' | 'gains'>('all');
    const [selectedWeek, setSelectedWeek] = useState<string>('all');
    const [selectedEntry, setSelectedEntry] = useState<PointHistoryEntry | null>(null);

    // Simple, human stats
    const stats = useMemo(() => {
        let positiveGains = 0;
        let weeklyPoints = 0;
        
        history.forEach(entry => {
            if (entry.amount > 0) {
                positiveGains += entry.amount;
            }
            if (gameState && entry.week === gameState.currentWeek) {
                weeklyPoints += entry.amount;
            }
        });

        // Determine general standing level
        const currentPoints = user.lifetimePoints;
        let levelTitle = "New Member";
        let nextMilestone = 1000;
        
        if (currentPoints >= 5000) {
            levelTitle = "Pool Champion 👑";
            nextMilestone = 10000;
        } else if (currentPoints >= 2500) {
            levelTitle = "Top Contender 🏆";
            nextMilestone = 5000;
        } else if (currentPoints >= 1000) {
            levelTitle = "Round Table Leader ⚡";
            nextMilestone = 2500;
        }

        const percentageToMilestone = Math.min(100, Math.floor((currentPoints / nextMilestone) * 100));

        return {
            positiveGains,
            weeklyPoints,
            levelTitle,
            nextMilestone,
            percentageToMilestone
        };
    }, [history, user.lifetimePoints]);

    // Gather unique weeks for filter option dropdown
    const weeksAvailable = useMemo(() => {
        const weeks = new Set<string>();
        history.forEach(entry => {
            if (entry.week !== undefined && entry.week !== null) {
                const wkNum = Number(entry.week);
                if (!isNaN(wkNum)) {
                    weeks.add(wkNum === 0 ? 'Pre-Season' : `Week ${wkNum}`);
                } else {
                    weeks.add(String(entry.week));
                }
            }
        });
        return Array.from(weeks).sort((a, b) => {
            if (a === 'Pre-Season') return 1;
            if (b === 'Pre-Season') return -1;
            const numA = parseInt(a.replace('Week ', '')) || 0;
            const numB = parseInt(b.replace('Week ', '')) || 0;
            return numB - numA; // Descending order
        });
    }, [history]);

    // Filtering logic
    const filteredAndSorted = useMemo(() => {
        return history.filter(entry => {
            const matchesSearch = entry.reason.toLowerCase().includes(search.toLowerCase());
            
            let matchesType = true;
            if (filterType === 'gains') matchesType = entry.amount > 0;

            let matchesWeek = true;
            if (selectedWeek !== 'all') {
                const wkNum = entry.week !== undefined && entry.week !== null ? Number(entry.week) : NaN;
                const entryWeek = !isNaN(wkNum)
                    ? (wkNum === 0 ? 'Pre-Season' : `Week ${wkNum}`)
                    : String(entry.week || '');
                matchesWeek = entryWeek === selectedWeek;
            }

            return matchesSearch && matchesType && matchesWeek;
        });
    }, [history, search, filterType, selectedWeek]);

    // Find houseguests linked with the event point logic
    const findLinkedHouseguest = (reason: string, houseguests: Houseguest[]) => {
        return houseguests.find(hg => reason.toLowerCase().includes(hg.name.toLowerCase()));
    };

    return (
        <div id="points-history" className="max-w-4xl mx-auto space-y-6 pb-24 px-4 pt-6 select-none font-sans text-gray-200">
            
            {/* Header Scoreboard - Scottish Manor plaque */}
            <div className="relative p-6 md:p-8 bg-gradient-to-br from-[#141112] via-[#090809] to-black border-2 border-[#D4AF37]/80 rounded-3xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.95),inset_0_2px_25px_rgba(212,175,55,0.2)]">
                {/* Repeating fine pattern */}
                <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, #D4AF37 1.5px, transparent 1.5px)", backgroundSize: "14px 14px" }} />
                
                {/* Subtle crimson highlight */}
                <div className="absolute inset-0 bg-[#8B111C]/10 pointer-events-none" />

                {/* Golden wire mesh border stitch */}
                <div className="absolute inset-2 rounded-2xl border border-dashed border-[#D4AF37]/35 pointer-events-none" />

                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
                        <div className="bg-black/80 border-2 border-[#D4AF37] p-3.5 rounded-full shadow-[0_0_15px_rgba(212,175,55,0.4)]">
                            <Coins size={30} className="text-[#D4AF37]" />
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-3.5xl font-serif font-black text-transparent bg-clip-text bg-gradient-to-b from-[#FFF] via-[#FFD700] to-[#E5A93C] uppercase tracking-[0.05em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] leading-none mb-1">
                                POINTS HISTORY
                            </h1>
                            <p className="text-[10px] text-amber-500 font-bold uppercase tracking-[0.2em] leading-none">
                                Your recent points and activity log
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 md:gap-8 w-full md:w-auto border-t md:border-t-0 md:border-l border-[#D4AF37]/25 pt-4 md:pt-0 md:pl-8 text-center md:text-left">
                        <div>
                            <span className="text-[8.5px] text-gray-400 font-extrabold uppercase tracking-widest block">TOTAL</span>
                            <div className="text-xl md:text-2xl font-black text-[#D4AF37] tracking-tight">{user.lifetimePoints.toLocaleString()}</div>
                        </div>
                        <div>
                            <span className="text-[8.5px] text-gray-400 font-extrabold uppercase tracking-widest block">EARNED</span>
                            <div className="text-xl md:text-2xl font-black text-emerald-400 tracking-tight">+{stats.positiveGains.toLocaleString()}</div>
                        </div>
                        <div>
                            <span className="text-[8.5px] text-gray-400 font-extrabold uppercase tracking-widest block">THIS WEEK</span>
                            <div className="text-xl md:text-2xl font-black text-sky-400 tracking-tight">{stats.weeklyPoints > 0 ? '+' : ''}{stats.weeklyPoints.toLocaleString()}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Sub-Standing and Progress */}
            <div className="bg-gradient-to-br from-[#07160c] to-[#010804] border-2 border-[#D4AF37]/35 p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl relative overflow-hidden">
                <div className="absolute inset-0 bg-[#021d0e]/20 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #010d06 0px, #010d06 3px, transparent 3px, transparent 12px)' }} />

                <div className="flex items-center gap-3 relative z-10 w-full md:w-auto">
                    <Trophy className="text-[#D4AF37] shrink-0" size={22} />
                    <div>
                        <span className="text-[8.5px] text-gray-400 uppercase tracking-widest block">YOUR RANK</span>
                        <span className="text-sm font-black text-white uppercase tracking-wider">{stats.levelTitle}</span>
                    </div>
                </div>

                <div className="w-full md:w-64 space-y-1.5 shrink-0 relative z-10">
                    <div className="flex justify-between text-[9px] text-[#D4AF37] font-extrabold uppercase tracking-wider">
                        <span>Milestone Progress</span>
                        <span>{user.lifetimePoints} / {stats.nextMilestone} Points</span>
                    </div>
                    <div className="w-full bg-black/60 h-2.5 rounded-full overflow-hidden border border-zinc-800 shadow-inner">
                        <div 
                            className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 rounded-full transition-all duration-500" 
                            style={{ width: `${stats.percentageToMilestone}%` }} 
                        />
                    </div>
                </div>
            </div>

            {/* Quick Actions & Filters - Casino Table Felt Style panel */}
            <div className="bg-gradient-to-br from-[#07160c] to-[#010804] border-2 border-[#D4AF37]/35 rounded-2xl p-5 space-y-4 shadow-xl">
                <div className="flex flex-col sm:flex-row gap-3">
                    
                    {/* Search Field */}
                    <div className="relative flex-grow">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4AF37]" size={16} />
                        <input 
                            type="text"
                            placeholder="Search history..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-black/60 border border-[#D4AF37]/30 rounded-lg py-2.5 pl-10 pr-4 text-xs text-white placeholder-zinc-500 outline-none focus:border-[#D4AF37] transition-all uppercase tracking-wider font-semibold"
                        />
                    </div>

                    {/* Week Picker */}
                    {weeksAvailable.length > 0 && (
                        <div className="relative shrink-0 w-full sm:w-44">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-[#D4AF37]" size={14} />
                            <select 
                                value={selectedWeek}
                                onChange={(e) => setSelectedWeek(e.target.value)}
                                className="w-full bg-black/60 border border-[#D4AF37]/30 rounded-lg py-2.5 pr-8 pl-9 text-xs text-white uppercase tracking-wider font-bold appearance-none outline-none cursor-pointer focus:border-[#D4AF37] transition-colors"
                            >
                                <option value="all">ALL SESSIONS</option>
                                {weeksAvailable.map(wk => (
                                    <option key={wk} value={wk}>{wk.toUpperCase()}</option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                {/* Switch Filters Type */}
                <div className="flex gap-2 flex-wrap">
                    {[
                        { id: 'all', label: 'All History' },
                        { id: 'gains', label: 'Points Earned' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            id={`tab-filter-${tab.id}`}
                            onClick={() => setFilterType(tab.id as any)}
                            className={`
                                px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all cursor-pointer border
                                ${filterType === tab.id 
                                    ? 'bg-[#D4AF37] text-black border-[#D4AF37] shadow-md font-black' 
                                    : 'bg-black/60 text-stone-400 border-[#D4AF37]/20 hover:bg-black/80 hover:text-white'}
                            `}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* List Activity Trail */}
            <div className="space-y-3">
                {filteredAndSorted.length === 0 ? (
                    <div className="text-center py-16 bg-[#040f07] border-2 border-[#D4AF37]/25 rounded-2xl shadow-xl">
                        <Dices className="text-[#D4AF37]/30 mx-auto mb-3" size={40} />
                        <h4 className="text-sm font-black text-white uppercase tracking-widest">No activities found</h4>
                        <p className="text-stone-500 text-[10px] uppercase mt-1 tracking-wider">
                            No activity yet. Make predictions to earn points!
                        </p>
                    </div>
                ) : (
                    filteredAndSorted.map((entry) => {
                        const hg = gameState ? findLinkedHouseguest(entry.reason, gameState.houseguests) : undefined;
                        const isPlus = entry.amount >= 0;
                        
                        return (
                            <div 
                                key={entry.id}
                                id={`entry-${entry.id}`}
                                onClick={() => setSelectedEntry(entry)}
                                className="group relative bg-black/90 border-2 border-[#D4AF37]/20 rounded-xl p-4 transition-all duration-200 hover:border-[#D4AF37] hover:bg-black cursor-pointer flex justify-between items-center shadow-[0_5px_15px_rgba(0,0,0,0.9)]"
                            >
                                <div className="flex items-center gap-4">
                                    {/* Casino Chip Styled gain/spent indicator */}
                                    <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-xs font-black font-mono border-2 border-dashed ${
                                        isPlus 
                                            ? 'bg-emerald-900/20 border-emerald-500/40 text-emerald-400' 
                                            : 'bg-red-950/20 border-rose-500/40 text-rose-400'
                                    }`}
                                         style={{ backgroundImage: 'repeating-conic-gradient(from 0deg, #111 0deg 45deg, #050505 45deg 90deg)' }}>
                                        {isPlus ? '♣' : '♦'}
                                    </div>

                                    <div className="space-y-0.5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[9px] font-bold text-gray-500 tracking-wider">
                                                {new Date(entry.timestamp).toLocaleDateString(undefined, { 
                                                    month: 'short', 
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </span>
                                            {entry.week !== undefined && (
                                                <span className="text-[8px] font-black px-1.5 py-0.2 rounded bg-black border border-zinc-800 text-[#D4AF37] uppercase">
                                                    {entry.week === 0 ? 'Pre-Season' : `Wk ${entry.week}`}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs font-bold text-white/95 group-hover:text-[#D4AF37] transition-colors tracking-wide uppercase">
                                            {entry.reason}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                    {hg && (
                                        <img 
                                            src={hg.imageUrl} 
                                            alt={hg.name} 
                                            className="w-7 h-7 rounded-lg object-cover border border-[#D4AF37]/30 hidden sm:block shadow-md"
                                            referrerPolicy="no-referrer"
                                        />
                                    )}

                                    <div className={`font-mono font-black text-sm tracking-tight px-3 py-1 bg-black/60 rounded-lg border border-zinc-900 shadow-inner ${isPlus ? 'text-[#FFEA85]' : 'text-red-500'}`}>
                                        {isPlus ? '+' : ''}{entry.amount}
                                    </div>
                                    <ChevronRight className="text-stone-600 group-hover:text-[#D4AF37] transition-colors shadow-sm" size={16} />
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Premium Payout Receipt popup modal */}
            <AnimatePresence>
                {selectedEntry && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
                        onClick={() => setSelectedEntry(null)}
                    >
                        <motion.div 
                            initial={{ scale: 0.95, y: 15 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 15 }}
                            className="w-full max-w-sm bg-[#06180d] border-4 border-[#D4AF37] rounded-3xl p-6 space-y-6 relative overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.95)]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Felt background texture */}
                            <div className="absolute inset-0 bg-[#021d0e]/40 opacity-[0.8] pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #010d06 0px, #010d06 3px, transparent 3px, transparent 12px)' }} />
                            <div className="absolute inset-2 rounded-2xl border border-dashed border-[#D4AF37]/30 pointer-events-none" />

                            <div className="relative z-10 flex items-center justify-between border-b border-[#D4AF37]/30 pb-4">
                                <div className="space-y-0.5">
                                    <h4 className="text-xs font-black text-[#D4AF37] tracking-widest uppercase">POINTS DETAIL</h4>
                                    <p className="text-[8.5px] text-gray-400 uppercase font-mono">Official Record</p>
                                </div>
                                <button 
                                    onClick={() => setSelectedEntry(null)}
                                    className="p-1 rounded-lg border border-[#D4AF37]/30 text-[#D4AF37] hover:bg-black bg-black/40 transition-colors"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            <div className="relative z-10 text-center space-y-1">
                                <span className="text-[9px] text-gray-400 uppercase tracking-widest block">POINTS AWARDED</span>
                                <div className={`text-4xl font-black tracking-tight drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)] ${selectedEntry.amount >= 0 ? 'text-[#FFEA85]' : 'text-red-500'}`}>
                                    {selectedEntry.amount >= 0 ? '+' : ''}{selectedEntry.amount} <span className="text-xs text-white/50">PTS</span>
                                </div>
                            </div>

                            <div className="relative z-10 space-y-3 text-xs border-t border-b border-[#D4AF37]/20 py-4 font-bold max-w-full">
                                <div className="flex justify-between gap-4">
                                    <span className="text-gray-400 uppercase tracking-widest text-[9px]">Description</span>
                                    <span className="text-white uppercase font-black text-right max-w-[70%]" style={{ overflowWrap: 'break-word' }}>{selectedEntry.reason}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400 uppercase tracking-widest text-[9px]">Session Week</span>
                                    <span className="text-white uppercase">{selectedEntry.week === 0 ? 'Pre-Season' : `Week ${selectedEntry.week}`}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400 uppercase tracking-widest text-[9px]">Timestamp</span>
                                    <span className="text-white uppercase">{new Date(selectedEntry.timestamp).toLocaleString()}</span>
                                </div>
                            </div>

                            {gameState && findLinkedHouseguest(selectedEntry.reason, gameState.houseguests) && (
                                <div className="relative z-10 p-3 bg-black/60 rounded-xl flex items-center gap-3 border border-[#D4AF37]/25">
                                    {(() => {
                                        const hg = findLinkedHouseguest(selectedEntry.reason, gameState.houseguests)!;
                                        return (
                                            <>
                                                <img 
                                                    src={hg.imageUrl} 
                                                    alt={hg.name} 
                                                    className="w-10 h-10 object-cover rounded-md border border-[#D4AF37]/35"
                                                    referrerPolicy="no-referrer"
                                                />
                                                <div>
                                                    <h5 className="text-xs font-black text-white uppercase tracking-wider">{hg.name}</h5>
                                                    <p className="text-[9px] text-[#D4AF37] uppercase tracking-widest font-black">
                                                        STATUS • <span className={hg.status === 'active' ? 'text-emerald-400' : 'text-stone-400'}>{hg.status.toUpperCase()}</span>
                                                    </p>
                                                </div>
                                            </>
                                        );
                                    })()}
                                </div>
                            )}

                            <button 
                                onClick={() => setSelectedEntry(null)}
                                className="relative z-10 w-full bg-[#D4AF37] text-black font-black uppercase text-xs tracking-widest py-3 rounded-xl transition-all shadow-[0_5px_15px_rgba(212,175,55,0.4)]"
                            >
                                Close
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
};

export default PointsHistoryPage;
