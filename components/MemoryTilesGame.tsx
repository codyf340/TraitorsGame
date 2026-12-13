import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Trophy, AlertTriangle, Heart } from 'lucide-react';

interface Props {
    onComplete: (score: number) => void;
    onClose?: () => void;
}

type GameState = 'start' | 'memorize' | 'play' | 'round_over' | 'game_over' | 'victory';

interface RoundConfig {
    gridSize: number;
    activeTiles: number;
    memorizeTime: number;
}

const ROUNDS: RoundConfig[] = [
    { gridSize: 3, activeTiles: 4, memorizeTime: 3000 },
    { gridSize: 4, activeTiles: 6, memorizeTime: 4000 },
    { gridSize: 5, activeTiles: 8, memorizeTime: 5000 },
];

export const MemoryTilesGame: React.FC<Props> = ({ onComplete, onClose }) => {
    const [gameState, setGameState] = useState<GameState>('start');
    const [currentRound, setCurrentRound] = useState(0);
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(3);
    
    const [pattern, setPattern] = useState<number[]>([]);
    const [selectedTiles, setSelectedTiles] = useState<number[]>([]);
    const [wrongTiles, setWrongTiles] = useState<number[]>([]);
    
    const [timeLeft, setTimeLeft] = useState(0);

    const config = ROUNDS[currentRound] || ROUNDS[0];
    const totalTiles = config.gridSize * config.gridSize;

    const generatePattern = useCallback(() => {
        const newPattern: number[] = [];
        while (newPattern.length < config.activeTiles) {
            const randomTile = Math.floor(Math.random() * totalTiles);
            if (!newPattern.includes(randomTile)) {
                newPattern.push(randomTile);
            }
        }
        return newPattern;
    }, [config.activeTiles, totalTiles]);

    const startRound = () => {
        const newPattern = generatePattern();
        setPattern(newPattern);
        setSelectedTiles([]);
        setWrongTiles([]);
        setGameState('memorize');
        setTimeLeft(config.memorizeTime / 1000);
    };

    const startGame = () => {
        setCurrentRound(0);
        setScore(0);
        setLives(3);
        startRound();
    };

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (gameState === 'memorize' && timeLeft > 0) {
            timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
        } else if (gameState === 'memorize' && timeLeft === 0) {
            setGameState('play');
        }
        return () => clearTimeout(timer);
    }, [gameState, timeLeft]);

    useEffect(() => {
        if (gameState === 'start' && currentRound > 0) {
            const timer = setTimeout(() => {
                startRound();
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [gameState, currentRound]);

    const handleTileClick = (index: number) => {
        if (gameState !== 'play') return;
        if (selectedTiles.includes(index) || wrongTiles.includes(index)) return;

        if (pattern.includes(index)) {
            const newSelected = [...selectedTiles, index];
            setSelectedTiles(newSelected);
            
            const points = 10 * (currentRound + 1);
            setScore(prev => prev + points);

            if (newSelected.length === pattern.length) {
                setGameState('round_over');
                setTimeout(() => {
                    if (currentRound < ROUNDS.length - 1) {
                        setCurrentRound(prev => prev + 1);
                        setGameState('start');
                    } else {
                        setGameState('victory');
                        setTimeout(() => onComplete(-(score + points + (lives * 100))), 2000);
                    }
                }, 1500);
            }
        } else {
            const newWrong = [...wrongTiles, index];
            setWrongTiles(newWrong);
            setLives(prev => prev - 1);
            
            if (lives <= 1) {
                setGameState('game_over');
                setTimeout(() => onComplete(-score), 2000);
            }
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl flex flex-col">
            {/* Header */}
            <div className="bg-zinc-950 p-4 border-b border-zinc-800 flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-bold text-white">Find Color Tiles</h2>
                    <p className="text-sm text-zinc-400">Round {currentRound + 1} of {ROUNDS.length}</p>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                        <span className="text-xl font-bold text-white">{lives}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-amber-500" />
                        <span className="text-xl font-bold text-white">{score}</span>
                    </div>
                </div>
            </div>

            {/* Game Area */}
            <div className="flex-1 p-8 flex flex-col items-center justify-center min-h-[400px] relative">
                <AnimatePresence mode="wait">
                    {gameState === 'start' && currentRound === 0 && (
                        <motion.div 
                            key="start"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="text-center"
                        >
                            <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Play className="w-10 h-10 text-amber-500 ml-1" />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">Memory Tiles</h3>
                            <p className="text-zinc-400 mb-8 max-w-sm mx-auto">
                                Memorize the yellow tiles. When they hide, click all the tiles you remember.
                            </p>
                            <button
                                onClick={startGame}
                                className="px-8 py-4 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold rounded-xl transition-colors text-lg"
                            >
                                Start Game
                            </button>
                        </motion.div>
                    )}

                    {(gameState === 'memorize' || gameState === 'play' || gameState === 'round_over') && (
                        <motion.div 
                            key="game"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="flex flex-col items-center w-full"
                        >
                            <div className="mb-6 h-8 flex items-center justify-center">
                                {gameState === 'memorize' ? (
                                    <span className="text-xl font-bold text-amber-500 animate-pulse">
                                        Memorize! ({timeLeft}s)
                                    </span>
                                ) : gameState === 'play' ? (
                                    <span className="text-xl font-bold text-white">
                                        Find the tiles! ({pattern.length - selectedTiles.length} left)
                                    </span>
                                ) : (
                                    <span className="text-xl font-bold text-green-500">
                                        Round Complete!
                                    </span>
                                )}
                            </div>

                            <div 
                                className="grid gap-3"
                                style={{ 
                                    gridTemplateColumns: `repeat(${config.gridSize}, minmax(0, 1fr))`,
                                    width: '100%',
                                    maxWidth: `${config.gridSize * 80}px`
                                }}
                            >
                                {Array.from({ length: totalTiles }).map((_, i) => {
                                    const isPattern = pattern.includes(i);
                                    const isSelected = selectedTiles.includes(i);
                                    const isWrong = wrongTiles.includes(i);
                                    
                                    let tileClass = "aspect-square rounded-xl transition-all duration-300 shadow-sm ";
                                    
                                    if (gameState === 'memorize') {
                                        tileClass += isPattern ? "bg-amber-500 shadow-[0_4px_0_rgb(217,119,6)]" : "bg-zinc-700 shadow-[0_4px_0_rgb(63,63,70)]";
                                    } else if (gameState === 'play' || gameState === 'round_over') {
                                        if (isSelected) {
                                            tileClass += "bg-amber-500 shadow-[0_0_0_rgb(217,119,6)] translate-y-1";
                                        } else if (isWrong) {
                                            tileClass += "bg-red-500 shadow-[0_0_0_rgb(220,38,38)] translate-y-1";
                                        } else {
                                            tileClass += "bg-zinc-700 shadow-[0_4px_0_rgb(63,63,70)] hover:bg-zinc-600 cursor-pointer active:translate-y-1 active:shadow-[0_0_0_rgb(82,82,91)]";
                                        }
                                    }

                                    return (
                                        <div 
                                            key={i}
                                            onClick={() => handleTileClick(i)}
                                            className={tileClass}
                                        />
                                    );
                                })}
                            </div>
                        </motion.div>
                    )}

                    {gameState === 'game_over' && (
                        <motion.div 
                            key="game_over"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center"
                        >
                            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <AlertTriangle className="w-10 h-10 text-red-500" />
                            </div>
                            <h3 className="text-3xl font-bold text-white mb-2">Game Over!</h3>
                            <p className="text-zinc-400 mb-8">You ran out of lives.</p>
                            <div className="text-4xl font-black text-amber-500 mb-8">{score} pts</div>
                        </motion.div>
                    )}

                    {gameState === 'victory' && (
                        <motion.div 
                            key="victory"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center"
                        >
                            <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Trophy className="w-10 h-10 text-amber-500" />
                            </div>
                            <h3 className="text-3xl font-bold text-white mb-2">Victory!</h3>
                            <p className="text-zinc-400 mb-8">You completed all rounds!</p>
                            <div className="text-4xl font-black text-amber-500 mb-8">{score} pts</div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
