import React, { useState, useEffect } from 'react';

export const MathGame = ({ onComplete }: { onComplete: (score: number) => void }) => {
    const [problem, setProblem] = useState({ a: 0, b: 0, op: '+', ans: 0 });
    const [input, setInput] = useState('');
    const [startTime, setStartTime] = useState(0);

    useEffect(() => {
        const a = Math.floor(Math.random() * 50) + 10;
        const b = Math.floor(Math.random() * 50) + 10;
        const op = Math.random() > 0.5 ? '+' : '-';
        const ans = op === '+' ? a + b : a - b;
        setProblem({ a, b, op, ans });
        setStartTime(Date.now());
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (parseInt(input) === problem.ans) {
            onComplete(Date.now() - startTime);
        } else {
            setInput('');
        }
    };

    return (
        <div className="bg-slate-900 p-8 rounded-3xl border-2 border-slate-800 text-center">
            <h5 className="text-white font-black uppercase tracking-widest mb-6">Quick Math</h5>
            <div className="text-4xl font-black text-white mb-8 font-mono tracking-tighter">
                {problem.a} {problem.op} {problem.b} = ?
            </div>
            <form onSubmit={handleSubmit} className="flex gap-3 justify-center">
                <input 
                    type="number" 
                    value={input} 
                    onChange={e => setInput(e.target.value)}
                    autoFocus
                    className="bg-slate-800 text-white px-6 py-3 rounded-2xl border-2 border-slate-700 w-32 text-center text-2xl font-black focus:border-indigo-500 outline-none transition-colors"
                />
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-2xl font-black uppercase tracking-widest text-sm transition-all shadow-lg shadow-indigo-500/20">Submit</button>
            </form>
        </div>
    );
};
