import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Ghost as GhostIcon, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
    onComplete: (score: number) => void;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'NONE';
type CellType = 'EMPTY' | 'WALL' | 'PELLET' | 'POWER_PELLET';

const GRID_SIZE = 15;
const CELL_SIZE = 20; // px

const INITIAL_PACMAN_POS = { x: 7, y: 11 };
const INITIAL_GHOSTS_POS = [
    { x: 7, y: 6, color: '#ff0000' }, // Blinky
    { x: 6, y: 7, color: '#ffb8ff' }, // Pinky
    { x: 8, y: 7, color: '#00ffff' }, // Inky
    { x: 7, y: 7, color: '#ffb852' }, // Clyde
];

// Simple maze layout (1 = Wall, 0 = Pellet)
const MAZE_LAYOUT = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,1,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,1,0,0,0,1,0,0,0,0,1],
    [1,1,1,0,1,1,1,0,1,1,1,0,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,0,1,1,0,1,1,0,1],
    [1,0,0,0,0,1,0,0,0,1,0,0,0,0,1],
    [1,1,1,0,1,1,1,0,1,1,1,0,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,1,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,1,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,0,1,0,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

export const PacmanGame: React.FC<Props> = ({ onComplete }) => {
    const [pacmanPos, setPacmanPos] = useState(INITIAL_PACMAN_POS);
    const [ghosts, setGhosts] = useState(INITIAL_GHOSTS_POS);
    const [direction, setDirection] = useState<Direction>('NONE');
    const [nextDirection, setNextDirection] = useState<Direction>('NONE');
    const [score, setScore] = useState(0);
    const [pellets, setPellets] = useState<Set<string>>(new Set());
    const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'WON' | 'LOST'>('START');
    const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

    // Initialize pellets
    useEffect(() => {
        const newPellets = new Set<string>();
        MAZE_LAYOUT.forEach((row, y) => {
            row.forEach((cell, x) => {
                if (cell === 0) {
                    newPellets.add(`${x},${y}`);
                }
            });
        });
        setPellets(newPellets);
    }, []);

    const isValidMove = (x: number, y: number) => {
        if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) return false;
        return MAZE_LAYOUT[y][x] !== 1;
    };

    const moveGhosts = useCallback(() => {
        setGhosts(prevGhosts => prevGhosts.map(ghost => {
            const directions: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
            const validMoves = directions.filter(dir => {
                let nx = ghost.x;
                let ny = ghost.y;
                if (dir === 'UP') ny--;
                if (dir === 'DOWN') ny++;
                if (dir === 'LEFT') nx--;
                if (dir === 'RIGHT') nx++;
                return isValidMove(nx, ny);
            });

            if (validMoves.length === 0) return ghost;

            // Simple AI: try to move towards Pac-Man, but mostly random
            const moveTowardsPacman = Math.random() > 0.4;
            let chosenDir: Direction;

            if (moveTowardsPacman) {
                const sortedMoves = [...validMoves].sort((a, b) => {
                    const dist = (dir: Direction) => {
                        let nx = ghost.x;
                        let ny = ghost.y;
                        if (dir === 'UP') ny--;
                        if (dir === 'DOWN') ny++;
                        if (dir === 'LEFT') nx--;
                        if (dir === 'RIGHT') nx++;
                        return Math.abs(nx - pacmanPos.x) + Math.abs(ny - pacmanPos.y);
                    };
                    return dist(a) - dist(b);
                });
                chosenDir = sortedMoves[0];
            } else {
                chosenDir = validMoves[Math.floor(Math.random() * validMoves.length)];
            }

            let nx = ghost.x;
            let ny = ghost.y;
            if (chosenDir === 'UP') ny--;
            if (chosenDir === 'DOWN') ny++;
            if (chosenDir === 'LEFT') nx--;
            if (chosenDir === 'RIGHT') nx++;

            return { ...ghost, x: nx, y: ny };
        }));
    }, [pacmanPos]);

    const updateGame = useCallback(() => {
        if (gameState !== 'PLAYING') return;

        // Try to change to next direction if valid
        let currentDir = direction;
        if (nextDirection !== 'NONE') {
            let nx = pacmanPos.x;
            let ny = pacmanPos.y;
            if (nextDirection === 'UP') ny--;
            if (nextDirection === 'DOWN') ny++;
            if (nextDirection === 'LEFT') nx--;
            if (nextDirection === 'RIGHT') nx++;

            if (isValidMove(nx, ny)) {
                currentDir = nextDirection;
                setDirection(nextDirection);
                setNextDirection('NONE');
            }
        }

        // Move Pac-Man
        let nx = pacmanPos.x;
        let ny = pacmanPos.y;
        if (currentDir === 'UP') ny--;
        if (currentDir === 'DOWN') ny++;
        if (currentDir === 'LEFT') nx--;
        if (currentDir === 'RIGHT') nx++;

        if (isValidMove(nx, ny)) {
            setPacmanPos({ x: nx, y: ny });
            
            // Check for pellet
            const posKey = `${nx},${ny}`;
            if (pellets.has(posKey)) {
                const newPellets = new Set(pellets);
                newPellets.delete(posKey);
                setPellets(newPellets);
                setScore(s => s + 10);
                
                if (newPellets.size === 0) {
                    setGameState('WON');
                    onComplete(- (score + 10 + 500)); // Negative score for points awarded
                }
            }
        }

        // Move Ghosts
        moveGhosts();
    }, [pacmanPos, direction, nextDirection, pellets, gameState, moveGhosts]);

    // Collision detection effect
    useEffect(() => {
        if (gameState !== 'PLAYING') return;
        const collision = ghosts.some(g => g.x === pacmanPos.x && g.y === pacmanPos.y);
        if (collision) {
            setGameState('LOST');
            onComplete(-score);
        }
    }, [ghosts, pacmanPos, gameState, score, onComplete]);

    useEffect(() => {
        if (gameState === 'PLAYING') {
            gameLoopRef.current = setInterval(updateGame, 250);
        } else {
            if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        }
        return () => {
            if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        };
    }, [gameState, updateGame]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowUp') setNextDirection('UP');
            if (e.key === 'ArrowDown') setNextDirection('DOWN');
            if (e.key === 'ArrowLeft') setNextDirection('LEFT');
            if (e.key === 'ArrowRight') setNextDirection('RIGHT');
            
            if (gameState === 'START' && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                setGameState('PLAYING');
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [gameState]);

    return (
        <div className="flex flex-col items-center gap-4 bg-stone-900 p-6 rounded-2xl border border-stone-800 shadow-2xl">
            <div className="flex justify-between w-full mb-2">
                <div className="flex items-center gap-2">
                    <Trophy className="text-yellow-500" size={16} />
                    <span className="text-white font-bold font-mono">{score}</span>
                </div>
                <div className="text-stone-400 text-[10px] font-black uppercase tracking-widest">
                    Pac-Man Arena
                </div>
            </div>

            <div 
                className="relative bg-black border-4 border-blue-900 rounded-lg overflow-hidden shadow-2xl"
                style={{ 
                    width: GRID_SIZE * CELL_SIZE, 
                    height: GRID_SIZE * CELL_SIZE,
                    display: 'grid',
                    gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
                    gridTemplateRows: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`
                }}
            >
                {/* Maze Rendering */}
                {MAZE_LAYOUT.map((row, y) => 
                    row.map((cell, x) => (
                        <div 
                            key={`${x}-${y}`}
                            className={`${cell === 1 ? 'bg-blue-900/40 border border-blue-800/20' : ''}`}
                            style={{ width: CELL_SIZE, height: CELL_SIZE }}
                        >
                            {cell === 0 && pellets.has(`${x},${y}`) && (
                                <div className="w-1 h-1 bg-yellow-200/60 rounded-full mx-auto mt-[9px]" />
                            )}
                        </div>
                    ))
                )}

                {/* Pac-Man */}
                <motion.div 
                    animate={{ x: pacmanPos.x * CELL_SIZE, y: pacmanPos.y * CELL_SIZE }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    className="absolute bg-yellow-400 rounded-full flex items-center justify-center z-10"
                    style={{ 
                        width: CELL_SIZE - 2, 
                        height: CELL_SIZE - 2,
                        left: 1,
                        top: 1
                    }}
                >
                    <div className="w-full h-full relative">
                        <div className={`absolute w-full h-1/2 bg-yellow-400 top-0 transition-transform ${direction === 'UP' ? '-rotate-45' : direction === 'DOWN' ? 'rotate-45' : ''}`} />
                        <div className="absolute w-1 h-1 bg-black rounded-full top-1 right-1" />
                    </div>
                </motion.div>

                {/* Ghosts */}
                {ghosts.map((ghost, i) => (
                    <motion.div 
                        key={i}
                        animate={{ x: ghost.x * CELL_SIZE, y: ghost.y * CELL_SIZE }}
                        transition={{ type: 'spring', stiffness: 200, damping: 25 }}
                        className="absolute z-20"
                        style={{ 
                            width: CELL_SIZE - 2, 
                            height: CELL_SIZE - 2,
                            left: 1,
                            top: 1,
                            color: ghost.color
                        }}
                    >
                        <GhostIcon size={CELL_SIZE - 2} fill="currentColor" />
                    </motion.div>
                ))}

                {/* Overlays */}
                <AnimatePresence>
                    {gameState === 'START' && (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-30 p-4 text-center"
                        >
                            <p className="text-white font-brand text-xl mb-4 uppercase">Ready?</p>
                            <p className="text-stone-400 text-[10px] font-bold uppercase tracking-widest">Use Arrow Keys to Start</p>
                        </motion.div>
                    )}
                    {gameState === 'WON' && (
                        <motion.div 
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="absolute inset-0 bg-green-900/80 backdrop-blur-md flex flex-col items-center justify-center z-40 p-4 text-center"
                        >
                            <Trophy className="text-yellow-400 mb-2" size={48} />
                            <p className="text-white font-brand text-2xl uppercase">Winner!</p>
                            <p className="text-green-200 text-xs font-bold mt-2">+{score + 500} Points</p>
                        </motion.div>
                    )}
                    {gameState === 'LOST' && (
                        <motion.div 
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="absolute inset-0 bg-red-900/80 backdrop-blur-md flex flex-col items-center justify-center z-40 p-4 text-center"
                        >
                            <GhostIcon className="text-white mb-2" size={48} />
                            <p className="text-white font-brand text-2xl uppercase">Game Over</p>
                            <p className="text-red-200 text-xs font-bold mt-2">Score: {score}</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Mobile Controls */}
            <div className="grid grid-cols-3 gap-2 mt-4 md:hidden">
                <div />
                <button onClick={() => { setNextDirection('UP'); if (gameState === 'START') setGameState('PLAYING'); }} className="p-3 bg-stone-800 rounded-xl text-white active:bg-amber-700"><ChevronUp /></button>
                <div />
                <button onClick={() => { setNextDirection('LEFT'); if (gameState === 'START') setGameState('PLAYING'); }} className="p-3 bg-stone-800 rounded-xl text-white active:bg-amber-700"><ChevronLeft /></button>
                <button onClick={() => { setNextDirection('DOWN'); if (gameState === 'START') setGameState('PLAYING'); }} className="p-3 bg-stone-800 rounded-xl text-white active:bg-amber-700"><ChevronDown /></button>
                <button onClick={() => { setNextDirection('RIGHT'); if (gameState === 'START') setGameState('PLAYING'); }} className="p-3 bg-stone-800 rounded-xl text-white active:bg-amber-700"><ChevronRight /></button>
            </div>

            <p className="text-[9px] text-stone-500 font-bold uppercase tracking-widest mt-2 hidden md:block">
                Use Arrow Keys to Move
            </p>
        </div>
    );
};
