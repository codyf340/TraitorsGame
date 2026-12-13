import React, { useState, useEffect } from 'react';

export const AnonymousVoteGame = ({ onComplete, activePlayers, userId }: { onComplete: (score: number) => void, activePlayers: any[], userId: string }) => {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [hasVoted, setHasVoted] = useState(false);

    const handleVote = () => {
        if (!selectedId) return;
        setHasVoted(true);
        // In a real game, this would be sent to the server. 
        // For the mini-game, we just complete it.
        onComplete(1); 
    };

    return (
        <div className="bg-slate-900 p-8 rounded-3xl border-2 border-slate-800 text-center">
            <h5 className="text-white font-black uppercase tracking-widest mb-2">Anonymous Vote</h5>
            <p className="text-slate-400 text-xs mb-8 font-bold uppercase">Cast your secret vote for a houseguest.</p>
            
            {!hasVoted ? (
                <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {activePlayers.filter(p => p.id !== userId).map(p => (
                            <button
                                key={p.id}
                                onClick={() => setSelectedId(p.id)}
                                className={`p-3 rounded-2xl font-bold uppercase tracking-wide border-2 transition-all ${
                                    selectedId === p.id ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                                }`}
                            >
                                {p.username}
                            </button>
                        ))}
                    </div>
                    <button 
                        onClick={handleVote}
                        disabled={!selectedId}
                        className="w-full mt-6 bg-white text-slate-900 py-4 rounded-2xl font-black uppercase tracking-widest disabled:opacity-50 transition-all shadow-xl"
                    >
                        Cast Secret Vote
                    </button>
                </div>
            ) : (
                <div className="py-12">
                    <div className="text-emerald-500 font-black text-2xl uppercase animate-bounce mb-2">Vote Cast!</div>
                    <p className="text-slate-500 text-sm font-bold uppercase">Your choice remains anonymous.</p>
                </div>
            )}
        </div>
    );
};
