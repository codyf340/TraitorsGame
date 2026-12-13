import React from 'react';
import { Trophy, Shield, Target, Vote, Crown, Coins } from 'lucide-react';

interface MyStatsProps {
    hohWins: number;
    povWins: number;
    nominations: number;
    votesCast: number;
}

export const MyStats: React.FC<MyStatsProps> = ({
    hohWins,
    povWins,
    nominations,
    votesCast
}) => {
    const stats = [
        { label: 'Shield Wins', value: hohWins, icon: <Crown size={18} className="text-[#ffd700]" />, suit: '♠', color: 'text-amber-300' },
        { label: 'Save Wins', value: povWins, icon: <Shield size={18} className="text-[#E84855]" />, suit: '♣', color: 'text-red-400' },
        { label: 'Suspects', value: nominations, icon: <Target size={18} className="text-amber-500" />, suit: '♦', color: 'text-amber-400' },
        { label: 'Votes Cast', value: votesCast, icon: <Vote size={18} className="text-[#4E9F3D]" />, suit: '♥', color: 'text-emerald-400' },
    ];

    return (
        <div className="w-full bg-[#141112] border-2 border-[#D4AF37]/80 p-6 rounded-3xl shadow-[0_15px_30px_rgba(0,0,0,0.85),inset_0_2px_15px_rgba(212,175,55,0.15)] mb-6 relative overflow-hidden group">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, #D4AF37 1.5px, transparent 1.5px)", backgroundSize: "14px 14px" }} />
            <div className="absolute inset-0 bg-[#8B111C]/10 pointer-events-none" />
            <div className="absolute inset-2 rounded-2xl border border-dashed border-[#D4AF37]/30 pointer-events-none" />
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-gradient-to-br from-[#D4AF37]/15 to-transparent blur-3xl pointer-events-none rounded-full" />

            <div className="relative z-10 flex flex-col">
                <div className="flex justify-between items-center mb-6 border-b border-[#D4AF37]/25 pb-4">
                    <div className="flex items-center gap-2">
                        <div className="bg-black/80 border border-[#D4AF37] p-1.5 rounded-lg text-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.3)]">
                            <Coins size={16} />
                        </div>
                        <div>
                            <h3 className="text-white text-xs font-black uppercase tracking-[0.25em] m-0 leading-tight">MY STATS</h3>
                            <p className="text-[8.5px] text-[#D4AF37] tracking-widest uppercase font-black">Season 4 Pool Record</p>
                        </div>
                    </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    {stats.map((stat, idx) => (
                        <div key={idx} className="bg-black/60 border border-zinc-900 rounded-2xl p-4 flex flex-col justify-start relative overflow-hidden shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] hover:border-[#D4AF37]/45 transition-colors duration-300">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-[9.5px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</span>
                                <div className="bg-black/40 border border-zinc-800 p-1 rounded-md text-zinc-400">
                                    {stat.icon}
                                </div>
                            </div>

                            <div className="flex items-baseline gap-1.5 mt-auto">
                                <span className={`text-2xl sm:text-3xl font-black font-mono leading-none ${stat.color} tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]`}>
                                    {stat.value.toString().padStart(2, '0')}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
