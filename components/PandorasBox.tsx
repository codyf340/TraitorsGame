import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PackageOpen, AlertTriangle, Sparkles, XCircle, Gift, X } from 'lucide-react';
import { UserProfile } from '../types';

interface PandorasBoxProps {
    user: UserProfile;
    onUpdateUser: (update: Partial<UserProfile>) => void;
    onAddPoints: (userId: string, points: number, reason: string) => void;
    onAddPointsToAllExcept: (userId: string, points: number, reason: string) => void;
    onClose: () => void;
}

type OutcomeType = 'good' | 'bad' | 'neutral';

interface BoxOutcome {
    type: OutcomeType;
    points: number;
    message: string;
}

const OUTCOMES: BoxOutcome[] = [
    { type: 'good', points: 30, message: "JACKPOT! You found a hidden bag of gold coins! (Others: -30 PTS)" },
    { type: 'good', points: 20, message: "You found a secret shield bonus in the armory! (Others: -20 PTS)" },
    { type: 'good', points: 15, message: "A banished player left extra points behind. (Others: -15 PTS)" },
    { type: 'bad', points: -25, message: "Oh no! You triggered a trap in the turret and lost points. (Others: +25 PTS)" },
    { type: 'bad', points: -10, message: "You missed the clue at breakfast and lost points. (Others: +10 PTS)" },
    { type: 'neutral', points: 0, message: "The box was empty. Better luck next time." },
    { type: 'bad', points: -30, message: "DISASTER! Your points were banished at the Round Table! (Others: +30 PTS)" },
    { type: 'good', points: 25, message: "You completed a secret mission bonus! (Others: -25 PTS)" }
];

