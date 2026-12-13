import React, { useState, useEffect } from 'react';

export const TantrumGame = ({ onComplete }: { onComplete: (score: number) => void }) => {
    const [clicks, setClicks] = useState(0);
    const [timeLeft, setTimeLeft] = useState(10);
    const target = 50;

    useEffect(() => {
        if (timeLeft > 0) {
            const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
            return () => clearInterval(timer);
        } else {
            onComplete(target - clicks);
        }
    }, [timeLeft]);

    return (
        <div className="bg-slate-900 p-8 rounded-3xl border-2 border-slate-800 text-center">
            <h5 className="text-white font-black uppercase tracking-widest mb-2">Tantrum!</h5>
            <p className="text-slate-400 text-xs mb-6 font-bold uppercase">Tap as fast as you can!</p>
            
            <div className="flex justify-between items-center mb-8 px-4">
                <div className="text-indigo-400 font-black text-3xl">{clicks}</div>
                <div className="text-slate-500 font-black text-xl">{timeLeft}s</div>
            </div>

            <button 
                onPointerDown={() => setClicks(c => c + 1)}
                className="w-32 h-32 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20 border-4 border-white/10 active:scale-90 transition-transform flex items-center justify-center text-4xl"
            >
                🔥
            </button>
        </div>
    );
};
