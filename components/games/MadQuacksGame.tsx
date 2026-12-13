import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { Trophy, Clock, Play, RotateCcw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

interface MadQuacksGameProps {
    onComplete: (score: number) => void;
    isTestMode?: boolean;
}

const GRID_SIZE = 32;
const COLS = 13;
const ROWS = 13;
const GAME_WIDTH = COLS * GRID_SIZE;
const GAME_HEIGHT = ROWS * GRID_SIZE;

// Entity types
type Entity = {
    x: number;
    y: number;
    width: number;
    height: number;
    speed: number;
    type: 'car' | 'truck' | 'log' | 'barrel';
    direction: 1 | -1;
};

export const MadQuacksGame: React.FC<MadQuacksGameProps> = ({ onComplete, isTestMode }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover' | 'won'>('start');
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(45);
    const [lives, setLives] = useState(3);
    
    const requestRef = useRef<number | null>(null);
    const lastTimeRef = useRef<number>(0);
    
    // Game state refs for the animation loop
    const playerRef = useRef({ x: 6 * GRID_SIZE, y: 12 * GRID_SIZE, width: 24, height: 24, isDead: false });
    const entitiesRef = useRef<Entity[]>([]);
    const docksRef = useRef<boolean[]>([false, false, false, false, false]); // 5 docks
    const scoreRef = useRef(0);
    
    const initGame = useCallback(() => {
        setScore(0);
        scoreRef.current = 0;
        setTimeLeft(45);
        setLives(3);
        docksRef.current = [false, false, false, false, false];
        resetPlayer();
        
        // Initialize entities
        const newEntities: Entity[] = [];
        
        // Road (Rows 7-11)
        // Row 11: Slow cars right
        newEntities.push({ x: 0, y: 11 * GRID_SIZE, width: 32, height: 32, speed: 40, type: 'car', direction: 1 });
        newEntities.push({ x: 200, y: 11 * GRID_SIZE, width: 32, height: 32, speed: 40, type: 'car', direction: 1 });
        
        // Row 10: Fast cars left
        newEntities.push({ x: 100, y: 10 * GRID_SIZE, width: 32, height: 32, speed: 80, type: 'car', direction: -1 });
        newEntities.push({ x: 300, y: 10 * GRID_SIZE, width: 32, height: 32, speed: 80, type: 'car', direction: -1 });
        
        // Row 9: Trucks right
        newEntities.push({ x: 50, y: 9 * GRID_SIZE, width: 64, height: 32, speed: 50, type: 'truck', direction: 1 });
        newEntities.push({ x: 250, y: 9 * GRID_SIZE, width: 64, height: 32, speed: 50, type: 'truck', direction: 1 });
        
        // Row 8: Very fast cars left
        newEntities.push({ x: 0, y: 8 * GRID_SIZE, width: 32, height: 32, speed: 100, type: 'car', direction: -1 });
        
        // Row 7: Trucks right
        newEntities.push({ x: 100, y: 7 * GRID_SIZE, width: 64, height: 32, speed: 60, type: 'truck', direction: 1 });
        
        // River (Rows 1-5)
        // Row 5: Logs right
        newEntities.push({ x: 0, y: 5 * GRID_SIZE, width: 96, height: 32, speed: 40, type: 'log', direction: 1 });
        newEntities.push({ x: 200, y: 5 * GRID_SIZE, width: 96, height: 32, speed: 40, type: 'log', direction: 1 });
        
        // Row 4: Barrels left
        newEntities.push({ x: 50, y: 4 * GRID_SIZE, width: 64, height: 32, speed: 60, type: 'barrel', direction: -1 });
        newEntities.push({ x: 250, y: 4 * GRID_SIZE, width: 64, height: 32, speed: 60, type: 'barrel', direction: -1 });
        
        // Row 3: Fast logs right
        newEntities.push({ x: 100, y: 3 * GRID_SIZE, width: 128, height: 32, speed: 80, type: 'log', direction: 1 });
        
        // Row 2: Barrels left
        newEntities.push({ x: 0, y: 2 * GRID_SIZE, width: 64, height: 32, speed: 50, type: 'barrel', direction: -1 });
        newEntities.push({ x: 150, y: 2 * GRID_SIZE, width: 64, height: 32, speed: 50, type: 'barrel', direction: -1 });
        newEntities.push({ x: 300, y: 2 * GRID_SIZE, width: 64, height: 32, speed: 50, type: 'barrel', direction: -1 });
        
        // Row 1: Logs right
        newEntities.push({ x: 50, y: 1 * GRID_SIZE, width: 96, height: 32, speed: 60, type: 'log', direction: 1 });
        newEntities.push({ x: 250, y: 1 * GRID_SIZE, width: 96, height: 32, speed: 60, type: 'log', direction: 1 });
        
        entitiesRef.current = newEntities;
        setGameState('playing');
    }, []);

    const resetPlayer = () => {
        playerRef.current = { x: 6 * GRID_SIZE + 4, y: 12 * GRID_SIZE + 4, width: 24, height: 24, isDead: false };
    };

    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (gameState !== 'playing' || playerRef.current.isDead) return;
        
        const p = playerRef.current;
        let moved = false;
        
        switch(e.key) {
            case 'ArrowUp':
            case 'w':
                if (p.y > 0) { p.y -= GRID_SIZE; moved = true; }
                break;
            case 'ArrowDown':
            case 's':
                if (p.y < GAME_HEIGHT - GRID_SIZE) { p.y += GRID_SIZE; moved = true; }
                break;
            case 'ArrowLeft':
            case 'a':
                if (p.x > 0) { p.x -= GRID_SIZE; moved = true; }
                break;
            case 'ArrowRight':
            case 'd':
                if (p.x < GAME_WIDTH - GRID_SIZE) { p.x += GRID_SIZE; moved = true; }
                break;
        }
        
        if (moved) {
            scoreRef.current += 10;
            setScore(scoreRef.current);
            
            // Check docks
            if (p.y < GRID_SIZE) {
                const dockIndex = Math.floor(p.x / (GAME_WIDTH / 5));
                if (!docksRef.current[dockIndex]) {
                    docksRef.current[dockIndex] = true;
                    scoreRef.current += 500;
                    setScore(scoreRef.current);
                    resetPlayer();
                    
                    if (docksRef.current.every(d => d)) {
                        setGameState('won');
                    }
                } else {
                    // Hit a filled dock or wall
                    p.y += GRID_SIZE; // Bounce back
                }
            }
        }
    }, [gameState]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    const handleMoveBtn = (dir: 'up' | 'down' | 'left' | 'right') => {
        handleKeyDown(new KeyboardEvent('keydown', { key: `Arrow${dir.charAt(0).toUpperCase() + dir.slice(1)}` }));
    };

    const update = useCallback((deltaTime: number) => {
        if (gameState !== 'playing') return;

        const p = playerRef.current;
        if (p.isDead) return;

        let onLog = false;
        let logSpeed = 0;

        // Update entities
        entitiesRef.current.forEach(ent => {
            ent.x += ent.speed * ent.direction * (deltaTime / 1000);
            
            // Wrap around
            if (ent.direction === 1 && ent.x > GAME_WIDTH) {
                ent.x = -ent.width;
            } else if (ent.direction === -1 && ent.x + ent.width < 0) {
                ent.x = GAME_WIDTH;
            }

            // Collision detection
            if (
                p.x < ent.x + ent.width &&
                p.x + p.width > ent.x &&
                p.y < ent.y + ent.height &&
                p.y + p.height > ent.y
            ) {
                if (ent.type === 'car' || ent.type === 'truck') {
                    p.isDead = true;
                } else if (ent.type === 'log' || ent.type === 'barrel') {
                    onLog = true;
                    logSpeed = ent.speed * ent.direction;
                }
            }
        });

        // River logic (Rows 1-5)
        if (p.y >= GRID_SIZE && p.y < 6 * GRID_SIZE) {
            if (!onLog) {
                p.isDead = true;
            } else {
                p.x += logSpeed * (deltaTime / 1000);
                // Check bounds while on log
                if (p.x < 0 || p.x + p.width > GAME_WIDTH) {
                    p.isDead = true;
                }
            }
        }

        if (p.isDead) {
            setLives(l => {
                const newLives = l - 1;
                if (newLives <= 0) {
                    setGameState('gameover');
                } else {
                    setTimeout(resetPlayer, 500);
                }
                return newLives;
            });
        }
    }, [gameState]);

    const draw = useCallback((ctx: CanvasRenderingContext2D) => {
        // Clear
        ctx.fillStyle = '#d2b48c'; // Desert sand
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        // Draw River
        ctx.fillStyle = '#7cfc00'; // Toxic green
        ctx.fillRect(0, GRID_SIZE, GAME_WIDTH, 5 * GRID_SIZE);

        // Draw Docks background
        ctx.fillStyle = '#8b4513'; // Wood brown
        ctx.fillRect(0, 0, GAME_WIDTH, GRID_SIZE);

        // Draw Docks
        const dockWidth = GAME_WIDTH / 5;
        for (let i = 0; i < 5; i++) {
            if (docksRef.current[i]) {
                ctx.fillStyle = '#ffffff'; // Filled dock (goose)
                ctx.fillRect(i * dockWidth + 8, 4, dockWidth - 16, GRID_SIZE - 8);
            } else {
                ctx.fillStyle = '#000000'; // Empty dock
                ctx.fillRect(i * dockWidth + 8, 4, dockWidth - 16, GRID_SIZE - 8);
            }
        }

        // Draw Entities
        entitiesRef.current.forEach(ent => {
            if (ent.type === 'car') {
                ctx.fillStyle = '#ff4500';
            } else if (ent.type === 'truck') {
                ctx.fillStyle = '#4682b4';
            } else if (ent.type === 'log') {
                ctx.fillStyle = '#8b4513';
            } else if (ent.type === 'barrel') {
                ctx.fillStyle = '#a0522d';
            }
            ctx.fillRect(ent.x, ent.y + 4, ent.width, ent.height - 8);
            
            // Pixel art details
            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.fillRect(ent.x, ent.y + 4, ent.width, 2);
            ctx.fillRect(ent.x, ent.y + ent.height - 6, ent.width, 2);
        });

        // Draw Player
        const p = playerRef.current;
        if (!p.isDead) {
            ctx.fillStyle = '#ffffff'; // Goose body
            ctx.fillRect(p.x, p.y, p.width, p.height);
            ctx.fillStyle = '#ffa500'; // Beak
            ctx.fillRect(p.x + 8, p.y - 4, 8, 4);
        } else {
            ctx.fillStyle = '#ff0000'; // Dead
            ctx.fillRect(p.x, p.y, p.width, p.height);
        }
    }, []);

    const gameLoop = useCallback((time: number) => {
        if (lastTimeRef.current !== 0) {
            const deltaTime = time - lastTimeRef.current;
            update(deltaTime);
        }
        lastTimeRef.current = time;

        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
                draw(ctx);
            }
        }

        requestRef.current = requestAnimationFrame(gameLoop);
    }, [update, draw]);

    useEffect(() => {
        if (gameState === 'playing') {
            requestRef.current = requestAnimationFrame(gameLoop);
        }
        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    }, [gameState, gameLoop]);

    // Timer
    useEffect(() => {
        if (gameState !== 'playing') return;
        const timer = setInterval(() => {
            setTimeLeft(t => {
                if (t <= 1) {
                    setGameState('gameover');
                    return 0;
                }
                return t - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [gameState]);

    const handleEndGame = () => {
        onComplete(scoreRef.current);
    };

    return (
        <div className="flex flex-col md:flex-row gap-6 max-w-5xl mx-auto bg-[#2c1e16] p-6 rounded-3xl border-4 border-[#5d4037] shadow-2xl font-mono">
            {/* Game Canvas Area */}
            <div className="flex-1 flex flex-col items-center">
                <div className="relative bg-black p-2 rounded-xl border-4 border-[#3e2723] shadow-inner">
                    <canvas 
                        ref={canvasRef}
                        width={GAME_WIDTH}
                        height={GAME_HEIGHT}
                        className="bg-[#d2b48c] w-full max-w-[416px] aspect-square"
                        style={{ imageRendering: 'pixelated' }}
                    />
                    
                    {gameState === 'start' && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm rounded-lg">
                            <div className="text-center">
                                <h2 className="text-4xl font-black text-[#ff8c00] mb-4 tracking-widest drop-shadow-[0_4px_0_rgba(200,100,0,1)]">MAD QUACKS</h2>
                                <button 
                                    onClick={initGame}
                                    className="bg-[#ff8c00] hover:bg-[#ffa500] text-[#2c1e16] font-black uppercase tracking-widest px-8 py-3 rounded-xl border-b-4 border-[#c86400] active:border-b-0 active:translate-y-1 transition-all"
                                >
                                    Insert Coin
                                </button>
                            </div>
                        </div>
                    )}

                    {(gameState === 'gameover' || gameState === 'won') && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm rounded-lg">
                            <div className="text-center">
                                <h2 className={`text-4xl font-black mb-2 tracking-widest ${gameState === 'won' ? 'text-[#7cfc00]' : 'text-red-500'}`}>
                                    {gameState === 'won' ? 'YOU WIN!' : 'GAME OVER'}
                                </h2>
                                <p className="text-white text-xl mb-6">Final Score: {scoreRef.current}</p>
                                <div className="flex gap-4 justify-center">
                                    <button 
                                        onClick={initGame}
                                        className="bg-[#ff8c00] hover:bg-[#ffa500] text-[#2c1e16] font-black uppercase tracking-widest px-6 py-2 rounded-xl border-b-4 border-[#c86400] active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2"
                                    >
                                        <RotateCcw size={16} /> Play Again
                                    </button>
                                    <button 
                                        onClick={handleEndGame}
                                        className="bg-[#3e2723] hover:bg-[#4e342e] text-white font-black uppercase tracking-widest px-6 py-2 rounded-xl border-b-4 border-[#1b100e] active:border-b-0 active:translate-y-1 transition-all"
                                    >
                                        Submit Score
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Mobile Controls */}
                <div className="mt-6 grid grid-cols-3 gap-2 md:hidden">
                    <div />
                    <button onClick={() => handleMoveBtn('up')} className="bg-red-600 p-4 rounded-full border-b-4 border-red-800 active:border-b-0 active:translate-y-1 flex justify-center items-center text-white shadow-lg"><ArrowUp size={24} /></button>
                    <div />
                    <button onClick={() => handleMoveBtn('left')} className="bg-red-600 p-4 rounded-full border-b-4 border-red-800 active:border-b-0 active:translate-y-1 flex justify-center items-center text-white shadow-lg"><ArrowLeft size={24} /></button>
                    <button onClick={() => handleMoveBtn('down')} className="bg-red-600 p-4 rounded-full border-b-4 border-red-800 active:border-b-0 active:translate-y-1 flex justify-center items-center text-white shadow-lg"><ArrowDown size={24} /></button>
                    <button onClick={() => handleMoveBtn('right')} className="bg-red-600 p-4 rounded-full border-b-4 border-red-800 active:border-b-0 active:translate-y-1 flex justify-center items-center text-white shadow-lg"><ArrowRight size={24} /></button>
                </div>
            </div>

            {/* Side Panel */}
            <div className="w-full md:w-64 bg-[#8b5a2b] p-6 rounded-2xl border-4 border-[#5c3a21] flex flex-col gap-8 shadow-inner relative overflow-hidden">
                {/* Wood grain effect */}
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, #000 2px, #000 4px)' }}></div>

                <div className="relative z-10 text-center">
                    <h1 className="text-4xl font-black text-[#ff8c00] tracking-tighter drop-shadow-[2px_2px_0_rgba(0,0,0,0.5)]" style={{ fontFamily: 'Impact, sans-serif', transform: 'rotate(-2deg)' }}>
                        MAD<br/>QUACKS
                    </h1>
                </div>

                <div className="relative z-10 space-y-2">
                    <h3 className="text-[#ff8c00] text-sm font-bold tracking-widest text-center">SCORE</h3>
                    <div className="bg-black/50 p-2 rounded text-center border-2 border-[#3e2723]">
                        <span className="text-white text-2xl font-black tracking-widest">{score.toString().padStart(7, '0')}</span>
                    </div>
                </div>

                <div className="relative z-10 space-y-2">
                    <h3 className="text-[#ff8c00] text-sm font-bold tracking-widest text-center">TIME</h3>
                    <div className="bg-[#e6d5b8] p-4 rounded-full aspect-square flex items-center justify-center border-4 border-[#3e2723] shadow-inner relative mx-auto w-32">
                        <div className="absolute inset-2 rounded-full border-2 border-dashed border-[#8b5a2b]/30"></div>
                        <div className="bg-black/80 px-3 py-1 rounded text-[#ff4500] font-black text-2xl z-10">
                            {timeLeft.toString().padStart(3, '0')}
                        </div>
                        {/* Fake gauge needle */}
                        <div 
                            className="absolute bottom-1/2 left-1/2 w-1 h-12 bg-red-600 origin-bottom transition-transform duration-1000"
                            style={{ transform: `translateX(-50%) rotate(${-90 + ((45 - timeLeft) / 45) * 180}deg)` }}
                        ></div>
                        <div className="absolute bottom-1/2 left-1/2 w-3 h-3 bg-zinc-800 rounded-full -translate-x-1/2 translate-y-1/2"></div>
                    </div>
                </div>

                <div className="relative z-10 space-y-2">
                    <h3 className="text-[#ff8c00] text-sm font-bold tracking-widest text-center">LIVES</h3>
                    <div className="flex justify-center gap-2">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className={`w-6 h-6 rounded-full ${i < lives ? 'bg-white' : 'bg-black/30'} border-2 border-[#3e2723] flex items-center justify-center`}>
                                {i < lives && <div className="w-2 h-1 bg-[#ffa500] -mt-2"></div>}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-auto relative z-10 text-center">
                    <p className="text-[#5c3a21] text-xs font-black tracking-widest">COCO STUDIOS</p>
                </div>
            </div>
        </div>
    );
};
