import React, { useState, useEffect, useRef } from 'react';
import { UserProfile } from '../types';
import { Swords, Brain, Zap, Trophy, XCircle, Loader2 } from 'lucide-react';

interface Props {
    user: UserProfile;
    ws: WebSocket | null;
    onClose: () => void;
    onWin: (points: number) => void;
}

type Choice = 'physical' | 'mental' | 'social';

const RpsDuel: React.FC<Props> = ({ user, ws, onClose, onWin }) => {
    const [status, setStatus] = useState<'queue' | 'battle' | 'result'>('queue');
    const [opponent, setOpponent] = useState<{ username: string } | null>(null);
    const [round, setRound] = useState(1);
    const [myScore, setMyScore] = useState(0);
    const [oppScore, setOppScore] = useState(0);
    const [resultMessage, setResultMessage] = useState('');
    const [won, setWon] = useState(false);

    useEffect(() => {
        if (!ws) return;

        const handleMessage = (event: MessageEvent) => {
            const data = JSON.parse(event.data);
            
            if (data.type === 'QUEUE_JOINED' && data.gameType === 'rps_duel') {
                setStatus('queue');
            }
            
            if (data.type === 'GAME_START' && data.gameType === 'rps_duel') {
                setOpponent(data.opponent);
                setStatus('battle');
                setRound(1);
                setMyScore(0);
                setOppScore(0);
            }
            
            if (data.type === 'ROUND_RESULT') {
                const won = data.winnerId === user.id;
                const tie = data.winnerId === 'tie';
                
                if (tie) {
                    setResultMessage("It's a Draw!");
                } else if (won) {
                    setResultMessage("You Won the Round!");
                    setMyScore(prev => prev + 1);
                } else {
                    setResultMessage("Opponent Won the Round!");
                    setOppScore(prev => prev + 1);
                }
                
                setTimeout(() => {
                    setResultMessage('');
                    setRound(prev => prev + 1);
                }, 2000);
            }
            
            if (data.type === 'GAME_OVER') {
                const isWinner = data.winnerId === user.id;
                setWon(isWinner);
                setStatus('result');
                if (isWinner) {
                    onWin(100); // Award points
                }
            }
            
            if (data.type === 'OPPONENT_LEFT') {
                alert("Opponent disconnected!");
                onClose();
            }
        };

        ws.addEventListener('message', handleMessage);
        
        // Initial join
        ws.send(JSON.stringify({ type: 'JOIN_QUEUE', username: user.username, gameType: 'rps_duel' }));

        return () => {
            ws.removeEventListener('message', handleMessage);
        };
    }, [ws]);

    const makeChoice = (choice: Choice) => {
        ws?.send(JSON.stringify({ type: 'MAKE_CHOICE', choice }));
    };

    return (
        <div className="w-full max-w-md bg-stone-900 border border-stone-700 rounded-2xl overflow-hidden shadow-2xl relative select-none">
            {/* Header */}
            <div className="bg-stone-950 p-4 border-b border-stone-800 flex justify-between items-center">
                <h3 className="font-brand text-xl text-white uppercase tracking-wider flex items-center gap-2">
                    <Swords className="text-red-500" /> HOH Duel
                </h3>
                <button onClick={onClose}><XCircle className="text-stone-500 hover:text-white" /></button>
            </div>

            <div className="p-8 text-center min-h-[400px] flex flex-col justify-center relative">
                
                {status === 'queue' && (
                    <div className="space-y-6 animate-pulse">
                        <Loader2 size={48} className="text-amber-600 animate-spin mx-auto" />
                        <h3 className="text-xl font-bold text-white uppercase">Searching for Opponent...</h3>
                        <p className="text-stone-400 text-xs">Please wait while we match you with another player.</p>
                    </div>
                )}

                {status === 'battle' && (
                    <div className="space-y-8">
                        <div className="flex justify-between items-center bg-stone-800 p-4 rounded-xl border border-stone-700">
                            <div className="text-left">
                                <p className="text-[10px] font-black text-stone-500 uppercase tracking-widest">You</p>
                                <p className="text-xl font-bold text-white">{myScore}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-[10px] font-black text-stone-500 uppercase tracking-widest">Round {round}</p>
                                <div className="text-2xl font-black text-white">VS</div>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-black text-stone-500 uppercase tracking-widest">{opponent?.username}</p>
                                <p className="text-xl font-bold text-white">{oppScore}</p>
                            </div>
                        </div>

                        {resultMessage ? (
                            <div className="py-12 animate-in zoom-in">
                                <h2 className="text-3xl font-black text-white uppercase tracking-wider drop-shadow-lg">{resultMessage}</h2>
                            </div>
                        ) : (
                            <div className="grid grid-cols-3 gap-4">
                                <button onClick={() => makeChoice('physical')} className="aspect-square bg-red-900/20 border-2 border-red-500/50 hover:bg-red-600 hover:border-red-400 rounded-xl flex flex-col items-center justify-center gap-2 transition-all group">
                                    <Dumbbell size={32} className="text-red-500 group-hover:text-white" />
                                    <span className="text-[10px] font-black text-red-400 group-hover:text-white uppercase tracking-widest">Physical</span>
                                </button>
                                <button onClick={() => makeChoice('mental')} className="aspect-square bg-blue-900/20 border-2 border-blue-500/50 hover:bg-blue-600 hover:border-blue-400 rounded-xl flex flex-col items-center justify-center gap-2 transition-all group">
                                    <Brain size={32} className="text-blue-500 group-hover:text-white" />
                                    <span className="text-[10px] font-black text-blue-400 group-hover:text-white uppercase tracking-widest">Mental</span>
                                </button>
                                <button onClick={() => makeChoice('social')} className="aspect-square bg-green-900/20 border-2 border-green-500/50 hover:bg-green-600 hover:border-green-400 rounded-xl flex flex-col items-center justify-center gap-2 transition-all group">
                                    <Zap size={32} className="text-green-500 group-hover:text-white" />
                                    <span className="text-[10px] font-black text-green-400 group-hover:text-white uppercase tracking-widest">Social</span>
                                </button>
                            </div>
                        )}
                        
                        <p className="text-xs text-stone-500 font-bold uppercase tracking-widest">
                            Physical beats Social • Social beats Mental • Mental beats Physical
                        </p>
                    </div>
                )}

                {status === 'result' && (
                    <div className="space-y-6 animate-in zoom-in">
                        <div className="w-24 h-24 bg-stone-800 rounded-full mx-auto flex items-center justify-center border-4 border-stone-700 shadow-lg">
                            {won ? <Trophy size={48} className="text-yellow-500" /> : <XCircle size={48} className="text-red-500" />}
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-white uppercase mb-2">{won ? "VICTORY!" : "DEFEAT"}</h2>
                            <p className="text-stone-400 text-sm">{won ? "You earned 100 points!" : "Better luck next time."}</p>
                        </div>
                        <button 
                            onClick={onClose}
                            className="w-full py-4 bg-stone-800 hover:bg-stone-700 text-white font-black uppercase tracking-widest rounded-xl transition-all"
                        >
                            Return to Lobby
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
};

// Helper Icon Component
const Dumbbell = ({ size, className }: { size: number, className?: string }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
    >
        <path d="m6.5 6.5 11 11"/>
        <path d="m21 21-1-1"/>
        <path d="m3 3 1 1"/>
        <path d="m18 22 4-4"/>
        <path d="m2 6 4-4"/>
        <path d="m3 10 7.9-7.9a2.1 2.1 0 1 1 3 3L6 13a2.1 2.1 0 1 1-3-3Z"/>
        <path d="m14 11 7.9-7.9a2.1 2.1 0 1 1 3 3L17 14a2.1 2.1 0 1 1-3-3Z"/>
    </svg>
);

export default RpsDuel;
