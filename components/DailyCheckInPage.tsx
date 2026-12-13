import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { Calendar, Gift, Check, ChevronRight, Award, Trophy, Star, Lock } from 'lucide-react';
import { getLocalDateString, parseLocalDateString, calculateConsecutiveStreak } from '../utils/dateUtils';

interface Props {
  user: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
}

const GIFT_CARDS = [
  { id: 'walmart', name: 'Walmart', icon: '🛒', color: 'bg-blue-600' },
  { id: 'doordash', name: 'DoorDash', icon: '🍔', color: 'bg-red-500' },
  { id: 'amazon', name: 'Amazon', icon: '📦', color: 'bg-yellow-500' },
  { id: 'tim-hortons', name: 'Tim Hortons', icon: '🍩', color: 'bg-red-600' },
  { id: 'starbucks', name: 'Starbucks', icon: '☕', color: 'bg-green-600' },
];

export const DailyCheckInPage: React.FC<Props> = ({ user, onUpdateUser }) => {
  const [selectedCard, setSelectedCard] = useState<string>(user.selectedGiftCard || 'walmart');
  
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const todayDateString = getLocalDateString(today);
  
  const checkInDates = user.checkInDates || [];
  
  // Filter check-ins for current month using parseLocalDateString to prevent timezone shifts
  const currentMonthCheckIns = checkInDates.filter(dateStr => {
    const { year, month } = parseLocalDateString(dateStr);
    return month === currentMonth && year === currentYear;
  });
  
  const hasCheckedInToday = checkInDates.some(c => c === todayDateString || c.startsWith(todayDateString + 'T'));
  const checkedInCount = currentMonthCheckIns.length;
  const progress = (checkedInCount / daysInMonth) * 100;

  const currentStreak = calculateConsecutiveStreak(checkInDates, today);
  
  const handleCheckIn = () => {
    if (hasCheckedInToday) return;
    
    const updatedCheckInDates = [...checkInDates, todayDateString];
    const newStreak = calculateConsecutiveStreak(updatedCheckInDates, today);

    const updatedUser = {
      ...user,
      checkInDates: updatedCheckInDates,
      lastCheckInDate: todayDateString,
      checkInStreak: newStreak,
      selectedGiftCard: selectedCard
    };
    
    onUpdateUser(updatedUser);
  };

  const handleSelectCard = (id: string) => {
    setSelectedCard(id);
    if (user.selectedGiftCard !== id) {
      onUpdateUser({ ...user, selectedGiftCard: id });
    }
  };

  const currentMonthName = today.toLocaleString('default', { month: 'long' });

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in pb-20">
      <div className="bg-gradient-to-br from-[#0B3A26] to-black rounded-3xl p-8 md:p-12 border-2 border-[#D4AF37] relative overflow-hidden shadow-2xl">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.8)_0%,transparent_100%)]"></div>
        <div className="relative z-10 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#D4AF37]/20 border-2 border-[#D4AF37] mb-4">
            <Gift size={40} className="text-[#D4AF37]" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-wider drop-shadow-lg">Daily Rewards</h1>
          <p className="text-[#D4AF37] font-bold tracking-widest uppercase text-sm max-w-lg mx-auto">
            Check in every day this month to be entered to win a $30 virtual gift card of your choice! Only 1 winner per month.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <div className="flex justify-between items-end mb-6">
              <div>
                <h2 className="text-2xl font-black text-white uppercase flex items-center gap-2 tracking-wider">
                  <Calendar className="text-[#D4AF37]" /> {currentMonthName} Check-Ins
                </h2>
                <p className="text-zinc-400 text-sm mt-1">{checkedInCount} of {daysInMonth} Days Completed</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black text-[#D4AF37]">{progress.toFixed(0)}%</div>
                <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Progress</div>
              </div>
            </div>

            <div className="w-full h-4 bg-black rounded-full overflow-hidden border border-zinc-800 mb-8">
              <div 
                className="h-full bg-gradient-to-r from-[#8B6508] to-[#D4AF37] transition-all duration-1000 relative"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const isCheckedIn = currentMonthCheckIns.some(c => c === dateStr || c.startsWith(dateStr + 'T'));
                const isToday = dateStr === todayDateString;
                const isPast = day < today.getDate();

                return (
                  <div 
                    key={day}
                    className={`aspect-square rounded-xl flex flex-col items-center justify-center border-2 transition-all relative ${
                      isCheckedIn 
                        ? 'bg-[#D4AF37]/20 border-[#D4AF37]' 
                        : isToday 
                          ? 'bg-zinc-800 border-white shadow-[0_0_15px_rgba(255,255,255,0.2)]'
                          : isPast
                            ? 'bg-red-950/30 border-red-900/50 opacity-50'
                            : 'bg-zinc-950 border-zinc-800'
                    }`}
                  >
                    <span className={`text-sm font-bold ${isCheckedIn ? 'text-[#D4AF37]' : isToday ? 'text-white' : 'text-zinc-500'}`}>
                      {day}
                    </span>
                    {isCheckedIn && (
                      <Check size={16} className="text-[#D4AF37] mt-1 absolute bottom-1" />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-8 pt-8 border-t border-zinc-800 flex justify-center">
              <div className="w-full max-w-lg bg-red-950/20 border border-red-900/50 p-6 rounded-xl text-center">
                <Lock size={32} className="mx-auto text-red-500 mb-3" />
                <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-widest text-red-500">Season Over</h3>
                <p className="text-zinc-300 font-bold">
                  Daily Check-In is officially shutdown for the season.
                </p>
                <p className="text-zinc-400 mt-2 text-sm">
                  August's draw will occur on Thursday, September 3rd on Facebook.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <h3 className="text-lg font-black text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Trophy className="text-[#D4AF37]" /> Goal Reward
            </h3>
            <p className="text-zinc-400 text-sm mb-6">Select your preferred $30 virtual gift card if you are chosen as the monthly winner.</p>
            
            <div className="space-y-3">
              {GIFT_CARDS.map(card => (
                <button
                  key={card.id}
                  onClick={() => handleSelectCard(card.id)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                    selectedCard === card.id 
                      ? `bg-black border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.2)]` 
                      : 'bg-zinc-950 border-zinc-800 hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{card.icon}</span>
                    <span className={`font-bold ${selectedCard === card.id ? 'text-[#D4AF37]' : 'text-white'}`}>
                      {card.name}
                    </span>
                  </div>
                  {selectedCard === card.id && (
                    <CheckCircle className="text-[#D4AF37]" size={20} />
                  )}
                </button>
              ))}
            </div>
            
            {progress === 100 && (
              <div className="mt-6 p-4 bg-emerald-950/50 border border-emerald-500/50 rounded-xl text-center">
                <Award className="text-emerald-400 mx-auto mb-2" size={32} />
                <h4 className="text-emerald-400 font-bold uppercase tracking-wider text-sm mb-1">Goal Reached!</h4>
                <p className="text-emerald-200/70 text-xs">You are entered into the draw! The monthly winner will be announced soon.</p>
              </div>
            )}
          </div>
          
          <div className="bg-[#111] border border-[#333] rounded-2xl p-6 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/5 rounded-full blur-3xl"></div>
             <h4 className="text-white font-bold mb-2 tracking-wide uppercase text-sm">Current Streak</h4>
             <div className="flex items-baseline gap-2">
                 <span className="text-4xl font-black text-[#D4AF37]">{currentStreak}</span>
                 <span className="text-zinc-500 uppercase tracking-widest text-xs font-bold">Days</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CheckCircle = ({ className, size }: { className?: string, size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
  </svg>
);
