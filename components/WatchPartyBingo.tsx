import React, { useState, useEffect, useMemo } from 'react';
import { RefreshCw, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TROPES = [
    `"100% Faithful"`,
    `"At the end of the day..."`,
    `"Murdered in plain sight"`,
    `"I swear on my life"`,
    `"Throwing suspicion on me"`,
    `"Target on my back"`,
    `"I trust nobody in this castle"`,
    `"It is what it is"`,
    `Dramatic breakfast entrance`,
    `Someone cries at breakfast`,
    `Private library whisper session`,
    `Two players form a secret pact`,
    `"What's best for my game"`,
    `Banished player gives shocked speech`,
    `"Traitor in the turret"`,
    `"My ride or die"`,
    `Alan Cumming dramatic pause`,
    `Alan Cumming bold outfit`,
    `Someone caught eavesdropping`,
    `Alliance name is mentioned`,
    `"Deflecting" used at Round Table`,
    `Tie vote at the Round Table`,
    `Paranoia strikes someone`,
    `Whispering in the hallway`,
    `"I wrote down your name..."`,
    `"No hard feelings, it's a game"`,
    `"Didn't come here to make friends"`,
    `"Voting with the table"`,
    `Someone suspects the wrong person`,
    `Complaining about a tough mission`,
    `Emotional exit reveal`,
    `"Split the vote" mentioned`,
    `"Heat is on me"`,
    `"I won a shield"`,
    `"It's a numbers game"`,
    `"Watch your back"`,
    `"So at the Round Table..."`,
    `"Who got the shield?!"`,
    `"We missed a Traitor"`,
    `"Making a bold move"`,
    `"Playing both sides"`,
    `"I'm the swing vote"`,
    `"Final fire pit"`,
    `Shocked reaction to empty chair`,
    `Swearing on a family member`,
    `Talking game by the fireplace`,
    `"We need to catch a Traitor"`,
    `Mission runs down to final seconds`,
    `Gold coins added to prize pot`,
    `Host dramatic cloak reveal`,
    `"I just want to make the finale"`,
    `"Flying under the radar"`,
    `"In danger tonight"`,
    `"You're acting suspicious"`,
    `"My head is spinning"`,
    `Traitor throws another Traitor under the bus`,
    `"That's a classic Traitor move"`,
    `"I haven't been wrong yet"`,
    `"Too early to call people out"`,
    `"I sleep with one eye open"`,
    `"Taking it round by round"`,
    `"Put some respect on my name"`,
    `"This is The Traitors"`,
    `Player stares blankly across table`,
    `"I'm an open book"`,
    `"Playing a messy game"`,
    `Someone gets recruited`,
    `Shield secret kept from group`,
    `"Am I next?"`,
    `"I trust you completely" (They don't)`,
    `Player packs bags before Round Table`,
    `"Worst case scenario..."`,
    `"A hard pill to swallow"`,
    `Two players argue loudly at Round Table`,
    `Door slams after Round Table`,
    `"I need this shield"`,
    `"Let's go talk privately"`,
    `"Can I pull you for a chat?"`,
    `"You've been quiet all day"`,
    `Traitor envelope opened at night`,
    `"I voted for you because..."`,
    `"I love you guys so much"`,
    `Car ride to mission strategy talk`,
    `Running in the Scottish woods`,
    `"I don't know who to trust"`,
    `A blindside banishment happens`,
    `Player misspells name on slate`,
    `"I'm voting with my gut"`,
    `Final vote reveals an actual Traitor`
];

const shuffleArray = (array: string[]) => {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
};

const generateCard = () => {
    const shuffled = shuffleArray(TROPES);
    const selected = shuffled.slice(0, 24);
    selected.splice(12, 0, "FREE SPACE");
    return selected;
};

const checkBingo = (marked: boolean[]) => {
    const lines = [
        [0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 19], [20, 21, 22, 23, 24],
        [0, 5, 10, 15, 20], [1, 6, 11, 16, 21], [2, 7, 12, 17, 22], [3, 8, 13, 18, 23], [4, 9, 14, 19, 24],
        [0, 6, 12, 18, 24], [4, 8, 12, 16, 20]
    ];
    return lines.some(line => line.every(i => marked[i]));
};

const WatchPartyBingo: React.FC = () => {
    const [board, setBoard] = useState<string[]>([]);
    const [marked, setMarked] = useState<boolean[]>(Array(25).fill(false));
    const [hasBingo, setHasBingo] = useState(false);
    const [serialNo, setSerialNo] = useState("00000");

    const dabberShapes = useMemo(() => {
        return Array.from({ length: 25 }).map((_, i) => ({
            borderRadius: `${40 + (i % 5)*5}% ${60 - (i % 3)*5}% ${50 + (i % 4)*5}% ${50 - (i % 5)*5}%`,
            rotate: (i % 2 === 0 ? 1 : -1) * (i % 12 + 8),
            scale: 1 + (i % 3) * 0.1
        }));
    }, []);

    useEffect(() => {
        const savedBoard = localStorage.getItem('bb-bingo-board');
        const savedMarked = localStorage.getItem('bb-bingo-marked');
        const savedSerial = localStorage.getItem('bb-bingo-serial');

        if (savedBoard && savedMarked) {
            setBoard(JSON.parse(savedBoard));
            setMarked(JSON.parse(savedMarked));
            setSerialNo(savedSerial || String(Math.floor(Math.random() * 90000) + 10000));
        } else {
            generateNewCard();
        }
    }, []);

    useEffect(() => {
        if (board.length > 0) {
            localStorage.setItem('bb-bingo-board', JSON.stringify(board));
            localStorage.setItem('bb-bingo-marked', JSON.stringify(marked));
            localStorage.setItem('bb-bingo-serial', serialNo);
            setHasBingo(checkBingo(marked));
        }
    }, [board, marked, serialNo]);

    const generateNewCard = () => {
        setBoard(generateCard());
        const newMarked = Array(25).fill(false);
        newMarked[12] = true; 
        setMarked(newMarked);
        setHasBingo(false);
        setSerialNo(String(Math.floor(Math.random() * 90000) + 10000));
    };

    const toggleMark = (index: number) => {
        if (index === 12) return; 
        setMarked(prev => {
            const next = [...prev];
            next[index] = !next[index];
            return next;
        });
    };

    if (board.length === 0) return null;

    return (
        <div className="max-w-4xl mx-auto py-8 px-4 flex justify-center perspective-1000">
            {/* Physical Card Container */}
            <motion.div 
                initial={{ rotateX: 10, y: 20, opacity: 0 }}
                animate={{ rotateX: 0, y: 0, opacity: 1, rotateZ: Math.random() > 0.5 ? 1 : -1 }}
                transition={{ type: "spring", stiffness: 100 }}
                className="relative bg-[#Fdfbf7] p-6 md:p-10 shadow-[0_30px_60px_rgba(0,0,0,0.6),0_0_0_1px_rgba(0,0,0,0.1),inset_0_0_40px_rgba(200,180,150,0.2)] text-[#1A1A1A] max-w-full w-full"
                style={{ transformStyle: "preserve-3d" }}
            >
                {/* Paper Texture Overlay */}
                <div className="absolute inset-0 opacity-40 mix-blend-multiply pointer-events-none" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/cream-paper.png')" }}></div>
                
                {/* Coffee Stain / Wear (Subtle) */}
                <div className="absolute top-4 right-8 w-32 h-32 bg-amber-900/5 rounded-full blur-xl pointer-events-none"></div>

                <div className="relative z-10 w-full">
                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 border-b-4 border-[#1a1a1a] pb-4 gap-4">
                        <div>
                            <h1 className="font-sans font-black text-5xl md:text-7xl uppercase tracking-tighter text-[#1a1a1a] leading-none mb-1">
                                BINGO
                            </h1>
                            <p className="font-mono font-bold uppercase tracking-widest text-[10px] md:text-xs text-[#1a1a1a]/70">
                                Official Watch Party Card &bull; S/N {serialNo}
                            </p>
                        </div>
                        <button
                            onClick={generateNewCard}
                            className="flex items-center gap-2 bg-[#E84855] border-4 border-[#1a1a1a] text-[#Fdfbf7] px-5 py-3 font-black uppercase text-sm md:text-base hover:-translate-y-1 hover:shadow-[4px_4px_0_#1a1a1a] active:translate-y-0 active:shadow-none transition-all flex-shrink-0"
                        >
                            <RefreshCw size={18} strokeWidth={3} />
                            Tear New Card
                        </button>
                    </div>

                    {/* Bingo Letters Header */}
                    <div className="grid grid-cols-5 gap-1.5 md:gap-2 mb-2">
                        {['B', 'I', 'N', 'G', 'O'].map(letter => (
                            <div key={letter} className="text-center font-black text-4xl md:text-5xl text-[#E84855] drop-shadow-sm">
                                {letter}
                            </div>
                        ))}
                    </div>

                    {/* Grid */}
                    <div className="bg-[#1a1a1a] p-1.5 md:p-2 grid grid-cols-5 gap-1.5 md:gap-2 relative border-4 border-[#1a1a1a]">
                        {/* BINGO Complete Celebration overlay */}
                        <AnimatePresence>
                            {hasBingo && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 3, rotateZ: -20 }}
                                    animate={{ opacity: 1, scale: 1, rotateZ: -10 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                                    className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none"
                                >
                                    <div className="bg-[#E84855] border-8 border-[#1a1a1a] px-8 md:px-16 py-4 md:py-6 shadow-[12px_12px_0_rgba(0,0,0,0.5)] transform -rotate-12 translate-y-4">
                                        <h3 className="font-black text-6xl md:text-8xl tracking-widest uppercase text-[#Fdfbf7] drop-shadow-[4px_4px_0_rgba(0,0,0,0.3)]">
                                            BINGO!
                                        </h3>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {board.map((item, index) => {
                            const isFreeSpace = index === 12;
                            const isMarked = marked[index];
                            const dabber = dabberShapes[index];

                            return (
                                <button
                                    key={index}
                                    onClick={() => toggleMark(index)}
                                    className={`
                                        aspect-square bg-[#Fdfbf7] flex flex-col items-center justify-center p-1 md:p-3 relative overflow-hidden text-center transition-colors
                                        ${!isFreeSpace ? 'hover:bg-[#f2efe6] cursor-pointer' : 'cursor-default'}
                                    `}
                                >
                                    <div className="relative z-0 w-full h-full flex flex-col items-center justify-center">
                                        {isFreeSpace ? (
                                            <>
                                                <Star className="text-[#E84855] mb-0 md:mb-1 fill-[#E84855] drop-shadow-sm w-4 h-4 md:w-8 md:h-8" strokeWidth={2} />
                                                <span className="font-black text-[8px] md:text-sm uppercase tracking-widest text-[#E84855]">
                                                    FREE
                                                </span>
                                            </>
                                        ) : (
                                            <span className="font-black font-sans leading-tight text-[6px] sm:text-[9px] md:text-xs xl:text-sm uppercase text-[#1a1a1a]">
                                                {item}
                                            </span>
                                        )}
                                    </div>

                                    {/* Physical Dabber Stamp */}
                                    <AnimatePresence>
                                        {isMarked && !isFreeSpace && (
                                            <motion.div
                                                initial={{ scale: 0, opacity: 0 }}
                                                animate={{ scale: dabber.scale, opacity: 0.8 }}
                                                exit={{ scale: 0, opacity: 0 }}
                                                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                                                className="absolute z-10 w-[85%] h-[85%] bg-[#f50057] pointer-events-none drop-shadow-sm"
                                                style={{ 
                                                    mixBlendMode: 'multiply',
                                                    borderRadius: dabber.borderRadius,
                                                    rotate: dabber.rotate
                                                }}
                                            />
                                        )}
                                    </AnimatePresence>
                                </button>
                            );
                        })}
                    </div>

                    {/* Footer details */}
                    <div className="mt-4 flex justify-between items-center px-2">
                        <span className="font-mono text-[8px] md:text-[10px] text-[#1a1a1a]/50 uppercase font-bold">
                            Form 9-B / Valid for single viewing session
                        </span>
                        <span className="font-mono text-[8px] md:text-[10px] text-[#1a1a1a]/50 uppercase font-bold text-right">
                            Do not fold or mutilate
                        </span>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default WatchPartyBingo;
