import React, { useState, useEffect } from 'react';

export const SpotDifferenceGame = ({ onComplete }: { onComplete: (score: number) => void }) => {
    const [gridA, setGridA] = useState<string[]>([]);
    const [gridB, setGridB] = useState<string[]>([]);
    const [diffIndex, setDiffIndex] = useState<number>(-1);
    const [round, setRound] = useState(1);
    const [startTime, setStartTime] = useState(0);
    const [penalties, setPenalties] = useState(0);

    const emojis = ['🍎', '🍌', '🍇', '🍉', '🍓', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶️', '🌽', '🥕', '🥔', '🍠', '🥐', '🍞', '🥖', '🥨', '🧀', '🥚', '🍳', '🥞', '🥓', '🥩', '🍗', '🍖', '🌭', '🍔', '🍟', '🍕', '🥪', '🥙', '🌮', '🌯', '🥗', '🥘', '🥫', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🍢', '🍡', '🍧', '🍨', '🍦', '🥧', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🌰', '🥜', '🍯'];

    const generateRound = () => {
        const size = 36; // 6x6
        const newGridA = Array.from({ length: size }).map(() => emojis[Math.floor(Math.random() * emojis.length)]);
        const newGridB = [...newGridA];
        
        const targetIndex = Math.floor(Math.random() * size);
        let newEmoji = emojis[Math.floor(Math.random() * emojis.length)];
        while (newEmoji === newGridA[targetIndex]) {
            newEmoji = emojis[Math.floor(Math.random() * emojis.length)];
        }
        
        newGridB[targetIndex] = newEmoji;
        
        setGridA(newGridA);
        setGridB(newGridB);
        setDiffIndex(targetIndex);
    };

    useEffect(() => {
        generateRound();
        setStartTime(Date.now());
    }, []);

    const handleClick = (index: number, isGridB: boolean) => {
        if (isGridB && index === diffIndex) {
            if (round === 3) {
                const time = Date.now() - startTime + (penalties * 5000);
                onComplete(time);
            } else {
                setRound(r => r + 1);
                generateRound();
            }
        } else {
            setPenalties(p => p + 1);
        }
    };

    if (gridA.length === 0) return null;

    return (
        <div className="bg-stone-900/50 p-4 md:p-6 rounded-xl border-2 border-stone-800 text-center">
            <h5 className="text-white font-bold mb-2">Spot the Difference (Round {round} of 3)</h5>
            <p className="text-stone-400 text-xs mb-4">Find and click the ONE emoji that is different in the RIGHT grid. Wrong clicks add +5s!</p>
            
            <div className="flex flex-col md:flex-row gap-4 md:gap-8 justify-center items-center">
                <div className="bg-stone-800 p-2 rounded-none border-2 border-stone-700">
                    <div className="grid grid-cols-6 gap-1 md:gap-2">
                        {gridA.map((emoji, i) => (
                            <button 
                                key={`a-${i}`} 
                                onClick={() => handleClick(i, false)}
                                className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center text-xl md:text-2xl hover:bg-stone-700 rounded transition-colors"
                            >
                                {emoji}
                            </button>
                        ))}
                    </div>
                    <p className="text-stone-500 text-[10px] uppercase mt-2 font-bold tracking-widest">Grid A</p>
                </div>

                <div className="bg-stone-800 p-2 rounded-none border-2 border-stone-700">
                    <div className="grid grid-cols-6 gap-1 md:gap-2">
                        {gridB.map((emoji, i) => (
                            <button 
                                key={`b-${i}`} 
                                onClick={() => handleClick(i, true)}
                                className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center text-xl md:text-2xl hover:bg-stone-700 rounded transition-colors"
                            >
                                {emoji}
                            </button>
                        ))}
                    </div>
                    <p className="text-stone-500 text-[10px] uppercase mt-2 font-bold tracking-widest">Grid B</p>
                </div>
            </div>
            
            {penalties > 0 && <p className="text-red-400 text-xs mt-4 font-bold animate-pulse">Penalties: +{penalties * 5}s</p>}
        </div>
    );
};
