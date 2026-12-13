import React, { useState, useEffect } from 'react';
import { Clock, Edit2, Check, X } from 'lucide-react';

interface Props {
    targetDate: number;
    label: string;
    isAdmin: boolean;
    onUpdate: (target: number, label: string) => void;
}

const PredictionCountdown: React.FC<Props> = ({ targetDate, label, isAdmin, onUpdate }) => {
    const [timeLeft, setTimeLeft] = useState<{ days: number, hours: number, minutes: number, seconds: number } | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editLabel, setEditLabel] = useState(label);
    const [editDate, setEditDate] = useState('');

    useEffect(() => {
        if (!targetDate) return;
        
        // Initialize editing date string
        const date = new Date(targetDate);
        date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
        setEditDate(date.toISOString().slice(0, 16));

        const interval = setInterval(() => {
            const now = Date.now();
            const difference = targetDate - now;

            if (difference <= 0) {
                setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
                clearInterval(interval);
            } else {
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((difference / 1000 / 60) % 60),
                    seconds: Math.floor((difference / 1000) % 60)
                });
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [targetDate]);

    const handleSave = () => {
        const time = new Date(editDate).getTime();
        onUpdate(time, editLabel);
        setIsEditing(false);
    };

    if (!timeLeft) return null;

    return (
        <div className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border-[2px] border-[#D4AF37]/50 rounded-xl p-3 md:p-4 shadow-[0_5px_15px_rgba(0,0,0,0.8),inset_0_2px_10px_rgba(212,175,55,0.1)] relative overflow-hidden group w-full md:w-auto transition-transform md:w-fit self-end">
            {/* Dot Pattern Overlay */}
            <div className="absolute inset-0 opacity-[0.1]" style={{ backgroundImage: "linear-gradient(#D4AF37 1px, transparent 1px), linear-gradient(90deg, #D4AF37 1px, transparent 1px)", backgroundSize: "16px 16px" }}></div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-4 relative z-10 w-full">
                
                {/* Left Side: Label & Icon */}
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="w-10 h-10 bg-gradient-to-b from-[#8B0000] to-[#4A0000] border border-[#D4AF37] rounded-full flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(232,72,85,0.4),inset_0_2px_4px_rgba(255,255,255,0.2)]">
                        <Clock size={20} className="text-[#D4AF37]" strokeWidth={2} />
                    </div>
                    {isEditing ? (
                        <input 
                            type="text" 
                            className="bg-[#111] border border-[#D4AF37] text-[#D4AF37] text-sm rounded-lg px-3 py-1.5 w-full md:w-48 font-sans font-bold uppercase tracking-wider focus:outline-none focus:shadow-[0_0_10px_rgba(212,175,55,0.3)] placeholder-[#D4AF37]/50"
                            value={editLabel}
                            onChange={(e) => setEditLabel(e.target.value)}
                            placeholder="Timer Label"
                        />
                    ) : (
                        <div className="text-left">
                            <span className="text-[9px] md:text-[10px] text-[#D4AF37] bg-black/50 px-2 py-0.5 border border-[#D4AF37]/30 rounded-full font-bold uppercase tracking-widest block mb-1 w-fit shadow-[0_2px_4px_rgba(0,0,0,0.5)]">Prediction Deadline</span>
                            <h3 className="text-white font-serif font-black text-lg md:text-xl uppercase tracking-widest leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{label}</h3>
                        </div>
                    )}
                </div>

                {/* Right Side: The Clock */}
                <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                    {isEditing ? (
                        <input 
                            type="datetime-local" 
                            className="bg-[#111] border border-[#D4AF37] text-[#D4AF37] text-sm rounded-lg px-3 py-1.5 font-mono focus:outline-none focus:shadow-[0_0_10px_rgba(212,175,55,0.3)] flex-1 md:flex-none"
                            value={editDate}
                            onChange={(e) => setEditDate(e.target.value)}
                        />
                    ) : (
                        <div className="flex gap-2">
                            {[
                                { label: 'D', value: timeLeft.days, color: 'from-[#222] to-[#111] border-[#D4AF37]/50' },
                                { label: 'H', value: timeLeft.hours, color: 'from-[#222] to-[#111] border-[#D4AF37]/50' },
                                { label: 'M', value: timeLeft.minutes, color: 'from-[#222] to-[#111] border-[#D4AF37]/50' },
                                { label: 'S', value: timeLeft.seconds, color: 'from-[#8B0000] to-[#4A0000] border-[#E84855]/50' }
                            ].map((unit, i) => (
                                <div key={unit.label} className="flex flex-col items-center">
                                    <div className={`bg-gradient-to-b ${unit.color} border w-10 md:w-12 h-12 md:h-14 flex items-center justify-center rounded-lg shadow-[inset_0_2px_5px_rgba(255,255,255,0.1),0_2px_5px_rgba(0,0,0,0.8)] transition-transform hover:-translate-y-1`}>
                                        <span className={`text-lg md:text-xl font-mono font-bold ${unit.value === 0 && timeLeft.days === 0 && timeLeft.hours === 0 ? 'text-[#E84855] animate-pulse drop-shadow-[0_0_5px_rgba(232,72,85,0.8)]' : 'text-[#D4AF37] drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]'}`}>
                                            {String(unit.value).padStart(2, '0')}
                                        </span>
                                    </div>
                                    <span className="text-[9px] md:text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1.5 px-1 md:px-1.5">{unit.label}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Admin Controls */}
                    {isAdmin && (
                        <div className="flex gap-2 shrink-0 border-l border-[#D4AF37]/50 pl-3 ml-1">
                            {isEditing ? (
                                <>
                                    <button onClick={handleSave} className="w-8 h-8 rounded-full bg-gradient-to-b from-[#222] to-[#111] border border-[#D4AF37]/50 hover:border-[#D4AF37] text-[#D4AF37] flex items-center justify-center transition-all shadow-[0_2px_5px_rgba(0,0,0,0.5)]">
                                        <Check size={16} strokeWidth={2} />
                                    </button>
                                    <button onClick={() => setIsEditing(false)} className="w-8 h-8 rounded-full bg-gradient-to-b from-[#8B0000] to-[#4A0000] border border-[#E84855]/50 hover:border-[#E84855] text-white flex items-center justify-center transition-all shadow-[0_2px_5px_rgba(0,0,0,0.5)]">
                                        <X size={16} strokeWidth={2} />
                                    </button>
                                </>
                            ) : (
                                <button 
                                    onClick={() => setIsEditing(true)} 
                                    className="w-8 h-8 rounded-full bg-gradient-to-b from-[#222] to-[#111] border border-[#D4AF37]/50 hover:border-[#D4AF37] text-[#D4AF37] flex items-center justify-center transition-all shadow-[0_2px_5px_rgba(0,0,0,0.5)]"
                                >
                                    <Edit2 size={14} strokeWidth={2} />
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PredictionCountdown;
