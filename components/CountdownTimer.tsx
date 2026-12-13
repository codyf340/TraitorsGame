import React, { useState, useEffect } from 'react';
import { Edit, Save, X, Settings, Flame, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  targetDate?: number;
  label?: string;
  isAdmin?: boolean;
  onUpdate?: (target: number | undefined, label: string | undefined) => void;
}

const CountdownTimer: React.FC<Props> = ({ targetDate, label, isAdmin, onUpdate }) => {
  const [timeLeft, setTimeLeft] = useState<{days: number, hours: number, minutes: number, seconds: number} | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editLabel, setEditLabel] = useState(label || 'COUNTDOWN TO NEXT SHOW');
  const [needleAngle, setNeedleAngle] = useState(-90);

  useEffect(() => {
    if (!targetDate) {
        setTimeLeft(null);
        return;
    }

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance < 0) {
        clearInterval(interval);
        setTimeLeft(null);
      } else {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000)
        });
        
        // Jitter the needle
        setNeedleAngle((Math.random() * 20 - 10) + (Math.floor((distance % (1000 * 60)) / 1000) * 6 - 90));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  const handleSave = () => {
      if (!editDate || !editTime) {
          if (onUpdate) onUpdate(undefined, undefined);
          setIsEditing(false);
          return;
      }
      const newTarget = new Date(`${editDate}T${editTime}`).getTime();
      if (onUpdate) onUpdate(newTarget, editLabel);
      setIsEditing(false);
  };

  if (isEditing) {
      return (
          <div className="bg-[#Fdfbf7] border-4 border-[#1a1a1a] p-6 flex flex-col gap-4 shadow-[8px_8px_0_#06D6A0] animate-in fade-in z-50 relative min-w-[320px] transform rotate-1">
              <div className="absolute inset-0 opacity-15 pointer-events-none z-0" style={{ backgroundImage: "radial-gradient(circle, #1a1a1a 1.5px, transparent 1.5px)", backgroundSize: "16px 16px" }}></div>
              <div className="flex justify-between items-center border-b-4 border-[#1a1a1a] pb-2 relative z-10">
                  <h4 className="text-xs font-sans font-black text-[#1a1a1a] uppercase tracking-widest bg-[#FFD166] px-2 py-1 transform -rotate-1 border-2 border-[#1a1a1a] shadow-[2px_2px_0_#1a1a1a]">Configure Clock</h4>
                  <button onClick={() => setIsEditing(false)} className="bg-[#E84855] border-2 border-[#1a1a1a] shadow-[2px_2px_0_#1a1a1a] p-1 transform rotate-2 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"><X size={18} className="text-[#Fdfbf7] stroke-[3]"/></button>
              </div>
              <input 
                  type="text" 
                  placeholder="Banner Text" 
                  value={editLabel}
                  onChange={(e) => setEditLabel(e.target.value)}
                  className="bg-[#Fdfbf7] border-2 border-[#1a1a1a] p-3 text-sm text-[#1a1a1a] font-sans font-bold focus:outline-none focus:ring-2 ring-[#06D6A0] shadow-[inset_2px_2px_0_rgba(0,0,0,0.1)] relative z-10"
              />
              <div className="flex gap-3 relative z-10">
                  <input 
                      type="date" 
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="bg-[#Fdfbf7] border-2 border-[#1a1a1a] p-3 text-sm text-[#1a1a1a] font-mono font-bold focus:outline-none focus:ring-2 ring-[#06D6A0] flex-1 shadow-[inset_2px_2px_0_rgba(0,0,0,0.1)]"
                  />
                  <input 
                      type="time" 
                      value={editTime}
                      onChange={(e) => setEditTime(e.target.value)}
                      className="bg-[#Fdfbf7] border-2 border-[#1a1a1a] p-3 text-sm text-[#1a1a1a] font-mono font-bold focus:outline-none focus:ring-2 ring-[#06D6A0] flex-1 shadow-[inset_2px_2px_0_rgba(0,0,0,0.1)]"
                  />
              </div>
              <div className="flex gap-3 mt-2 relative z-10">
                  <button onClick={() => { if(onUpdate) onUpdate(undefined, undefined); setIsEditing(false); }} className="flex-1 py-3 bg-[#E84855] text-[#Fdfbf7] border-2 border-[#1a1a1a] font-sans font-black uppercase tracking-widest shadow-[4px_4px_0_#1a1a1a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#1a1a1a] transition-all transform -rotate-1">Clear</button>
                  <button onClick={handleSave} className="flex-1 py-3 bg-[#06D6A0] text-[#1a1a1a] border-2 border-[#1a1a1a] font-sans font-black uppercase tracking-widest shadow-[4px_4px_0_#1a1a1a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#1a1a1a] transition-all flex items-center justify-center gap-2 transform rotate-1">
                      <Save size={16} strokeWidth={3} /> Save Let&apos;s Go
                  </button>
              </div>
          </div>
      );
  }

  if (!timeLeft && !isAdmin) return null;

  return (
    <div className="relative group inline-block w-full max-w-2xl mx-auto py-6 sm:py-8 px-2 transform animate-in zoom-in-95 duration-500">
        {/* Main Console Container - Royal Casino Marquee */}
        <div className="relative bg-gradient-to-br from-[#121212] via-[#222] to-[#121212] border-4 border-[#D4AF37] shadow-[0_15px_40px_rgba(0,0,0,0.9),0_0_15px_rgba(212,175,55,0.3)] flex flex-col items-center p-4 sm:p-8 z-10 w-full rounded-2xl">
            
            {/* Background Marquee Chasing Bulb Dots */}
            <div className="absolute top-1 left-2 right-2 flex justify-between px-2 text-[#D4AF37]/80 text-[7px] space-x-1 overflow-hidden pointer-events-none select-none">
              <span>●</span><span>○</span><span>●</span><span>○</span><span>●</span><span>○</span><span>●</span><span>○</span><span>●</span><span>○</span><span>●</span><span>○</span><span>●</span><span>○</span><span>●</span>
            </div>
            <div className="absolute bottom-1 left-2 right-2 flex justify-between px-2 text-[#D4AF37]/80 text-[7px] space-x-1 overflow-hidden pointer-events-none select-none">
              <span>○</span><span>●</span><span>○</span><span>●</span><span>○</span><span>●</span><span>○</span><span>●</span><span>○</span><span>●</span><span>○</span><span>●</span><span>○</span><span>●</span><span>○</span>
            </div>

            {/* Backboard Card Suite Watermarks */}
            <div className="absolute top-4 left-4 text-xs font-serif opacity-10 text-[#D4AF37] pointer-events-none select-none">♠ ♥</div>
            <div className="absolute top-4 right-4 text-xs font-serif opacity-10 text-[#D4AF37] pointer-events-none select-none">♦ ♣</div>
            <div className="absolute bottom-4 left-4 text-xs font-serif opacity-10 text-[#D4AF37] pointer-events-none select-none">♣ ♦</div>
            <div className="absolute bottom-4 right-4 text-xs font-serif opacity-10 text-[#D4AF37] pointer-events-none select-none">♥ ♠</div>

            {/* Arched Banner - Royal Red felt card */}
            <div className="absolute -top-6 md:-top-8 z-20 bg-gradient-to-r from-[#8B0000] via-[#E84855] to-[#8B0000] px-6 py-2 md:px-10 md:py-2.5 border-2 border-[#D4AF37] shadow-[0_4px_10px_rgba(0,0,0,0.8)] rounded-xl max-w-[95%]">
                <h2 className="text-white font-serif font-black tracking-widest text-[10px] md:text-xs text-center uppercase relative z-10 leading-tight drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                     👑  {label || 'COUNTDOWN TO THE NEXT ROUND'}  👑
                </h2>
            </div>

            {/* Main Clock Area */}
            <div className="relative z-20 flex items-center justify-center gap-1 sm:gap-2 md:gap-4 bg-gradient-to-b from-[#0c2c16] to-[#021307] p-3 sm:p-5 mt-4 md:mt-6 border-2 border-[#D4AF37]/50 shadow-[inset_0_4px_15px_rgba(0,0,0,0.9),0_4px_15px_rgba(0,0,0,0.5)] w-full rounded-xl">
                 {/* Subtle felt pattern overlay */}
                 <div className="absolute inset-0 opacity-5 pointer-events-none z-0" style={{ backgroundImage: "radial-gradient(circle, #D4AF37 1px, transparent 1px)", backgroundSize: "10px 10px" }}></div>

                {timeLeft ? (
                    <>
                        <ClockSquare value={timeLeft.days} label="DAYS" />
                        <ClockSeparator />
                        <ClockSquare value={timeLeft.hours} label="HOURS" />
                        <ClockSeparator />
                        <ClockSquare value={timeLeft.minutes} label="MINUTES" />
                        <ClockSeparator />
                        <ClockSquare value={timeLeft.seconds} label="SECONDS" />
                    </>
                ) : (
                    <div className="text-xl md:text-3xl font-serif font-black text-[#D4AF37] tracking-widest px-6 py-3 uppercase border-2 border-[#D4AF37]/30 bg-black shadow-[rgba(0,0,0,0.8)_0px_4px_10px] rounded-lg">
                        🎰 JACKPOT ACTIVE 🎰
                    </div>
                )}
            </div>
            
            {/* Action text overlay */}
            <div className="absolute -bottom-4 -right-2 z-30 bg-black text-[#D4AF37] font-serif font-black uppercase text-[9px] md:text-xs px-3.5 py-1 border border-[#D4AF37] shadow-[2px_2px_10px_rgba(212,175,55,0.4)] rounded-md">
                ♦ EXPECT THE UNEXPECTED ♦
            </div>
        </div>

        {/* Admin Edit Button */}
        {isAdmin && (
            <button 
                onClick={() => setIsEditing(true)}
                className="absolute top-2 right-2 p-2 bg-[#E84855] border-2 border-[#D4AF37] text-white hover:bg-[#D4AF37] hover:text-black rounded-full transition-all opacity-0 group-hover:opacity-100 z-50 shadow-[3px_3px_10px_rgba(0,0,0,0.8)] transform hover:scale-110"
                title="Edit Timer"
            >
                <Edit size={18} strokeWidth={3} />
            </button>
        )}
    </div>
  );
};

