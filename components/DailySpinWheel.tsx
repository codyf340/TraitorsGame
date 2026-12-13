import React, { useState, useEffect, useRef } from 'react';
import { motion, useAnimation } from 'motion/react';
import { RotateCcw, X, Star, Sparkles } from 'lucide-react';
import { UserProfile } from '../types';

interface Props {
    user: UserProfile;
    onSpin: (points: number) => void;
    onClose: () => void;
}

interface Particle {
    id: number;
    x: number;
    y: number;
    scale: number;
    color: string;
    rotation: number;
    speedX: number;
    speedY: number;
}

const Reel = ({ isSpinning, targetSymbol, delay, index }: { isSpinning: boolean, targetSymbol: string, delay: number, index: number }) => {
    const symbolList = ['🎰', '♠', '♣', '♥', '♦', '💀'];
    const [strip, setStrip] = useState(() => Array.from({ length: 40 }, (_, i) => i === 0 ? targetSymbol : symbolList[Math.floor(Math.random() * symbolList.length)]));
    const controls = useAnimation();
    const containerRef = useRef<HTMLDivElement>(null);
    const targetSymbolRef = useRef(targetSymbol);
    const stripRef = useRef(strip);
    const [containerHeight, setContainerHeight] = useState(150);

    // Keep refs up-to-date synchronously on every render
    targetSymbolRef.current = targetSymbol;
    stripRef.current = strip;

    // Observe container height dynamically to achieve pixel-perfect reel centering across all screen sizes
    useEffect(() => {
        if (!containerRef.current) return;
        const updateHeight = () => {
            if (containerRef.current) {
                const rect = containerRef.current.getBoundingClientRect();
                if (rect.height > 0) {
                    setContainerHeight(rect.height);
                }
            }
        };
        updateHeight();
        
        // Use a ResizeObserver for bulletproof container size tracking
        const observer = new ResizeObserver(() => updateHeight());
        observer.observe(containerRef.current);
        
        return () => {
            observer.disconnect();
        };
    }, []);

    useEffect(() => {
        if (!isSpinning) return;
        
        let active = true;
        
        const startSpin = async () => {
            const newStrip = Array.from({ length: 40 }, () => symbolList[Math.floor(Math.random() * symbolList.length)]);
            // Start where the previous spin left off for a continuous seam-free cascade
            const prevStrip = stripRef.current;
            newStrip[0] = prevStrip[prevStrip.length - 1] || targetSymbolRef.current;
            newStrip[newStrip.length - 1] = targetSymbolRef.current;
            
            if (!active) return;
            setStrip(newStrip);

            controls.set({ y: 0 });

            // Wait for stagger delay safely with a clearable timeout
            await new Promise(res => {
                const timer = setTimeout(() => res(null), delay);
                return () => clearTimeout(timer);
            });

            if (!active) return;

            await controls.start({
                y: -(newStrip.length - 1) * containerHeight,
                transition: { duration: 2.0 + index * 0.4, ease: [0.15, 0.85, 0.25, 1] } 
            });
        };
        startSpin();

        return () => {
            active = false;
        };
    }, [isSpinning, delay, index, controls, containerHeight]);

    return (
        <div className="flex-1 h-[90px] sm:h-[130px] lg:h-[150px] bg-gradient-to-b from-[#e5e5e5] via-white to-[#e5e5e5] border-[2px] sm:border-[5px] border-black rounded shadow-inner relative overflow-hidden">
            <div ref={containerRef} className="w-full h-full overflow-hidden relative flex flex-col justify-start items-stretch">
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/60 z-10 pointer-events-none rounded"/>
                <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/20 z-10 pointer-events-none rounded-t" />
                
                {/* Center winning line */}
                <div className="absolute top-1/2 left-0 right-0 h-[3px] bg-[#E84855]/70 z-10 transform -translate-y-1/2 flex items-center justify-between pointer-events-none shadow-[0_0_5px_rgba(232,72,85,0.8)]">
                    <div className="w-2 h-[3px] bg-[#E84855]" />
                    <div className="w-2 h-[3px] bg-[#E84855]" />
                </div>

                <motion.div animate={controls} className="flex flex-col">
                    {strip.map((sym, i) => (
                        <div 
                            key={i} 
                            className="reel-item flex items-center justify-center text-4xl sm:text-6xl lg:text-7xl filter drop-shadow-md select-none shrink-0"
                            style={{ height: `${containerHeight}px` }}
                        >
                            {sym === '🎰' && <span className="text-[#D4AF37] drop-shadow-[0_4px_10px_rgba(212,175,55,0.8)]">{sym}</span>}
                            {['♥', '♦'].includes(sym) && <span className="text-[#E84855] drop-shadow-[0_2px_4px_rgba(232,72,85,0.4)]">{sym}</span>}
                            {['♠', '♣'].includes(sym) && <span className="text-[#111] drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]">{sym}</span>}
                            {sym === '💀' && <span className="text-gray-700 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{sym}</span>}
                        </div>
                    ))}
                </motion.div>
            </div>
        </div>
    );
};

export const DailySpinWheel: React.FC<Props> = ({ user, onSpin, onClose }) => {
    const [isSpinning, setIsSpinning] = useState(false);
    const [result, setResult] = useState<number | null>(null);
    const [targetSymbols, setTargetSymbols] = useState(['🎰', '🎰', '🎰']);
    const [particles, setParticles] = useState<Particle[]>([]);
    const [showCollectBtn, setShowCollectBtn] = useState(false);
    const [hasClaimed, setHasClaimed] = useState(false);

    const playSynthesizedSound = (type: 'tick' | 'victory' | 'fail') => {
        try {
            const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioContextClass) return;
            const ctx = new AudioContextClass();

            if (type === 'tick') {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(450, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.08);
                gain.gain.setValueAtTime(0.08, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
                osc.start();
                osc.stop(ctx.currentTime + 0.08);
            } else if (type === 'victory') {
                const now = ctx.currentTime;
                const notes = [523.25, 659.25, 783.99, 1046.50];
                notes.forEach((freq, index) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, now + index * 0.12);
                    gain.gain.setValueAtTime(0.12, now + index * 0.12);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.12 + 0.25);
                    osc.start(now + index * 0.12);
                    osc.stop(now + index * 0.12 + 0.25);
                });
            } else if (type === 'fail') {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(160, ctx.currentTime);
                osc.frequency.linearRampToValueAtTime(85, ctx.currentTime + 0.45);
                gain.gain.setValueAtTime(0.12, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
                osc.start();
                osc.stop(ctx.currentTime + 0.45);
            }
        } catch (err) {
            console.warn('[Web Audio API] Audio context block or not supported:', err);
        }
    };

    const triggerPhysicalTickingFeedback = () => {
        let ticks = 0;
        const interval = setInterval(() => {
            ticks++;
            playSynthesizedSound('tick');
            if (ticks > 34) clearInterval(interval);
        }, 100);
    };

    const spawnVictoryParticles = () => {
        const colors = ['#D4AF37', '#E84855', '#FFFFFF', '#8B0000', '#FDF5E6', '#FFD700'];
        const list: Particle[] = [];
        for (let i = 0; i < 60; i++) {
            list.push({
                id: Math.random() + i,
                x: 0,
                y: 0,
                scale: Math.random() * 0.8 + 0.5,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * 360,
                speedX: (Math.random() - 0.5) * 16,
                speedY: (Math.random() - 0.5) * 16 - 6,
            });
        }
        setParticles(list);
    };

    useEffect(() => {
        if (particles.length === 0) return;
        const frame = requestAnimationFrame(() => {
            setParticles(prev =>
                prev
                    .map(p => ({
                        ...p,
                        x: p.x + p.speedX,
                        y: p.y + p.speedY,
                        speedY: p.speedY + 0.35,
                        rotation: p.rotation + 4,
                    }))
                    .filter(p => Math.abs(p.x) < 400 && p.y < 400)
            );
        });
        return () => cancelAnimationFrame(frame);
    }, [particles]);

    const handleSpin = async () => {
        if (isSpinning) return;

        setIsSpinning(true);
        setResult(null);
        setParticles([]);
        setShowCollectBtn(false);

        const outcomes = [15, 10, 5, 3, 1, 0];
        const points = outcomes[Math.floor(Math.random() * outcomes.length)];
        
        let symbols = [];
        if (points === 15) symbols = ['🎰', '🎰', '🎰'];
        else if (points === 10) symbols = ['♠', '♠', '♠'];
        else if (points === 5) symbols = ['♣', '♣', '♣'];
        else if (points === 3) symbols = ['♥', '♥', '♥'];
        else if (points === 1) symbols = ['♦', '♦', '♦'];
        else {
            const pool = ['🎰', '♠', '♣', '♥', '♦', '💀'];
            symbols = [pool[Math.floor(Math.random()*2 + 1)], pool[Math.floor(Math.random()*2 + 3)], '💀']; 
        }

        setTargetSymbols(symbols);
        triggerPhysicalTickingFeedback();

        setTimeout(() => {
            setIsSpinning(false);
            setResult(points);
            setShowCollectBtn(true);
            if (points > 0) {
                playSynthesizedSound('victory');
                spawnVictoryParticles();
            } else {
                playSynthesizedSound('fail');
            }
        }, 3600);
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-6 bg-[#0c0a09]/95 backdrop-blur-md overflow-y-auto">
            {/* Ambient Background Grid and Radiant Spotlights */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.08)_0%,transparent_70%)] pointer-events-none" />
            <div className="absolute inset-0 bg-[#0a0a0a] opacity-[0.98] pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #000 0px, #000 2px, transparent 2px, transparent 8px)' }} />

            <motion.div 
                initial={{ scale: 0.94, opacity: 0, y: 15 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className="relative w-full max-w-6xl bg-gradient-to-br from-[#111] to-[#0a0a0a] border-[2px] border-[#D4AF37] rounded-[2.5rem] shadow-[0_10px_30px_rgba(0,0,0,0.9),_inset_0_2px_15px_rgba(212,175,55,0.15)] flex flex-col lg:flex-row outline outline-2 outline-offset-4 outline-[#D4AF37]/20 animate-fade-in"
            >
                {/* Neon Chassis Ambient Top Highlight and Logo */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#8B0000] via-[#E84855] to-[#8B0000] shadow-[0_2px_15px_#E84855] z-50" />

                {/* Close Button */}
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2 rounded-xl bg-black border border-[#D4AF37]/30 text-gray-400 hover:text-[#D4AF37] hover:border-[#D4AF37] hover:scale-105 active:scale-95 transition-all z-50 shadow-[0_0_10px_rgba(212,175,55,0.1)] cursor-pointer"
                >
                    <X size={20} />
                </button>

                {/* Left Side: Payout Info and Call to Action */}
                <div className="flex-1 p-6 sm:p-10 flex flex-col justify-center items-start text-left z-10 w-full relative bg-[#111] lg:bg-transparent">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-full text-[#D4AF37] text-xs font-bold uppercase tracking-widest mb-4 shadow-[0_0_10px_rgba(212,175,55,0.2)]">
                        <Star size={14} className={isSpinning ? 'animate-spin' : ''} />
                        High Roller Room
                    </div>
                
                    <h2 className="text-4xl sm:text-5xl lg:text-7xl font-serif font-black text-white uppercase tracking-wider mb-2 leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                        Mega <span className="text-[#D4AF37] drop-shadow-[0_0_15px_rgba(212,175,55,0.4)]">Slots</span>
                    </h2>
                    
                    <p className="text-gray-400 text-xs sm:text-sm lg:text-base mb-8 leading-relaxed max-w-md font-medium">
                        Pull the lever and test your luck! Match 3 symbols to win big chips for the power rankings.
                    </p>

                    {/* Payout Table */}
                    <div className="w-full max-w-md bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0a] border border-[#D4AF37]/30 rounded-xl p-4 sm:p-5 shadow-[inset_0_5px_20px_rgba(0,0,0,0.8)] relative overflow-hidden mb-8">
                        <div className="absolute inset-0 opacity-[0.2]" style={{ backgroundImage: "radial-gradient(circle at center, #D4AF37 1px, transparent 1px)", backgroundSize: "8px 8px" }} />
                        
                        <div className="text-[#D4AF37] font-serif text-sm font-bold uppercase mb-3 border-b border-[#D4AF37]/20 pb-2 relative z-10 flex items-center justify-between">
                            <span>House Payouts</span>
                            <span className="text-gray-500 font-sans text-xs">SPIN COST: FREE</span>
                        </div>
                        <div className="grid grid-cols-1 space-y-2 text-sm font-sans font-bold relative z-10">
                            <div className="flex justify-between items-center text-gray-300 p-2 bg-[#D4AF37]/10 rounded border border-[#D4AF37]/20">
                                <span className="tracking-[0.5em] text-lg lg:text-xl brightness-125 saturate-150 grayscale-0">🎰 🎰 🎰</span> 
                                <span className="text-[#D4AF37] drop-shadow-[0_0_5px_rgba(212,175,55,0.8)] text-lg">15 CHIPS</span>
                            </div>
                            <div className="flex justify-between items-center text-gray-300 px-2 py-1">
                                <span className="tracking-[0.5em] text-base lg:text-lg saturate-0 brightness-200">♠ ♠ ♠</span> 
                                <span className="text-white">10 CHIPS</span>
                            </div>
                            <div className="flex justify-between items-center text-gray-300 px-2 py-1">
                                <span className="tracking-[0.5em] text-base lg:text-lg saturate-0 brightness-200">♣ ♣ ♣</span> 
                                <span className="text-white">5 CHIPS</span>
                            </div>
                            <div className="flex justify-between items-center text-gray-300 px-2 py-1 bg-white/5 rounded">
                                <span className="tracking-[0.5em] text-[#E84855] text-base lg:text-lg drop-shadow-[0_0_5px_#E84855]">♥ ♥ ♥</span> 
                                <span className="text-[#E84855]">3 CHIPS</span>
                            </div>
                            <div className="flex justify-between items-center text-gray-300 px-2 py-1 bg-white/5 rounded">
                                <span className="tracking-[0.5em] text-[#E84855] text-base lg:text-lg drop-shadow-[0_0_5px_#E84855]">♦ ♦ ♦</span> 
                                <span className="text-[#E84855]">1 CHIP</span>
                            </div>
                            <div className="flex justify-between items-center text-gray-500 px-2 py-1 border-t border-gray-800 mt-2">
                                <span>MIXED FORMATS</span> 
                                <span>0 CHIPS</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side: The Slot Machine */}
                <div className="flex-1 w-full bg-gradient-to-tr from-[#050505] to-[#1a1a1a] p-6 pr-14 lg:p-10 lg:pr-16 flex flex-col items-center justify-center relative border-t lg:border-t-0 lg:border-l border-[#D4AF37]/20 shadow-[inset_0_10px_30px_rgba(0,0,0,0.8)] lg:shadow-[inset_10px_0_30px_rgba(0,0,0,0.8)] rounded-b-[2.5rem] lg:rounded-r-[2.5rem] lg:rounded-bl-none">
                    
                    {/* Spacer for lever to prevent it from being hidden on small screens */}
                    <div className="hidden lg:block absolute top-0 right-0 bottom-0 w-24 pointer-events-none" />
                    
                    {result !== null && !isSpinning && (
                        <div className="absolute top-4 inset-x-0 mx-auto text-center z-50">
                            {result > 0 ? (
                                <motion.div 
                                    initial={{ scale: 0.5, opacity: 0, y: -20 }}
                                    animate={{ scale: 1, opacity: 1, y: 0 }}
                                    className="inline-block bg-[#D4AF37] text-black font-black font-serif text-xl sm:text-2xl px-6 py-2 rounded-full border-[3px] border-white shadow-[0_10px_30px_rgba(212,175,55,0.8)] uppercase tracking-widest"
                                >
                                    YOU WON {result} CHIPS!
                                </motion.div>
                            ) : (
                                <motion.div 
                                    initial={{ scale: 0.5, opacity: 0, y: -20 }}
                                    animate={{ scale: 1, opacity: 1, y: 0 }}
                                    className="inline-block bg-[#E84855] text-white font-black font-serif text-xl sm:text-2xl px-6 py-2 rounded-full border-[3px] border-black shadow-[0_10px_30px_rgba(232,72,85,0.8)] uppercase tracking-widest"
                                >
                                    TRY AGAIN
                                </motion.div>
                            )}
                        </div>
                    )}

                     {/* Slot Machine Chassis */}
                    <div className="w-full max-w-md bg-gradient-to-b from-[#8B0000] via-[#A52A2A] to-[#4A0000] border-[6px] border-[#D4AF37] rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.95),inset_0_10px_30px_rgba(255,255,255,0.2)] flex flex-col items-center pb-8 pt-4 relative">
                        
                        {/* Physical Pull Handle Lever (Right Side of Chassis) */}
                        <div 
                            onClick={handleSpin}
                            className={`absolute -right-11 top-14 sm:-right-12 sm:top-20 w-8 h-36 flex flex-col items-center cursor-pointer group select-none z-30 transition-all ${isSpinning || showCollectBtn ? 'pointer-events-none opacity-80' : 'hover:scale-105 active:scale-95'}`}
                        >
                            {/* Base Mounting Bracket */}
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-zinc-300 via-zinc-500 to-zinc-700 border-2 border-zinc-900 flex items-center justify-center shadow-[0_4px_8px_rgba(0,0,0,0.5)]">
                                <div className="w-3.5 h-3.5 rounded-full bg-zinc-950 shadow-inner" />
                            </div>

                            {/* Moving Arm Shaft */}
                            <motion.div 
                                animate={{ 
                                    rotate: isSpinning ? [0, 40, 0] : 0,
                                    y: isSpinning ? [0, 12, 0] : 0
                                }}
                                transition={{ 
                                    duration: 1.0, 
                                    times: [0, 0.4, 1.0], 
                                    ease: "easeInOut" 
                                }}
                                style={{ transformOrigin: 'top center' }}
                                className="w-2.5 h-16 bg-gradient-to-r from-zinc-200 via-zinc-400 to-zinc-500 border-x border-zinc-600 relative shadow-inner flex flex-col items-center"
                            >
                                {/* Cherry Red Knobby Ball Tip */}
                                <div className="absolute -bottom-6 w-7 h-7 rounded-full bg-gradient-to-br from-rose-400 via-red-600 to-red-900 border-2 border-zinc-950 shadow-[0_5px_10px_rgba(0,0,0,0.7)] group-hover:brightness-110 active:brightness-90 transition-all duration-200" />
                            </motion.div>
                        </div>

                        {/* Header Marquee Lights */}
                        <div className="flex justify-between w-[85%] mb-6 mt-2 border-b-2 border-[#D4AF37]/50 pb-4">
                            {Array.from({length: 7}).map((_, i) => (
                                <div key={i} className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full border border-orange-900 transition-all ${isSpinning ? 'bg-[#FFDF00] animate-pulse shadow-[0_0_15px_#FFDF00]' : 'bg-[#D4AF37]/30 shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]'}`} style={{ animationDelay: `${i * 100}ms` }} />
                            ))}
                        </div>

                        {/* Screen housing for reels */}
                        <div className="w-[90%] bg-gradient-to-b from-[#111] to-[#333] border-[6px] border-[#111] p-3 sm:p-5 rounded-2xl flex justify-between gap-1 sm:gap-2 shadow-[inset_0_10px_30px_rgba(0,0,0,0.9),_0_5px_15px_rgba(0,0,0,0.5)]">
                            <Reel isSpinning={isSpinning} targetSymbol={targetSymbols[0]} delay={0} index={0} />
                            <Reel isSpinning={isSpinning} targetSymbol={targetSymbols[1]} delay={250} index={1} />
                            <Reel isSpinning={isSpinning} targetSymbol={targetSymbols[2]} delay={500} index={2} />
                        </div>

                        {/* Bottom Marquee Lights */}
                        <div className="flex justify-between w-[85%] mt-6 relative z-10">
                            {Array.from({length: 5}).map((_, i) => (
                                <div key={i} className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full border border-orange-900 transition-all ${isSpinning ? 'bg-[#FFDF00] animate-pulse shadow-[0_0_15px_#FFDF00]' : 'bg-[#D4AF37]/30 shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]'}`} style={{ animationDelay: `${i * 150}ms` }} />
                            ))}
                        </div>

                        {/* Spinning Controls */}
                        <div className="mt-8 w-[80%] relative z-20">
                            {showCollectBtn && result !== null ? (
                                <motion.button
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    onClick={() => {
                                        if (hasClaimed) return;
                                        setHasClaimed(true);
                                        onSpin(result);
                                    }}
                                    className="w-full py-4.5 rounded-2xl font-black font-serif text-lg sm:text-xl uppercase tracking-widest transition-all border-[4px] border-[#FFF8DC] bg-gradient-to-b from-[#ffea85] via-[#D4AF37] to-[#8B6508] text-black shadow-[0_0_25px_rgba(212,175,55,0.8)] cursor-pointer hover:scale-[1.03] active:scale-95 block text-center"
                                >
                                    <span className="flex items-center justify-center gap-1.5 drop-shadow-[0_1.5px_1px_rgba(255,255,255,0.73)]">
                                        {result > 0 ? `💎 CLAIM +${result} CHIPS 💎` : 'RETURN TO CASINO 🎲'}
                                    </span>
                                </motion.button>
                            ) : (
                                <button
                                    onClick={handleSpin}
                                    disabled={isSpinning}
                                    className={`w-full py-4 sm:py-5 rounded-2xl font-bold font-serif text-xl sm:text-2xl uppercase tracking-widest transition-all overflow-hidden border-[4px] shadow-[0_10px_20px_rgba(0,0,0,0.6),inset_0_2px_10px_rgba(255,255,255,0.5)] cursor-pointer active:translate-y-2 ${
                                        isSpinning 
                                        ? 'bg-[#222] border-[#111] text-gray-600 cursor-not-allowed shadow-[inset_0_5px_10px_rgba(0,0,0,0.8)] translate-y-2' 
                                        : 'bg-gradient-to-b from-[#D4AF37] via-[#FFDF00] to-[#8B6508] border-[#FFF8DC] text-black hover:shadow-[0_15px_30px_rgba(212,175,55,0.6),inset_0_5px_15px_rgba(255,255,255,0.8)]'
                                    }`}
                                >
                                    <span className={`relative z-10 flex items-center justify-center gap-2 ${isSpinning ? '' : 'drop-shadow-[0_2px_2px_rgba(255,255,255,0.9)]'}`}>
                                        {isSpinning ? 'PULLING...' : 'PULL LEVER'}
                                    </span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Exploding Particles Layer inside right panel */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none z-40">
                        {particles.map(p => (
                            <div
                                key={p.id}
                                className="absolute top-1/2 left-1/2 w-4 h-4 flex items-center justify-center transform-gpu"
                                style={{
                                    transform: `translate(-50%, -50%) translate(${p.x}px, ${p.y}px) rotate(${p.rotation}deg) scale(${p.scale})`,
                                }}
                            >
                                <Star 
                                    size={16} 
                                    className="fill-current stroke-none" 
                                    style={{ color: p.color }} 
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

