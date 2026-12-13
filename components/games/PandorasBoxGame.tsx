import React, { useState, useEffect } from 'react';

export const PandorasBoxGame = ({ onComplete }: { onComplete: (score: number) => void }) => {
    const [boxes, setBoxes] = useState<number[]>([]);
    const [revealed, setRevealed] = useState<boolean[]>(Array(16).fill(false));
    const [points, setPoints] = useState(0);
    const [picks, setPicks] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const boxValues = [5, 5, 3, 3, 3, 3, 1, 1, 1, 1, -1, -1, -1, -3, -3, -5];
        for (let i = boxValues.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [boxValues[i], boxValues[j]] = [boxValues[j], boxValues[i]];
        }
        setBoxes(boxValues);
    }, []);

    const handleBoxClick = (index: number) => {
        if (gameOver || revealed[index]) return;

        const newRevealed = [...revealed];
        newRevealed[index] = true;
        setRevealed(newRevealed);

        const value = boxes[index];
        const newPoints = points + value;
        setPoints(newPoints);
        
        const newPicks = picks + 1;
        setPicks(newPicks);

        if (newPicks >= 5) {
            setGameOver(true);
            setMessage(`Game Over! You scored ${newPoints} points.`);
            setTimeout(() => onComplete(-newPoints), 2000);
        }
    };

    return (
        <div className="bg-slate-950 p-8 rounded-3xl border-2 border-slate-800 text-center">
            <h5 className="text-white font-black uppercase tracking-widest mb-2">Pandora's Box</h5>
            <p className="text-slate-400 text-[10px] mb-8 font-bold uppercase">Open exactly 5 boxes! Risk vs Reward.</p>
            
            <div className="mb-6 flex justify-between items-center px-4">
                <div className="text-indigo-400 font-black text-2xl">{points} Points</div>
                <div className="text-slate-500 font-black text-xl">{5 - picks} Left</div>
            </div>

            <div className="grid grid-cols-4 gap-3 max-w-[280px] mx-auto">
                {boxes.map((value, i) => (
                    <button
                        key={i}
                        onClick={() => handleBoxClick(i)}
                        disabled={gameOver || revealed[i]}
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 font-black text-xl border-2 ${
                            revealed[i] 
                                ? value > 0 ? 'bg-emerald-500 border-emerald-400 text-white' : 'bg-red-500 border-red-400 text-white'
                                : 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-transparent'
                        }`}
                    >
                        {revealed[i] ? (value > 0 ? `+${value}` : value) : '?'}
                    </button>
                ))}
            </div>
            {message && <p className={`font-black mt-8 uppercase tracking-widest animate-pulse ${points >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>{message}</p>}
        </div>
    );
};
