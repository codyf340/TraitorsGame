import React, { useState } from 'react';
import { GameState, CustomPredictionDef, UserProfile } from '../types';
import { Plus, Trash2, CheckCircle, XCircle, Settings, Award } from 'lucide-react';

interface Props {
    gameState: GameState;
    onUpdateState: (state: GameState) => void;
    onPatchState: (updates: Partial<GameState>) => void;
    users?: UserProfile[];
    onAwardPoints?: (updates: Record<string, { amount: number, reason: string }[]>) => void;
}

const AdminCustomPredictions: React.FC<Props> = ({ gameState, onUpdateState, onPatchState, users = [], onAwardPoints }) => {
    const [isCreating, setIsCreating] = useState(false);
    const [newPrediction, setNewPrediction] = useState<Partial<CustomPredictionDef>>({
        title: '',
        description: '',
        points: 50,
        options: [{ id: '1', label: '' }, { id: '2', label: '' }],
        isOpen: true
    });

    const handleAddOption = () => {
        setNewPrediction(prev => ({
            ...prev,
            options: [...(prev.options || []), { id: Date.now().toString(), label: '' }]
        }));
    };

    const handleOptionChange = (id: string, label: string) => {
        setNewPrediction(prev => ({
            ...prev,
            options: prev.options?.map(opt => opt.id === id ? { ...opt, label } : opt)
        }));
    };

    const handleRemoveOption = (id: string) => {
        setNewPrediction(prev => ({
            ...prev,
            options: prev.options?.filter(opt => opt.id !== id)
        }));
    };

    const handleCreate = () => {
        if (!newPrediction.title || !newPrediction.options || newPrediction.options.length < 2) return;
        
        const id = Date.now().toString();
        const customPredictions = { ...gameState.customPredictions };
        customPredictions[id] = {
            id,
            title: newPrediction.title,
            description: newPrediction.description || '',
            points: newPrediction.points || 50,
            options: newPrediction.options.filter(o => o.label.trim() !== ''),
            isOpen: true
        } as CustomPredictionDef;

        onPatchState({ customPredictions });
        setIsCreating(false);
        setNewPrediction({
            title: '',
            description: '',
            points: 50,
            options: [{ id: '1', label: '' }, { id: '2', label: '' }],
            isOpen: true
        });
    };

    const handleDelete = (id: string) => {
        const customPredictions = { ...gameState.customPredictions };
        delete customPredictions[id];
        onPatchState({ customPredictions });
    };

    const handleToggleOpen = (id: string) => {
        const customPredictions = { ...gameState.customPredictions };
        if (customPredictions[id]) {
            customPredictions[id].isOpen = !customPredictions[id].isOpen;
            onPatchState({ customPredictions });
        }
    };

    const handleSetResult = (id: string, resultId: string) => {
        const customPredictions = { ...gameState.customPredictions };
        if (customPredictions[id]) {
            const pred = customPredictions[id];
            pred.resultId = resultId;
            pred.isOpen = false; // Close it when resolved
            
            console.log(`[AdminCustomPredictions] Setting result for prediction ${id} (${pred.title}) to optionId: ${resultId}`);
            console.log(`[AdminCustomPredictions] Total users to check: ${users.length}`);

            // Award points to users who guessed correctly
            if (onAwardPoints && users.length > 0 && resultId) {
                const updates: Record<string, { amount: number, reason: string }[]> = {};
                
                users.forEach(user => {
                    const userSel = user.customPredictions?.[id];
                    console.log(`[AdminCustomPredictions] Checking user ${user.username} (ID: ${user.id}). Chosen prediction selection: ${userSel}. Target result ID: ${resultId}`);
                    
                    if (user.customPredictions && user.customPredictions[id] === resultId) {
                        console.log(`[AdminCustomPredictions] MATCH! Awarding ${pred.points} points to user ${user.username}`);
                        if (!updates[user.id]) updates[user.id] = [];
                        updates[user.id].push({
                            amount: Number(pred.points) || 0,
                            reason: `Prop Bet Won: ${pred.title}`
                        });
                    }
                });
                
                if (Object.keys(updates).length > 0) {
                    console.log(`[AdminCustomPredictions] Dispatching updates onAwardPoints for:`, Object.keys(updates));
                    onAwardPoints(updates);
                } else {
                    console.log(`[AdminCustomPredictions] No users had correct custom prediction selections.`);
                }
            }
            
            onPatchState({ customPredictions });
        }
    };

    const predictionsList = Object.values(gameState.customPredictions || {});

    return (
        <div className="bg-stone-900/80 border border-stone-700/50 rounded-2xl overflow-hidden mt-8 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            <div className="p-4 border-b border-stone-700/50 bg-stone-800/30 flex justify-between items-center">
                <h3 className="font-brand text-stone-100 uppercase tracking-wider drop-shadow-[0_0_8px_rgba(245,158,11,0.3)]">Custom Predictions & Twists</h3>
                <button 
                    onClick={() => setIsCreating(true)}
                    className="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-stone-900 text-[10px] font-bold uppercase rounded flex items-center gap-1 shadow-[0_0_10px_rgba(245,158,11,0.3)] transition-all"
                >
                    <Plus size={14} /> New Prediction
                </button>
            </div>
            
            <div className="p-4 space-y-4">
                {isCreating && (
                    <div className="bg-stone-800/30 border border-stone-700/50 p-4 rounded-xl space-y-4 shadow-[inset_0_0_20px_rgba(245,158,11,0.05)]">
                        <div className="flex justify-between items-center">
                            <h4 className="text-sm font-bold text-stone-100 uppercase tracking-wider">Create Custom Prediction</h4>
                            <button onClick={() => setIsCreating(false)} className="text-stone-600 hover:text-stone-100 transition-colors"><XCircle size={18}/></button>
                        </div>
                        
                        <div className="space-y-3">
                            <div>
                                <label className="text-[10px] font-black text-stone-600 uppercase tracking-widest">Title</label>
                                <input 
                                    type="text" 
                                    value={newPrediction.title}
                                    onChange={e => setNewPrediction({...newPrediction, title: e.target.value})}
                                    placeholder="e.g., Who will win the Secret Power?"
                                    className="w-full bg-stone-950/60 border border-stone-700/50 rounded p-2 text-stone-100 outline-none focus:border-amber-400 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-stone-600 uppercase tracking-widest">Description (Optional)</label>
                                <input 
                                    type="text" 
                                    value={newPrediction.description}
                                    onChange={e => setNewPrediction({...newPrediction, description: e.target.value})}
                                    className="w-full bg-stone-950/60 border border-stone-700/50 rounded p-2 text-stone-100 outline-none focus:border-amber-400 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-stone-600 uppercase tracking-widest">Points Reward</label>
                                <input 
                                    type="number" 
                                    value={newPrediction.points}
                                    onChange={e => setNewPrediction({...newPrediction, points: parseInt(e.target.value) || 0})}
                                    className="w-full bg-stone-950/60 border border-stone-700/50 rounded p-2 text-stone-100 outline-none focus:border-amber-400 transition-colors"
                                />
                            </div>
                            
                            <div>
                                <label className="text-[10px] font-black text-stone-600 uppercase tracking-widest mb-2 block">Options</label>
                                <div className="space-y-2">
                                    {newPrediction.options?.map((opt, idx) => (
                                        <div key={opt.id} className="flex gap-2">
                                            <input 
                                                type="text" 
                                                value={opt.label}
                                                onChange={e => handleOptionChange(opt.id, e.target.value)}
                                                placeholder={`Option ${idx + 1}`}
                                                className="flex-1 bg-stone-950/60 border border-stone-700/50 rounded p-2 text-stone-100 outline-none focus:border-amber-400 transition-colors"
                                            />
                                            <button onClick={() => handleRemoveOption(opt.id)} className="p-2 text-red-500 hover:bg-red-900/20 rounded transition-colors">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                <button onClick={handleAddOption} className="mt-2 text-xs text-amber-400 font-bold uppercase flex items-center gap-1 hover:text-amber-300 transition-colors">
                                    <Plus size={12} /> Add Option
                                </button>
                            </div>
                            
                            <button onClick={handleCreate} className="w-full py-2 bg-green-600 hover:bg-green-500 text-stone-900 font-bold uppercase rounded-lg shadow-[0_0_15px_rgba(22,163,74,0.3)] transition-all">
                                Create Prediction
                            </button>
                        </div>
                    </div>
                )}

                {predictionsList.length === 0 && !isCreating && (
                    <p className="text-stone-600 text-sm p-4 text-center">No custom predictions active.</p>
                )}

                {predictionsList.map(pred => (
                    <div key={pred.id} className="bg-stone-800/30 border border-stone-700/50 p-4 rounded-xl shadow-[inset_0_0_20px_rgba(245,158,11,0.05)]">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h4 className="text-stone-100 font-bold tracking-wide">{pred.title}</h4>
                                {pred.description && <p className="text-stone-400/70 text-xs">{pred.description}</p>}
                                <span className="text-amber-400 text-xs font-bold uppercase tracking-widest">{pred.points} Points</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => handleToggleOpen(pred.id)}
                                    className={`px-2 py-1 rounded text-[10px] font-bold uppercase transition-all ${pred.isOpen ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-red-900/50 text-red-400 border border-red-900/30'}`}
                                >
                                    {pred.isOpen ? 'Open' : 'Closed'}
                                </button>
                                <button onClick={() => handleDelete(pred.id)} className="p-1 text-stone-600 hover:text-red-500 transition-colors">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                        
                        <div className="mt-4">
                            <label className="text-[10px] font-black text-stone-600 uppercase tracking-widest block mb-1">Set Result</label>
                            <select 
                                value={pred.resultId || ''}
                                onChange={(e) => handleSetResult(pred.id, e.target.value)}
                                className="w-full bg-stone-950/60 border border-stone-700/50 rounded p-2 text-stone-100 text-sm outline-none focus:border-amber-400 transition-colors"
                            >
                                <option value="">-- Select Winner --</option>
                                {pred.options.map(opt => (
                                    <option key={opt.id} value={opt.id}>{opt.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminCustomPredictions;
