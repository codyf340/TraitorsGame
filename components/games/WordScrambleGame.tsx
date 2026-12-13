import React, { useState, useEffect } from 'react';

export const WordScrambleGame = ({ onComplete }: { onComplete: (score: number) => void }) => {
    const words = ['EVICTION', 'NOMINEE', 'ALLIANCE', 'VETO', 'HEAD OF HOUSEHOLD', 'BLINDSIDE', 'SHOWMANCE', 'PAWN'];
    const [word, setWord] = useState('');
    const [scrambled, setScrambled] = useState('');
    const [input, setInput] = useState('');
    const [startTime, setStartTime] = useState(0);

    useEffect(() => {
        const w = words[Math.floor(Math.random() * words.length)];
        setWord(w);
        const s = w.split(' ').map(part => {
            return part.split('').sort(() => Math.random() - 0.5).join('');
        }).join(' ');
        setScrambled(s);
        setStartTime(Date.now());
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.toUpperCase() === word) {
            const time = Date.now() - startTime;
            onComplete(time);
        } else {
            setInput('');
        }
    };

    return (
        <div className="bg-stone-900/50 p-6 rounded-xl border-2 border-stone-800 text-center">
            <h5 className="text-white font-bold mb-2">Unscramble the Word</h5>
            <p className="text-3xl text-[#FF3366] font-mono mb-6 tracking-widest">{scrambled}</p>
            <form onSubmit={handleSubmit} className="flex gap-2 justify-center">
                <input 
                    type="text" 
                    value={input} 
                    onChange={e => setInput(e.target.value)}
                    autoFocus
                    className="bg-stone-800 text-white px-4 py-2 rounded-none border-2 border-stone-700 w-48 text-center text-xl uppercase"
                />
                <button type="submit" className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-none font-bold">Submit</button>
            </form>
        </div>
    );
};
