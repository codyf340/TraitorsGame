import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Houseguest } from '../types';
import { Spade, Heart, Club, Diamond, Gamepad2, Coins } from 'lucide-react';

interface Props {
    houseguests: Houseguest[];
    onClose: () => void;
}

type Suit = typeof Spade;
interface CardData {
    suit: Suit;
    suitColor: string;
    value: string;
    numericValue: number;
    hg: Houseguest;
}

const SUITS = [Spade, Heart, Club, Diamond];
const SUIT_COLORS = ['text-stone-900', 'text-[#E84855]', 'text-stone-900', 'text-[#E84855]'];
const VALUES = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

const getDeck = (hgs: Houseguest[]): CardData[] => {
    const deck: CardData[] = [];
    const activeHgs = hgs.filter(h => h.status === 'active');
    const pool = activeHgs.length > 0 ? activeHgs : hgs;

    SUITS.forEach((suit, sIdx) => {
        VALUES.forEach((val) => {
            let numericValue = parseInt(val);
            if (['J', 'Q', 'K'].includes(val)) numericValue = 10;
            if (val === 'A') numericValue = 11;

            deck.push({
                suit,
                suitColor: SUIT_COLORS[sIdx],
                value: val,
                numericValue,
                hg: pool[Math.floor(Math.random() * pool.length)]
            });
        });
    });
    return deck.sort(() => 0.5 - Math.random());
};

const calculateHand = (hand: CardData[]) => {
    let sum = 0;
    let aces = 0;
    for (let card of hand) {
        sum += card.numericValue;
        if (card.value === 'A') aces += 1;
    }
    while (sum > 21 && aces > 0) {
        sum -= 10;
        aces -= 1;
    }
    return sum;
};

