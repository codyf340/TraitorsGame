import React, { useState, useEffect, useRef } from 'react';
import { UserProfile } from '../types';
import { Trophy, XCircle, Loader2, Hand, AlertTriangle, Timer } from 'lucide-react';

interface Props {
    user: UserProfile;
    ws: WebSocket | null;
    onClose: () => void;
    onWin: (points: number) => void;
}

const PressureCooker: React.FC<Props> = ({ user, ws, onClose, onWin }) => {
    const [status, setStatus] = useState<'queue' | 'battle' | 'result'>('queue');
    const [opponent, setOpponent] = useState<{ username: string } | null>(null);
    const [isHolding, setIsHolding] = useState(false);
    const [gameTime, setGameTime] = useState(0);
    const [startTime, setStartTime] = useState<number | null>(null);
    const [won, setWon] = useState(false);
    
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!ws) return;

        const handleMessage = (event: MessageEvent) => {
            const data = JSON.parse(event.data);
            
            if (data.type === 'QUEUE_JOINED' && data.gameType === 'pressure_cooker') {
                setStatus('queue');
            }
            
            if (data.type === 'GAME_START' && data.gameType === 'pressure_cooker') {
                setOpponent(data.opponent);
                setStatus('battle');
                setStartTime(Date.now());
                setIsHolding(false);
            }
            
            if (data.type === 'GAME_OVER') {
                const isWinner = data.winnerId === user.id;
                setWon(isWinner);
                setStatus('result');
                if (isWinner) {
                    onWin(500);
                }
                if (timerRef.current) clearInterval(timerRef.current);
            }
            
            if (data.type === 'OPPONENT_LEFT') {
                alert("Opponent disconnected! You win by default.");
                onWin(500);
                onClose();
            }
        };

        ws.addEventListener('message', handleMessage);
        
        // Initial join
        ws.send(JSON.stringify({ type: 'JOIN_QUEUE', username: user.username, gameType: 'pressure_cooker' }));

        return () => {
            ws.removeEventListener('message', handleMessage);
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [ws]);

    // Timer Logic
    useEffect(() => {
        if (status === 'battle' && startTime) {
            timerRef.current = setInterval(() => {
                setGameTime(Math.floor((Date.now() - startTime) / 1000));
            }, 1000);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [status, startTime]);

    const handleMouseDown = () => {
        if (status === 'battle') {
            setIsHolding(true);
        }
    };

    const handleMouseUp = () => {
        if (status === 'battle' && isHolding) {
            setIsHolding(false);
            ws?.send(JSON.stringify({ type: 'PLAYER_ELIMINATED' }));
        }
    };
    
    const handleMouseLeave = () => {
        if (status === 'battle' && isHolding) {
            handleMouseUp();
        }
    };

    return (
        <div className="w-full max-w-md bg-stone-900 border border-stone-700 rounded-2xl overflow-hidden shadow-2xl relative select-none">
            {/* Header */}
            <div className="bg-stone-950 p-4 border-b border-stone-800 flex justify-between items-center">
                <h3 className="font-brand text-xl text-white uppercase tracking-wider flex items-center gap-2">
                    <Timer className="text-red-500" /> Pressure Cooker
                </h3>
                <button onClick={onClose}><XCircle className="text-stone-500 hover:text-white" /></button>
            </div>

            <div className="p-8 text-center min-h-[400px] flex flex-col justify-center relative">
                
                {status === 'queue' && (
                    <div className="space-y-6 animate-pulse">
                        <Loader2 size={48} className="text-amber-600 animate-spin mx-auto" />
                        <h3 className="text-xl font-bold text-white uppercase">Waiting for Challenger...</h3>
                        <p className="text-stone-400 text-xs">Prepare yourself. The pressure is building.</p>
                    </div>
                )}

                {status === 'battle' && (
                    <div className="space-y-8 flex flex-col items-center">
                        <div className="w-full flex justify-between items-center bg-stone-800 p-3 rounded-xl border border-stone-700">
                            <div className="text-left">
                                <p className="text-[10px] font-black text-stone-500 uppercase tracking-widest">Opponent</p>
                                <p className="text-sm font-bold text-white">{opponent?.username}</p>
                                <p className="text-[10px] text-green-500 font-mono animate-pulse">HOLDING...</p>
                            </div>
                            <div className="text-center">
                                <p className="text-[10px] font-black text-stone-500 uppercase tracking-widest">Time</p>
                                <div className="text-2xl font-mono font-black text-white tabular-nums">
                                    {Math.floor(gameTime / 60)}:{String(gameTime % 60).padStart(2, '0')}
                                </div>
                            </div>
                        </div>

                        <div className="relative">
                            <button
                                ref={buttonRef}
                                onMouseDown={handleMouseDown}
                                onMouseUp={handleMouseUp}
                                onMouseLeave={handleMouseLeave}
                                onTouchStart={handleMouseDown}
                                onTouchEnd={handleMouseUp}
                                className={`
                                    w-48 h-48 rounded-full border-8 shadow-[0_0_50px_rgba(0,0,0,0.5)]
                                    flex flex-col items-center justify-center transition-all duration-100
                                    ${isHolding 
                                        ? 'bg-red-600 border-red-500 scale-95 shadow-[inset_0_0_30px_rgba(0,0,0,0.5)]' 
                                        : 'bg-stone-800 border-stone-600 hover:border-red-500 hover:bg-stone-700 animate-bounce'
                                    }
                                `}
                            >
                                <Hand size={48} className={`mb-2 ${isHolding ? 'text-white' : 'text-stone-500'}`} />
                                <span className={`text-xs font-black uppercase tracking-widest ${isHolding ? 'text-white' : 'text-stone-400'}`}>
                                    {isHolding ? "HOLDING..." : "CLICK & HOLD"}
                                </span>
                            </button>
                            
                            {isHolding && (
                                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                                    <div className="w-64 h-64 border border-red-500/30 rounded-full animate-ping"></div>
                                </div>
                            )}
                        </div>
                        
                        <p className={`text-xs font-bold uppercase tracking-widest transition-colors ${isHolding ? 'text-green-500' : 'text-red-500 animate-pulse'}`}>
                            {isHolding ? "Do not let go!" : "Grab the button!"}
                        </p>
                    </div>
                )}

                {status === 'result' && (
                    <div className="space-y-6 animate-in zoom-in">
                        <div className="w-24 h-24 bg-stone-800 rounded-full mx-auto flex items-center justify-center border-4 border-stone-700 shadow-lg">
                            {won ? <Trophy size={48} className="text-yellow-500" /> : <XCircle size={48} className="text-red-500" />}
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-white uppercase mb-2">{won ? "VICTORY!" : "ELIMINATED"}</h2>
                            <p className="text-stone-400 text-sm">
                                {won 
                                    ? `You outlasted ${opponent?.username} and won 500 points!` 
                                    : `You let go after ${Math.floor(gameTime / 60)}:${String(gameTime % 60).padStart(2, '0')}.`
                                }
                            </p>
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

export default PressureCooker;
