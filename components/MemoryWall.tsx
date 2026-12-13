import React from 'react';
import { motion } from 'framer-motion';
import { Crown, Shield, Target, Zap, User, Users, AlertTriangle, Trophy, Timer, Award } from 'lucide-react';
import { AvatarDisplay } from './AvatarDisplay';

interface MemoryWallProps {
    hohUser?: any;
    nominees?: any[];
    vetoUser?: any;
    vetoCeremonyTime?: string;
    houseguests?: any[];
    communityMembers?: any[];
    onSelectHouseguest?: (hg: any) => void;
    gameState?: any;
}

const HGFrame = ({ children, isEvicted, isJury, tiltClass = "" }: { children: React.ReactNode, isEvicted?: boolean, isJury?: boolean, tiltClass?: string }) => {
    return (
        <div className={`relative w-full aspect-[3/4] group ${isEvicted ? 'grayscale brightness-50 contrast-125' : isJury ? 'brightness-90' : ''} ${tiltClass}`}>
            {/* Portrait Shadow/Depth */}
            <div className="absolute inset-0 bg-[#1a1a1a]/40 rounded-xl transform translate-x-1 translate-y-1 blur-sm"></div>
            
            {/* The Portrait Body */}
            <div className={`relative w-full h-full border-2 ${isEvicted ? 'border-zinc-800 bg-zinc-900' : isJury ? 'border-purple-500/50 bg-[#2D1B4D]' : 'border-[#C5A059] bg-[#1a1a1a]'} shadow-2xl overflow-hidden group-hover:-translate-y-1 transition-all duration-500 z-10 rounded-xl`}>
                
                {/* Texture Overlay */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-10" 
                     style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/linen.png')" }}></div>
                
                {/* Corner Decoration */}
                <div className="absolute top-2 left-2 opacity-20 z-20 pointer-events-none">
                    <span className={`text-xs font-serif ${isEvicted ? 'text-zinc-600' : isJury ? 'text-purple-300' : 'text-[#C5A059]'}`}>♠</span>
                </div>
                <div className="absolute bottom-2 right-2 opacity-20 z-20 pointer-events-none rotate-180">
                    <span className={`text-xs font-serif ${isEvicted ? 'text-zinc-600' : isJury ? 'text-purple-300' : 'text-[#C5A059]'}`}>♠</span>
                </div>

                {children}

                {/* Status Overlays */}
                {isEvicted && (
                    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 overflow-hidden">
                        <motion.div 
                            initial={{ scale: 2, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="border-4 border-[#8B111C]/80 rounded-full w-24 h-24 flex items-center justify-center -rotate-12 bg-black/40"
                        >
                            <span className="text-[#E84855] font-serif font-black text-[10px] uppercase tracking-widest text-center leading-none">ELIMINATED</span>
                        </motion.div>
                    </div>
                )}

                {isJury && (
                    <div className="absolute inset-0 z-20 flex flex-col items-end justify-start p-2">
                        <div className="bg-[#8B111C] text-[#F5F0E6] text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded shadow-lg border border-[#D4AF37]/40">
                            BANISHED
                        </div>
                    </div>
                )}

                {/* Hover Glow for active members */}
                {!isEvicted && !isJury && (
                    <div className="absolute inset-0 bg-gradient-to-t from-[#C5A059]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none"></div>
                )}
            </div>
        </div>
    );
};

export const MemoryWall: React.FC<MemoryWallProps> = ({
    hohUser,
    nominees = [],
    vetoUser,
    vetoCeremonyTime,
    houseguests,
    communityMembers,
    onSelectHouseguest,
    gameState
}) => {
    if (houseguests) {
        const activeHG = houseguests.filter(hg => hg.status === 'active' || hg.status === 'winner');
        const juryHG = houseguests.filter(hg => hg.status === 'jury');
        const evictedHG = houseguests.filter(hg => hg.status === 'evicted');

        const containerVariants = {
            hidden: { opacity: 0 },
            visible: {
                opacity: 1,
                transition: {
                    staggerChildren: 0.05
                }
            }
        };

        const itemVariants = {
            hidden: { y: 20, opacity: 0, scale: 0.95 },
            visible: { 
                y: 0, 
                opacity: 1, 
                scale: 1,
                transition: { type: 'spring' as const, damping: 15 }
            }
        };

        const renderHGCard = (hg: any, idx: number) => {
            const isHoh = (gameState.publishedEvents?.includes('hoh') && gameState.weekResults?.hohId === hg.id) || 
                          (gameState.publishedEvents?.includes('hoh2') && gameState.weekResults?.hoh2Id === hg.id);
            const isNominee = (gameState.publishedEvents?.includes('nominee1') && gameState.weekResults?.nominee1Id === hg.id) ||
                              (gameState.publishedEvents?.includes('nominee2') && gameState.weekResults?.nominee2Id === hg.id) ||
                              (gameState.publishedEvents?.includes('nominee3') && gameState.weekResults?.nominee3Id === hg.id);
            const isVeto = (gameState.publishedEvents?.includes('veto') && gameState.weekResults?.vetoId === hg.id) ||
                           (gameState.publishedEvents?.includes('veto2') && gameState.weekResults?.veto2Id === hg.id);

            const isSeasonWinner = gameState.weekType === 'finale' &&
                                   (gameState.publishedEvents?.includes('seasonWinner') && gameState.weekResults?.seasonWinnerId === hg.id);
            const isFinalHoh = gameState.weekType === 'finale' &&
                               (gameState.publishedEvents?.includes('finalHoh') && gameState.weekResults?.finalHohId === hg.id);
            const isFinalPart1 = gameState.weekType === 'finale' &&
                                 (gameState.publishedEvents?.includes('finalPart1') && gameState.weekResults?.finalPart1Id === hg.id);
            const isFinalPart2 = gameState.weekType === 'finale' &&
                                 (gameState.publishedEvents?.includes('finalPart2') && gameState.weekResults?.finalPart2Id === hg.id);

            const tiltClass = "";

            return (
                <motion.div
                    key={hg.id}
                    variants={itemVariants}
                    onClick={() => onSelectHouseguest?.(hg)}
                    className="relative flex flex-col items-center cursor-pointer group"
                >
                    <HGFrame isEvicted={hg.status === 'evicted'} isJury={hg.status === 'jury'} tiltClass={tiltClass}>
                        <AvatarDisplay user={hg} className="w-full h-full object-cover relative z-0 transition-transform duration-700 group-hover:scale-110" />
                        
                        {/* Shimmer Effect */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 z-10 pointer-events-none"></div>
                        
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 z-0"></div>
                        
                        {/* Achievement Emblems */}
                        <div className="absolute top-2 right-2 flex flex-col gap-2 z-20">
                            {isSeasonWinner && (
                                <div className="bg-gradient-to-b from-[#FFD166] to-[#C5A059] border-2 border-[#1a1a1a] shadow-lg p-2 rounded-full" title="Season Winner">
                                    <Trophy size={18} className="text-[#1a1a1a]" strokeWidth={3} />
                                </div>
                            )}
                            {isFinalHoh && (
                                <div className="bg-[#C5A059] border-2 border-[#1a1a1a] shadow-lg p-2 rounded-full" title="Final HOH">
                                    <Crown size={18} className="text-[#1a1a1a]" strokeWidth={3} />
                                </div>
                            )}
                            {(isFinalPart1 || isFinalPart2) && (
                                <div className="bg-[#8338EC] border-2 border-white/30 shadow-lg p-2 rounded-full" title="Finalist">
                                    <Zap size={18} className="text-white" strokeWidth={3} />
                                </div>
                            )}
                            {gameState.weekType !== 'finale' && isHoh && (
                                <div className="bg-gradient-to-b from-yellow-400 to-yellow-600 border border-black/40 p-1.5 rounded shadow-xl">
                                    <Crown size={16} className="text-black" />
                                </div>
                            )}
                            {gameState.weekType !== 'finale' && isVeto && (
                                <div className="bg-gradient-to-b from-cyan-400 to-cyan-600 border border-black/40 p-1.5 rounded shadow-xl">
                                    <Shield size={16} className="text-black" />
                                </div>
                            )}
                            {gameState.weekType !== 'finale' && isNominee && (
                                <div className="bg-gradient-to-b from-red-500 to-red-700 border border-black/40 p-1.5 rounded shadow-xl">
                                    <Target size={16} className="text-white" />
                                </div>
                            )}
                        </div>
                    </HGFrame>

                    {/* High Roller Name Plate */}
                    <div className="w-full mt-[-16px] relative z-30 px-2">
                        <div className={`bg-zinc-900 border ${hg.status === 'evicted' ? 'border-zinc-800' : hg.status === 'jury' ? 'border-purple-500/50' : 'border-[#C5A059]/50'} p-3 rounded-lg shadow-2xl transition-all duration-300 group-hover:bg-[#1a1a1a] group-hover:border-[#C5A059]`}>
                            <h4 className="text-white font-serif font-bold uppercase tracking-[0.1em] text-sm md:text-base truncate leading-none mb-1">
                                {hg.name}
                            </h4>
                            
                            <div className="flex items-center justify-between mt-2">
                                <div className="flex items-center gap-1.5">
                                    <div className={`w-1.5 h-1.5 rounded-full ${hg.status === 'evicted' ? 'bg-red-500' : hg.status === 'jury' ? 'bg-amber-500' : 'bg-green-500'} animate-pulse`}></div>
                                    <span className="text-[8px] font-mono font-bold text-zinc-400 uppercase tracking-widest">
                                        {hg.status === 'evicted' ? 'ELIMINATED' : hg.status === 'jury' ? 'BANISHED' : 'IN THE GAME'}
                                    </span>
                                </div>
                                
                                {(hg.hohWins > 0 || hg.vetoWins > 0) && (
                                    <div className="flex gap-1">
                                        <span className="text-[10px] text-[#C5A059] font-black">{hg.hohWins + hg.vetoWins} WINS</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.div>
            );
        };

        return (
            <div className="flex-1 flex flex-col p-4 md:p-8 min-h-screen relative overflow-hidden bg-[#090809]">
                <div className="absolute inset-0 bg-gradient-to-b from-[#090809] via-[#141112] to-[#090809] opacity-80"></div>
                
                <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col h-full pb-20">
                    <header className="mb-16 relative flex flex-col items-center justify-center text-center">
                        <motion.div 
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="relative inline-block mb-2"
                        >
                            <div className="absolute -inset-2 bg-gradient-to-r from-[#D4AF37] via-[#F5F0E6] to-[#D4AF37] blur-xl opacity-15"></div>
                            <h2 className="text-4xl md:text-7xl font-serif font-black text-[#F5F0E6] uppercase tracking-[0.2em] leading-none drop-shadow-2xl">
                                <span className="text-[#D4AF37]">SEASON 4</span> CAST
                            </h2>
                        </motion.div>
                        
                        <div className="flex items-center gap-4 mb-6">
                            <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#D4AF37]"></div>
                            <span className="text-[#D4AF37] font-mono text-[10px] tracking-[0.4em] uppercase font-bold">TRAITORS USA • 23 PLAYERS</span>
                            <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#D4AF37]"></div>
                        </div>
                        
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="flex flex-wrap items-center justify-center gap-6 md:gap-10"
                        >
                            <div className="flex items-center gap-3">
                                <Users size={16} className="text-[#D4AF37]/70" />
                                <span className="text-[#F5F0E6] font-serif text-sm tracking-widest uppercase">11 Female • 12 Male</span>
                            </div>
                            <div className="w-1 h-1 bg-[#D4AF37]/40 rounded-full"></div>
                            <div className="flex items-center gap-3">
                                <Target size={16} className="text-[#D4AF37]/70" />
                                <span className="text-[#D4AF37] font-serif text-sm tracking-widest uppercase">Current Status</span>
                            </div>
                        </motion.div>
                    </header>

                    {/* Active Section */}
                    <div className="mb-24">
                        <div className="flex items-center gap-6 mb-12">
                            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#D4AF37]/30"></div>
                            <div className="px-8 py-2 border border-[#D4AF37]/30 rounded-full bg-[#141112] backdrop-blur-sm">
                                <h3 className="text-xs md:text-sm font-serif font-bold text-[#D4AF37] uppercase tracking-[0.35em]">IN THE GAME</h3>
                            </div>
                            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#D4AF37]/30"></div>
                        </div>
                        <motion.div 
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-10 gap-y-24"
                        >
                            {activeHG.map((hg, idx) => renderHGCard(hg, idx))}
                        </motion.div>
                    </div>

                    {/* Banished Section */}
                    {juryHG.length > 0 && (
                        <div className="mb-24">
                            <div className="flex items-center gap-6 mb-12">
                                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#8B111C]/40"></div>
                                <div className="px-8 py-2 border border-[#8B111C]/40 rounded-full bg-[#141112] backdrop-blur-sm">
                                    <h3 className="text-xs md:text-sm font-serif font-bold text-[#D4AF37] uppercase tracking-[0.35em]">BANISHED</h3>
                                </div>
                                <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#8B111C]/40"></div>
                            </div>
                            <motion.div 
                                variants={containerVariants}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-10 gap-y-24"
                            >
                                {juryHG.map((hg, idx) => renderHGCard(hg, idx))}
                            </motion.div>
                        </div>
                    )}

                    {/* Eliminated Section */}
                    {evictedHG.length > 0 && (
                        <div className="mb-24">
                            <div className="flex items-center gap-6 mb-12">
                                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-red-900/30"></div>
                                <div className="px-8 py-2 border border-red-900/30 rounded-full bg-black/40 backdrop-blur-sm">
                                    <h3 className="text-xs md:text-sm font-serif font-bold text-zinc-400 uppercase tracking-[0.35em]">ELIMINATED PLAYERS</h3>
                                </div>
                                <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-red-900/30"></div>
                            </div>
                            <motion.div 
                                variants={containerVariants}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-10 gap-y-24"
                            >
                                {evictedHG.map((hg, idx) => renderHGCard(hg, idx))}
                            </motion.div>
                        </div>
                    )}


                </div>
            </div>
        );
    }

    return (
        <div className="w-full bg-[#090809] border-2 border-[#D4AF37]/35 shadow-2xl p-6 relative overflow-hidden group rounded-3xl">
            <div className="relative z-10 flex justify-between items-center mb-6 border-b border-[#D4AF37]/20 pb-4">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse shadow-[0_0_8px_#D4AF37]" />
                    <h3 className="text-[10px] md:text-xs font-serif font-bold text-[#D4AF37] uppercase tracking-[0.3em]">CURRENT STATUS</h3>
                </div>
                <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 px-3 py-1 rounded-full">
                    <span className="text-[8px] font-mono font-bold text-[#D4AF37] uppercase tracking-widest leading-none">SEASON 4</span>
                </div>
            </div>

            <div className="grid grid-cols-4 gap-4 md:gap-8 relative z-10 items-start">
                {/* Shield Section (col-span-1) */}
                <div className="col-span-1 flex flex-col items-center gap-3">
                    <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 px-2 md:px-3 py-0.5 rounded-md">
                        <span className="text-[8px] md:text-[10px] font-serif font-black text-[#D4AF37] uppercase tracking-[0.2em]">SHIELD</span>
                    </div>
                    <div className="relative w-full max-w-[80px] md:max-w-[110px]">
                        <HGFrame>
                            {hohUser ? (
                                <AvatarDisplay user={hohUser} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
                                    <Crown size={24} strokeWidth={2} className="text-[#C5A059]/30" />
                                </div>
                            )}
                        </HGFrame>
                        <div className="absolute -top-2 -right-2 bg-gradient-to-br from-[#FFD166] to-[#C5A059] p-1.5 border border-[#1a1a1a] shadow-xl z-20 rounded-full">
                            <Crown size={12} strokeWidth={3} className="text-[#1a1a1a]" />
                        </div>
                    </div>
                    <span className="text-[8px] md:text-xs font-serif font-bold text-white uppercase tracking-wider truncate block w-full text-center">
                        {hohUser?.username || 'TBD'}
                    </span>
                </div>

                {/* Suspects Section (col-span-2) */}
                <div className="col-span-2 flex flex-col items-center gap-3 border-x border-[#D4AF37]/15 px-2 md:px-6">
                    <div className="bg-[#8B111C]/30 border border-[#8B111C]/60 px-2 md:px-3 py-0.5 rounded-md">
                        <span className="text-[8px] md:text-[10px] font-serif font-black text-red-400 uppercase tracking-[0.2em]">SUSPECTS</span>
                    </div>
                    <div className="flex gap-3 w-full justify-center">
                        {(nominees.length >= 2 ? nominees : [...nominees, ...Array(2 - nominees.length).fill(null)]).map((nom, idx) => (
                            <div key={nom?.id || `placeholder-${idx}`} className="relative flex-1 min-w-[44px] max-w-[72px] md:max-w-[96px] flex flex-col items-center gap-2">
                                <HGFrame>
                                    {nom ? (
                                        <AvatarDisplay user={nom} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
                                            <Target size={18} strokeWidth={2} className="text-zinc-800" />
                                        </div>
                                    )}
                                </HGFrame>
                                <span className="text-[7px] md:text-[10px] font-serif font-bold text-white/80 uppercase tracking-wider truncate block w-full text-center">
                                    {nom?.username || 'TBD'}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Save / Twist Section (col-span-1) */}
                <div className="col-span-1 flex flex-col items-center gap-3">
                    <div className="bg-cyan-950/30 border border-cyan-900/50 px-2 md:px-3 py-0.5 rounded-md">
                        <span className="text-[8px] md:text-[10px] font-serif font-black text-cyan-400 uppercase tracking-[0.2em]">SAVE</span>
                    </div>
                    <div className="relative w-full max-w-[80px] md:max-w-[110px]">
                        <HGFrame>
                            {vetoUser ? (
                                <AvatarDisplay user={vetoUser} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
                                    <Shield size={24} strokeWidth={2} className="text-zinc-800" />
                                </div>
                            )}
                        </HGFrame>
                        <div className="absolute -top-2 -right-2 bg-cyan-500 p-1.5 border border-[#1a1a1a] shadow-xl z-20 rounded-full">
                            <Shield size={12} strokeWidth={3} className="text-black" />
                        </div>
                    </div>
                    <div className="flex flex-col items-center w-full">
                        <span className="text-[8px] md:text-xs font-serif font-bold text-white uppercase tracking-wider truncate block w-full text-center">
                            {vetoUser?.username || 'TBD'}
                        </span>
                        {vetoCeremonyTime && (
                            <div className="mt-1">
                                <span className="text-[7px] font-mono text-cyan-400/60 uppercase tracking-widest">
                                    {vetoCeremonyTime}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};


