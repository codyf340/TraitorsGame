import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, AlertCircle } from 'lucide-react';

interface EndlessRunnerGameProps {
    onComplete: (score: number) => void;
}

export const EndlessRunnerGame: React.FC<EndlessRunnerGameProps> = ({ onComplete }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameOver'>('idle');
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(0);
    
    // Game constants
    const LANES = [-1, 0, 1]; // Left, Center, Right
    const LANE_WIDTH = 100;
    const PLAYER_Y = 350;
    const SPAWN_INTERVAL = 1500; // ms
    const INITIAL_SPEED = 5;
    const SPEED_INCREMENT = 0.001;

    // Game variables (refs to avoid re-renders)
    const playerLane = useRef(0);
    const targetLane = useRef(0);
    const obstacles = useRef<{ x: number, y: number, lane: number, type: 'stump' | 'capsule' }[]>([]);
    const lastSpawnTime = useRef(0);
    const speed = useRef(INITIAL_SPEED);
    const frameId = useRef<number | null>(null);
    const scoreRef = useRef(0);

    const startGame = () => {
        setScore(0);
        scoreRef.current = 0;
        playerLane.current = 0;
        targetLane.current = 0;
        obstacles.current = [];
        lastSpawnTime.current = Date.now();
        speed.current = INITIAL_SPEED;
        setGameState('playing');
    };

    const handleKeyDown = (e: KeyboardEvent) => {
        if (gameState !== 'playing') return;
        if (e.key === 'ArrowLeft') {
            targetLane.current = Math.max(-1, targetLane.current - 1);
        } else if (e.key === 'ArrowRight') {
            targetLane.current = Math.min(1, targetLane.current + 1);
        }
    };

    // Touch/Swipe handling
    const touchStart = useRef<{ x: number, y: number } | null>(null);
    const handleTouchStart = (e: React.TouchEvent) => {
        touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (!touchStart.current || gameState !== 'playing') return;
        const dx = e.changedTouches[0].clientX - touchStart.current.x;
        const dy = e.changedTouches[0].clientY - touchStart.current.y;
        
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 30) {
            if (dx < 0) {
                targetLane.current = Math.max(-1, targetLane.current - 1);
            } else {
                targetLane.current = Math.min(1, targetLane.current + 1);
            }
        }
        touchStart.current = null;
    };

    const gameLoop = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Update
        // Smooth lane transition
        playerLane.current += (targetLane.current - playerLane.current) * 0.2;

        // Spawn obstacles
        const now = Date.now();
        if (now - lastSpawnTime.current > SPAWN_INTERVAL / (speed.current / INITIAL_SPEED)) {
            const lane = LANES[Math.floor(Math.random() * LANES.length)];
            const type = Math.random() > 0.5 ? 'stump' : 'capsule';
            obstacles.current.push({ x: lane * LANE_WIDTH, y: -100, lane, type });
            lastSpawnTime.current = now;
        }

        // Move obstacles and check collisions
        speed.current += SPEED_INCREMENT;
        scoreRef.current += speed.current / 10;
        setScore(Math.floor(scoreRef.current));

        for (let i = obstacles.current.length - 1; i >= 0; i--) {
            const obs = obstacles.current[i];
            obs.y += speed.current;

            // Collision check
            if (obs.y > PLAYER_Y - 40 && obs.y < PLAYER_Y + 40) {
                if (Math.abs(obs.lane - playerLane.current) < 0.5) {
                    setGameState('gameOver');
                    setHighScore(prev => Math.max(prev, Math.floor(scoreRef.current)));
                    return;
                }
            }

            if (obs.y > canvas.height + 100) {
                obstacles.current.splice(i, 1);
            }
        }

        // Draw
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw Sky
        const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height / 2);
        skyGradient.addColorStop(0, '#87CEEB');
        skyGradient.addColorStop(1, '#E0F6FF');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height / 2);

        // Draw Ground/Track
        ctx.fillStyle = '#2D5A27'; // Dark green
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2 - 50, canvas.height / 2);
        ctx.lineTo(canvas.width / 2 + 50, canvas.height / 2);
        ctx.lineTo(canvas.width, canvas.height);
        ctx.lineTo(0, canvas.height);
        ctx.closePath();
        ctx.fill();

        // Draw Lanes
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 2;
        
        // Lane 1 divider
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2 - 16, canvas.height / 2);
        ctx.lineTo(canvas.width / 3, canvas.height);
        ctx.stroke();

        // Lane 2 divider
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2 + 16, canvas.height / 2);
        ctx.lineTo(canvas.width * 2 / 3, canvas.height);
        ctx.stroke();

        // Draw Clouds (Simple)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        const drawCloud = (x: number, y: number, s: number) => {
            ctx.beginPath();
            ctx.arc(x, y, 20 * s, 0, Math.PI * 2);
            ctx.arc(x + 20 * s, y - 10 * s, 25 * s, 0, Math.PI * 2);
            ctx.arc(x + 45 * s, y, 20 * s, 0, Math.PI * 2);
            ctx.fill();
        };
        drawCloud(100, 80, 1);
        drawCloud(300, 120, 1.2);

        // Draw Obstacles with perspective
        obstacles.current.forEach(obs => {
            const progress = (obs.y + 100) / (canvas.height + 100);
            const scale = 0.2 + progress * 1.5;
            const screenX = canvas.width / 2 + (obs.lane * progress * canvas.width / 2);
            const screenY = canvas.height / 2 + progress * (canvas.height / 2);

            ctx.save();
            ctx.translate(screenX, screenY);
            ctx.scale(scale, scale);

            if (obs.type === 'stump') {
                // Draw stump
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(-20, -30, 40, 30);
                ctx.fillStyle = '#8D6E63';
                ctx.beginPath();
                ctx.ellipse(0, -30, 20, 10, 0, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // Draw capsule
                ctx.fillStyle = '#FFD600';
                ctx.beginPath();
                ctx.roundRect(-10, -40, 20, 40, 10);
                ctx.fill();
            }
            ctx.restore();
        });

        // Draw Player (Cow/Bull)
        const playerProgress = (PLAYER_Y + 100) / (canvas.height + 100);
        const playerX = canvas.width / 2 + (playerLane.current * playerProgress * canvas.width / 2);
        const playerY = canvas.height / 2 + playerProgress * (canvas.height / 2);
        const playerScale = 0.2 + playerProgress * 1.5;

        ctx.save();
        ctx.translate(playerX, playerY);
        ctx.scale(playerScale, playerScale);
        
        // Simple Cow Body
        ctx.fillStyle = '#4E342E';
        ctx.beginPath();
        ctx.ellipse(0, -20, 30, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Head
        ctx.fillStyle = '#3E2723';
        ctx.beginPath();
        ctx.arc(0, -40, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // Snout
        ctx.fillStyle = '#D7CCC8';
        ctx.beginPath();
        ctx.ellipse(0, -35, 10, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(-4, -42, 3, 0, Math.PI * 2);
        ctx.arc(4, -42, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(-4, -42, 1.5, 0, Math.PI * 2);
        ctx.arc(4, -42, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Horns
        ctx.strokeStyle = '#F5F5F5';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-10, -50);
        ctx.quadraticCurveTo(-15, -60, -20, -55);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(10, -50);
        ctx.quadraticCurveTo(15, -60, 20, -55);
        ctx.stroke();

        ctx.restore();

        frameId.current = requestAnimationFrame(gameLoop);
    };

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [gameState]);

    useEffect(() => {
        if (gameState === 'playing') {
            frameId.current = requestAnimationFrame(gameLoop);
        }
        return () => {
            if (frameId.current) {
                cancelAnimationFrame(frameId.current);
                frameId.current = null;
            }
        };
    }, [gameState]);

    return (
        <div className="relative w-full max-w-md mx-auto aspect-[9/16] bg-stone-900 rounded-3xl overflow-hidden shadow-2xl border-4 border-white/10">
            <canvas 
                ref={canvasRef}
                width={400}
                height={711}
                className="w-full h-full touch-none"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            />

            {/* UI Overlays */}
            <div className="absolute top-8 left-0 right-0 flex justify-between px-8 pointer-events-none">
                <div className="bg-black/40 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10">
                    <p className="text-[10px] text-white/60 uppercase font-black tracking-widest">Score</p>
                    <p className="text-2xl font-black text-white tabular-nums tracking-tighter">{score}</p>
                </div>
                <div className="bg-black/40 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 text-right">
                    <p className="text-[10px] text-white/60 uppercase font-black tracking-widest">Best</p>
                    <p className="text-2xl font-black text-amber-500 tabular-nums tracking-tighter">{highScore}</p>
                </div>
            </div>

            <AnimatePresence>
                {gameState === 'idle' && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center"
                    >
                        <div className="w-24 h-24 bg-amber-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-amber-500/20">
                            <Trophy size={48} className="text-black" />
                        </div>
                        <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-2 italic">Bull Run</h2>
                        <p className="text-white/60 text-sm mb-8 font-bold uppercase tracking-widest">Dodge obstacles and survive as long as possible!</p>
                        <button 
                            onClick={startGame}
                            className="bg-white text-black font-black px-12 py-4 rounded-2xl uppercase tracking-[0.2em] hover:scale-105 active:scale-95 transition-all shadow-xl"
                        >
                            Start Game
                        </button>
                        <p className="mt-8 text-white/40 text-[10px] font-black uppercase tracking-widest">Swipe or use Arrow Keys to move</p>
                    </motion.div>
                )}

                {gameState === 'playing' && score < 100 && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute bottom-12 left-0 right-0 text-center pointer-events-none"
                    >
                        <p className="text-white font-black uppercase tracking-[0.3em] text-sm animate-pulse drop-shadow-lg">Swipe to Dodge</p>
                    </motion.div>
                )}

                {gameState === 'gameOver' && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute inset-0 bg-red-950/80 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center"
                    >
                        <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-red-500/20">
                            <AlertCircle size={40} className="text-white" />
                        </div>
                        <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-2 italic">Crashed!</h2>
                        <p className="text-red-200/60 text-sm mb-8 font-bold uppercase tracking-widest">Final Score: {score}</p>
                        
                        <div className="flex flex-col gap-4 w-full max-w-[200px]">
                            <button 
                                onClick={startGame}
                                className="bg-white text-black font-black py-4 rounded-2xl uppercase tracking-[0.2em] hover:scale-105 active:scale-95 transition-all shadow-xl"
                            >
                                Try Again
                            </button>
                            <button 
                                onClick={() => onComplete(score)}
                                className="bg-red-600 text-white font-black py-4 rounded-2xl uppercase tracking-[0.2em] hover:scale-105 active:scale-95 transition-all shadow-xl"
                            >
                                Finish
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