const Card = ({ card, hidden, index }: { card: CardData, hidden?: boolean, index: number }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: -50, rotateY: 90 }}
            animate={{ opacity: 1, y: 0, rotateY: hidden ? 180 : 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className={`relative w-20 md:w-28 h-32 md:h-40 rounded-xl border-2 ${hidden ? 'bg-[#8B0000] border-[#D4AF37]/50' : 'bg-white border-gray-300'} shadow-[0_10px_30px_rgba(0,0,0,0.5)] flex flex-col flex-shrink-0 origin-center`}
            style={{ zIndex: index }}
        >
            {hidden ? (
                 <div className="absolute inset-0 flex items-center justify-center transform rotate-y-180 backface-hidden">
                     <div className="w-[80%] h-[80%] border-2 border-[#D4AF37]/30 border-dashed rounded overflow-hidden flex items-center justify-center">
                         <div className="bg-[#D4AF37]/10 w-full h-full flex items-center justify-center">
                             <span className="text-[#D4AF37]/40 font-serif font-black text-2xl md:text-3xl tracking-widest pl-1">BB</span>
                         </div>
                     </div>
                 </div>
            ) : (
                <div className="absolute inset-0 flex flex-col p-1 md:p-2 backface-hidden bg-gradient-to-br from-gray-50 to-gray-200 rounded-xl">
                    <div className={`text-sm md:text-lg font-black font-serif leading-none ${card.suitColor}`}>
                        {card.value}
                        <card.suit size={12} className="mt-0.5 md:mt-1 hidden md:block" />
                    </div>
                    <div className="flex-1 flex items-center justify-center overflow-hidden py-1 relative">
                         <div className="absolute inset-x-2 top-1 bottom-1 bg-black/5 rounded shadow-inner"></div>
                         <img src={card.hg?.imageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${card.hg?.name}&backgroundColor=d4af37,0a422a&style=circle`} 
                         alt="HG"
                         className="w-[70%] md:w-[80%] aspect-square object-cover rounded filter contrast-125 relative z-10" />
                    </div>
                    <div className={`text-sm md:text-lg font-black font-serif leading-none ${card.suitColor} flex flex-col items-end rotate-180`}>
                        {card.value}
                        <card.suit size={12} className="mt-0.5 md:mt-1 hidden md:block" />
                    </div>
                </div>
            )}
        </motion.div>
    );
};

const BBCasinoPage: React.FC<Props> = ({ houseguests, onClose }) => {
    const [gameState, setGameState] = useState<'betting' | 'playing' | 'dealerTurn' | 'gameOver'>('betting');
    const [deck, setDeck] = useState<CardData[]>([]);
    const [playerHand, setPlayerHand] = useState<CardData[]>([]);
    const [dealerHand, setDealerHand] = useState<CardData[]>([]);
    const [chips, setChips] = useState(1000);
    const [currentBet, setCurrentBet] = useState(0);
    const [resultMsg, setResultMsg] = useState('');

    const deal = () => {
        if (currentBet === 0) return;
        const newDeck = getDeck(houseguests);
        const pHand = [newDeck[0], newDeck[2]];
        const dHand = [newDeck[1], newDeck[3]];
        setDeck(newDeck.slice(4));
        setPlayerHand(pHand);
        setDealerHand(dHand);

        const pVal = calculateHand(pHand);
        const dVal = calculateHand(dHand);

        if (pVal === 21) {
            if (dVal === 21) {
                setResultMsg("Push! Double Blackjack!");
                setChips(c => c + currentBet);
                setGameState('gameOver');
            } else {
                setResultMsg("BLACKJACK! You win 3:2!");
                setChips(c => c + Math.floor(currentBet * 2.5));
                setGameState('gameOver');
            }
        } else {
            setGameState('playing');
        }
    };

    const hit = () => {
        const newCard = deck[0];
        const newHand = [...playerHand, newCard];
        setDeck(deck.slice(1));
        setPlayerHand(newHand);

        if (calculateHand(newHand) > 21) {
            setResultMsg("Bust! You lose.");
            setGameState('gameOver');
        }
    };

    const stand = () => {
        setGameState('dealerTurn');
    };

    const doubleDown = () => {
        if (chips < currentBet) return;
        setChips(c => c - currentBet);
        setCurrentBet(b => b * 2);

        const newCard = deck[0];
        const newHand = [...playerHand, newCard];
        setDeck(deck.slice(1));
        setPlayerHand(newHand);

        if (calculateHand(newHand) > 21) {
            setResultMsg("Bust! You lose.");
            setGameState('gameOver');
        } else {
            setGameState('dealerTurn');
        }
    };

    const handleGameOver = (pHand: CardData[], dHand: CardData[]) => {
        const pVal = calculateHand(pHand);
        const dVal = calculateHand(dHand);

        if (pVal > 21) {
            setResultMsg("Bust! You lose.");
        } else if (dVal > 21) {
            setResultMsg("Dealer Busts! You win!");
            setChips(c => c + currentBet * 2);
        } else if (pVal > dVal) {
            setResultMsg("You win!");
            setChips(c => c + currentBet * 2);
        } else if (pVal < dVal) {
            setResultMsg("Dealer wins.");
        } else {
            setResultMsg("Push.");
            setChips(c => c + currentBet);
        }
        setGameState('gameOver');
    };

    useEffect(() => {
        let isSubscribed = true;
        if (gameState === 'dealerTurn') {
            const dealerVal = calculateHand(dealerHand);
            if (dealerVal < 17) {
                const timer = setTimeout(() => {
                    if (!isSubscribed) return;
                    const newCard = deck[0];
                    setDeck(deck.slice(1));
                    setDealerHand([...dealerHand, newCard]);
                }, 800);
                return () => {
                    isSubscribed = false;
                    clearTimeout(timer);
                };
            } else {
                handleGameOver(playerHand, dealerHand);
            }
        }
        return () => {
            isSubscribed = false;
        }
    }, [gameState, dealerHand, deck]);

    const resetForNextHand = () => {
        setPlayerHand([]);
        setDealerHand([]);
        setCurrentBet(0);
        setResultMsg('');
        setGameState('betting');
    };

    return (
        <div className="fixed inset-0 z-[60] bg-[#0a1a11] flex flex-col md:p-6 p-2 animate-in fade-in duration-500 overflow-hidden">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/cubes.png')" }}></div>
            
            <div className="flex-1 bg-gradient-to-b from-[#0e2a1b] to-[#041208] rounded-3xl border-4 border-[#D4AF37]/40 shadow-[inset_0_0_100px_rgba(0,0,0,0.8),0_15px_50px_rgba(0,0,0,0.9)] relative flex flex-col overflow-hidden">
                
                {/* Header */}
                <div className="flex items-center justify-between p-4 md:p-8 relative z-10 border-b border-[#D4AF37]/20 bg-black/40 backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-[#D4AF37] to-[#8B6508] rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.4)]">
                            <Gamepad2 size={24} className="stroke-[2.5]" />
                        </div>
                        <div>
                            <h2 className="text-xl md:text-3xl font-black font-serif text-[#D4AF37] uppercase tracking-widest drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">Manor Blackjack</h2>
                            <p className="text-[10px] md:text-xs text-[#D4AF37]/70 font-sans tracking-[0.2em] uppercase">Round Table Lounge</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-4 md:gap-8">
                        <div className="bg-black/50 border border-[#D4AF37]/30 rounded-lg px-4 py-2 flex items-center gap-3 shadow-inner">
                            <div className="p-1.5 bg-[#D4AF37]/20 rounded-md">
                                <Coins size={16} className="text-[#D4AF37]" />
                            </div>
                            <div className="flex flex-col items-start leading-none">
                                <span className="text-[9px] text-[#D4AF37]/60 uppercase tracking-widest font-black">Chips</span>
                                <span className="text-base md:text-xl text-white font-mono font-black">{chips.toLocaleString()}</span>
                            </div>
                        </div>
                        <button 
                            onClick={onClose}
                            className="w-10 h-10 bg-red-900/40 text-red-400 hover:text-red-300 hover:bg-red-800/60 rounded-full flex items-center justify-center transition-colors border border-red-900/50"
                        >
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="flex-1 relative flex flex-col p-4">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] md:w-[70%] h-[60%] border border-[#D4AF37]/10 rounded-[100%] pointer-events-none flex flex-col items-center justify-center opacity-30">
                        <h2 className="text-[#D4AF37] font-serif font-black text-4xl md:text-6xl tracking-[0.5em] uppercase">Blackjack</h2>
                        <p className="tracking-[0.5em] text-[#D4AF37] font-bold mt-4 uppercase text-center max-w-sm leading-relaxed">Blackjack Pays 3:2<br/>Dealer must hit soft 17</p>
                    </div>

                    {gameState === 'betting' ? (
                        <div className="flex-1 flex flex-col items-center justify-center py-10 md:py-20 relative z-20 overflow-y-auto w-full">
                            <h3 className="text-[#D4AF37] font-serif font-black text-xl md:text-2xl uppercase tracking-widest mb-4">Place Your Bet</h3>
                            <div className="text-5xl md:text-6xl text-white font-mono mb-8 md:mb-12 font-black drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">${currentBet.toLocaleString()}</div>
                            <div className="flex flex-wrap justify-center gap-4 mb-8 md:mb-12">
                                {[10, 50, 100, 500].map(amt => (
                                    <button
                                        key={amt}
                                        onClick={() => {
                                            if (chips >= amt) {
                                                setChips(c => c - amt);
                                                setCurrentBet(b => b + amt);
                                            }
                                        }}
                                        className="w-16 h-16 md:w-20 md:h-20 rounded-full border-[4px] border-dashed border-white/40 bg-gradient-to-br from-yellow-400 to-yellow-600 shadow-[0_0_25px_rgba(255,215,0,0.5)] flex items-center justify-center hover:scale-110 active:scale-95 transition-transform shrink-0"
                                    >
                                        <span className="font-serif font-black text-black text-lg md:text-xl block bg-white/20 px-2 rounded-sm">${amt}</span>
                                    </button>
                                ))}
                            </div>
                            <div className="flex flex-wrap justify-center gap-4">
                                <button onClick={() => { setChips(c => c + currentBet); setCurrentBet(0); }} className="px-6 md:px-8 py-3 bg-red-900 border-2 border-red-500 rounded-lg text-red-100 font-black tracking-wider uppercase hover:bg-red-800 transition-colors">Clear</button>
                                <button disabled={currentBet === 0} onClick={deal} className="px-10 md:px-12 py-3 bg-green-700 border-2 border-green-400 rounded-lg text-white font-black uppercase tracking-[0.2em] hover:bg-green-600 shadow-[0_0_25px_rgba(0,255,0,0.4)] disabled:opacity-50 disabled:shadow-none transition-all">Deal</button>
                            </div>
                            {chips === 0 && currentBet === 0 && (
                                <button onClick={() => setChips(1000)} className="text-[#D4AF37] underline text-sm mt-8 font-bold uppercase tracking-wider hover:text-yellow-300 transition-colors">Restock Chips</button>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col flex-1 justify-between py-6 md:py-10 relative z-20 overflow-y-auto pb-20 w-full min-h-0">
                            {/* Dealer Hand */}
                            <div className="flex flex-col items-center shrink-0">
                                <div className="text-white/50 uppercase tracking-[0.2em] mb-4 text-xs md:text-sm font-bold flex items-center gap-2">
                                    Manor Dealer
                                    {(gameState === 'dealerTurn' || gameState === 'gameOver') && (
                                        <span className="bg-black/50 px-2 py-0.5 rounded text-yellow-400 border border-yellow-400/30">{calculateHand(dealerHand)}</span>
                                    )}
                                </div>
                                <div className="flex justify-center -space-x-10 md:-space-x-12 px-4 w-full max-w-[100vw]">
                                    {dealerHand.map((card, idx) => (
                                        <Card key={`dealer-${idx}`} card={card} hidden={gameState === 'playing' && idx === 1} index={idx} />
                                    ))}
                                </div>
                            </div>

                            {/* Message / Status */}
                            <div className="h-20 flex items-center justify-center my-4 shrink-0">
                                 {gameState === 'gameOver' && (
                                     <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-black/90 border-2 border-[#D4AF37] px-6 md:px-10 py-3 md:py-4 rounded-xl shadow-[0_0_40px_rgba(212,175,55,0.6)] backdrop-blur-md">
                                         <span className="text-[#D4AF37] font-black text-xl md:text-4xl uppercase tracking-widest text-center block">{resultMsg}</span>
                                     </motion.div>
                                 )}
                            </div>

                            {/* Player Hand */}
                            <div className="flex flex-col items-center shrink-0 mt-auto">
                                <div className="flex justify-center -space-x-10 md:-space-x-12 mb-4 px-4 w-full max-w-[100vw]">
                                    {playerHand.map((card, idx) => (
                                        <Card key={`player-${idx}`} card={card} index={idx} />
                                    ))}
                                </div>
                                <div className="text-white/50 uppercase tracking-[0.2em] mt-2 text-xs md:text-sm font-bold flex items-center gap-2 mb-4">
                                    You
                                    {playerHand.length > 0 && (
                                        <span className="bg-black/50 px-2 py-0.5 rounded text-yellow-400 border border-yellow-400/30">{calculateHand(playerHand)}</span>
                                    )}
                                </div>

                                {/* Controls */}
                                <div className="min-h-16 flex items-center justify-center mb-4 pb-12 w-full px-2">
                                    {gameState === 'playing' && (
                                        <div className="flex flex-wrap justify-center gap-2 md:gap-6 w-full">
                                            <button onClick={hit} className="flex-1 max-w-[150px] px-2 sm:px-6 md:px-10 py-3 md:py-4 bg-blue-700/80 backdrop-blur-sm font-black uppercase tracking-[0.2em] text-white text-xs sm:text-base rounded-xl border-b-4 border-blue-900 hover:bg-blue-600 hover:-translate-y-1 active:translate-y-1 active:border-b-0 shadow-[0_0_20px_rgba(0,0,255,0.3)] transition-all">Hit</button>
                                            <button onClick={stand} className="flex-1 max-w-[150px] px-2 sm:px-6 md:px-10 py-3 md:py-4 bg-red-800/80 backdrop-blur-sm font-black uppercase tracking-[0.2em] text-white text-xs sm:text-base rounded-xl border-b-4 border-red-950 hover:bg-red-700 hover:-translate-y-1 active:translate-y-1 active:border-b-0 shadow-[0_0_20px_rgba(255,0,0,0.3)] transition-all">Stand</button>
                                            {playerHand.length === 2 && chips >= currentBet && (
                                                <button onClick={doubleDown} className="flex-1 max-w-[150px] px-2 sm:px-4 md:px-8 py-3 md:py-4 bg-yellow-600/80 backdrop-blur-sm font-black uppercase tracking-[0.2em] text-white text-xs sm:text-base rounded-xl border-b-4 border-yellow-800 hover:bg-yellow-500 hover:-translate-y-1 active:translate-y-1 active:border-b-0 shadow-[0_0_20px_rgba(255,215,0,0.3)] transition-all">Double</button>
                                            )}
                                        </div>
                                    )}
                                    {gameState === 'gameOver' && (
                                        <button onClick={resetForNextHand} className="px-8 md:px-12 py-4 bg-gradient-to-b from-[#D4AF37] to-[#8B6508] border-[3px] border-white text-black font-black uppercase tracking-[0.2em] rounded-full shadow-[0_0_40px_rgba(212,175,55,0.8)] hover:scale-105 active:scale-95 transition-all">Play Again</button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BBCasinoPage;
