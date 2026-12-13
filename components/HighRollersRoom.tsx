import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { 
  Dice5, 
  Coins, 
  Crown, 
  AlertCircle, 
  Heart, 
  Star, 
  Spade, 
  Club, 
  Diamond, 
  RotateCcw, 
  Lock, 
  Unlock, 
  ChevronRight,
  ShieldCheck,
  X,
  Trophy,
  Gem,
  Check,
  Gift
} from 'lucide-react';
import { UserProfile } from '../types';

interface PlayingCard {
  suit: 'Spade' | 'Heart' | 'Club' | 'Diamond';
  value: string;
}

interface HighRollersRoomProps {
  user: UserProfile;
  allUsers: UserProfile[];
  currentWeek: number;
  onUpdateUser: (updatedUser: Partial<UserProfile>) => void;
}

const ROULETTE_NUMBERS = [
  { num: 0, color: 'green' },
  { num: 32, color: 'red' },
  { num: 15, color: 'black' },
  { num: 19, color: 'red' },
  { num: 4, color: 'black' },
  { num: 21, color: 'red' },
  { num: 2, color: 'black' },
  { num: 25, color: 'red' },
  { num: 17, color: 'black' },
  { num: 34, color: 'red' },
  { num: 6, color: 'black' },
  { num: 27, color: 'red' },
  { num: 13, color: 'black' },
  { num: 36, color: 'red' },
  { num: 11, color: 'black' },
  { num: 30, color: 'red' },
  { num: 8, color: 'black' },
  { num: 23, color: 'red' },
  { num: 10, color: 'black' },
  { num: 5, color: 'red' },
  { num: 24, color: 'black' },
  { num: 16, color: 'red' },
  { num: 33, color: 'black' },
  { num: 1, color: 'red' },
  { num: 20, color: 'black' },
  { num: 14, color: 'red' },
  { num: 31, color: 'black' },
  { num: 9, color: 'red' },
  { num: 22, color: 'black' },
  { num: 18, color: 'red' },
  { num: 29, color: 'black' },
  { num: 7, color: 'red' },
  { num: 28, color: 'black' },
  { num: 12, color: 'red' },
  { num: 35, color: 'black' },
  { num: 3, color: 'red' },
  { num: 26, color: 'black' }
];

const REEL_STRIP_SYMBOLS = ['Star', 'Bar', 'Crown', 'Diamond', 'Gem', 'Star', 'Diamond', 'Crown', 'Bar', 'Gem'];

const renderSlotSymbolIcon = (symbol: string) => {
  switch (symbol) {
    case 'Star':
      return <Star className="w-9 h-9 sm:w-10 sm:h-10 text-amber-500 fill-amber-400 stroke-amber-700 stroke-[1.5]" />;
    case 'Crown':
      return <Crown className="w-9 h-9 sm:w-10 sm:h-10 text-amber-600 fill-amber-500 stroke-amber-800 stroke-[1.5]" />;
    case 'Diamond':
      return <Diamond className="w-9 h-9 sm:w-10 sm:h-10 text-sky-700 fill-sky-600 stroke-sky-950 stroke-[1.5]" />;
    case 'Gem':
      return <Gem className="w-9 h-9 sm:w-10 sm:h-10 text-emerald-700 fill-emerald-600 stroke-emerald-950 stroke-[1.5]" />;
    case 'Bar':
      return (
        <div className="w-11 h-7 sm:w-12 sm:h-7 rounded bg-gradient-to-b from-stone-800 to-black flex items-center justify-center border border-amber-600/70 shadow-sm">
          <span className="text-amber-400 font-black text-[11px] tracking-wider font-mono">BAR</span>
        </div>
      );
    case 'Heart':
      return <Heart className="w-9 h-9 sm:w-10 sm:h-10 text-red-600 fill-red-600 stroke-red-950 stroke-[1.5]" />;
    default:
      return <Star className="w-9 h-9 sm:w-10 sm:h-10 text-amber-500 fill-amber-400" />;
  }
};

