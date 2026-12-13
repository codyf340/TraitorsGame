import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Crown, Sparkles, Award, Star, Share2, Copy, Check, X, Timer, Calendar, Heart, ShieldCheck } from 'lucide-react';
import { UserProfile, Houseguest, HistoryEntry } from '../types';

interface WinnerPickCelebrationProps {
    user: UserProfile;
    winnerPick: Houseguest;
    history: HistoryEntry[];
    onUpdateUser: (updatedUser: UserProfile) => Promise<any>;
    onClose: () => void;
}

interface ConfettiParticle {
    x: number;
    y: number;
    size: number;
    color: string;
    speedX: number;
    speedY: number;
    rotation: number;
    rotationSpeed: number;
    type: 'circle' | 'square' | 'star' | 'trophy';
}

export const WinnerPickCelebration: React.FC<WinnerPickCelebrationProps> = ({
    user,
    winnerPick,
    history,
    onUpdateUser,
    onClose
}) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [particles, setParticles] = useState<ConfettiParticle[]>([]);
    const [copied, setCopied] = useState(false);
    const [isClaiming, setIsClaiming] = useState(false);
    const [activeTab, setActiveTab] = useState<'certificate' | 'stats' | 'timeline'>('certificate');

    // Check if the user has already claimed the Champion Reward
    const hasClaimedReward = user.badges?.includes('🏆 Winner Picker Champion');

    // Accolades calculations
    const hohWins = winnerPick.hohWins || 0;
    const vetoWins = winnerPick.vetoWins || 0;
    
    // Count weeks the winner survived
    const completedWeeks = new Set((history || []).map(h => h.week));
    let weeksSurvived = 0;
    completedWeeks.forEach(w => {
        const wasEvicted = (history || []).some(h => h.week === w && h.evictedId === winnerPick.id);
        if (!wasEvicted) {
            weeksSurvived++;
        }
    });

    // Generate dynamic timeline from history events
    const winnerEvents = (history || []).filter(h => 
        h.hohId === winnerPick.id || 
        h.hoh2Id === winnerPick.id || 
        h.vetoId === winnerPick.id || 
        h.veto2Id === winnerPick.id || 
        h.replacementId === winnerPick.id ||
        h.nominee1Id === winnerPick.id ||
        h.nominee2Id === winnerPick.id ||
        h.nominee3Id === winnerPick.id ||
        h.seasonWinnerId === winnerPick.id
    ).sort((a, b) => a.week - b.week);

    // Confetti Engine
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let localParticles: ConfettiParticle[] = [];

        const handleResize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', handleResize);
        handleResize();

        // Colors
        const colors = [
            '#FFD166', // yellow
            '#06D6A0', // emerald
            '#E84855', // red
            '#118AB2', // blue
            '#FF006E', // pink
            '#8338EC', // purple
            '#F4A261'  // orange
        ];

        // Create particles helper
        const createBurst = (x: number, y: number, count: number = 80) => {
            for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 8 + 4;
                const typeRand = Math.random();
                let type: 'circle' | 'square' | 'star' | 'trophy' = 'circle';
                if (typeRand > 0.8) {
                    type = 'star';
                } else if (typeRand > 0.5) {
                    type = 'square';
                } else if (typeRand > 0.96) {
                    type = 'trophy';
                }

                localParticles.push({
                    x,
                    y,
                    size: Math.random() * 8 + 6,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    speedX: Math.cos(angle) * speed,
                    speedY: Math.sin(angle) * speed - Math.random() * 4,
                    rotation: Math.random() * 360,
                    rotationSpeed: (Math.random() - 0.5) * 6,
                    type
                });
            }
        };

        // Initial burst on mounting
        createBurst(window.innerWidth / 2, window.innerHeight / 3, 150);

        // Constant trickle from sides
        const addTrickle = () => {
            if (localParticles.length < 250) {
                // Trickle left side
                localParticles.push({
                    x: -20,
                    y: Math.random() * window.innerHeight * 0.5 + window.innerHeight * 0.2,
                    size: Math.random() * 6 + 6,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    speedX: Math.random() * 6 + 4,
                    speedY: -Math.random() * 6 - 3,
                    rotation: Math.random() * 360,
                    rotationSpeed: (Math.random() - 0.5) * 5,
                    type: Math.random() > 0.70 ? 'star' : 'square'
                });
                // Trickle right side
                localParticles.push({
                    x: window.innerWidth + 20,
                    y: Math.random() * window.innerHeight * 0.5 + window.innerHeight * 0.2,
                    size: Math.random() * 6 + 6,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    speedX: -Math.random() * 6 - 4,
                    speedY: -Math.random() * 6 - 3,
                    rotation: Math.random() * 360,
                    rotationSpeed: (Math.random() - 0.5) * 5,
                    type: Math.random() > 0.70 ? 'star' : 'square'
                });
            }
        };

        const render = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            addTrickle();

            localParticles.forEach((p, index) => {
                p.x += p.speedX;
                p.y += p.speedY;
                p.speedY += 0.15; // Gravity
                p.speedX *= 0.99; // Drag
                p.rotation += p.rotationSpeed;

                // Render each particle
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;

                if (p.type === 'circle') {
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                    ctx.fill();
                } else if (p.type === 'square') {
                    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
                } else if (p.type === 'star') {
                    // Draw Star
                    ctx.beginPath();
                    for (let i = 0; i < 5; i++) {
                        ctx.lineTo(
                            Math.cos(((18 + i * 72) * Math.PI) / 180) * p.size,
                            Math.sin(((18 + i * 72) * Math.PI) / 180) * p.size
                        );
                        ctx.lineTo(
                            Math.cos(((54 + i * 72) * Math.PI) / 180) * (p.size / 2.5),
                            Math.sin(((54 + i * 72) * Math.PI) / 180) * (p.size / 2.5)
                        );
                    }
                    ctx.closePath();
                    ctx.fill();
                } else if (p.type === 'trophy') {
                    // Simple trophy emoji drawing
                    ctx.font = '16px serif';
                    ctx.fillText('🏆', -8, 8);
                }

                ctx.restore();

                // Remove offscreen particles
                if (p.y > canvas.height + 20 || p.x < -40 || p.x > canvas.width + 40) {
                    localParticles.splice(index, 1);
                }
            });

            animationFrameId = requestAnimationFrame(render);
        };

        render();

        // Clicking anywhere on background fires extra bursts
        const handleCanvasClick = (e: MouseEvent) => {
            createBurst(e.clientX, e.clientY, 40);
        };
        window.addEventListener('click', handleCanvasClick);

        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('click', handleCanvasClick);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    // Reward claiming
    const handleClaimReward = async () => {
        if (hasClaimedReward || isClaiming) return;
        setIsClaiming(true);

        const currentBadges = user.badges || [];
        const updatedBadges = [...currentBadges];
        if (!updatedBadges.includes('🏆 Winner Picker Champion')) {
            updatedBadges.push('🏆 Winner Picker Champion');
        }

        const updatedUser = {
            ...user,
            badges: updatedBadges
        };

        try {
            await onUpdateUser(updatedUser);
            // Extra celebratory burst!
            const canvas = canvasRef.current;
            if (canvas) {
                const triggerCustomBurst = (window as any).triggerCustomBurst;
                if (triggerCustomBurst) triggerCustomBurst();
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsClaiming(false);
        }
    };

    // Social copy
    const copyBragText = () => {
        const text = `🏆 I CALLED IT! My pick was ${winnerPick.name.toUpperCase()} — and they just won the Traitors USA Season 4 Pool! 👑`;
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#030b17]/90 flex items-center justify-center p-3 sm:p-6 select-none md:select-text">
            {/* Particle Canvas for absolute glorious backdrop animation */}
            <canvas 
                ref={canvasRef} 
                className="absolute inset-0 z-0 pointer-events-auto cursor-pointer"
            />

            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.15)_0%,transparent_70%)] pointer-events-none z-0"></div>

            <motion.div 
                initial={{ scale: 0.9, y: 30, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.9, y: 30, opacity: 0 }}
                transition={{ type: 'spring', damping: 15 }}
                className="relative z-10 w-full max-w-3xl bg-[#f2efe6] border-[6px] border-[#030b17] shadow-[12px_12px_0_#030b17] flex flex-col md:grid md:grid-cols-12 min-h-[500px] overflow-hidden"
            >
                {/* Visual Half-tone styling overlay */}
                <div className="absolute inset-0 opacity-[0.05] pointer-events-none z-0" style={{ backgroundImage: "radial-gradient(circle, #030b17 2px, transparent 2px)", backgroundSize: "16px 16px" }}></div>

                {/* Left Panel: Graphic & Big Badge (Neo-Brutalist Side panel) */}
                <div className="md:col-span-5 bg-[#eab308] border-b-[6px] md:border-b-0 md:border-r-[6px] border-[#030b17] p-6 flex flex-col items-center justify-between relative z-10 text-center select-none overflow-hidden">
                    <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(3,11,23,0.06)_10px,rgba(3,11,23,0.06)_20px)] pointer-events-none"></div>
                    <div className="absolute inset-0 bg-[#030b17] opacity-[0.03] mix-blend-overlay" style={{ clipPath: "polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)" }}></div>

                    {/* Banner Headline */}
                    <div className="w-full relative py-1 bg-[#030b17] border-[3px] border-[#030b17] shadow-[3px_3px_0_#f8fafc] transform -rotate-2">
                        <span className="text-[10px] sm:text-xs font-black text-white uppercase tracking-[0.2em] flex items-center justify-center gap-1.5"><Crown size={12} className="text-[#eab308] fill-[#eab308]" /> PROPHET DETECTED</span>
                    </div>

                    {/* Golden Starburst Photo Shield */}
                    <div className="my-6 relative flex items-center justify-center w-full">
                        <div className="absolute w-44 h-44 bg-[#030b17] starburst rounded-none border-[4px] border-[#030b17] shadow-[4px_4px_0_#b91c1c] animate-[spin_40s_linear_infinite] before:content-[''] before:absolute before:inset-0 before:border-[3px] before:border-[#030b17] before:starburst"></div>
                        <div className="absolute w-36 h-36 bg-[#FFD166] rounded-full border-[4px] border-[#030b17] flex items-center justify-center animate-pulse"></div>
                        
                        <div className="relative z-10">
                            <img 
                                src={winnerPick.imageUrl} 
                                className="w-28 h-28 object-cover border-[4px] border-[#030b17] hover:rotate-3 transition-transform duration-300 shadow-[6px_6px_0_#030b17] aspect-square bg-stone-300"
                                alt={winnerPick.name} 
                            />
                            {/* Giant Crown overlay */}
                            <div className="absolute -top-7 -right-4 bg-[#f8fafc] p-2 border-[3px] border-[#030b17] shadow-[3px_3px_0_#030b17] rounded-none transform rotate-12 flex items-center justify-center">
                                <Crown size={22} className="text-[#eab308] fill-[#eab308] stroke-[#030b17] stroke-[2.5]" />
                            </div>
                        </div>
                    </div>

                    {/* Pick Details */}
                    <div className="space-y-1.5 w-full relative z-20">
                        <h3 className="font-sans font-black text-2xl uppercase tracking-tighter text-[#030b17] italic leading-none truncate pr-1">
                            {winnerPick.name}
                        </h3>
                        <p className="text-[9px] font-sans font-black uppercase text-amber-950 tracking-[0.2em] bg-white/40 px-3 py-1 border-[2.5px] border-[#030b17] inline-block shadow-[2px_2px_0_#030b17]">
                            YOUR GRAND CHAMPION PICK
                        </p>
                    </div>

                    {/* Seal / Emblem */}
                    <div className="mt-6 flex items-center gap-3 bg-white border-[3px] border-[#030b17] p-3 shadow-[4px_4px_0_#030b17] w-full transform rotate-1 justify-center">
                        <Trophy size={20} className="text-[#eab308] fill-[#eab308] stroke-[2.5] stroke-[#030b17] animate-bounce" />
                        <div className="text-left leading-none">
                            <span className="block text-[8px] font-black text-[#030b17]/40 uppercase tracking-widest">VERIFIED SUCCESS</span>
                            <span className="block text-xs font-black text-[#030b17] uppercase tracking-wider">SEASON CHAMPION</span>
                        </div>
                    </div>
                </div>

                {/* Right Panel: Tabbed Information Area */}
                <div className="md:col-span-7 p-6 flex flex-col justify-between relative z-10 bg-[#f2efe6]">
                    
                    {/* Upper Row: Title, Tab Headers, and Dismiss Icon */}
                    <div>
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="font-sans font-black text-3xl text-[#030b17] uppercase tracking-tighter leading-none m-0">
                                    THE <span className="text-[#b91c1c]">CHAMPION</span> DESK
                                </h2>
                                <p className="text-[10px] font-sans font-black uppercase text-stone-500 tracking-widest mt-1">
                                    COMPILED ANALYSIS OF YOUR MASTER PREDICTION
                                </p>
                            </div>
                            <button 
                                onClick={onClose}
                                className="h-9 w-9 bg-white border-[3px] border-[#030b17] shadow-[2px_2px_0_#030b17] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all flex items-center justify-center shrink-0"
                            >
                                <X size={18} strokeWidth={3} className="text-[#030b17]" />
                            </button>
                        </div>

                        {/* Contemporary Tab Navigation */}
                        <div className="flex border-b-[3px] border-[#030b17] overflow-x-auto scrollbar-hide mb-4">
                            {[
                                { id: 'certificate', label: 'CERTIFICATE' },
                                { id: 'stats', label: 'CHAMP STATS' },
                                { id: 'timeline', label: 'VICTORY ROAD' }
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`px-4 py-2 font-sans font-black text-xs uppercase tracking-wider transition-colors border-t-[3px] border-l-[3px] border-r-[3px] border-[#030b17] -mb-[3px] relative z-10 ${
                                        activeTab === tab.id 
                                            ? 'bg-white text-[#b91c1c] border-b-[3px] border-b-white py-2.5 rounded-t-sm' 
                                            : 'bg-stone-200/50 text-[#030b17]/50 hover:bg-stone-200 transition-all hover:text-[#030b17]'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* Tab Content Display */}
                        <div className="min-h-[220px]">
                            <AnimatePresence mode="wait">
                                {activeTab === 'certificate' && (
                                    <motion.div
                                        key="cert-tab"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="space-y-4"
                                    >
                                        <div className="bg-white border-[3px] border-[#030b17] p-4 shadow-[4px_4px_0_#94a3b8] relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-1 bg-[#06D6A0] border-l-[3px] border-b-[3px] border-[#030b17] text-[8px] font-black text-[#030b17]">
                                                OFFICIAL
                                            </div>
                                            <div className="space-y-2 border-2 border-dashed border-stone-200 p-3">
                                                <h4 className="text-center font-serif text-base font-bold italic text-stone-800">
                                                    Official Prediction Certificate
                                                </h4>
                                                
                                                <div className="py-2 text-center text-xs space-y-2 leading-relaxed text-stone-700">
                                                    <p>This document certifies that</p>
                                                    <p className="text-lg font-black uppercase text-[#030b17] tracking-wider border-b-2 border-stone-800 border-dotted pb-1 inline-block px-4">
                                                        {user.username || 'SUPERFAN'}
                                                    </p>
                                                    <p>successfully locked in and predicted</p>
                                                    <p className="text-base font-black uppercase text-[#b91c1c]">{winnerPick.name}</p>
                                                    <p>as the winner of the Traitors USA Season 4 Pool!</p>
                                                </div>
                                            </div>
                                        </div>

                                        <p className="text-xs text-stone-600 font-medium italic mt-2 text-center">
                                            "You called the winner and claimed the crown."
                                        </p>
                                    </motion.div>
                                )}

                                {activeTab === 'stats' && (
                                    <motion.div
                                        key="stats-tab"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="grid grid-cols-2 gap-3"
                                    >
                                        {[
                                            { label: 'SHIELD WINS', val: hohWins, color: 'bg-[#FFD166]/20 border-amber-500', text: 'text-amber-800', badge: <Award size={18} /> },
                                            { label: 'SAVE WINS', val: vetoWins, color: 'bg-emerald-500/20 border-emerald-500', text: 'text-emerald-800', badge: <Trophy size={18} /> },
                                            { label: 'WEEKS SURVIVED', val: `${weeksSurvived} Weeks`, color: 'bg-blue-500/20 border-blue-500', text: 'text-blue-800', badge: <ShieldCheck size={18} /> },
                                            { label: 'POOL STATUS', val: 'Champion', color: 'bg-rose-500/20 border-rose-500', text: 'text-rose-800', badge: <Star size={18} /> }
                                        ].map((stat, idx) => (
                                            <div key={idx} className={`border-[3px] border-[#030b17] p-3 rounded-none flex items-center gap-3 bg-white hover:shadow-[3px_3px_0_#030b17] transition-all`}>
                                                <div className={`p-2 border-2 border-[#030b17] ${stat.color} text-[#030b17] shadow-[2px_2px_0_#030b17]`}>
                                                    {stat.badge}
                                                </div>
                                                <div className="leading-tight">
                                                    <span className="block text-[8px] font-black text-stone-400 uppercase tracking-widest">{stat.label}</span>
                                                    <span className={`block text-base font-black ${stat.text}`}>{stat.val}</span>
                                                </div>
                                            </div>
                                        ))}

                                        <div className="col-span-2 bg-[#030b17] text-white p-3 border-[3px] border-[#030b17] flex justify-between items-center shadow-[3px_3px_0_#eab308]">
                                            <div className="flex items-center gap-2">
                                                <Sparkles className="text-[#eab308] fill-[#eab308]" size={16} />
                                                <span className="text-[10px] font-black tracking-widest uppercase">ACCUMULATION POWER</span>
                                            </div>
                                            <span className="font-mono text-base font-bold bg-white/10 px-2.5 py-0.5 rounded-sm">
                                                +{hohWins * 100 + vetoWins * 100 + weeksSurvived * 50} pts contribution
                                            </span>
                                        </div>
                                    </motion.div>
                                )}

                                {activeTab === 'timeline' && (
                                    <motion.div
                                        key="timeline-tab"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="space-y-2 max-h-[220px] overflow-y-auto pr-1 select-text scrollbar-thin scrollbar-thumb-stone-400"
                                    >
                                        {winnerEvents.length === 0 ? (
                                            <div className="text-center py-10 text-stone-500 text-xs font-semibold uppercase">
                                                No historic events logged yet. Weekly archives are building...
                                            </div>
                                        ) : (
                                            <div className="relative border-l-[3px] border-[#030b17] ml-4 pl-4 py-2 space-y-4">
                                                {winnerEvents.map((evt, idx) => {
                                                    const isHoh = evt.hohId === winnerPick.id || evt.hoh2Id === winnerPick.id;
                                                    const isVeto = evt.vetoId === winnerPick.id || evt.veto2Id === winnerPick.id;
                                                    const isWinner = evt.seasonWinnerId === winnerPick.id;
                                                    
                                                    let highlightColor = 'bg-[#E84855] text-white';
                                                    let title = 'AT THE ROUND TABLE';
                                                    
                                                    if (isWinner) {
                                                        highlightColor = 'bg-[#06D6A0] text-[#030b17]';
                                                        title = 'SEASON WINNER!';
                                                    } else if (isHoh) {
                                                        highlightColor = 'bg-[#FFD166] text-[#030b17]';
                                                        title = 'SHIELD WINNER';
                                                    } else if (isVeto) {
                                                        highlightColor = 'bg-blue-500 text-white';
                                                        title = 'SAVE / TWIST WINNER';
                                                    }

                                                    return (
                                                        <div key={idx} className="relative group/item">
                                                            {/* Node dot */}
                                                            <div className="absolute -left-[27px] top-1 w-4.5 h-4.5 rounded-full border-[3px] border-[#030b17] bg-white group-hover/item:bg-[#eab308] transition-colors flex items-center justify-center">
                                                                <div className="w-1.5 h-1.5 bg-[#030b17] rounded-full"></div>
                                                            </div>
                                                            <div className="bg-white border-[2.5px] border-[#030b17] p-2.5 shadow-[2px_2px_0_#030b17] group-hover/item:translate-x-0.5 transition-transform">
                                                                <div className="flex justify-between items-center gap-2 mb-1">
                                                                    <span className="text-[10px] font-black text-stone-400 uppercase">Week {evt.week}</span>
                                                                    <span className={`text-[9px] font-black px-1.5 py-0.5 border-[1.5px] border-[#030b17] ${highlightColor}`}>
                                                                        {title}
                                                                    </span>
                                                                </div>
                                                                <p className="text-xs text-stone-700 font-bold leading-tight">
                                                                    {evt.summary || `${winnerPick.name} proved their worth and survived another intensive eviction segment.`}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Lower Section: Action Button and Social Bragging */}
                    <div className="mt-8 space-y-3 shrink-0">
                        {/* Claim Button */}
                        {!hasClaimedReward ? (
                            <button
                                onClick={handleClaimReward}
                                disabled={isClaiming}
                                className="w-full relative group bg-[#06D6A0] border-[4px] border-[#030b17] text-[#030b17] font-sans font-black uppercase text-sm tracking-[0.2em] py-3 shadow-[4px_4px_0_#030b17] hover:-translate-y-1 hover:shadow-[6px_6px_0_#030b17] active:translate-y-1 active:translate-x-1 active:shadow-none transition-all flex items-center justify-center gap-2.5 select-none"
                            >
                                <Sparkles className="animate-spin text-[#030b17]" size={20} style={{ animationDuration: '4s' }} />
                                <span>{isClaiming ? 'RECORDING SUCCESS...' : 'CLAIM CHAMPION BADGE'}</span>
                                <Sparkles className="animate-pulse text-[#030b17] hidden sm:block" size={20} />
                            </button>
                        ) : (
                            <div className="w-full bg-[#3c4a5c]/20 text-[#334155] border-[3px] border-[#334155] font-sans font-black uppercase text-xs tracking-widest py-3 flex items-center justify-center gap-2 select-all relative overflow-hidden">
                                <Check size={16} strokeWidth={3.5} className="text-[#334155]" />
                                <span>CHAMPION REWARDS CLAIMED SUCCESSFULLY</span>
                            </div>
                        )}

                        {/* Social Brag & Print Buttons */}
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={copyBragText}
                                className="bg-white hover:bg-stone-50 text-[#030b17] font-sans font-black uppercase text-[10px] sm:text-xs tracking-widest py-2.5 border-[3px] border-[#030b17] shadow-[2.5px_2.5px_0_#030b17] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2"
                            >
                                {copied ? (
                                    <>
                                        <Check size={14} strokeWidth={3} className="text-green-600" />
                                        <span>COPIED BRAG!</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy size={14} strokeWidth={2.5} />
                                        <span>BRAG ON CHAT</span>
                                    </>
                                )}
                            </button>
                            <button
                                onClick={onClose}
                                className="bg-[#E84855] text-white font-sans font-black uppercase text-[10px] sm:text-xs tracking-widest py-2.5 border-[3px] border-[#030b17] shadow-[2.5px_2.5px_0_#030b17] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center"
                            >
                                CLOSE CEREMONY
                            </button>
                        </div>
                    </div>
                </div>

            </motion.div>
        </div>
    );
};
