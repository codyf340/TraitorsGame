import React, { useState, useEffect } from 'react';
import { GameState, UserProfile, WeeklyPrediction, Houseguest, WeekType } from '../types';
import { Target, Edit3, Trash2, Plus, Save, X, User, Check, AlertCircle, Calendar, Sparkles, Lock, Unlock, Trophy, Dumbbell, Brain, Star, Eye } from 'lucide-react';
import { HohIcon } from './HohIcon';

interface Props {
  gameState: GameState;
  users: UserProfile[];
  onUpdateUser?: (userId: string, updates: Partial<UserProfile>) => void;
  onPatchState?: (patch: Partial<GameState>) => void;
  onNotification?: (msg: string, type?: 'success' | 'error') => void;
  initialUserId?: string;
}

export default function AdminUserPredictionsManager({
  gameState,
  users = [],
  onUpdateUser,
  onPatchState,
  onNotification,
  initialUserId
}: Props) {
  const [selectedUserId, setSelectedUserId] = useState<string>(
    initialUserId || (users.length > 0 ? users[0].id : '')
  );
  
  // Tab: 'single' (Player Command Center) or 'all_finale' (All Players Finale Predictions Board)
  const [managerMode, setManagerMode] = useState<'single' | 'all_finale'>(
    gameState.weekType === 'finale' ? 'all_finale' : 'single'
  );

  const [searchFilter, setSearchFilter] = useState('');
  const [editingWeekKey, setEditingWeekKey] = useState<string | null>(null);
  const [editingForm, setEditingForm] = useState<Partial<WeeklyPrediction>>({});
  
  // New prediction week creation
  const [isAddingNewWeek, setIsAddingNewWeek] = useState(false);
  const [newWeekNum, setNewWeekNum] = useState<number>(gameState.currentWeek || 1);
  const [newPartNum, setNewPartNum] = useState<number>(1);
  const [newWeekType, setNewWeekType] = useState<WeekType>(gameState.weekType || 'standard');

  // Selected week for All Players Finale Board
  const [allPlayersWeekNum, setAllPlayersWeekNum] = useState<number>(
    gameState.predictionOverrideWeek ?? (gameState.currentWeek > 0 ? gameState.currentWeek : 14)
  );

  useEffect(() => {
    const targetW = gameState.predictionOverrideWeek ?? (gameState.currentWeek > 0 ? gameState.currentWeek : 14);
    setAllPlayersWeekNum(targetW);
  }, [gameState.predictionOverrideWeek, gameState.currentWeek]);

  // Robust resolver for user's finale predictions
  const resolveUserFinale = (userObj: UserProfile, targetWeek: number): { key: string; pred: WeeklyPrediction | undefined; isFallback?: boolean; sourceWeek?: number } => {
    const preds = userObj.weeklyPredictions || {};
    
    // 1. Exact week match with standard keys
    if (preds[`w${targetWeek}-p1`]) return { key: `w${targetWeek}-p1`, pred: preds[`w${targetWeek}-p1`], sourceWeek: targetWeek };
    if (preds[`w${targetWeek}`]) return { key: `w${targetWeek}`, pred: preds[`w${targetWeek}`], sourceWeek: targetWeek };
    if (preds[`w${targetWeek}-p2`]) return { key: `w${targetWeek}-p2`, pred: preds[`w${targetWeek}-p2`], sourceWeek: targetWeek };
    if ((preds as any)[targetWeek]) return { key: `w${targetWeek}-p1`, pred: (preds as any)[targetWeek], sourceWeek: targetWeek };

    // 2. Look for any entry that has week number matching targetWeek
    const matchingWeekEntry = Object.entries(preds).find(([k, p]) => {
      if (p?.week === targetWeek) return true;
      const num = parseInt(k.match(/\d+/)?.[0] || '0');
      return num === targetWeek;
    });
    if (matchingWeekEntry) {
      return { key: matchingWeekEntry[0], pred: matchingWeekEntry[1], sourceWeek: targetWeek };
    }

    // 3. Fallback: Any entry with finale picks or weekType === 'finale' across the user's history
    const finaleEntry = Object.entries(preds).find(([_, p]) => 
      p?.weekType === 'finale' || !!p?.finalPart1Id || !!p?.finalPart2Id || !!p?.finalHohId || !!p?.seasonWinnerId
    );
    if (finaleEntry) {
      const srcW = finaleEntry[1]?.week || parseInt(finaleEntry[0].match(/\d+/)?.[0] || '0') || targetWeek;
      return { key: finaleEntry[0], pred: finaleEntry[1], isFallback: true, sourceWeek: srcW };
    }

    return { key: `w${targetWeek}-p1`, pred: undefined, sourceWeek: targetWeek };
  };

  // Active user in single view
  const currentUser = users.find(u => u.id === selectedUserId) || users[0];
  const houseguests = gameState.houseguests || [];

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchFilter.toLowerCase())
  );

  if (!currentUser && users.length === 0) {
    return (
      <div className="p-8 text-center bg-zinc-900 border border-zinc-800 rounded-2xl text-zinc-400">
        No players available to manage predictions.
      </div>
    );
  }

  const userPredictions = currentUser?.weeklyPredictions || {};
  const predictionEntries = Object.entries(userPredictions).sort((a, b) => {
    const weekA = parseInt(a[0].match(/\d+/)?.[0] || '0');
    const weekB = parseInt(b[0].match(/\d+/)?.[0] || '0');
    if (weekB !== weekA) return weekB - weekA;
    return b[0].localeCompare(a[0]);
  });

  // Start editing a week
  const handleStartEdit = (weekKey: string, pred: WeeklyPrediction) => {
    setEditingWeekKey(weekKey);
    setEditingForm({ ...pred });
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setEditingWeekKey(null);
    setEditingForm({});
  };

  // Save edited prediction
  const handleSaveEdit = (weekKey: string) => {
    if (!onUpdateUser || !currentUser) return;

    const updatedWeeklyPredictions: Record<string, WeeklyPrediction> = {
      ...(currentUser.weeklyPredictions || {}),
      [weekKey]: {
        week: editingForm.week || 1,
        part: editingForm.part || 1,
        weekType: editingForm.weekType || 'standard',
        hohId: editingForm.hohId || '',
        hoh2Id: editingForm.hoh2Id,
        vetoId: editingForm.vetoId || '',
        veto2Id: editingForm.veto2Id,
        evictedId: editingForm.evictedId || '',
        evicted2Id: editingForm.evicted2Id,
        nominee1Id: editingForm.nominee1Id || '',
        nominee2Id: editingForm.nominee2Id || '',
        nominee3Id: editingForm.nominee3Id,
        nominee4Id: editingForm.nominee4Id,
        nominee5Id: editingForm.nominee5Id,
        renomId: editingForm.renomId || '',
        replacementId: editingForm.replacementId,
        renom2Id: editingForm.renom2Id,
        replacement2Id: editingForm.replacement2Id,
        finalPart1Id: editingForm.finalPart1Id || '',
        finalPart2Id: editingForm.finalPart2Id || '',
        finalHohId: editingForm.finalHohId || '',
        seasonWinnerId: editingForm.seasonWinnerId || '',
        submitted: editingForm.submitted ?? true,
        lockedSlots: editingForm.lockedSlots || [],
        blockedSlots: editingForm.blockedSlots || [],
        bonusClaimed: editingForm.bonusClaimed
      }
    };

    onUpdateUser(currentUser.id, { weeklyPredictions: updatedWeeklyPredictions });
    setEditingWeekKey(null);
    setEditingForm({});
    onNotification?.(`Updated ${weekKey} predictions for ${currentUser.username}`, 'success');
  };

  // Delete a single week's prediction
  const handleDeleteWeek = (weekKey: string) => {
    if (!onUpdateUser || !currentUser) return;
    if (!window.confirm(`Are you sure you want to delete ${weekKey} predictions for ${currentUser.username}?`)) return;

    const updatedWeeklyPredictions = { ...(currentUser.weeklyPredictions || {}) };
    delete updatedWeeklyPredictions[weekKey];

    onUpdateUser(currentUser.id, { weeklyPredictions: updatedWeeklyPredictions });
    if (editingWeekKey === weekKey) {
      setEditingWeekKey(null);
      setEditingForm({});
    }
    onNotification?.(`Deleted ${weekKey} predictions for ${currentUser.username}`, 'success');
  };

  // Clear ALL predictions for user
  const handleClearAll = () => {
    if (!onUpdateUser || !currentUser) return;
    if (!window.confirm(`DANGER: Are you sure you want to delete ALL predictions for ${currentUser.username}? This cannot be undone.`)) return;

    onUpdateUser(currentUser.id, { weeklyPredictions: {} });
    setEditingWeekKey(null);
    setEditingForm({});
    onNotification?.(`Cleared all predictions for ${currentUser.username}`, 'success');
  };

  // Add a new week prediction
  const handleAddNewWeek = () => {
    const weekKey = `w${newWeekNum}-p${newPartNum}`;
    const newPred: WeeklyPrediction = {
      week: newWeekNum,
      part: newPartNum,
      weekType: newWeekType,
      hohId: '',
      vetoId: '',
      nominee1Id: '',
      nominee2Id: '',
      evictedId: '',
      renomId: '',
      finalPart1Id: '',
      finalPart2Id: '',
      finalHohId: '',
      seasonWinnerId: '',
      submitted: true,
      lockedSlots: []
    };

    setEditingWeekKey(weekKey);
    setEditingForm(newPred);
    setIsAddingNewWeek(false);
  };

  // Toggle single slot lock for a user's specific week
  const handleToggleSlotLock = (targetUserId: string, weekKey: string, slotId: string) => {
    if (!onUpdateUser) return;
    const targetUser = users.find(u => u.id === targetUserId);
    if (!targetUser) return;
    const userPred = targetUser.weeklyPredictions?.[weekKey];
    if (!userPred) return;

    const currentLocked = userPred.lockedSlots || [];
    const isLocked = currentLocked.includes(slotId);
    const newLocked = isLocked 
      ? currentLocked.filter(s => s !== slotId)
      : [...currentLocked, slotId];

    const updatedWeeklyPredictions = {
      ...(targetUser.weeklyPredictions || {}),
      [weekKey]: {
        ...userPred,
        lockedSlots: newLocked
      }
    };

    onUpdateUser(targetUser.id, { weeklyPredictions: updatedWeeklyPredictions });
    onNotification?.(`${isLocked ? 'Unlocked' : 'Locked'} ${slotId} for ${targetUser.username}`, 'success');
  };

  // Toggle ALL slot locks for a user's specific week
  const handleToggleAllWeekLocks = (targetUserId: string, weekKey: string, lock: boolean) => {
    if (!onUpdateUser) return;
    const targetUser = users.find(u => u.id === targetUserId);
    if (!targetUser) return;
    const userPred = targetUser.weeklyPredictions?.[weekKey];
    if (!userPred) return;

    const isFinale = userPred.weekType === 'finale' || !!userPred.finalPart1Id || !!userPred.finalPart2Id || !!userPred.finalHohId || !!userPred.seasonWinnerId;
    const allSlots = isFinale
      ? ['finalPart1Id', 'finalPart2Id', 'finalHohId', 'seasonWinnerId']
      : ['hohId', 'nominee1Id', 'nominee2Id', 'vetoId', 'renomId', 'evictedId', 'hoh2Id', 'nominee4Id', 'nominee5Id', 'veto2Id', 'renom2Id', 'evicted2Id'];

    const newLocked = lock ? Array.from(new Set([...(userPred.lockedSlots || []), ...allSlots])) : [];

    const updatedWeeklyPredictions = {
      ...(targetUser.weeklyPredictions || {}),
      [weekKey]: {
        ...userPred,
        lockedSlots: newLocked
      }
    };

    onUpdateUser(targetUser.id, { weeklyPredictions: updatedWeeklyPredictions });
    onNotification?.(`${lock ? 'Locked' : 'Unlocked'} all picks for ${targetUser.username}`, 'success');
  };

  // Bulk lock/unlock Finale predictions for ALL users
  const handleBulkLockAllUsersFinale = (lock: boolean) => {
    if (!onUpdateUser) return;
    const targetWeek = allPlayersWeekNum;
    const finaleSlots = ['finalPart1Id', 'finalPart2Id', 'finalHohId', 'seasonWinnerId'];

    users.forEach(u => {
      const resolved = resolveUserFinale(u, targetWeek);
      const userPred = resolved.pred;
      const targetKey = resolved.key;
      if (userPred) {
        const newLocked = lock 
          ? Array.from(new Set([...(userPred.lockedSlots || []), ...finaleSlots])) 
          : (userPred.lockedSlots || []).filter(s => !finaleSlots.includes(s));
        const updatedWeeklyPredictions = {
          ...(u.weeklyPredictions || {}),
          [targetKey]: {
            ...userPred,
            lockedSlots: newLocked
          }
        };
        onUpdateUser(u.id, { weeklyPredictions: updatedWeeklyPredictions });
      }
    });

    onNotification?.(`${lock ? 'Locked' : 'Unlocked'} Finale picks for all players (Week ${targetWeek})`, 'success');
  };

  // Toggle Global Finale Market Window
  const handleToggleGlobalMarket = (slotKey: 'finalPart1Id' | 'finalPart2Id' | 'finalHohId' | 'seasonWinnerId') => {
    if (!onPatchState) return;
    const currentVal = gameState.predictionWindows?.[slotKey] ?? true;
    onPatchState({
      predictionWindows: {
        ...gameState.predictionWindows,
        [slotKey]: !currentVal
      }
    });
    onNotification?.(`${!currentVal ? 'Opened' : 'Locked'} global market for ${slotKey}`, 'success');
  };

  return (
    <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-800/80 shadow-xl space-y-6">
      
      {/* MODE SELECTOR HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
        <div>
          <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Target className="text-amber-400" size={18} /> Player Predictions Command Center
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Inspect, edit, and lock weekly prediction records, with full support for Finale Week Type predictions.
          </p>
        </div>

        {/* VIEW TABS */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setManagerMode('all_finale')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
              managerMode === 'all_finale'
                ? 'bg-[#D4AF37] text-black shadow-lg shadow-[#D4AF37]/20 border border-[#FFD700]'
                : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
            }`}
          >
            <Star size={13} className={managerMode === 'all_finale' ? 'text-black' : 'text-[#D4AF37]'} />
            Finale Board (All Players)
          </button>
          <button
            type="button"
            onClick={() => setManagerMode('single')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
              managerMode === 'single'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20 border border-amber-400'
                : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
            }`}
          >
            <User size={13} />
            Single Player Inspector
          </button>
        </div>
      </div>

      {/* VIEW 1: ALL PLAYERS FINALE BOARD */}
      {managerMode === 'all_finale' && (
        <div className="space-y-5 animate-in fade-in duration-300">
          
          {/* GLOBAL FINALE MARKETS BANNER & BULK CONTROLS */}
          <div className="p-4 bg-gradient-to-r from-stone-950 via-zinc-900 to-stone-950 border border-amber-500/40 rounded-xl space-y-4 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
              <div>
                <span className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Star size={14} className="text-amber-400" /> Global Finale Markets & System Locks
                </span>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Locking a market prevents all non-admin users from changing that pick.
                </p>
              </div>

              {/* Target Week Selector */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-zinc-400">Target Week:</span>
                <select
                  value={allPlayersWeekNum}
                  onChange={(e) => setAllPlayersWeekNum(Number(e.target.value))}
                  className="bg-zinc-950 text-amber-300 font-mono text-xs font-bold px-2.5 py-1 rounded-lg border border-amber-500/30 outline-none"
                >
                  {Array.from({ length: 15 }, (_, i) => i + 1).map(w => (
                    <option key={w} value={w}>Week {w} {w === gameState.currentWeek ? '(Current)' : ''}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Global Market Window Toggles */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              {[
                { id: 'finalPart1Id' as const, label: 'Part 1 (Endurance)', color: 'text-pink-400' },
                { id: 'finalPart2Id' as const, label: 'Part 2 (Skill)', color: 'text-amber-500' },
                { id: 'finalHohId' as const, label: 'Final HOH (Part 3)', color: 'text-yellow-400' },
                { id: 'seasonWinnerId' as const, label: 'Season Winner', color: 'text-emerald-400' },
              ].map(slot => {
                const isOpen = gameState.predictionWindows?.[slot.id] ?? true;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleToggleGlobalMarket(slot.id)}
                    className={`p-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                      isOpen
                        ? 'bg-amber-500/10 border-amber-500/50 shadow-md shadow-amber-500/10'
                        : 'bg-zinc-950 border-zinc-800'
                    }`}
                  >
                    <div className="text-left">
                      <p className={`text-[10px] font-black uppercase tracking-wider ${slot.color}`}>{slot.label}</p>
                      <p className={`text-[9px] font-bold ${isOpen ? 'text-amber-400' : 'text-zinc-500'}`}>
                        {isOpen ? 'MARKET OPEN' : 'LOCKED'}
                      </p>
                    </div>
                    {isOpen ? <Unlock size={14} className="text-amber-400" /> : <Lock size={14} className="text-zinc-600" />}
                  </button>
                );
              })}
            </div>

            {/* Bulk Lock / Unlock All Users Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">
                Bulk Player Locks (Week {allPlayersWeekNum}):
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleBulkLockAllUsersFinale(true)}
                  className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Lock size={13} /> Lock All Players&apos; Finale Picks
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkLockAllUsersFinale(false)}
                  className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Unlock size={13} /> Unlock All Players&apos; Finale Picks
                </button>
              </div>
            </div>
          </div>

          {/* ALL PLAYERS FINALE PREDICTIONS TABLE */}
          <div className="bg-zinc-900/90 rounded-xl border border-zinc-800 overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-zinc-950 border-b border-zinc-800 text-[10px] font-black uppercase tracking-wider text-zinc-400">
                    <th className="py-3 px-4">Player</th>
                    <th className="py-3 px-3 text-pink-400">Part 1 Winner (Endurance)</th>
                    <th className="py-3 px-3 text-amber-500">Part 2 Winner (Skill)</th>
                    <th className="py-3 px-3 text-yellow-400">Final HOH (Part 3)</th>
                    <th className="py-3 px-3 text-emerald-400">Season Winner</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80">
                  {users.map(u => {
                    const resolved = resolveUserFinale(u, allPlayersWeekNum);
                    const weekKey = resolved.key;
                    const pred = resolved.pred;
                    const lockedSlots = pred?.lockedSlots || [];

                    const p1Hg = houseguests.find(h => h.id === pred?.finalPart1Id);
                    const p2Hg = houseguests.find(h => h.id === pred?.finalPart2Id);
                    const hohHg = houseguests.find(h => h.id === pred?.finalHohId);
                    const winHg = houseguests.find(h => h.id === pred?.seasonWinnerId);

                    const isP1Locked = lockedSlots.includes('finalPart1Id');
                    const isP2Locked = lockedSlots.includes('finalPart2Id');
                    const isHohLocked = lockedSlots.includes('finalHohId');
                    const isWinLocked = lockedSlots.includes('seasonWinnerId');
                    const areAllLocked = isP1Locked && isP2Locked && isHohLocked && isWinLocked;

                    return (
                      <tr key={u.id} className="hover:bg-zinc-800/40 transition-colors">
                        {/* Player Column */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full overflow-hidden border border-amber-500/40 bg-black shrink-0">
                              <img
                                src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                                alt={u.username}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <span className="font-bold text-white block">{u.username}</span>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-[9px] text-zinc-500 font-mono">{u.role === 'admin' ? 'ADMIN' : 'PLAYER'}</span>
                                {resolved.isFallback && (
                                  <span className="text-[8px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/30 px-1 py-0.2 rounded">
                                    Wk {resolved.sourceWeek}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Part 1 */}
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5">
                            <span className={`font-semibold ${p1Hg ? 'text-pink-300' : 'text-zinc-600 italic'}`}>
                              {p1Hg?.name || 'Unset'}
                            </span>
                            {pred && (
                              <button
                                type="button"
                                onClick={() => handleToggleSlotLock(u.id, weekKey, 'finalPart1Id')}
                                className="text-zinc-500 hover:text-white p-0.5 cursor-pointer"
                                title={isP1Locked ? 'Click to Unlock' : 'Click to Lock'}
                              >
                                {isP1Locked ? <Lock size={11} className="text-red-400" /> : <Unlock size={11} className="text-zinc-600" />}
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Part 2 */}
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5">
                            <span className={`font-semibold ${p2Hg ? 'text-amber-300' : 'text-zinc-600 italic'}`}>
                              {p2Hg?.name || 'Unset'}
                            </span>
                            {pred && (
                              <button
                                type="button"
                                onClick={() => handleToggleSlotLock(u.id, weekKey, 'finalPart2Id')}
                                className="text-zinc-500 hover:text-white p-0.5 cursor-pointer"
                                title={isP2Locked ? 'Click to Unlock' : 'Click to Lock'}
                              >
                                {isP2Locked ? <Lock size={11} className="text-red-400" /> : <Unlock size={11} className="text-zinc-600" />}
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Final HOH */}
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5">
                            <span className={`font-semibold ${hohHg ? 'text-yellow-300' : 'text-zinc-600 italic'}`}>
                              {hohHg?.name || 'Unset'}
                            </span>
                            {pred && (
                              <button
                                type="button"
                                onClick={() => handleToggleSlotLock(u.id, weekKey, 'finalHohId')}
                                className="text-zinc-500 hover:text-white p-0.5 cursor-pointer"
                                title={isHohLocked ? 'Click to Unlock' : 'Click to Lock'}
                              >
                                {isHohLocked ? <Lock size={11} className="text-red-400" /> : <Unlock size={11} className="text-zinc-600" />}
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Season Winner */}
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5">
                            <span className={`font-semibold ${winHg ? 'text-emerald-300' : 'text-zinc-600 italic'}`}>
                              {winHg?.name || 'Unset'}
                            </span>
                            {pred && (
                              <button
                                type="button"
                                onClick={() => handleToggleSlotLock(u.id, weekKey, 'seasonWinnerId')}
                                className="text-zinc-500 hover:text-white p-0.5 cursor-pointer"
                                title={isWinLocked ? 'Click to Unlock' : 'Click to Lock'}
                              >
                                {isWinLocked ? <Lock size={11} className="text-red-400" /> : <Unlock size={11} className="text-zinc-600" />}
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-3 px-3 text-center">
                          {pred ? (
                            pred.submitted ? (
                              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded font-bold">
                                SUBMITTED
                              </span>
                            ) : (
                              <span className="text-[9px] font-mono text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded">
                                DRAFT
                              </span>
                            )
                          ) : (
                            <span className="text-[9px] font-mono text-zinc-600 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                              NO PICKS
                            </span>
                          )}
                        </td>

                        {/* Action Buttons */}
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {pred ? (
                              <button
                                type="button"
                                onClick={() => handleToggleAllWeekLocks(u.id, weekKey, !areAllLocked)}
                                className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer flex items-center gap-1 ${
                                  areAllLocked
                                    ? 'bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20'
                                    : 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:border-amber-400'
                                }`}
                              >
                                {areAllLocked ? <Lock size={10} /> : <Unlock size={10} />}
                                {areAllLocked ? 'Locked' : 'Lock'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedUserId(u.id);
                                  setNewWeekNum(allPlayersWeekNum);
                                  setNewPartNum(1);
                                  setNewWeekType('finale');
                                  setManagerMode('single');
                                  setIsAddingNewWeek(true);
                                }}
                                className="px-2 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"
                              >
                                <Plus size={10} /> Add
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedUserId(u.id);
                                setManagerMode('single');
                                if (pred) {
                                  handleStartEdit(weekKey, pred);
                                }
                              }}
                              className="px-2 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"
                            >
                              <Edit3 size={10} /> Inspect
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: SINGLE PLAYER INSPECTOR */}
      {managerMode === 'single' && currentUser && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* SELECT PLAYER DROPDOWN / SEARCH */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900/80 p-4 rounded-xl border border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-amber-400/50 bg-black shrink-0">
                <img 
                  src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'} 
                  alt={currentUser.username} 
                  className="w-full h-full object-cover" 
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-black text-white">{currentUser.username}</span>
                  {currentUser.role === 'admin' && (
                    <span className="text-[9px] font-mono bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/30 font-bold">ADMIN</span>
                  )}
                </div>
                <p className="text-[10px] text-zinc-400 font-mono">
                  Total Points: <span className="text-amber-400 font-bold">{currentUser.lifetimePoints || 0} pts</span> • Recorded Weeks: {predictionEntries.length}
                </p>
              </div>
            </div>

            {/* PLAYER SELECTOR & TOP BUTTONS */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <select
                  value={selectedUserId}
                  onChange={(e) => {
                    setSelectedUserId(e.target.value);
                    setEditingWeekKey(null);
                  }}
                  className="bg-zinc-950 text-amber-300 font-bold text-xs pl-8 pr-4 py-2 rounded-xl border border-amber-500/30 focus:outline-none focus:border-amber-400 cursor-pointer min-w-[200px]"
                >
                  {filteredUsers.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.username} ({Object.keys(u.weeklyPredictions || {}).length} Preds)
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setIsAddingNewWeek(true)}
                className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:border-amber-400 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus size={14} /> Add / Override Week
              </button>

              {predictionEntries.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 hover:border-red-400 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Trash2 size={14} /> Clear All
                </button>
              )}
            </div>
          </div>

          {/* ADD NEW WEEK MODAL/CARD */}
          {isAddingNewWeek && (
            <div className="p-4 bg-zinc-900 border-2 border-amber-500/40 rounded-xl space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                <span className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles size={14} /> Create New Week Prediction Record
                </span>
                <button 
                  type="button"
                  onClick={() => setIsAddingNewWeek(false)}
                  className="text-zinc-500 hover:text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="text-[10px] uppercase font-bold text-zinc-400 block mb-1">Week Number</label>
                  <select
                    value={newWeekNum}
                    onChange={(e) => setNewWeekNum(Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs font-bold"
                  >
                    {Array.from({ length: 15 }, (_, i) => i + 1).map(w => (
                      <option key={w} value={w}>Week {w}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-zinc-400 block mb-1">Part (Eviction Part)</label>
                  <select
                    value={newPartNum}
                    onChange={(e) => setNewPartNum(Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs font-bold"
                  >
                    <option value={1}>Part 1 (Regular / Primary)</option>
                    <option value={2}>Part 2 (Double Eviction)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-zinc-400 block mb-1">Week Type</label>
                  <select
                    value={newWeekType}
                    onChange={(e) => setNewWeekType(e.target.value as WeekType)}
                    className="w-full bg-zinc-950 border border-amber-500/40 rounded-lg px-2.5 py-1.5 text-amber-400 font-mono text-xs font-bold"
                  >
                    <option value="standard">Standard Week</option>
                    <option value="double_eviction">Double Eviction</option>
                    <option value="finale">Finale Week</option>
                    <option value="fast_forward">Fast Forward</option>
                    <option value="pre-season">Pre-Season</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingNewWeek(false)}
                  className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white font-bold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddNewWeek}
                  className="px-4 py-1.5 bg-amber-500 text-black font-black text-xs uppercase tracking-wider rounded-lg hover:brightness-110 cursor-pointer shadow-md"
                >
                  Initialize Predictions Form
                </button>
              </div>
            </div>
          )}

          {/* LIST OF WEEK PREDICTIONS FOR SELECTED USER */}
          <div className="space-y-4">
            {predictionEntries.length === 0 ? (
              <div className="p-8 text-center bg-zinc-900/50 border border-dashed border-zinc-800 rounded-xl">
                <AlertCircle size={28} className="text-zinc-600 mx-auto mb-2" />
                <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">
                  No weekly predictions submitted for {currentUser.username} yet.
                </p>
                <p className="text-[10px] text-zinc-600 mt-1">
                  Click &quot;Add / Override Week&quot; above to manually create a prediction entry for this player.
                </p>
              </div>
            ) : (
              predictionEntries.map(([weekKey, pred]) => {
                const isEditing = editingWeekKey === weekKey;
                const isFinale = pred.weekType === 'finale' || !!pred.finalPart1Id || !!pred.finalPart2Id || !!pred.finalHohId || !!pred.seasonWinnerId;
                const lockedSlots = pred.lockedSlots || [];
                const allSlots = isFinale
                  ? ['finalPart1Id', 'finalPart2Id', 'finalHohId', 'seasonWinnerId']
                  : ['hohId', 'nominee1Id', 'nominee2Id', 'vetoId', 'renomId', 'evictedId'];
                const areAllLocked = allSlots.length > 0 && allSlots.every(s => lockedSlots.includes(s));

                return (
                  <div 
                    key={weekKey}
                    className={`p-4 rounded-xl border transition-all ${
                      isEditing 
                        ? 'bg-zinc-900 border-amber-500/60 shadow-[0_0_15px_rgba(245,158,11,0.15)]' 
                        : isFinale
                          ? 'bg-gradient-to-b from-stone-950 via-zinc-900/90 to-stone-950 border-[#D4AF37]/50 shadow-md'
                          : 'bg-zinc-900/80 border-zinc-800/80 hover:border-zinc-700'
                    }`}
                  >
                    {/* WEEK HEADER */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800/80 pb-3 mb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                          {weekKey.replace('-', ' ').replace('w', 'WEEK ').replace('p', 'PART ')}
                        </span>
                        
                        {isFinale && (
                          <span className="text-[10px] font-serif font-black uppercase tracking-wider bg-gradient-to-r from-[#D4AF37] to-[#8B6508] text-black px-2.5 py-0.5 rounded shadow flex items-center gap-1">
                            <Star size={11} /> FINALE WEEK
                          </span>
                        )}

                        {pred.submitted ? (
                          <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md font-bold">
                            SUBMITTED
                          </span>
                        ) : (
                          <span className="text-[9px] font-mono text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded-md">
                            DRAFT
                          </span>
                        )}

                        {/* Lock / Unlock summary badge */}
                        <span className={`text-[9px] font-mono px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                          areAllLocked 
                            ? 'bg-red-500/10 text-red-400 border-red-500/30' 
                            : lockedSlots.length > 0 
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' 
                              : 'bg-zinc-800 text-zinc-500 border-zinc-700'
                        }`}>
                          {areAllLocked ? <Lock size={10} /> : <Unlock size={10} />}
                          {areAllLocked ? 'ALL LOCKED' : `${lockedSlots.length} LOCKED`}
                        </span>
                      </div>

                      {/* WEEK ACTION BUTTONS */}
                      {!isEditing ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleAllWeekLocks(currentUser.id, weekKey, !areAllLocked)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer border ${
                              areAllLocked
                                ? 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/30'
                                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700'
                            }`}
                            title={areAllLocked ? 'Unlock all picks for this player' : 'Lock all picks for this player'}
                          >
                            {areAllLocked ? <Lock size={12} /> : <Unlock size={12} />}
                            {areAllLocked ? 'Unlock Picks' : 'Lock Picks'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleStartEdit(weekKey, pred)}
                            className="px-2.5 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:border-indigo-400 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer"
                          >
                            <Edit3 size={13} /> Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteWeek(weekKey)}
                            className="px-2 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 hover:border-red-400 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer"
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(weekKey)}
                            className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase tracking-wider rounded-lg flex items-center gap-1 cursor-pointer shadow-md"
                          >
                            <Save size={13} /> Save Changes
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                          >
                            <X size={13} /> Cancel
                          </button>
                        </div>
                      )}
                    </div>

                    {/* EDIT FORM MODE */}
                    {isEditing ? (
                      <div className="space-y-4 pt-1">
                        
                        {/* Week Type Switcher in Edit Form */}
                        <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 flex items-center justify-between gap-3">
                          <label className="text-[10px] uppercase font-bold text-amber-400">Week Type / Mode</label>
                          <select
                            value={editingForm.weekType || 'standard'}
                            onChange={(e) => setEditingForm(prev => ({ ...prev, weekType: e.target.value as WeekType }))}
                            className="bg-zinc-900 text-amber-300 text-xs font-bold rounded-lg px-2.5 py-1 border border-amber-500/30"
                          >
                            <option value="standard">Standard Week</option>
                            <option value="double_eviction">Double Eviction</option>
                            <option value="finale">Finale Week</option>
                          </select>
                        </div>

                        {/* FINALE PICKS EDIT SECTION */}
                        {(editingForm.weekType === 'finale' || isFinale) && (
                          <div className="p-3 bg-stone-950/60 rounded-xl border border-amber-500/40 space-y-3">
                            <p className="text-[10px] font-black uppercase text-amber-400 flex items-center gap-1.5">
                              <Star size={13} /> Finale Night Predictions Form
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                              {/* Part 1 */}
                              <div>
                                <label className="text-[10px] uppercase font-bold text-pink-400 block mb-1">
                                  Part 1 Winner (Endurance)
                                </label>
                                <select
                                  value={editingForm.finalPart1Id || ''}
                                  onChange={(e) => setEditingForm(prev => ({ ...prev, finalPart1Id: e.target.value }))}
                                  className="w-full bg-zinc-950 text-white text-xs font-bold rounded-lg p-2 border border-pink-500/40 focus:outline-none"
                                >
                                  <option value="">-- NONE / UNSET --</option>
                                  {houseguests.filter(h => h.status === 'active' || h.status === 'winner' || (!houseguests.some(x => x.status === 'active') && h.status !== 'jury' && h.status !== 'evicted')).map(h => (
                                    <option key={h.id} value={h.id}>{h.name}</option>
                                  ))}
                                </select>
                              </div>

                              {/* Part 2 */}
                              <div>
                                <label className="text-[10px] uppercase font-bold text-amber-500 block mb-1">
                                  Part 2 Winner (Skill)
                                </label>
                                <select
                                  value={editingForm.finalPart2Id || ''}
                                  onChange={(e) => setEditingForm(prev => ({ ...prev, finalPart2Id: e.target.value }))}
                                  className="w-full bg-zinc-950 text-white text-xs font-bold rounded-lg p-2 border border-amber-500/40 focus:outline-none"
                                >
                                  <option value="">-- NONE / UNSET --</option>
                                  {houseguests.filter(h => h.status === 'active' || h.status === 'winner' || (!houseguests.some(x => x.status === 'active') && h.status !== 'jury' && h.status !== 'evicted')).map(h => (
                                    <option key={h.id} value={h.id}>{h.name}</option>
                                  ))}
                                </select>
                              </div>

                              {/* Final HOH */}
                              <div>
                                <label className="text-[10px] uppercase font-bold text-yellow-400 block mb-1">
                                  Final HOH (Part 3)
                                </label>
                                <select
                                  value={editingForm.finalHohId || ''}
                                  onChange={(e) => setEditingForm(prev => ({ ...prev, finalHohId: e.target.value }))}
                                  className="w-full bg-zinc-950 text-white text-xs font-bold rounded-lg p-2 border border-yellow-500/40 focus:outline-none"
                                >
                                  <option value="">-- NONE / UNSET --</option>
                                  {houseguests.filter(h => h.status === 'active' || h.status === 'winner' || (!houseguests.some(x => x.status === 'active') && h.status !== 'jury' && h.status !== 'evicted')).map(h => (
                                    <option key={h.id} value={h.id}>{h.name}</option>
                                  ))}
                                </select>
                              </div>

                              {/* Season Winner */}
                              <div>
                                <label className="text-[10px] uppercase font-bold text-emerald-400 block mb-1">
                                  Season Winner
                                </label>
                                <select
                                  value={editingForm.seasonWinnerId || ''}
                                  onChange={(e) => setEditingForm(prev => ({ ...prev, seasonWinnerId: e.target.value }))}
                                  className="w-full bg-zinc-950 text-white text-xs font-bold rounded-lg p-2 border border-emerald-500/40 focus:outline-none"
                                >
                                  <option value="">-- NONE / UNSET --</option>
                                  {houseguests.filter(h => h.status === 'active' || h.status === 'winner' || (!houseguests.some(x => x.status === 'active') && h.status !== 'jury' && h.status !== 'evicted')).map(h => (
                                    <option key={h.id} value={h.id}>{h.name}</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* STANDARD PICKS EDIT */}
                        {editingForm.weekType !== 'finale' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                            {/* HOH PICK */}
                            <div>
                              <label className="text-[10px] uppercase font-bold text-amber-400/90 block mb-1">
                                Shield Winner Pick
                              </label>
                              <select
                                value={editingForm.hohId || ''}
                                onChange={(e) => setEditingForm(prev => ({ ...prev, hohId: e.target.value }))}
                                className="w-full bg-zinc-950 text-white text-xs font-bold rounded-lg p-2 border border-amber-500/40 focus:outline-none"
                              >
                                <option value="">-- NONE / UNSET --</option>
                                {houseguests.map(h => (
                                  <option key={h.id} value={h.id}>{h.name}</option>
                                ))}
                              </select>
                            </div>

                            {/* SAVE PICK */}
                            <div>
                              <label className="text-[10px] uppercase font-bold text-indigo-400/90 block mb-1">
                                Save / Twist Winner Pick
                              </label>
                              <select
                                value={editingForm.vetoId || ''}
                                onChange={(e) => setEditingForm(prev => ({ ...prev, vetoId: e.target.value }))}
                                className="w-full bg-zinc-950 text-white text-xs font-bold rounded-lg p-2 border border-indigo-500/40 focus:outline-none"
                              >
                                <option value="">-- NONE / UNSET --</option>
                                {houseguests.map(h => (
                                  <option key={h.id} value={h.id}>{h.name}</option>
                                ))}
                              </select>
                            </div>

                            {/* SUSPECT 1 */}
                            <div>
                              <label className="text-[10px] uppercase font-bold text-red-400/90 block mb-1">
                                Suspect 1
                              </label>
                              <select
                                value={editingForm.nominee1Id || ''}
                                onChange={(e) => setEditingForm(prev => ({ ...prev, nominee1Id: e.target.value }))}
                                className="w-full bg-zinc-950 text-white text-xs font-bold rounded-lg p-2 border border-red-500/40 focus:outline-none"
                              >
                                <option value="">-- NONE / UNSET --</option>
                                {houseguests.map(h => (
                                  <option key={h.id} value={h.id}>{h.name}</option>
                                ))}
                              </select>
                            </div>

                            {/* SUSPECT 2 */}
                            <div>
                              <label className="text-[10px] uppercase font-bold text-red-400/90 block mb-1">
                                Suspect 2
                              </label>
                              <select
                                value={editingForm.nominee2Id || ''}
                                onChange={(e) => setEditingForm(prev => ({ ...prev, nominee2Id: e.target.value }))}
                                className="w-full bg-zinc-950 text-white text-xs font-bold rounded-lg p-2 border border-red-500/40 focus:outline-none"
                              >
                                <option value="">-- NONE / UNSET --</option>
                                {houseguests.map(h => (
                                  <option key={h.id} value={h.id}>{h.name}</option>
                                ))}
                              </select>
                            </div>

                            {/* SAVE USED (RENOM ID) */}
                            <div>
                              <label className="text-[10px] uppercase font-bold text-cyan-400/90 block mb-1">
                                Save / Twist Used?
                              </label>
                              <select
                                value={editingForm.renomId || ''}
                                onChange={(e) => setEditingForm(prev => ({ ...prev, renomId: e.target.value }))}
                                className="w-full bg-zinc-950 text-white text-xs font-bold rounded-lg p-2 border border-cyan-500/40 focus:outline-none"
                              >
                                <option value="">-- UNSET --</option>
                                <option value="yes">YES (Save / Twist Used)</option>
                                <option value="no">NO (Not Used)</option>
                              </select>
                            </div>

                            {/* REPLACEMENT SUSPECT */}
                            <div>
                              <label className="text-[10px] uppercase font-bold text-purple-400/90 block mb-1">
                                Replacement Suspect
                              </label>
                              <select
                                value={editingForm.replacementId || ''}
                                onChange={(e) => setEditingForm(prev => ({ ...prev, replacementId: e.target.value }))}
                                className="w-full bg-zinc-950 text-white text-xs font-bold rounded-lg p-2 border border-purple-500/40 focus:outline-none"
                              >
                                <option value="">-- NONE / UNSET --</option>
                                {houseguests.map(h => (
                                  <option key={h.id} value={h.id}>{h.name}</option>
                                ))}
                              </select>
                            </div>

                            {/* ELIMINATED PICK */}
                            <div>
                              <label className="text-[10px] uppercase font-bold text-[#E84855] block mb-1">
                                Eliminated Player
                              </label>
                              <select
                                value={editingForm.evictedId || ''}
                                onChange={(e) => setEditingForm(prev => ({ ...prev, evictedId: e.target.value }))}
                                className="w-full bg-zinc-950 text-white text-xs font-bold rounded-lg p-2 border border-[#E84855]/50 focus:outline-none"
                              >
                                <option value="">-- NONE / UNSET --</option>
                                {houseguests.map(h => (
                                  <option key={h.id} value={h.id}>{h.name}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        )}

                        {/* DE / EXTRA FIELDS */}
                        {editingForm.weekType === 'double_eviction' && (
                          <div className="pt-3 border-t border-zinc-800/80">
                            <p className="text-[10px] font-black uppercase text-amber-400 mb-2">
                              Double Elimination Picks
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                              <div>
                                <label className="text-[9px] uppercase font-bold text-zinc-400 block mb-1">2nd Shield</label>
                                <select
                                  value={editingForm.hoh2Id || ''}
                                  onChange={(e) => setEditingForm(prev => ({ ...prev, hoh2Id: e.target.value }))}
                                  className="w-full bg-zinc-950 text-white text-xs font-bold rounded-lg p-2 border border-zinc-700"
                                >
                                  <option value="">-- NONE --</option>
                                  {houseguests.map(h => (
                                    <option key={h.id} value={h.id}>{h.name}</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="text-[9px] uppercase font-bold text-zinc-400 block mb-1">2nd Save / Twist</label>
                                <select
                                  value={editingForm.veto2Id || ''}
                                  onChange={(e) => setEditingForm(prev => ({ ...prev, veto2Id: e.target.value }))}
                                  className="w-full bg-zinc-950 text-white text-xs font-bold rounded-lg p-2 border border-zinc-700"
                                >
                                  <option value="">-- NONE --</option>
                                  {houseguests.map(h => (
                                    <option key={h.id} value={h.id}>{h.name}</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="text-[9px] uppercase font-bold text-zinc-400 block mb-1">2nd Eliminated</label>
                                <select
                                  value={editingForm.evicted2Id || ''}
                                  onChange={(e) => setEditingForm(prev => ({ ...prev, evicted2Id: e.target.value }))}
                                  className="w-full bg-zinc-950 text-white text-xs font-bold rounded-lg p-2 border border-zinc-700"
                                >
                                  <option value="">-- NONE --</option>
                                  {houseguests.map(h => (
                                    <option key={h.id} value={h.id}>{h.name}</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* READ ONLY SUMMARY GRID */
                      <div className="space-y-4 text-xs">
                        
                        {/* FINALE PICKS DISPLAY */}
                        {isFinale && (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-serif font-black uppercase text-amber-400 tracking-wider flex items-center gap-1.5">
                                <Star size={12} /> Finale Night Predictions
                              </span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              {/* Part 1 */}
                              <div className="bg-stone-950/70 p-2.5 rounded-lg border border-pink-500/40 relative">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-pink-400 text-[10px] uppercase font-bold flex items-center gap-1">
                                    <Dumbbell size={11} /> Part 1 (Endurance)
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleSlotLock(currentUser.id, weekKey, 'finalPart1Id')}
                                    className="p-1 text-zinc-500 hover:text-white cursor-pointer"
                                    title={lockedSlots.includes('finalPart1Id') ? 'Click to Unlock' : 'Click to Lock'}
                                  >
                                    {lockedSlots.includes('finalPart1Id') ? <Lock size={12} className="text-red-400" /> : <Unlock size={12} className="text-zinc-600" />}
                                  </button>
                                </div>
                                <span className="font-bold text-white text-xs block">
                                  {houseguests.find(h => h.id === pred.finalPart1Id)?.name || <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>

                              {/* Part 2 */}
                              <div className="bg-stone-950/70 p-2.5 rounded-lg border border-amber-500/40 relative">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-amber-500 text-[10px] uppercase font-bold flex items-center gap-1">
                                    <Brain size={11} /> Part 2 (Skill)
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleSlotLock(currentUser.id, weekKey, 'finalPart2Id')}
                                    className="p-1 text-zinc-500 hover:text-white cursor-pointer"
                                    title={lockedSlots.includes('finalPart2Id') ? 'Click to Unlock' : 'Click to Lock'}
                                  >
                                    {lockedSlots.includes('finalPart2Id') ? <Lock size={12} className="text-red-400" /> : <Unlock size={12} className="text-zinc-600" />}
                                  </button>
                                </div>
                                <span className="font-bold text-white text-xs block">
                                  {houseguests.find(h => h.id === pred.finalPart2Id)?.name || <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>

                              {/* Final HOH */}
                              <div className="bg-stone-950/70 p-2.5 rounded-lg border border-yellow-500/40 relative">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-yellow-400 text-[10px] uppercase font-bold flex items-center gap-1">
                                    <HohIcon size={11} /> Final Shield (Part 3)
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleSlotLock(currentUser.id, weekKey, 'finalHohId')}
                                    className="p-1 text-zinc-500 hover:text-white cursor-pointer"
                                    title={lockedSlots.includes('finalHohId') ? 'Click to Unlock' : 'Click to Lock'}
                                  >
                                    {lockedSlots.includes('finalHohId') ? <Lock size={12} className="text-red-400" /> : <Unlock size={12} className="text-zinc-600" />}
                                  </button>
                                </div>
                                <span className="font-bold text-white text-xs block">
                                  {houseguests.find(h => h.id === pred.finalHohId)?.name || <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>

                              {/* Season Winner */}
                              <div className="bg-stone-950/70 p-2.5 rounded-lg border border-emerald-500/40 relative">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-emerald-400 text-[10px] uppercase font-bold flex items-center gap-1">
                                    <Star size={11} /> Season Winner
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleSlotLock(currentUser.id, weekKey, 'seasonWinnerId')}
                                    className="p-1 text-zinc-500 hover:text-white cursor-pointer"
                                    title={lockedSlots.includes('seasonWinnerId') ? 'Click to Unlock' : 'Click to Lock'}
                                  >
                                    {lockedSlots.includes('seasonWinnerId') ? <Lock size={12} className="text-red-400" /> : <Unlock size={12} className="text-zinc-600" />}
                                  </button>
                                </div>
                                <span className="font-bold text-white text-xs block">
                                  {houseguests.find(h => h.id === pred.seasonWinnerId)?.name || <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* STANDARD PICKS GRID */}
                        {(!isFinale || pred.hohId || pred.vetoId || pred.evictedId) && (
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                            <div className="bg-zinc-950/60 p-2 rounded-lg border border-zinc-800 flex items-center justify-between">
                              <div>
                                <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-0.5">Shield</span>
                                <span className="font-bold text-amber-300">
                                  {houseguests.find(h => h.id === pred.hohId)?.name || <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleToggleSlotLock(currentUser.id, weekKey, 'hohId')}
                                className="text-zinc-500 hover:text-white p-1"
                              >
                                {lockedSlots.includes('hohId') ? <Lock size={11} className="text-red-400" /> : <Unlock size={11} className="text-zinc-600" />}
                              </button>
                            </div>

                            <div className="bg-zinc-950/60 p-2 rounded-lg border border-zinc-800 flex items-center justify-between">
                              <div>
                                <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-0.5">Save / Twist</span>
                                <span className="font-bold text-indigo-300">
                                  {houseguests.find(h => h.id === pred.vetoId)?.name || <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleToggleSlotLock(currentUser.id, weekKey, 'vetoId')}
                                className="text-zinc-500 hover:text-white p-1"
                              >
                                {lockedSlots.includes('vetoId') ? <Lock size={11} className="text-red-400" /> : <Unlock size={11} className="text-zinc-600" />}
                              </button>
                            </div>

                            <div className="bg-zinc-950/60 p-2 rounded-lg border border-zinc-800 flex items-center justify-between">
                              <div>
                                <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-0.5">Suspect 1</span>
                                <span className="font-bold text-red-300">
                                  {houseguests.find(h => h.id === pred.nominee1Id)?.name || <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleToggleSlotLock(currentUser.id, weekKey, 'nominee1Id')}
                                className="text-zinc-500 hover:text-white p-1"
                              >
                                {lockedSlots.includes('nominee1Id') ? <Lock size={11} className="text-red-400" /> : <Unlock size={11} className="text-zinc-600" />}
                              </button>
                            </div>

                            <div className="bg-zinc-950/60 p-2 rounded-lg border border-zinc-800 flex items-center justify-between">
                              <div>
                                <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-0.5">Suspect 2</span>
                                <span className="font-bold text-red-300">
                                  {houseguests.find(h => h.id === pred.nominee2Id)?.name || <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleToggleSlotLock(currentUser.id, weekKey, 'nominee2Id')}
                                className="text-zinc-500 hover:text-white p-1"
                              >
                                {lockedSlots.includes('nominee2Id') ? <Lock size={11} className="text-red-400" /> : <Unlock size={11} className="text-zinc-600" />}
                              </button>
                            </div>

                            <div className="bg-zinc-950/60 p-2 rounded-lg border border-zinc-800 flex items-center justify-between">
                              <div>
                                <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-0.5">Save Used?</span>
                                <span className="font-bold text-cyan-300">
                                  {pred.renomId === 'yes' ? 'YES' : pred.renomId === 'no' ? 'NO' : <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleToggleSlotLock(currentUser.id, weekKey, 'renomId')}
                                className="text-zinc-500 hover:text-white p-1"
                              >
                                {lockedSlots.includes('renomId') ? <Lock size={11} className="text-red-400" /> : <Unlock size={11} className="text-zinc-600" />}
                              </button>
                            </div>

                            <div className="bg-zinc-950/60 p-2 rounded-lg border border-zinc-800">
                              <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-0.5">Replacement</span>
                              <span className="font-bold text-purple-300">
                                {houseguests.find(h => h.id === pred.replacementId)?.name || <span className="text-zinc-600 italic">None</span>}
                              </span>
                            </div>

                            <div className="bg-zinc-950/60 p-2 rounded-lg border border-zinc-800 flex items-center justify-between col-span-2 sm:col-span-1">
                              <div>
                                <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-0.5">Eliminated</span>
                                <span className="font-bold text-[#E84855]">
                                  {houseguests.find(h => h.id === pred.evictedId)?.name || <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleToggleSlotLock(currentUser.id, weekKey, 'evictedId')}
                                className="text-zinc-500 hover:text-white p-1"
                              >
                                {lockedSlots.includes('evictedId') ? <Lock size={11} className="text-red-400" /> : <Unlock size={11} className="text-zinc-600" />}
                              </button>
                            </div>
                          </div>
                        )}
                        
                        {/* Double Elimination Summary */}
                        {(pred.hoh2Id || pred.veto2Id || pred.evicted2Id || pred.nominee4Id || pred.nominee5Id) && (
                          <>
                            <div className="pt-2 border-t border-zinc-800/80">
                              <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider">Double Elimination Picks</span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                              <div className="bg-zinc-950/60 p-2 rounded-lg border border-zinc-800">
                                <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-0.5">2nd Shield</span>
                                <span className="font-bold text-amber-300">
                                  {houseguests.find(h => h.id === pred.hoh2Id)?.name || <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>

                              <div className="bg-zinc-950/60 p-2 rounded-lg border border-zinc-800">
                                <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-0.5">2nd Save</span>
                                <span className="font-bold text-indigo-300">
                                  {houseguests.find(h => h.id === pred.veto2Id)?.name || <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>

                              <div className="bg-zinc-950/60 p-2 rounded-lg border border-zinc-800">
                                <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-0.5">2nd Suspect 1</span>
                                <span className="font-bold text-red-300">
                                  {houseguests.find(h => h.id === pred.nominee4Id)?.name || <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>

                              <div className="bg-zinc-950/60 p-2 rounded-lg border border-zinc-800">
                                <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-0.5">2nd Suspect 2</span>
                                <span className="font-bold text-red-300">
                                  {houseguests.find(h => h.id === pred.nominee5Id)?.name || <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>

                              <div className="bg-zinc-950/60 p-2 rounded-lg border border-zinc-800">
                                <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-0.5">2nd Save Used?</span>
                                <span className="font-bold text-cyan-300">
                                  {pred.renom2Id === 'yes' ? 'YES' : pred.renom2Id === 'no' ? 'NO' : <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>

                              <div className="bg-zinc-950/60 p-2 rounded-lg border border-zinc-800 col-span-2 sm:col-span-1">
                                <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-0.5">2nd Eliminated</span>
                                <span className="font-bold text-[#E84855]">
                                  {houseguests.find(h => h.id === pred.evicted2Id)?.name || <span className="text-zinc-600 italic">Unset</span>}
                                </span>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

    </div>
  );
}
