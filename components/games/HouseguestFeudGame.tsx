import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export const HouseguestFeudGame = ({ onComplete, activePlayers }: { onComplete: (score: number) => void, activePlayers: any[] }) => {
    const [question, setQuestion] = useState('');
    const [options, setOptions] = useState<string[]>([]);
    const [correctIndex, setCorrectIndex] = useState(-1);
    const [gameOver, setGameOver] = useState(false);
    const [startTime, setStartTime] = useState(0);

    useEffect(() => {
        const types = ['most_points', 'least_points', 'oldest', 'newest'];
        const type = types[Math.floor(Math.random() * types.length)];
        let q = '';
        let correct: any;

        const sorted = [...activePlayers];
        if (type === 'most_points') {
            q = "Who has the most lifetime points?";
            sorted.sort((a, b) => (b.lifetimePoints || 0) - (a.lifetimePoints || 0));
            correct = sorted[0];
        } else if (type === 'least_points') {
            q = "Who has the fewest lifetime points?";
            sorted.sort((a, b) => (a.lifetimePoints || 0) - (b.lifetimePoints || 0));
            correct = sorted[0];
        } else {
            q = "Who joined the house most recently?";
            sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            correct = sorted[0];
        }

        const others = activePlayers.filter(p => p.id !== correct.id).sort(() => Math.random() - 0.5).slice(0, 3);
        const allOptions = [correct, ...others].sort(() => Math.random() - 0.5);
        
        setQuestion(q);
        setOptions(allOptions.map(o => o.username));
        setCorrectIndex(allOptions.findIndex(o => o.id === correct.id));
        setStartTime(Date.now());
    }, [activePlayers]);

    const handleSelect = (idx: number) => {
        if (gameOver) return;
        setGameOver(true);
        if (idx === correctIndex) {
            onComplete(Date.now() - startTime);
        } else {
            onComplete(10000); // Massive penalty
        }
    };

    return (
        <div className="bg-slate-900 p-8 rounded-3xl border-2 border-slate-800 text-center">
            <h5 className="text-white font-black uppercase tracking-widest mb-6">Houseguest Feud</h5>
            <p className="text-xl font-bold text-indigo-400 mb-8 leading-tight">{question}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {options.map((opt, i) => (
                    <button
                        key={i}
                        onClick={() => handleSelect(i)}
                        className="bg-slate-800 hover:bg-slate-700 text-white p-4 rounded-2xl font-bold uppercase tracking-wide border-2 border-slate-700 transition-all active:scale-95"
                    >
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    );
};
