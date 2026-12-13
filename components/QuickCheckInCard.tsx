import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Flame, Calendar, Check, ChevronRight, Sparkles, CheckCircle2, Lock } from 'lucide-react';
import { getLocalDateString, parseLocalDateString, calculateConsecutiveStreak } from '../utils/dateUtils';

interface QuickCheckInCardProps {
  user: UserProfile;
  onUpdateUser: (updatedUser: Partial<UserProfile>) => void;
  onNavigate: (view: string) => void;
  onNotification?: (msg: string, type: 'success' | 'error') => void;
  variant?: 'compact' | 'banner';
}

export const QuickCheckInCard: React.FC<QuickCheckInCardProps> = ({
  user,
  onUpdateUser,
  onNavigate,
  onNotification,
  variant = 'compact',
}) => {
  const [isJustCheckedIn, setIsJustCheckedIn] = useState(false);

  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const todayDateString = getLocalDateString(today);

  const checkInDates = user.checkInDates || [];

  // Check if checked in today
  const hasCheckedInToday = checkInDates.some(
    (c) => c === todayDateString || c.startsWith(todayDateString + 'T')
  );

  // Filter check-ins for current month
  const currentMonthCheckIns = checkInDates.filter((dateStr) => {
    const { year, month } = parseLocalDateString(dateStr);
    return month === currentMonth && year === currentYear;
  });

  // Calculate current active streak dynamically from consecutive check-in dates
  const streak = calculateConsecutiveStreak(checkInDates, today);

  const handleCheckIn = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (user.isDemo) {
      if (onNotification) {
        onNotification('Daily check-in is unavailable in demo mode.', 'error');
      }
      return;
    }

    if (hasCheckedInToday) {
      onNavigate('daily-check-in');
      return;
    }

    const updatedCheckInDates = [...checkInDates, todayDateString];
    const newStreak = calculateConsecutiveStreak(updatedCheckInDates, today);

    const updatedUser: UserProfile = {
      ...user,
      checkInDates: updatedCheckInDates,
      lastCheckInDate: todayDateString,
      checkInStreak: newStreak,
    };

    onUpdateUser(updatedUser);
    setIsJustCheckedIn(true);
    if (onNotification) {
      onNotification(`Checked in! 🔥 ${newStreak} Day Streak`, 'success');
    }
  };

  const monthCount = currentMonthCheckIns.length;

  if (variant === 'banner') {
    return (
      <div 
        className="w-full relative group bg-gradient-to-r from-[#111] via-[#1c1a14] to-[#111] border-[2px] border-[#E84855] rounded-xl p-4 md:p-5 shadow-[0_5px_15px_rgba(0,0,0,0.8),0_0_12px_rgba(232,72,85,0.2)] overflow-hidden"
      >
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "radial-gradient(#E84855 1px, transparent 1px)", backgroundSize: "12px 12px" }}></div>
        
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full border-2 border-[#E84855] flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(232,72,85,0.4)] bg-gradient-to-br from-[#333] to-[#111]">
              <Lock size={24} className="text-[#E84855]" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="text-[10px] md:text-xs font-black uppercase tracking-widest text-[#E84855] flex items-center gap-1">
                  <Lock size={12} className="text-[#E84855]" /> SEASON OVER
                </span>
              </div>
              <h3 className="text-base md:text-lg font-black uppercase tracking-wider text-white m-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                Check-In Officially Shutdown
              </h3>
              <p className="text-xs text-stone-300 m-0">
                August's draw will occur on Thursday, September 3rd on Facebook.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
            <button
              disabled
              className="w-full sm:w-auto bg-[#222] text-gray-500 font-bold uppercase text-xs px-5 py-2.5 rounded-lg border border-gray-600 flex items-center justify-center gap-2 opacity-80 cursor-not-allowed"
            >
              CLOSED
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Compact variant (suitable for right side dashboard column)
  return (
    <div className="w-full relative group bg-gradient-to-br from-[#1a1a1a] via-[#111] to-[#0d0d0d] border-[3px] border-[#E84855] shadow-[0_5px_15px_rgba(0,0,0,0.9),0_0_12px_rgba(232,72,85,0.2)] rounded-xl p-3.5 md:p-4 flex flex-col gap-3 overflow-hidden">
      <div className="absolute inset-0 opacity-[0.15] pointer-events-none" style={{ backgroundImage: "radial-gradient(#E84855 1px, transparent 1px)", backgroundSize: "10px 10px" }}></div>

      {/* Header Row */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full border border-[#E84855] flex items-center justify-center bg-[#E84855]/20 text-[#E84855]">
            <Lock size={18} />
          </div>
          <div className="text-left">
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#E84855] block leading-none">
              DAILY STATUS
            </span>
            <h3 className="text-xs md:text-sm font-black uppercase tracking-wider text-white leading-tight m-0">
              SHUTDOWN
            </h3>
          </div>
        </div>
      </div>

      {/* Stats Row / Info */}
      <div className="bg-black/60 border border-[#E84855]/40 rounded-lg p-3 text-center flex flex-col items-center justify-center relative z-10">
        <span className="text-[9px] text-[#A0AEC0] font-bold uppercase tracking-widest flex items-center gap-1 mb-1">
          <Calendar size={10} className="text-[#D4AF37]" /> DRAW ANNOUNCEMENT
        </span>
        <span className="text-xs font-bold text-white mt-0.5">
          August's draw will occur on Thursday, September 3rd on Facebook.
        </span>
      </div>

      {/* Action Button */}
      <div className="relative z-10 mt-1">
        <div className="w-full bg-[#333] border border-gray-600 text-gray-400 font-bold uppercase text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 opacity-80">
          <Lock size={16} strokeWidth={3} />
          <span>CLOSED FOR SEASON</span>
        </div>
      </div>
    </div>
  );
};
