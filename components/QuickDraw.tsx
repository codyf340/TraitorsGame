import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { Zap, Trophy, XCircle, Loader2 } from 'lucide-react';

interface Props {
    user: UserProfile;
    ws: WebSocket | null;
    onClose: () => void;
    onWin: (points: number) => void;
}

const QuickDraw: React.FC<Props> = ({ user, ws, onClose, onWin }) => {
    const [status, setStatus] = useState<'queue' | 'battle' | 'result'>('queue');
    const [opponent, setOpponent] = useState<{ username: string } | null>(null);
    const [round, setRound] = useState(1);
    const [myScore, setMyScore] = useState(0);
    const [oppScore, setOppScore] = useState(0);
    const [canClick, setCanClick] = useState(false);
    const [won, setWon] = useState(false);

    useEffect(() => {
        if (!ws) return;

        const handleMessage = (event: MessageEvent) => {
            const data = JSON.parse(event.data);
            
            if (data.type === 'QUEUE_JOINED' && data.gameType === 'quick_draw') {
                setStatus('queue');
            }
            
            if (data.type === 'GAME_START' && data.gameType === 'quick_draw') {
                setOpponent(data.opponent);
                setStatus('battle');
                setRound(1);
                setMyScore(0);
                setOppScore(0);
                setCanClick(false);
            }
            
            if (data.type === 'QUICK_DRAW_SIGNAL') {
                setCanClick(true);
            }
            
            if (data.type === 'ROUND_RESULT') {
                setCanClick(false);
                if (data.winnerId === user.id) {
                    setMyScore(prev => prev + 1);
                } else {
                    setOppScore(prev => prev + 1);
                }
                setTimeout(() => setRound(prev => prev + 1), 1000);
            }
            
            if (data.type === 'GAME_OVER') {
                const isWinner = data.winnerId === user.id;
                setWon(isWinner);
                setStatus('result');
                if (isWinner) {
                    onWin(150);
                }
            }
            
            if (data.type === 'OPPONENT_LEFT') {
                alert("Opponent disconnected!");
                onClose();
            }
        };

        ws.addEventListener('message', handleMessage);
        ws.send(JSON.stringify({ type: 'JOIN_QUEUE', username: user.username, gameType: 'quick_draw' }));

        return () => {
            ws.removeEventListener('message', handleMessage);
        };
    }, [ws]);

    const handleClick = () => {
        if (canClick) {
            ws?.send(JSON.stringify({ type: 'QUICK_DRAW_CLICK' }));
            setCanClick(false);
        }
    };

    return (
        <div className="w-full max-w-md bg-stone-900 border border-stone-700 rounded-2xl overflow-hidden shadow-2xl relative select-none">
            <div className="bg-stone-950 p-4 border-b border-stone-800 flex justify-between items-center">
                <h3 className="font-brand text-xl text-white uppercase tracking-wider flex items-center gap-2">
                    <Zap className="text-yellow-500" /> Quick Draw
                </h3>
                <button onClick={onClose}><XCircle className="text-stone-500 hover:text-white" /></button>
            </div>

            <div className="p-8 text-center min-h-[400px] flex flex-col justify-center relative">
                {status === 'queue' && (
                    <div className="space-y-6 animate-pulse">
                        <Loader2 size={48} className="text-amber-600 animate-spin mx-auto" />
                        <h3 className="text-xl font-bold text-white uppercase">Searching for Opponent...</h3>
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

                        <button
                            onClick={handleClick}
                            disabled={!canClick}
                            className={`
                                w-full h-48 rounded-2xl border-4 flex items-center justify-center transition-all duration-100
                                ${canClick 
                                    ? 'bg-green-500 border-green-400 cursor-pointer hover:bg-green-400 active:scale-95' 
                                    : 'bg-stone-800 border-stone-700 cursor-not-allowed opacity-50'
                                }
                            `}
                        >
                            <span className="text-4xl font-black text-white uppercase tracking-widest">
                                {canClick ? "CLICK NOW!" : "WAIT..."}
                            </span>
                        </button>
                    </div>
                )}

                {status === 'result' && (
                    <div className="space-y-6 animate-in zoom-in">
                        <div className="w-24 h-24 bg-stone-800 rounded-full mx-auto flex items-center justify-center border-4 border-stone-700 shadow-lg">
                            {won ? <Trophy size={48} className="text-yellow-500" /> : <XCircle size={48} className="text-red-500" />}
                        </div>
                        <h2 className="text-3xl font-black text-white uppercase mb-2">{won ? "VICTORY!" : "DEFEAT"}</h2>
                        <button onClick={onClose} className="w-full py-4 bg-stone-800 hover:bg-stone-700 text-white font-black uppercase tracking-widest rounded-xl">
                            Return to Lobby
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuickDraw;
