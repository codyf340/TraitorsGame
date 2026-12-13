import React, { useState, useEffect } from 'react';

export const FallingObjectsGame = ({ onComplete }: { onComplete: (score: number) => void }) => {
    const [objects, setObjects] = useState<{ id: number, x: number, y: number, isTrap: boolean }[]>([]);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(15);
    const [gameOver, setGameOver] = useState(false);

    useEffect(() => {
        if (timeLeft > 0 && !gameOver) {
            const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
            const spawn = setInterval(() => {
                setObjects(prev => [...prev, {
                    id: Date.now() + Math.random(),
                    x: Math.random() * 260,
                    y: -40,
                    isTrap: Math.random() > 0.7
                }]);
            }, 600);
            return () => {
                clearInterval(timer);
                clearInterval(spawn);
            };
        } else if (timeLeft <= 0) {
            setGameOver(true);
            setTimeout(() => onComplete(-score), 2000);
        }
    }, [timeLeft, gameOver]);

    useEffect(() => {
        const move = setInterval(() => {
            setObjects(prev => prev.map(obj => ({ ...obj, y: obj.y + 5 })).filter(obj => obj.y < 400));
        }, 30);
        return () => clearInterval(move);
    }, []);

    const handleTap = (id: number, isTrap: boolean) => {
        setScore(s => isTrap ? s - 3 : s + 1);
        setObjects(prev => prev.filter(obj => obj.id !== id));
    };

    return (
        <div className="bg-slate-950 p-6 rounded-3xl border-2 border-slate-800 text-center">
            <h5 className="text-white font-black uppercase tracking-widest mb-2">Falling Objects</h5>
            <p className="text-slate-400 text-[10px] mb-6 font-bold uppercase">Catch stars (+1), avoid bombs (-3)!</p>
            
            <div className="mb-6 flex justify-between items-center px-4">
                <div className="text-indigo-400 font-black text-2xl">{score}</div>
                <div className="text-slate-500 font-black text-xl">{timeLeft}s</div>
            </div>

            <div className="relative w-full max-w-[300px] h-[400px] mx-auto bg-slate-900 rounded-2xl border-2 border-slate-800 overflow-hidden touch-none shadow-inner">
                {objects.map(obj => (
                    <button
                        key={obj.id}
                        onPointerDown={(e) => {
                            e.preventDefault();
                            handleTap(obj.id, obj.isTrap);
                        }}
                        className={`absolute w-12 h-12 rounded-full flex items-center justify-center text-2xl transition-transform active:scale-90 shadow-lg ${
                            obj.isTrap ? 'bg-red-500 border-2 border-red-400' : 'bg-emerald-500 border-2 border-emerald-400'
                        }`}
                        style={{ left: obj.x, top: obj.y }}
                    >
                        {obj.isTrap ? '💣' : '⭐'}
                    </button>
                ))}
                {gameOver && (
                    <div className="absolute inset-0 bg-slate-950/90 flex items-center justify-center backdrop-blur-sm">
                        <div className="text-3xl font-black text-white uppercase tracking-tighter animate-bounce">Time's Up!</div>
                    </div>
                )}
            </div>
        </div>
    );
};
