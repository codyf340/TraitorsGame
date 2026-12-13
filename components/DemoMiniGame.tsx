import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trophy, Clock, Zap, Crown } from 'lucide-react';

interface Props {
    onClose: () => void;
}

type GameState = 'intro' | 'playing' | 'gameover';

export const DemoMiniGame: React.FC<Props> = ({ onClose }) => {
    const [gameState, setGameState] = useState<GameState>('intro');
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(15);
    const [activeTarget, setActiveTarget] = useState<number | null>(null);

    const GRID_SIZE = 9;

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (gameState === 'playing' && timeLeft > 0) {
            timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
        } else if (timeLeft === 0 && gameState === 'playing') {
            setGameState('gameover');
            setActiveTarget(null);
        }
        return () => clearTimeout(timer);
    }, [gameState, timeLeft]);

    useEffect(() => {
        let spawner: NodeJS.Timeout;
        if (gameState === 'playing') {
            const spawnRate = Math.max(400, 800 - (score * 5)); // Gets faster
            spawner = setInterval(() => {
                setActiveTarget(Math.floor(Math.random() * GRID_SIZE));
            }, spawnRate);
        }
        return () => clearInterval(spawner);
    }, [gameState, score]);

    const startGame = () => {
        setScore(0);
        setTimeLeft(20);
        setGameState('playing');
    };

    const handleTargetClick = (index: number) => {
        if (gameState !== 'playing') return;
        if (index === activeTarget) {
            setScore(prev => prev + 15);
            setActiveTarget(null);
        } else {
            setScore(prev => Math.max(0, prev - 5));
        }
    };

    return (
        <div className="fixed inset-0 z-[1000] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4">
            <button 
                onClick={onClose}
                className="absolute top-6 right-6 p-3 text-gray-500 hover:text-white bg-[#111] border border-gray-800 rounded-full hover:bg-[#E84855] hover:border-[#E84855] transition-all z-20"
            >
                <X size={24} />
            </button>

            <AnimatePresence mode="wait">
                {gameState === 'intro' && (
                    <motion.div 
                        key="intro"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="max-w-md w-full bg-gradient-to-b from-[#1a0f0f] to-[#0a0a0a] border-2 border-[#D4AF37] rounded-3xl p-8 text-center relative overflow-hidden shadow-[0_0_50px_rgba(212,175,55,0.2)]"
                    >
                        <div className="absolute inset-0 bg-[#D4AF37]/5 pointer-events-none"></div>
                        <div className="relative z-10">
                            <Crown size={64} className="text-[#D4AF37] mx-auto mb-6" strokeWidth={1.5} />
                            <h2 className="text-3xl font-black font-serif text-[#D4AF37] uppercase tracking-widest mb-4">
                                The Game For You Has Begun
                            </h2>
                            <p className="text-gray-300 font-medium mb-4 leading-relaxed">
                                Complete this mini game, record your score, and send it to Cody.
                            </p>
                            
                            <div className="bg-[#111] border border-[#333] rounded-xl p-4 mb-6 text-left">
                                <h3 className="text-white font-bold uppercase tracking-wider mb-2 text-sm border-b border-[#333] pb-2">How to Play:</h3>
                                <ul className="text-gray-400 text-sm space-y-2 list-disc list-inside">
                                    <li>Tap the golden lightning bolts as fast as you can.</li>
                                    <li><span className="text-[#D4AF37] font-bold">+15 Points</span> for every hit.</li>
                                    <li><span className="text-[#E84855] font-bold">-5 Points</span> for tapping an empty square.</li>
                                    <li>You have 20 seconds. Good luck!</li>
                                </ul>
                            </div>

                            <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/50 rounded-xl p-4 mb-8">
                                <p className="text-[#D4AF37] font-bold text-sm uppercase tracking-wider mb-2">
                                    🤫 SHHH! THIS A SECRET 🤫
                                </p>
                                <p className="text-[#D4AF37]/80 font-bold text-xs uppercase tracking-wider">
                                    DO NOT TELL ANYONE ABOUT THIS GAME. YOUR IN A SECRET COMPETITION FOR POWER TBA ON A FUTURE DATE
                                </p>
                            </div>
                            <button
                                onClick={startGame}
                                className="w-full py-4 bg-gradient-to-r from-[#D4AF37] to-[#8B6508] text-black font-black uppercase tracking-widest text-lg rounded-xl hover:scale-105 transition-transform shadow-[0_5px_15px_rgba(212,175,55,0.4)]"
                            >
                                Start Game
                            </button>
                        </div>
                    </motion.div>
                )}

                {gameState === 'playing' && (
                    <motion.div 
                        key="playing"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="w-full max-w-lg"
                    >
                        <div className="flex justify-between items-center mb-8 bg-[#111] border border-[#D4AF37]/30 p-4 rounded-2xl shadow-lg">
                            <div className="flex items-center gap-3">
                                <Trophy className="text-[#D4AF37]" size={28} />
                                <span className="text-3xl font-black font-mono text-white">{score}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Clock className={timeLeft <= 5 ? "text-[#E84855] animate-pulse" : "text-gray-400"} size={28} />
                                <span className={`text-3xl font-black font-mono ${timeLeft <= 5 ? "text-[#E84855]" : "text-white"}`}>{timeLeft}s</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            {Array.from({ length: GRID_SIZE }).map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleTargetClick(i)}
                                    className={`aspect-square rounded-2xl border-2 transition-all flex items-center justify-center relative overflow-hidden ${
                                        activeTarget === i 
                                            ? 'bg-gradient-to-br from-[#D4AF37] to-[#8B6508] border-white shadow-[0_0_30px_rgba(212,175,55,0.6)] scale-105' 
                                            : 'bg-[#1a1a1a] border-[#333] hover:border-[#555]'
                                    }`}
                                >
                                    {activeTarget === i && (
                                        <motion.div
                                            initial={{ scale: 0, rotate: -180 }}
                                            animate={{ scale: 1, rotate: 0 }}
                                            exit={{ scale: 0 }}
                                            className="text-black"
                                        >
                                            <Zap size={48} fill="currentColor" />
                                        </motion.div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}

                {gameState === 'gameover' && (
                    <motion.div 
                        key="gameover"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="max-w-md w-full bg-[#111] border-2 border-[#D4AF37] rounded-3xl p-8 text-center shadow-[0_0_50px_rgba(212,175,55,0.2)]"
                    >
                        <Trophy size={80} className="text-[#D4AF37] mx-auto mb-6 drop-shadow-[0_0_15px_rgba(212,175,55,0.5)]" />
                        <h2 className="text-4xl font-black font-serif text-white uppercase tracking-widest mb-2">
                            Time's Up!
                        </h2>
                        <div className="text-7xl font-black font-mono text-[#D4AF37] my-8 drop-shadow-[0_0_20px_rgba(212,175,55,0.8)]">
                            {score}
                        </div>
                        <div className="bg-[#E84855]/20 border-2 border-[#E84855] rounded-xl p-4 mb-8 relative animate-pulse">
                            <p className="text-white font-bold text-lg uppercase tracking-wider">
                                📸 TAKE A SCREENSHOT OF THIS SCORE! 📸
                            </p>
                            <p className="text-gray-300 mt-2 font-medium text-sm">
                                Send it to Cody to earn a possible future reward.
                            </p>
                            <p className="text-[#E84855] mt-2 font-black text-xs uppercase tracking-wider">
                                KEEP THIS GAME A SECRET!
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-full py-4 bg-white text-black font-black uppercase tracking-widest text-lg rounded-xl hover:bg-gray-200 transition-colors shadow-xl hover:-translate-y-1"
                        >
                            Enter The House
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
