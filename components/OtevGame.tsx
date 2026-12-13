import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Timer, X } from 'lucide-react';

interface Props {
    onComplete: (score: number) => void;
}

const ROUNDS = [
    {
        riddle: "I'm the ultimate power, shiny and bright. Use me to save a friend from the eviction night. What am I?",
        answer: "Golden Power of Veto",
        options: ["Golden Power of Veto", "Silver Power of Veto", "Diamond Power of Veto", "Head of Household"]
    },
    {
        riddle: "When the fridge is locked and the beds are hard, you're eating this mush in the backyard. What is it?",
        answer: "Slop",
        options: ["Slop", "Oatmeal", "Protein Shake", "Peanut Butter"]
    },
    {
        riddle: "I am the secret room where you confess your sins, and tell America who really wins. Where am I?",
        answer: "Diary Room",
        options: ["Diary Room", "Storage Room", "HOH Room", "Have-Not Room"]
    },
    {
        riddle: "If you break the rules or lose a bet, this embarrassing costume is what you get. What is it?",
        answer: "Unitard",
        options: ["Unitard", "Tuxedo", "Clown Suit", "Hot Dog Costume"]
    }
];

const INITIAL_BOTS = [
    { id: 1, name: "BOT - LILY", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Lily&backgroundColor=b6e3f4" },
    { id: 2, name: "BOT - MAX", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Max&backgroundColor=c0aede" },
    { id: 3, name: "BOT - ZOE", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Zoe&backgroundColor=ffdfbf" },
    { id: 4, name: "BOT - RICK", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rick&backgroundColor=d1d4f9" },
    { id: 5, name: "BOT - SAM", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sam&backgroundColor=ffd5dc" },
];

const LETTERS = ['A', 'B', 'C', 'D'];

export const OtevGame: React.FC<Props> = ({ onComplete }) => {
    const [currentRound, setCurrentRound] = useState(0);
    const [status, setStatus] = useState<'intro' | 'playing' | 'evaluating' | 'eliminated' | 'won'>('intro');
    const [timeLeft, setTimeLeft] = useState(10);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [bots, setBots] = useState(INITIAL_BOTS.map(b => ({ ...b, status: 'alive' })));
    const [playerStatus, setPlayerStatus] = useState<'alive' | 'eliminated'>('alive');
    const [score, setScore] = useState(0);

    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const activePlayersCount = bots.filter(b => b.status === 'alive').length + (playerStatus === 'alive' ? 1 : 0);

    useEffect(() => {
        if (status === 'playing') {
            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(timerRef.current!);
                        handleEvaluate();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else if (timerRef.current) {
            clearInterval(timerRef.current);
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [status]);

    const startGame = () => {
        setStatus('playing');
        setTimeLeft(10);
        setSelectedAnswer(null);
    };

    const handleSelect = (option: string) => {
        if (status === 'playing') {
            setSelectedAnswer(option);
        }
    };

    const handleEvaluate = () => {
        setStatus('evaluating');
        const currentAnswer = ROUNDS[currentRound].answer;
        const isCorrect = selectedAnswer === currentAnswer;

        // Evaluate bots
        const updatedBots = bots.map(bot => {
            if (bot.status === 'eliminated') return bot;
            // Bots have a 70% chance of getting it right
            const botCorrect = Math.random() > 0.3;
            return { ...bot, status: botCorrect ? 'alive' : 'eliminated' };
        });

        setTimeout(() => {
            setBots(updatedBots);
            
            if (isCorrect) {
                setScore(prev => prev + 100 + (timeLeft * 10));
                setTimeout(() => {
                    if (currentRound < ROUNDS.length - 1) {
                        setCurrentRound(prev => prev + 1);
                        startGame();
                    } else {
                        setStatus('won');
                        setTimeout(() => onComplete(score + 100 + (timeLeft * 10)), 3000);
                    }
                }, 2000);
            } else {
                setPlayerStatus('eliminated');
                setStatus('eliminated');
                setTimeout(() => onComplete(score), 3000);
            }
        }, 1500);
    };

    const getOptionStyle = (option: string) => {
        if (status === 'evaluating') {
            if (option === ROUNDS[currentRound].answer) {
                return 'border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)] bg-green-900/20';
            }
            if (option === selectedAnswer) {
                return 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)] bg-red-900/20';
            }
            return 'border-purple-900/50 bg-[#13132B] opacity-50';
        }
        
        if (option === selectedAnswer) {
            return 'border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)] bg-blue-900/20';
        }
        
        return 'border-purple-500/50 hover:border-purple-400 bg-[#13132B] hover:bg-[#1A1A3A]';
    };

    if (status === 'intro') {
        return (
            <div className="bg-[#0B0B1A] p-6 rounded-3xl border border-purple-900/50 text-center min-h-[600px] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-[#0B0B1A] to-[#0B0B1A]" />
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="relative z-10"
                >
                    <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-purple-400 to-purple-700 mb-4">
                        O.T.E.V. TRIVIA
                    </h2>
                    <p className="text-purple-200 mb-8 max-w-md mx-auto">
                        Answer the riddles correctly to survive. If you're wrong, you're eliminated!
                    </p>
                    <button 
                        onClick={startGame}
                        className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold py-3 px-8 rounded-full shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all hover:scale-105"
                    >
                        START GAME
                    </button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="bg-[#0B0B1A] p-4 md:p-6 rounded-3xl border border-purple-900/50 relative overflow-hidden shadow-2xl min-h-[700px] flex flex-col font-sans">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-[#0B0B1A] to-[#0B0B1A] pointer-events-none" />
            <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-purple-500/10 to-transparent pointer-events-none" />

            {/* Top Bar */}
            <div className="relative z-10 flex justify-between items-center mb-8">
                <div className="bg-[#1A1A3A] border border-[#2A2A4A] rounded-xl px-4 py-2 flex flex-col items-center justify-center min-w-[100px]">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Round {currentRound + 1}</span>
                    <span className="text-sm font-black text-white">{currentRound + 1}/{ROUNDS.length}</span>
                </div>
                
                <div className="bg-[#1A1A3A] border border-[#2A2A4A] rounded-xl px-6 py-3 flex items-center justify-center">
                    <span className="text-sm font-bold text-white tracking-wider">{activePlayersCount} PLAYERS LEFT</span>
                </div>

                <div className="bg-red-950/50 border border-red-500/50 rounded-xl px-4 py-2 flex items-center gap-2 min-w-[100px] justify-center shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                    <Timer className="text-red-500" size={18} />
                    <span className="text-xl font-black text-red-500">{timeLeft.toString().padStart(2, '0')}</span>
                </div>
            </div>

            {/* Question Box */}
            <div className="relative z-10 bg-[#13132B] border-2 border-purple-500/50 rounded-2xl p-6 md:p-8 mb-6 shadow-[0_0_30px_rgba(168,85,247,0.1)]">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-800 text-white text-[10px] font-bold px-4 py-1 rounded-full tracking-widest uppercase">
                    Question
                </div>
                <h3 className="text-lg md:text-xl font-bold text-white text-center leading-relaxed">
                    {ROUNDS[currentRound].riddle}
                </h3>
            </div>

            {/* Options Grid */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {ROUNDS[currentRound].options.map((option, idx) => (
                    <button
                        key={option}
                        onClick={() => handleSelect(option)}
                        disabled={status !== 'playing'}
                        className={`border-2 rounded-xl p-4 flex items-center gap-4 transition-all duration-300 ${getOptionStyle(option)}`}
                    >
                        <div className="bg-[#1A1A3A] text-white w-8 h-8 rounded-full flex items-center justify-center font-bold shrink-0 text-sm">
                            {LETTERS[idx]}
                        </div>
                        <span className="text-white font-semibold text-sm md:text-base text-left">
                            {option}
                        </span>
                    </button>
                ))}
            </div>

            {/* Time Left Bar */}
            <div className="relative z-10 mb-8">
                <div className="text-center text-[10px] font-bold text-gray-400 mb-2 tracking-widest uppercase">
                    Time Left
                </div>
                <div className="h-3 bg-[#1A1A3A] rounded-full overflow-hidden border border-[#2A2A4A]">
                    <motion.div 
                        className="h-full bg-gradient-to-r from-orange-500 to-yellow-400 rounded-full"
                        initial={{ width: '100%' }}
                        animate={{ width: `${(timeLeft / 10) * 100}%` }}
                        transition={{ duration: 1, ease: "linear" }}
                    />
                </div>
            </div>

            {/* Players Grid */}
            <div className="relative z-10 bg-[#13132B] border border-purple-900/50 rounded-2xl p-4 mt-auto">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-900 text-white text-[10px] font-bold px-6 py-1 rounded-full tracking-widest uppercase">
                    Players
                </div>
                <div className="grid grid-cols-3 gap-3 mt-2">
                    {/* You */}
                    <div className={`rounded-xl p-2 flex flex-col items-center border ${playerStatus === 'alive' ? 'bg-gradient-to-b from-green-900/40 to-green-900/10 border-green-700/50' : 'bg-gradient-to-b from-red-900/40 to-red-900/10 border-red-700/50 opacity-50'} relative overflow-hidden`}>
                        <span className="text-[10px] font-bold text-white mb-1">YOU</span>
                        <div className="w-12 h-12 rounded-full bg-stone-800 mb-2 overflow-hidden border-2 border-stone-700">
                            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=You&backgroundColor=b6e3f4" alt="You" />
                        </div>
                        <div className={`text-[9px] font-bold px-2 py-0.5 rounded-sm w-full text-center ${playerStatus === 'alive' ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
                            {playerStatus === 'alive' ? 'ALIVE' : 'ELIMINATED'}
                        </div>
                        {playerStatus === 'eliminated' && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <X className="text-red-500 w-12 h-12 drop-shadow-lg" strokeWidth={3} />
                            </div>
                        )}
                    </div>

                    {/* Bots */}
                    {bots.map(bot => (
                        <div key={bot.id} className={`rounded-xl p-2 flex flex-col items-center border ${bot.status === 'alive' ? 'bg-gradient-to-b from-green-900/40 to-green-900/10 border-green-700/50' : 'bg-gradient-to-b from-red-900/40 to-red-900/10 border-red-700/50 opacity-50'} relative overflow-hidden`}>
                            <span className="text-[10px] font-bold text-gray-300 mb-1 truncate w-full text-center">{bot.name}</span>
                            <div className="w-12 h-12 rounded-full bg-stone-800 mb-2 overflow-hidden border-2 border-stone-700">
                                <img src={bot.avatar} alt={bot.name} />
                            </div>
                            <div className={`text-[9px] font-bold px-2 py-0.5 rounded-sm w-full text-center ${bot.status === 'alive' ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
                                {bot.status === 'alive' ? 'ALIVE' : 'ELIMINATED'}
                            </div>
                            {bot.status === 'eliminated' && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <X className="text-red-500 w-12 h-12 drop-shadow-lg" strokeWidth={3} />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Overlays */}
            <AnimatePresence>
                {status === 'eliminated' && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute inset-0 z-50 bg-red-950/90 backdrop-blur-sm flex flex-col items-center justify-center"
                    >
                        <h2 className="text-4xl font-black text-red-500 mb-4 tracking-widest uppercase">Eliminated</h2>
                        <p className="text-red-200 mb-8">You answered incorrectly or ran out of time.</p>
                        <button 
                            onClick={() => onComplete(score)}
                            className="bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-8 rounded-full transition-all"
                        >
                            RETURN TO ARENA
                        </button>
                    </motion.div>
                )}
                {status === 'won' && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute inset-0 z-50 bg-green-950/90 backdrop-blur-sm flex flex-col items-center justify-center"
                    >
                        <h2 className="text-4xl font-black text-green-400 mb-4 tracking-widest uppercase">Victory!</h2>
                        <p className="text-green-200 mb-8">You survived all rounds!</p>
                        <button 
                            onClick={() => onComplete(score)}
                            className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-8 rounded-full transition-all"
                        >
                            CLAIM REWARD
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
