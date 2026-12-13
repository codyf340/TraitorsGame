import React, { useState } from 'react';

export const EliminationGame = ({ onComplete }: { onComplete: (score: number) => void }) => {
    const [round, setRound] = useState(1);
    const [gameOver, setGameOver] = useState(false);
    const [targetPos, setTargetPos] = useState({ top: '50%', left: '50%' });
    const [size, setSize] = useState(60);

    const moveTarget = () => {
        setTargetPos({
            top: `${Math.random() * 80 + 10}%`,
            left: `${Math.random() * 80 + 10}%`
        });
        setSize(Math.max(20, 60 - round * 2));
    };

    const handleHit = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (gameOver) return;
        setRound(r => r + 1);
        moveTarget();
    };

    const handleMiss = () => {
        if (gameOver) return;
        setGameOver(true);
        // Score is negative rounds so higher rounds = lower score = better
        setTimeout(() => onComplete(-round), 1500);
    };

    return (
        <div className="bg-stone-900/50 p-6 rounded-xl border-2 border-stone-800 text-center">
            <h5 className="text-white font-bold mb-2">Elimination Challenge</h5>
            <p className="text-xs text-stone-400 mb-4">Click the target to survive. Miss and you're eliminated!</p>
            <div className="text-[#FF3366] font-mono text-xl mb-4">Round: {round}</div>
            
            <div 
                className="relative w-full h-64 bg-stone-950 rounded-none overflow-hidden cursor-crosshair border-2 border-stone-800"
                onClick={handleMiss}
            >
                {!gameOver ? (
                    <div 
                        className="absolute bg-red-500 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.8)] transition-all duration-200"
                        style={{
                            top: targetPos.top,
                            left: targetPos.left,
                            width: `${size}px`,
                            height: `${size}px`,
                            transform: 'translate(-50%, -50%)'
                        }}
                        onClick={handleHit}
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-red-900/50">
                        <span className="text-white font-black text-2xl uppercase tracking-widest">Eliminated!</span>
                    </div>
                )}
            </div>
        </div>
    );
};
