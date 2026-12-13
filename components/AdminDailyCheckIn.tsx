import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { Search, Gift, ShieldAlert, Check, Calendar, Trophy } from 'lucide-react';
import { parseLocalDateString, calculateConsecutiveStreak } from '../utils/dateUtils';

interface Props {
  users: UserProfile[];
}

export const AdminDailyCheckIn: React.FC<Props> = ({ users }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getUserMonthCheckIns = (user: UserProfile) => {
    const dates = user.checkInDates || [];
    return dates.filter(dateStr => {
      const { year, month } = parseLocalDateString(dateStr);
      return month === currentMonth && year === currentYear;
    }).length;
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6 flex flex-col">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <Gift className="text-emerald-400" /> Reward Tracking
            </h2>
            <p className="text-sm text-zinc-400 mt-1">Monitor daily check-ins for {today.toLocaleString('default', { month: 'long' })} ({daysInMonth} days)</p>
          </div>
          
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-500" size={16} />
            <input 
              type="text"
              placeholder="Search players..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-2 text-white focus:outline-none focus:border-emerald-500 text-sm"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-500 text-xs uppercase tracking-wider">
                <th className="pb-3 font-bold pl-4">Player</th>
                <th className="pb-3 font-bold text-center">Current Month</th>
                <th className="pb-3 font-bold text-center">Streak</th>
                <th className="pb-3 font-bold text-center">Last Check-In</th>
                <th className="pb-3 font-bold">Reward Choice</th>
                <th className="pb-3 font-bold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredUsers.map(user => {
                const monthCount = getUserMonthCheckIns(user);
                const isComplete = monthCount === daysInMonth;
                
                return (
                  <tr key={user.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                    <td className="py-3 pl-4">
                      <div className="flex items-center gap-3">
                        <img 
                          src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`} 
                          alt={user.username} 
                          className="w-8 h-8 rounded-full border border-zinc-700 bg-zinc-900 object-cover"
                        />
                        <div>
                          <p className="font-bold text-white">{user.username}</p>
                          <p className="text-xs text-zinc-500">{user.email || 'No email'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-center">
                      <div className="flex flex-col items-center">
                        <span className={`font-black text-lg ${isComplete ? 'text-emerald-400' : 'text-white'}`}>{monthCount}</span>
                        <span className="text-[10px] text-zinc-500 uppercase tracking-widest">/ {daysInMonth}</span>
                      </div>
                    </td>
                    <td className="py-3 text-center">
                      <span className="inline-flex items-center gap-1 bg-zinc-950 px-2 py-1 rounded-md text-xs font-mono border border-zinc-800">
                        🔥 {calculateConsecutiveStreak(user.checkInDates, today)}
                      </span>
                    </td>
                    <td className="py-3 text-center">
                      <span className="text-xs text-zinc-400 font-mono">
                        {user.lastCheckInDate || 'Never'}
                      </span>
                    </td>
                    <td className="py-3">
                      {user.selectedGiftCard ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20">
                          <Gift size={12} /> {user.selectedGiftCard}
                        </span>
                      ) : (
                        <span className="text-zinc-600 text-xs italic">Not selected</span>
                      )}
                    </td>
                    <td className="py-3 text-center">
                      {isComplete ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 text-xs font-bold uppercase bg-emerald-950/50 px-2 py-1 rounded-md border border-emerald-500/30">
                          <Trophy size={14} /> Eligible
                        </span>
                      ) : (
                        <span className="text-zinc-500 text-xs">In Progress</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {filteredUsers.length === 0 && (
            <div className="py-12 text-center text-zinc-500">
              <ShieldAlert size={32} className="mx-auto mb-3 opacity-50" />
              <p>No players found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDailyCheckIn;
