import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Timer, Trophy } from 'lucide-react';

const EMOJIS = ['👁️', '🔑', '👑', '🚫', '🥑', '🏆'];
const GRID_SIZE = 8;
const GAME_DURATION = 120; // 2 minutes

interface Tile {
    id: string;
    emoji: string;
    row: number;
    col: number;
    isMatched: boolean;
}

export const Match3Game = ({ onComplete }: { onComplete: (score: number) => void }) => {
    const [board, setBoard] = useState<Tile[][]>([]);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
    const [selected, setSelected] = useState<{ r: number, c: number } | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [gameOver, setGameOver] = useState(false);

    // Initialize board
    useEffect(() => {
        const initialBoard = createBoard();
        setBoard(initialBoard);
    }, []);

    // Timer
    useEffect(() => {
        if (gameOver || board.length === 0) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    setGameOver(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [gameOver, board.length]);

    // Handle game over
    useEffect(() => {
        if (gameOver) {
            setTimeout(() => {
                onComplete(-score);
            }, 2000);
        }
    }, [gameOver, score, onComplete]);

    const createBoard = () => {
        let newBoard: Tile[][] = [];
        for (let r = 0; r < GRID_SIZE; r++) {
            let row: Tile[] = [];
            for (let c = 0; c < GRID_SIZE; c++) {
                let emoji;
                do {
                    emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
                } while (
                    (r >= 2 && newBoard[r - 1][c].emoji === emoji && newBoard[r - 2][c].emoji === emoji) ||
                    (c >= 2 && row[c - 1].emoji === emoji && row[c - 2].emoji === emoji)
                );
                row.push({ id: `${r}-${c}-${Math.random()}`, emoji, row: r, col: c, isMatched: false });
            }
            newBoard.push(row);
        }
        return newBoard;
    };

    const checkMatches = (currentBoard: Tile[][]) => {
        let hasMatches = false;
        let newBoard = currentBoard.map(row => row.map(tile => ({ ...tile, isMatched: false })));
        let matchCount = 0;

        // Check horizontal
        for (let r = 0; r < GRID_SIZE; r++) {
            let c = 0;
            while (c < GRID_SIZE - 2) {
                let emoji = newBoard[r][c].emoji;
                if (emoji === '') {
                    c++;
                    continue;
                }
                let matchLength = 1;
                while (c + matchLength < GRID_SIZE && newBoard[r][c + matchLength].emoji === emoji) {
                    matchLength++;
                }
                if (matchLength >= 3) {
                    hasMatches = true;
                    matchCount += matchLength;
                    for (let i = 0; i < matchLength; i++) {
                        newBoard[r][c + i].isMatched = true;
                    }
                }
                c += matchLength;
            }
        }

        // Check vertical
        for (let c = 0; c < GRID_SIZE; c++) {
            let r = 0;
            while (r < GRID_SIZE - 2) {
                let emoji = newBoard[r][c].emoji;
                if (emoji === '') {
                    r++;
                    continue;
                }
                let matchLength = 1;
                while (r + matchLength < GRID_SIZE && newBoard[r + matchLength][c].emoji === emoji) {
                    matchLength++;
                }
                if (matchLength >= 3) {
                    hasMatches = true;
                    // Only add to matchCount if not already matched horizontally
                    for (let i = 0; i < matchLength; i++) {
                        if (!newBoard[r + i][c].isMatched) {
                            matchCount++;
                        }
                        newBoard[r + i][c].isMatched = true;
                    }
                }
                r += matchLength;
            }
        }

        return { hasMatches, newBoard, matchCount };
    };

    const processMatches = async (currentBoard: Tile[][]) => {
        let { hasMatches, newBoard, matchCount } = checkMatches(currentBoard);
        
        if (!hasMatches) {
            setIsProcessing(false);
            return;
        }

        setScore(prev => prev + matchCount * 10);
        setBoard(newBoard);

        // Wait for crush animation
        await new Promise(resolve => setTimeout(resolve, 300));

        // Remove matched and drop
        let droppedBoard = newBoard.map(row => row.map(tile => ({ ...tile })));
        for (let c = 0; c < GRID_SIZE; c++) {
            let emptySpaces = 0;
            for (let r = GRID_SIZE - 1; r >= 0; r--) {
                if (droppedBoard[r][c].isMatched) {
                    emptySpaces++;
                    droppedBoard[r][c].emoji = '';
                } else if (emptySpaces > 0) {
                    droppedBoard[r + emptySpaces][c].emoji = droppedBoard[r][c].emoji;
                    droppedBoard[r + emptySpaces][c].id = droppedBoard[r][c].id;
                    droppedBoard[r][c].emoji = '';
                }
            }
            // Fill top
            for (let r = 0; r < emptySpaces; r++) {
                droppedBoard[r][c] = {
                    id: `${r}-${c}-${Math.random()}`,
                    emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
                    row: r,
                    col: c,
                    isMatched: false
                };
            }
        }

        // Reset positions
        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                droppedBoard[r][c].row = r;
                droppedBoard[r][c].col = c;
                droppedBoard[r][c].isMatched = false;
            }
        }

        setBoard(droppedBoard);
        
        // Wait for drop animation
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Check again
        processMatches(droppedBoard);
    };

    const handleTileClick = async (r: number, c: number) => {
        if (isProcessing || gameOver) return;

        if (!selected) {
            setSelected({ r, c });
            return;
        }

        const isAdjacent = (Math.abs(selected.r - r) === 1 && selected.c === c) || 
                           (Math.abs(selected.c - c) === 1 && selected.r === r);

        if (!isAdjacent) {
            setSelected({ r, c });
            return;
        }

        setIsProcessing(true);
        setSelected(null);

        // Swap
        let newBoard = board.map(row => row.map(tile => ({ ...tile })));
        const tempEmoji = newBoard[r][c].emoji;
        const tempId = newBoard[r][c].id;
        
        newBoard[r][c].emoji = newBoard[selected.r][selected.c].emoji;
        newBoard[r][c].id = newBoard[selected.r][selected.c].id;
        
        newBoard[selected.r][selected.c].emoji = tempEmoji;
        newBoard[selected.r][selected.c].id = tempId;

        setBoard(newBoard);

        // Wait for swap animation
        await new Promise(resolve => setTimeout(resolve, 300));

        const { hasMatches } = checkMatches(newBoard);

        if (hasMatches) {
            processMatches(newBoard);
        } else {
            // Swap back
            let revertedBoard = newBoard.map(row => row.map(tile => ({ ...tile })));
            revertedBoard[selected.r][selected.c].emoji = newBoard[r][c].emoji;
            revertedBoard[selected.r][selected.c].id = newBoard[r][c].id;
            
            revertedBoard[r][c].emoji = newBoard[selected.r][selected.c].emoji;
            revertedBoard[r][c].id = newBoard[selected.r][selected.c].id;
            
            setBoard(revertedBoard);
            setIsProcessing(false);
        }
    };

    return (
        <div className="bg-stone-950 p-6 rounded-2xl border border-stone-800 text-center max-w-md mx-auto shadow-2xl shadow-amber-600/10">
            <h5 className="text-white font-black uppercase tracking-widest mb-4 text-xl">Match-3 Crush</h5>
            
            <div className="flex justify-between items-center mb-6 bg-stone-900 p-4 rounded-xl border border-stone-800">
                <div className="flex items-center gap-2 text-amber-500">
                    <Trophy size={20} />
                    <span className="font-mono font-bold text-xl">{score}</span>
                </div>
                <div className={`flex items-center gap-2 font-mono font-bold text-xl ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-stone-300'}`}>
                    <Timer size={20} />
                    <span>{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</span>
                </div>
            </div>

            <div className="relative bg-stone-900 p-2 rounded-xl border border-stone-800 inline-block">
                <div 
                    className="grid gap-1" 
                    style={{ 
                        gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
                        width: 'fit-content'
                    }}
                >
                    {board.flat().map((tile) => (
                        <motion.div
                            key={tile.id}
                            layout
                            initial={false}
                            animate={{
                                scale: tile.isMatched ? 0 : 1,
                                opacity: tile.isMatched ? 0 : 1,
                            }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            onClick={() => handleTileClick(tile.row, tile.col)}
                            className={`
                                w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 
                                flex items-center justify-center text-2xl sm:text-3xl
                                rounded-lg cursor-pointer select-none
                                transition-colors duration-200
                                ${selected?.r === tile.row && selected?.c === tile.col ? 'bg-amber-900/50 border-2 border-amber-500' : 'bg-stone-800 border border-stone-700 hover:bg-stone-700'}
                            `}
                        >
                            {tile.emoji}
                        </motion.div>
                    ))}
                </div>
                
                {gameOver && (
                    <div className="absolute inset-0 bg-black/80 rounded-xl flex flex-col items-center justify-center z-10 backdrop-blur-sm">
                        <h3 className="text-3xl font-black text-white uppercase tracking-widest mb-2">Time's Up!</h3>
                        <p className="text-amber-500 font-mono text-xl">Final Score: {score}</p>
                    </div>
                )}
            </div>
            
            <p className="text-stone-500 text-xs mt-6 uppercase tracking-widest font-bold">
                Swap adjacent emojis to match 3 or more!
            </p>
        </div>
    );
};
