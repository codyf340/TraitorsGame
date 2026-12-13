import React from 'react';
import { GameState, UserProfile } from '../types';
import { Zap } from 'lucide-react';

interface Props {
    gameState: GameState;
    onPatchState: (updates: any) => void;
    onEnd: () => void;
    handleTriggerElimination: () => void;
    compType: string;
    isAdmin: boolean;
    onClose: () => void;
}

export const BattleArenaAdmin: React.FC<Props> = ({ 
    gameState, onPatchState, onEnd, handleTriggerElimination, compType, isAdmin, onClose 
}) => {
    if (!isAdmin) return null;

    return (
        <div className="p-6 bg-zinc-900 min-h-screen text-white">
            <h1 className="text-2xl font-bold mb-6">Battle Arena Admin Controls</h1>
            <div className="flex flex-col items-center gap-4">
                {!gameState.eliminationCompUsed && compType !== 'elimination' && (
                    <button onClick={handleTriggerElimination} className="bg-red-900/20 hover:bg-red-900/40 text-red-400 border border-red-500/30 font-bold uppercase tracking-wide py-2 px-6 rounded-xl transition-all text-xs">
                        Trigger Elimination Challenge (Once Per Season)
                    </button>
                )}
                <button 
                    onClick={onEnd} 
                    disabled={compType === 'pending'}
                    className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold uppercase tracking-wide py-2 px-6 rounded-xl transition-all text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    End Competition & Crown HOH
                </button>
                <button onClick={onClose} className="text-zinc-400 hover:text-white mt-4">
                    Back to Arena
                </button>
            </div>
        </div>
    );
};
