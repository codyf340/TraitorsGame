
import React, { useState, useMemo } from 'react';
import { Houseguest, WeeklyPrediction, WeekType, HistoryEntry } from '../types';
import { REGISTRATION_PACKAGES } from '../constants';
import { Check, Lock, ChevronRight, X, Clock, Dumbbell, Brain, Star, AlertTriangle } from 'lucide-react';
import { HohIcon } from './HohIcon';

interface Props {
  houseguests: Houseguest[];
  history?: HistoryEntry[];
  prediction: WeeklyPrediction;
  onUpdate: (field: keyof WeeklyPrediction, value: string) => void;
  onLock: (slotId: string) => void;
  slotStatus: {
      hohId: boolean;
      nominee1Id: boolean;
      nominee2Id: boolean;
      vetoId: boolean;
      evictedId: boolean;
      renomId: boolean;
      hoh2Id?: boolean;
      nominee4Id?: boolean;
      nominee5Id?: boolean;
      veto2Id?: boolean;
      renom2Id?: boolean;
      evicted2Id?: boolean;
      finalPart1Id?: boolean;
      finalPart2Id?: boolean;
      finalHohId?: boolean;
      seasonWinnerId?: boolean;
  };
  weekType?: WeekType;
  isPaid?: boolean;
  paymentStatus?: 'unpaid' | 'pending' | 'paid';
  selectedPackage?: string;
  previousHohId?: string | null;
  actualWeekResults?: Partial<WeeklyPrediction>;
  publishedEvents?: string[];
}

type StandardSlotType = 'hohId' | 'vetoId' | 'nominee1Id' | 'nominee2Id' | 'evictedId' | 'renomId' | 'hoh2Id' | 'nominee4Id' | 'nominee5Id' | 'veto2Id' | 'renom2Id' | 'evicted2Id';
type FinaleSlotType = 'finalPart1Id' | 'finalPart2Id' | 'finalHohId' | 'seasonWinnerId';
type SlotType = StandardSlotType | FinaleSlotType;

