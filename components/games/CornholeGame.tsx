import React, { useState, useEffect, useRef } from 'react';
import { Play, Trophy, Crosshair } from 'lucide-react';

interface Props {
    onComplete: (score: number) => void;
}

export const CornholeGame: React.FC<Props> = ({ onComplete }) => {
    const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'ENDED'>('START');
    const [bagsLeft, setBagsLeft] = useState(4);
    const [score, setScore] = useState(0);
    const [power, setPower] = useState(0);
    const [aim, setAim] = useState(0); // -100 to 100
    const [phase, setPhase] = useState<'IDLE' | 'AIMING' | 'POWER' | 'FLYING'>('IDLE');
    
    // Animation refs
    const requestRef = useRef<number>(0);
    const angleRef = useRef(0);
    const powerDirRef = useRef(1);
    
    const bagRef = useRef({ x: 0, y: 0, scale: 1 });
    const [bagState, setBagState] = useState({ x: 0, y: 0, scale: 1, visible: false });

    // Constants
    const TARGET_POWER = 75; // The sweet spot
    const BOARD_CENTER_X = 50; 
    const BOARD_HOLE_Y = 20;

    const [recentThrow, setRecentThrow] = useState<string | null>(null);

    useEffect(() => {
        if (gameState !== 'PLAYING') return;

        const animate = () => {
            if (phase === 'AIMING') {
                angleRef.current += 0.05;
                setAim(Math.sin(angleRef.current) * 100);
            } else if (phase === 'POWER') {
                setPower(prev => {
                    let next = prev + 2 * powerDirRef.current;
                    if (next > 100) { next = 100; powerDirRef.current = -1; }
                    if (next < 0) { next = 0; powerDirRef.current = 1; }
                    return next;
                });
            } else if (phase === 'FLYING') {
                // Animate bag flying
                bagRef.current.scale -= 0.02;
                bagRef.current.y -= 2;
                
                // Add horizontal movement based on aim
                bagRef.current.x += (aim / 100) * 1.5;

                setBagState({ ...bagRef.current, visible: true });

                if (bagRef.current.scale <= 0.3) {
                    // Check intersection
                    checkThrowStatus();
                }
            }
            requestRef.current = requestAnimationFrame(animate);
        };

        requestRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(requestRef.current!);
    }, [phase, aim]);

    const checkThrowStatus = () => {
        setPhase('IDLE');
        setBagState(prev => ({ ...prev, visible: false }));
        
        // Calculate points
        const aimAccuracy = Math.abs(aim); // 0 is perfect
        const powerAccuracy = Math.abs(power - TARGET_POWER); // 0 is perfect

        let pts = 0;
        let msg = "Miss!";

        if (powerAccuracy < 5 && aimAccuracy < 15) {
            pts = 3;
            msg = "CORNHOLE! (3 pts)";
        } else if (powerAccuracy < 20 && aimAccuracy < 40) {
            pts = 1;
            msg = "On Board! (1 pt)";
        }

        setScore(prev => prev + pts);
        setRecentThrow(msg);
        
        setTimeout(() => setRecentThrow(null), 1500);

        setBagsLeft(prev => {
            if (prev <= 1) {
                setTimeout(() => {
                    setGameState('ENDED');
                    // Give score based on total points. Negative for battle arena points format
                    onComplete(-(score + pts));
                }, 1500);
            }
            return prev - 1;
        });
        
        setPower(0);
    };

    const handleAction = () => {
        if (phase === 'IDLE') {
            setPhase('AIMING');
            setBagState({ x: 50, y: 80, scale: 1, visible: false });
            bagRef.current = { x: 50, y: 80, scale: 1 };
        } else if (phase === 'AIMING') {
            setPhase('POWER');
        } else if (phase === 'POWER') {
            setPhase('FLYING');
            bagRef.current = { x: 50, y: 80, scale: 1 };
        }
    };

    return (
        <div className="flex flex-col items-center select-none w-full max-w-lg mx-auto">
            {gameState === 'START' && (
                <div className="bg-bb-card border border-bb-border rounded-xl p-8 text-center max-w-sm w-full mx-auto">
                    <Crosshair className="text-orange-500 mx-auto mb-4" size={48} />
                    <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-2">Backyard Toss</h2>
                    <p className="text-bb-muted mb-6">Test your accuracy in the classic backyard game. Tap to lock aim, tap again to lock power. Get the bags in the hole for 3 points or on the board for 1 point. 4 bags per round.</p>
                    <button 
                        onClick={() => { setGameState('PLAYING'); setPhase('IDLE'); }}
                        className="bg-orange-500 hover:bg-orange-400 text-white px-8 py-3 rounded-xl font-bold transition-all w-full flex items-center justify-center gap-2"
                    >
                        <Play size={20} />
                        TOSS BAGS
                    </button>
                </div>
            )}

            {gameState === 'PLAYING' && (
                <div className="w-full bg-bb-card border border-bb-border rounded-xl p-6 relative overflow-hidden h-[400px]" onClick={handleAction}>
                    {/* Header */}
                    <div className="absolute top-4 left-4 right-4 flex justify-between z-20">
                        <div className="text-white font-bold bg-black/50 px-3 py-1 rounded">Score: {score}</div>
                        <div className="flex gap-1">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className={`w-4 h-4 rounded-sm rotate-12 ${i < bagsLeft ? 'bg-orange-500' : 'bg-zinc-800'}`} />
                            ))}
                        </div>
                    </div>

                    {recentThrow && (
                        <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none">
                            <span className="text-3xl font-black text-yellow-400 font-brand uppercase tracking-widest animate-bounce drop-shadow-md">
                                {recentThrow}
                            </span>
                        </div>
                    )}

                    {/* Game Area */}
                    <div className="absolute inset-0 bg-green-900/50 flex flex-col justify-end items-center pb-8 border-b-8 border-green-800">
                        
                        {/* The Board */}
                        <div className="absolute top-[20%] w-[120px] h-[160px] bg-amber-800 rounded-t-lg shadow-2xl" style={{ perspective: '500px', transform: 'rotateX(45deg)' }}>
                            <div className="w-full h-full border-4 border-amber-900/50 rounded-t-lg flex justify-center">
                                {/* The Hole */}
                                <div className="w-10 h-10 bg-black rounded-full mt-4 border-2 border-amber-950 shadow-[inset_0_4px_10px_rgba(0,0,0,0.8)]" />
                            </div>
                        </div>

                        {/* Power & Aim overlays */}
                        {phase !== 'FLYING' && (
                            <div className="w-full flex-col items-center mt-auto z-20 px-8">
                                <div className="mb-4 text-center font-bold text-white uppercase tracking-widest text-lg">
                                    {phase === 'IDLE' ? 'TAP TO AIM' : phase === 'AIMING' ? 'LOCK AIM' : 'LOCK POWER'}
                                </div>
                                
                                {/* Aim Meter */}
                                <div className="w-full h-4 bg-zinc-800 rounded-full mb-4 relative overflow-hidden">
                                    <div className="absolute top-0 bottom-0 left-1/2 w-1 bg-yellow-400 -translate-x-1/2 z-10" />
                                    <div 
                                        className="absolute top-0 bottom-0 bg-blue-500 w-4 rounded-full transition-transform" 
                                        style={{ left: `50%`, transform: `translateX(calc(-50% + ${aim}px))` }}
                                    />
                                    {phase === 'AIMING' && <div className="absolute inset-0 border-2 border-yellow-400 rounded-full animate-pulse" />}
                                </div>

                                {/* Power Meter */}
                                <div className="w-full h-6 bg-zinc-800 rounded-full relative overflow-hidden border border-zinc-700">
                                    <div className="absolute left-[70%] w-[10%] h-full bg-green-500/50 border-x border-green-400" />
                                    <div className="h-full bg-orange-500 transition-all duration-75" style={{ width: `${power}%` }} />
                                    {phase === 'POWER' && <div className="absolute inset-0 border-2 border-yellow-400 rounded-full animate-pulse" />}
                                </div>
                            </div>
                        )}

                        {/* Flying Bag */}
                        {bagState.visible && (
                            <div 
                                className="absolute bg-orange-500 w-12 h-12 rounded-md shadow-xl border-2 border-orange-700 transition-all duration-75 block rotate-[25deg]"
                                style={{ 
                                    left: `${bagState.x}%`, 
                                    top: `${bagState.y}%`, 
                                    transform: `translate(-50%, -50%) scale(${bagState.scale})`,
                                    filter: 'drop-shadow(0 20px 10px rgba(0,0,0,0.5))'
                                }}
                            />
                        )}
                    </div>
                </div>
            )}

            {gameState === 'ENDED' && (
                <div className="bg-bb-card border border-bb-border rounded-xl p-8 text-center max-w-sm w-full mx-auto animate-in fade-in zoom-in duration-300">
                    <Trophy className="text-orange-500 mx-auto mb-4" size={48} />
                    <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-2">Game Over!</h2>
                    <p className="text-bb-muted mb-6">You tossed all 4 bags.</p>
                    <div className="text-5xl font-mono text-orange-500 font-black mb-2">
                        {score}
                    </div>
                    <div className="text-sm font-bold text-bb-muted uppercase tracking-widest mb-8">Points</div>
                </div>
            )}
        </div>
    );
};
