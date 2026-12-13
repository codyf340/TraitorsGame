import React, { useState, useEffect } from 'react';

export const ReactionGame = ({ onComplete }: { onComplete: (score: number) => void }) => {
    const [state, setState] = useState<'waiting' | 'ready' | 'clicked'>('waiting');
    const [startTime, setStartTime] = useState(0);

    useEffect(() => {
        const timer = setTimeout(() => {
            setState('ready');
            setStartTime(Date.now());
        }, 2000 + Math.random() * 3000);
        return () => clearTimeout(timer);
    }, []);

    const handleClick = () => {
        if (state === 'waiting') {
            onComplete(5000); // Penalty
        } else if (state === 'ready') {
            onComplete(Date.now() - startTime);
        }
    };

    return (
        <div 
            onClick={handleClick}
            className={`w-full h-64 rounded-2xl flex items-center justify-center cursor-pointer transition-colors duration-300 ${
                state === 'waiting' ? 'bg-red-900/20 border-2 border-red-500/30' : 
                state === 'ready' ? 'bg-emerald-500/20 border-2 border-emerald-500/50' : 'bg-slate-800'
            }`}
        >
            <div className="text-center">
                <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-2">
                    {state === 'waiting' ? 'WAIT FOR GREEN...' : 'CLICK NOW!'}
                </h3>
                <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">
                    {state === 'waiting' ? 'Don\'t jump the gun!' : 'Fastest finger wins!'}
                </p>
            </div>
        </div>
    );
};
