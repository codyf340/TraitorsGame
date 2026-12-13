import React from 'react';
import { SCORING } from '../constants';
import { Users, Target, Trophy, Gavel, ShieldCheck, Crown } from 'lucide-react';
import ShowSchedule from './ShowSchedule';

interface Props {
  scoring?: any;
}

const RulesPage: React.FC<Props> = ({ scoring: propScoring }) => {
  const scoring = { ...SCORING, ...(propScoring || {}) };
  return (
    <div className="animate-in space-y-12 max-w-6xl mx-auto pb-20 px-4 font-sans text-[#F5F0E6]">
      
      {/* Header - Scottish Manor Welcome */}
      <div className="relative p-10 md:p-14 bg-gradient-to-br from-[#141112] via-[#090809] to-[#090809] border-2 border-[#D4AF37]/80 rounded-3xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.95)] group">
        <div className="absolute inset-2 rounded-2xl border border-dashed border-[#D4AF37]/25 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-40 bg-[#8B111C]/15 blur-3xl rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center text-center">
            <div className="bg-[#090809] border-2 border-[#D4AF37] p-4 rounded-full shadow-[0_0_20px_rgba(212,175,55,0.3)] mb-6 max-w-fit">
                <Crown size={36} className="text-[#D4AF37]" />
            </div>
            
            <h2 className="text-4xl md:text-7xl font-serif font-black text-transparent bg-clip-text bg-gradient-to-b from-[#F5F0E6] via-[#D4AF37] to-[#8B6508] uppercase tracking-[0.1em] drop-shadow-[0_4px_10px_rgba(0,0,0,0.95)] mb-3 leading-none">
                HOW TO PLAY
            </h2>
            
            <div className="bg-[#090809]/80 border border-[#D4AF37]/40 px-8 py-2.5 rounded-2xl shadow-lg mt-2">
                <p className="text-[#F5F0E6] font-black text-xs uppercase tracking-[0.3em]">Official Pool Rules & Points</p>
            </div>
        </div>
      </div>

      {/* Main Sections: The Pool Draft and Weekly Picks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Section 1: Pool Draft */}
        <section className="bg-gradient-to-br from-[#141112] to-[#090809] border-2 border-[#D4AF37]/50 p-8 rounded-3xl relative overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.85)]">
           <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-[#8B111C] via-[#D4AF37] to-[#8B111C]" />
           
           <div className="flex items-center gap-4 mb-8 border-b border-[#D4AF37]/20 pb-6">
               <div className="bg-[#090809] border-2 border-[#D4AF37] p-3.5 rounded-2xl shadow-[0_4px_15px_rgba(0,0,0,0.5)] text-[#D4AF37] flex items-center justify-center">
                   <Users size={26} />
               </div>
               <div>
                   <h3 className="text-2xl font-serif font-black text-[#F5F0E6] uppercase tracking-wider">YOUR 2-PLAYER DRAFT</h3>
                   <span className="bg-[#8B111C] text-[#F5F0E6] border border-[#D4AF37]/40 px-2.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest mt-1.5 inline-block">1 Female + 1 Male</span>
               </div>
           </div>
           
           <div className="space-y-6 text-gray-300">
               <p className="text-sm font-medium leading-relaxed border-l-4 border-[#D4AF37] pl-4 text-[#F5F0E6]/90">
                   Choose your 2 players from the Season 4 cast on your <span className="text-[#D4AF37] font-bold">Home</span> screen or the <span className="text-[#D4AF37] font-bold">Cast</span> page before picks lock.
               </p>
               
               <div className="space-y-4">
                   {[
                       { num: '1', text: 'Pick exactly 1 female player and 1 male player from the cast.' },
                       { num: '2', text: 'Every player in the pool is unique. Once another member picks a contestant, nobody else can pick them.' },
                       { num: '3', text: 'Lock in your 2 picks when you are ready.' },
                       { num: '4', text: 'You get 1 player swap during the season when enabled by the host. Eliminated players cannot be swapped in.' }
                   ].map((item, i) => (
                       <div key={i} className="flex items-start gap-4 bg-[#090809]/70 border border-[#D4AF37]/20 p-4 rounded-2xl hover:border-[#D4AF37]/45 transition-colors">
                           <span className="bg-[#141112] border border-[#D4AF37]/40 text-[#D4AF37] font-black w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-sm font-mono shadow-md">
                               {item.num}
                           </span>
                           <span className="text-xs font-semibold leading-relaxed text-[#F5F0E6]/85">{item.text}</span>
                       </div>
                   ))}
               </div>
           </div>
        </section>

        {/* Section 2: Weekly Picks */}
        <section className="bg-gradient-to-br from-[#141112] to-[#090809] border-2 border-[#D4AF37]/50 p-8 rounded-3xl relative overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.85)]">
           <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-[#8B111C] via-[#D4AF37] to-[#8B111C]" />
           
           <div className="flex items-center gap-4 mb-8 border-b border-[#D4AF37]/20 pb-6 relative z-10">
               <div className="bg-[#090809] border-2 border-[#D4AF37] p-3.5 rounded-2xl shadow-[0_4px_15px_rgba(0,0,0,0.5)] text-[#D4AF37] flex items-center justify-center">
                   <Target size={26} />
               </div>
               <div>
                   <h3 className="text-xs font-extrabold text-[#D4AF37] uppercase tracking-[0.2em] leading-none mb-1">EPISODE GAME</h3>
                   <h4 className="text-2xl font-serif font-black text-[#F5F0E6] uppercase tracking-wider">WEEKLY PICKS</h4>
               </div>
           </div>
           
           <div className="space-y-6 relative z-10 text-gray-300">
               <div className="bg-[#090809]/70 border border-[#D4AF37]/20 p-5 rounded-2xl">
                   <h5 className="font-extrabold text-[#D4AF37] uppercase text-[10px] mb-4 flex items-center gap-2 tracking-widest bg-gradient-to-r from-[#8B111C]/60 to-transparent p-2 rounded-md border-l-2 border-[#D4AF37]">
                       <ShieldCheck size={14} /> Weekly Episode Rules
                   </h5>
                   <ul className="space-y-3">
                       {[
                           "Open the Weekly Picks page before each new episode airs.",
                           "Lock in your picks for Shield Winner, Round Table Suspects, Save / Twist, and Eliminated Player before the countdown ends.",
                           "Points are added to your score as soon as the pool host posts the official episode results.",
                           "If you miss the deadline for a slot, you earn 0 points for that pick."
                       ].map((rule, i) => (
                           <li key={i} className="flex gap-3 text-xs font-semibold items-start leading-relaxed text-[#F5F0E6]/85">
                               <span className="bg-[#8B111C]/40 border border-[#D4AF37]/40 text-[#D4AF37] h-5 w-5 shrink-0 rounded-md flex items-center justify-center text-[10px] font-black">
                                  {i + 1}
                               </span>
                               <span>{rule}</span>
                           </li>
                       ))}
                   </ul>
               </div>
           </div>
        </section>

      </div>

      {/* Show Schedule */}
      <ShowSchedule />

      {/* Scoring Table */}
      <section className="bg-gradient-to-b from-[#141112] to-[#090809] border-2 border-[#D4AF37] rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.92)]">
          <div className="p-8 bg-gradient-to-r from-[#4A0810] via-[#8B111C] to-[#4A0810] border-b border-[#D4AF37]/40 flex items-center gap-6 relative">
              <div className="relative z-10 bg-[#090809] border-2 border-[#D4AF37] p-4 rounded-xl shadow-lg">
                  <Trophy className="text-[#D4AF37]" size={32} />
              </div>
              <div className="relative z-10">
                  <h3 className="text-3xl md:text-5xl font-serif font-black text-transparent bg-clip-text bg-gradient-to-r from-[#F5F0E6] via-[#D4AF37] to-[#E5A93C] uppercase tracking-wider">
                      SCORING GUIDE
                  </h3>
                  <p className="text-[#F5F0E6]/80 font-bold uppercase tracking-widest text-[10px] mt-1.5 flex items-center gap-1.5">
                     <span className="w-1.5 h-1.5 bg-[#D4AF37] rounded-full" />
                     Points earned by your 2 drafted players and weekly picks
                  </p>
              </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#D4AF37]/20 bg-[#090809]/60">
              {/* Drafted Player Points */}
              <div className="p-8">
                  <div className="bg-gradient-to-r from-[#8B111C]/30 to-transparent border-l-4 border-[#8B111C] px-4 py-2 mb-6">
                      <h4 className="text-[11px] font-black text-[#F5F0E6] uppercase tracking-widest flex items-center gap-2">
                          <Users size={15} className="text-[#D4AF37]" /> DRAFTED PLAYER POINTS
                      </h4>
                  </div>
                  <div className="space-y-3">
                      <ScoreRow label="Shield Win" points={scoring.HOH_WIN} desc="Your drafted player wins a Shield" />
                      <ScoreRow label="Save / Twist Win" points={scoring.VETO_WIN} desc="Your drafted player wins a Save or special power" />
                      <ScoreRow label="Survive Episode" points={scoring.SURVIVE_WEEK} desc="Your drafted player stays in the castle" />
                  </div>
                  <div className="mt-8 pt-6 border-t border-dashed border-[#D4AF37]/25">
                      <div className="bg-[#D4AF37]/15 border border-[#D4AF37]/35 px-4 py-2 mb-4 rounded-xl max-w-fit flex items-center gap-2">
                          <Trophy size={14} className="text-[#D4AF37]" />
                          <h4 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest">
                              FINALE BONUS
                          </h4>
                      </div>
                      <ScoreRow label="Season Winner" points={scoring.WINNER} desc="Your drafted player wins Season 4" isGold />
                  </div>
              </div>

              {/* Weekly Pick Points */}
              <div className="p-8">
                  <div className="bg-gradient-to-r from-[#D4AF37]/15 to-transparent border-l-4 border-[#D4AF37] px-4 py-2 mb-6">
                      <h4 className="text-[11px] font-black text-[#F5F0E6] uppercase tracking-widest flex items-center gap-2">
                          <Target size={15} className="text-[#D4AF37]" /> WEEKLY PICK POINTS
                      </h4>
                  </div>
                  <div className="space-y-3">
                      <ScoreRow label="Eliminated Player" points={scoring.PREDICT_EVICTION} desc="Correctly pick who gets banished or murdered" />
                      <ScoreRow label="Shield Winner" points={scoring.PREDICT_HOH} desc="Correctly pick the Shield winner" />
                      <ScoreRow label="Save / Twist Winner" points={scoring.PREDICT_VETO} desc="Correctly pick who wins the Save or Twist" />
                      <ScoreRow label="Round Table Suspect" points={scoring.PREDICT_NOMINEE} desc="Points per correct suspect pick" />
                      <ScoreRow label="Save / Twist Used" points={scoring.PREDICT_RENOM} desc="Correctly pick whether a save or twist is used" />
                  </div>
              </div>
          </div>
          
          {/* Finale Scoring */}
          <div className="p-8 border-t border-[#D4AF37]/20 bg-[#090809]/90 relative">
              <h4 className="text-2xl font-serif font-black text-transparent bg-clip-text bg-gradient-to-b from-[#F5F0E6] to-gray-300 uppercase tracking-wider mb-6 flex items-center gap-3">
                 <Trophy size={22} className="text-[#D4AF37]" /> FINALE EPISODE PICKS
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                      { label: 'Final Mission Winners', pts: scoring.PREDICT_FINALE_PART_1, desc: 'Finale mission picks' },
                      { label: 'Final Shield / Safe', pts: scoring.PREDICT_FINAL_HOH, desc: 'Final safety pick' },
                      { label: 'Season Winner Pick', pts: scoring.PREDICT_SEASON_WINNER, desc: 'Correct finale winner pick' },
                      { label: 'Drafted Winner Bonus', pts: scoring.WINNER, desc: 'If your drafted player wins', special: true }
                  ].map((item, i) => (
                      <div key={i} className={`border p-4 rounded-2xl flex flex-col justify-between shadow-lg transition-all duration-300 hover:scale-[1.02] ${item.special ? 'bg-[#8B111C]/20 border-[#D4AF37]/60' : 'bg-[#141112] border-[#D4AF37]/25 hover:border-[#D4AF37]'}`}>
                          <div>
                             <p className={`text-[9px] uppercase font-black tracking-widest mb-1 ${item.special ? 'text-[#F5F0E6]' : 'text-[#D4AF37]'}`}>{item.label}</p>
                             <div className="w-full h-[1px] bg-[#D4AF37]/15 my-2" />
                          </div>
                          <div className="flex justify-between items-baseline mt-4">
                              <span className="text-gray-400 text-[10px] font-bold">{item.desc}</span>
                              <span className="text-[#D4AF37] font-black text-3xl font-mono tracking-tight">{item.pts}</span>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      </section>

      {/* Tiebreaker Info */}
      <section className="p-10 bg-gradient-to-b from-[#1a0a0c] to-[#090809] border-2 border-[#8B111C] text-center relative overflow-hidden shadow-2xl rounded-3xl">
          <div className="absolute inset-2 rounded-2xl border border-dashed border-[#D4AF37]/25 pointer-events-none" />

          <Gavel size={40} className="mx-auto text-[#D4AF37] mb-4 relative z-10" />
          <h3 className="text-2xl font-serif font-black text-[#F5F0E6] uppercase tracking-wider relative z-10 mb-3.5">
              TIE-BREAKER RULE
          </h3>
          <p className="text-[#F5F0E6]/85 text-xs sm:text-sm max-w-2xl mx-auto font-semibold relative z-10 leading-relaxed bg-[#090809]/60 p-4 rounded-xl border border-dashed border-[#D4AF37]/30">
              If two pool members finish tied on points, the member with the most <span className="text-[#D4AF37] font-black">correct Shield Winner picks</span> wins the tie. If still tied, the member whose drafted female or male player lasted longer in the game wins.
          </p>
      </section>

    </div>
  );
};

const ScoreRow = ({ label, points, desc, isGold }: { label: string, points: number, desc: string, isGold?: boolean }) => {
  return (
    <div className={`flex items-center justify-between p-3.5 bg-[#141112] border rounded-2xl transition-all duration-300 hover:-translate-y-0.5
       ${isGold ? 'border-[#D4AF37]/65 hover:border-[#D4AF37]' : 'border-[#D4AF37]/20 hover:border-[#D4AF37]/45'}`}>
        <div>
            <p className={`font-black text-xs uppercase tracking-widest leading-none mb-1.5 ${isGold ? 'text-[#D4AF37]' : 'text-[#F5F0E6]'}`}>{label}</p>
            <p className="text-[10px] font-semibold text-gray-400">{desc}</p>
        </div>
        
        <div className="flex flex-col items-center justify-center py-2 px-3.5 border border-[#D4AF37]/50 bg-[#090809] rounded-xl min-w-[62px] shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
            <span className="text-sm font-black text-[#D4AF37] font-mono leading-none">{points}</span>
            <span className="text-[7px] font-black uppercase tracking-widest text-[#F5F0E6]/60 mt-1">PTS</span>
        </div>
    </div>
  );
};

export default RulesPage;
