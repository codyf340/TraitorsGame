import React, { useState, useEffect } from 'react';

export const RollUpGame = ({ onComplete }: { onComplete: (score: number) => void }) => {
    const [cups, setCups] = useState<{id: number, prize: string, points: number, revealed: boolean}[]>([]);
    const [picksLeft, setPicksLeft] = useState(3);
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);

    useEffect(() => {
        const prizes = [
            { prize: 'PLEASE PLAY AGAIN', points: 0 },
            { prize: 'PLEASE PLAY AGAIN', points: 0 },
            { prize: 'PLEASE PLAY AGAIN', points: 0 },
            { prize: 'SLOP', points: 10 },
            { prize: 'SLOP', points: 10 },
            { prize: 'VETO', points: 50 },
            { prize: 'VETO', points: 50 },
            { prize: 'HOH KEY', points: 100 },
            { prize: 'HAVE-NOT', points: -10 }
        ];
        const shuffled = prizes.sort(() => 0.5 - Math.random()).map((p, i) => ({ ...p, id: i, revealed: false }));
        setCups(shuffled);
    }, []);

    const handlePick = (index: number) => {
        if (gameOver || cups[index].revealed || picksLeft <= 0) return;
        
        const newCups = [...cups];
        newCups[index].revealed = true;
        setCups(newCups);
        
        const newScore = score + newCups[index].points;
        setScore(newScore);
        setPicksLeft(p => p - 1);

        if (picksLeft - 1 === 0) {
            setGameOver(true);
            setTimeout(() => onComplete(-newScore), 2500);
        }
    };

    return (
        <div className="bg-stone-900/80 p-6 rounded-2xl border-2 border-stone-800 text-center shadow-2xl">
            <h5 className="text-white font-black text-2xl uppercase tracking-wider mb-1">Roll Up The Slop</h5>
            <p className="text-sm text-stone-400 mb-6 font-medium">Pick {picksLeft} cups to roll up the rim. Find the most points!</p>
            
            <div className="grid grid-cols-3 gap-4 mb-6">
                {cups.map((cup, i) => (
                    <button 
                        key={cup.id}
                        onClick={() => handlePick(i)}
                        disabled={cup.revealed || gameOver}
                        className={`relative aspect-[3/4] rounded-b-3xl rounded-t-sm overflow-hidden transition-all duration-300 ${cup.revealed ? 'scale-95 opacity-90' : 'hover:scale-105 hover:shadow-xl hover:shadow-red-900/50 cursor-pointer'} bg-gradient-to-b from-red-500 to-red-700 border-x-4 border-b-8 border-red-900 flex flex-col items-center justify-end pb-2`}
                    >
                        {/* The Rim */}
                        <div className={`absolute top-0 left-0 w-full transition-all duration-500 ease-out origin-top ${cup.revealed ? 'h-16 bg-yellow-100 border-b-4 border-yellow-300 shadow-inner' : 'h-4 bg-white border-b-2 border-stone-300 shadow-md'} z-10 flex flex-col items-center justify-center overflow-hidden`}>
                            {cup.revealed ? (
                                <div className="animate-in fade-in slide-in-from-top-2 duration-300 flex flex-col items-center justify-center w-full px-1">
                                    <span className={`text-[8px] font-black uppercase text-center leading-tight ${cup.points > 0 ? 'text-green-700' : cup.points < 0 ? 'text-red-700' : 'text-stone-600'}`}>
                                        {cup.prize}
                                    </span>
                                    {cup.points !== 0 && (
                                        <span className={`text-sm font-black ${cup.points > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {cup.points > 0 ? '+' : ''}{cup.points}
                                        </span>
                                    )}
                                </div>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center border-t-2 border-white/50">
                                    <div className="w-full h-0.5 bg-stone-200/50"></div>
                                </div>
                            )}
                        </div>
                        
                        {/* The Cup Design */}
                        <div className="relative flex flex-col items-center justify-end w-full h-full mt-6">
                            {/* Yellow Arrow Top */}
                            <div className="w-0 h-0 border-l-[28px] border-l-transparent border-r-[28px] border-r-transparent border-b-[20px] border-b-yellow-400 drop-shadow-md"></div>
                            {/* Yellow Arrow Body */}
                            <div className="w-[56px] bg-yellow-400 text-red-700 font-black text-[9px] leading-[1.1] text-center pt-1 pb-2 shadow-md">
                                RRROLL UP<br/>
                                <span className="text-[5px] text-black border-t border-b border-black/20 px-1 my-0.5 inline-block">THE SLOP TO</span><br/>
                                <span className="text-xl leading-none">WIN</span>
                            </div>
                        </div>
                    </button>
                ))}
            </div>
            
            <div className="flex justify-between items-center bg-stone-950 p-4 rounded-xl border border-stone-800 shadow-inner">
                <span className="text-stone-400 text-sm font-bold uppercase tracking-widest">Total Score</span>
                <span className="text-yellow-500 font-black text-3xl drop-shadow-md">{score}</span>
            </div>
        </div>
    );
};