export const HighRollersRoom: React.FC<HighRollersRoomProps> = ({
  user,
  allUsers,
  currentWeek,
  onUpdateUser,
}) => {
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Game states
  const [drawnCards, setDrawnCards] = useState<PlayingCard[]>([]);
  const [revealedCardCount, setRevealedCardCount] = useState(0);
  const [slotResults, setSlotResults] = useState<string[]>(['Star', 'Star', 'Star']);
  const [isSpinningSlots, setIsSpinningSlots] = useState(false);
  const [reelsSpinning, setReelsSpinning] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [rouletteChoice, setRouletteChoice] = useState<'Red' | 'Black' | null>(null);
  const [rouletteWinningPocket, setRouletteWinningPocket] = useState<{ num: number; color: string } | null>(null);
  const [highLowCards, setHighLowCards] = useState<PlayingCard[]>([]);
  const [highLowStep, setHighLowStep] = useState<'initial' | 'guessed'>('initial');
  
  const [result, setResult] = useState<{
    success: boolean;
    pointsWon: number;
    message: string;
    gameId: string;
    wasFreeTry?: boolean;
  } | null>(null);

  const bbBux = user.lifetimePoints || 0;
  const isVip = (user.badges || []).includes('VIP_High_Roller');
  const isFreeFirstTry = !user.highRollerFirstPlayFreeUsed;
  
  // 20-Hour Cooldown Logic
  const lastPlayed = user.highRollerLastPlayedTimestamp || 0;
  const cooldownPeriod = 20 * 60 * 60 * 1000; // 20 hours in milliseconds
  const lockExpiration = lastPlayed + cooldownPeriod;
  const isLocked = lockExpiration > Date.now() && user.role !== 'admin';

  const [timeLeft, setTimeLeft] = useState<{ h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    if (!isLocked) {
      setTimeLeft(null);
      return;
    }
    const updateCountdown = () => {
      const diff = Math.max(0, lockExpiration - Date.now());
      if (diff === 0) {
        setTimeLeft(null);
        return;
      }
      setTimeLeft({
        h: Math.floor(diff / (1000 * 60 * 60)),
        m: Math.floor((diff / 1000 / 60) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [lockExpiration, isLocked]);

  const handleAdminResetCooldown = () => {
    onUpdateUser({
      highRollerLastPlayedTimestamp: 0,
      highRollerLastPlayedWeek: 0,
    });
  };

  const GAMES = [
    {
      id: 'coin',
      name: 'Roulette Deck',
      deckName: 'Roulette Deck',
      cardTitle: 'Ace of Hearts',
      tagline: 'Pick Red or Black',
      cost: 30,
      icon: Coins,
      cardRank: 'A',
      suit: 'Heart' as const,
      sealText: 'ROULETTE DECK',
      oddsDisplay: 'ODDS: 1:1',
      deckCardCount: '52 CARDS',
      payoutDisplay: '100 Bux',
      description: 'Choose Red or Black. If the wheel lands on your color, win 100 BB Bux.',
      maxWin: 100,
    },
    {
      id: 'slots',
      name: 'BB Slots Deck',
      deckName: 'Slots Deck',
      cardTitle: 'Jack of Diamonds',
      tagline: '3-Reel Match',
      cost: 65,
      icon: Dice5,
      cardRank: 'J',
      suit: 'Diamond' as const,
      sealText: 'SLOTS DECK',
      oddsDisplay: 'TOP: 175 BUX',
      deckCardCount: '52 CARDS',
      payoutDisplay: 'Up to 175 Bux',
      description: 'Spin 3 reels. Match any 2 symbols to win 130 Bux, or hit 3 Stars for the 175 Bux jackpot.',
      maxWin: 175,
    },
    {
      id: 'blackjack',
      name: 'High-Low Deck',
      deckName: 'High-Low Deck',
      cardTitle: 'Queen of Spades',
      tagline: 'Higher or Lower',
      cost: 90,
      icon: Spade,
      cardRank: 'Q',
      suit: 'Spade' as const,
      sealText: 'HIGH-LOW DECK',
      oddsDisplay: 'TOP: 200 BUX',
      deckCardCount: '52 CARDS',
      payoutDisplay: '200 Bux',
      description: 'The dealer reveals a card. Guess if the next card is Higher or Lower to win 200 Bux.',
      maxWin: 200,
    },
    {
      id: 'poker',
      name: 'Veto Poker Deck',
      deckName: 'Poker Deck',
      cardTitle: 'King of Clubs',
      tagline: '5-Card Poker',
      cost: 30,
      icon: Club,
      cardRank: 'K',
      suit: 'Club' as const,
      sealText: 'POKER DECK',
      oddsDisplay: 'TOP: 90 BUX',
      deckCardCount: '52 CARDS',
      payoutDisplay: '90 Bux',
      description: 'Deal a 5-card hand. Hit a Full House or better to win the 90 Bux jackpot.',
      maxWin: 90,
    }
  ];

  const handleStartGame = (gameId: string, option?: 'Red' | 'Black') => {
    if (isLocked) return;

    const game = GAMES.find(g => g.id === gameId);
    if (!game) return;
    
    const isFreeTry = !user.highRollerFirstPlayFreeUsed;
    const effectiveCost = isFreeTry ? 0 : game.cost;

    if (bbBux < effectiveCost && user.role !== 'admin') {
      return;
    }

    setResult(null);
    setIsPlaying(true);
    setActiveGame(gameId);

    // 1. ROULETTE LOGIC
    if (gameId === 'coin') {
      const choice = option || 'Red';
      setRouletteChoice(choice);

      // Pick random pocket from roulette numbers
      const winningPocket = ROULETTE_NUMBERS[Math.floor(Math.random() * ROULETTE_NUMBERS.length)];
      setRouletteWinningPocket(winningPocket);

      const success = winningPocket.color.toLowerCase() === choice.toLowerCase();
      const won = success ? 100 : 0;
      const msg = success 
        ? `The ball landed on ${winningPocket.color.toUpperCase()} ${winningPocket.num}! You won 100 BB Bux!`
        : `The ball landed on ${winningPocket.color.toUpperCase()} ${winningPocket.num}. You did not win this time.`;

      finalizeGame(game, won, success, msg, 2400);
    } 
    // 2. SLOTS LOGIC
    else if (gameId === 'slots') {
      setIsSpinningSlots(true);
      setReelsSpinning([true, true, true]);

      const symbols = ['Gem', 'Crown', 'Star', 'Diamond', 'Bar'];
      const roll = Math.random();
      let finalSlots: string[] = [];
      let won = 0;
      let success = false;
      let msg = '';

      if (roll > 0.82) {
        // Jackpot 3 Stars
        won = 175;
        success = true;
        msg = 'TRIPLE STARS JACKPOT! You won 175 BB Bux!';
        finalSlots = ['Star', 'Star', 'Star'];
      } else if (roll > 0.45) {
        // Matched 2
        won = 130;
        success = true;
        msg = 'Matched 2 symbols! You won 130 BB Bux!';
        const match = symbols[Math.floor(Math.random() * symbols.length)];
        let diff = symbols[Math.floor(Math.random() * symbols.length)];
        while (diff === match) diff = symbols[Math.floor(Math.random() * symbols.length)];
        finalSlots = [match, match, diff].sort(() => Math.random() - 0.5);
      } else {
        // No match
        won = 0;
        success = false;
        msg = 'No matching symbols this spin. Better luck next time!';
        let a = symbols[Math.floor(Math.random() * symbols.length)];
        let b = symbols[Math.floor(Math.random() * symbols.length)];
        while (b === a) b = symbols[Math.floor(Math.random() * symbols.length)];
        let c = symbols[Math.floor(Math.random() * symbols.length)];
        while (c === a || c === b) c = symbols[Math.floor(Math.random() * symbols.length)];
        finalSlots = [a, b, c];
      }

      setSlotResults(finalSlots);

      // Stagger reel stops: Reel 1 at 1000ms, Reel 2 at 1700ms, Reel 3 at 2400ms
      setTimeout(() => {
        setReelsSpinning([false, true, true]);
      }, 1000);

      setTimeout(() => {
        setReelsSpinning([false, false, true]);
      }, 1700);

      setTimeout(() => {
        setReelsSpinning([false, false, false]);
        setIsSpinningSlots(false);
      }, 2400);

      finalizeGame(game, won, success, msg, 2700);
    } 
    // 3. HIGH-LOW INITIAL DEAL
    else if (gameId === 'blackjack') {
      const suits = ['Spade', 'Heart', 'Club', 'Diamond'] as const;
      const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
      
      // Deal first card (avoid 2 and A so player always has a fun decision)
      const starterValues = ['4', '5', '6', '7', '8', '9', '10', 'J'];
      const card1 = {
        suit: suits[Math.floor(Math.random() * suits.length)],
        value: starterValues[Math.floor(Math.random() * starterValues.length)]
      };
      
      setHighLowCards([card1]);
      setHighLowStep('initial');
      // Game waits for player's guess in handleHighLowGuess
    } 
    // 4. VETO POKER LOGIC
    else if (gameId === 'poker') {
      const suits = ['Spade', 'Heart', 'Club', 'Diamond'] as const;
      const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
      const roll = Math.random();

      let hand: PlayingCard[] = [];
      let won = 0;
      let success = false;
      let msg = '';

      if (roll > 0.60) {
        // Full House
        won = 90;
        success = true;
        msg = 'FULL HOUSE! You hit the 90 BB Bux Jackpot!';
        const fhSuit1 = suits[Math.floor(Math.random() * suits.length)];
        const fhSuit2 = suits[Math.floor(Math.random() * suits.length)];
        const v1 = values[Math.floor(Math.random() * values.length)];
        let v2 = values[Math.floor(Math.random() * values.length)];
        while (v1 === v2) v2 = values[Math.floor(Math.random() * values.length)];
        
        hand = [
          { suit: fhSuit1, value: v1 },
          { suit: suits[Math.floor(Math.random() * suits.length)], value: v1 },
          { suit: suits[Math.floor(Math.random() * suits.length)], value: v1 },
          { suit: fhSuit2, value: v2 },
          { suit: suits[Math.floor(Math.random() * suits.length)], value: v2 }
        ].sort(() => Math.random() - 0.5);
      } else {
        // High card or single pair
        won = 0;
        success = false;
        msg = 'Pair of Jacks. The pot goes to the house!';
        const usedVals = new Set<string>();
        for (let i = 0; i < 5; ++i) {
          let v = values[Math.floor(Math.random() * values.length)];
          while (usedVals.has(v)) v = values[Math.floor(Math.random() * values.length)];
          usedVals.add(v);
          hand.push({
            suit: suits[Math.floor(Math.random() * suits.length)],
            value: v
          });
        }
      }

      setDrawnCards(hand);
      setRevealedCardCount(0);

      // Reveal cards one-by-one
      [1, 2, 3, 4, 5].forEach((count, idx) => {
        setTimeout(() => {
          setRevealedCardCount(count);
        }, 400 + idx * 350);
      });

      finalizeGame(game, won, success, msg, 2400);
    }
  };

  // HIGH-LOW PLAYER GUESS HANDLER
  const handleHighLowGuess = (guess: 'Higher' | 'Lower') => {
    const suits = ['Spade', 'Heart', 'Club', 'Diamond'] as const;
    const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
    
    const game = GAMES.find(g => g.id === 'blackjack')!;
    const card2 = {
      suit: suits[Math.floor(Math.random() * suits.length)],
      value: values[Math.floor(Math.random() * values.length)]
    };
    
    setHighLowCards(prev => [...prev, card2]);
    setHighLowStep('guessed');
    
    const val1 = values.indexOf(highLowCards[0].value);
    const val2 = values.indexOf(card2.value);
    
    let success = false;
    if (guess === 'Higher' && val2 > val1) success = true;
    if (guess === 'Lower' && val2 < val1) success = true;
    
    const won = success ? 200 : 0;
    const msg = success 
      ? `Correct! Second card was ${card2.value}, which is ${guess.toLowerCase()} than ${highLowCards[0].value}. Won 200 BB Bux!` 
      : val2 === val1 
        ? `Tie (${card2.value} vs ${highLowCards[0].value}). The house takes ties.` 
        : `Second card was ${card2.value}, not ${guess.toLowerCase()} than ${highLowCards[0].value}. Better luck next time!`;
    
    finalizeGame(game, won, success, msg, 1000);
  };

  // CANCEL HIGH-LOW BEFORE GUESSING
  const handleCancelHighLow = () => {
    setIsPlaying(false);
    setActiveGame(null);
    setHighLowCards([]);
    setHighLowStep('initial');
    setResult(null);
  };

  // CLOSE GAME MODAL ONCE USER HAS VERIFIED
  const handleCloseGameModal = () => {
    setIsPlaying(false);
    setActiveGame(null);
    setHighLowStep('initial');
  };

  // COMMON FINALIZE METHOD
  const finalizeGame = (
    game: { id: string; name: string; cost: number },
    won: number,
    success: boolean,
    message: string,
    delayMs: number
  ) => {
    const isFreeTry = !user.highRollerFirstPlayFreeUsed;
    const effectiveCost = isFreeTry ? 0 : game.cost;
    const netPoints = won - effectiveCost;
    const historyEntries = [...(user.pointsHistory || [])];
    
    if (effectiveCost > 0) {
      historyEntries.unshift({ 
        id: Date.now().toString() + "-cost", 
        timestamp: Date.now(), 
        amount: -effectiveCost, 
        reason: `Played ${game.name}`, 
        week: currentWeek 
      });
    } else if (isFreeTry) {
      historyEntries.unshift({ 
        id: Date.now().toString() + "-free", 
        timestamp: Date.now(), 
        amount: 0, 
        reason: `Played ${game.name} (Free First Pick!)`, 
        week: currentWeek 
      });
    }

    if (won > 0) {
      historyEntries.unshift({ 
        id: Date.now().toString() + "-win", 
        timestamp: Date.now() + 10, 
        amount: won, 
        reason: `Won at ${game.name}${isFreeTry ? ' (Free First Pick!)' : ''}`, 
        week: currentWeek 
      });
    }

    onUpdateUser({ 
      highRollerLastPlayedWeek: currentWeek,
      highRollerLastPlayedTimestamp: Date.now(),
      highRollerFirstPlayFreeUsed: true,
      lifetimePoints: Math.max(0, bbBux + netPoints),
      pointsHistory: historyEntries
    });

    setTimeout(() => {
      setResult({
        success,
        pointsWon: won,
        message,
        gameId: game.id,
        wasFreeTry: isFreeTry
      });

      if (success) {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#FFD700', '#FFA500', '#FFFFFF', '#D4AF37']
        });
      }
      // Note: Modal stays open so the user can verify their reels, cards, or wheel!
    }, delayMs);
  };

  // UNLOCK VIP BADGE
  const handleUnlockVip = () => {
    if (isVip) return;
    const cost = 100;
    if (bbBux < cost && user.role !== 'admin') {
      return;
    }

    const newBadges = [...(user.badges || [])];
    if (!newBadges.includes('VIP_High_Roller')) {
      newBadges.push('VIP_High_Roller');
    }

    const historyEntries = [...(user.pointsHistory || [])];
    historyEntries.unshift({
      id: Date.now().toString() + "-vip",
      timestamp: Date.now(),
      amount: -cost,
      reason: 'Unlocked High Roller VIP Badge',
      week: currentWeek
    });

    onUpdateUser({
      lifetimePoints: Math.max(0, bbBux - cost),
      pointsHistory: historyEntries,
      badges: newBadges
    });

    confetti({
      particleCount: 75,
      spread: 80,
      origin: { y: 0.5 },
      colors: ['#FFD700', '#E5C158', '#FFFFFF']
    });

    setResult({
      success: true,
      pointsWon: 0,
      message: 'VIP badge unlocked! A gold VIP badge is now shown on your profile and the leaderboards.',
      gameId: 'vip'
    });
  };

  return (
    <div className="min-h-screen bg-[#0e1511] text-stone-200 py-6 sm:py-8 px-4 sm:px-6 lg:px-8 flex flex-col font-sans select-none">
      <div className="max-w-5xl w-full mx-auto flex-1 flex flex-col">
        
        {/* Top Status Bar */}
        <div className="mb-6 px-4 py-2.5 bg-black/50 border border-stone-800 rounded-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              High Rollers Room
            </span>
          </div>

          <div className="text-xs font-mono text-stone-400 truncate">
            <span>Rules: 1 pick every 20 hours · {isFreeFirstTry ? 'First pick free! · ' : ''}BB Bux wagers</span>
          </div>
        </div>

        {/* Free First Pick Alert */}
        {isFreeFirstTry && (
          <div className="mb-6 p-4 sm:p-5 bg-emerald-950/40 border border-emerald-700/60 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <div className="w-10 h-10 rounded-lg bg-emerald-900/60 border border-emerald-600/60 flex items-center justify-center text-emerald-400 shrink-0">
                <Gift size={20} />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300 bg-emerald-900/60 px-2 py-0.5 rounded border border-emerald-700/60">
                  Free First Pick
                </span>
                <p className="text-sm font-semibold text-white mt-1">
                  Your first play is on the house! Pick any casino deck below for 0 BB Bux.
                </p>
              </div>
            </div>
            
            <div className="shrink-0 px-4 py-2 bg-black/60 border border-emerald-700/60 rounded-lg text-center">
              <span className="text-[10px] uppercase font-mono tracking-wider text-stone-400 block font-semibold">Cost</span>
              <span className="text-lg font-mono font-bold text-emerald-400">0 Bux</span>
            </div>
          </div>
        )}

        {/* Room Header & Chip Balance */}
        <header className="mb-8 bg-black/40 border border-stone-800 rounded-2xl p-6 sm:p-7 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <img
              src="https://i.imgur.com/6GLh9nd.png"
              alt="High Rollers Room"
              className="h-28 sm:h-36 md:h-40 w-auto max-w-full object-contain mb-2"
            />
            <p className="text-stone-300 text-sm max-w-lg">
              Wager BB Bux on casino card decks to win bonus points. You can place one wager every 20 hours.
            </p>
          </div>

          {/* Balance Box */}
          <div className="flex items-center gap-3 shrink-0">
            {isVip && (
              <div className="flex flex-col items-center justify-center p-3 bg-amber-950/30 border border-amber-500/40 rounded-xl text-center">
                <Crown size={20} className="text-amber-400" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 mt-1">
                  VIP
                </span>
              </div>
            )}

            <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-4 sm:p-5 min-w-[200px] text-right shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b border-stone-800 pb-1.5 mb-2 text-xs">
                <span className="text-stone-400 font-medium">Balance</span>
                <span className="font-mono font-bold text-amber-400">BB Bux</span>
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <Coins size={18} className="text-amber-400 shrink-0" />
                <span className="text-3xl font-mono font-bold text-white tracking-tight">
                  {bbBux.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* 20-Hour Lockout Timer */}
        {isLocked && (
          <div className="mb-8 p-6 bg-black/60 border border-stone-800 rounded-2xl text-center shadow-md">
            <div className="max-w-md mx-auto flex flex-col items-center">
              <div className="w-12 h-12 rounded-xl bg-stone-900 border border-stone-700 flex items-center justify-center mb-3 text-amber-400">
                <Lock size={22} />
              </div>
              
              <h2 className="text-xl font-bold uppercase tracking-wide text-white mb-1">
                20-Hour Cooldown Active
              </h2>
              
              <p className="text-stone-400 text-xs sm:text-sm mb-4">
                You already placed your wager for this cycle. Next play available in:
              </p>

              {timeLeft && (
                <div className="flex gap-2.5 justify-center mb-3">
                  {[
                    { label: 'HOURS', value: timeLeft.h },
                    { label: 'MINUTES', value: timeLeft.m },
                    { label: 'SECONDS', value: timeLeft.s }
                  ].map((t, i) => (
                    <div key={i} className="flex flex-col items-center">
                      <div className="bg-stone-950 border border-stone-800 rounded-lg px-3.5 py-2 min-w-[60px]">
                        <span className="text-2xl font-mono font-bold text-stone-100">
                          {t.value.toString().padStart(2, '0')}
                        </span>
                      </div>
                      <span className="text-[10px] uppercase tracking-wider text-stone-400 mt-1 font-mono">
                        {t.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {user.role === 'admin' && (
                <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                  <button
                    onClick={handleAdminResetCooldown}
                    className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Unlock size={13} /> Admin: Reset Timer
                  </button>
                  <button
                    onClick={() => onUpdateUser({ highRollerFirstPlayFreeUsed: false })}
                    className="px-3 py-1.5 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <RotateCcw size={13} /> Admin: Reset Free Pick
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 5. GAME PLAY MODAL */}
        <AnimatePresence>
          {isPlaying && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <div className={`flex flex-col items-center w-full bg-[#0d1510] border border-[#c5a059]/50 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden ${activeGame === 'poker' ? 'max-w-xl' : 'max-w-md'}`}>
                
                {/* Brushed Brass Top Trim */}
                <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-[#c5a059]/70 to-transparent" />

                {/* Close Button */}
                <button
                  onClick={handleCloseGameModal}
                  className="absolute top-3.5 right-3.5 text-stone-400 hover:text-white p-1 rounded-lg hover:bg-stone-800 transition-colors z-30 cursor-pointer"
                  title="Close Table"
                >
                  <X size={18} />
                </button>

                {/* A. ROULETTE WHEEL ANIMATION */}
                {activeGame === 'coin' && (
                  <div className="flex flex-col items-center my-3 w-full">
                    <div className="text-xs font-mono uppercase tracking-widest text-[#c5a059] font-semibold mb-3">
                      Selected Bet: <span className={rouletteChoice === 'Red' ? 'text-red-400 font-bold' : 'text-stone-200 font-bold'}>{rouletteChoice?.toUpperCase()}</span>
                    </div>

                    <div className="relative w-40 h-40 flex items-center justify-center mb-4">
                      <motion.div 
                        animate={{ rotate: 360 * 6 }} 
                        transition={{ duration: 2.2, ease: 'easeOut' }} 
                        className="w-full h-full rounded-full border-4 border-[#8c6d2d] p-1 bg-[#1a120c] relative shadow-md flex items-center justify-center"
                      >
                        {/* Realistic Mahogany Wheel Track */}
                        <div className="w-full h-full rounded-full border-2 border-dashed border-stone-600/50 flex items-center justify-center bg-[#0d1611]">
                          <div className="w-16 h-16 rounded-full bg-[#2a1d13] border border-[#c5a059] flex items-center justify-center shadow-inner">
                            <Coins size={22} className="text-[#c5a059]" />
                          </div>
                        </div>
                      </motion.div>

                      {/* Ivory Roulette Ball */}
                      <motion.div 
                        animate={{ rotate: -360 * 8 }} 
                        transition={{ duration: 2.2, ease: 'easeOut' }}
                        className="absolute inset-0 pointer-events-none"
                      >
                        <div className="w-3.5 h-3.5 rounded-full bg-[#fdfbf7] shadow-md mx-auto -mt-1.5 border border-stone-300" />
                      </motion.div>
                    </div>

                    {rouletteWinningPocket && result && (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-stone-900 border-stone-700 text-xs font-mono mb-2">
                        <span className="text-stone-400">Winning Pocket:</span>
                        <span className={`font-bold px-2 py-0.5 rounded text-white ${
                          rouletteWinningPocket.color === 'red' ? 'bg-[#991b1b]' : rouletteWinningPocket.color === 'green' ? 'bg-[#1b4332]' : 'bg-[#18181b]'
                        }`}>
                          {rouletteWinningPocket.color.toUpperCase()} {rouletteWinningPocket.num}
                        </span>
                      </div>
                    )}

                    <p className="text-xs font-mono text-stone-300 uppercase tracking-wider">
                      {!result ? 'Spinning wheel...' : 'Ball landed in pocket!'}
                    </p>
                  </div>
                )}

                {/* B. AUTHENTIC MECHANICAL SLOTS REELS */}
                {activeGame === 'slots' && (
                  <div className="flex flex-col items-center my-2 w-full">
                    {/* Header */}
                    <div className="text-xs font-mono font-bold uppercase tracking-widest text-[#c5a059] mb-3">
                      3-Reel Slot Machine
                    </div>

                    {/* Mechanical Slot Cabinet Box */}
                    <div className="relative p-4 sm:p-5 bg-[#151c17] border border-stone-700/80 rounded-xl shadow-lg mb-3 w-full max-w-[340px]">
                      
                      {/* Top Cabinet Header with Screws */}
                      <div className="flex justify-between items-center mb-3 px-1 border-b border-stone-800 pb-2">
                        <div className="w-2 h-2 rounded-full bg-stone-700 border border-stone-600" />
                        <span className="text-[10px] font-mono tracking-widest text-stone-400 font-bold uppercase">
                          3-REEL SLOT MACHINE
                        </span>
                        <div className="w-2 h-2 rounded-full bg-stone-700 border border-stone-600" />
                      </div>

                      {/* Reels Window with Traditional Payline */}
                      <div className="relative flex items-center justify-center">
                        {/* Left Payline Pointer */}
                        <div className="absolute -left-3 text-red-600 font-black text-xs z-30 select-none">
                          ▶
                        </div>

                        {/* Classic Center Red Hairline Payline */}
                        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1.5px] bg-red-600/80 pointer-events-none z-30 shadow-sm" />

                        {/* 3 Reels Row */}
                        <div className="flex gap-2 sm:gap-3 justify-center relative z-10">
                          {slotResults.map((sym, idx) => {
                            const isSpinning = reelsSpinning[idx];
                            const isReelMatched = !isSpinningSlots && (
                              (idx === 0 && (slotResults[0] === slotResults[1] || slotResults[0] === slotResults[2])) ||
                              (idx === 1 && (slotResults[1] === slotResults[0] || slotResults[1] === slotResults[2])) ||
                              (idx === 2 && (slotResults[2] === slotResults[0] || slotResults[2] === slotResults[1]))
                            );
                            const isJackpot = !isSpinningSlots && slotResults.every(s => s === 'Star');

                            return (
                              <div
                                key={idx}
                                className={`w-20 sm:w-24 h-28 sm:h-32 bg-[#FAF8F2] rounded-lg border overflow-hidden relative flex items-center justify-center transition-all duration-200 ${
                                  isJackpot
                                    ? 'border-amber-500 ring-2 ring-amber-500/80 shadow-md'
                                    : isReelMatched
                                      ? 'border-emerald-600 ring-2 ring-emerald-600/70 shadow-sm'
                                      : 'border-stone-400 shadow-inner'
                                }`}
                              >
                                {/* 3D Cylindrical Drum Shadow Vignette */}
                                <div className="absolute top-0 inset-x-0 h-6 bg-gradient-to-b from-stone-400/50 to-transparent pointer-events-none z-20" />
                                <div className="absolute bottom-0 inset-x-0 h-6 bg-gradient-to-t from-stone-400/50 to-transparent pointer-events-none z-20" />

                                {/* Spinning Wheel Drum Animation Strip */}
                                {isSpinning ? (
                                  <motion.div
                                    animate={{ y: [-380, 0] }}
                                    transition={{
                                      repeat: Infinity,
                                      duration: 0.2 + idx * 0.05,
                                      ease: 'linear'
                                    }}
                                    className="flex flex-col items-center justify-start filter blur-[0.4px] select-none pointer-events-none"
                                  >
                                    {REEL_STRIP_SYMBOLS.map((s, sIdx) => (
                                      <div key={sIdx} className="h-24 sm:h-28 flex flex-col items-center justify-center shrink-0">
                                        <div className="p-1">
                                          {renderSlotSymbolIcon(s)}
                                        </div>
                                        <span className="text-[9px] font-mono font-bold text-stone-600 uppercase tracking-wider">{s}</span>
                                      </div>
                                    ))}
                                  </motion.div>
                                ) : (
                                  /* Locked Target Symbol with Spring Bounce */
                                  <motion.div
                                    key={`locked-${sym}`}
                                    initial={{ y: -35, opacity: 0.7 }}
                                    animate={{ 
                                      y: [-20, 6, -2, 0], 
                                      opacity: 1 
                                    }}
                                    transition={{ 
                                      duration: 0.4, 
                                      ease: 'easeOut' 
                                    }}
                                    className="flex flex-col items-center justify-center h-full w-full relative z-10"
                                  >
                                    <div className="p-1">
                                      {renderSlotSymbolIcon(sym)}
                                    </div>
                                    <span className={`text-[10px] font-mono font-bold mt-0.5 uppercase tracking-widest ${
                                      isJackpot ? 'text-amber-800' : isReelMatched ? 'text-emerald-800' : 'text-stone-800'
                                    }`}>
                                      {sym}
                                    </span>
                                  </motion.div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Right Payline Pointer */}
                        <div className="absolute -right-3 text-red-600 font-black text-xs z-30 select-none">
                          ◀
                        </div>
                      </div>

                      {/* Cabinet Bottom Frame */}
                      <div className="flex flex-col items-center mt-3 pt-2 border-t border-stone-800 px-1 text-center">
                        <div className="flex justify-between items-center w-full mb-1">
                          <div className="w-2 h-2 rounded-full bg-stone-700 border border-stone-600" />
                          <span className="text-[9px] font-mono tracking-wider text-stone-400 font-bold uppercase">
                            MATCH 2 FOR 130 BUX · 3 STARS FOR 175 BUX
                          </span>
                          <div className="w-2 h-2 rounded-full bg-stone-700 border border-stone-600" />
                        </div>
                        <span className="text-[7.5px] font-mono text-stone-500 uppercase tracking-wider">
                          ©️ Big Cocos: Powerplay · All malfunctions void payouts
                        </span>
                      </div>
                    </div>

                    {/* Reel Status Indicators */}
                    <div className="grid grid-cols-3 gap-2 w-full max-w-[340px] mb-2">
                      {[0, 1, 2].map((idx) => {
                        const isSpinning = reelsSpinning[idx];
                        return (
                          <div 
                            key={idx} 
                            className={`py-1 px-1 rounded border text-center transition-all ${
                              isSpinning 
                                ? 'bg-stone-800/80 border-stone-700 text-stone-300' 
                                : 'bg-[#122b1e] border-[#22573c] text-emerald-300'
                            }`}
                          >
                            <span className="text-[9px] font-mono uppercase tracking-wider flex items-center justify-center gap-1">
                              {isSpinning ? 'Spinning...' : 'Locked'}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Bottom Status Message */}
                    <div className="h-6 flex items-center justify-center">
                      {isSpinningSlots ? (
                        <p className="text-xs font-mono text-stone-300 uppercase tracking-wider">
                          Spinning Reels...
                        </p>
                      ) : (
                        <p className={`text-xs font-mono font-bold uppercase tracking-wider ${
                          slotResults.every(s => s === 'Star')
                            ? 'text-amber-400'
                            : (slotResults[0] === slotResults[1] || slotResults[1] === slotResults[2] || slotResults[0] === slotResults[2])
                              ? 'text-emerald-400'
                              : 'text-stone-400'
                        }`}>
                          {slotResults.every(s => s === 'Star')
                            ? '★ TRIPLE STARS JACKPOT (175 BUX) ★'
                            : (slotResults[0] === slotResults[1] || slotResults[1] === slotResults[2] || slotResults[0] === slotResults[2])
                              ? '★ 2-REEL MATCH WINNER (130 BUX) ★'
                              : 'No Match'}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* C. HIGH-LOW CARD GUESS */}
                {activeGame === 'blackjack' && highLowCards.length > 0 && (
                  <div className="flex flex-col items-center my-3 w-full">
                    <div className="text-xs font-mono uppercase tracking-widest text-[#c5a059] font-bold mb-3">
                      Guess Higher or Lower
                    </div>

                    <div className="flex justify-center gap-4 mb-5">
                      {highLowCards.map((card, idx) => {
                        const isRed = card.suit === 'Heart' || card.suit === 'Diamond';
                        const SuitIcon = card.suit === 'Heart' ? Heart : (card.suit === 'Spade' ? Spade : (card.suit === 'Club' ? Club : Diamond));
                        return (
                          <div 
                            key={idx}
                            className="w-22 h-32 sm:w-26 sm:h-36 bg-[#FAF8F2] border border-stone-400 rounded-lg p-2.5 flex flex-col justify-between shadow-md relative overflow-hidden"
                          >
                            <div className="absolute inset-1 border border-stone-300/80 rounded pointer-events-none" />

                            <div className={`flex flex-col items-center leading-none self-start relative z-10 ${isRed ? 'text-[#DC2626]' : 'text-[#18181B]'}`}>
                              <span className="text-base sm:text-lg font-serif font-black">{card.value}</span>
                              <SuitIcon size={13} className={`mt-0.5 ${isRed ? 'fill-[#DC2626]' : 'fill-[#18181B]'}`} />
                            </div>

                            <div className="self-center my-auto relative z-10">
                              <SuitIcon size={34} className={isRed ? 'text-[#DC2626] fill-[#DC2626]' : 'text-[#18181B] fill-[#18181B]'} />
                            </div>

                            <div className={`flex flex-col items-center leading-none self-end rotate-180 relative z-10 ${isRed ? 'text-[#DC2626]' : 'text-[#18181B]'}`}>
                              <span className="text-base sm:text-lg font-serif font-black">{card.value}</span>
                              <SuitIcon size={13} className={`mt-0.5 ${isRed ? 'fill-[#DC2626]' : 'fill-[#18181B]'}`} />
                            </div>
                          </div>
                        );
                      })}
                      {highLowStep === 'initial' && (
                        <div className="w-22 h-32 sm:w-26 sm:h-36 bg-[#7f1d1d] border-2 border-stone-200 rounded-lg p-2 flex flex-col items-center justify-center shadow-md relative overflow-hidden">
                          <div 
                            className="absolute inset-1 border border-white/20 rounded"
                            style={{
                              backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 5px)'
                            }}
                          />
                          <span className="text-2xl text-amber-200 font-serif font-bold relative z-10">?</span>
                          <span className="text-[9px] font-mono text-white/80 uppercase tracking-widest mt-1 relative z-10">NEXT CARD</span>
                        </div>
                      )}
                    </div>

                    {highLowStep === 'initial' ? (
                      <div className="w-full space-y-2 max-w-xs">
                        <div className="flex gap-2.5">
                          <button 
                            onClick={() => handleHighLowGuess('Higher')} 
                            className="flex-1 py-2.5 bg-[#1b4332] hover:bg-[#2d6a4f] text-emerald-100 font-mono font-bold uppercase tracking-wider text-xs rounded-lg border border-[#40916c] transition-all cursor-pointer shadow-sm active:scale-95"
                          >
                            ▲ HIGHER
                          </button>
                          <button 
                            onClick={() => handleHighLowGuess('Lower')} 
                            className="flex-1 py-2.5 bg-[#7f1d1d] hover:bg-[#991b1b] text-red-100 font-mono font-bold uppercase tracking-wider text-xs rounded-lg border border-[#b91c1c] transition-all cursor-pointer shadow-sm active:scale-95"
                          >
                            ▼ LOWER
                          </button>
                        </div>
                        <button
                          onClick={handleCancelHighLow}
                          className="w-full py-1.5 text-stone-400 hover:text-stone-200 text-xs font-mono uppercase tracking-wider cursor-pointer"
                        >
                          Cancel Bet
                        </button>
                      </div>
                    ) : !result ? (
                      <p className="text-xs font-mono text-stone-300 uppercase tracking-wider">
                        Checking next card...
                      </p>
                    ) : (
                      <p className="text-xs font-mono text-stone-300 uppercase tracking-wider">
                        Cards revealed!
                      </p>
                    )}
                  </div>
                )}

                {/* D. POKER 5-CARD DEAL */}
                {activeGame === 'poker' && (
                  <div className="flex flex-col items-center my-3 w-full">
                    <div className="text-xs font-mono uppercase tracking-widest text-[#c5a059] font-bold mb-3">
                      Dealing 5 Cards
                    </div>

                    <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 mb-5">
                      {drawnCards.map((card, idx) => {
                        const isRevealed = idx < revealedCardCount;
                        const isRed = card.suit === 'Heart' || card.suit === 'Diamond';
                        const SuitIcon = card.suit === 'Heart' ? Heart : (card.suit === 'Spade' ? Spade : (card.suit === 'Club' ? Club : Diamond));
                        
                        return (
                          <div 
                            key={idx}
                            className={`w-16 h-24 sm:w-20 sm:h-28 rounded-lg flex flex-col justify-between p-2 border transition-all duration-200 shadow-md relative overflow-hidden ${
                              isRevealed 
                                ? 'bg-[#FAF8F2] border-stone-400 text-stone-900' 
                                : 'bg-[#7f1d1d] border-stone-200'
                            }`}
                          >
                            {isRevealed ? (
                              <>
                                <div className={`flex flex-col items-center leading-none self-start ${isRed ? 'text-[#DC2626]' : 'text-[#18181B]'}`}>
                                  <span className="text-xs sm:text-sm font-serif font-black">{card.value}</span>
                                  <SuitIcon size={10} className={`mt-0.5 ${isRed ? 'fill-[#DC2626]' : 'fill-[#18181B]'}`} />
                                </div>

                                <div className="self-center my-auto">
                                  <SuitIcon size={20} className={isRed ? 'text-[#DC2626] fill-[#DC2626]' : 'text-[#18181B] fill-[#18181B]'} />
                                </div>

                                <div className={`flex flex-col items-center leading-none self-end rotate-180 ${isRed ? 'text-[#DC2626]' : 'text-[#18181B]'}`}>
                                  <span className="text-xs sm:text-sm font-serif font-black">{card.value}</span>
                                  <SuitIcon size={10} className={`mt-0.5 ${isRed ? 'fill-[#DC2626]' : 'fill-[#18181B]'}`} />
                                </div>
                              </>
                            ) : (
                              <div className="w-full h-full border border-white/20 rounded flex items-center justify-center">
                                <span className="text-[10px] text-stone-200 font-mono font-bold">BB</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {!result ? (
                      <p className="text-xs font-mono text-stone-300 uppercase tracking-wider">
                        Checking poker hand...
                      </p>
                    ) : (
                      <p className="text-xs font-mono text-stone-300 uppercase tracking-wider">
                        Hand dealt!
                      </p>
                    )}
                  </div>
                )}

                {/* VERIFICATION & OUTCOME SECTION DIRECTLY ON TABLE */}
                {result && (
                  <div className="w-full mt-4 flex flex-col items-center">
                    <div className={`w-full p-4 rounded-xl border text-center shadow-lg ${
                      result.success 
                        ? 'bg-[#122b1e] border-emerald-600/70 text-emerald-100' 
                        : 'bg-stone-900/90 border-stone-700 text-stone-200'
                    }`}>
                      <div className="flex items-center justify-center gap-2 mb-1">
                        {result.success ? (
                          <>
                            <Crown className="text-amber-400" size={20} />
                            <span className="text-base font-serif font-black uppercase tracking-wider text-amber-300">
                              WINNER! +{result.pointsWon} BUX
                            </span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="text-stone-400" size={20} />
                            <span className="text-base font-serif font-black uppercase tracking-wider text-stone-200">
                              House Wins
                            </span>
                          </>
                        )}
                      </div>

                      <p className="text-xs text-stone-300 mt-1 font-sans">
                        {result.message}
                      </p>

                      {result.wasFreeTry && (
                        <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-950/80 border border-emerald-700/60 rounded text-emerald-300 text-[10px] font-mono">
                          <Gift size={12} className="text-emerald-400" />
                          First Pick Free (0 BB Bux spent)
                        </div>
                      )}
                    </div>

                    {/* Verify & Dismiss Button */}
                    <button
                      onClick={handleCloseGameModal}
                      className="mt-3.5 w-full py-3 px-6 bg-[#8c6d2d] hover:bg-[#a68237] text-stone-950 font-mono font-bold uppercase tracking-wider text-xs rounded-xl shadow-md transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-2"
                    >
                      <Check size={16} />
                      {result.success ? `COLLECT ${result.pointsWon} BUX & CLOSE` : 'DONE / CLOSE TABLE'}
                    </button>
                  </div>
                )}

              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 6. RESULT BANNER (AFTER CLOSING GAME MODAL) */}
        <AnimatePresence>
          {result && !isPlaying && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }}
              className="mb-8 p-6 sm:p-8 bg-[#0f1712] border border-[#c5a059]/50 rounded-2xl text-center shadow-xl relative overflow-hidden"
            >
              <div className="max-w-md mx-auto flex flex-col items-center">
                <div className={`w-16 h-16 rounded-full border-2 flex items-center justify-center mb-3 ${
                  result.success 
                    ? 'border-[#c5a059] bg-[#1a251e] text-[#d4af37]' 
                    : 'border-stone-600 bg-stone-800 text-stone-300'
                }`}>
                  {result.success ? <Crown size={32} /> : <AlertCircle size={32} />}
                </div>

                <h2 className="text-2xl font-serif font-bold uppercase tracking-wider text-white mb-1">
                  {result.success ? 'Hand Won!' : 'House Wins'}
                </h2>

                <p className="text-stone-300 text-sm italic mb-4 font-serif max-w-sm">
                  "{result.message}"
                </p>

                {result.wasFreeTry && (
                  <div className="mb-4 inline-flex items-center gap-1.5 px-3 py-1 bg-[#143323] border border-[#2d5a41] rounded-full text-emerald-300 text-xs font-mono">
                    <Gift size={13} className="text-emerald-400" />
                    First Pick Free (0 BB Bux spent)
                  </div>
                )}

                {result.pointsWon > 0 && (
                  <div className="flex items-center gap-2.5 px-5 py-2.5 bg-[#090e0b] border border-[#c5a059]/40 rounded-xl mb-5 shadow-inner">
                    <Coins className="w-6 h-6 text-[#d4af37]" />
                    <span className="text-2xl font-mono font-bold text-white">
                      +{result.pointsWon} BUX
                    </span>
                  </div>
                )}

                <button
                  onClick={() => setResult(null)}
                  className="px-6 py-2.5 bg-[#8c6d2d] hover:bg-[#a68237] text-stone-950 font-mono font-bold uppercase tracking-wider text-xs rounded-xl shadow transition-all cursor-pointer active:scale-95 flex items-center gap-2"
                >
                  <RotateCcw size={15} /> Back to High Rollers
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 7. CASINO CARD DECKS GRID (2X2 PHYSICAL DECK LAYOUT) */}
        <main className="w-full mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-serif font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Trophy size={18} className="text-[#FFD700]" />
              Casino Decks
            </h2>
            <span className="text-xs font-mono text-stone-400">
              Pick 1 deck every 20 hours
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {GAMES.map((game) => {
              const isRoulette = game.id === 'coin';
              const effectiveCost = isFreeFirstTry ? 0 : game.cost;
              const canAfford = bbBux >= effectiveCost || user.role === 'admin';
              const cardDisabled = isLocked || !canAfford;
              const isRedSuit = game.suit === 'Heart' || game.suit === 'Diamond';
              const SuitIcon = game.suit === 'Heart' ? Heart : (game.suit === 'Spade' ? Spade : (game.suit === 'Club' ? Club : Diamond));

              return (
                <div key={game.id} className="relative group pt-4 pr-3.5 pb-4">
                  {/* Layer 4: Dealer's Red Plastic Cut-Card peeking from under the deck */}
                  <div className="absolute inset-0 translate-x-4 translate-y-4 bg-[#991B1B] border border-[#7F1D1D] rounded-2xl shadow-[8px_14px_30px_rgba(0,0,0,0.9)] pointer-events-none" />

                  {/* Layer 3: Lower cardstock deck block (Paper striations simulating 52 cards) */}
                  <div 
                    className="absolute inset-0 translate-x-2.5 translate-y-2.5 bg-[#EFECE4] border border-[#D5D0C5] rounded-2xl pointer-events-none"
                    style={{
                      backgroundImage: 'repeating-linear-gradient(0deg, #D9D4C7 0px, #D9D4C7 1px, transparent 1px, transparent 3px)'
                    }}
                  />

                  {/* Layer 2: Upper cardstock deck edge */}
                  <div 
                    className="absolute inset-0 translate-x-1.5 translate-y-1.5 bg-[#FAF8F2] border border-[#E2DDD3] rounded-2xl pointer-events-none shadow-sm"
                    style={{
                      backgroundImage: 'repeating-linear-gradient(0deg, #E6E1D6 0px, #E6E1D6 1px, transparent 1px, transparent 3px)'
                    }}
                  />

                  {/* Layer 1: REALISTIC TOP PLAYING CARD FACE */}
                  <div className={`relative bg-white border-2 border-stone-300 rounded-2xl p-2.5 sm:p-3 shadow-[0_12px_28px_rgba(0,0,0,0.7)] transition-all duration-300 ${
                    isLocked ? 'opacity-70' : 'group-hover:-translate-y-1 group-hover:-translate-x-0.5'
                  }`}>

                    {/* Top Deck Casino Security Stamp */}
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-[#18181b] border border-stone-600 rounded shadow text-[9px] font-mono font-bold text-stone-200 tracking-wider z-20 whitespace-nowrap uppercase flex items-center gap-1.5">
                      {isFreeFirstTry ? (
                        <span className="text-emerald-400 font-bold">
                          ★ FIRST PLAY FREE ★
                        </span>
                      ) : (
                        <span>{game.sealText}</span>
                      )}
                    </div>

                    {/* Ivory Linen Cardstock Canvas */}
                    <div className="bg-[#FAF8F2] border border-stone-300 rounded-xl p-4 sm:p-5 flex flex-col justify-between min-h-[440px] relative overflow-hidden">
                      
                      {/* Inner Decorative Hairline */}
                      <div className="absolute inset-2 border border-stone-200 rounded-lg pointer-events-none" />

                      {/* TOP SECTION: Corner Index & Deck Watermark */}
                      <div className="relative z-10 flex justify-between items-start">
                        {/* Top-Left Authentic Corner Pip */}
                        <div className={`flex flex-col items-center leading-none ${isRedSuit ? 'text-[#B91C1C]' : 'text-[#18181B]'}`}>
                          <span className="text-2xl sm:text-3xl font-serif font-black tracking-tight">{game.cardRank}</span>
                          <SuitIcon size={16} className={`mt-0.5 ${isRedSuit ? 'fill-[#B91C1C]' : 'fill-[#18181B]'}`} />
                        </div>

                        {/* Top Header Label */}
                        <div className="text-center pt-1">
                          <span className="text-[9px] font-mono font-semibold text-stone-500 uppercase tracking-widest block">
                            52-CARD CASINO DECK
                          </span>
                          <span className="text-[10px] font-sans font-bold text-stone-700 uppercase tracking-wider">
                            {game.oddsDisplay}
                          </span>
                        </div>

                        {/* Top-Right Deck Count Pip */}
                        <div className="text-right">
                          <span className="text-[9px] font-mono font-semibold text-stone-400 uppercase tracking-widest block">
                            {game.deckCardCount}
                          </span>
                        </div>
                      </div>

                      {/* CENTER SECTION: Traditional Court Card / Ace Emblem */}
                      <div className="my-auto py-3 flex flex-col items-center text-center relative z-10">
                        {/* Center Card Heraldry Crest */}
                        <div className={`w-18 h-18 rounded-full border flex items-center justify-center mb-2 shadow-inner ${
                          isRedSuit 
                            ? 'bg-red-50/70 border-red-200 text-[#B91C1C]' 
                            : 'bg-stone-100 border-stone-300 text-stone-900'
                        }`}>
                          <game.icon size={32} />
                        </div>

                        {/* Card Title & Deck Name */}
                        <span className={`text-[10px] font-mono font-bold uppercase tracking-widest mb-0.5 ${isRedSuit ? 'text-[#B91C1C]' : 'text-stone-700'}`}>
                          {game.cardTitle}
                        </span>

                        <h3 className="text-2xl font-serif font-black uppercase tracking-wider text-stone-900 leading-tight">
                          {game.deckName}
                        </h3>

                        <span className="text-xs font-sans font-semibold text-stone-600 uppercase tracking-wide mt-0.5">
                          {game.tagline}
                        </span>

                        <p className="text-xs text-stone-600 mt-2 leading-relaxed max-w-xs font-sans">
                          {game.description}
                        </p>

                        {/* Buy-In & Payout Stats (Clean Deck Box Back Specification) */}
                        <div className="w-full max-w-xs grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-stone-200 text-xs font-mono">
                          <div className={`rounded-lg p-2 border flex flex-col ${
                            isFreeFirstTry 
                              ? 'bg-emerald-50/80 border-emerald-300' 
                              : 'bg-stone-50 border-stone-200'
                          }`}>
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] uppercase text-stone-500 font-sans font-semibold">Buy-In</span>
                              {isFreeFirstTry && (
                                <span className="text-[8px] font-mono font-bold uppercase tracking-wider text-emerald-800 bg-emerald-200/80 px-1 rounded">
                                  Free
                                </span>
                              )}
                            </div>
                            <span className={`font-bold flex items-center gap-1 mt-0.5 ${isFreeFirstTry ? 'text-emerald-800' : 'text-stone-900'}`}>
                              <Coins size={12} className={isFreeFirstTry ? 'text-emerald-700' : 'text-amber-700'} />
                              {isFreeFirstTry ? (
                                <span>
                                  <span className="line-through text-stone-400 mr-1 text-[11px] font-normal">{game.cost}</span>
                                  <span className="text-emerald-800 font-bold">0 Bux</span>
                                </span>
                              ) : (
                                <span>{game.cost} Bux</span>
                              )}
                            </span>
                          </div>

                          <div className="bg-stone-50 rounded-lg p-2 border border-stone-200 flex flex-col">
                            <span className="text-[9px] uppercase text-stone-500 font-sans font-semibold">Top Prize</span>
                            <span className="font-bold text-stone-900 flex items-center gap-1 mt-0.5">
                              <Crown size={12} className="text-amber-700" /> {game.payoutDisplay}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* BOTTOM SECTION: Authentic Card Action Buttons */}
                      <div className="relative z-10 pt-2 border-t border-stone-200">
                        {isRoulette ? (
                          <div className="flex gap-2.5">
                            <button
                              onClick={() => handleStartGame('coin', 'Red')}
                              disabled={cardDisabled}
                              className="flex-1 py-2.5 px-2 bg-[#8b1e1e] hover:bg-[#a82525] disabled:opacity-40 text-white font-mono font-bold uppercase tracking-wider text-xs rounded-lg border border-[#6b1616] transition-all shadow-sm cursor-pointer active:scale-95 flex items-center justify-center gap-1.5"
                            >
                              <span className="w-2.5 h-2.5 rounded-full bg-red-300" />
                              BET RED {isFreeFirstTry ? '(FREE)' : ''}
                            </button>
                            <button
                              onClick={() => handleStartGame('coin', 'Black')}
                              disabled={cardDisabled}
                              className="flex-1 py-2.5 px-2 bg-[#18181b] hover:bg-[#27272a] disabled:opacity-40 text-stone-100 border border-stone-800 font-mono font-bold uppercase tracking-wider text-xs rounded-lg transition-all shadow-sm cursor-pointer active:scale-95 flex items-center justify-center gap-1.5"
                            >
                              <span className="w-2.5 h-2.5 rounded-full bg-stone-400" />
                              BET BLACK {isFreeFirstTry ? '(FREE)' : ''}
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleStartGame(game.id)}
                            disabled={cardDisabled}
                            className={`w-full py-2.5 px-4 font-mono font-bold uppercase tracking-wider text-xs rounded-lg transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-95 ${
                              isFreeFirstTry
                                ? 'bg-[#14422b] hover:bg-[#1b5839] border border-[#2d8357] text-emerald-100'
                                : 'bg-[#1a251e] hover:bg-[#223329] border border-[#8c6d2d]/60 text-[#d4af37] disabled:opacity-40'
                            }`}
                          >
                            {!canAfford ? (
                              `Need ${game.cost - bbBux} More Bux`
                            ) : (
                              <>
                                <span>
                                  {isFreeFirstTry ? (
                                    game.id === 'slots' ? 'PLAY SLOTS (FREE 1ST PLAY)' :
                                    game.id === 'blackjack' ? 'PLAY HIGH-LOW (FREE 1ST PLAY)' :
                                    'PLAY POKER (FREE 1ST PLAY)'
                                  ) : (
                                    game.id === 'slots' ? `PLAY SLOTS (${game.cost} BUX)` :
                                    game.id === 'blackjack' ? `PLAY HIGH-LOW (${game.cost} BUX)` :
                                    `PLAY POKER (${game.cost} BUX)`
                                  )}
                                </span>
                                <ChevronRight size={15} />
                              </>
                            )}
                          </button>
                        )}

                        {/* Inverted Bottom-Right Corner Pip */}
                        <div className="flex justify-between items-end mt-2 pt-1 border-t border-stone-200">
                          <div className="flex flex-col text-left">
                            <span className="text-[9px] font-mono text-stone-700 uppercase tracking-wider font-bold">
                              © Traitors USA Season 4 Pool
                            </span>
                            <span className="text-[7.5px] font-mono text-stone-400 uppercase tracking-wider mt-0.5">
                              Disclaimer: All malfunctions void payouts
                            </span>
                          </div>
                          <div className={`flex flex-col items-center leading-none rotate-180 ${isRedSuit ? 'text-[#B91C1C]' : 'text-[#18181B]'}`}>
                            <span className="text-xl font-serif font-black">{game.cardRank}</span>
                            <SuitIcon size={12} className={`mt-0.5 ${isRedSuit ? 'fill-[#B91C1C]' : 'fill-[#18181B]'}`} />
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>

        {/* 8. VIP LOUNGE CARD */}
        <div className="relative group pt-4 pr-3.5 pb-4 mb-8">
          {/* Layer 3: Base shadow */}
          <div 
            className="absolute inset-0 translate-x-3 translate-y-3 bg-[#171c18] border border-stone-800 rounded-2xl shadow-lg pointer-events-none"
          />

          {/* Layer 2: Stack edges */}
          <div 
            className="absolute inset-0 translate-x-1.5 translate-y-1.5 bg-[#121713] border border-stone-800 rounded-2xl pointer-events-none"
          />

          {/* Layer 1: VIP CARD */}
          <section className="relative bg-[#0d1410] border border-[#c5a059]/50 rounded-2xl p-6 sm:p-8 shadow-xl overflow-hidden">
            {/* VIP Deck Stamp */}
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 px-4 py-0.5 bg-[#1a1508] border border-[#c5a059]/60 rounded-b text-[9px] font-mono font-bold text-[#d4af37] tracking-wider z-20 whitespace-nowrap uppercase">
              VIP PASS · 100 BUX
            </div>

            {/* Corner Crowns */}
            <div className="absolute top-3 left-4 text-[#c5a059] flex flex-col items-center leading-none">
              <Crown size={16} />
              <span className="text-[9px] font-serif font-bold mt-0.5">VIP</span>
            </div>

            <div className="absolute bottom-3 right-4 text-[#c5a059] flex flex-col items-center leading-none rotate-180">
              <Crown size={16} />
              <span className="text-[9px] font-serif font-bold mt-0.5">VIP</span>
            </div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10 pt-2 px-6">
              <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
                <div className="w-14 h-14 rounded-xl bg-[#17211a] border border-[#c5a059]/60 flex items-center justify-center text-[#d4af37] shrink-0">
                  <Crown size={28} />
                </div>
                
                <div>
                  <div className="text-[10px] font-mono font-semibold uppercase tracking-widest text-[#c5a059] mb-0.5">
                    VIP Pass
                  </div>
                  <h3 className="text-2xl font-serif font-bold uppercase tracking-wide text-white">
                    The VIP Lounge
                  </h3>
                  <p className="text-xs text-stone-300 mt-1 max-w-xl font-serif">
                    Unlock the permanent gold VIP badge on your profile and leaderboards. One-time cost of 100 BB Bux.
                  </p>
                </div>
              </div>

              <div className="shrink-0 w-full md:w-auto">
                {isVip ? (
                  <div className="px-5 py-2.5 bg-[#172b1e] text-emerald-300 border border-[#2d5a41] rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2">
                    <ShieldCheck size={16} className="text-emerald-400" />
                    VIP Pass Unlocked
                  </div>
                ) : (
                  <button
                    onClick={handleUnlockVip}
                    disabled={bbBux < 100 && user.role !== 'admin'}
                    className="w-full md:w-auto px-6 py-3 bg-[#8c6d2d] hover:bg-[#a68237] disabled:opacity-40 text-stone-950 font-mono font-bold uppercase tracking-wider text-xs rounded-xl shadow transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-2"
                  >
                    {bbBux < 100 && user.role !== 'admin' ? (
                      `Need ${100 - bbBux} More Bux`
                    ) : (
                      <>
                        <Crown size={15} />
                        Unlock VIP Pass (100 Bux)
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* ROOM FOOTER DISCLAIMER */}
        <footer className="text-center py-4 border-t border-stone-800/60 text-stone-500 font-mono text-[10px] space-y-1">
          <p className="font-bold text-stone-400 uppercase tracking-wider">© Traitors USA Season 4 Pool</p>
          <p className="text-[9px] uppercase tracking-widest text-stone-500">Disclaimer: All malfunctions void payouts</p>
        </footer>

      </div>
    </div>
  );
};

export default HighRollersRoom;
