import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useAnimation } from 'motion/react';
import { Key, Unlock, Sparkles, ChevronRight, ArrowRight, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
    username: string;
    onComplete: () => void;
}

export const NewUserWelcome: React.FC<Props> = ({ username, onComplete }) => {
    const [step, setStep] = useState(0);
    const [isUnlocked, setIsUnlocked] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const [dragConstraint, setDragConstraint] = useState(200);
    const controls = useAnimation();

    useEffect(() => {
        if (containerRef.current) {
            setDragConstraint(containerRef.current.offsetWidth - 72 - 16); // padding and button width
        }
    }, []);

    useEffect(() => {
        if (isUnlocked) {
            const duration = 4 * 1000;
            const animationEnd = Date.now() + duration;
            const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 60, colors: ['#D4AF37', '#FFF', '#8B6508'] };

            const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

            const interval: any = setInterval(function() {
                const timeLeft = animationEnd - Date.now();

                if (timeLeft <= 0) {
                    return clearInterval(interval);
                }

                const particleCount = 50 * (timeLeft / duration);
                confetti(Object.assign({}, defaults, { particleCount,
                    origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
                }));
                confetti(Object.assign({}, defaults, { particleCount,
                    origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
                }));
            }, 250);
            
            setTimeout(() => {
                setStep(2);
            }, 2000); // reduced from 3000 for snappier feel
        }
    }, [isUnlocked]);

    const handleUnlock = () => {
        setIsUnlocked(true);
        setStep(1);
    };

    const handleDragEnd = (event: any, info: any) => {
        if (info.offset.x >= dragConstraint - 15) {
            controls.start({ x: dragConstraint, transition: { type: "spring", stiffness: 300, damping: 20 } });
            setTimeout(() => {
                handleUnlock();
            }, 300);
        } else {
            controls.start({ x: 0, transition: { type: "spring", stiffness: 300, damping: 20 } });
        }
    };

    return (
        <AnimatePresence>
            <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950 overflow-hidden perspective-[1000px]"
            >
                {/* Background ambient lighting */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#D4AF37]/10 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at center, #D4AF37 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
                
                <AnimatePresence mode="wait">
                    {step === 0 && (
                        <motion.div
                            key="step0"
                            initial={{ opacity: 0, scale: 0.95, rotateX: 10 }}
                            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                            exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
                            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                            className="relative z-10 w-full max-w-xl mx-4"
                        >
                            <div className="bg-zinc-900/60 backdrop-blur-xl border border-[#D4AF37]/20 rounded-[2rem] p-10 text-center relative overflow-hidden shadow-[0_0_80px_rgba(212,175,55,0.1)]">
                                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent" />
                                
                                <motion.div 
                                    animate={{ y: [0, -10, 0] }}
                                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                    className="w-32 h-32 mx-auto bg-gradient-to-b from-[#D4AF37] to-[#8B6508] rounded-3xl p-1 shadow-[0_0_40px_rgba(212,175,55,0.3)] mb-10 transform rotate-45"
                                >
                                    <div className="w-full h-full bg-zinc-950 rounded-[1.4rem] flex items-center justify-center transform -rotate-45">
                                        <Key className="text-[#D4AF37]" size={50} strokeWidth={1.5} />
                                    </div>
                                </motion.div>
                                
                                <div className="space-y-4 mb-12">
                                    <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-[#F5F0E6] to-zinc-400 uppercase tracking-widest font-serif drop-shadow-sm">Welcome<br/>Player</h2>
                                    <p className="text-zinc-300 font-medium text-lg leading-relaxed">
                                        You're in the Traitors USA Season 4 Pool, <span className="text-[#D4AF37] font-bold">{username}</span>.
                                    </p>
                                    <p className="text-sm text-zinc-500 max-w-sm mx-auto uppercase tracking-widest font-bold">
                                        Slide the key to enter the castle
                                    </p>
                                </div>

                                <div 
                                    ref={containerRef}
                                    className="relative w-full h-20 bg-zinc-950/80 border-2 border-zinc-800 rounded-full flex items-center px-2 overflow-hidden shadow-inner group"
                                >
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <motion.span 
                                            animate={{ opacity: [0.5, 1, 0.5] }}
                                            transition={{ duration: 2, repeat: Infinity }}
                                            className="text-[#D4AF37]/60 font-black tracking-[0.3em] uppercase text-sm flex items-center gap-3 ml-12"
                                        >
                                            Slide to unlock <ArrowRight size={18} />
                                        </motion.span>
                                    </div>
                                    <motion.div
                                        drag="x"
                                        dragConstraints={{ left: 0, right: dragConstraint }}
                                        dragElastic={0.05}
                                        onDragEnd={handleDragEnd}
                                        animate={controls}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95, cursor: "grabbing" }}
                                        className="w-16 h-16 bg-gradient-to-br from-[#D4AF37] to-[#8B6508] rounded-full flex items-center justify-center cursor-grab shadow-[0_0_20px_rgba(212,175,55,0.4)] relative z-10 border border-yellow-200/30"
                                    >
                                        <Key size={24} className="text-black drop-shadow-md" />
                                    </motion.div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.5, filter: "blur(20px)" }}
                            transition={{ duration: 0.4 }}
                            className="relative z-10 flex flex-col items-center justify-center h-full"
                        >
                            <div className="relative">
                                <motion.div
                                    animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                                    className="absolute inset-0 bg-[#D4AF37] rounded-full blur-3xl opacity-30"
                                />
                                <motion.div
                                    animate={{ rotateY: [0, 180, 360] }}
                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                    className="w-40 h-40 bg-gradient-to-b from-[#D4AF37] to-[#8B6508] rounded-full flex items-center justify-center shadow-[0_0_80px_rgba(212,175,55,0.6)] relative z-10 border-4 border-yellow-200/50"
                                >
                                    <Unlock className="text-black" size={70} strokeWidth={1.5} />
                                </motion.div>
                            </div>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="absolute inset-0 z-10 overflow-hidden flex items-center justify-center"
                        >
                            {/* Sliding Doors Effect */}
                            <motion.div
                                initial={{ x: 0 }}
                                animate={{ x: '-100%' }}
                                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                                className="absolute inset-y-0 left-0 w-1/2 bg-zinc-900 z-20 border-r-2 border-[#D4AF37]/50 shadow-[10px_0_30px_rgba(0,0,0,0.8)]"
                            />
                            <motion.div
                                initial={{ x: 0 }}
                                animate={{ x: '100%' }}
                                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                                className="absolute inset-y-0 right-0 w-1/2 bg-zinc-900 z-20 border-l-2 border-[#D4AF37]/50 shadow-[-10px_0_30px_rgba(0,0,0,0.8)]"
                            />

                            <motion.div
                                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                transition={{ delay: 0.8, duration: 0.8, type: "spring" }}
                                className="relative z-30 max-w-lg w-full mx-4 text-center space-y-10"
                            >
                                <div className="relative inline-block">
                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                                        className="absolute -inset-8 bg-[conic-gradient(from_0deg,transparent_0_340deg,#D4AF37_360deg)] rounded-full blur-xl opacity-50"
                                    />
                                    <div className="w-32 h-32 mx-auto bg-zinc-900 border-2 border-[#D4AF37] rounded-3xl flex items-center justify-center shadow-[0_0_50px_rgba(212,175,55,0.4)] relative z-10 transform rotate-12">
                                        <Star className="text-[#D4AF37] drop-shadow-[0_0_15px_rgba(212,175,55,0.8)]" size={60} fill="#D4AF37" />
                                    </div>
                                </div>
                                
                                <div className="space-y-6">
                                    <h2 className="text-5xl md:text-6xl font-black text-white uppercase tracking-tighter font-serif drop-shadow-lg">
                                        You're In.
                                    </h2>
                                    
                                    <div className="inline-block bg-green-500/10 border border-green-500/30 px-6 py-3 rounded-full backdrop-blur-sm">
                                        <p className="text-green-400 font-black text-xl tracking-widest flex items-center justify-center gap-2">
                                            <Sparkles size={24} /> +100 WELCOME BONUS <Sparkles size={24} />
                                        </p>
                                    </div>
                                    
                                    <p className="text-zinc-400 text-lg leading-relaxed max-w-md mx-auto font-medium">
                                        Welcome to the Traitors USA Season 4 Pool. Pick your 1 female and 1 male player and climb the leaderboard.
                                    </p>
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(212,175,55,0.6)" }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={onComplete}
                                    className="w-full py-5 bg-gradient-to-r from-[#D4AF37] via-[#FFF3B0] to-[#D4AF37] text-black rounded-2xl font-black uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:bg-white transition-all flex items-center justify-center gap-3 text-lg"
                                >
                                    Enter The Pool <ChevronRight size={24} strokeWidth={3} />
                                </motion.button>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </AnimatePresence>
    );
};
