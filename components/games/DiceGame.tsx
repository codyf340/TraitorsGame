import React, { useState } from 'react';

export const DiceGame = ({ onComplete }: { onComplete: (score: number) => void }) => {
    const [dice, setDice] = useState<[number, number] | null>(null);

    const handleRoll = () => {
        const d1 = Math.floor(Math.random() * 6) + 1;
        const d2 = Math.floor(Math.random() * 6) + 1;
        setDice([d1, d2]);
        setTimeout(() => onComplete(-(d1 + d2)), 1500);
    };

    return (
        <div className="bg-stone-900/50 p-6 rounded-xl border-2 border-stone-800 text-center">
            <h5 className="text-white font-bold mb-4">Roll the Dice!</h5>
            {dice ? (
                <div className="flex justify-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-stone-800 text-white font-black text-3xl flex items-center justify-center rounded-xl shadow-lg border-2 border-stone-700">
                        {dice[0]}
                    </div>
                    <div className="w-16 h-16 bg-stone-800 text-white font-black text-3xl flex items-center justify-center rounded-xl shadow-lg border-2 border-stone-700">
                        {dice[1]}
                    </div>
                </div>
            ) : (
                <button 
                    onClick={handleRoll}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest text-xl transition-all shadow-lg shadow-cyan-900/50"
                >
                    Roll Dice
                </button>
            )}
        </div>
    );
};