export const PandorasBox: React.FC<PandorasBoxProps> = ({ user, onUpdateUser, onAddPoints, onAddPointsToAllExcept, onClose }) => {
    const [isOpening, setIsOpening] = useState(false);
    const [outcome, setOutcome] = useState<BoxOutcome | null>(null);

    const canOpenBox = () => {
        if (user.role === 'admin') return true;
        if (!user.lastPandorasBoxOpen) return true;
        const lastEntry = new Date(user.lastPandorasBoxOpen);
        const today = new Date();
        return lastEntry.getDate() !== today.getDate() || 
               lastEntry.getMonth() !== today.getMonth() || 
               lastEntry.getFullYear() !== today.getFullYear();
    };

    const handleOpenBox = () => {
        if (!canOpenBox() || isOpening) return;

        setIsOpening(true);
        
        // Simulate suspense
        setTimeout(() => {
            const randomOutcome = OUTCOMES[Math.floor(Math.random() * OUTCOMES.length)];
            setOutcome(randomOutcome);
            
            const updates: Partial<UserProfile> = {
                lastPandorasBoxOpen: Date.now()
            };

            if (randomOutcome.points !== 0) {
                onAddPoints(user.id, randomOutcome.points, `Pandora's Box: ${randomOutcome.message}`);
                onAddPointsToAllExcept(user.id, -randomOutcome.points, `Pandora's Box Side Effect`);
            }

            onUpdateUser(updates);
            setIsOpening(false);
        }, 3000);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="relative w-full max-w-lg bg-stone-950 border border-stone-800 rounded-3xl overflow-hidden shadow-2xl shadow-red-900/20">
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 z-50 p-2 bg-black/50 hover:bg-black text-white rounded-full transition-colors"
                >
                    <X size={24} />
                </button>

                <div className="relative h-[600px] flex flex-col items-center justify-center p-6">
                    <AnimatePresence mode="wait">
                        {!outcome ? (
                            <motion.div
                                key="door"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
                                className="absolute inset-0 flex flex-col items-center justify-center"
                            >
                                <div className="absolute inset-0 z-0" style={{ perspective: '1200px' }}>
                                    {/* Glowing light behind the door */}
                                    <motion.div 
                                        className="absolute inset-0 flex items-center justify-center bg-black"
                                        initial={{ opacity: 0 }}
                                        animate={isOpening ? { opacity: 1 } : { opacity: 0 }}
                                        transition={{ duration: 1.5 }}
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-t from-amber-600/40 via-red-600/20 to-transparent animate-pulse" />
                                        <div className="w-64 h-64 bg-amber-500/30 blur-[100px] rounded-full" />
                                    </motion.div>

                                    {/* The Door */}
                                    <motion.div
                                        animate={isOpening ? { rotateY: -110, opacity: 0 } : { rotateY: 0, opacity: 1 }}
                                        transition={{ duration: 2.5, ease: "easeInOut" }}
                                        style={{ transformOrigin: "left center", width: '100%', height: '100%' }}
                                        className="absolute inset-0"
                                    >
                                        <img 
                                            src="https://i.imgur.com/Ro01v6M.png" 
                                            alt="Pandora's Door" 
                                            className="w-full h-full object-cover opacity-60"
                                            referrerPolicy="no-referrer"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />
                                    </motion.div>
                                </div>
                                
                                <motion.div 
                                    animate={isOpening ? { opacity: 0, scale: 0.9, pointerEvents: 'none' } : { opacity: 1, scale: 1, pointerEvents: 'auto' }}
                                    transition={{ duration: 0.5 }}
                                    className="relative z-10 flex flex-col items-center text-center space-y-6 mt-auto pb-12"
                                >
                                    <div className="space-y-2">
                                        <h2 className="text-3xl font-black text-white uppercase tracking-widest drop-shadow-lg">Pandora's Box</h2>
                                        <div className="text-stone-300 max-w-sm mx-auto font-medium drop-shadow-md space-y-2">
                                            <p>A daily gamble. Will you risk opening the door?</p>
                                            <p className="text-red-400 font-bold text-sm">WARNING: Opening this box unleashes an unknown force. It could reward you with points, or severely punish you. If you get lucky, the rest of the house suffers the consequences—and vice versa.</p>
                                        </div>
                                    </div>

                                    {canOpenBox() ? (
                                        <button
                                            onClick={handleOpenBox}
                                            disabled={isOpening}
                                            className={`
                                                group relative flex items-center justify-center gap-3 px-10 py-5 
                                                bg-gradient-to-br from-[#b87333] via-[#d4af37] to-[#8a3324]
                                                border-2 border-[#3e2723] rounded-sm
                                                font-serif font-black uppercase tracking-[0.2em] text-[#fff8e1]
                                                transition-all duration-300 ease-in-out
                                                shadow-[0_8px_15px_rgba(0,0,0,0.6),inset_0_2px_4px_rgba(255,255,255,0.4),inset_0_-4px_6px_rgba(0,0,0,0.6)]
                                                hover:shadow-[0_0_20px_rgba(212,175,55,0.5),inset_0_2px_4px_rgba(255,255,255,0.6),inset_0_-4px_6px_rgba(0,0,0,0.6)]
                                                hover:brightness-110
                                                active:translate-y-[2px] active:shadow-[0_2px_4px_rgba(0,0,0,0.8),inset_0_6px_12px_rgba(0,0,0,0.8)]
                                                disabled:opacity-50 disabled:pointer-events-none
                                            `}
                                            style={{
                                                textShadow: 'inset 0 1px 2px rgba(0,0,0,0.8), 0 1px 1px rgba(255,255,255,0.3)'
                                            }}
                                        >
                                            {/* Rivets */}
                                            <div className="absolute top-1.5 left-1.5 w-2.5 h-2.5 rounded-full bg-[#3e2723] shadow-[inset_0_1px_2px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.4)]"></div>
                                            <div className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#3e2723] shadow-[inset_0_1px_2px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.4)]"></div>
                                            <div className="absolute bottom-1.5 left-1.5 w-2.5 h-2.5 rounded-full bg-[#3e2723] shadow-[inset_0_1px_2px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.4)]"></div>
                                            <div className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#3e2723] shadow-[inset_0_1px_2px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.4)]"></div>

                                            {isOpening ? (
                                                <span className="animate-pulse">Opening...</span>
                                            ) : (
                                                <>
                                                    <PackageOpen className="group-hover:animate-bounce drop-shadow-md" size={24} />
                                                    Risk It All
                                                </>
                                            )}
                                        </button>
                                    ) : (
                                        <div 
                                            className="relative flex items-center justify-center px-10 py-5 bg-gradient-to-br from-stone-700 via-stone-600 to-stone-800 border-2 border-stone-900 rounded-xl font-serif font-black uppercase tracking-[0.2em] text-stone-400 shadow-[inset_0_2px_1px_rgba(255,255,255,0.1),inset_0_-4px_2px_rgba(0,0,0,0.4)]" 
                                            style={{ textShadow: '0 -1px 1px rgba(0,0,0,0.8)' }}
                                        >
                                            {/* Rivets */}
                                            <div className="absolute top-2 left-2 w-2 h-2 rounded-full bg-stone-900 shadow-[inset_0_1px_2px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.2)]"></div>
                                            <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-stone-900 shadow-[inset_0_1px_2px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.2)]"></div>
                                            <div className="absolute bottom-2 left-2 w-2 h-2 rounded-full bg-stone-900 shadow-[inset_0_1px_2px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.2)]"></div>
                                            <div className="absolute bottom-2 right-2 w-2 h-2 rounded-full bg-stone-900 shadow-[inset_0_1px_2px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.2)]"></div>
                                            
                                            Come back tomorrow
                                        </div>
                                    )}
                                </motion.div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="outcome"
                                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                className="absolute inset-0 flex flex-col items-center justify-center p-8"
                            >
                                <div className="absolute inset-0 z-0">
                                    <img 
                                        src="https://i.imgur.com/TDwo5VH.png" 
                                        alt="Pandora's Fate" 
                                        className="w-full h-full object-cover opacity-40"
                                        referrerPolicy="no-referrer"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-stone-950" />
                                </div>

                                <div className="relative z-10 w-full space-y-8 flex flex-col items-center text-center">
                                    <div className="space-y-4">
                                        <h2 className={`text-4xl font-black uppercase tracking-widest
                                            ${outcome.type === 'good' ? 'text-emerald-400' : 
                                              outcome.type === 'bad' ? 'text-red-400' : 
                                              'text-stone-400'}`}
                                        >
                                            {outcome.points > 0 ? `+${outcome.points} PTS` : outcome.points < 0 ? `${outcome.points} PTS` : 'NOTHING'}
                                        </h2>
                                        <p className="text-stone-300 text-xl max-w-md mx-auto leading-relaxed font-medium">
                                            {outcome.message}
                                        </p>
                                    </div>
                                    
                                    <button 
                                        onClick={onClose}
                                        className="px-8 py-4 bg-stone-800 hover:bg-stone-700 text-white rounded-xl font-black uppercase tracking-widest transition-colors border border-stone-700 w-full"
                                    >
                                        Close Box
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default PandorasBox;
