import React from 'react';
import { GameState, UserProfile } from '../types';
import { HelpCircle, CheckCircle2, Lock } from 'lucide-react';

interface Props {
    gameState: GameState;
    user: UserProfile;
    onUpdateUser: (user: UserProfile) => void;
}

const CustomPredictionBoard: React.FC<Props> = ({ gameState, user, onUpdateUser }) => {
    const customPredictions = Object.values(gameState.customPredictions || {});
    
    if (customPredictions.length === 0) return null;

    const handleSelectOption = (predictionId: string, optionId: string) => {
        const prediction = gameState.customPredictions?.[predictionId];
        if (!prediction || !prediction.isOpen) return;

        onUpdateUser({
            ...user,
            customPredictions: {
                ...(user.customPredictions || {}),
                [predictionId]: optionId
            }
        });
    };

    return (
        <div className="mt-8 rounded-2xl bg-gradient-to-br from-[#111] to-[#0a0a0a] border-[2px] border-[#D4AF37]/50 shadow-[0_10px_30px_rgba(0,0,0,0.9),inset_0_2px_15px_rgba(212,175,55,0.1)] p-6">
            <h3 className="text-xl font-serif font-black text-white uppercase tracking-wider mb-6 flex items-center gap-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                <HelpCircle className="text-[#D4AF37]" strokeWidth={2} /> Prop Bets
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {customPredictions.map(pred => {
                    const userSelection = user.customPredictions?.[pred.id];
                    const isResolved = !!pred.resultId;
                    const isCorrect = isResolved && userSelection === pred.resultId;
                    const isWrong = isResolved && userSelection && userSelection !== pred.resultId;

                    return (
                        <div key={pred.id} className="bg-gradient-to-br from-[#222] to-[#111] border border-[#D4AF37]/30 rounded-xl p-4 relative overflow-hidden shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)]">
                            {/* Status Banner */}
                            {!pred.isOpen && !isResolved && (
                                <div className="absolute top-0 right-0 bg-[#8B0000] border-l border-b border-[#E84855]/50 text-white text-[10px] font-bold uppercase px-3 py-1 rounded-bl-lg flex items-center gap-1 shadow-[0_2px_5px_rgba(0,0,0,0.5)]">
                                    <Lock size={10} /> Bets Closed
                                </div>
                            )}
                            {isResolved && (
                                <div className={`absolute top-0 right-0 text-white text-[10px] font-bold uppercase px-3 py-1 rounded-bl-lg flex items-center gap-1 shadow-[0_2px_5px_rgba(0,0,0,0.5)] ${isCorrect ? 'bg-gradient-to-b from-[#D4AF37] to-[#8B6508] border-l border-b border-[#FFD700] text-black' : 'bg-gradient-to-b from-[#222] to-[#111] border-l border-b border-stone-800'}`}>
                                    {isCorrect ? <><CheckCircle2 size={10} strokeWidth={3} /> Payout: +{pred.points} PTS</> : 'Settled'}
                                </div>
                            )}

                            <h4 className="text-white font-serif font-black text-lg mb-1 pr-16 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">{pred.title}</h4>
                            {pred.description && <p className="text-[#D4AF37]/70 font-sans text-xs mb-3 font-medium">{pred.description}</p>}
                            
                            <div className="flex items-center gap-2 mb-4">
                                <span className="text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest bg-black/50 border border-[#D4AF37]/30 px-2 py-1 rounded shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                                    Odds: {pred.points} Points
                                </span>
                            </div>

                            <div className="space-y-2">
                                {pred.options.map(opt => {
                                    const isSelected = userSelection === opt.id;
                                    const isWinningOption = isResolved && pred.resultId === opt.id;
                                    
                                    let btnClass = "w-full text-left p-3 rounded-lg border transition-all duration-200 text-sm font-bold flex justify-between items-center ";
                                    
                                    if (isResolved) {
                                        if (isWinningOption) {
                                            btnClass += "bg-gradient-to-b from-[#D4AF37]/20 to-transparent border-[#D4AF37] text-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.2)]";
                                        } else if (isSelected) {
                                            btnClass += "bg-[#8B0000]/20 border-[#E84855] text-[#E84855] opacity-50";
                                        } else {
                                            btnClass += "bg-black/50 border-stone-800 text-stone-500 opacity-50";
                                        }
                                    } else if (!pred.isOpen) {
                                        if (isSelected) {
                                            btnClass += "bg-gradient-to-b from-[#222] to-[#111] border-[#D4AF37]/50 text-[#D4AF37]";
                                        } else {
                                            btnClass += "bg-black/50 border-stone-800 text-stone-500 opacity-50";
                                        }
                                    } else {
                                        if (isSelected) {
                                            btnClass += "bg-gradient-to-b from-[#333] to-[#222] border-[#D4AF37] text-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.2)]";
                                        } else {
                                            btnClass += "bg-green border-[#D4AF37]/20 text-gray-300 hover:border-[#D4AF37]/80 hover:bg-[#111]";
                                        }
                                    }

                                    return (
                                        <button
                                            key={opt.id}
                                            disabled={!pred.isOpen || isResolved}
                                            onClick={() => handleSelectOption(pred.id, opt.id)}
                                            className={btnClass}
                                        >
                                            <span>{opt.label}</span>
                                            {isSelected && <CheckCircle2 size={16} className={isResolved ? (isCorrect ? "text-[#D4AF37]" : "text-[#E84855]") : "text-[#D4AF37]"} />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CustomPredictionBoard;
