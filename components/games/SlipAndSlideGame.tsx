import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Trophy, Droplets, RefreshCcw } from 'lucide-react';

interface Props {
    onComplete: (score: number) => void;
}

export const SlipAndSlideGame: React.FC<Props> = ({ onComplete }) => {
    const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'GG'>('START');
    const [position, setPosition] = useState(0); // 0 to 100
    const [direction, setDirection] = useState<'FORWARD' | 'BACKWARD'>('FORWARD');
    const [jugFill, setJugFill] = useState(0); // 0 to 100
    const [timeRemaining, setTimeRemaining] = useState(60);
    const [score, setScore] = useState(0);
    const [holdingWater, setHoldingWater] = useState(false);

    const SLIDE_DISTANCE = 100;
    const FILL_GOAL = 100;
    
    // Timer
    useEffect(() => {
        if (gameState !== 'PLAYING') return;
        const timer = setInterval(() => {
            setTimeRemaining(prev => {
                if (prev <= 1) {
                    setGameState('GG');
                    setScore(jugFill * 10); // 10 points per % filled
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [gameState, jugFill]);

    useEffect(() => {
        if (gameState === 'GG') {
            onComplete(-(jugFill * 10)); // Negative score because BattleArena sorts by lowest time/score sometimes? Actually, Battle Arena uses formats. 
            // Wait, let me check other games with format ``${-score} Points``. Yes, we pass -score for points.
        }
    }, [gameState, jugFill, onComplete]);

    const handleTap = () => {
        if (gameState !== 'PLAYING') return;

        if (direction === 'FORWARD') {
            setPosition(prev => {
                const next = prev + 5;
                if (next >= SLIDE_DISTANCE) {
                    setDirection('BACKWARD');
                    setHoldingWater(true);
                    return SLIDE_DISTANCE;
                }
                return next;
            });
        } else {
            setPosition(prev => {
                const next = prev - 5;
                if (next <= 0) {
                    setDirection('FORWARD');
                    if (holdingWater) {
                        setHoldingWater(false);
                        const newFill = Math.min(FILL_GOAL, jugFill + 10);
                        setJugFill(newFill);
                        if (newFill >= FILL_GOAL) {
                            setGameState('GG');
                            setScore(1000 + timeRemaining * 10); // Bonus for time
                            onComplete(-(1000 + timeRemaining * 10));
                        }
                    }
                    return 0;
                }
                return next;
            });
        }
    };

    // Keyboard support
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                e.preventDefault();
                handleTap();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [gameState, direction, holdingWater, jugFill, timeRemaining]); // Dependencies are tricky here, better to use refs or rely on state. 


    return (
        <div className="flex flex-col items-center select-none w-full max-w-lg mx-auto">
            {gameState === 'START' && (
                <div className="bg-bb-card border border-bb-border rounded-xl p-8 text-center max-w-sm w-full mx-auto">
                    <Droplets className="text-blue-400 mx-auto mb-4" size={48} />
                    <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-2">Slip 'N Slide</h2>
                    <p className="text-bb-muted mb-6">Rapidly tap (or press Space) to slide across the soapy lane. Grab the liquid, slide back, and fill your jug. Fill it completely before time runs out!</p>
                    <button 
                        onClick={() => setGameState('PLAYING')}
                        className="bg-bb-accent hover:bg-bb-accent/80 text-black px-8 py-3 rounded-xl font-bold transition-all w-full flex items-center justify-center gap-2"
                    >
                        <Play size={20} />
                        START SLIDING
                    </button>
                </div>
            )}

            {gameState === 'PLAYING' && (
                <div className="w-full bg-bb-card border border-bb-border rounded-xl p-6 relative overflow-hidden">
                    <div className="flex justify-between items-center mb-8">
                        <div className="bg-zinc-900 rounded-lg px-4 py-2 flex flex-col items-center border border-zinc-800">
                            <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Time</span>
                            <span className={`text-xl font-mono font-black ${timeRemaining <= 10 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
                                {timeRemaining}s
                            </span>
                        </div>
                        <div className="bg-zinc-900 rounded-lg px-4 py-2 flex flex-col items-center border border-zinc-800">
                            <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Jug Fill</span>
                            <span className="text-blue-400 text-xl font-mono font-black">{jugFill}%</span>
                        </div>
                    </div>

                    <div className="relative h-32 bg-sky-900/30 rounded-xl border border-sky-800/50 mb-8 overflow-hidden" onClick={handleTap}>
                        {/* Suds effect */}
                        <div className="absolute inset-x-0 bottom-0 h-4 bg-white/20 blur-sm rounded-b-xl" />
                        
                        {/* Player / Cup */}
                        <div 
                            className="absolute bottom-2 transition-all duration-75 flex items-end justify-center"
                            style={{ 
                                left: `${position}%`,
                                transform: `translateX(-${position}%)`
                            }}
                        >
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${direction === 'FORWARD' ? 'bg-bb-accent scale-x-100' : 'bg-orange-500 scale-x-[-1]'}`}>
                                {direction === 'FORWARD' ? '🏃‍♂️' : '🏃‍♂️💨'}
                            </div>
                            {holdingWater && (
                                <div className="absolute -top-4 -right-2 w-6 h-6 bg-blue-500 rounded-full border border-blue-300 shadow-[0_0_10px_rgba(59,130,246,0.8)] animate-pulse" />
                            )}
                        </div>

                        {/* Jug at origin (0%) */}
                        <div className="absolute left-0 bottom-0 w-8 h-20 bg-zinc-800 border-r-2 border-t-2 border-zinc-700 opacity-80" />
                        <div className="absolute left-0 bottom-0 w-8 bg-blue-500/50" style={{ height: `${jugFill * 0.2}px` }} />

                        {/* Liquid Pool at end (100%) */}
                        <div className="absolute right-0 bottom-0 w-12 h-16 bg-blue-600/60 rounded-tl-full border-l-4 border-t-4 border-blue-400/50 blur-[2px]" />
                    </div>

                    <button 
                        onClick={handleTap}
                        className="w-full bg-bb-accent hover:bg-bb-accent/80 active:bg-bb-accent/60 text-black px-8 py-6 rounded-xl font-black text-2xl uppercase tracking-widest transition-colors shadow-[0_0_20px_rgba(0,229,255,0.2)]"
                    >
                        TAP TO SLIDE!
                    </button>
                    <p className="text-center text-bb-muted mt-4 text-sm font-bold opacity-50">Or mash the Spacebar</p>
                </div>
            )}

            {gameState === 'GG' && (
                <div className="bg-bb-card border border-bb-border rounded-xl p-8 text-center max-w-sm w-full mx-auto animate-in fade-in zoom-in duration-300">
                    <Trophy className="text-bb-accent mx-auto mb-4" size={48} />
                    <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-2">Time's Up!</h2>
                    <p className="text-bb-muted mb-6">You filled {jugFill}% of the jug.</p>
                    <div className="text-4xl font-mono text-bb-accent font-black mb-8">
                        {score} PTS
                    </div>
                </div>
            )}
        </div>
    );
};
