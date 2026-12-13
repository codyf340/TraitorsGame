import React, { useState, useMemo, useEffect } from 'react';
import { UserProfile, ShopItem, GameState } from '../types';
import { ChevronUp, ChevronDown, ArrowLeft, Star, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AvatarDisplay } from './AvatarDisplay';

interface Props {
  users: UserProfile[];
  currentUser: UserProfile;
  shopItems: ShopItem[];
  gameState: GameState;
  onBack?: () => void;
}

const PodiumCard = ({ user, rank, gameState, selectedPeriod }: { user: UserProfile & { displayPoints: number }, rank: 1 | 2 | 3, gameState: GameState, selectedPeriod: 'weekly' | 'all-time' }) => {
    if (!user) return <div className="flex-1"></div>;

    const isFirst = rank === 1;
    const isSecond = rank === 2;

    const order = isFirst ? 'order-2' : isSecond ? 'order-1' : 'order-3';

    // Premium metallic colors for each rank
    const colors = {
        1: { border: 'border-[#D4AF37]', shadow: 'shadow-[0_0_15px_rgba(212,175,55,0.4)]', bg: 'bg-gradient-to-b from-[#D4AF37] via-[#FFF8DC] to-[#8B6508]', text: 'text-black' },
        2: { border: 'border-slate-300', shadow: 'shadow-[0_0_15px_rgba(203,213,225,0.2)]', bg: 'bg-gradient-to-b from-slate-300 via-slate-100 to-slate-500', text: 'text-black' },
        3: { border: 'border-amber-700', shadow: 'shadow-[0_0_15px_rgba(180,83,9,0.2)]', bg: 'bg-gradient-to-b from-amber-700 via-amber-500 to-amber-900', text: 'text-white' }
    };

    const color = colors[rank];

    const isSeasonFinished = (gameState.history || []).some(h => !!h.seasonWinnerId) || (gameState.publishedEvents || []).includes('seasonWinner');
    const showTitles = selectedPeriod === 'all-time' && isSeasonFinished;

    const getRankTitle = () => {
        if (showTitles) {
            return rank === 1 ? '🥇 CHAMPION' : rank === 2 ? '🥈 RUNNER-UP' : '🥉 FINALIST';
        }
        return rank === 1 ? '🥇 1ST PLACE' : rank === 2 ? '🥈 2ND PLACE' : '🥉 3RD PLACE';
    };

    return (
        <div className={`flex flex-col items-center flex-1 min-w-[100px] md:min-w-[110px] ${order} relative group`}>
            {/* Avatar & Info */}
            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: rank * 0.1 }}
                className="flex flex-col items-center mb-0 z-20 relative text-center"
            >
                <div className="relative mb-3">
                    <AvatarDisplay 
                        user={user} 
                        className={`w-20 h-20 md:w-24 md:h-24 rounded-full border-[3px] ${color.border} shadow-[0_4px_10px_rgba(0,0,0,0.5)] bg-[#111] group-hover:scale-110 transition-all`}
                    />
                    {isFirst && showTitles && (
                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 text-3xl animate-[bounce_2.5s_infinite] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                            👑
                        </div>
                    )}
                    <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 bg-gradient-to-r ${isFirst ? 'from-[#D4AF37] to-[#8B6508]' : isSecond ? 'from-slate-400 to-slate-600' : 'from-amber-600 to-amber-800'} text-black text-[8px] font-bold px-2.5 py-0.5 rounded-full border border-black tracking-widest whitespace-nowrap z-30 shadow-[0_2px_5px_rgba(0,0,0,0.5)]`}>
                        {getRankTitle()}
                    </div>
                </div>
                
                <div className="space-y-1 mb-2">
                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                        <span className="text-white font-bold text-xs md:text-sm uppercase tracking-wider block truncate max-w-[90px] md:max-w-[110px]">
                            {user.username}
                        </span>
                        {(user.badges || []).includes('VIP_High_Roller') && (
                            <span className="bg-gradient-to-r from-[#FFD700] via-[#F5D061] to-[#D4AF37] text-black font-black text-[8px] md:text-[9px] px-1.5 py-0.5 rounded-full border border-amber-300 uppercase tracking-wider shadow-sm flex items-center shrink-0">
                                VIP
                            </span>
                        )}
                    </div>
                    <div className="bg-black/60 border border-[#D4AF37]/30 rounded px-2 py-0.5 shadow-[inset_0_1px_3px_rgba(0,0,0,0.8)]">
                        <span className="font-mono font-bold text-[10px] text-[#D4AF37] tracking-widest">
                            {user.displayPoints.toLocaleString()}
                        </span>
                    </div>
                </div>
            </motion.div>

            {/* Podium Block */}
            <motion.div 
                initial={{ height: 0 }}
                animate={{ height: isFirst ? 140 : isSecond ? 100 : 80 }}
                transition={{ type: 'spring', stiffness: 100, damping: 15 }}
                className={`w-[85%] ${color.bg} border-2 border-b-0 border-black relative flex items-center justify-center rounded-t-xl overflow-hidden shadow-[inset_0_2px_4px_rgba(255,255,255,0.4)] ${isFirst ? 'z-10' : 'z-0'}`}
            >
                <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: "radial-gradient(#000 1.5px, transparent 1.5px)", backgroundSize: "6px 6px" }}></div>
                <span className={`font-serif font-black text-5xl md:text-6xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] opacity-80 ${color.text}`}>
                    {rank}
                </span>
            </motion.div>
        </div>
    );
};

const Leaderboard: React.FC<Props> = ({ users, currentUser, shopItems, gameState, onBack }) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'weekly' | 'all-time'>('weekly');
  const [targetWeek, setTargetWeek] = useState<number>(gameState.currentWeek !== undefined ? gameState.currentWeek : 1);

  useEffect(() => {
      if (gameState.currentWeek !== undefined) {
          setTargetWeek(gameState.currentWeek);
      }
  }, [gameState.currentWeek]);

  const sortedUsers = useMemo(() => {
      return [...users].map(u => {
          let displayPoints = 0;
          if (selectedPeriod === 'all-time') {
              displayPoints = u.lifetimePoints || 0;
          } else {
              displayPoints = (u.pointsHistory || [])
                  .filter(entry => entry.week === targetWeek)
                  .reduce((sum, entry) => sum + entry.amount, 0);
          }
          
          return {
              ...u,
              displayPoints: displayPoints || 0
          };
      }).sort((a, b) => {
          if (b.displayPoints !== a.displayPoints) {
              return b.displayPoints - a.displayPoints;
          }
          return a.username.localeCompare(b.username);
      });
  }, [users, selectedPeriod, targetWeek]);

  const top3 = sortedUsers.slice(0, 3);
  const rest = sortedUsers.slice(3);

  const availableWeeks = useMemo(() => {
      const weeks = new Set<number>();
      users.forEach(u => {
          (u.pointsHistory || []).forEach(entry => {
              if (entry.week !== undefined) weeks.add(entry.week);
          });
      });
      weeks.add(gameState.currentWeek !== undefined ? gameState.currentWeek : 1);
      return Array.from(weeks).sort((a, b) => b - a);
  }, [users, gameState.currentWeek]);

  return (
    <div className="max-w-md mx-auto min-h-screen bg-[#050505] font-sans relative overflow-hidden flex flex-col border-[2px] border-[#D4AF37] shadow-[0_10px_30px_rgba(0,0,0,0.9),_inset_0_2px_15px_rgba(212,175,55,0.15)] outline outline-2 outline-offset-4 outline-[#D4AF37]/20 md:my-4 md:h-[calc(100vh-2rem)] md:rounded-[2rem]">
      
      {/* Ambient stardust and linear background stripes */}
      <div className="absolute inset-0 bg-[#0a0a0a] opacity-[0.98] pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #000 0px, #000 2px, transparent 2px, transparent 8px)' }} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.08)_0%,transparent_70%)] pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full overflow-y-auto no-scrollbar">
          {/* Header */}
          <div className="px-6 pt-10 pb-6 flex items-center justify-center relative bg-gradient-to-b from-[#8B0000] to-[#4A0000] border-b border-[#D4AF37]/30 shadow-[0_2px_10px_rgba(0,0,0,0.5)] mb-8 overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-10 pointer-events-none">
                  <Star size={120} fill="#D4AF37" className="rotate-12" />
              </div>
              <button 
                onClick={onBack}
                className="absolute left-6 w-10 h-10 bg-[#111] border border-[#D4AF37]/50 rounded-full flex items-center justify-center hover:bg-[#D4AF37]/10 transition-all z-20 cursor-pointer"
                title="Back"
              >
                  <ArrowLeft size={18} strokeWidth={2.5} className="text-[#D4AF37]" />
              </button>
              <div className="flex flex-col items-center">
                <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#D4AF37] mb-1">Season Rankings</span>
                <h1 className="text-2xl md:text-3xl font-black font-serif text-white uppercase tracking-tighter">Leaderboard</h1>
              </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div 
                key={selectedPeriod + targetWeek}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="flex flex-col"
            >
                {/* Weekly Selector Section */}
                {selectedPeriod === 'weekly' && (
                    <div className="px-6 mb-8">
                        <div className="bg-black/60 p-1 border border-[#D4AF37]/30 rounded-xl relative z-30 shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
                            <div className="flex items-center p-2.5">
                                <div className="bg-[#8B0000] text-white p-2 mr-3 rounded-lg border border-[#E84855]/40 shadow-[0_2px_5px_rgba(0,0,0,0.5)]">
                                    <ChevronUp size={14} />
                                </div>
                                <div className="flex-1 flex flex-col">
                                    <span className="text-[8px] font-bold uppercase tracking-widest text-gray-500 -mb-1">Active Session</span>
                                    <select 
                                        value={targetWeek}
                                        onChange={(e) => setTargetWeek(parseInt(e.target.value))}
                                        className="bg-transparent text-sm font-bold uppercase tracking-widest outline-none cursor-pointer py-0.5 appearance-none text-white w-full"
                                    >
                                        {availableWeeks.map(w => (
                                            <option key={w} value={w} className="bg-[#111]">{w === 0 ? 'PRE-SEASON' : `WEEK ${w}`}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="w-px h-8 bg-gray-800 mx-2" />
                                <ChevronDown size={16} className="text-[#D4AF37]" />
                            </div>
                        </div>
                    </div>
                )}

                {/* Toggle System */}
                <div className="px-6 mb-8 flex bg-black/60 p-1.5 border border-[#D4AF37]/30 rounded-full relative z-30 mx-6 self-center w-full max-w-[320px] shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
                    <button 
                        onClick={() => setSelectedPeriod('weekly')}
                        className={`flex-1 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${selectedPeriod === 'weekly' ? 'bg-gradient-to-b from-[#8B0000] to-[#4A0000] text-white border border-[#E84855]/50 shadow-[0_2px_5px_rgba(0,0,0,0.5)]' : 'bg-transparent text-gray-400 hover:text-white'}`}
                    >
                        WEEKLY
                    </button>
                    <button 
                        onClick={() => setSelectedPeriod('all-time')}
                        className={`flex-1 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${selectedPeriod === 'all-time' ? 'bg-gradient-to-b from-[#8B0000] to-[#4A0000] text-white border border-[#E84855]/50 shadow-[0_2px_5px_rgba(0,0,0,0.5)]' : 'bg-transparent text-gray-400 hover:text-white'}`}
                    >
                        ALL-TIME
                    </button>
                </div>

                {/* Podium Stage */}
                <div className="px-4 flex items-end justify-center gap-0 mb-[-6px] h-56 md:h-64 mt-4 relative z-40 overflow-visible">
                    {top3[1] && <PodiumCard user={top3[1]} rank={2} gameState={gameState} selectedPeriod={selectedPeriod} />}
                    {top3[0] && <PodiumCard user={top3[0]} rank={1} gameState={gameState} selectedPeriod={selectedPeriod} />}
                    {top3[2] && <PodiumCard user={top3[2]} rank={3} gameState={gameState} selectedPeriod={selectedPeriod} />}
                    
                    {/* Stage Base */}
                    <div className="absolute bottom-0 left-4 right-4 h-5 bg-[#222] border-[2px] border-[#D4AF37]/40 shadow-[0_2px_10px_rgba(0,0,0,0.8)] z-30 rounded-t-lg" />
                </div>
            </motion.div>
          </AnimatePresence>

          {/* List Section */}
          <div className="flex-1 bg-gradient-to-b from-[#0a0a0a] to-[#121212] border-t border-[#D4AF37]/40 px-5 pt-8 pb-20 overflow-y-auto relative z-10 mt-0 no-scrollbar">
              <div className="flex items-center justify-between mb-6 px-1">
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4AF37]">Challengers</h3>
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-[#D4AF37]/30 to-transparent mx-4" />
                  <span className="text-[9px] font-bold text-[#D4AF37] bg-[#D4AF37]/10 px-3 py-1 border border-[#D4AF37]/30 rounded-full">{rest.length} PLAYERS</span>
              </div>
              
              <div className="space-y-4">
                  {rest.map((user, index) => {
                      const rank = index + 4;
                      return (
                          <motion.div 
                            key={user.id}
                            initial={{ opacity: 0, x: -25 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex items-center gap-4 p-4 bg-black/50 border border-gray-900 rounded-2xl hover:border-[#D4AF37]/60 hover:bg-black/80 transition-all cursor-pointer group relative overflow-hidden shadow-[inset_0_1px_3px_rgba(255,255,255,0.02)]"
                          >
                              <div className="absolute top-0 right-0 w-8 h-8 bg-[#D4AF37]/10 border-l border-b border-gray-900 group-hover:bg-[#D4AF37]/20 flex items-center justify-center transition-all">
                                <Star size={10} className="text-[#D4AF37]" fill="currentColor" />
                              </div>
                              
                              <div className="w-10 h-10 bg-[#111] border border-gray-800 rounded-xl flex items-center justify-center text-[#D4AF37] text-sm font-bold tracking-widest flex-shrink-0 font-mono shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
                                  #{rank}
                              </div>
                              
                              <div className="relative">
                                  <AvatarDisplay 
                                    user={user} 
                                    className="w-12 h-12 rounded-full border border-gray-800 group-hover:scale-105 transition-transform"
                                  />
                              </div>

                              <div className="flex flex-col flex-1">
                                  <div className="flex items-center gap-2">
                                      <span className="font-bold text-white uppercase tracking-wider text-sm truncate leading-tight group-hover:text-[#D4AF37] transition-colors">{user.username}</span>
                                      {(user.badges || []).includes('VIP_High_Roller') && (
                                          <span className="bg-gradient-to-r from-[#FFD700] via-[#F5D061] to-[#D4AF37] text-black text-[9px] font-black uppercase px-2 py-0.5 rounded border border-amber-300 tracking-wider flex-shrink-0 shadow-sm">
                                              VIP
                                          </span>
                                      )}
                                  </div>
                                  <div className="flex items-center gap-2 mt-1">
                                      <div className="h-1 flex-1 bg-gray-950 rounded-full overflow-hidden">
                                          <div className="h-full bg-gradient-to-r from-[#8B0000] to-[#E84855]" style={{ width: `${Math.min(100, (user.displayPoints / (top3[0]?.displayPoints || 1)) * 100)}%` }} />
                                      </div>
                                      <span className="text-[10px] text-[#D4AF37] font-bold tabular-nums bg-[#111] border border-[#D4AF37]/20 px-2.5 py-0.5 rounded-md shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
                                        {user.displayPoints.toLocaleString()} PTS
                                      </span>
                                  </div>
                              </div>
                          </motion.div>
                      );
                  })}

                  {rest.length === 0 && (
                      <div className="py-20 text-center">
                          <p className="text-gray-600 font-bold uppercase opacity-30 tracking-[0.2em] italic text-xs">No more players</p>
                      </div>
                  )}
              </div>
          </div>
      </div>
    </div>
  );
};

export default Leaderboard;
