import React, { useState } from 'react';
import { Houseguest, HistoryEntry, WeeklyPrediction, UserProfile } from '../types';
import { X, Trophy, CheckCircle2, XCircle, Star, Dumbbell, Brain, Crown, Share2 } from 'lucide-react';
import { SCORING } from '../constants';

interface Props {
  historyEntry: HistoryEntry;
  userPrediction?: WeeklyPrediction;
  houseguests: Houseguest[];
  onClose: () => void;
  currentUser: UserProfile;
  scoring: any;
  onShare?: (text: string, predictionShareData?: {
    weekLabel: string;
    totalPoints: number;
    picks: { label: string; hgId: string; points: number }[];
  }) => void;
}

type Tab = 'hoh' | 'veto' | 'noms' | 'renom' | 'evict' | 'hoh2' | 'veto2' | 'noms2' | 'renom2' | 'evict2' | 'finalPart1' | 'finalPart2' | 'finalHoh' | 'seasonWinner';

const WeeklyResultsCard: React.FC<Props> = ({ historyEntry, userPrediction: propPrediction, houseguests, onClose, currentUser, scoring: propScoring, onShare }) => {
  const isFinaleWeek = historyEntry.weekType === 'finale';
  const isDoubleEviction = historyEntry.weekType === 'double_eviction' || !!historyEntry.evicted2Id || !!historyEntry.hoh2Id || historyEntry.part === 2;
  const [activeTab, setActiveTab] = useState<Tab>(
    isFinaleWeek ? 'finalPart1' : (historyEntry.part === 2 ? (historyEntry.hoh2Id ? 'hoh2' : 'hoh') : 'hoh')
  );
  const scoring = { ...SCORING, ...(propScoring || {}) };

  // Resolve prediction from currentUser and passed prop, checking both p1, p2, and direct week keys
  const week = historyEntry.week;
  const predP1 = currentUser?.weeklyPredictions?.[`w${week}-p1`];
  const predP2 = currentUser?.weeklyPredictions?.[`w${week}-p2`];
  const predDirect = currentUser?.weeklyPredictions?.[`w${week}`] || (currentUser?.weeklyPredictions as any)?.[week];
  const finaleFallback = isFinaleWeek ? Object.values(currentUser?.weeklyPredictions || {}).find(p => p?.weekType === 'finale' || !!p?.finalPart1Id || !!p?.finalPart2Id || !!p?.finalHohId || !!p?.seasonWinnerId) : undefined;
  
  const userPrediction = {
    ...(predDirect || {}),
    ...(predP1 || {}),
    ...(predP2 || {}),
    ...(finaleFallback || {}),
    ...(propPrediction || {}),
    // Ensure finale slots are always properly populated from all sources
    finalPart1Id: propPrediction?.finalPart1Id || finaleFallback?.finalPart1Id || predP1?.finalPart1Id || predDirect?.finalPart1Id,
    finalPart2Id: propPrediction?.finalPart2Id || finaleFallback?.finalPart2Id || predP1?.finalPart2Id || predDirect?.finalPart2Id,
    finalHohId: propPrediction?.finalHohId || finaleFallback?.finalHohId || predP1?.finalHohId || predDirect?.finalHohId,
    seasonWinnerId: propPrediction?.seasonWinnerId || finaleFallback?.seasonWinnerId || predP1?.seasonWinnerId || predDirect?.seasonWinnerId,
    // Ensure DE slots map so picks made in standard slots in Part 2 or DE slots in Part 1 are accessible
    hoh2Id: propPrediction?.hoh2Id || predP2?.hoh2Id || predP2?.hohId || predP1?.hoh2Id,
    veto2Id: propPrediction?.veto2Id || predP2?.veto2Id || predP2?.vetoId || predP1?.veto2Id,
    evicted2Id: propPrediction?.evicted2Id || predP2?.evicted2Id || predP2?.evictedId || predP1?.evicted2Id,
    renom2Id: propPrediction?.renom2Id || predP2?.renom2Id || predP2?.renomId || predP1?.renom2Id,
    nominee4Id: propPrediction?.nominee4Id || predP2?.nominee4Id || predP2?.nominee1Id || predP1?.nominee4Id,
    nominee5Id: propPrediction?.nominee5Id || predP2?.nominee5Id || predP2?.nominee2Id || predP1?.nominee5Id,
  };

  const getHouseguest = (id: string) => houseguests.find(h => h.id === id);

  const getPointsEarned = (category: Tab) => {
    if (!userPrediction) return 0;
    
    switch (category) {
      case 'hoh':
        return userPrediction.hohId === historyEntry.hohId ? scoring.PREDICT_HOH : 0;
      case 'veto':
        return userPrediction.vetoId === historyEntry.vetoId ? scoring.PREDICT_VETO : 0;
      case 'evict':
        return userPrediction.evictedId === historyEntry.evictedId ? scoring.PREDICT_EVICTION : 0;
      case 'renom':
        return userPrediction.renomId === historyEntry.renomId ? scoring.PREDICT_RENOM : 0;
      case 'noms': {
        let points = 0;
        const correct = new Set([historyEntry.nominee1Id, historyEntry.nominee2Id]);
        if (correct.has(userPrediction.nominee1Id)) points += scoring.PREDICT_NOMINEE;
        if (correct.has(userPrediction.nominee2Id)) points += scoring.PREDICT_NOMINEE;
        return points;
      }
      // Double Eviction Phase 2 (2x Points)
      case 'hoh2': {
        const deHoh = historyEntry.hoh2Id || (historyEntry.part === 2 ? historyEntry.hohId : '');
        const pick = userPrediction.hoh2Id || userPrediction.hohId;
        return (deHoh && pick === deHoh) ? (scoring.PREDICT_HOH * 2) : 0;
      }
      case 'veto2': {
        const deVeto = historyEntry.veto2Id || (historyEntry.part === 2 ? historyEntry.vetoId : '');
        const pick = userPrediction.veto2Id || userPrediction.vetoId;
        return (deVeto && pick === deVeto) ? (scoring.PREDICT_VETO * 2) : 0;
      }
      case 'noms2': {
        let points = 0;
        const n1 = historyEntry.nominee4Id || (historyEntry.part === 2 ? historyEntry.nominee1Id : '');
        const n2 = historyEntry.nominee5Id || (historyEntry.part === 2 ? historyEntry.nominee2Id : '');
        const predNoms = [userPrediction.nominee4Id, userPrediction.nominee5Id, userPrediction.nominee1Id, userPrediction.nominee2Id].filter(Boolean);
        if (n1 && predNoms.includes(n1)) points += (scoring.PREDICT_NOMINEE * 2);
        if (n2 && predNoms.includes(n2)) points += (scoring.PREDICT_NOMINEE * 2);
        return points;
      }
      case 'renom2': {
        const deRenom = historyEntry.renom2Id || (historyEntry.part === 2 ? historyEntry.renomId : '');
        const pick = userPrediction.renom2Id || userPrediction.renomId;
        return (deRenom && pick === deRenom) ? (scoring.PREDICT_RENOM * 2) : 0;
      }
      case 'evict2': {
        const deEvict = historyEntry.evicted2Id || (historyEntry.part === 2 ? historyEntry.evictedId : '');
        const pick = userPrediction.evicted2Id || userPrediction.evictedId;
        return (deEvict && pick === deEvict) ? (scoring.PREDICT_EVICTION * 2) : 0;
      }
      case 'finalPart1':
        return userPrediction.finalPart1Id === historyEntry.finalPart1Id ? (scoring.PREDICT_FINALE_PART_1 || 100) : 0;
      case 'finalPart2':
        return userPrediction.finalPart2Id === historyEntry.finalPart2Id ? (scoring.PREDICT_FINALE_PART_2 || 100) : 0;
      case 'finalHoh':
        return userPrediction.finalHohId === historyEntry.finalHohId ? (scoring.PREDICT_FINAL_HOH || 300) : 0;
      case 'seasonWinner':
        return userPrediction.seasonWinnerId === historyEntry.seasonWinnerId ? (scoring.PREDICT_SEASON_WINNER || 1000) : 0;
    }
    return 0;
  };

  const renderContent = () => {
    let mainImages: Houseguest[] = [];
    let title = "";
    let subtext = "";
    let isCorrect = false;
    let points = getPointsEarned(activeTab);

    if (activeTab === 'hoh') {
        const hg = getHouseguest(historyEntry.hohId);
        if (hg) mainImages = [hg];
        title = "SHIELD WINNER";
        subtext = `${hg?.name} won the Shield`;
        isCorrect = userPrediction?.hohId === historyEntry.hohId;
    } else if (activeTab === 'veto') {
        const hg = getHouseguest(historyEntry.vetoId);
        if (hg) mainImages = [hg];
        title = "SAVE / TWIST WINNER";
        subtext = `${hg?.name} won the Save or Twist`;
        isCorrect = userPrediction?.vetoId === historyEntry.vetoId;
    } else if (activeTab === 'noms') {
        const n1 = getHouseguest(historyEntry.nominee1Id);
        const n2 = getHouseguest(historyEntry.nominee2Id);
        if (n1 && n2) mainImages = [n1, n2];
        title = "SUSPECTS";
        subtext = `${n1?.name.split(' ')[0]} and ${n2?.name.split(' ')[0]} were main suspects`;
        isCorrect = points > 0;
    } else if (activeTab === 'renom') {
        if (historyEntry.renomId === 'yes') {
            const hg = getHouseguest(historyEntry.replacementId || '');
            if (hg) mainImages = [hg];
            title = "SAVE / TWIST USED";
            subtext = hg ? `${hg.name} became the new target` : "The Save / Twist was used";
            isCorrect = userPrediction?.renomId === 'yes';
        } else {
            title = "SAVE NOT USED";
            subtext = "No Save or Twist was used";
            isCorrect = userPrediction?.renomId === 'no';
        }
    } else if (activeTab === 'evict') {
        const hg = getHouseguest(historyEntry.evictedId);
        if (hg) mainImages = [hg];
        title = "ELIMINATED";
        subtext = `${hg?.name} was eliminated`;
        isCorrect = userPrediction?.evictedId === historyEntry.evictedId;
    } else if (activeTab === 'hoh2') {
        const hgId = historyEntry.hoh2Id || (historyEntry.part === 2 ? historyEntry.hohId : '');
        const hg = getHouseguest(hgId || '');
        if (hg) mainImages = [hg];
        title = "PART 2 SHIELD WINNER (2X)";
        subtext = `${hg?.name || 'Unknown'} won the Part 2 Shield`;
        isCorrect = points > 0;
    } else if (activeTab === 'veto2') {
        const hgId = historyEntry.veto2Id || (historyEntry.part === 2 ? historyEntry.vetoId : '');
        const hg = getHouseguest(hgId || '');
        if (hg) mainImages = [hg];
        title = "PART 2 SAVE WINNER (2X)";
        subtext = `${hg?.name || 'Unknown'} won the Part 2 Save`;
        isCorrect = points > 0;
    } else if (activeTab === 'noms2') {
        const n1Id = historyEntry.nominee4Id || (historyEntry.part === 2 ? historyEntry.nominee1Id : '');
        const n2Id = historyEntry.nominee5Id || (historyEntry.part === 2 ? historyEntry.nominee2Id : '');
        const n1 = getHouseguest(n1Id || '');
        const n2 = getHouseguest(n2Id || '');
        if (n1 && n2) mainImages = [n1, n2];
        else if (n1) mainImages = [n1];
        title = "PART 2 SUSPECTS (2X)";
        subtext = `${n1?.name.split(' ')[0] || '?'} and ${n2?.name.split(' ')[0] || '?'} were suspects`;
        isCorrect = points > 0;
    } else if (activeTab === 'renom2') {
        const deRenomVal = historyEntry.renom2Id || (historyEntry.part === 2 ? historyEntry.renomId : '');
        title = deRenomVal === 'yes' ? "PART 2 SAVE USED (2X)" : "PART 2 SAVE NOT USED (2X)";
        subtext = deRenomVal === 'yes' ? "The Part 2 Save was used" : "The Part 2 Save was not used";
        isCorrect = points > 0;
    } else if (activeTab === 'evict2') {
        const hgId = historyEntry.evicted2Id || (historyEntry.part === 2 ? historyEntry.evictedId : '');
        const hg = getHouseguest(hgId || '');
        if (hg) mainImages = [hg];
        title = "2ND ELIMINATED (2X)";
        subtext = `${hg?.name || 'Unknown'} was eliminated second`;
        isCorrect = points > 0;
    } else if (activeTab === 'finalPart1') {
        const hg = getHouseguest(historyEntry.finalPart1Id || '');
        if (hg) mainImages = [hg];
        title = "FINAL MISSION 1 WINNER";
        subtext = hg ? `${hg.name} won Final Mission 1` : "Final Mission 1 Winner";
        isCorrect = userPrediction?.finalPart1Id === historyEntry.finalPart1Id;
    } else if (activeTab === 'finalPart2') {
        const hg = getHouseguest(historyEntry.finalPart2Id || '');
        if (hg) mainImages = [hg];
        title = "FINAL MISSION 2 WINNER";
        subtext = hg ? `${hg.name} won Final Mission 2` : "Final Mission 2 Winner";
        isCorrect = userPrediction?.finalPart2Id === historyEntry.finalPart2Id;
    } else if (activeTab === 'finalHoh') {
        const hg = getHouseguest(historyEntry.finalHohId || '');
        if (hg) mainImages = [hg];
        title = "FINAL SHIELD / SAFE";
        subtext = hg ? `${hg.name} won Final Safety` : "Final Safety Winner";
        isCorrect = userPrediction?.finalHohId === historyEntry.finalHohId;
    } else if (activeTab === 'seasonWinner') {
        const hg = getHouseguest(historyEntry.seasonWinnerId || '');
        if (hg) mainImages = [hg];
        title = "SEASON WINNER";
        subtext = hg ? `${hg.name} won Season 4` : "Season Winner";
        isCorrect = userPrediction?.seasonWinnerId === historyEntry.seasonWinnerId;
    }

    return (
      <div className="flex-1 bg-gradient-to-br from-[#111] to-[#0a0a0a] p-6 md:p-10 relative flex flex-col justify-center items-center text-center overflow-hidden border-l border-[#D4AF37]/20">
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none mix-blend-overlay"></div>
         {/* Background pattern */}
         <div className="absolute inset-0 opacity-[0.1]" style={{ backgroundImage: 'radial-gradient(circle at center, #D4AF37 1px, transparent 1px)', backgroundSize: '8px 8px' }}></div>
         
         {/* Big Images */}
         <div className="flex items-center justify-center gap-4 mb-6 relative z-10">
            {mainImages.map((hg, idx) => (
                <div key={idx} className="relative group">
                    <div className="w-32 h-32 md:w-48 md:h-48 overflow-hidden border-4 border-[#D4AF37] shadow-[0_10px_30px_rgba(0,0,0,0.9),inset_0_2px_15px_rgba(212,175,55,0.2)] transform transition-transform group-hover:scale-105 rounded-2xl relative z-10">
                         <img src={hg.imageUrl} className="w-full h-full object-cover" alt={hg.name} />
                    </div>
                    {isCorrect && points > 0 && (
                         <div className="absolute -top-4 -right-4 bg-gradient-to-b from-[#D4AF37] to-[#8B6508] text-black font-black text-xl px-3 py-1 rotate-12 shadow-[0_4px_10px_rgba(0,0,0,0.8)] border border-[#FFD700] rounded-lg z-20">
                             +{points} PTS
                         </div>
                    )}
                </div>
            ))}
            {mainImages.length === 0 && (
                <div className="w-32 h-32 flex items-center justify-center border-4 border-stone-700 text-stone-500 font-bold uppercase rounded-2xl bg-stone-800">None</div>
            )}
         </div>

         {/* Text Content */}
         <div className="relative z-10 space-y-2">
            <h3 className="text-sm md:text-lg text-[#D4AF37] font-bold uppercase tracking-widest leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{subtext}</h3>
            <h1 className="font-serif text-3xl md:text-5xl text-white font-black uppercase tracking-tight leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{title}</h1>
            
            <div className={`inline-flex items-center gap-2 px-6 py-2 rounded-full border-2 mt-4 font-bold uppercase text-xs tracking-widest shadow-[0_2px_10px_rgba(0,0,0,0.5)] ${isCorrect ? 'bg-[#111] border-[#D4AF37] text-[#D4AF37]' : 'bg-[#111] border-[#E84855] text-[#E84855]'}`}>
                {isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                {isCorrect ? "Correct Pick" : "Missed"}
            </div>
         </div>
      </div>
    );
  };

  // Left Sidebar: Prediction Lineup
  const renderLeftSidebar = () => {
    const predictionIds = isFinaleWeek
      ? [
          { id: userPrediction?.finalPart1Id, role: 'MISSION 1', label: 'Mission 1' },
          { id: userPrediction?.finalPart2Id, role: 'MISSION 2', label: 'Mission 2' },
          { id: userPrediction?.finalHohId, role: 'FINAL SHIELD', label: 'Final Shield' },
          { id: userPrediction?.seasonWinnerId, role: 'WINNER', label: 'Winner' },
        ]
      : isDoubleEviction
      ? [
          { id: userPrediction?.hohId, role: 'SHIELD', label: 'Shield' },
          { id: userPrediction?.vetoId, role: 'SAVE', label: 'Save' },
          { id: userPrediction?.nominee1Id, role: 'SUSPECT 1', label: 'Suspect 1' },
          { id: userPrediction?.nominee2Id, role: 'SUSPECT 2', label: 'Suspect 2' },
          { id: userPrediction?.renomId, role: 'SAVE USED?', label: 'Save Used?' },
          { id: userPrediction?.evictedId, role: 'ELIMINATED', label: 'Eliminated' },
          { id: userPrediction?.hoh2Id, role: 'P2 SHIELD', label: 'P2 Shield (2x)' },
          { id: userPrediction?.veto2Id, role: 'P2 SAVE', label: 'P2 Save (2x)' },
          { id: userPrediction?.nominee4Id, role: 'P2 SUSPECT 1', label: 'P2 Suspect 1' },
          { id: userPrediction?.nominee5Id, role: 'P2 SUSPECT 2', label: 'P2 Suspect 2' },
          { id: userPrediction?.renom2Id, role: 'P2 SAVE USED?', label: 'P2 Save Used?' },
          { id: userPrediction?.evicted2Id, role: '2ND ELIMINATED', label: '2nd Eliminated' },
        ]
      : [
          { id: userPrediction?.hohId, role: 'SHIELD', label: 'Shield' },
          { id: userPrediction?.vetoId, role: 'SAVE', label: 'Save' },
          { id: userPrediction?.nominee1Id, role: 'SUSPECT 1', label: 'Suspect 1' },
          { id: userPrediction?.nominee2Id, role: 'SUSPECT 2', label: 'Suspect 2' },
          { id: userPrediction?.renomId, role: 'SAVE USED?', label: 'Save Used?' },
          { id: userPrediction?.evictedId, role: 'ELIMINATED', label: 'Eliminated' },
        ];

    return (
        <div className="w-24 md:w-32 bg-gradient-to-b from-[#111] to-[#0a0a0a] flex flex-col shrink-0 relative z-10">
            <div className="p-3 border-b border-[#D4AF37]/30 bg-[#000]">
               <span className="text-[9px] font-bold text-[#D4AF37] uppercase tracking-widest block text-center">My Picks</span>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2">
                {predictionIds.map((item, idx) => {
                    const isRenom = item.role === 'SAVE USED?' || item.role === 'P2 SAVE USED?';
                    const hg = !isRenom ? getHouseguest(item.id || '') : null;
                    return (
                        <div key={idx} className="relative aspect-square border border-[#D4AF37]/30 bg-[#1a1a1a] rounded-lg overflow-hidden group shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)]">
                           {isRenom ? (
                               <div className="w-full h-full flex flex-col items-center justify-center bg-black/50">
                                   <span className={`text-xs font-bold font-serif ${item.id === 'yes' ? 'text-[#D4AF37]' : item.id === 'no' ? 'text-[#E84855]' : 'text-stone-600'}`}>
                                       {item.id?.toUpperCase() || '?'}
                                   </span>
                               </div>
                           ) : hg ? (
                               <img src={hg.imageUrl} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" alt="pick" />
                           ) : (
                               <div className="w-full h-full flex items-center justify-center text-stone-600 text-xs font-bold">?</div>
                           )}
                           <div className="absolute bottom-0 left-0 right-0 bg-black/80 border-t border-[#D4AF37]/30 text-[#D4AF37] text-[8px] font-bold text-center py-1 uppercase backdrop-blur-sm truncate shadow-[0_-2px_4px_rgba(0,0,0,0.5)]">{item.label}</div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
  };

  const tabsList = isFinaleWeek 
    ? (['finalPart1', 'finalPart2', 'finalHoh', 'seasonWinner'] as const)
    : historyEntry.part === 2
    ? (['hoh2', 'noms2', 'veto2', 'renom2', 'evict2'] as const)
    : isDoubleEviction
    ? (['hoh', 'noms', 'veto', 'renom', 'evict', 'hoh2', 'noms2', 'veto2', 'renom2', 'evict2'] as const)
    : (['hoh', 'noms', 'veto', 'renom', 'evict'] as const);

  const getTabLabel = (t: string) => {
      if (t === 'finalPart1') return 'Mission 1';
      if (t === 'finalPart2') return 'Mission 2';
      if (t === 'finalHoh') return 'Final Shield';
      if (t === 'seasonWinner') return 'Winner';
      if (t === 'hoh') return 'Shield';
      if (t === 'noms') return 'Suspects';
      if (t === 'veto') return 'Save';
      if (t === 'renom') return 'Save Used?';
      if (t === 'evict') return 'Eliminated';
      if (t === 'hoh2') return 'P2 Shield';
      if (t === 'noms2') return 'P2 Suspects';
      if (t === 'veto2') return 'P2 Save';
      if (t === 'renom2') return 'P2 Save Used?';
      if (t === 'evict2') return '2nd Elim';
      return t;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-in fade-in zoom-in-95">
       <div className="w-full max-w-4xl bg-gradient-to-br from-[#111] to-[#0a0a0a] border-2 border-[#D4AF37]/50 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(212,175,55,0.1),inset_0_2px_15px_rgba(212,175,55,0.1)] flex flex-col max-h-[90vh]">
          {/* Top Bar */}
          <div className="bg-[#000] p-4 border-b border-[#D4AF37]/30 flex items-center justify-between shadow-[0_2px_10px_rgba(0,0,0,0.5)] z-20 relative">
              <div className="flex items-center gap-4">
                  <div className="bg-gradient-to-b from-[#222] to-[#111] border border-[#D4AF37] text-[#D4AF37] font-bold font-serif px-4 py-1.5 rounded-lg text-xs uppercase tracking-wider shadow-[0_2px_5px_rgba(0,0,0,0.5)]">
                      {historyEntry.week === 0 ? 'Pre-Season' : `Episode ${historyEntry.week}`} Points
                  </div>
                  <div className="hidden md:flex gap-1">
                      {tabsList.map(tab => (
                          <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all border ${activeTab === tab ? 'bg-[#D4AF37] border-[#D4AF37] text-black shadow-[0_2px_5px_rgba(212,175,55,0.5)]' : 'border-transparent text-gray-400 hover:text-[#D4AF37] hover:border-[#D4AF37]/30'}`}
                          >
                              {getTabLabel(tab)}
                          </button>
                      ))}
                  </div>
              </div>
              <div className="flex items-center gap-3">
                  {onShare && (
                      <button onClick={() => {
                          const weekLabel = historyEntry.week === 0 ? 'Pre-Season' : `Week ${historyEntry.week}`;
                          const totalPoints = tabsList.reduce((acc, tab) => acc + getPointsEarned(tab as Tab), 0);
                          
                          const picksData: { label: string; hgId: string; points: number }[] = [];
                          let pickNotes = [];
                          for (const tab of tabsList) {
                            const pts = getPointsEarned(tab as Tab);
                            
                            // Get exactly the main hgId for this tab
                            // noms -> uses pick1, pick2 so we can combine them, or just use the first nom for the card summary? 
                            // actually let's get the specific selection depending on the tab
                            let matchId = '';
                            if (tab === 'hoh') matchId = userPrediction?.hohId || '';
                            if (tab === 'veto') matchId = userPrediction?.vetoId || '';
                            if (tab === 'noms') matchId = userPrediction?.nominee1Id || '';
                            if (tab === 'renom') matchId = userPrediction?.renomId || '';
                            if (tab === 'evict') matchId = userPrediction?.evictedId || '';
                            if (tab === 'finalPart1') matchId = userPrediction?.finalPart1Id || ''; 
                            if (tab === 'finalPart2') matchId = userPrediction?.finalPart2Id || ''; 
                            if (tab === 'finalHoh') matchId = userPrediction?.finalHohId || ''; 
                            if (tab === 'seasonWinner') matchId = userPrediction?.seasonWinnerId || ''; 
                            
                            if (pts > 0) {
                              pickNotes.push(`✅ ${getTabLabel(tab)} (+${pts})`);
                            } else {
                              pickNotes.push(`❌ ${getTabLabel(tab)}`);
                            }
                            picksData.push({ label: getTabLabel(tab), hgId: matchId, points: pts });
                          }
                          const text = `🏆 I just checked my ${weekLabel} Prediction Results!\n\nI scored a total of ${totalPoints} PTS this week:\n${pickNotes.join('\n')}\n\nCan you beat my slip?`;
                          
                          onShare(text, {
                             weekLabel,
                             totalPoints,
                             picks: picksData
                          });
                          onClose();
                      }} className="flex items-center gap-2 bg-[#D4AF37] text-black hover:bg-[#FFD700] px-3 py-1.5 rounded-lg transition-colors text-[10px] font-bold uppercase tracking-widest shadow-[0_0_10px_rgba(212,175,55,0.3)]">
                          <Share2 size={14} /> Share
                      </button>
                  )}
                  <button onClick={onClose} className="flex items-center gap-2 text-gray-400 hover:text-[#D4AF37] transition-colors text-xs font-bold uppercase tracking-widest ml-2">
                      Close <X size={18} />
                  </button>
              </div>
          </div>
          
          <div className="md:hidden flex justify-around border-b border-[#D4AF37]/30 bg-[#111]">
                {tabsList.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === tab ? 'text-[#D4AF37] border-b-2 border-[#D4AF37]' : 'text-gray-500'}`}
                    >
                        {getTabLabel(tab)}
                    </button>
                ))}
          </div>

          <div className="flex-1 flex overflow-hidden">
             {renderLeftSidebar()}
             {renderContent()}
          </div>
       </div>
    </div>
  );
};

export default WeeklyResultsCard;
