import React from 'react';
import { motion } from 'motion/react';
import { Timer, Play, LogOut } from 'lucide-react';

interface LiveStatusBarProps {
    phase: string;
    week: number;
    competitionActive: boolean;
    compName: string;
    progress: number;
    timeLeft: string;
    onJoin: () => void;
    onExit?: () => void;
    isPlayer?: boolean;
    isPending?: boolean;
    isAdmin?: boolean;
    onTimerClick?: () => void;
}

export const LiveStatusBar: React.FC<LiveStatusBarProps> = ({
    phase,
    week,
    competitionActive,
    compName,
    progress,
    timeLeft,
    onJoin,
    onExit,
    isPlayer,
    isPending,
    isAdmin,
    onTimerClick
}) => {
    return (
        <div className="w-full bg-[#FFD166] border-b-[6px] border-[#1a1a1a] shadow-[0_4px_0_#1a1a1a] p-3 md:p-4 relative z-40">
            <div className="absolute inset-0 opacity-15 pointer-events-none mix-blend-multiply" style={{ backgroundImage: "radial-gradient(circle, #1a1a1a 1.2px, transparent 1.2px)", backgroundSize: "10px 10px" }}></div>
            
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center gap-3 relative z-10">
                {/* Left Side: Exit & Phase */}
                <div className="flex items-center gap-2 shrink-0">
                    {onExit && (
                        <button 
                            onClick={onExit}
                            className="p-1.5 bg-[#E84855] border-[3px] border-[#1a1a1a] shadow-[3px_3px_0_#1a1a1a] text-[#Fdfbf7] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0_#1a1a1a] transition-all transform rotate-2"
                        >
                            <LogOut size={16} strokeWidth={4} />
                        </button>
                    )}
                    <div className="flex flex-col bg-[#Fdfbf7] px-3 py-1 border-[3px] border-[#1a1a1a] shadow-[3px_3px_0_#1a1a1a]">
                        <span className="text-[8px] font-black text-[#E84855] uppercase tracking-widest leading-none mb-0.5">Phase</span>
                        <span className="text-xs md:text-sm font-black text-[#1a1a1a] uppercase tracking-tighter leading-none whitespace-nowrap">
                            {week === 0 ? 'Pre-Season' : `W${week}`}: {phase.replace('_', ' ')}
                        </span>
                    </div>
                </div>

                {/* Middle: Comp Name, Progress & Timer */}
                <div className="flex-1 flex flex-col sm:flex-row items-center gap-2 md:gap-4">
                    <div className="flex items-center gap-2 flex-1 w-full">
                        <div className="hidden sm:inline-block bg-[#1a1a1a] border-[3px] border-[#1a1a1a] px-2 py-0.5 shadow-[2px_2px_0_#06D6A0] transform rotate-1 shrink-0">
                            <span className="text-[10px] font-black text-[#Fdfbf7] uppercase tracking-widest leading-none">{compName}</span>
                        </div>

                        <div className="relative h-5 flex-1 bg-[#Fdfbf7] border-[3px] border-[#1a1a1a] shadow-[inset_2px_2px_0_rgba(0,0,0,0.1)] overflow-hidden min-w-[80px]">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                className="absolute top-0 left-0 h-full bg-[#E84855] border-r-[3px] border-[#1a1a1a]"
                            />
                            <div className="absolute inset-0 flex items-center justify-center px-2">
                                <span className="text-[9px] font-black text-[#1a1a1a] mix-blend-overlay">{progress}% {compName}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        {competitionActive && (
                            <div className="bg-[#06D6A0] border-[3px] border-[#1a1a1a] px-2 py-0.5 shadow-[2px_2px_0_#1a1a1a] flex items-center justify-center transform rotate-1">
                                <span className="text-[10px] font-black text-[#1a1a1a] uppercase tracking-widest flex items-center gap-1.5">
                                    <div className="w-2 h-2 bg-[#E84855] border-[1.5px] border-[#1a1a1a] shrink-0 animate-pulse" /> Live
                                </span>
                            </div>
                        )}
                        <div 
                            onClick={isAdmin ? onTimerClick : undefined}
                            className={`flex items-center gap-1.5 text-[#1a1a1a] bg-[#Fdfbf7] border-[3px] border-[#1a1a1a] px-2 py-0.5 shadow-[2px_2px_0_#1a1a1a] transform -rotate-1 ${isAdmin ? 'cursor-pointer hover:bg-[#00E5FF] transition-colors group/timer' : ''}`}
                        >
                            <Timer size={14} strokeWidth={4} className={isAdmin ? 'group-hover/timer:scale-110 transition-transform' : ''} />
                            <span className="text-xs font-mono font-black">{timeLeft}</span>
                        </div>
                    </div>
                </div>

                {/* Right: Join Button */}
                <button 
                    onClick={onJoin}
                    className="w-full md:w-auto bg-[#1a1a1a] text-[#Fdfbf7] py-2 px-6 border-[3px] border-[#1a1a1a] font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all shadow-[4px_4px_0_#06D6A0] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0_#06D6A0] active:shadow-none active:translate-x-[4px] active:translate-y-[4px] shrink-0"
                >
                    <Play size={14} fill="currentColor" strokeWidth={4} />
                    <span className="leading-none">Join Comp</span>
                </button>
            </div>
        </div>
    );
};