const ClockSquare = ({ value, label }: { value: number, label: string }) => (
    <div className="flex flex-col items-center gap-1.5 group/tube relative z-10 flex-1 min-w-0">
        <div className="relative w-full aspect-[4/5] sm:max-w-[100px] bg-gradient-to-b from-[#111] to-[#000] border-2 border-[#D4AF37]/45 shadow-[inset_0_2px_10px_rgba(255,255,255,0.1),0_5px_15px_rgba(0,0,0,0.9)] rounded-lg flex items-center justify-center transform group-hover/tube:-translate-y-1 transition-all">
            {/* Glow backing */}
            <div className="absolute inset-0 bg-[#D4AF37]/5 rounded-lg filter blur-sm"></div>
            <span className="relative z-10 font-mono text-xl xs:text-2xl sm:text-3xl md:text-4xl text-transparent bg-clip-text bg-gradient-to-b from-[#FFD700] via-[#FFF] to-[#E5A93C] font-black tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                {String(value).padStart(2, '0')}
            </span>
            <div className="absolute top-1/2 left-0 w-full h-[1px] bg-[#D4AF37]/20 -translate-y-1/2"></div>
        </div>
        <div className="px-2 py-0.5 bg-black border border-[#D4AF37]/30 rounded-md shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            <span className="text-[7.5px] sm:text-[9px] font-sans font-black text-amber-500 tracking-wider uppercase leading-none block whitespace-nowrap">
                {label}
            </span>
        </div>
    </div>
);

const ClockSeparator = () => (
    <div className="flex flex-col gap-2 pb-6 relative z-10 shrink-0">
        <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-[#D4AF37] transform rotate-45 shrink-0 shadow-[0_0_8px_rgba(212,175,55,0.8)]"></div>
        <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-[#D4AF37] transform rotate-45 shrink-0 shadow-[0_0_8px_rgba(212,175,55,0.8)]"></div>
    </div>
);

export default CountdownTimer;
