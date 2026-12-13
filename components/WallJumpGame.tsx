import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, AlertCircle, Zap } from 'lucide-react';

interface WallJumpGameProps {
    onComplete: (score: number) => void;
}

export const WallJumpGame: React.FC<WallJumpGameProps> = ({ onComplete }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameOver'>('idle');
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(0);
    
    // Game constants
    const WALL_WIDTH = 40;
    const PLAYER_SIZE = 30;
    const JUMP_SPEED = 15;
    const GRAVITY = 0.8;
    const OBSTACLE_SPAWN_RATE = 1500; // ms
    const INITIAL_SPEED = 4;
    const SPEED_INCREMENT = 0.0005;

    // Game variables
    const player = useRef({
        x: WALL_WIDTH + PLAYER_SIZE / 2,
        y: 0,
        side: 'left' as 'left' | 'right',
        isJumping: false,
        vx: 0,
        vy: 0
    });
    const obstacles = useRef<{ y: number, side: 'left' | 'right', width: number, height: number }[]>([]);
    const lastSpawnTime = useRef(0);
    const speed = useRef(INITIAL_SPEED);
    const frameId = useRef<number | null>(null);
    const scoreRef = useRef(0);

    const startGame = () => {
        setScore(0);
        scoreRef.current = 0;
        player.current = {
            x: WALL_WIDTH + PLAYER_SIZE / 2,
            y: 400,
            side: 'left',
            isJumping: false,
            vx: 0,
            vy: 0
        };
        obstacles.current = [];
        lastSpawnTime.current = Date.now();
        speed.current = INITIAL_SPEED;
        setGameState('playing');
    };

    const handleAction = () => {
        if (gameState !== 'playing') return;
        if (player.current.isJumping) return;

        player.current.isJumping = true;
        if (player.current.side === 'left') {
            player.current.vx = JUMP_SPEED;
        } else {
            player.current.vx = -JUMP_SPEED;
        }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.code === 'Space' || e.code === 'ArrowUp') {
            handleAction();
        }
    };

    const gameLoop = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Update
        speed.current += SPEED_INCREMENT;
        scoreRef.current += speed.current / 10;
        setScore(Math.floor(scoreRef.current));

        // Player physics
        if (player.current.isJumping) {
            player.current.x += player.current.vx;
            
            // Check wall collision
            if (player.current.side === 'left' && player.current.x >= canvas.width - WALL_WIDTH - PLAYER_SIZE / 2) {
                player.current.x = canvas.width - WALL_WIDTH - PLAYER_SIZE / 2;
                player.current.side = 'right';
                player.current.isJumping = false;
                player.current.vx = 0;
            } else if (player.current.side === 'right' && player.current.x <= WALL_WIDTH + PLAYER_SIZE / 2) {
                player.current.x = WALL_WIDTH + PLAYER_SIZE / 2;
                player.current.side = 'left';
                player.current.isJumping = false;
                player.current.vx = 0;
            }
        }

        // Spawn obstacles
        const now = Date.now();
        if (now - lastSpawnTime.current > OBSTACLE_SPAWN_RATE / (speed.current / INITIAL_SPEED)) {
            const side = Math.random() > 0.5 ? 'left' : 'right';
            obstacles.current.push({
                y: -50,
                side,
                width: 60,
                height: 30
            });
            lastSpawnTime.current = now;
        }

        // Move obstacles and check collisions
        for (let i = obstacles.current.length - 1; i >= 0; i--) {
            const obs = obstacles.current[i];
            obs.y += speed.current;

            // Collision check
            const obsX = obs.side === 'left' ? 0 : canvas.width - obs.width;
            if (
                player.current.x + PLAYER_SIZE / 2 > obsX &&
                player.current.x - PLAYER_SIZE / 2 < obsX + obs.width &&
                player.current.y + PLAYER_SIZE / 2 > obs.y &&
                player.current.y - PLAYER_SIZE / 2 < obs.y + obs.height
            ) {
                setGameState('gameOver');
                setHighScore(prev => Math.max(prev, Math.floor(scoreRef.current)));
                return;
            }

            if (obs.y > canvas.height + 50) {
                obstacles.current.splice(i, 1);
            }
        }

        // Draw
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Background
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Walls
        ctx.fillStyle = '#44403c';
        ctx.fillRect(0, 0, WALL_WIDTH, canvas.height);
        ctx.fillRect(canvas.width - WALL_WIDTH, 0, WALL_WIDTH, canvas.height);

        // Obstacles
        ctx.fillStyle = '#ef4444';
        obstacles.current.forEach(obs => {
            const x = obs.side === 'left' ? 0 : canvas.width - obs.width;
            ctx.beginPath();
            if (obs.side === 'left') {
                ctx.moveTo(0, obs.y);
                ctx.lineTo(obs.width, obs.y + obs.height / 2);
                ctx.lineTo(0, obs.y + obs.height);
            } else {
                ctx.moveTo(canvas.width, obs.y);
                ctx.lineTo(canvas.width - obs.width, obs.y + obs.height / 2);
                ctx.lineTo(canvas.width, obs.y + obs.height);
            }
            ctx.fill();
        });

        // Player
        ctx.save();
        ctx.translate(player.current.x, player.current.y);
        if (player.current.isJumping) {
            ctx.rotate(Date.now() / 100);
        }
        
        // Draw Player (Houseguest head)
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(0, 0, PLAYER_SIZE / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Face
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(-5, -5, 3, 0, Math.PI * 2);
        ctx.arc(5, -5, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(-5, -5, 1.5, 0, Math.PI * 2);
        ctx.arc(5, -5, 1.5, 0, Math.PI * 2);
        ctx.fill();
        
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
                onClick={handleAction}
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
                            <Zap size={48} className="text-black" />
                        </div>
                        <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-2 italic">Wall Jump</h2>
                        <p className="text-white/60 text-sm mb-8 font-bold uppercase tracking-widest">Tap to jump between walls and avoid spikes!</p>
                        <button 
                            onClick={startGame}
                            className="bg-white text-black font-black px-12 py-4 rounded-2xl uppercase tracking-[0.2em] hover:scale-105 active:scale-95 transition-all shadow-xl"
                        >
                            Start Game
                        </button>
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
                        <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-2 italic">Ouch!</h2>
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
