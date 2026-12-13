import React, { useState, useEffect, useCallback } from 'react';
import { Trophy, Zap, AlertTriangle } from 'lucide-react';

interface Props {
    onComplete: (score: number) => void;
}

const CELL_SIZE = 40;
const ROWS = 12;
const COLS = 12;

// 1: Wall, 0: Path, 2: Hazard, 3: Start, 4: Finish
const LEVEL_MAP = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 3, 0, 1, 0, 2, 0, 0, 0, 1, 4, 1],
    [1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 2, 0, 0, 0, 1, 0, 2, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 2, 0, 0, 0, 2, 0, 0, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

export const PowerplayMazeGame: React.FC<Props> = ({ onComplete }) => {
    const [playerPos, setPlayerPos] = useState({ r: 1, c: 1 });
    const [score, setScore] = useState(1000);
    const [gameState, setGameState] = useState<'IDLE' | 'PLAYING' | 'WON' | 'LOST'>('IDLE');
    const [hazardActive, setHazardActive] = useState(false);

    // Hazard ticking
    useEffect(() => {
        if (gameState !== 'PLAYING') return;
        const interval = setInterval(() => {
            setHazardActive(prev => !prev);
        }, 1500); // Hazards blink every 1.5s
        return () => clearInterval(interval);
    }, [gameState]);

    // Score ticking
    useEffect(() => {
        if (gameState !== 'PLAYING') return;
        const interval = setInterval(() => {
            setScore(prev => Math.max(0, prev - 2)); 
        }, 100);
        return () => clearInterval(interval);
    }, [gameState]);

    // Input handling
    useEffect(() => {
        if (gameState !== 'PLAYING') return;

        const handleKeyDown = (e: KeyboardEvent) => {
            e.preventDefault();
            let { r, c } = playerPos;

            if (e.key === 'ArrowUp' || e.key === 'w') r -= 1;
            else if (e.key === 'ArrowDown' || e.key === 's') r += 1;
            else if (e.key === 'ArrowLeft' || e.key === 'a') c -= 1;
            else if (e.key === 'ArrowRight' || e.key === 'd') c += 1;
            else return;

            // Collision check
            if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
                const cell = LEVEL_MAP[r][c];
                if (cell !== 1) {
                    setPlayerPos({ r, c });
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [playerPos, gameState]);

    // Hazard damage & win condition
    useEffect(() => {
        if (gameState !== 'PLAYING') return;
        
        const cell = LEVEL_MAP[playerPos.r][playerPos.c];
        
        // Hazard collision
        if (cell === 2 && hazardActive) {
            setScore(prev => Math.max(0, prev - 100)); // Huge penalty for hitting active hazard
        }

        // Win condition
        if (cell === 4) {
            setGameState('WON');
            onComplete(score); 
        }

        if (score <= 0) {
            setGameState('LOST');
            onComplete(0);
        }
    }, [playerPos, hazardActive, score, gameState, onComplete]);

    const startGame = () => {
        setGameState('PLAYING');
        setPlayerPos({ r: 1, c: 1 });
        setScore(1000);
    };

    return (
        <div className="flex flex-col items-center select-none outline-none focus:outline-none">
            <div className="flex justify-between w-full max-w-[480px] mb-6">
                <div className="bg-bb-card border-2 border-bb-accent px-4 py-2 rounded-xl flex items-center gap-2 shadow-[0_0_15px_rgba(0,229,255,0.3)]">
                    <Trophy className="text-bb-accent" size={20} />
                    <span className="text-white font-mono font-black text-xl">{score} PTS</span>
                </div>
                <div className="bg-bb-card border-2 border-bb-border hover:border-bb-accent px-4 py-2 rounded-xl flex items-center gap-2 transition-colors">
                    <AlertTriangle className={hazardActive ? "text-bb-yellow" : "text-bb-muted"} size={20} />
                    <span className="text-white font-black uppercase text-sm">Hazards</span>
                </div>
            </div>

            <div className="relative perspective-1000" style={{ perspective: '1000px' }}>
                <div 
                    className="relative bg-black/50 border-4 border border-bb-accent/50 p-2 rounded-2xl shadow-[0_0_30px_rgba(0,229,255,0.2)]"
                    style={{
                        transform: 'rotateX(30deg) rotateZ(0deg)',
                        transformStyle: 'preserve-3d'
                    }}
                >
                    <div 
                        className="grid gap-1"
                        style={{
                            gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`
                        }}
                    >
                        {LEVEL_MAP.map((row, rIdx) => 
                            row.map((cell, cIdx) => {
                                const isPlayer = playerPos.r === rIdx && playerPos.c === cIdx;
                                let bg = 'bg-stone-900/50';
                                if (cell === 1) bg = 'bg-transparent border border-bb-accent/20 shadow-[inset_0_0_10px_rgba(0,229,255,0.1)]'; // Wall (transparent hollow block)
                                if (cell === 0) bg = 'bg-stone-800/80'; // Path
                                if (cell === 2) bg = hazardActive ? 'bg-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.8)]' : 'bg-amber-900/50'; // Hazard
                                if (cell === 3) bg = 'bg-green-500/50'; // Start
                                if (cell === 4) bg = 'bg-white shadow-[0_0_20px_rgba(255,255,255,0.8)] animate-pulse'; // Finish

                                return (
                                    <div 
                                        key={`${rIdx}-${cIdx}`}
                                        className={`w-8 h-8 md:w-10 md:h-10 rounded-md relative flex items-center justify-center transition-colors duration-200 ${bg}`}
                                        style={{
                                            transform: cell === 1 ? 'translateZ(20px)' : 'translateZ(0)',
                                        }}
                                    >
                                        {cell === 2 && hazardActive && <Zap size={16} className="text-white absolute animate-ping" />}
                                        {isPlayer && (
                                            <div className="absolute w-6 h-6 md:w-8 md:h-8 bg-bb-accent rounded-full shadow-[0_0_15px_rgba(0,229,255,1)] transform scale-110 z-10 transition-all duration-150" />
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {gameState === 'IDLE' && (
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center z-50">
                        <Zap size={64} className="text-bb-accent mb-6 animate-pulse" />
                        <h3 className="text-4xl font-brand text-white uppercase tracking-widest mb-4">POWERPLAY LABYRINTH</h3>
                        <p className="text-bb-muted text-center max-w-sm mb-8 font-bold">Navigate the high-voltage maze. Avoid active hazards to protect your score. Use Arrow Keys or WASD.</p>
                        <button 
                            onClick={startGame}
                            className="bg-bb-accent text-black px-8 py-3 rounded-xl font-black uppercase tracking-widest shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:scale-105 transition-transform"
                        >
                            Start Navigation
                        </button>
                    </div>
                )}
            </div>
            
            {/* Mobile Controls */}
            {gameState === 'PLAYING' && (
                <div className="grid grid-cols-3 gap-2 mt-8 md:hidden">
                    <div />
                    <button onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'w' }))} className="bg-stone-800 p-4 rounded-xl border border-stone-700 active:bg-bb-accent active:text-black">{'↑'}</button>
                    <div />
                    <button onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }))} className="bg-stone-800 p-4 rounded-xl border border-stone-700 active:bg-bb-accent active:text-black">{'←'}</button>
                    <button onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 's' }))} className="bg-stone-800 p-4 rounded-xl border border-stone-700 active:bg-bb-accent active:text-black">{'↓'}</button>
                    <button onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'd' }))} className="bg-stone-800 p-4 rounded-xl border border-stone-700 active:bg-bb-accent active:text-black">{'→'}</button>
                </div>
            )}
        </div>
    );
};
