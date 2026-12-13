import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserPlus, AlertCircle } from 'lucide-react';

const HohReplacementPhase = ({ vg, activePlayers, userId, isAdmin, onDecide, onPatchState }: any) => {
    const [replacement, setReplacement] = useState<string>('');
    const isHoh = userId === vg.hohUserId;

    const eligibleReplacements = activePlayers.filter((p: any) => p.id !== vg.hohUserId && p.id !== vg.coHohUserId && !vg.nomineeIds.includes(p.id) && !vg.safeUserIds?.includes(p.id));

    return (
        <div className="space-y-8 text-center py-4">
            <div className="inline-block bg-[#FFD166] border-[4px] border-[#1a1a1a] shadow-[6px_6px_0_#1a1a1a] p-3 transform -rotate-1">
                <h4 className="text-[#1a1a1a] font-black uppercase text-xl md:text-2xl tracking-tighter flex items-center gap-3">
                    <UserPlus size={24} strokeWidth={3} />
                    Replacement Nominee Selection
                </h4>
            </div>
            
            {(isHoh || isAdmin) ? (
                <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="max-w-md mx-auto bg-white border-[6px] border-[#1a1a1a] p-8 space-y-6 shadow-[12px_12px_0_#1a1a1a] relative group transform rotate-1"
                >
                    <div className="absolute inset-0 halftone-pattern opacity-5 pointer-events-none"></div>
                    
                    <div className="relative z-10 space-y-2">
                        <div className="bg-[#00E5FF] inline-block px-3 py-1 border-2 border-[#1a1a1a] transform -rotate-2">
                            <p className="text-[10px] text-[#1a1a1a] font-black uppercase tracking-[0.2em]">
                                URGENT: NAME A REPLACEMENT
                            </p>
                        </div>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mt-2">The Veto has been used. You must select someone to take their place.</p>
                    </div>

                    <div className="relative z-10">
                        <select 
                            className="w-full bg-[#f2efe6] text-[#1a1a1a] p-4 border-[4px] border-[#1a1a1a] font-black uppercase tracking-widest focus:outline-none focus:bg-[#FFD166] transition-colors shadow-[4px_4px_0_#1a1a1a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#1a1a1a]" 
                            value={replacement} 
                            onChange={e => setReplacement(e.target.value)}
                        >
                            <option value="" className="bg-white text-zinc-400">SELECT REPLACEMENT</option>
                            {eligibleReplacements.map((p: any) => (
                                <option key={p.id} value={p.id} disabled={vg.safeUserIds?.includes(p.id)} className="bg-white">
                                    {p?.username?.toUpperCase() || 'UNKNOWN'} {vg.safeUserIds?.includes(p.id) ? '(SAFE)' : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    <motion.button 
                        whileHover={{ scale: 1.02, rotate: -1 }}
                        whileTap={{ scale: 0.98 }}
                        disabled={!replacement}
                        onClick={() => {
                            if (onPatchState) {
                                onPatchState((prev: any) => ({
                                    virtualGame: {
                                        ...prev.virtualGame!,
                                        replacementNomineeId: replacement,
                                        finalNomineeIds: [...vg.nomineeIds.filter((id: string) => id !== vg.vetoUsedOnId), replacement],
                                        phase: 'eviction_voting'
                                    }
                                }));
                            }
                        }}
                        className="w-full bg-[#E84855] text-white font-black uppercase tracking-widest py-4 border-[4px] border-[#1a1a1a] shadow-[6px_6px_0_#1a1a1a] disabled:opacity-50 disabled:grayscale hover:bg-[#ff3344] transition-all relative z-10 text-lg"
                    >
                        LOCK IN NOMINATION
                    </motion.button>
                </motion.div>
            ) : (
                <div className="bg-[#f2efe6] border-[6px] border-[#1a1a1a] p-12 shadow-[8px_8px_0_#1a1a1a] transform -rotate-1">
                    <div className="w-20 h-20 bg-[#FFD166] border-[4px] border-[#1a1a1a] flex items-center justify-center mx-auto mb-6 transform rotate-12 shadow-[6px_6px_0_#1a1a1a]">
                        <AlertCircle size={40} className="text-[#1a1a1a]" strokeWidth={3} />
                    </div>
                    <p className="text-[#1a1a1a] font-black uppercase tracking-[0.1em] text-lg leading-tight italic">
                        Waiting for the HOH to name<br/>a replacement nominee...
                    </p>
                    <div className="mt-6 flex justify-center gap-2">
                        <div className="w-3 h-3 bg-[#1a1a1a] animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-3 h-3 bg-[#1a1a1a] animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-3 h-3 bg-[#1a1a1a] animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HohReplacementPhase;