const PredictionBoard: React.FC<Props> = ({ houseguests, history = [], prediction, onUpdate, onLock, slotStatus, weekType, isPaid = true, paymentStatus = 'paid', selectedPackage, previousHohId, actualWeekResults, publishedEvents }) => {
  const [activeSlot, setActiveSlot] = useState<SlotType | null>(null);
  const isFinale = weekType === 'finale';

  // Evicted IDs from past history or published current results
  const evictedIds = useMemo(() => {
    const set = new Set<string>();
    (history || []).forEach(h => {
      if (h.evictedId) set.add(h.evictedId);
      if (h.evicted2Id) set.add(h.evicted2Id);
    });
    if (publishedEvents?.includes('evicted') && actualWeekResults?.evictedId) {
      set.add(actualWeekResults.evictedId);
    }
    if (publishedEvents?.includes('evicted2') && actualWeekResults?.evicted2Id) {
      set.add(actualWeekResults.evicted2Id);
    }
    return set;
  }, [history, publishedEvents, actualWeekResults]);

  const activeHouseguests = useMemo(() => {
    // Strictly filter out any houseguest that is in Jury, Evicted, or has been evicted in historical weeks
    const eligible = houseguests.filter(h => {
      const s = (h.status || '').toLowerCase().trim();
      if (s === 'jury' || s === 'evicted') return false;
      if (evictedIds.has(h.id)) return false;
      return s === 'active' || s === 'winner' || s === '';
    });

    if (eligible.length > 0) return eligible;

    // Fallback if status hasn't been set but non-evicted/non-jury exist
    return houseguests.filter(h => {
      const s = (h.status || '').toLowerCase().trim();
      return s !== 'jury' && s !== 'evicted' && !evictedIds.has(h.id);
    });
  }, [houseguests, evictedIds]);

  // Adjust schedule text based on Status
  const getScheduleLabel = (id: SlotType) => {
    return (slotStatus as any)[id] !== false ? "MARKET OPEN" : "CLOSED";
  };

  const STANDARD_SLOTS: { id: StandardSlotType, label: string, color: string, schedule: string }[] = [
    { id: 'hohId', label: 'Shield Winner', color: 'border-yellow-500', schedule: getScheduleLabel('hohId') },
    { id: 'nominee1Id', label: 'Suspect 1', color: 'border-orange-500', schedule: getScheduleLabel('nominee1Id') },
    { id: 'nominee2Id', label: 'Suspect 2', color: 'border-orange-500', schedule: getScheduleLabel('nominee2Id') },
    { id: 'vetoId', label: 'Save / Twist Winner', color: 'border-blue-500', schedule: getScheduleLabel('vetoId') },
    { id: 'renomId', label: 'SAVE / TWIST USED?', color: 'border-purple-500', schedule: getScheduleLabel('renomId') },
    { id: 'evictedId', label: 'Eliminated', color: 'border-red-500', schedule: getScheduleLabel('evictedId') },
  ];

  const DE_SLOTS: { id: StandardSlotType, label: string, color: string, schedule: string }[] = [
    { id: 'hoh2Id', label: 'Part 2 Shield (2x)', color: 'border-yellow-500', schedule: getScheduleLabel('hoh2Id') },
    { id: 'veto2Id', label: 'Part 2 Save (2x)', color: 'border-blue-500', schedule: getScheduleLabel('veto2Id') },
    { id: 'nominee4Id', label: 'Part 2 Suspect 1 (2x)', color: 'border-orange-500', schedule: getScheduleLabel('nominee4Id') },
    { id: 'nominee5Id', label: 'Part 2 Suspect 2 (2x)', color: 'border-orange-500', schedule: getScheduleLabel('nominee5Id') },
    { id: 'renom2Id', label: 'PART 2 SAVE USED? (2x)', color: 'border-purple-500', schedule: getScheduleLabel('renom2Id') },
    { id: 'evicted2Id', label: '2nd Eliminated (2x)', color: 'border-red-500', schedule: getScheduleLabel('evicted2Id') },
  ];

  const FINALE_SLOTS: { id: FinaleSlotType, label: string, color: string, schedule: string, icon: React.ReactNode }[] = [
    { id: 'finalPart1Id', label: 'Final Mission 1', color: 'border-pink-500', schedule: getScheduleLabel('finalPart1Id'), icon: <Dumbbell size={14}/> },
    { id: 'finalPart2Id', label: 'Final Mission 2', color: 'border-amber-600', schedule: getScheduleLabel('finalPart2Id'), icon: <Brain size={14}/> },
    { id: 'finalHohId', label: 'Final Shield / Safe', color: 'border-yellow-500', schedule: getScheduleLabel('finalHohId'), icon: <HohIcon size={14}/> },
    { id: 'seasonWinnerId', label: 'Season Winner', color: 'border-emerald-500', schedule: getScheduleLabel('seasonWinnerId'), icon: <Star size={14}/> },
  ];

  const allAvailableSlots = isFinale ? FINALE_SLOTS : (weekType === 'double_eviction' ? [...STANDARD_SLOTS, ...DE_SLOTS] : STANDARD_SLOTS);
  const currentSlots = allAvailableSlots;

  // Determine if a specific slot is locked by user or admin
  const isSlotAdminClosed = (slotId: SlotType) => {
      return (slotStatus as any)?.[slotId] === false;
  };

  const isSlotLocked = (slotId: SlotType) => {
      const adminClosed = isSlotAdminClosed(slotId);
      const userLocked = (prediction.lockedSlots || []).includes(slotId);
      const isBlocked = (prediction.blockedSlots || []).includes(slotId);
      return adminClosed || userLocked || isBlocked;
  };

  const isSlotBlocked = (slotId: SlotType) => {
      return (prediction.blockedSlots || []).includes(slotId);
  };

  const checkEvictionInvalid = (slot: SlotType, hgId: string): { invalid: boolean; message?: string } => {
      if (slot !== 'evictedId' && slot !== 'evicted2Id') return { invalid: false };
      
      const isDE = slot === 'evicted2Id';
      
      const publishedRenom = isDE ? publishedEvents?.includes('renom2') : publishedEvents?.includes('renom');
      const actualRenom = isDE ? actualWeekResults?.renom2Id : actualWeekResults?.renomId;
      const publishedReplacement = isDE ? publishedEvents?.includes('replacement2') : publishedEvents?.includes('replacement');
      const publishedNoms = isDE ? (publishedEvents?.includes('nominee4') || publishedEvents?.includes('noms2')) : (publishedEvents?.includes('nominee1') || publishedEvents?.includes('noms'));
      
      const savedHgId = isDE ? 
          (actualWeekResults?.vetoSaved2Id || (actualWeekResults as any)?.savedNominee2Id) : 
          (actualWeekResults?.vetoSavedId || (actualWeekResults as any)?.savedNomineeId);

      const isPovUsed = actualRenom === 'yes' || (actualWeekResults as any)?.renomId === 'yes' || (isDE && (actualWeekResults as any)?.renom2Id === 'yes');

      // Rule: Anyone saved CANNOT be eliminated!
      if (savedHgId && hgId === savedHgId) {
          return { invalid: true, message: "This player was saved and cannot be chosen as eliminated!" };
      }

      // If Save was used and the winner was an original suspect, they saved themselves
      const vetoWinner = isDE ? 
          (actualWeekResults?.veto2Id || prediction.veto2Id) : 
          (actualWeekResults?.vetoId || prediction.vetoId);
      const originalNoms = isDE 
          ? [actualWeekResults?.nominee4Id, actualWeekResults?.nominee5Id].filter(Boolean)
          : [actualWeekResults?.nominee1Id, actualWeekResults?.nominee2Id, (actualWeekResults as any)?.nominee3Id].filter(Boolean);
      if (isPovUsed && !savedHgId && vetoWinner && originalNoms.includes(vetoWinner)) {
          if (hgId === vetoWinner) {
              return { invalid: true, message: "This player used a Save on themselves and cannot be eliminated!" };
          }
      }

      const hoh = isDE ? 
          ((publishedEvents?.includes('hoh2') && actualWeekResults?.hoh2Id) ? actualWeekResults.hoh2Id : prediction.hoh2Id) :
          ((publishedEvents?.includes('hoh') && actualWeekResults?.hohId) ? actualWeekResults.hohId : prediction.hohId);
      const veto = isDE ?
          ((publishedEvents?.includes('veto2') && actualWeekResults?.veto2Id) ? actualWeekResults.veto2Id : prediction.veto2Id) :
          ((publishedEvents?.includes('veto') && actualWeekResults?.vetoId) ? actualWeekResults.vetoId : prediction.vetoId);
          
      if (hgId === hoh) {
          return { invalid: true, message: "The Shield Winner is safe and cannot be eliminated!" };
      }
      if (hgId === veto) {
          return { invalid: true, message: "The Save / Twist Winner cannot be eliminated!" };
      }

      let validNoms: string[] = [];
      let restrictToNoms = false;
      let hasPickedNoms = false;
      
      // 1. Check if Admin has finalized the block (either replacement is published, OR renom is published as 'no')
      if (publishedReplacement || (publishedRenom && actualRenom === 'no')) {
          restrictToNoms = true;
          hasPickedNoms = true;
          if (isDE) {
              if (actualWeekResults?.nominee4Id) validNoms.push(actualWeekResults.nominee4Id);
              if (actualWeekResults?.nominee5Id) validNoms.push(actualWeekResults.nominee5Id);
              if (publishedReplacement && (actualWeekResults as any)?.replacement2Id) {
                  validNoms.push((actualWeekResults as any).replacement2Id);
              }
          } else {
              if (actualWeekResults?.nominee1Id) validNoms.push(actualWeekResults.nominee1Id);
              if (actualWeekResults?.nominee2Id) validNoms.push(actualWeekResults.nominee2Id);
              if ((actualWeekResults as any)?.nominee3Id) validNoms.push((actualWeekResults as any).nominee3Id);
              if (publishedReplacement && actualWeekResults?.replacementId) {
                  validNoms.push(actualWeekResults.replacementId);
              }
          }

          // Filter out anyone taken off the block from the final valid nominees list
          if (savedHgId) {
              validNoms = validNoms.filter(id => id !== savedHgId);
          }
          if (isPovUsed && vetoWinner && originalNoms.includes(vetoWinner)) {
              validNoms = validNoms.filter(id => id !== vetoWinner);
          }
          if (hoh) {
              validNoms = validNoms.filter(id => id !== hoh);
          }
          if (veto) {
              validNoms = validNoms.filter(id => id !== veto);
          }
      } 
      // 2. Otherwise, the block is NOT finalized by the admin. We use the user's prediction.
      else {
          const predictedRenom = isDE ? prediction.renom2Id : prediction.renomId;
          
          if (predictedRenom === 'no') {
              restrictToNoms = true;
              if (isDE) {
                  if (publishedNoms && actualWeekResults?.nominee4Id) {
                      validNoms.push(actualWeekResults.nominee4Id);
                      if (actualWeekResults.nominee5Id) validNoms.push(actualWeekResults.nominee5Id);
                      hasPickedNoms = true;
                  } else {
                      if (prediction.nominee4Id) validNoms.push(prediction.nominee4Id);
                      if (prediction.nominee5Id) validNoms.push(prediction.nominee5Id);
                      if (validNoms.length > 0) hasPickedNoms = true;
                  }
              } else {
                  if (publishedNoms && actualWeekResults?.nominee1Id) {
                      validNoms.push(actualWeekResults.nominee1Id);
                      if (actualWeekResults.nominee2Id) validNoms.push(actualWeekResults.nominee2Id);
                      if ((actualWeekResults as any).nominee3Id) validNoms.push((actualWeekResults as any).nominee3Id);
                      hasPickedNoms = true;
                  } else {
                      if (prediction.nominee1Id) validNoms.push(prediction.nominee1Id);
                      if (prediction.nominee2Id) validNoms.push(prediction.nominee2Id);
                      if (validNoms.length > 0) hasPickedNoms = true;
                  }
              }

              if (savedHgId) {
                  validNoms = validNoms.filter(id => id !== savedHgId);
              }
          } else if (predictedRenom === 'yes') {
              restrictToNoms = false;
          } else {
             return { invalid: true, message: "Please pick whether a Save / Twist will be used first!" };
          }
      }
      
      if (restrictToNoms) {
          if (!hasPickedNoms) {
              return { invalid: true, message: "Please wait for or pick the Suspects first!" };
          }
          if (!validNoms.includes(hgId)) {
              return { invalid: true, message: "The Eliminated player must be one of the final Suspects!" };
          }
      }
      
      return { invalid: false };
  };

  const handleHouseguestClick = (hgId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeSlot && !isSlotLocked(activeSlot)) {
       if (activeSlot === 'renomId' || activeSlot === 'renom2Id') return;

       // Validate Standard Rules
       if (!isFinale) {
           // Rule: Previous Shield Winner check
           if (activeSlot === 'hohId' && hgId === previousHohId) {
               alert("The previous Shield Winner cannot be picked again right away!");
               return;
           }
           if (activeSlot === 'hoh2Id') {
               const firstHoh = (publishedEvents?.includes('hoh') && actualWeekResults?.hohId) ? actualWeekResults.hohId : prediction.hohId;
               if (hgId === firstHoh) {
                   alert("The previous Shield Winner cannot be picked again right away!");
                   return;
               }
           }
           // Rule: Shield winner cannot be a suspect
           if ((activeSlot === 'nominee1Id' || activeSlot === 'nominee2Id') && prediction.hohId === hgId) {
               alert("The Shield Winner is safe and cannot be a Suspect!");
               return;
           }
           if ((activeSlot === 'nominee4Id' || activeSlot === 'nominee5Id') && prediction.hoh2Id === hgId) {
               alert("The Part 2 Shield Winner is safe and cannot be a Suspect!");
               return;
           }
           // Rule: Suspects cannot be Shield Winner
           if (activeSlot === 'hohId' && (prediction.nominee1Id === hgId || prediction.nominee2Id === hgId)) {
               alert("A Suspect cannot be the Shield Winner!");
               return;
           }
           if (activeSlot === 'hoh2Id' && (prediction.nominee4Id === hgId || prediction.nominee5Id === hgId)) {
               alert("A Part 2 Suspect cannot be the Shield Winner!");
               return;
           }
           // Rule: Cannot pick the same suspect twice
           if (activeSlot === 'nominee1Id' && prediction.nominee2Id === hgId) {
               alert("This player is already selected as Suspect 2!");
               return;
           }
           if (activeSlot === 'nominee2Id' && prediction.nominee1Id === hgId) {
               alert("This player is already selected as Suspect 1!");
               return;
           }
           if (activeSlot === 'nominee4Id' && prediction.nominee5Id === hgId) {
               alert("This player is already selected as Part 2 Suspect 2!");
               return;
           }
           if (activeSlot === 'nominee5Id' && prediction.nominee4Id === hgId) {
               alert("This player is already selected as Part 2 Suspect 1!");
               return;
           }
           // Rule: Evicted must be a nominee
           if (activeSlot === 'evictedId' || activeSlot === 'evicted2Id') {
               const check = checkEvictionInvalid(activeSlot, hgId);
               if (check.invalid) {
                   alert(check.message);
                   return;
               }
           }
       }

      onUpdate(activeSlot, hgId);
      setActiveSlot(null);
    }
  };
  
  const handleSlotClick = (slotId: SlotType) => {
      if (!isSlotLocked(slotId)) {
          setActiveSlot(activeSlot === slotId ? null : slotId);
      }
  }

  const getSlotValue = (key: SlotType) => {
     // @ts-ignore - dynamic key access
     const id = prediction[key];
     return houseguests.find(h => h.id === id);
  };
  
  const clearSlot = (e: React.MouseEvent, slotId: SlotType) => {
      e.stopPropagation();
      if (!isSlotLocked(slotId)) {
          // @ts-ignore
          onUpdate(slotId, '');
          if (activeSlot === slotId) setActiveSlot(null);
      }
  }

  const handleLockClick = (e: React.MouseEvent, slotId: SlotType) => {
      e.stopPropagation();
      const hasValue = (slotId === 'renomId' || slotId === 'renom2Id') ? !!prediction[slotId] : !!getSlotValue(slotId);
      if (!isSlotLocked(slotId) && hasValue) {
          if (slotId === 'evictedId' || slotId === 'evicted2Id') {
              // @ts-ignore
              const selectedId = prediction[slotId];
              if (selectedId) {
                  const check = checkEvictionInvalid(slotId, selectedId);
                  if (check.invalid) {
                      alert(check.message || "This houseguest was taken off the block after the Power of Veto was used and cannot be chosen for eviction!");
                      return;
                  }
              }
          }
          onLock(slotId);
          setActiveSlot(null); // Close selection
      }
  };

  const renderSlotCard = (slot: { id: any, label: string, color: string, schedule: string, icon?: any }) => {
      const selectedHg = getSlotValue(slot.id);
      const isActive = activeSlot === slot.id;
      const locked = isSlotLocked(slot.id);
      const adminClosed = isSlotAdminClosed(slot.id);
      const blocked = isSlotBlocked(slot.id);
      const icon = slot.icon;
      const isEvictionSlot = slot.id === "evictedId" || slot.id === "evicted2Id";
      const evictionCheck = (isEvictionSlot && selectedHg) ? checkEvictionInvalid(slot.id, selectedHg.id) : { invalid: false };

      return (
          <div 
            key={slot.id}
            onClick={() => handleSlotClick(slot.id)}
            className={`
                relative aspect-[3/4] border-[2px] rounded-xl transition-all duration-200 overflow-hidden group
                ${evictionCheck.invalid ? "border-red-500 ring-2 ring-red-500/80" : isActive ? "border-[#D4AF37] ring-2 ring-[#D4AF37] scale-102 z-20" : "border-[#D4AF37]/40 shadow-md"}
                ${!locked ? "hover:border-[#D4AF37] cursor-pointer" : "cursor-default"}
                ${blocked ? "bg-gradient-to-b from-[#8B0000] to-[#4A0000]" : isActive ? "bg-gradient-to-b from-[#D4AF37] to-[#8B6508]" : "bg-gradient-to-b from-[#1a1a1a] to-[#050505]"}
            `}
          >
              <div className="absolute inset-0 opacity-10 mix-blend-multiply pointer-events-none" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/black-paper.png')" }}></div>
              {selectedHg || ((slot.id === "renomId" || slot.id === "renom2Id") && prediction[slot.id as "renomId" | "renom2Id"]) ? (
                  <>
                    {(slot.id === "renomId" || slot.id === "renom2Id") ? (
                        <div className="w-full h-full flex flex-col items-center justify-center p-4 relative z-10">
                            <div className="absolute inset-0 opacity-30 mix-blend-multiply pointer-events-none z-0" style={{ backgroundImage: "radial-gradient(circle, #1a1a1a 1px, transparent 1px)", backgroundSize: "4px 4px" }}></div>
                            <div className={`
                                w-20 h-20 flex items-center justify-center border border-[#D4AF37]/50 rounded-xl shadow-[0_4px_15px_rgba(0,0,0,0.8)] mb-4 transform-none hover:-translate-y-1 transition-all
                                ${prediction[slot.id as "renomId" | "renom2Id"] === "yes" ? "bg-gradient-to-b from-[#222] to-[#111] border border-[#D4AF37] text-white" : "bg-gradient-to-b from-[#8B0000] to-[#4A0000] text-white"}
                            `}>
                                {prediction[slot.id as "renomId" | "renom2Id"] === "yes" ? <Check size={40} strokeWidth={3} /> : <X size={40} strokeWidth={3} />}
                            </div>
                            <p className={`text-3xl font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase tracking-widest text-white bg-[#000] border border-[#D4AF37]/30 rounded-lg px-3 shadow-[0_2px_10px_rgba(0,0,0,0.6)] transform-none hover:-translate-y-1 transition-all`}>
                                {prediction[slot.id as "renomId" | "renom2Id"] === "yes" ? "YES" : "NO"}
                            </p>
                        </div>
                    ) : (
                        <>
                            <img src={selectedHg?.imageUrl} className={`w-full h-full object-cover filter contrast-125 saturate-150 relative z-0 ${locked ? "opacity-80" : ""}`} alt={selectedHg?.name} />
                            <div className="absolute inset-0 opacity-30 mix-blend-multiply pointer-events-none z-10" style={{ backgroundImage: "radial-gradient(circle, #1a1a1a 1px, transparent 1px)", backgroundSize: "4px 4px" }}></div>
                        </>
                    )}
                    
                    {evictionCheck.invalid && (
                        <div className="absolute top-2 left-2 z-30 bg-red-600 border border-white/40 text-white text-[8px] md:text-[9px] font-black uppercase tracking-wider px-2 py-1 rounded shadow-lg flex items-center gap-1 animate-pulse">
                            <AlertTriangle size={12} strokeWidth={2.5} /> Ineligible (Saved)
                        </div>
                    )}

                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-[#000] border-t-4 border-[#D4AF37]/30 z-20">
                        <p className="text-[9px] md:text-[10px] font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-white uppercase tracking-widest mb-1 flex items-center gap-1.5">{icon} {slot.label}</p>
                        <p className="text-sm md:text-base font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-white truncate leading-none">
                            {(slot.id === "renomId" || slot.id === "renom2Id") ? (prediction[slot.id as "renomId" | "renom2Id"] === "yes" ? "Save Used" : "Save Not Used") : selectedHg?.name}
                        </p>
                        {evictionCheck.invalid && (
                            <p className="text-[9px] text-red-400 font-bold uppercase tracking-wider mt-1">
                                Saved - Pick again
                            </p>
                        )}
                    </div>
                    
                    {!locked && (
                        <button 
                            onClick={(e) => clearSlot(e, slot.id)}
                            className="absolute top-2 right-2 p-1.5 bg-gradient-to-b from-[#8B0000] to-[#4A0000] border border-[#D4AF37]/30 rounded-lg shadow-[0_2px_10px_rgba(0,0,0,0.6)] text-white hover:bg-gradient-to-b from-[#D4AF37] to-[#8B6508] transition-colors z-30 transform hover:-translate-y-0.5"
                        >
                            <X size={14} strokeWidth={3} />
                        </button>
                    )}
                    
                    {!locked && !evictionCheck.invalid && (
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full px-4 z-30">
                             <button 
                                onClick={(e) => handleLockClick(e, slot.id)}
                                className="w-full bg-gradient-to-b from-[#222] to-[#111] border border-[#D4AF37] border border-[#D4AF37]/30 rounded-lg shadow-[0_4px_15px_rgba(0,0,0,0.8)] text-white font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-[10px] uppercase tracking-widest py-3 flex items-center justify-center gap-2 transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none animate-in fade-in zoom-in group-hover:block"
                             >
                                 <Lock size={14} strokeWidth={3} /> Confirm Pick
                             </button>
                        </div>
                    )}
                    
                    {locked && (
                        <div className="absolute top-2 left-2 z-30">
                            <div className={`
                                p-1 border border-[#D4AF37]/30 rounded-lg shadow-[0_2px_10px_rgba(0,0,0,0.6)] transform-none hover:-translate-y-1 transition-all
                                ${adminClosed ? "bg-gradient-to-b from-[#8B0000] to-[#4A0000] text-white" : "bg-[#000] text-[#D4AF37]"}
                            `}>
                                <Lock size={14} strokeWidth={3} />
                            </div>
                        </div>
                    )}
                  </>
              ) : (
                  <div className={`h-full flex flex-col items-center justify-center p-3 text-center transition-colors relative z-10 text-white`}>
                      <span className="text-[10px] md:text-[11px] font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase tracking-widest mb-4 flex flex-col items-center gap-2 drop-shadow-[1px_1px_0_rgba(212,175,55,0.8)]">
                        <div className="bg-[#000] text-[#D4AF37] p-2 border border-[#D4AF37]/30 rounded-lg transform-none hover:-translate-y-1 transition-all">
                           {icon}
                        </div>
                        <span className="bg-[#000] px-2 border border-[#D4AF37]/30 rounded-lg mt-1">{slot.label}</span>
                      </span>
                      <div className={`w-12 h-12 md:w-16 md:h-16 border-4 border-dashed border-[#D4AF37]/30 ${isActive ? "bg-[#000] shadow-[0_2px_10px_rgba(0,0,0,0.6)]" : "bg-[#000]/5"} flex items-center justify-center transform-none hover:-translate-y-1 transition-all`}>
                          {!locked ? <span className="text-3xl font-black text-white">+</span> : <Lock size={20} className="text-white" strokeWidth={2.5} />}
                      </div>
                      {isActive && <p className="text-[9px] mt-4 font-black uppercase tracking-widest bg-[#000] text-[#D4AF37] px-2 py-1">Select Below</p>}
                      
                      <p className={`text-[9px] mt-4 font-black uppercase border border-[#D4AF37]/30 rounded-lg px-2 py-0.5 shadow-[1px_1px_0_#1a1a1a] transform-none hover:-translate-y-1 transition-all ${blocked ? "bg-gradient-to-b from-[#8B0000] to-[#4A0000] text-white" : locked ? "bg-[#000] text-[#D4AF37]" : "bg-gradient-to-b from-[#222] to-[#111] border border-[#D4AF37] text-white"}`}>{blocked ? "BLOCKED" : locked ? "LOCKED" : "OPEN"}</p>
                  </div>
              )}
              
              {/* Blocked Overlay */}
              {blocked && (
                  <div className="absolute inset-0 bg-zinc-950/90 backdrop-blur-[2px] flex flex-col items-center justify-center p-2 text-center z-30 transform-none hover:-translate-y-1 transition-all">
                      <div className="bg-gradient-to-b from-[#8B0000] to-[#4A0000] px-4 py-3 border border-[#D4AF37]/50 rounded-xl shadow-[0_4px_15px_rgba(0,0,0,0.8)]">
                        <p className="text-[10px] font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-white uppercase tracking-widest flex flex-col items-center gap-2">
                            <Lock size={20} className="text-white mb-1" strokeWidth={3} /> 
                            BLOCKED BY
                            <span className="text-black bg-[#000] px-2 py-1 transform-none hover:-translate-y-1 transition-all">SECRET HOH</span>
                        </p>
                      </div>
                  </div>
              )}

              {/* Admin Closed Overlay if empty */}
              {adminClosed && !selectedHg && !blocked && (
                  <div className="absolute inset-0 bg-zinc-950/60 backdrop-blur-[1px] flex flex-col items-center justify-center z-30">
                      <div className="bg-gradient-to-b from-[#8B0000] to-[#4A0000] px-3 py-1.5 border border-[#D4AF37]/30 rounded-lg shadow-[0_2px_10px_rgba(0,0,0,0.6)] transform-none hover:-translate-y-1 transition-all">
                        <p className="text-[9px] font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-white uppercase tracking-widest flex items-center gap-1.5"><Lock size={10} strokeWidth={3} /> Closed</p>
                      </div>
                  </div>
              )}
          </div>
      );
  };

  if (weekType === 'pre-season') {


      return (
          <div className="flex flex-col items-center justify-center p-12 bg-[#000] border border-[#D4AF37]/50 rounded-xl shadow-[0_8px_25px_rgba(0,0,0,0.9)] text-center space-y-6 relative overflow-hidden transform-none hover:-translate-y-1 transition-all">
              <div className="absolute inset-0 opacity-10 mix-blend-multiply pointer-events-none z-0" style={{ backgroundImage: "radial-gradient(circle, #1a1a1a 1px, transparent 1px)", backgroundSize: "4px 4px" }}></div>
              <div className="w-24 h-24 bg-gradient-to-b from-[#D4AF37] to-[#8B6508] border border-[#D4AF37]/50 rounded-xl shadow-[0_4px_15px_rgba(0,0,0,0.8)] flex items-center justify-center transform-none hover:-translate-y-1 transition-all relative z-10">
                  <Clock size={48} className="text-white" />
              </div>
              <div className="relative z-10">
                  <h2 className="font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-3xl md:text-5xl text-white uppercase tracking-widest mb-2 drop-shadow-[2px_2px_0_rgba(212,175,55,0.8)]">PRE-SEASON</h2>
                  <p className="text-[#D4AF37] bg-[#000] px-4 py-2 border border-[#D4AF37]/30 rounded-lg shadow-[4px_4px_0_rgba(212,175,55,0.8)] font-bold max-w-md mx-auto text-sm md:text-base leading-relaxed transform-none hover:-translate-y-1 transition-all">
                      Weekly picks are locked until Episode 1 starts. Draft your 1 female and 1 male player first!
                  </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 relative z-10 mt-6">
                  <div className="px-6 py-3 bg-gradient-to-b from-[#222] to-[#111] border border-[#D4AF37] border border-[#D4AF37]/50 rounded-xl shadow-[0_4px_15px_rgba(0,0,0,0.8)] text-xs font-black text-white uppercase tracking-widest transform-none hover:-translate-y-1 transition-all">
                      Drafting Open
                  </div>
                  <div className="px-6 py-3 bg-gradient-to-b from-[#8B0000] to-[#4A0000] border border-[#D4AF37]/50 rounded-xl shadow-[0_4px_15px_rgba(0,0,0,0.8)] text-xs font-black text-white uppercase tracking-widest flex items-center gap-2 transform-none hover:-translate-y-1 transition-all">
                      <Lock size={16} strokeWidth={3} /> Weekly Picks Locked
                  </div>
              </div>
          </div>
      );
  }
  
  return (
    <div className="space-y-8 p-6 lg:p-10 bg-gradient-to-br from-[#141112] via-[#090809] to-[#090809] border-2 border-[#D4AF37]/70 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.9)] relative overflow-hidden">
       <div className="absolute inset-4 md:inset-6 border border-dashed border-[#D4AF37]/20 rounded-[1.5rem] pointer-events-none z-0"></div>
       {!isPaid && (
           <div className="absolute inset-0 z-50 bg-[#000]/90 backdrop-blur-sm flex items-center justify-center p-6">
               <div className="bg-gradient-to-b from-[#8B0000] to-[#4A0000] border border-[#D4AF37]/50 rounded-xl shadow-[0_8px_25px_rgba(0,0,0,0.9)] p-8 max-w-md text-center space-y-6 animate-in zoom-in duration-300 relative overflow-hidden transform-none hover:-translate-y-1 transition-all">
                   <div className="absolute inset-0 opacity-20 mix-blend-multiply pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, #1a1a1a 1px, transparent 1px)", backgroundSize: "4px 4px" }}></div>
                   <div className="w-20 h-20 bg-gradient-to-b from-[#D4AF37] to-[#8B6508] border border-[#D4AF37]/50 rounded-xl shadow-[0_4px_15px_rgba(0,0,0,0.8)] flex items-center justify-center mx-auto transform-none hover:-translate-y-1 transition-all relative z-10">
                       <Lock className="text-white" size={40} strokeWidth={2.5} />
                   </div>
                   <h3 className="text-3xl font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-white uppercase tracking-widest relative z-10 bg-[#000] p-2 border border-[#D4AF37]/30 rounded-lg shadow-[0_4px_15px_rgba(0,0,0,0.8)] transform-none hover:-translate-y-1 transition-all">
                       {paymentStatus === 'pending' ? 'PENDING' : 'LOCKED'}
                   </h3>
                   <p className="text-[#D4AF37] bg-[#000] border border-[#D4AF37]/30 rounded-lg font-bold text-sm md:text-base p-4 shadow-[0_4px_15px_rgba(0,0,0,0.8)] transform-none hover:-translate-y-1 transition-all relative z-10 leading-relaxed max-w-sm mx-auto">
                       {paymentStatus === 'pending'
                           ? 'An admin is verifying your payment. Once approved, you can make weekly predictions.'
                           : (() => {
                                const pkg = REGISTRATION_PACKAGES.find(p => p.id === selectedPackage);
                                const price = pkg ? pkg.price : 15;
                                return <>You must pay the <span className="text-black font-black">${price} entry fee</span> to unlock predictions and compete for the prize pool.</>;
                              })()}
                   </p>
                   <div className="pt-4 relative z-10">
                       <p className="inline-block bg-[#000] border border-[#D4AF37]/30 rounded-lg px-3 py-1 shadow-[0_2px_10px_rgba(0,0,0,0.6)] text-[10px] text-white font-black uppercase tracking-widest transform-none hover:-translate-y-1 transition-all">
                           {paymentStatus === 'pending' ? 'Check back soon' : 'Request verification via dashboard'}
                       </p>
                   </div>
               </div>
           </div>
       )}
       {/* Schedule Banner */}
       <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 md:p-5 border border-[#D4AF37]/50 rounded-xl text-[10px] md:text-xs relative z-10 shadow-[0_10px_30px_rgba(0,0,0,0.8),inset_0_2px_10px_rgba(212,175,55,0.1)] relative overflow-hidden ${weekType === 'double_eviction' ? 'bg-gradient-to-r from-[#8B0000] to-[#4A0000]' : isFinale ? 'bg-gradient-to-r from-[#D4AF37] to-[#8B6508]' : 'bg-gradient-to-r from-[#111] to-[#0a0a0a]'}`}>
           <div className="absolute inset-0 opacity-20 mix-blend-overlay pointer-events-none" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/stardust.png')" }}></div>
           <div className="flex items-center gap-3 mb-2 sm:mb-0 relative z-10">
               <div className={`p-2 rounded-full shadow-[0_5px_15px_rgba(0,0,0,0.6),inset_0_2px_4px_rgba(255,255,255,0.2)] border border-[#D4AF37]/50 ${isFinale ? 'bg-black text-[#D4AF37]' : 'bg-gradient-to-b from-[#D4AF37] to-[#8B6508] text-black'}`}>
                   <Clock size={20} strokeWidth={2.5} />
               </div>
               <div>
                   <span className="font-bold uppercase tracking-widest text-[#D4AF37]/70 block mb-0.5" style={{ fontSize: '9px' }}>Current Phase</span>
                   <span className={`font-serif font-black uppercase tracking-widest drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-sm md:text-base ${isFinale || weekType === 'double_eviction' ? 'text-white' : 'text-white'}`}>WEEKLY PICKS</span>
               </div>
           </div>
           <div className="flex flex-wrap gap-2 font-bold relative z-10">
               {weekType === 'double_eviction' ? (
                   <span className="bg-[#111] text-[#D4AF37] px-4 py-2 border border-[#D4AF37] rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.8)] uppercase tracking-widest font-serif flex items-center gap-2">
                       <Star size={12} className="text-[#D4AF37]"/> DOUBLE ELIMINATION <Star size={12} className="text-[#D4AF37]"/>
                   </span>
               ) : isFinale ? (
                   <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
                       <span className="bg-[#111] text-[#D4AF37] px-3 py-1.5 border border-[#D4AF37] rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.8)] uppercase tracking-widest font-serif flex items-center gap-1.5 text-[10px]">
                           <Star size={11} className="text-[#D4AF37]"/> FINALE NIGHT
                       </span>
                       <span className={`px-2.5 py-1 border rounded-lg flex items-center gap-1.5 text-[10px] ${slotStatus?.finalPart1Id !== false ? "bg-black text-[#D4AF37] border-[#D4AF37]" : "bg-black/50 text-white/30 border-zinc-800"}`}>
                           {slotStatus?.finalPart1Id !== false ? <Check size={9} /> : <Lock size={9} />} Part 1
                       </span>
                       <span className={`px-2.5 py-1 border rounded-lg flex items-center gap-1.5 text-[10px] ${slotStatus?.finalPart2Id !== false ? "bg-black text-[#D4AF37] border-[#D4AF37]" : "bg-black/50 text-white/30 border-zinc-800"}`}>
                           {slotStatus?.finalPart2Id !== false ? <Check size={9} /> : <Lock size={9} />} Part 2
                       </span>
                       <span className={`px-2.5 py-1 border rounded-lg flex items-center gap-1.5 text-[10px] ${slotStatus?.finalHohId !== false ? "bg-black text-[#D4AF37] border-[#D4AF37]" : "bg-black/50 text-white/30 border-zinc-800"}`}>
                           {slotStatus?.finalHohId !== false ? <Check size={9} /> : <Lock size={9} />} Final Shield
                       </span>
                       <span className={`px-2.5 py-1 border rounded-lg flex items-center gap-1.5 text-[10px] ${slotStatus?.seasonWinnerId !== false ? "bg-black text-[#D4AF37] border-[#D4AF37]" : "bg-black/50 text-white/30 border-zinc-800"}`}>
                           {slotStatus?.seasonWinnerId !== false ? <Check size={9} /> : <Lock size={9} />} Winner
                       </span>
                   </div>
               ) : (
                 <>
                     <span className={`px-3 py-1.5 border border-[#D4AF37]/30 rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] flex items-center gap-1.5 ${slotStatus.hohId ? "bg-gradient-to-b from-[#222] to-[#111] border-[#D4AF37] text-white" : "bg-black/50 text-white/30"}`}>
                        {slotStatus.hohId ? <Check size={10} className="text-[#D4AF37]"/> : <Lock size={10} />} Shield
                     </span>
                     <span className={`px-3 py-1.5 border border-[#D4AF37]/30 rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] flex items-center gap-1.5 ${slotStatus.nominee1Id ? "bg-gradient-to-b from-[#222] to-[#111] border-[#D4AF37] text-white" : "bg-black/50 text-white/30"}`}>
                        {slotStatus.nominee1Id ? <Check size={10} className="text-[#D4AF37]"/> : <Lock size={10} />} Suspects
                     </span>
                     <span className={`px-3 py-1.5 border border-[#D4AF37]/30 rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] flex items-center gap-1.5 ${slotStatus.vetoId ? "bg-gradient-to-b from-[#222] to-[#111] border-[#D4AF37] text-white" : "bg-black/50 text-white/30"}`}>
                        {slotStatus.vetoId ? <Check size={10} className="text-[#D4AF37]"/> : <Lock size={10} />} Save Used
                     </span>
                     <span className={`px-3 py-1.5 border border-[#D4AF37]/30 rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] flex items-center gap-1.5 ${slotStatus.evictedId ? "bg-gradient-to-b from-[#222] to-[#111] border-[#D4AF37] text-white" : "bg-black/50 text-white/30"}`}>
                        {slotStatus.evictedId ? <Check size={10} className="text-[#D4AF37]"/> : <Lock size={10} />} Eliminated
                     </span>
                 </>
               )}
           </div>
       </div>

       {weekType === "double_eviction" ? (
           <div className="space-y-8 relative z-10">
               {/* Phase 1 / Regular Eviction Predictions */}
               <div className="space-y-3 bg-[#0a0a0a] border border-[#D4AF37]/40 rounded-xl p-4 md:p-5 shadow-[0_6px_20px_rgba(0,0,0,0.7)]">
                   <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D4AF37]/30 pb-3">
                       <div className="flex items-center gap-2">
                           <span className="bg-gradient-to-b from-[#D4AF37] to-[#8B6508] text-black font-serif font-black text-xs px-2.5 py-1 rounded shadow">PHASE 1</span>
                           <h3 className="text-base md:text-lg font-serif font-black text-white uppercase tracking-wider">First Elimination Picks</h3>
                       </div>
                       <div className="flex flex-wrap gap-1.5 text-[10px]">
                           <span className={`px-2 py-0.5 border rounded flex items-center gap-1 ${slotStatus.hohId ? "bg-black text-[#D4AF37] border-[#D4AF37]" : "bg-black/40 text-white/30 border-zinc-800"}`}>
                               {slotStatus.hohId ? <Check size={8} /> : <Lock size={8} />} Shield
                           </span>
                           <span className={`px-2 py-0.5 border rounded flex items-center gap-1 ${slotStatus.nominee1Id ? "bg-black text-[#D4AF37] border-[#D4AF37]" : "bg-black/40 text-white/30 border-zinc-800"}`}>
                               {slotStatus.nominee1Id ? <Check size={8} /> : <Lock size={8} />} Suspects
                           </span>
                           <span className={`px-2 py-0.5 border rounded flex items-center gap-1 ${slotStatus.vetoId ? "bg-black text-[#D4AF37] border-[#D4AF37]" : "bg-black/40 text-white/30 border-zinc-800"}`}>
                               {slotStatus.vetoId ? <Check size={8} /> : <Lock size={8} />} Save Used
                           </span>
                           <span className={`px-2 py-0.5 border rounded flex items-center gap-1 ${slotStatus.evictedId ? "bg-black text-[#D4AF37] border-[#D4AF37]" : "bg-black/40 text-white/30 border-zinc-800"}`}>
                               {slotStatus.evictedId ? <Check size={8} /> : <Lock size={8} />} Eliminated
                           </span>
                       </div>
                   </div>
                   <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 md:gap-5 pt-1">
                       {STANDARD_SLOTS.map(renderSlotCard)}
                   </div>
               </div>

               {/* Phase 2 / Double Eviction Live Predictions */}
               <div className="space-y-3 bg-[#120808] border-2 border-red-500/60 rounded-xl p-4 md:p-5 shadow-[0_8px_25px_rgba(139,0,0,0.5)]">
                   <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-red-500/40 pb-3">
                       <div className="flex items-center gap-2">
                           <span className="bg-gradient-to-b from-[#8B0000] to-[#4A0000] text-white font-serif font-black text-xs px-2.5 py-1 rounded border border-red-500/60 shadow flex items-center gap-1">
                               <Star size={10} className="text-[#D4AF37]" /> PHASE 2
                           </span>
                           <h3 className="text-base md:text-lg font-serif font-black text-white uppercase tracking-wider flex items-center gap-2">
                               Second Elimination Picks <span className="text-xs text-[#D4AF37] font-bold">(2x Points)</span>
                           </h3>
                       </div>
                       <div className="flex flex-wrap gap-1.5 text-[10px]">
                           <span className={`px-2 py-0.5 border rounded flex items-center gap-1 ${(slotStatus as any)?.hoh2Id ? "bg-black text-[#D4AF37] border-[#D4AF37]" : "bg-black/40 text-white/30 border-zinc-800"}`}>
                               {(slotStatus as any)?.hoh2Id ? <Check size={8} /> : <Lock size={8} />} 2nd Shield
                           </span>
                           <span className={`px-2 py-0.5 border rounded flex items-center gap-1 ${(slotStatus as any)?.nominee4Id ? "bg-black text-[#D4AF37] border-[#D4AF37]" : "bg-black/40 text-white/30 border-zinc-800"}`}>
                               {(slotStatus as any)?.nominee4Id ? <Check size={8} /> : <Lock size={8} />} 2nd Suspects
                           </span>
                           <span className={`px-2 py-0.5 border rounded flex items-center gap-1 ${(slotStatus as any)?.veto2Id ? "bg-black text-[#D4AF37] border-[#D4AF37]" : "bg-black/40 text-white/30 border-zinc-800"}`}>
                               {(slotStatus as any)?.veto2Id ? <Check size={8} /> : <Lock size={8} />} 2nd Save Used
                           </span>
                           <span className={`px-2 py-0.5 border rounded flex items-center gap-1 ${(slotStatus as any)?.evicted2Id ? "bg-black text-[#D4AF37] border-[#D4AF37]" : "bg-black/40 text-white/30 border-zinc-800"}`}>
                               {(slotStatus as any)?.evicted2Id ? <Check size={8} /> : <Lock size={8} />} 2nd Eliminated
                           </span>
                       </div>
                   </div>
                   <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 md:gap-5 pt-1">
                       {DE_SLOTS.map(renderSlotCard)}
                   </div>
               </div>
           </div>
       ) : (
           <div className={`grid grid-cols-2 ${isFinale ? "md:grid-cols-4" : "md:grid-cols-3 xl:grid-cols-6"} gap-4 md:gap-6 relative z-10`}>
               {currentSlots.map(renderSlotCard)}
           </div>
       )}

       {/* Instructions */}
        <div className={`flex flex-col md:flex-row items-center justify-between p-5 border-4 transition-all relative z-10 shadow-[0_8px_25px_rgba(0,0,0,0.9)] transform-none hover:-translate-y-1 transition-all ${activeSlot ? 'bg-gradient-to-b from-[#D4AF37] to-[#8B6508] border-[#D4AF37]/30' : 'bg-[#000] border-[#D4AF37]/30'}`}>
           <div className="absolute inset-0 opacity-10 mix-blend-multiply pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, #1a1a1a 1px, transparent 1px)", backgroundSize: "4px 4px" }}></div>
           <div className="flex items-center gap-5 mb-4 md:mb-0 relative z-10">
               <div className={`w-14 h-14 flex items-center justify-center shrink-0 transition-all border-4 transform-none hover:-translate-y-1 transition-all ${activeSlot ? 'bg-[#000] text-black border-[#D4AF37]/30 shadow-[4px_4px_0_#Fdfbf7]' : 'bg-[#000] text-white border-[#D4AF37]/30 shadow-[0_4px_15px_rgba(0,0,0,0.8)]'}`}>
                   <ChevronRight size={28} strokeWidth={3} />
               </div>
               <div>
                   <p className={`text-base font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase tracking-widest ${activeSlot ? 'text-white' : 'text-white'}`}>
                       {activeSlot ? `Select ${currentSlots.find(s => s.id === activeSlot)?.label}` : "Make Predictions"}
                   </p>
                   <p className={`text-xs font-bold ${activeSlot ? 'text-white/80' : 'text-white/60'}`}>
                       {activeSlot ? "Tap a player below to fill slot" : "Tap an open slot above to begin"}
                   </p>
               </div>
           </div>
       </div>

       {/* Bottom: Roster Grid - Only shown when active slot selected */}
       {activeSlot && !isSlotLocked(activeSlot) && (
           <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500 relative z-10 bg-[#000] p-5 border border-[#D4AF37]/50 rounded-xl shadow-[0_8px_25px_rgba(0,0,0,0.9)] transform-none hover:-translate-y-1 transition-all">
               <div className="absolute inset-0 opacity-10 mix-blend-multiply pointer-events-none" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/black-paper.png')" }}></div>
               {(activeSlot === 'renomId' || activeSlot === 'renom2Id') ? (
                   <div className="flex flex-col items-center justify-center py-10 space-y-8 relative z-10">
                       <h4 className="text-sm font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-white uppercase tracking-widest bg-gradient-to-b from-[#D4AF37] to-[#8B6508] border border-[#D4AF37]/30 rounded-lg px-4 py-2 shadow-[0_2px_10px_rgba(0,0,0,0.6)] transform-none hover:-translate-y-1 transition-all">{activeSlot === 'renom2Id' ? '2nd Round: Will a Save / Twist be used?' : 'Will a Save / Twist be used this week?'}</h4>
                       <div className="flex gap-6 w-full max-w-md">
                           <button 
                               onClick={() => { onUpdate(activeSlot, 'yes'); setActiveSlot(null); }}
                               className={`flex-1 group relative overflow-hidden border-4 px-4 py-8 transition-all hover:scale-105 active:scale-95 transform-none hover:-translate-y-1 transition-all ${prediction[activeSlot] === 'yes' ? 'bg-gradient-to-b from-[#222] to-[#111] border border-[#D4AF37] border-[#D4AF37]/30 shadow-[0_6px_20px_rgba(0,0,0,0.8)]' : 'bg-[#000] border-[#D4AF37]/30 shadow-[0_4px_15px_rgba(0,0,0,0.8)] hover:bg-gradient-to-b from-[#222] to-[#111] border border-[#D4AF37]/20'}`}
                           >
                               <div className="flex flex-col items-center gap-4 relative z-10">
                                   <div className={`w-16 h-16 rounded-full flex items-center justify-center border-4 transition-colors ${prediction[activeSlot] === 'yes' ? 'bg-[#000] text-[#D4AF37] border-[#D4AF37]/30' : 'bg-[#000] text-[#D4AF37] border-[#D4AF37]/30 group-hover:border-[#06D6A0]'}`}>
                                       <Check size={32} strokeWidth={4} />
                                   </div>
                                   <span className={`text-2xl font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase tracking-widest ${prediction[activeSlot] === 'yes' ? 'text-white' : 'text-white group-hover:text-[#D4AF37]'}`}>YES</span>
                               </div>
                           </button>

                           <button 
                               onClick={() => { onUpdate(activeSlot, 'no'); setActiveSlot(null); }}
                               className={`flex-1 group relative overflow-hidden border-4 px-4 py-8 transition-all hover:scale-105 active:scale-95 transform-none hover:-translate-y-1 transition-all ${prediction[activeSlot] === 'no' ? 'bg-gradient-to-b from-[#8B0000] to-[#4A0000] border-[#D4AF37]/30 shadow-[0_6px_20px_rgba(0,0,0,0.8)]' : 'bg-[#000] border-[#D4AF37]/30 shadow-[0_4px_15px_rgba(0,0,0,0.8)] hover:bg-gradient-to-b from-[#8B0000] to-[#4A0000]/20'}`}
                           >
                               <div className="flex flex-col items-center gap-4 relative z-10">
                                   <div className={`w-16 h-16 rounded-full flex items-center justify-center border-4 transition-colors ${prediction[activeSlot] === 'no' ? 'bg-[#000] text-[#D4AF37] border-[#D4AF37]/30' : 'bg-[#000] text-[#D4AF37] border-[#D4AF37]/30 group-hover:border-[#E84855]'}`}>
                                       <X size={32} strokeWidth={4} />
                                   </div>
                                   <span className={`text-2xl font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase tracking-widest ${prediction[activeSlot] === 'no' ? 'text-white' : 'text-white group-hover:text-[#D4AF37]'}`}>NO</span>
                               </div>
                           </button>
                       </div>
                   </div>
               ) : (
                   <div className="relative z-10">
                       <div className="flex items-center justify-between px-2 border-b-4 border-[#D4AF37]/30 pb-3 mb-4">
                           <h4 className="text-xs font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-white uppercase tracking-widest bg-gradient-to-b from-[#D4AF37] to-[#8B6508] border border-[#D4AF37]/30 rounded-lg px-2 py-1 transform-none hover:-translate-y-1 transition-all shadow-[0_2px_10px_rgba(0,0,0,0.6)]">Available Players</h4>
                           <span className="text-[10px] text-[#D4AF37] bg-[#000] px-2 py-1 font-black uppercase tracking-widest border border-[#D4AF37]/30 rounded">Select {currentSlots.find(s => s.id === activeSlot)?.label}</span>
                       </div>
                       
                       <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
                            {activeHouseguests.map(hg => {
                                // Check if used elsewhere
                                // @ts-ignore
                                const usedInSlots = currentSlots.map(s => ({ slotId: s.id, hgId: prediction[s.id] })).filter(item => item.hgId === hg.id);
                                const isUsed = usedInSlots.length > 0;
                                // @ts-ignore
                                const isSelectedForCurrent = activeSlot && prediction[activeSlot] === hg.id;
                                let isInvalidForHoh = false;
                                if (activeSlot === 'hohId') {
                                    isInvalidForHoh = hg.id === previousHohId;
                                } else if (activeSlot === 'hoh2Id') {
                                    const firstHoh = (publishedEvents?.includes('hoh') && actualWeekResults?.hohId) ? actualWeekResults.hohId : prediction.hohId;
                                    isInvalidForHoh = hg.id === firstHoh;
                                }
                                
                                let isInvalidForEviction = false;
                                let isSavedFromBlock = false;
                                if (activeSlot === 'evictedId' || activeSlot === 'evicted2Id') {
                                    isInvalidForEviction = checkEvictionInvalid(activeSlot, hg.id).invalid;
                                    isSavedFromBlock = (activeSlot === 'evictedId' && ((actualWeekResults as any)?.vetoSavedId === hg.id || (actualWeekResults as any)?.savedNomineeId === hg.id)) ||
                                                       (activeSlot === 'evicted2Id' && ((actualWeekResults as any)?.vetoSaved2Id === hg.id || (actualWeekResults as any)?.savedNominee2Id === hg.id));
                                }
                                
                                const isInvalid = isInvalidForHoh || isInvalidForEviction;

                                return (
                                    <div 
                                        key={hg.id}
                                        onClick={(e) => handleHouseguestClick(hg.id, e)}
                                        className={`
                                            relative aspect-square rounded-full transition-all duration-200 group shadow-md
                                            ${isSelectedForCurrent ? 'border-none z-10 scale-105 ring-2 ring-emerald-400' : 'border-none'}
                                            ${activeSlot && !isInvalid ? 'hover:scale-105 hover:z-20 cursor-pointer' : ''}
                                            ${!isSelectedForCurrent && !activeSlot ? 'opacity-90 hover:opacity-100 cursor-default' : ''}
                                            ${isInvalid ? 'opacity-30 grayscale cursor-not-allowed border-[4px] border-red-500/50' : ''}
                                        `}
                                    >
                                        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#2a2a2a] via-[#111] to-[#000] border-2 border-[#D4AF37]/50 shadow-[inset_0_4px_10px_rgba(255,255,255,0.1),inset_0_-4px_10px_rgba(0,0,0,0.8)] overflow-hidden">
                                            <div className="absolute inset-0 border-[8px] md:border-[12px] border-dashed border-[#D4AF37]/80 group-hover:border-[#D4AF37] mix-blend-overlay rounded-full transition-all duration-500" style={{ transform: isSelectedForCurrent ? 'rotate(15deg)' : '' }}></div>
                                            <div className="absolute inset-[15%] rounded-full border-[2px] border-[#D4AF37]/50 shadow-[0_0_8px_rgba(212,175,55,0.5)] bg-black"></div>
                                        </div>

                                        <div className="absolute inset-[16%] rounded-full overflow-hidden border-2 border-[#111] shadow-[inset_0_0_15px_rgba(0,0,0,1)] bg-black group-hover:border-[#D4AF37]/80 transition-colors">
                                            <div className="absolute inset-0 opacity-30 mix-blend-multiply pointer-events-none z-10" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/carbon-fibre.png')" }}></div>
                                            <img src={hg.imageUrl} className={`w-full h-full object-cover object-[center_top] filter contrast-125 saturate-150 transition-transform duration-500 group-hover:scale-110 relative z-0 ${isSelectedForCurrent ? '' : 'opacity-80 group-hover:opacity-100'}`} alt={hg.name} />
                                            
                                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent pt-6 pb-2 md:pb-3 z-20 flex justify-center border-t border-[#D4AF37]/30">
                                                <p className="text-[9px] md:text-[11px] font-sans font-black text-white uppercase tracking-widest drop-shadow-[0_2px_4px_rgba(0,0,0,1)] text-center w-full px-1 truncate">
                                                    {hg.name.split(' ')[0]}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        {isSavedFromBlock && (
                                            <div className="absolute top-[5%] left-[5%] z-30 transform -translate-x-1 -translate-y-1">
                                                <div className="bg-red-600 border border-white text-white text-[8px] font-black px-1.5 py-0.5 rounded-full shadow-lg uppercase tracking-wider">
                                                    SAVED
                                                </div>
                                            </div>
                                        )}

                                        {isUsed && !isSelectedForCurrent && (
                                            <div className="absolute top-[5%] right-[5%] z-30 transform translate-x-2 -translate-y-2">
                                                <div className="bg-gradient-to-b from-[#8B0000] to-[#4A0000] text-white text-[10px] md:text-[12px] font-black w-6 h-6 md:w-8 md:h-8 flex items-center justify-center rounded-full border-2 border-[#D4AF37] shadow-[0_4px_10px_rgba(0,0,0,0.8)] group-hover:scale-110 transition-transform">
                                                    x{usedInSlots.length}
                                                </div>
                                            </div>
                                        )}
                                        
                                        {isSelectedForCurrent && (
                                             <div className="absolute top-[5%] right-[5%] z-30 transform translate-x-2 -translate-y-2">
                                                <div className="bg-gradient-to-b from-[#06D6A0] to-[#04916c] text-black w-6 h-6 md:w-8 md:h-8 flex items-center justify-center rounded-full border-2 border-black shadow-md">
                                                    <Check size={16} strokeWidth={4} />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                       </div>
                   </div>
               )}
           </div>
       )}
    </div>
  );
};

export default PredictionBoard;
