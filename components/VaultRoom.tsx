import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Lock, Unlock, Key, Trophy, Shield, Zap, Star, 
    Gift, AlertTriangle, Check, X, RefreshCw, 
    ChevronRight, ChevronLeft, Search, Info,
    Grid, LayoutGrid, List, Hash, ShieldCheck,
    LockIcon, UnlockIcon, Coins, Award, Sparkles
} from 'lucide-react';
import { UserProfile, GameState } from '../types';

interface VaultRoomProps {
    user: UserProfile;
    gameState: GameState;
    allUsers: UserProfile[];
    onUpdateUser: (update: Partial<UserProfile>) => void;
    onAddPoints: (userId: string, points: number, reason: string) => void;
}

interface Box {
    id: string;
    label: string;
    prizeType: 'points' | 'badge' | 'item' | 'custom';
    prizeValue: any;
    difficulty: 'easy' | 'medium' | 'hard';
}

export const VaultRoom: React.FC<VaultRoomProps> = ({ user, gameState, allUsers, onUpdateUser, onAddPoints }) => {
    const [selectedBox, setSelectedBox] = useState<Box | null>(null);
    const [isCracking, setIsCracking] = useState(false);
    const [combination, setCombination] = useState<number[]>([0, 0, 0]);
    const [targetCombination, setTargetCombination] = useState<number[]>([0, 0, 0]);
    const [feedback, setFeedback] = useState<string[]>(['', '', '']);
    const [attempts, setAttempts] = useState(user.currentSessionVaultAttempts || 0);
    const [isOpened, setIsOpened] = useState(false);
    const [prize, setPrize] = useState<string | null>(null);
    const [showPrize, setShowPrize] = useState(false);
    const [timeLeft, setTimeLeft] = useState<number | null>(null);
    const [guessHistory, setGuessHistory] = useState<{ combination: number[]; feedback: string[] }[]>([]);
    const [currentBoxIndex, setCurrentBoxIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            if (user.vaultLockoutUntil && user.vaultLockoutUntil > Date.now()) {
                setTimeLeft(user.vaultLockoutUntil - Date.now());
            } else {
                setTimeLeft(null);
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [user.vaultLockoutUntil]);

    const formatTime = (ms: number) => {
        const hours = Math.floor(ms / (1000 * 60 * 60));
        const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((ms % (1000 * 60)) / 1000);
        return `${hours}h ${minutes}m ${seconds}s`;
    };

    const defaultBoxes: Box[] = [
        { id: 'box-1', label: '001', prizeType: 'points', prizeValue: 5, difficulty: 'hard' },
        { id: 'box-2', label: '002', prizeType: 'points', prizeValue: 25, difficulty: 'hard' },
        { id: 'box-3', label: '003', prizeType: 'custom', prizeValue: '$10 Tim Hortons Gift card (Screen Shot to Claim)', difficulty: 'hard' },
        { id: 'box-4', label: '004', prizeType: 'custom', prizeValue: 'A smiley face 😎', difficulty: 'hard' },
        { id: 'box-5', label: '005', prizeType: 'points', prizeValue: 5, difficulty: 'hard' },
        { id: 'box-6', label: '006', prizeType: 'points', prizeValue: 60, difficulty: 'hard' },
        { id: 'box-7', label: '007', prizeType: 'custom', prizeValue: 'Add an additional $50 if your champion player is crowned the winner or runner-up of #BB28 (Screenshot to claim)', difficulty: 'hard' },
        { id: 'box-8', label: '008', prizeType: 'custom', prizeValue: '$5 off the next pool (valid for the next upcoming pool (Screenshot to claim)', difficulty: 'hard' },
        { id: 'box-9', label: '009', prizeType: 'custom', prizeValue: 'A free hug', difficulty: 'hard' },
    ];

    const boxes = gameState.vaultConfig?.boxes || defaultBoxes;

    const isBoxOpenedGlobally = (boxId: string) => {
        return allUsers.some(u => u.openedVaultBoxIds?.includes(boxId));
    };

    const isBoxLockedForUser = (boxId: string) => {
        return user.lockedVaultBoxIds?.includes(boxId) || false;
    };

    const handleSelectBox = (box: Box) => {
        if (isBoxOpenedGlobally(box.id) || isBoxLockedForUser(box.id) || timeLeft) return;
        
        setSelectedBox(box);
        setIsCracking(true);
        setIsOpened(false);
        setPrize(null);
        setShowPrize(false);
        setFeedback(['', '', '']);
        setGuessHistory([]);
        
        const predefinedCodes: Record<string, number[]> = {
            'box-1': [1, 9, 0],
            'box-2': [3, 7, 1],
            'box-3': [4, 9, 8],
            'box-4': [1, 2, 3],
            'box-5': [3, 8, 7],
            'box-6': [7, 3, 9],
            'box-7': [5, 3, 4],
            'box-8': [4, 0, 3],
            'box-9': [5, 0, 6],
        };
        
        if (predefinedCodes[box.id]) {
            setTargetCombination(predefinedCodes[box.id]);
        } else {
            const range = box.difficulty === 'easy' ? 5 : box.difficulty === 'medium' ? 7 : 10;
            setTargetCombination([
                Math.floor(Math.random() * range),
                Math.floor(Math.random() * range),
                Math.floor(Math.random() * range)
            ]);
        }
        setCombination([0, 0, 0]);
    };

    const handleDialChange = (index: number, delta: number) => {
        if (isOpened) return;
        const newComb = [...combination];
        const range = selectedBox?.difficulty === 'easy' ? 5 : selectedBox?.difficulty === 'medium' ? 7 : 10;
        newComb[index] = (newComb[index] + delta + range) % range;
        setCombination(newComb);
    };

    const handleCrack = () => {
        if (timeLeft) return;
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        
        if (user.role !== 'admin') {
            onUpdateUser({ currentSessionVaultAttempts: newAttempts });
        }
        
        const newFeedback = combination.map((val, i) => {
            if (val === targetCombination[i]) return 'correct';
            if (Math.abs(val - targetCombination[i]) <= 1) return 'near';
            return 'far';
        });
        setFeedback(newFeedback);
        
        setGuessHistory(prev => [...prev, { combination: [...combination], feedback: newFeedback }]);

        if (newFeedback.every(f => f === 'correct')) {
            setIsOpened(true);
            revealPrize();
        } else if (newAttempts >= 3) {
            if (user.role !== 'admin') {
                onUpdateUser({ 
                    vaultLockoutUntil: Date.now() + 72 * 60 * 60 * 1000,
                    vaultAttempts: (user.vaultAttempts || 0) + newAttempts,
                    currentSessionVaultAttempts: 0
                });
            }
            setTimeout(() => {
                setIsCracking(false);
                setSelectedBox(null);
                setAttempts(0); // Reset local state after lockout
            }, 1500);
        }
    };

    const revealPrize = () => {
        if (!selectedBox) return;
        
        let prizeMsg = "";
        const updates: Partial<UserProfile> = {
            openedVaultBoxIds: [...(user.openedVaultBoxIds || []), selectedBox.id],
            lastVaultAttempt: Date.now(),
            vaultAttempts: (user.vaultAttempts || 0) + attempts,
            currentSessionVaultAttempts: 0
        };

        if (selectedBox.prizeType === 'points') {
            updates.lifetimePoints = (user.lifetimePoints || 0) + selectedBox.prizeValue;
            updates.pointsHistory = [
                { id: Date.now().toString(), timestamp: Date.now(), amount: selectedBox.prizeValue, reason: `Cracked Vault Box ${selectedBox.label}`, week: gameState.currentWeek || 1 },
                ...(user.pointsHistory || [])
            ];
            prizeMsg = `${selectedBox.prizeValue} Points`;
        } else if (selectedBox.prizeType === 'badge') {
            const currentBadges = user.badges || [];
            if (!currentBadges.includes(selectedBox.prizeValue)) {
                updates.badges = [...currentBadges, selectedBox.prizeValue];
            }
            prizeMsg = `New Badge: ${selectedBox.prizeValue}`;
        } else if (selectedBox.prizeType === 'custom') {
            prizeMsg = selectedBox.prizeValue;
        }

        setPrize(prizeMsg);
        setShowPrize(true);
        onUpdateUser(updates);
    };

    return (
        <div className="flex-1 flex flex-col p-4 md:p-8 min-h-screen relative overflow-hidden bg-[#0a1e13]">
            {/* Elegant Golden Pillars for the Casino entrance look */}
            <div className="hidden lg:block w-7 bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-700 border-r border-amber-950 shadow-[inset_-3px_0_10px_rgba(0,0,0,0.65)] h-full absolute left-0 top-0 z-25 pointer-events-none" />
            <div className="hidden lg:block w-7 bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-700 border-l border-amber-950 shadow-[inset_3px_0_10px_rgba(0,0,0,0.65)] h-full absolute right-0 top-0 z-25 pointer-events-none" />

            {/* Custom Embedded CSS animations & styling */}
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes analogShimmer {
                0% { background-position: -200% 0; }
                100% { background-position: 200% 0; }
              }
              @keyframes metallicSheen {
                0% { transform: translateX(-150%) rotate(15deg); }
                100% { transform: translateX(150%) rotate(15deg); }
              }
              @keyframes ledPulse {
                0%, 100% { opacity: 0.5; box-shadow: 0 0 2px var(--led-color); }
                50% { opacity: 1; box-shadow: 0 0 10px var(--led-color), 0 0 15px var(--led-color); }
              }
              .led-pulse-red {
                --led-color: #ef4444;
                animation: ledPulse 1.5s infinite ease-in-out;
              }
              .led-pulse-green {
                --led-color: #10b981;
                animation: ledPulse 1s infinite ease-in-out;
              }
              .led-pulse-amber {
                --led-color: #f59e0b;
                animation: ledPulse 0.6s infinite ease-in-out;
              }
              .analog-metallic-glow {
                background: linear-gradient(90deg, transparent, rgba(255, 209, 102, 0.2), transparent);
                background-size: 200% 100%;
                animation: analogShimmer 2.5s infinite;
              }
              .sheen-overlay {
                position: absolute;
                top: -50%;
                left: -60%;
                width: 30%;
                height: 200%;
                background: linear-gradient(
                  to right,
                  rgba(255, 255, 255, 0) 0%,
                  rgba(255, 255, 255, 0.4) 30%,
                  rgba(255, 255, 255, 0.6) 50%,
                  rgba(255, 255, 255, 0.4) 70%,
                  rgba(255, 255, 255, 0) 100%
                );
                transform: translateX(-150%) rotate(15deg);
                pointer-events: none;
                z-index: 10;
              }
              .group:hover .sheen-overlay {
                animation: metallicSheen 1.2s ease-out;
              }
              .velvet-felt {
                background-color: #3b0712;
                background-image: radial-gradient(#2d050d 1px, transparent 0), radial-gradient(#2d050d 1px, transparent 0);
                background-size: 4px 4px;
                background-position: 0 0, 2px 2px;
              }
              .casino-felt {
                background-color: #072213;
                background-image: radial-gradient(#03130a 1.5px, transparent 1.5px), radial-gradient(#03130a 1.5px, transparent 1.5px);
                background-size: 8px 8px;
                background-position: 0 0, 4px 4px;
              }
              .decoder-tape-scroll::-webkit-scrollbar {
                width: 6px;
              }
              .decoder-tape-scroll::-webkit-scrollbar-track {
                background: #111;
                border-radius: 3px;
              }
              .decoder-tape-scroll::-webkit-scrollbar-thumb {
                background: #333;
                border: 1px solid #222;
                border-radius: 3px;
              }
              .decoder-tape-scroll::-webkit-scrollbar-thumb:hover {
                background: #444;
              }
            `}} />

            {/* Casino Felt pattern base */}
            <div className="absolute inset-0 casino-felt pointer-events-none z-0" />
            
            {/* Floating Casino Symbols in background */}
            <div className="absolute inset-0 opacity-[0.03] select-none pointer-events-none z-0 flex flex-wrap justify-around items-center gap-20 text-7xl text-yellow-400 p-20">
                <span>♠</span><span>♥</span><span>♦</span><span>♣</span>
                <span>♣</span><span>♦</span><span>♥</span><span>♠</span>
                <span>♠</span><span>♥</span><span>♦</span><span>♣</span>
                <span>♣</span><span>♦</span><span>♥</span><span>♠</span>
            </div>
            
            <div className="relative z-10 max-w-6xl mx-auto w-full flex flex-col h-full">
                {/* Lockout Overlay */}
                {timeLeft && (
                    <div className="absolute inset-0 z-50 bg-[#050505]/95 flex items-center justify-center p-4 md:p-6 overflow-y-auto">
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-gradient-to-br from-red-950 to-stone-950 border-4 border-yellow-500 p-6 md:p-12 max-w-4xl w-full shadow-[0_20px_50px_rgba(0,0,0,0.9)] flex flex-col md:flex-row items-center gap-6 md:gap-12 relative overflow-hidden my-auto rounded-3xl"
                        >
                            <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, #D4AF37 1.5px, transparent 1.5px)", backgroundSize: "16px 16px" }}></div>
                            
                            <div className="flex-1 text-center md:text-left relative z-10 w-full">
                                <div className="w-16 h-16 md:w-20 md:h-20 bg-red-600 border border-yellow-400 shadow-[0_4px_15px_rgba(239,68,68,0.4)] flex items-center justify-center mx-auto md:mx-0 mb-6 md:mb-8 rounded-2xl">
                                    <AlertTriangle className="text-white w-8 h-8 md:w-10 md:h-10" strokeWidth={2.5} />
                                </div>
                                <h2 className="text-4xl md:text-5xl font-black font-serif text-white uppercase italic mb-4 md:mb-6 tracking-tighter leading-none">
                                    SECURITY<br/>
                                    <span className="text-yellow-400 drop-shadow-[0_0_12px_rgba(250,204,21,0.5)]">SUSPENDED!</span>
                                </h2>
                                <p className="text-gray-200 text-sm md:text-base leading-relaxed max-w-md mx-auto md:mx-0 border-l-4 border-yellow-400 pl-4 md:pl-6 bg-black/60 py-3 md:py-4 rounded-r-lg">
                                    TOO MANY UNSUCCESSFUL TRIES. YOU HAVE BEEN TEMPORARILY LOCKED OUT OF THE VAULT.
                                </p>
                            </div>
                            
                            <div className="flex-1 w-full flex flex-col items-center md:items-end relative z-10 mt-2 md:mt-0">
                                <div className="bg-black/80 border border-yellow-500/40 p-6 md:p-8 w-full max-w-sm text-center mb-6 md:mb-8 shadow-[inset_0_2px_5px_rgba(0,0,0,0.8)] rounded-2xl">
                                    <div className="text-[9px] font-bold uppercase tracking-widest mb-2 md:mb-4 bg-yellow-400/10 text-yellow-400 px-2.5 py-1 rounded inline-block font-mono">TIME UNTIL RESET</div>
                                    <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-yellow-400 font-mono tracking-widest break-words pb-1 drop-shadow-[0_0_10px_rgba(250,204,21,0.4)]">
                                        {formatTime(timeLeft)}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}

                <header className="mb-8 relative z-10">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-transparent pb-6">
                        {/* Title and Logo Panel */}
                        <div className="flex items-center gap-5 sm:gap-6">
                            {/* Spinning Casino Roulette / Golden Chip Logo */}
                            <div className="w-18 h-18 sm:w-20 sm:h-20 bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-600 border-4 border-amber-950 shadow-[0_4px_15px_rgba(0,0,0,0.6)] flex items-center justify-center rounded-full shrink-0 relative overflow-hidden group">
                                <div className="absolute inset-1 rounded-full border-2 border-dashed border-white/60" />
                                <div className="absolute inset-2.5 rounded-full bg-[#1a1a1a] border border-amber-950/30 overflow-hidden flex items-center justify-center">
                                    <div className="absolute w-full h-full bg-gradient-to-tr from-red-600 via-transparent to-red-600 rotate-45" />
                                    <div className="absolute w-full h-full bg-gradient-to-bl from-stone-900 via-transparent to-stone-900 -rotate-45" />
                                    <div className="absolute w-8 h-8 rounded-full bg-gradient-to-br from-yellow-200 to-amber-500 border border-amber-950 flex items-center justify-center shadow-md">
                                        <span className="text-amber-950 text-xs font-black">777</span>
                                    </div>
                                </div>
                            </div>

                            {/* Luxurious Marquee Casino Header */}
                            <div className="flex flex-col select-none uppercase font-serif font-black text-white tracking-tight leading-none">
                                <span className="text-xs tracking-[0.4em] text-yellow-400 mb-1 font-mono font-bold flex items-center gap-1">
                                    ♠ ♥ HIGH-ROLLER CLUB ♥ ♣
                                </span>
                                <h1 className="text-3xl sm:text-[40px] font-extrabold tracking-tighter text-white">
                                    COCO'S:
                                </h1>
                                <h2 className="text-2xl sm:text-[30px] text-yellow-400 drop-shadow-[0_0_12px_rgba(250,204,21,0.5)] italic font-black">
                                    POWERPLAY VAULTS
                                </h2>
                            </div>
                        </div>

                        {/* Glowing Vegas Jackpot Scoreboard */}
                        <div className="bg-gradient-to-br from-amber-500 to-yellow-600 p-[4px] rounded-xl shadow-[0_0_15px_rgba(245,158,11,0.4)] max-w-xs w-full shrink-0 self-start md:self-auto border border-yellow-400/50">
                            <div className="bg-stone-950 flex flex-col justify-between p-3 relative overflow-hidden h-[95px] rounded-lg border border-stone-800 shadow-[inset_0_4px_12px_rgba(0,0,0,0.95)]">
                                <div className="absolute inset-x-0 top-0 h-[40%] bg-gradient-to-b from-white/10 to-transparent skew-y-[-12deg] origin-top-left pointer-events-none" />
                                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white-[3%] to-white/5 pointer-events-none" />

                                <div className="relative z-10 text-center font-mono">
                                    <div className="text-3xl sm:text-4xl font-extrabold text-yellow-400 font-mono tracking-wider drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]">
                                        {boxes.filter(b => isBoxOpenedGlobally(b.id)).length} / {boxes.length}
                                    </div>
                                    <div className="text-[10px] font-black text-amber-500 tracking-[0.25em] h-4 mt-0.5 select-none flex items-center justify-center gap-1">
                                        👑 BOXES CRACKED 👑
                                    </div>
                                </div>

                                <div className="relative z-10 text-[9px] font-mono text-stone-400 tracking-widest text-center border-t border-stone-800 pt-1 select-none">
                                    VAULT LOGS: {user.lastVaultAttempt 
                                        ? new Date(user.lastVaultAttempt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                                        : '--/--'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Golden luxury molding border with card suits */}
                    <div className="w-full h-4 bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600 shadow-[0_4px_10px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.4)] rounded-full mb-6 flex items-center justify-around px-4">
                        <span className="text-stone-900 text-[10px]">♠</span>
                        <span className="text-red-800 text-[10px]">♥</span>
                        <span className="text-stone-900 text-[10px]">♦</span>
                        <span className="text-red-800 text-[10px]">♣</span>
                        <span className="text-stone-900 text-[10px]">♠</span>
                        <span className="text-red-800 text-[10px]">♥</span>
                        <span className="text-stone-900 text-[10px]">♦</span>
                        <span className="text-red-800 text-[10px]">♣</span>
                    </div>
                </header>

                <div className="flex flex-col flex-1 max-w-7xl mx-auto w-full gap-12 relative z-10 -mt-4">
                    {/* Box Grid Wrapper Container - Ornate Casino Cabinet */}
                    <div className="space-y-10">
                        <div className="relative border-[16px] border-amber-500 bg-stone-950 shadow-[0_20px_40px_rgba(0,0,0,0.7),inset_0_4px_20px_rgba(0,0,0,0.9)] rounded-2xl overflow-hidden ring-4 ring-yellow-400">
                            {/* Inner velvet mat backdrop */}
                            <div className="absolute inset-0 velvet-felt opacity-75 z-0 pointer-events-none" />

                            <div className="relative z-10 p-2 sm:p-4 md:p-6 h-full flex flex-col items-center">
                                <div className="relative w-full max-w-[600px] bg-stone-950/40 mx-auto overflow-hidden shadow-inner rounded-xl border border-stone-800 flex items-center justify-center p-6 md:p-12">
                                    <button 
                                        onClick={() => { setCurrentBoxIndex(prev => (prev - 1 + boxes.length) % boxes.length); }}
                                        className="absolute left-4 md:left-8 z-40 bg-stone-800 hover:bg-stone-700 text-amber-500 p-3 rounded-full border border-stone-600 transition-colors shadow-lg"
                                    >
                                        <ChevronLeft size={36} />
                                    </button>

                                    <button 
                                        onClick={() => { setCurrentBoxIndex(prev => (prev + 1) % boxes.length); }}
                                        className="absolute right-4 md:right-8 z-40 bg-stone-800 hover:bg-stone-700 text-amber-500 p-3 rounded-full border border-stone-600 transition-colors shadow-lg"
                                    >
                                        <ChevronRight size={36} />
                                    </button>

                                    <div className="w-full max-w-sm px-8 relative">
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                key={currentBoxIndex}
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                transition={{ duration: 0.3 }}
                                            >
                                        {(() => {
                                            const box = boxes[currentBoxIndex];
                                            const index = currentBoxIndex;
                                            const isOpened = isBoxOpenedGlobally(box.id);
                                            const isSelected = selectedBox?.id === box.id;
                                            const opener = allUsers.find(u => u.openedVaultBoxIds?.includes(box.id));
                                            
                                            // Unique box styles based on index to give variety
                                            const styleVariation = index % 3;
                                            let exteriorStyle = '';
                                            let doorStyle = '';
                                            
                                            if (styleVariation === 0) {
                                                // Heavy Stainless Steel
                                                exteriorStyle = 'from-[#525a63] via-[#2d3339] to-[#121518] border-[#3f464e] border-t-[#7b8692] border-b-[#121518]';
                                                doorStyle = 'border-[#4a525a] border-t-[#78838f] border-l-[#5e6771] border-b-[#202428] border-r-[#333a41] bg-[linear-gradient(135deg,_#5b636c_0%,_#383f46_35%,_#1f2428_70%,_#3e454d_100%)]';
                                            } else if (styleVariation === 1) {
                                                // Aged Brass & Bronze Vault
                                                exteriorStyle = 'from-[#5d4f3e] via-[#332b21] to-[#16120e] border-[#6b5b48] border-t-[#8f7a63] border-b-[#1c1712]';
                                                doorStyle = 'border-[#635341] border-t-[#8d775e] border-l-[#73614d] border-b-[#2e261e] border-r-[#4a3e31] bg-[linear-gradient(135deg,_#665543_0%,_#3e3327_35%,_#221c15_70%,_#44382b_100%)]';
                                            } else {
                                                // Reinforced Gunmetal Iron
                                                exteriorStyle = 'from-[#3b4148] via-[#1d2126] to-[#0b0c0e] border-[#4b525b] border-t-[#6b7582] border-b-[#0e1012]';
                                                doorStyle = 'border-[#424951] border-t-[#687380] border-l-[#535b66] border-b-[#1a1d20] border-r-[#2c3137] bg-[linear-gradient(135deg,_#485059_0%,_#272b31_35%,_#131518_70%,_#323841_100%)]';
                                            }

                                            return (
                                                <div key={box.id} className="flex flex-col items-center gap-6">
                                                    <div 
                                                        style={{ perspective: 1200 }}
                                                        className={`w-full relative aspect-[4/5] rounded-xl p-[16px] sm:p-[20px] border-[8px] ${exteriorStyle} shadow-[0_25px_50px_rgba(0,0,0,0.95),inset_0_2px_4px_rgba(255,255,255,0.2)] transition-all ${
                                                            isSelected ? 'z-30 ring-4 ring-yellow-400 scale-[1.03] shadow-[0_0_40px_rgba(234,179,8,0.85)]' : 'z-10 hover:z-20'
                                                        } ${isBoxLockedForUser(box.id) ? 'opacity-70 grayscale-[50%]' : ''}`}
                                                    >
                                                        {isBoxLockedForUser(box.id) && (
                                                            <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none overflow-hidden rounded-lg">
                                                                <div className="bg-red-600/90 w-[150%] py-2 -rotate-12 flex items-center justify-center border-y-2 border-red-900 shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
                                                                    <span className="font-mono font-black text-white tracking-[0.3em] uppercase text-xl shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                                                                        LOCKED OUT
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        )}
                                                        {/* Authentic Heavy Steel Vault Frame Corner Hex Bolts */}
                                                        <div className="absolute top-3 left-3 w-3.5 h-3.5 rounded-full bg-gradient-to-b from-stone-300 via-stone-500 to-stone-800 border border-stone-900 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_2px_4px_rgba(0,0,0,0.8)] flex items-center justify-center">
                                                            <div className="w-[2.5px] h-3 bg-stone-900 rotate-45" />
                                                        </div>
                                                        <div className="absolute top-3 right-3 w-3.5 h-3.5 rounded-full bg-gradient-to-b from-stone-300 via-stone-500 to-stone-800 border border-stone-900 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_2px_4px_rgba(0,0,0,0.8)] flex items-center justify-center">
                                                            <div className="w-[2.5px] h-3 bg-stone-900 -rotate-12" />
                                                        </div>
                                                        <div className="absolute bottom-3 left-3 w-3.5 h-3.5 rounded-full bg-gradient-to-b from-stone-300 via-stone-500 to-stone-800 border border-stone-900 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_2px_4px_rgba(0,0,0,0.8)] flex items-center justify-center">
                                                            <div className="w-[2.5px] h-3 bg-stone-900 rotate-12" />
                                                        </div>
                                                        <div className="absolute bottom-3 right-3 w-3.5 h-3.5 rounded-full bg-gradient-to-b from-stone-300 via-stone-500 to-stone-800 border border-stone-900 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_2px_4px_rgba(0,0,0,0.8)] flex items-center justify-center">
                                                            <div className="w-[2.5px] h-3 bg-stone-900 -rotate-45" />
                                                        </div>

                                                        {/* RECESSED BANK VAULT LOCKER INTERIOR */}
                                                        <div className="absolute inset-[16px] sm:inset-[20px] bg-[#080a0c] rounded-lg overflow-hidden shadow-[inset_0_20px_45px_rgba(0,0,0,1),0_0_25px_rgba(245,158,11,0.5)] flex flex-col items-center justify-center p-3 border-2 border-amber-500/80">
                                                            <div className="absolute inset-0 bg-radial-gradient from-transparent to-[#0a0c0e]/98 pointer-events-none" />
                                                            
                                                            {/* Gold Bullion Bars & Cash Stacks inside opened locker */}
                                                            <div className="relative flex flex-col items-center select-none scale-125 sm:scale-150 mb-3 mt-1">
                                                                <div className="flex gap-2.5 justify-center mb-1 relative z-10">
                                                                    {/* Stack of Gold Bullion */}
                                                                    <div className="flex flex-col-reverse -space-y-[4px]">
                                                                        {Array.from({ length: 4 }).map((_, idx) => (
                                                                            <div key={idx} className="w-8 sm:w-9 h-2.5 sm:h-3 rounded-xs bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-600 border border-amber-950 shadow-[0_2px_3px_rgba(0,0,0,0.8)] relative flex items-center justify-center">
                                                                                <span className="text-[5px] font-mono font-black text-amber-950 tracking-tighter opacity-80">999.9 GOLD</span>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                    {/* Stack of Casino Cash/Chips */}
                                                                    <div className="flex flex-col-reverse -space-y-[3px] translate-y-1">
                                                                        {Array.from({ length: 6 }).map((_, idx) => (
                                                                            <div key={idx} className="w-6 sm:w-7 h-2 sm:h-2.5 rounded-full bg-gradient-to-r from-emerald-500 via-teal-300 to-emerald-800 border border-emerald-950 shadow-[0_1px_2px_rgba(0,0,0,0.6)] relative">
                                                                                <div className="absolute inset-y-0 left-1/4 w-[1px] bg-emerald-950/50" />
                                                                                <div className="absolute inset-y-0 left-3/4 w-[1px] bg-emerald-950/50" />
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            
                                                            {/* Official Certificate / Prize Voucher in opened box */}
                                                            <motion.div 
                                                                className="w-[92%] bg-gradient-to-b from-[#faf6eb] to-[#e8d8b3] rounded border border-[#b89c68] p-2 sm:p-2.5 shadow-lg flex flex-col items-center justify-center relative select-none mb-1 z-10"
                                                            >
                                                                <div className="absolute inset-[2px] border border-[#d1be96]/80 rounded-xs pointer-events-none" />
                                                                
                                                                {box.prizeType === 'points' ? (
                                                                    <div className="flex flex-col items-center text-center">
                                                                        <span className="text-[9px] font-black text-[#7a5d15] tracking-widest uppercase font-mono">OFFICIAL DEPOSIT REWARD</span>
                                                                        <span className="text-sm sm:text-base font-serif font-black text-[#2e2105] leading-none mt-0.5">
                                                                            +{box.prizeValue} PTS
                                                                        </span>
                                                                    </div>
                                                                ) : (
                                                                    <div className="flex flex-col items-center text-center px-1">
                                                                        <span className="text-[8px] font-black text-rose-900 tracking-widest uppercase font-mono">VIP VAULT TICKET</span>
                                                                        <span className="text-[10px] sm:text-xs font-serif font-black text-stone-900 leading-tight mt-0.5 truncate max-w-[130px]">
                                                                            {box.prizeValue}
                                                                        </span>
                                                                    </div>
                                                                )}
                                                            </motion.div>

                                                            {/* Inner UNLOCKED Metal Plaque */}
                                                            <div className="mt-auto mb-1 bg-gradient-to-b from-stone-800 via-stone-900 to-black border border-amber-400/40 px-3 py-0.5 rounded text-[9px] sm:text-[10px] font-serif font-extrabold text-[#FFD166] tracking-widest uppercase shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                                                                SECURITY SEAL CRACKED
                                                            </div>
    
                                                            {opener && (
                                                                <div className="absolute bottom-1 bg-[#7f1317] text-white py-0.5 px-2.5 border border-amber-500/50 text-[8px] sm:text-[9px] font-mono font-black uppercase tracking-widest max-w-[95%] truncate rounded shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                                                                    CLAIMED BY: {opener.username}
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* THE 3D HEAVY METAL VAULT DOOR */}
                                                        <motion.div
                                                            style={{ 
                                                                transformOrigin: 'right center',
                                                                transformStyle: 'preserve-3d',
                                                            }}
                                                            animate={{ 
                                                                rotateY: isOpened ? -112 : 0,
                                                                z: isOpened ? 22 : 0
                                                            }}
                                                            transition={{ 
                                                                type: "spring", 
                                                                stiffness: 65, 
                                                                damping: 15 
                                                            }}
                                                            className="absolute inset-[16px] sm:inset-[20px] z-20 pointer-events-auto"
                                                        >
                                                            <button
                                                                onClick={() => handleSelectBox(box)}
                                                                disabled={isOpened}
                                                                className={`w-full h-full text-left relative flex flex-col items-center justify-between p-3 sm:p-4 overflow-hidden select-none rounded-sm shadow-[15px_15px_35px_rgba(0,0,0,0.98),inset_2px_2px_1px_rgba(255,255,255,0.25),inset_-2px_-2px_4px_rgba(0,0,0,0.8)] border-[6px] ${doorStyle} transition-all duration-300`}
                                                            >
                                                                {/* Brushed Steel Diagonal Metallic Reflection Sheen */}
                                                                <div className="absolute inset-0 opacity-20 bg-[linear-gradient(115deg,_transparent_30%,_rgba(255,255,255,0.7)_45%,_rgba(255,255,255,0.9)_50%,_rgba(255,255,255,0.7)_55%,_transparent_70%)] pointer-events-none" />
                                                                <div className="absolute inset-0 bg-stone-900/10 mix-blend-overlay opacity-70 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '3px 3px' }} />
                                                                
                                                                {/* Machined Steel Bevel Rim Lines */}
                                                                <div className="absolute inset-[5px] border border-stone-400/25 rounded-sm pointer-events-none" />
                                                                <div className="absolute inset-[8px] border border-stone-950/40 rounded-xs pointer-events-none" />

                                                                {/* HEAVY INDUSTRIAL STEEL HINGES (Attached on Right) */}
                                                                <div className="absolute -right-[6px] top-[16%] w-[10px] h-[28px] bg-gradient-to-r from-stone-300 via-stone-500 to-stone-800 border border-stone-950 rounded-xs shadow-[0_3px_6px_rgba(0,0,0,0.8)] pointer-events-none z-10 flex flex-col justify-between py-1 items-center">
                                                                    <div className="w-1 h-1 rounded-full bg-stone-900" />
                                                                    <div className="w-1 h-1 rounded-full bg-stone-900" />
                                                                </div>
                                                                <div className="absolute -right-[6px] top-[72%] w-[10px] h-[28px] bg-gradient-to-r from-stone-300 via-stone-500 to-stone-800 border border-stone-950 rounded-xs shadow-[0_3px_6px_rgba(0,0,0,0.8)] pointer-events-none z-10 flex flex-col justify-between py-1 items-center">
                                                                    <div className="w-1 h-1 rounded-full bg-stone-900" />
                                                                    <div className="w-1 h-1 rounded-full bg-stone-900" />
                                                                </div>

                                                                {/* Solid Cylindrical Steel Locking Bolts (Left Edge) */}
                                                                <div className="absolute -left-[5px] top-[22%] w-[8px] h-[16px] bg-gradient-to-b from-stone-200 via-stone-400 to-stone-700 border border-stone-900 rounded-l-md shadow-md pointer-events-none z-10" />
                                                                <div className="absolute -left-[5px] top-[50%] -translate-y-1/2 w-[8px] h-[16px] bg-gradient-to-b from-stone-200 via-stone-400 to-stone-700 border border-stone-900 rounded-l-md shadow-md pointer-events-none z-10" />
                                                                <div className="absolute -left-[5px] top-[74%] w-[8px] h-[16px] bg-gradient-to-b from-stone-200 via-stone-400 to-stone-700 border border-stone-900 rounded-l-md shadow-md pointer-events-none z-10" />

                                                                {/* Top Stamped Brass/Steel Number Plaque */}
                                                                <div className="w-20 sm:w-24 py-0.5 px-2 bg-gradient-to-b from-[#e3c46e] via-[#c49e38] to-[#806110] border border-[#4d3807] rounded-xs shadow-[0_2px_4px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.5)] flex items-center justify-between relative z-10 pointer-events-none mt-0.5">
                                                                    <div className="w-1.5 h-1.5 rounded-full bg-[#291e03] border border-amber-200/40 flex items-center justify-center">
                                                                        <div className="w-[0.8px] h-1 bg-stone-400 rotate-45" />
                                                                    </div>
                                                                    <span className="font-mono font-black text-[10px] sm:text-xs text-[#211601] tracking-widest uppercase drop-shadow-[0_1px_0_rgba(255,255,255,0.4)]">
                                                                        VAULT {(index + 1).toString().padStart(2, '0')}
                                                                    </span>
                                                                    <div className="w-1.5 h-1.5 rounded-full bg-[#291e03] border border-amber-200/40 flex items-center justify-center">
                                                                        <div className="w-[0.8px] h-1 bg-stone-400 -rotate-45" />
                                                                    </div>
                                                                </div>

                                                                {/* Middle Body: Dual Control Keys Plate + Combination Wheel */}
                                                                <div className="w-full flex items-center justify-between px-1 my-auto relative z-10 pointer-events-none">
                                                                    {/* Dual Keyholes Escutcheon Plate (Banker + Customer Keys) */}
                                                                    <div className="flex flex-col gap-1 items-center">
                                                                        <div className="w-[42px] sm:w-[48px] h-[52px] sm:h-[60px] bg-gradient-to-b from-[#d6b251] via-[#aa892c] to-[#6d5312] border-2 border-[#3d2d05] rounded-md shadow-[0_4px_8px_rgba(0,0,0,0.7),inset_0_1px_2px_rgba(255,255,255,0.5)] flex flex-col items-center justify-around py-1.5">
                                                                            {/* Banker Keyhole */}
                                                                            <div className="flex flex-col items-center gap-0.5">
                                                                                <span className="text-[5px] font-mono font-bold text-[#2d1f02] uppercase tracking-tighter">BANKER</span>
                                                                                <div className="w-3 h-3 bg-[#170e01] rounded-full border border-amber-200/30 flex items-center justify-center relative">
                                                                                    <div className="w-[1.5px] h-2 bg-amber-400/80 rounded-full" />
                                                                                </div>
                                                                            </div>
                                                                            {/* Customer Keyhole */}
                                                                            <div className="flex flex-col items-center gap-0.5">
                                                                                <span className="text-[5px] font-mono font-bold text-[#2d1f02] uppercase tracking-tighter">CLIENT</span>
                                                                                <div className="w-3 h-3 bg-[#170e01] rounded-full border border-amber-200/30 flex items-center justify-center relative">
                                                                                    <div className="w-[1.5px] h-2 bg-amber-400/80 rounded-full" />
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    {/* 3D Bank Vault Combination Wheel & Handle */}
                                                                    <div className="relative w-[76px] h-[76px] sm:w-[94px] sm:h-[94px] bg-gradient-to-b from-[#181a1d] via-[#0e1012] to-black rounded-full border-[4px] border-[#d6b251] shadow-[0_8px_16px_rgba(0,0,0,0.95),inset_0_4px_8px_rgba(0,0,0,0.9)] flex items-center justify-center">
                                                                        {/* Outer Tick Scale */}
                                                                        {Array.from({ length: 16 }).map((_, idx) => (
                                                                            <div 
                                                                                key={idx} 
                                                                                className="absolute w-[2px] bg-[#d6b251]"
                                                                                style={{
                                                                                    height: idx % 4 === 0 ? '7px' : '4px',
                                                                                    transform: `rotate(${idx * 22.5}deg) translateY(-30px) sm:translateY(-38px)`,
                                                                                    opacity: 0.85
                                                                                }}
                                                                            />
                                                                        ))}
                                                                        {/* Top Alignment Pointer Arrow */}
                                                                        <div className="absolute top-[2px] w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[7px] border-t-red-600 z-30" />

                                                                        {/* Rotary Vault Knob & 3-Spoke Wheel */}
                                                                        <div className="w-[48px] h-[48px] sm:w-[60px] sm:h-[60px] bg-gradient-to-b from-stone-200 via-stone-400 to-stone-700 rounded-full border-2 border-stone-800 shadow-[0_4px_10px_rgba(0,0,0,0.8),inset_0_2px_3px_rgba(255,255,255,0.7)] flex items-center justify-center relative">
                                                                            {/* 3 Heavy Vault Wheel Spokes */}
                                                                            <div className="absolute w-[4px] h-[58px] sm:h-[72px] bg-gradient-to-b from-stone-300 via-stone-500 to-stone-800 border border-stone-900 rounded-full shadow-md rotate-0" />
                                                                            <div className="absolute w-[4px] h-[58px] sm:h-[72px] bg-gradient-to-b from-stone-300 via-stone-500 to-stone-800 border border-stone-900 rounded-full shadow-md rotate-60" />
                                                                            <div className="absolute w-[4px] h-[58px] sm:h-[72px] bg-gradient-to-b from-stone-300 via-stone-500 to-stone-800 border border-stone-900 rounded-full shadow-md rotate-120" />

                                                                            {/* Center Hub Cap */}
                                                                            <div className="w-[24px] h-[24px] sm:w-[30px] sm:h-[30px] bg-gradient-to-b from-stone-800 via-stone-950 to-black rounded-full border-2 border-[#d6b251] shadow-xl flex items-center justify-center z-20">
                                                                                <div className="w-3 h-3 rounded-full bg-gradient-to-b from-amber-300 to-amber-600 shadow-inner" />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                {/* Bottom Action Hint */}
                                                                <div className="mt-auto w-full flex justify-center z-10 pointer-events-none">
                                                                    <span className="text-[8px] sm:text-[9px] font-mono font-bold text-amber-300/80 uppercase tracking-widest bg-black/60 px-2 py-0.5 rounded border border-amber-500/20 shadow">
                                                                        CLICK TO ENGAGE TUMBLERS
                                                                    </span>
                                                                </div>
                                                            </button>
                                                        </motion.div>
                                                    </div>

                                                    {/* Heavy Plated Box Number Badge Underneath Container */}
                                                    <div className={`mt-2 px-5 py-1.5 bg-gradient-to-b from-[#e8cc78] via-[#ca9e33] to-[#805e0c] border-2 border-[#473305] rounded-md shadow-[0_6px_12px_rgba(0,0,0,0.9),inset_0_1px_2px_rgba(255,255,255,0.6)] flex items-center justify-center relative transition-all duration-300 ${
                                                        isSelected ? 'ring-2 ring-yellow-400 scale-110 brightness-110 shadow-[0_0_20px_rgba(234,179,8,0.8)]' : ''
                                                    }`}>
                                                        {/* Left Screw */}
                                                        <div className="absolute left-[5px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#1c1202] border border-amber-200/30 flex items-center justify-center">
                                                            <div className="w-[1px] h-1.5 bg-stone-400 rotate-45" />
                                                        </div>
                                                        
                                                        {/* Box Number Text */}
                                                        <span className="font-mono font-black text-xs sm:text-sm text-[#1e1302] tracking-widest uppercase drop-shadow-[0_1px_0_rgba(255,255,255,0.4)] select-none">
                                                            SAFE DEPOSIT #{index + 1}
                                                        </span>

                                                        {/* Right Screw */}
                                                        <div className="absolute right-[5px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#1c1202] border border-amber-200/30 flex items-center justify-center">
                                                            <div className="w-[1px] h-1.5 bg-stone-400 -rotate-45" />
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                            </motion.div>
                                        </AnimatePresence>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Instructions - Vegas House Rules & Odds Board */}
                        <div className="bg-gradient-to-br from-amber-400 via-yellow-200 to-amber-500 border-8 border-stone-900 p-8 flex flex-col md:flex-row gap-8 items-center shadow-[12px_12px_0_#000] transform -rotate-1 rounded-2xl relative">
                            {/* Inner neon border effect */}
                            <div className="absolute inset-1.5 border-2 border-stone-950 rounded-lg pointer-events-none opacity-45" />
                            
                            <div className="w-20 h-20 bg-stone-950 border-4 border-yellow-400 shadow-[6px_6px_0_#000] flex items-center justify-center shrink-0 rotate-6 rounded-xl">
                                <Info className="text-yellow-400" size={36} strokeWidth={3} />
                            </div>
                            <div className="relative z-10">
                                <h3 className="text-stone-950 font-sans font-black uppercase text-2xl mb-2 tracking-tighter leading-none italic underline decoration-red-600 decoration-8">★ VAULT RULES ★</h3>
                                <p className="text-stone-900 text-sm font-black leading-tight uppercase tracking-tight">
                                    ENTER THE COMBINATION TO UNLOCK THE VAULT BOX.
                                    <span className="bg-red-600 text-white px-2 py-0.5 mx-1 inline-block -rotate-1 shadow-md">RED = INCORRECT</span> 
                                    <span className="bg-amber-500 text-stone-950 px-2 py-0.5 mx-1 inline-block rotate-1 shadow-md">YELLOW = CLOSE (+/-1)</span> 
                                    <span className="bg-emerald-600 text-white px-2 py-0.5 mx-1 inline-block -rotate-2 shadow-md">GREEN = CORRECT</span>
                                    <br/>
                                    <span className="inline-block mt-2 font-mono text-xs bg-stone-950 text-yellow-400 px-4 py-1 rounded shadow-lg">⚠️ WARNING: 3 FAILED ATTEMPTS TRIGGERS A LOCKOUT!</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Cracking Interface Modal - Vintage Casino Slot Reel Console */}
                    <AnimatePresence>
                        {isCracking && selectedBox && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-stone-950/98 backdrop-blur-md overflow-y-auto">
                                <motion.div
                                    key="cracking"
                                    initial={{ opacity: 0, scale: 0.95, y: 30 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                    className="bg-stone-900 border-[6px] sm:border-[10px] border-amber-500 shadow-[10px_10px_0_rgba(0,0,0,0.8)] sm:shadow-[20px_20px_0_rgba(0,0,0,0.8)] w-full max-w-4xl flex flex-col md:flex-row relative overflow-hidden rounded-3xl ring-2 sm:ring-4 ring-yellow-400 mt-10 md:mt-0 max-h-[95vh] md:max-h-none overflow-y-auto"
                                >
                                    {/* Casino felt/velvet textured overlay */}
                                    <div className="absolute inset-0 opacity-10 pointer-events-none velvet-felt"></div>
                                    
                                    {/* Left Main column - Slot Machine Console */}
                                    <div className="flex-1 p-4 sm:p-6 md:p-8 flex flex-col justify-between relative z-10 shrink-0">
                                        <div className="flex items-center justify-between gap-2 sm:gap-4 mb-4 sm:mb-6">
                                            <div>
                                                <div className="bg-red-600 text-white px-2 sm:px-4 py-0.5 sm:py-1 font-mono font-black uppercase text-[8px] sm:text-[10px] tracking-[0.2em] mb-1 sm:mb-2 transform -rotate-1 inline-block shadow-md border border-white/20">VAULT ACCESS ENGAGED</div>
                                                <h3 className="text-3xl sm:text-4xl md:text-5xl text-yellow-400 font-sans font-black uppercase italic tracking-tighter leading-none drop-shadow-[2px_2px_0_#000]">BOX {selectedBox.label}</h3>
                                            </div>
                                            <button 
                                                onClick={() => setIsCracking(false)}
                                                className="w-10 h-10 sm:w-12 sm:h-12 bg-red-600 border-[3px] sm:border-4 border-stone-950 shadow-[3px_3px_0_#000] sm:shadow-[4px_4px_0_#000] flex items-center justify-center text-white hover:bg-red-500 hover:translate-y-0.5 active:translate-y-1 active:shadow-none transition-all rounded-xl shrink-0"
                                            >
                                                <X className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={3} />
                                            </button>
                                        </div>

                                        {/* Status Ribbon & Lockout Gauge */}
                                        <div className="bg-stone-950 border-[3px] sm:border-4 border-amber-500 p-3 sm:p-4 mb-4 sm:mb-8 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-[4px_4px_0_#000] sm:shadow-[6px_6px_0_#000] rounded-xl shrink-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[9px] sm:text-[10px] font-black text-amber-400 uppercase tracking-wider block font-sans">DIFFICULTY:</span>
                                                <span className="text-[10px] sm:text-xs font-black bg-yellow-400 text-stone-950 border-2 border-stone-950 px-2 py-0.5 rounded-md uppercase font-mono shadow">{selectedBox.difficulty}</span>
                                            </div>
                                            <div className="flex flex-col items-center sm:items-end gap-1.5">
                                                <div className="text-[9px] sm:text-[10px] font-black text-stone-300 uppercase tracking-widest font-mono flex items-center gap-1.5">
                                                    <span className="text-red-500">●</span> ALARM:
                                                </div>
                                                <div className="flex gap-1.5 sm:gap-2">
                                                    {[1, 2, 3].map(i => (
                                                        <div key={i} className={`w-5 h-5 sm:w-6 sm:h-6 border-2 border-stone-950 rounded-md transform rotate-3 flex items-center justify-center font-mono font-bold text-[10px] sm:text-xs ${
                                                            attempts >= i 
                                                                ? 'bg-red-600 text-white shadow-[0_0_10px_#ef4444]' 
                                                                : 'bg-stone-800 text-stone-500'
                                                        }`}>
                                                            {i}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Physical Combination Dials / Slot Machine Tumbler reels */}
                                        <div className="flex justify-center gap-2 sm:gap-4 md:gap-8 lg:gap-10 my-2 sm:my-4 shrink-0">
                                            {combination.map((val, i) => (
                                                <div key={i} className="flex flex-col items-center gap-2 sm:gap-3 md:gap-4">
                                                    {/* SPIN UP BUTTON */}
                                                    <button 
                                                        onClick={() => handleDialChange(i, 1)}
                                                        className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-b from-yellow-300 to-amber-500 border-[3px] md:border-4 border-stone-950 shadow-[3px_3px_0_#000] md:shadow-[4px_4px_0_#000] flex items-center justify-center text-stone-950 hover:from-yellow-200 hover:to-amber-400 hover:translate-y-0.5 transition-all rounded-full shrink-0"
                                                    >
                                                        <ChevronRight className="-rotate-90 w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8" strokeWidth={4} />
                                                    </button>
                                                    
                                                    {/* Reel Tube Drum Display */}
                                                    <div className="relative">
                                                        <div className={`w-14 h-20 sm:w-16 sm:h-24 md:w-24 md:h-36 rounded-xl md:rounded-2xl flex items-center justify-center text-3xl sm:text-4xl md:text-7xl font-mono font-black transition-all shadow-[0_5px_10px_rgba(0,0,0,0.5)] md:shadow-[0_10px_20px_rgba(0,0,0,0.5)] select-none border-[3px] md:border-[6px] border-stone-950 ${
                                                            feedback[i] === 'correct' ? 'bg-emerald-600 text-white shadow-[0_0_10px_rgba(16,185,129,0.4)]' :
                                                            feedback[i] === 'near' ? 'bg-amber-500 text-stone-950 shadow-[0_0_10px_rgba(245,158,11,0.4)]' :
                                                            feedback[i] === 'far' ? 'bg-red-600 text-white shadow-[0_0_10px_rgba(239,68,68,0.4)]' :
                                                            'text-stone-300 bg-stone-950'
                                                        }`}>
                                                            {val}
                                                        </div>
                                                        {/* Slot line split shadow */}
                                                        <div className="absolute left-0 right-0 top-1/2 h-1 bg-black/50 pointer-events-none" />
                                                        {/* Drum reflection highlight cover */}
                                                        <div className="absolute inset-x-0 top-0 h-2 sm:h-3 md:h-4 bg-gradient-to-b from-black/60 to-transparent pointer-events-none rounded-t-xl md:rounded-t-2xl" />
                                                        <div className="absolute inset-x-0 bottom-0 h-2 sm:h-3 md:h-4 bg-gradient-to-t from-black/60 to-transparent pointer-events-none rounded-b-xl md:rounded-b-2xl" />
                                                    </div>

                                                    {/* SPIN DOWN BUTTON */}
                                                    <button 
                                                        onClick={() => handleDialChange(i, -1)}
                                                        className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-b from-yellow-300 to-amber-500 border-[3px] md:border-4 border-stone-950 shadow-[3px_3px_0_#000] md:shadow-[4px_4px_0_#000] flex items-center justify-center text-stone-950 hover:from-yellow-200 hover:to-amber-400 hover:translate-y-0.5 transition-all rounded-full shrink-0"
                                                    >
                                                        <ChevronRight className="rotate-90 w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8" strokeWidth={4} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Main Play Handle Button */}
                                        <div className="mt-4 sm:mt-6 shrink-0">
                                            <button 
                                                onClick={handleCrack}
                                                disabled={isOpened || timeLeft !== null}
                                                className={`w-full py-3 sm:py-4 md:py-5 px-2 bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white border-[3px] md:border-4 border-stone-950 shadow-[4px_4px_0_#000] sm:shadow-[6px_6px_0_#000] font-sans font-black uppercase text-sm sm:text-base md:text-xl tracking-wider md:tracking-[0.1em] transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] rounded-xl md:rounded-2xl ${
                                                    isOpened 
                                                    ? 'from-emerald-600 to-teal-500 text-white shadow-[4px_4px_0_#000] sm:shadow-[6px_6px_0_#000]' 
                                                    : timeLeft
                                                    ? 'opacity-50 grayscale cursor-not-allowed shadow-none'
                                                    : ''
                                                }`}
                                            >
                                                {isOpened ? (
                                                    <>
                                                        <UnlockIcon className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 shrink-0" strokeWidth={3} />
                                                        <span>JACKPOT CRACKED!</span>
                                                    </>
                                                ) : timeLeft ? (
                                                    <>
                                                        <Lock className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 shrink-0" strokeWidth={3} />
                                                        <span className="text-xs sm:text-sm md:text-xl leading-tight text-center">RE-LOCKOUT ENGAGED</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 shrink-0" strokeWidth={3} />
                                                        <span className="leading-none text-center">🎰 DEPOSIT BET 🎰</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Right Sidebar - Dealer Betting Log */}
                                    <div className="w-full md:w-80 bg-stone-950 text-stone-200 p-4 sm:p-6 border-t-[4px] md:border-t-0 md:border-l-[6px] border-amber-500/30 flex flex-col justify-between relative z-10 font-mono shrink-0">
                                        <div className="flex-1 flex flex-col min-h-[240px]">
                                            <div className="text-xs font-black uppercase tracking-widest text-yellow-400 mb-4 pb-2 border-b border-yellow-400/20 flex justify-between items-center">
                                                <span>📝 HOUSE BETTING LOG</span>
                                                <span className="text-[10px] text-stone-400 font-mono">TRIES: {guessHistory.length}/3</span>
                                            </div>
                                            
                                            {guessHistory.length === 0 ? (
                                                <div className="flex-1 flex flex-col items-center justify-center text-center p-4 border border-dashed border-stone-800 rounded-xl bg-stone-900/50 text-stone-500">
                                                    <Key size={24} className="mb-2 opacity-60 text-yellow-400" />
                                                    <p className="font-mono text-[10px] uppercase tracking-widest text-yellow-400">BET TICKETS EMPTY</p>
                                                    <p className="text-[9px] mt-1.5 text-stone-400 max-w-[180px] leading-relaxed uppercase">PLACE YOUR FIRST STAKE AND WE'LL RECORD THE REEL ALIGNMENT STATS HERE.</p>
                                                </div>
                                            ) : (
                                                <div className="flex-1 overflow-y-auto max-h-[220px] md:max-h-[280px] space-y-2 decoder-tape-scroll pr-1">
                                                    {guessHistory.map((guess, idx) => (
                                                        <div key={idx} className="bg-stone-900 border border-stone-850 p-2.5 rounded-lg flex items-center justify-between shadow-md">
                                                            <div className="flex flex-col">
                                                                <span className="text-[9px] font-mono text-stone-500 uppercase">ROUND ENTRY #{idx + 1}</span>
                                                                <div className="flex gap-1.5 mt-1 font-black text-base text-white font-mono">
                                                                    {guess.combination.map((num, i) => (
                                                                        <span key={i} className="bg-stone-950 border border-stone-800 w-6.5 h-6.5 flex items-center justify-center rounded-md">
                                                                            {num}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                            
                                                            <div className="flex gap-1">
                                                                {guess.feedback.map((status, i) => {
                                                                    let color = 'bg-red-600 text-white'; 
                                                                    let symbol = '♠';
                                                                    let title = 'COLD';
                                                                    if (status === 'correct') {
                                                                        color = 'bg-emerald-600 text-white';
                                                                        symbol = '♦';
                                                                        title = 'WIN';
                                                                    } else if (status === 'near') {
                                                                        color = 'bg-amber-500 text-stone-950';
                                                                        symbol = '♥';
                                                                        title = 'NEAR';
                                                                    }
                                                                    return (
                                                                        <div key={i} className={`text-[8px] font-black uppercase tracking-tighter px-1 py-0.5 rounded-md flex flex-col items-center justify-center min-w-[28px] ${color} shadow-sm`}>
                                                                            <span>{symbol}</span>
                                                                            <span className="scale-[0.8] font-mono font-black">{title}</span>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
 
                                            {/* Legend Hints Panel */}
                                            <div className="bg-stone-900 border border-stone-850 p-3.5 mb-2 mt-4 space-y-2 rounded-xl">
                                                <div className="text-[10px] font-mono font-black text-yellow-400 uppercase tracking-widest flex items-center gap-1.5">
                                                    <Info size={11} className="text-yellow-400" /> NUMBER LEGEND
                                                </div>
                                                <ul className="text-[9px] space-y-1.5 uppercase tracking-wider font-black text-stone-300">
                                                    <li className="flex items-center gap-2">
                                                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shadow-[0_0_6px_rgba(16,185,129,0.7)]" />
                                                        <span>CORRECT</span>
                                                    </li>
                                                    <li className="flex items-center gap-2">
                                                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block shadow-[0_0_6px_rgba(245,158,11,0.7)]" />
                                                        <span>CLOSE (+/-1)</span>
                                                    </li>
                                                    <li className="flex items-center gap-2">
                                                        <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block shadow-[0_0_6px_rgba(220,38,38,0.7)]" />
                                                        <span>INCORRECT</span>
                                                    </li>
                                                </ul>
                                            </div>
                                        </div>
 
                                        {/* Audio & info */}
                                        <div className="mt-2 pt-4 border-t border-stone-800 flex items-center justify-end gap-2.5 text-xs text-stone-400">
                                            <div className="text-[9px] font-mono font-black text-amber-400 bg-amber-950/40 px-2.5 py-1.5 rounded-lg border border-amber-900/30">
                                                NUMBER RANGE: 0-{selectedBox.difficulty === 'easy' ? 4 : selectedBox.difficulty === 'medium' ? 6 : 9}
                                            </div>
                                        </div>
                                    </div>
 
                                    {/* Jackpot Winner Overlay */}
                                    <AnimatePresence>
                                        {showPrize && (
                                            <motion.div 
                                                initial={{ opacity: 1 }}
                                                className="absolute inset-0 z-50 overflow-hidden rounded-3xl"
                                            >
                                                {/* Actual Prize Content (Hidden under the doors initially) */}
                                                <div className="absolute inset-0 bg-gradient-to-b from-yellow-400 via-amber-300 to-yellow-500 flex flex-col items-center justify-center p-12 text-center text-stone-950">
                                                    {/* Sparkle pattern */}
                                                    <div className="absolute inset-0 opacity-15 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, #000000 2px, transparent 2px)", backgroundSize: "20px 20px" }}></div>
                                                    
                                                    <motion.div
                                                        className="w-36 h-36 bg-stone-950 border-[8px] border-yellow-400 shadow-[12px_12px_0_rgba(0,0,0,0.8)] flex items-center justify-center mb-10 transform rotate-12 rounded-3xl relative z-10"
                                                    >
                                                        <Trophy className="text-yellow-400" size={72} strokeWidth={3} />
                                                    </motion.div>
                                                    
                                                    <h4 className="text-5xl md:text-7xl text-stone-950 font-black uppercase italic mb-4 leading-none tracking-tighter bg-white px-8 py-2 border-4 border-stone-950 transform -rotate-2 font-mono shadow-[6px_6px_0_#000] relative z-10">💥 VAULT UNLOCKED! 💥</h4>
                                                    <div className="text-red-700 font-sans font-black text-3xl md:text-5xl uppercase tracking-tighter mb-4 drop-shadow-[4px_4px_0_white] p-2 leading-tight relative z-10">
                                                        {prize}
                                                    </div>
                                                    <p className="text-stone-950 font-mono text-[10px] uppercase font-black tracking-widest max-w-md mx-auto mb-8 bg-white/45 px-4 py-1.5 border-2 border-dashed border-stone-950 transform rotate-1 relative z-10">
                                                        YOU HAVE CLAIMED THE PRIZE. RETURNING TO VAULT...
                                                    </p>
                                                    
                                                    <button 
                                                        onClick={() => setIsCracking(false)}
                                                        className="px-12 py-5 bg-stone-950 text-yellow-400 font-sans font-black uppercase text-xl tracking-widest border-4 border-yellow-400 shadow-[8px_8px_0_#000] hover:bg-stone-900 hover:scale-105 transition-all rounded-2xl relative z-10"
                                                    >
                                                        COLLECT PRIZE
                                                    </button>
                                                    
                                                    <div className="absolute inset-0 pointer-events-none">
                                                        <div className="absolute top-10 left-10 w-20 h-20 border-[8px] border-red-600 rounded-full"></div>
                                                        <div className="absolute bottom-10 right-10 w-24 h-24 bg-white border-4 border-stone-950 rotate-45"></div>
                                                        <Sparkles className="absolute top-1/2 left-10 text-red-600" size={40} />
                                                    </div>
                                                </div>

                                                {/* Left Door */}
                                                <motion.div
                                                    initial={{ x: 0 }}
                                                    animate={{ x: '-100%' }}
                                                    transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1], delay: 0.6 }}
                                                    className="absolute inset-y-0 left-0 w-1/2 bg-stone-800 z-40 border-r-4 border-stone-950 shadow-[10px_0_30px_rgba(0,0,0,0.9)] flex flex-col items-end justify-center overflow-hidden"
                                                >
                                                    <div className="absolute inset-0 bg-stone-900/5 mix-blend-overlay opacity-60 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '4px 4px' }} />
                                                    <div className="absolute inset-[4px] border-r-0 border border-stone-500/20 rounded-sm pointer-events-none" />
                                                    <div className="w-8 h-full bg-stone-900 border-l-4 border-stone-600/30 flex flex-col justify-between py-12 items-center shadow-inner relative z-10">
                                                        <div className="w-5 h-8 bg-gradient-to-r from-[#202123] to-[#121314] border-2 border-stone-950 rounded-sm shadow-md" />
                                                        <div className="w-5 h-8 bg-gradient-to-r from-[#202123] to-[#121314] border-2 border-stone-950 rounded-sm shadow-md" />
                                                        <div className="w-5 h-8 bg-gradient-to-r from-[#202123] to-[#121314] border-2 border-stone-950 rounded-sm shadow-md" />
                                                    </div>
                                                </motion.div>
                                                
                                                {/* Right Door */}
                                                <motion.div
                                                    initial={{ x: 0 }}
                                                    animate={{ x: '100%' }}
                                                    transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1], delay: 0.6 }}
                                                    className="absolute inset-y-0 right-0 w-1/2 bg-stone-800 z-40 border-l-4 border-stone-950 shadow-[-10px_0_30px_rgba(0,0,0,0.9)] flex flex-col items-start justify-center overflow-hidden"
                                                >
                                                    <div className="absolute inset-0 bg-stone-900/5 mix-blend-overlay opacity-60 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '4px 4px' }} />
                                                    <div className="absolute inset-[4px] border-l-0 border border-stone-500/20 rounded-sm pointer-events-none" />
                                                    <div className="w-8 h-full bg-stone-900 border-r-4 border-stone-600/30 flex flex-col justify-between py-12 items-center shadow-inner relative z-10">
                                                        <div className="w-5 h-5 bg-stone-800 border-2 border-stone-950 rounded-full shadow-inner" />
                                                        <div className="w-5 h-5 bg-stone-800 border-2 border-stone-950 rounded-full shadow-inner" />
                                                        <div className="w-5 h-5 bg-stone-800 border-2 border-stone-950 rounded-full shadow-inner" />
                                                    </div>
                                                </motion.div>

                                                {/* Center Lock Mechanism that breaks apart */}
                                                <motion.div
                                                    initial={{ scale: 1, opacity: 1, rotate: 0 }}
                                                    animate={{ scale: 1.5, opacity: 0, rotate: 90 }}
                                                    transition={{ duration: 0.6, ease: "easeInOut" }}
                                                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-40 h-40 rounded-full border-[8px] border-[#dfba5f] bg-[#0c0d0f] flex items-center justify-center shadow-[0_0_50px_rgba(0,0,0,0.9)]"
                                                >
                                                    <UnlockIcon className="text-[#dfba5f]" size={72} strokeWidth={2.5} />
                                                </motion.div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
 
                {/* Stats Footer - Elegant Casino Playing Card suit Stats */}
                <footer className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 relative z-10">
                    {[
                        { label: 'Total Cracked', value: user.openedVaultBoxIds?.length || 0, color: 'bg-white', text: 'text-stone-950', suit: '♠' },
                        { 
                            label: 'Vault Rank', 
                            value: (user.openedVaultBoxIds?.length || 0) > 5 ? 'GRAND ROYAL' : (user.openedVaultBoxIds?.length || 0) > 2 ? 'HIGH ROLLER' : 'AMATEUR', 
                            color: 'bg-gradient-to-b from-yellow-300 to-amber-500', 
                            text: 'text-stone-950',
                            suit: '♦'
                        },
                        { 
                            label: 'Last Entry', 
                            value: user.lastVaultAttempt ? new Date(user.lastVaultAttempt).toLocaleDateString() : 'NEVER', 
                            color: 'bg-[#ef4444]', 
                            text: 'text-white',
                            suit: '♥'
                        },
                        { 
                            label: 'Available', 
                            value: boxes.filter(b => !isBoxOpenedGlobally(b.id)).length, 
                            color: 'bg-emerald-600', 
                            text: 'text-white',
                            suit: '♣'
                        },
                    ].map((stat, i) => (
                        <div 
                            key={stat.label} 
                            className={`${stat.color} border-[6px] border-stone-950 p-6 shadow-[10px_10px_0_#000] transform ${i % 2 === 0 ? 'rotate-1' : '-rotate-1'} flex flex-col items-center justify-center rounded-2xl relative overflow-hidden`}
                        >
                            {/* Suit Watermark */}
                            <div className="absolute -right-3 -bottom-6 text-7xl font-sans opacity-10 select-none pointer-events-none font-bold">
                                {stat.suit}
                            </div>
                            
                            <div className="text-[10px] font-mono font-black text-stone-950/60 uppercase tracking-[0.2em] mb-2 bg-white/45 px-2 rounded">{stat.label}</div>
                            <div className={`text-xl md:text-3xl ${stat.text} font-sans font-black italic tracking-tighter leading-none`}>{stat.value}</div>
                        </div>
                    ))}
                </footer>
            </div>
        </div>
    );
};
