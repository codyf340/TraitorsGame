import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const VetoSymbol = ({ size = 24, className = "" }: { size?: number, className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="48" fill="url(#gold-grad-1)" stroke="#8B6508" strokeWidth="2"/>
        <circle cx="50" cy="50" r="40" fill="url(#gold-grad-2)" stroke="#DAA520" strokeWidth="1"/>
        <path d="M25 25 L50 75 L75 25 L60 25 L50 50 L40 25 Z" fill="#FFFFFF" stroke="#B8860B" strokeWidth="2" />
        <rect x="20" y="42" width="60" height="16" fill="#8B0000" rx="2" stroke="#FFD700" strokeWidth="1" />
        <text x="50" y="54" fontFamily="Impact, sans-serif" fontSize="14" fill="#FFD700" textAnchor="middle" letterSpacing="2">VETO</text>
        <defs>
            <linearGradient id="gold-grad-1" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFD700" />
                <stop offset="50%" stopColor="#DAA520" />
                <stop offset="100%" stopColor="#B8860B" />
            </linearGradient>
            <linearGradient id="gold-grad-2" x1="100" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFDF00" />
                <stop offset="50%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#996515" />
            </linearGradient>
        </defs>
    </svg>
);

export const DarkRoomGame = ({ onComplete }: { onComplete: (score: number) => void }) => {
    const [target, setTarget] = useState({ r: 0, c: 0 });
    const [clicks, setClicks] = useState<{r: number, c: number, dist: number}[]>([]);
    const [startTime, setStartTime] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const gridSize = 8;
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setTarget({
            r: Math.floor(Math.random() * gridSize),
            c: Math.floor(Math.random() * gridSize)
        });
        setStartTime(Date.now());
    }, []);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        setMousePos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        });
    };

    const handleClick = (r: number, c: number) => {
        if (gameOver) return;
        
        const dist = Math.abs(r - target.r) + Math.abs(c - target.c);
        setClicks(prev => [...prev, { r, c, dist }]);

        if (dist === 0) {
            setGameOver(true);
            const timeTaken = Date.now() - startTime;
            const finalScore = timeTaken + (clicks.length * 1000);
            setTimeout(() => onComplete(finalScore), 2500);
        }
    };

    return (
        <div className="bg-slate-950 p-6 rounded-3xl border-2 border-slate-800 text-center relative overflow-hidden">
            <h5 className="text-amber-500 font-black mb-2 uppercase tracking-widest">The Dark Room</h5>
            <p className="text-slate-400 text-[10px] mb-6 font-bold uppercase max-w-xs mx-auto">
                Find the Veto in pitch black! Tap for sonar. <span className="text-red-400">(+1s penalty per tap)</span>
            </p>
            
            <div 
                ref={containerRef}
                onMouseMove={handleMouseMove}
                className="relative inline-block bg-black p-2 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden cursor-crosshair"
            >
                {!gameOver && (
                    <div 
                        className="pointer-events-none absolute inset-0 z-10"
                        style={{
                            background: `radial-gradient(circle 80px at ${mousePos.x}px ${mousePos.y}px, rgba(255,255,255,0.1) 0%, rgba(0,0,0,0.95) 100%)`
                        }}
                    />
                )}
                
                <div className="grid gap-1 relative z-20" style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}>
                    {Array.from({ length: gridSize }).map((_, r) => (
                        Array.from({ length: gridSize }).map((_, c) => {
                            const click = clicks.find(cl => cl.r === r && cl.c === c);
                            let bgColor = 'bg-slate-900/50';
                            let textColor = 'text-white';
                            
                            if (click) {
                                if (click.dist === 0) {
                                    bgColor = 'bg-amber-500/20';
                                } else if (click.dist <= 2) {
                                    bgColor = 'bg-red-900/40';
                                    textColor = 'text-red-400';
                                } else if (click.dist <= 4) {
                                    bgColor = 'bg-orange-900/40';
                                    textColor = 'text-orange-400';
                                } else {
                                    bgColor = 'bg-slate-800/60';
                                    textColor = 'text-slate-500';
                                }
                            }
                            
                            return (
                                <motion.button
                                    key={`${r}-${c}`}
                                    onClick={() => handleClick(r, c)}
                                    disabled={gameOver || !!click}
                                    className={`w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center transition-colors duration-300 border border-slate-800/50 ${bgColor} relative overflow-hidden`}
                                >
                                    {click && (
                                        <motion.div
                                            initial={{ scale: 0, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            className="absolute inset-0 flex items-center justify-center"
                                        >
                                            {click.dist === 0 ? (
                                                <VetoSymbol size={32} />
                                            ) : (
                                                <span className={`text-sm md:text-base font-black ${textColor}`}>
                                                    {click.dist}
                                                </span>
                                            )}
                                        </motion.div>
                                    )}
                                </motion.button>
                            );
                        })
                    ))}
                </div>
            </div>
        </div>
    );
};
