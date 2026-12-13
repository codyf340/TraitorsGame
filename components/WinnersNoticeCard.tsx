import React from 'react';
import { Trophy, Users } from 'lucide-react';

export const WinnersNoticeCard: React.FC = () => {
  return (
    <div className="w-full relative group bg-gradient-to-br from-[#141112] via-[#0e0c0d] to-[#090809] border-2 border-[#D4AF37]/70 shadow-[0_5px_20px_rgba(0,0,0,0.9)] rounded-xl p-4 flex flex-col gap-3 overflow-hidden">
      <div className="flex items-center justify-between relative z-10 border-b border-[#D4AF37]/30 pb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full border border-[#D4AF37] flex items-center justify-center bg-gradient-to-br from-[#D4AF37] to-[#8B6508] text-black shadow-[0_0_10px_rgba(212,175,55,0.4)] shrink-0">
            <Trophy size={16} strokeWidth={2.5} />
          </div>
          <div className="text-left">
            <span className="text-[9px] font-black uppercase tracking-[0.25em] text-[#D4AF37] block leading-none">
              SEASON 4 POOL
            </span>
            <h3 className="text-xs md:text-sm font-black font-serif uppercase tracking-wider text-[#F5F0E6] leading-tight m-0">
              POOL RULES SUMMARY
            </h3>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-[#8B111C]/40 border border-[#D4AF37]/40 px-2.5 py-0.5 rounded-full">
          <Users size={11} className="text-[#D4AF37]" />
          <span className="text-[8px] font-bold uppercase tracking-widest text-[#F5F0E6]">1F + 1M</span>
        </div>
      </div>

      <div className="space-y-2 relative z-10 text-xs text-[#F5F0E6]/85">
        <div className="p-2.5 rounded-lg bg-black/50 border border-[#D4AF37]/30 flex items-center justify-between">
          <span className="font-bold text-[#D4AF37] uppercase tracking-wider text-[10px]">Draft Limit</span>
          <span className="font-semibold text-[#F5F0E6]">1 Female + 1 Male</span>
        </div>
        <div className="p-2.5 rounded-lg bg-black/50 border border-[#D4AF37]/30 flex items-center justify-between">
          <span className="font-bold text-[#D4AF37] uppercase tracking-wider text-[10px]">Ownership</span>
          <span className="font-semibold text-[#F5F0E6]">Unique Per Pool Member</span>
        </div>
      </div>
    </div>
  );
};
