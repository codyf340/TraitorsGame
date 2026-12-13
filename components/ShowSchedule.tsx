
import React from 'react';
import { SHOW_SCHEDULE } from '../constants';
import { Gavel, Tv, ShieldCheck, Target, Trophy } from 'lucide-react';

const ShowSchedule: React.FC = () => {
    const getIcon = (name: string, idx: number) => {
        // Trophy/Finale icon
        if (name === 'Trophy') {
            return (
                <div className="flex-shrink-0 w-16 h-16 md:w-24 md:h-24 bg-gradient-to-br from-[#D4AF37] to-[#8B6508] border-[3px] border-[#111] rounded-full flex items-center justify-center relative shadow-[0_0_20px_rgba(212,175,55,0.6)]">
                    <div className="absolute w-[80%] h-[80%] border-2 md:border-[3px] border-[#111]/40 rounded-full border-dashed animate-[spin_10s_linear_infinite]"></div>
                    <Trophy className="text-[#111] w-8 h-8 md:w-12 md:h-12 relative z-10" />
                </div>
            );
        }
        // Target/Nominations icon
        if (name === 'Target') {
            return (
                <div className="flex-shrink-0 w-16 h-16 md:w-24 md:h-24 bg-gradient-to-br from-[#E84855] to-[#8B0000] border-[3px] border-[#D4AF37] rounded-full flex items-center justify-center relative shadow-[0_0_15px_rgba(232,72,85,0.4)]">
                   <div className="absolute w-[80%] h-[80%] border-2 md:border-[3px] border-[#D4AF37]/50 rounded-full border-dashed animate-[spin_10s_linear_infinite]"></div>
                   <Target className="text-[#D4AF37] w-8 h-8 md:w-12 md:h-12 relative z-10" />
                </div>
            );
        }
        // Shield/Veto icon
        if (name === 'ShieldCheck') {
            return (
                <div className="flex-shrink-0 w-16 h-16 md:w-24 md:h-24 bg-gradient-to-br from-[#D4AF37] to-[#8B6508] border-[3px] border-[#111] rounded-lg rotate-45 flex items-center justify-center relative shadow-[0_0_15px_rgba(212,175,55,0.4)]">
                    <div className="absolute inset-1 border-[2px] border-[#111]/30 rounded-md"></div>
                    <ShieldCheck className="text-[#111] w-8 h-8 md:w-12 md:h-12 -rotate-45 relative z-10" />
                </div>
            );
        }
        // Gavel/Eviction or other
        return (
            <div className="flex-shrink-0 w-16 h-16 md:w-24 md:h-24 bg-gradient-to-br from-[#111] to-[#222] border-[3px] border-[#D4AF37] rounded-full flex items-center justify-center relative shadow-[0_0_15px_rgba(212,175,55,0.3)]">
                <Gavel className="text-[#D4AF37] w-8 h-8 md:w-12 md:h-12" />
            </div>
        );
    };

    return (
        <div className="bg-gradient-to-b from-[#141112] to-[#090809] border-[2px] border-[#D4AF37]/60 rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.9)] mb-12 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-[#D4AF37]/10 to-transparent pointer-events-none rounded-bl-full"></div>
            
            <div className="relative z-10 p-6 md:p-8">
                {/* Header Section */}
                <div className="relative mb-8 md:mb-12 flex flex-col items-center justify-center text-center">
                    <h2 className="relative z-10 text-4xl md:text-6xl font-serif font-black text-[#F5F0E6] uppercase tracking-widest drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                        EPISODE <span className="text-[#D4AF37]">SCHEDULE</span>
                    </h2>
                    <div className="bg-[#D4AF37] text-black font-bold uppercase tracking-[0.3em] text-xs px-4 py-1 rounded-full mt-4 shadow-[0_0_10px_rgba(212,175,55,0.5)]">
                        SEASON 4 AIRTIMES
                    </div>
                </div>

                <div className="space-y-4 md:space-y-6">
                    {SHOW_SCHEDULE.map((item, idx) => (
                        <div 
                            key={idx} 
                            className="bg-gradient-to-r from-[#222] to-[#111] border-[2px] border-[#D4AF37]/50 rounded-lg shadow-[0_5px_15px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col md:flex-row group hover:-translate-y-1 hover:border-[#D4AF37] hover:shadow-[0_8px_20px_rgba(212,175,55,0.2)] transition-all duration-300 relative cursor-default"
                        >
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-[0.1] bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(212,175,55,1)_10px,rgba(212,175,55,1)_20px)] pointer-events-none transition-opacity"></div>
                            
                            <div className="p-4 md:p-6 flex items-center gap-4 md:gap-8 relative z-10 flex-col md:flex-row flex-1">
                                <div className="flex items-center w-full md:w-auto gap-4">
                                    <div className="transform group-hover:scale-110 group-hover:rotate-[5deg] transition-transform duration-300 shrink-0">
                                        {getIcon(item.icon, idx)}
                                    </div>

                                    <div className="flex flex-col gap-1 min-w-0">
                                        <h3 className="text-2xl md:text-3xl lg:text-4xl font-serif font-black text-white uppercase tracking-wider leading-tight group-hover:text-[#D4AF37] transition-colors drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                                            {item.day}
                                        </h3>
                                        <div className="flex items-center gap-2">
                                            <div className="w-2.5 h-2.5 rounded-full bg-[#E84855] animate-pulse"></div>
                                            <span className="text-sm md:text-lg font-bold text-amber-300 uppercase tracking-widest">
                                                {item.event}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Divider for mobile */}
                                <div className="h-px w-full md:hidden bg-gradient-to-r from-transparent via-[#D4AF37]/30 to-transparent my-2"></div>
                                
                                {/* Timeline connecting dot for desktop */}
                                <div className="hidden md:flex flex-1 items-center justify-center px-4 relative">
                                    <div className="w-full h-px bg-gradient-to-r from-[#D4AF37]/10 via-[#D4AF37]/50 to-[#D4AF37]/10"></div>
                                    <div className="absolute w-3 h-3 rounded-full bg-[#111] border border-[#D4AF37] group-hover:bg-[#D4AF37] transition-colors shadow-[0_0_5px_rgba(212,175,55,0.5)]"></div>
                                </div>
                                
                                <div className="flex items-center justify-between w-full md:w-auto gap-4 md:gap-6 shrink-0 pt-2 md:pt-0">
                                    <div className="flex items-baseline gap-1 bg-[#111] p-3 rounded-xl border border-[#D4AF37]/30 group-hover:border-[#D4AF37]/60 group-hover:shadow-[inset_0_0_10px_rgba(212,175,55,0.1)] transition-all">
                                        <span className="text-4xl md:text-5xl font-serif font-black text-[#D4AF37] uppercase tracking-tighter leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                                            {item.time.split(':')[0]}
                                        </span>
                                        <div className="flex flex-col">
                                            <span className="text-xl md:text-2xl font-bold text-white tracking-tighter leading-none flex items-start">
                                                <span className="opacity-50 text-sm">:</span>{item.time.split(':')[1] || '00'}
                                            </span>
                                            <span className="text-xs md:text-sm font-bold text-white/60 tracking-wider">PM</span>
                                        </div>
                                        <span className="text-sm md:text-base font-bold text-[#D4AF37] ml-2 uppercase tracking-widest self-end pb-1">
                                            ATL
                                        </span>
                                    </div>

                                    {/* Secondary Time Badge */}
                                    <div className="bg-gradient-to-b from-[#8B0000] to-[#4A0000] border-[2px] border-[#D4AF37] px-3 py-2 rounded-lg flex flex-col items-center justify-center shadow-[0_0_10px_rgba(212,175,55,0.3)] shadow-[inset_0_0_5px_rgba(0,0,0,0.5)] whitespace-nowrap">
                                        <span className="text-xs md:text-sm font-bold text-white uppercase tracking-wider leading-none text-center mb-1">{item.timeEt || '8:00'}</span>
                                        <span className="text-[10px] md:text-xs font-bold text-[#D4AF37] uppercase tracking-widest leading-none text-center">PM ET</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ShowSchedule;

