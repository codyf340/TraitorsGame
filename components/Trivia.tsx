import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { HelpCircle, Trophy, XCircle, Loader2 } from 'lucide-react';

interface Props {
    user: UserProfile;
    ws: WebSocket | null;
    onClose: () => void;
    onWin: (points: number) => void;
}

interface Question {
    q: string;
    options: string[];
}

const Trivia: React.FC<Props> = ({ user, ws, onClose, onWin }) => {
    const [status, setStatus] = useState<'queue' | 'battle' | 'result'>('queue');
    const [opponent, setOpponent] = useState<{ username: string } | null>(null);
    const [question, setQuestion] = useState<Question | null>(null);
    const [myScore, setMyScore] = useState(0);
    const [oppScore, setOppScore] = useState(0);
    const [won, setWon] = useState(false);

    useEffect(() => {
        if (!ws) return;

        const handleMessage = (event: MessageEvent) => {
            const data = JSON.parse(event.data);
            
            if (data.type === 'QUEUE_JOINED' && data.gameType === 'trivia') {
                setStatus('queue');
            }
            
            if (data.type === 'GAME_START' && data.gameType === 'trivia') {
                setOpponent(data.opponent);
                setStatus('battle');
                setQuestion(data.question);
            }
            
            if (data.type === 'TRIVIA_QUESTION') {
                setQuestion(data.question);
            }
            
            if (data.type === 'ROUND_RESULT') {
                if (data.winnerId === user.id) {
                    setMyScore(prev => prev + 1);
                } else {
                    setOppScore(prev => prev + 1);
                }
            }
            
            if (data.type === 'GAME_OVER') {
                const isWinner = data.winnerId === user.id;
                setWon(isWinner);
                setStatus('result');
                if (isWinner) {
                    onWin(300);
                }
            }
            
            if (data.type === 'OPPONENT_LEFT') {
                alert("Opponent disconnected!");
                onClose();
            }
        };

        ws.addEventListener('message', handleMessage);
        ws.send(JSON.stringify({ type: 'JOIN_QUEUE', username: user.username, gameType: 'trivia' }));

        return () => {
            ws.removeEventListener('message', handleMessage);
        };
    }, [ws]);

    const handleAnswer = (answer: string) => {
        ws?.send(JSON.stringify({ type: 'TRIVIA_ANSWER', answer }));
    };

    return (
        <div className="w-full max-w-md bg-stone-900 border border-stone-700 rounded-2xl overflow-hidden shadow-2xl relative select-none">
            <div className="bg-stone-950 p-4 border-b border-stone-800 flex justify-between items-center">
                <h3 className="font-brand text-xl text-white uppercase tracking-wider flex items-center gap-2">
                    <HelpCircle className="text-blue-500" /> Trivia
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

                {status === 'battle' && question && (
                    <div className="space-y-8">
                        <div className="flex justify-between items-center bg-stone-800 p-4 rounded-xl border border-stone-700">
                            <div className="text-left">
                                <p className="text-[10px] font-black text-stone-500 uppercase tracking-widest">You</p>
                                <p className="text-xl font-bold text-white">{myScore}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-[10px] font-black text-stone-500 uppercase tracking-widest">VS</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-black text-stone-500 uppercase tracking-widest">{opponent?.username}</p>
                                <p className="text-xl font-bold text-white">{oppScore}</p>
                            </div>
                        </div>

                        <h2 className="text-xl font-bold text-white mb-4">{question.q}</h2>
                        <div className="grid grid-cols-2 gap-4">
                            {question.options.map((opt, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleAnswer(opt)}
                                    className="p-4 bg-stone-800 hover:bg-stone-700 rounded-xl border border-stone-700 text-white font-bold transition-all"
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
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

export default Trivia;
