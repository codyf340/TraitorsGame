import React, { useState, useEffect } from 'react';

export const MemoryMatchGame = ({ onComplete }: { onComplete: (score: number) => void }) => {
    const icons = ['🍎', '🍌', '🍇', '🍉'];
    const [cards, setCards] = useState<{id: number, icon: string, flipped: boolean, matched: boolean}[]>([]);
    const [flippedIds, setFlippedIds] = useState<number[]>([]);
    const [startTime, setStartTime] = useState(0);

    useEffect(() => {
        const deck = [...icons, ...icons]
            .sort(() => Math.random() - 0.5)
            .map((icon, i) => ({ id: i, icon, flipped: false, matched: false }));
        setCards(deck);
        setStartTime(Date.now());
    }, []);

    const handleFlip = (id: number) => {
        if (flippedIds.length === 2) return;
        if (cards.find(c => c.id === id)?.flipped) return;

        const newCards = cards.map(c => c.id === id ? { ...c, flipped: true } : c);
        setCards(newCards);
        
        const newFlipped = [...flippedIds, id];
        setFlippedIds(newFlipped);

        if (newFlipped.length === 2) {
            const [id1, id2] = newFlipped;
            const c1 = newCards.find(c => c.id === id1);
            const c2 = newCards.find(c => c.id === id2);

            if (c1?.icon === c2?.icon) {
                setTimeout(() => {
                    const matchedCards = newCards.map(c => (c.id === id1 || c.id === id2) ? { ...c, matched: true } : c);
                    setCards(matchedCards);
                    setFlippedIds([]);
                    
                    if (matchedCards.every(c => c.matched)) {
                        onComplete(Date.now() - startTime);
                    }
                }, 500);
            } else {
                setTimeout(() => {
                    setCards(newCards.map(c => (c.id === id1 || c.id === id2) ? { ...c, flipped: false } : c));
                    setFlippedIds([]);
                }, 1000);
            }
        }
    };

    return (
        <div className="bg-stone-900/50 p-6 rounded-xl border-2 border-stone-800">
            <div className="grid grid-cols-4 gap-2 max-w-[200px] mx-auto">
                {cards.map(c => (
                    <div 
                        key={c.id} 
                        onClick={() => handleFlip(c.id)}
                        className={`h-12 flex items-center justify-center rounded cursor-pointer text-2xl transition-all ${c.flipped || c.matched ? 'bg-stone-800' : 'bg-cyan-600 hover:bg-cyan-500 text-white'}`}
                    >
                        {(c.flipped || c.matched) ? c.icon : '?'}
                    </div>
                ))}
            </div>
        </div>
    );
};
