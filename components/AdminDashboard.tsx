import React, { useState, useEffect } from 'react';
import { GameState, Houseguest, WeekType, HistoryEntry, UserProfile, WeeklyPrediction, GameLogEntry, ArenaEvent, PointHistoryEntry } from '../types';
import { SCORING } from '../constants';
import { 
  Tv, AlertTriangle, Save, Cpu, Calendar,
  CheckCircle2, XCircle, Send, PlayCircle, StopCircle, Edit, Search, Shield,
  Activity, Lock, Unlock, Users, Zap, Key, Target, Trophy, Skull, ShieldCheck, 
  ShieldAlert, HelpCircle, AlertCircle, Globe, LayoutDashboard, ShoppingBag, 
  MessageSquare, History, BookOpen, Trash2, Swords, Eye, PackageOpen, Vault,
  Menu, X, ChevronRight, Star, Settings, FileText, List, RotateCw, Clock, Bell, RotateCcw,
  ArrowUpDown, Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AdminWeeklyResultsEditor } from './AdminWeeklyResultsEditor';
import { AdminDailyCheckIn } from './AdminDailyCheckIn';
import { recalculateUserPoints, isProgrammaticEntry } from '../pointsHelper';
import AdminCastManager from './AdminCastManager';
import AdminPlayerManager from './AdminPlayerManager';
import AdminCustomPredictions from './AdminCustomPredictions';
import AdminUserPredictionsManager from './AdminUserPredictionsManager';
import AdminNotifications from './AdminNotifications';
import { getCompType } from './BattleArena';

interface Props {
  gameState: GameState;
  onUpdateState: (newState: GameState) => void;
  onPatchState: (updates: Partial<GameState>) => void;
  users?: UserProfile[];
  activePlayers?: UserProfile[];
  userId?: string;
  onAwardPoints?: (updates: Record<string, { amount: number, reason: string, week?: number }[]>) => void;
  onNotification?: (message: string, type: 'success' | 'error') => void;
  onRefreshUsers?: () => void;
  onUpdateUser?: (userId: string, updates: Partial<UserProfile>) => void;
  onDeleteUser?: (userId: string) => void;
  onResetGame?: () => void;
  onGenerateMockUsers?: () => void;
  onNavigate?: (view: string) => void;
}

const ResultRow = ({ label, color, value, onChange, options, eventKey, gameState, setConfirmingEvent, onPatchState, onAwardPoints, users, awardPoints, isBoolean }: any) => {
    const isPublished = gameState.publishedEvents?.includes(eventKey);

    return (
      <div className="space-y-2">
          <div className="flex justify-between items-end">
              <label className={`text-[10px] font-black ${color} uppercase tracking-widest`}>{label}</label>
              {isPublished && <span className="text-[9px] bg-stone-950/50 text-stone-500/50 px-2 py-0.5 rounded font-bold uppercase border border-stone-800/50">Published</span>}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
              {isBoolean ? (
                  <div className="flex-1 flex gap-2">
                      <button 
                          onClick={() => onChange('yes')}
                          className={`flex-1 py-3 rounded-lg border font-bold text-xs transition-all ${value === 'yes' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 'bg-stone-950/30 border-stone-800/50 text-stone-600 hover:border-emerald-500/30'}`}
                      >
                          YES
                      </button>
                      <button 
                          onClick={() => onChange('no')}
                          className={`flex-1 py-3 rounded-lg border font-bold text-xs transition-all ${value === 'no' ? 'bg-red-500/20 border-red-500 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'bg-stone-950/30 border-stone-800/50 text-stone-600 hover:border-red-500/30'}`}
                      >
                          NO
                      </button>
                  </div>
              ) : (
                  <select 
                      className={`flex-1 bg-stone-950/30 border border-stone-800/50 text-stone-100 rounded-lg p-3 outline-none focus:border-amber-400 transition-colors shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]`}
                      value={value}
                      onChange={(e) => onChange(e.target.value)}
                  >
                      <option value="">Select...</option>
                      {options.map((p: any) => <option key={p.id} value={p.id}>{p.username || p.name}</option>)}
                  </select>
              )}
              <button 
                  onClick={() => setConfirmingEvent(eventKey)}
                  disabled={!value}
                  className={`px-3 rounded-lg border flex items-center justify-center transition-all ${!value ? 'bg-stone-950/30 border-stone-800/50 text-stone-800/50 cursor-default' : 'bg-stone-900/30 border-stone-700/50 hover:bg-amber-600 hover:border-amber-500 hover:text-white text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.2)]'}`}
              >
                  {isPublished ? <Save size={18} /> : <Send size={18} />}
              </button>
              {isPublished && (
                  <button 
                      onClick={() => {
                          const currentPublished = gameState.publishedEvents?.filter((e: string) => e !== eventKey) || [];
                          const oldWinnerId = gameState.weekResults?.[eventKey + 'Id'];
                          
                          // Remove points for old winner
                          if (oldWinnerId && typeof oldWinnerId === 'string') {
                              awardPoints(eventKey, label, oldWinnerId, true);
                          }

                          const updatedHouseguests = gameState.houseguests.map((hg: any) => {
                              if (hg.id === oldWinnerId) {
                                  const updatedHg = { ...hg };
                                  if (eventKey.startsWith('hoh')) updatedHg.hohWins = Math.max(0, (hg.hohWins || 0) - 1);
                                  if (eventKey.startsWith('veto')) updatedHg.vetoWins = Math.max(0, (hg.vetoWins || 0) - 1);
                                  if (eventKey === 'seasonWinner') updatedHg.status = 'active';
                                  if (eventKey === 'evicted' || eventKey === 'evicted2') updatedHg.status = 'active';
                                  return updatedHg;
                              }
                              return hg;
                          });
                          onPatchState({ 
                              publishedEvents: currentPublished,
                              houseguests: updatedHouseguests,
                              weekResults: { ...gameState.weekResults, [eventKey + 'Id']: '' }
                          });
                      }}
                      className="px-3 rounded-lg border border-red-500/30 bg-red-900/10 text-red-400 hover:bg-red-900/30 transition-all flex items-center justify-center"
                      title="Unpublish"
                  >
                      <XCircle size={18} />
                  </button>
              )}
          </div>
      </div>
    );
};

const EventScheduleManager = ({ vg, onPatchState }: { vg: any, onPatchState: any }) => {
    const schedule = vg.eventSchedule || [
        { id: '1', name: 'Shield Mission', time: 'Tomorrow 8PM', icon: 'veto' },
        { id: '2', name: 'Round Table', time: 'Thursday 9PM', icon: 'eviction' },
        { id: '3', name: 'Breakfast Reveal', time: 'Thursday 10PM', icon: 'hoh' },
    ];

    const updateEvent = (id: string, field: string, value: string) => {
        const newSchedule = schedule.map((e: any) => e.id === id ? { ...e, [field]: value } : e);
        onPatchState({ virtualGame: { ...vg, eventSchedule: newSchedule } });
    };

    const addEvent = () => {
        const newEvent = { id: Date.now().toString(), name: 'New Event', time: 'TBD', icon: 'hoh' as const };
        onPatchState({ virtualGame: { ...vg, eventSchedule: [...schedule, newEvent] } });
    };

    const removeEvent = (id: string) => {
        const newSchedule = schedule.filter((e: any) => e.id !== id);
        onPatchState({ virtualGame: { ...vg, eventSchedule: newSchedule } });
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                    <Calendar size={16} className="text-indigo-400" /> Event Schedule
                </h3>
                <button onClick={addEvent} className="text-[10px] bg-indigo-600 hover:bg-indigo-500 text-white px-2 py-1 rounded font-bold uppercase">Add Event</button>
            </div>
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                {schedule.map((event: any) => (
                    <div key={event.id} className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 space-y-2">
                        <div className="flex gap-2">
                            <input 
                                className="flex-1 bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-white outline-none focus:border-indigo-500"
                                value={event.name}
                                onChange={(e) => updateEvent(event.id, 'name', e.target.value)}
                                placeholder="Event Name"
                            />
                            <select 
                                className="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-white outline-none focus:border-indigo-500"
                                value={event.icon}
                                onChange={(e) => updateEvent(event.id, 'icon', e.target.value)}
                            >
                                <option value="hoh">HOH</option>
                                <option value="veto">Veto</option>
                                <option value="eviction">Eviction</option>
                            </select>
                            <button onClick={() => removeEvent(event.id)} className="text-red-500 hover:text-red-400"><Trash2 size={14} /></button>
                        </div>
                        <input 
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-400 outline-none focus:border-indigo-500"
                            value={event.time}
                            onChange={(e) => updateEvent(event.id, 'time', e.target.value)}
                            placeholder="Time (e.g. Thursday 9PM)"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

const MarketToggle = ({ label, id, gameState, onPatchState }: { label: string, id: keyof typeof gameState.predictionWindows, gameState: GameState, onPatchState: any }) => {
    const isOpen = gameState.predictionWindows?.[id] ?? true;
    return (
        <button 
          onClick={() => {
              onPatchState({
                  predictionWindows: {
                      ...gameState.predictionWindows,
                      [id]: !isOpen
                  }
              });
          }}
          className={`flex items-center justify-between p-3 rounded-xl border transition-all ${isOpen ? 'bg-stone-950/30 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.2)]' : 'bg-stone-950 border-stone-800/50'}`}
        >
            <div className="flex items-center gap-3">
                {isOpen ? <Unlock size={18} className="text-amber-400" /> : <Lock size={18} className="text-stone-500/80" />}
                <div className="text-left">
                    <p className={`text-xs font-black uppercase tracking-widest ${isOpen ? 'text-amber-400' : 'text-stone-500/80'}`}>{label}</p>
                    <p className="text-[10px] text-stone-600/50 font-bold">{isOpen ? 'Predictions Open' : 'Market Locked'}</p>
                </div>
            </div>
            <div className={`w-10 h-5 rounded-full relative transition-colors ${isOpen ? 'bg-amber-500' : 'bg-stone-950/50 border border-stone-800/50'}`}>
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isOpen ? 'left-6 shadow-[0_0_5px_rgba(255,255,255,0.8)]' : 'left-1 opacity-50'}`}></div>
            </div>
        </button>
    )
};

const PageLockToggle = ({ label, id, icon: Icon, gameState, onPatchState }: { label: string, id: string, icon: any, gameState: GameState, onPatchState: any }) => {
    const isLocked = gameState.lockedPages?.includes(id);
    return (
        <button 
          onClick={() => {
              const currentLocked = gameState.lockedPages || [];
              const newLocked = isLocked 
                  ? currentLocked.filter(p => p !== id)
                  : [...currentLocked, id];
              onPatchState({ lockedPages: newLocked });
          }}
          className={`flex items-center justify-between p-3 rounded-xl border transition-all ${!isLocked ? 'bg-stone-950 border-stone-800/50' : 'bg-red-950/20 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]'}`}
        >
            <div className="flex items-center gap-3">
                <Icon size={18} className={isLocked ? 'text-red-400' : 'text-stone-600'} />
                <div className="text-left">
                    <p className={`text-xs font-black uppercase tracking-widest ${isLocked ? 'text-red-400' : 'text-stone-100'}`}>{label}</p>
                    <p className="text-[10px] text-stone-600/50 font-bold">{isLocked ? 'Page Locked' : 'Page Accessible'}</p>
                </div>
            </div>
            <div className={`w-10 h-5 rounded-full relative transition-colors ${isLocked ? 'bg-red-500' : 'bg-stone-950/50 border border-stone-800/50'}`}>
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isLocked ? 'left-6 shadow-[0_0_5px_rgba(255,255,255,0.8)]' : 'left-1 opacity-50'}`}></div>
            </div>
        </button>
    )
};

const formatScore = (score: number, type: string) => {
    const ptsTypes = ['trivia', 'math', 'memory', 'word', 'spot_difference', 'dark_room', 'pandoras_box', 'falling_objects', 'houseguest_feud', 'pacman', 'match3', 'tantrum', 'memory_tiles', 'among_us', 'pinball', 'bb_pinball', 'otev', 'anonymous_vote', 'mad_quacks'];
    if (ptsTypes.includes(type)) {
        return `${score} pts`;
    }
    const absScore = Math.abs(score);
    const mins = Math.floor(absScore / 60000);
    const secs = Math.floor((absScore % 60000) / 1000);
    const ms = Math.floor((absScore % 1000) / 10);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
};

const HistoryEditor = ({ gameState, onPatchState, onClose }: { gameState: GameState, onPatchState: any, onClose: () => void }) => {
    const [editingEntry, setEditingEntry] = useState<HistoryEntry | null>(null);
    const [entryIndex, setEntryIndex] = useState<number | null>(null);

    const handleSave = () => {
        if (editingEntry && entryIndex !== null) {
            const newHistory = [...gameState.history];
            newHistory[entryIndex] = editingEntry;
            onPatchState({ history: newHistory });
            setEditingEntry(null);
            setEntryIndex(null);
        }
    };

    return (
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-6 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <History className="text-amber-400" /> Edit Weekly History
            </h2>
            {editingEntry ? (
                <div className="space-y-4 bg-zinc-950 p-4 rounded-lg border border-zinc-800">
                    <h3 className="text-sm font-bold text-white">Editing Week {editingEntry.week}</h3>
                    <textarea 
                        className="w-full bg-zinc-900 border border-zinc-700 rounded p-2 text-white text-sm"
                        value={editingEntry.summary}
                        onChange={(e) => setEditingEntry({...editingEntry, summary: e.target.value})}
                        rows={3}
                    />
                    <div className="flex gap-2">
                        <button onClick={handleSave} className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded text-sm font-bold">Save</button>
                        <button onClick={() => setEditingEntry(null)} className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded text-sm font-bold">Cancel</button>
                    </div>
                </div>
            ) : (
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {gameState.history.map((entry, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-zinc-950 p-3 rounded border border-zinc-800">
                            <span className="text-sm text-zinc-300">Week {entry.week}</span>
                            <button onClick={() => { setEditingEntry(entry); setEntryIndex(idx); }} className="text-indigo-400 hover:text-indigo-300 text-xs font-bold">Edit</button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const AdminDashboard: React.FC<Props> = ({ gameState, onUpdateState, onPatchState, users = [], activePlayers = [], userId = '', onAwardPoints, onNotification, onRefreshUsers, onUpdateUser, onDeleteUser, onResetGame, onGenerateMockUsers, onNavigate }) => {
  const vg = gameState.virtualGame || {};

  const [activeTab, setActiveTab] = useState<'control' | 'results' | 'players' | 'settings' | 'cast' | 'predictions' | 'notifications' | 'check-ins'>('control');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [weekType, setWeekType] = useState<WeekType>(gameState.weekType);
  const [editingHistory, setEditingHistory] = useState<{ index: number, entry: HistoryEntry } | null>(null);
  const [showAdvanceConfirm, setShowAdvanceConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [confirmingEvent, setConfirmingEvent] = useState<string | null>(null);
  const [showPointsEditor, setShowPointsEditor] = useState(false);
  const [selectedUserForPoints, setSelectedUserForPoints] = useState<UserProfile | null>(null);
  const [editingPointEntryId, setEditingPointEntryId] = useState<string | null>(null);
  const [confirmDeletePointId, setConfirmDeletePointId] = useState<string | null>(null);
  const [editPointForm, setEditPointForm] = useState({ amount: 0, reason: '', week: gameState.currentWeek || 1 });
  const [pointHistoryWeekFilter, setPointHistoryWeekFilter] = useState<string>('all');
  const [pointHistorySortOrder, setPointHistorySortOrder] = useState<'desc' | 'asc'>('desc');
  const [pointHistorySearch, setPointHistorySearch] = useState<string>('');
  const [selectedUserForDetails, setSelectedUserForDetails] = useState<UserProfile | null>(null);
  const [manualPoints, setManualPoints] = useState({ amount: 0, reason: '', week: gameState.currentWeek || 1 });
  const [pointValues, setPointValues] = useState({ ...SCORING, ...(gameState.scoring || {}) });
  const [waitlist, setWaitlist] = useState<{email: string, timestamp: number}[]>([]);
  const [manualPollVoterId, setManualPollVoterId] = useState<string>('');
  const [predictionsSubTab, setPredictionsSubTab] = useState<'custom' | 'user_predictions'>('user_predictions');
  const [resultsFilterMode, setResultsFilterMode] = useState<'all' | 'part1' | 'part2' | 'finale'>('all');
  
  const [resultForm, setResultForm] = useState<Partial<WeeklyPrediction> & { summary: string }>({
      hohId: gameState.weekResults?.hohId || '', 
      hoh2Id: gameState.weekResults?.hoh2Id || '', 
      nominee1Id: gameState.weekResults?.nominee1Id || '', 
      nominee2Id: gameState.weekResults?.nominee2Id || '', 
      nominee3Id: gameState.weekResults?.nominee3Id || '',
      nominee4Id: gameState.weekResults?.nominee4Id || '', 
      nominee5Id: gameState.weekResults?.nominee5Id || '', 
      vetoId: gameState.weekResults?.vetoId || '', 
      veto2Id: gameState.weekResults?.veto2Id || '', 
      renomId: gameState.weekResults?.renomId || '', 
      vetoSavedId: (gameState.weekResults as any)?.vetoSavedId || '',
      replacementId: gameState.weekResults?.replacementId || '',
      renom2Id: gameState.weekResults?.renom2Id || '', 
      vetoSaved2Id: (gameState.weekResults as any)?.vetoSaved2Id || '',
      replacement2Id: gameState.weekResults?.replacement2Id || '',
      evictedId: gameState.weekResults?.evictedId || '',
      evicted2Id: gameState.weekResults?.evicted2Id || '',
      finalPart1Id: gameState.weekResults?.finalPart1Id || '', 
      finalPart2Id: gameState.weekResults?.finalPart2Id || '', 
      finalHohId: gameState.weekResults?.finalHohId || '', 
      seasonWinnerId: gameState.weekResults?.seasonWinnerId || '', 
      summary: ''
  });

  useEffect(() => {
    setWeekType(gameState.weekType);
    setPointValues({ ...SCORING, ...(gameState.scoring || {}) });
  }, [gameState.weekType, gameState.scoring]);

  useEffect(() => {
    fetch('/api/waitlist')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setWaitlist(data);
      })
      .catch(err => console.error("Failed to load waitlist", err));
  }, []);

  const handleTriggerElimination = () => {
      onPatchState({
          eliminationCompUsed: true,
          virtualGame: {
              ...vg,
              hohCompType: 'elimination'
          }
      });
  };

  const onEnd = () => {
      console.log('End Competition clicked, current phase:', vg.phase);
      if (vg.phase === 'hoh_comp') {
          handleEndHohComp();
      } else if (vg.phase === 'veto_comp') {
          handleEndVetoComp();
      } else {
          if (onNotification) onNotification(`Cannot end competition in phase: ${vg.phase}`, 'error');
      }
  };

  const handleEndHohComp = () => {
      let winnerId = activePlayers[0]?.id;
      let coWinnerId = null;
      
      const compType = getCompType(vg.week, false, vg.hohCompType);

      if (compType === 'anonymous_vote') {
          const voteCounts: Record<string, number> = {};
          if (vg.hohVotes) {
              Object.values(vg.hohVotes).forEach(votedId => {
                  voteCounts[votedId] = (voteCounts[votedId] || 0) + 1;
              });
          }
          
          let maxVotes = -1;
          const eligible = activePlayers.filter(p => p.id !== vg.previousHohUserId || activePlayers.length <= 3);
          
          for (const p of eligible) {
              const votes = voteCounts[p.id] || 0;
              if (votes > maxVotes) {
                  maxVotes = votes;
                  winnerId = p.id;
              }
          }

          if (maxVotes === -1) {
              winnerId = eligible[Math.floor(Math.random() * eligible.length)]?.id;
          }
      } else if (vg.twist === 'co_hoh') {
          const sortedPlayers = [...activePlayers]
              .filter(p => p.id !== vg.previousHohUserId || activePlayers.length <= 3)
              .sort((a, b) => {
                  const scoreA = (vg.hohScores || {})[a.id] ?? Infinity;
                  const scoreB = (vg.hohScores || {})[b.id] ?? Infinity;
                  return scoreA - scoreB;
              });
          
          winnerId = sortedPlayers[0]?.id;
          coWinnerId = sortedPlayers[1]?.id || null;
      } else {
          const isPointsBased = ['trivia', 'math', 'memory', 'word', 'spot_difference', 'dark_room', 'pandoras_box', 'falling_objects', 'houseguest_feud', 'pacman', 'match3', 'tantrum', 'memory_tiles', 'among_us', 'pinball', 'bb_pinball', 'otev', 'anonymous_vote', 'mad_quacks'].includes(vg.hohCompType || 'trivia');
          
          if (isPointsBased) {
              let maxScore = -Infinity;
              for (const p of activePlayers) {
                  if (p.id === vg.previousHohUserId && activePlayers.length > 3) continue;
                  const score = (vg.hohScores || {})[p.id];
                  if (score !== undefined && score > maxScore) {
                      maxScore = score;
                      winnerId = p.id;
                  }
              }
              if (maxScore === -Infinity) {
                  const eligible = activePlayers.filter(p => p.id !== vg.previousHohUserId || activePlayers.length <= 3);
                  winnerId = eligible[Math.floor(Math.random() * eligible.length)]?.id;
              }
          } else {
              let minScore = Infinity;
              for (const p of activePlayers) {
                  if (p.id === vg.previousHohUserId && activePlayers.length > 3) continue;
                  const score = (vg.hohScores || {})[p.id];
                  if (score !== undefined && score < minScore) {
                      minScore = score;
                      winnerId = p.id;
                  }
              }
              if (minScore === Infinity) {
                  const eligible = activePlayers.filter(p => p.id !== vg.previousHohUserId || activePlayers.length <= 3);
                  winnerId = eligible[Math.floor(Math.random() * eligible.length)]?.id;
              }
          }
      }

      const winner = activePlayers.find(p => p.id === winnerId);
      const scoresLog = Object.entries(vg.hohScores || {})
          .map(([uid, score]) => {
              const p = activePlayers.find(player => player.id === uid);
              return `${p?.username || uid}: ${formatScore(score, vg.hohCompType || 'trivia')}`;
          })
          .join(', ');

      const newLogEntry: GameLogEntry = {
          id: Math.random().toString(36).substring(2, 9),
          type: 'hoh',
          message: `${winner?.username || winnerId} won the HOH Competition! Scores: ${scoresLog}`,
          timestamp: Date.now()
      };

      onPatchState({
          virtualGame: {
              ...vg,
              hohUserId: winnerId,
              coHohUserId: coWinnerId,
              phase: 'nominations',
              gameLog: [...(vg.gameLog || []), newLogEntry]
          }
      });
      if (onNotification) onNotification(`HOH Competition ended. Winner: ${activePlayers.find(p => p.id === winnerId)?.username || winnerId}`, 'success');
  };

  const handleEndVetoComp = () => {
      let winnerId = activePlayers[0]?.id;
      const isPointsBased = ['trivia', 'math', 'memory', 'word', 'spot_difference', 'dark_room', 'pandoras_box', 'falling_objects', 'houseguest_feud', 'pacman', 'match3', 'tantrum', 'memory_tiles', 'among_us', 'pinball', 'bb_pinball', 'otev', 'anonymous_vote', 'mad_quacks'].includes(vg.vetoCompType || 'trivia');
      
      if (isPointsBased) {
          let maxScore = -Infinity;
          for (const p of activePlayers) {
              if (!(vg.vetoPlayers || []).includes(p.id)) continue;
              const score = (vg.vetoScores || {})[p.id];
              if (score !== undefined && score > maxScore) {
                  maxScore = score;
                  winnerId = p.id;
              }
          }
          if (maxScore === -Infinity) {
              const players = vg.vetoPlayers || activePlayers.map(p => p.id);
              winnerId = players[Math.floor(Math.random() * players.length)];
          }
      } else {
          let minScore = Infinity;
          for (const p of activePlayers) {
              if (!(vg.vetoPlayers || []).includes(p.id)) continue;
              const score = (vg.vetoScores || {})[p.id];
              if (score !== undefined && score < minScore) {
                  minScore = score;
                  winnerId = p.id;
              }
          }
          if (minScore === Infinity) {
              const players = vg.vetoPlayers || activePlayers.map(p => p.id);
              winnerId = players[Math.floor(Math.random() * players.length)];
          }
      }

      const winner = activePlayers.find(p => p.id === winnerId);
      const scoresLog = Object.entries(vg.vetoScores || {})
          .map(([uid, score]) => {
              const p = activePlayers.find(player => player.id === uid);
              return `${p?.username || uid}: ${formatScore(score, vg.vetoCompType || 'trivia')}`;
          })
          .join(', ');

      const newLogEntry: GameLogEntry = {
          id: Math.random().toString(36).substring(2, 9),
          type: 'veto',
          message: `${winner?.username || winnerId} won the Power of Veto! Scores: ${scoresLog}`,
          timestamp: Date.now()
      };

      onPatchState({
          virtualGame: {
              ...vg,
              vetoWinnerId: winnerId,
              phase: 'veto_ceremony',
              gameLog: [...(vg.gameLog || []), newLogEntry]
          }
      });
      if (onNotification) onNotification(`Veto Competition ended. Winner: ${activePlayers.find(p => p.id === winnerId)?.username || winnerId}`, 'success');
  };

  const handleSavePoints = async () => {
      onPatchState({
          scoring: pointValues
      });
      
      const nextGameState = { ...gameState, scoring: pointValues };
      const recalculatedUsers = users.map(u => recalculateUserPoints(u, nextGameState, pointValues));
      
      const bulkUpdates = recalculatedUsers.map(u => ({
          id: u.id,
          lifetimePoints: u.lifetimePoints,
          pointsHistory: u.pointsHistory
      }));
      
      try {
          const res = await fetch('/api/users/bulk', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(bulkUpdates)
          });
          if (!res.ok) throw new Error("Failed to sync points on scoring update");
          
          setShowPointsEditor(false);
          if (onNotification) onNotification("Scoring configuration updated and points recalculated for all users!", 'success');
      } catch (err) {
          console.error("Scoring update sync failed:", err);
          if (onNotification) onNotification("Error recalculating points.", 'error');
      }
  };

  const handleGenerateMockUsers = async () => {
    if (onGenerateMockUsers) {
        onGenerateMockUsers();
    }
  };

  const handleResetWeek = async () => {
      if (!users) return;

      const published = gameState.publishedEvents || [];
      if (published.length === 0) {
          onNotification?.("No published events to reset.", "error");
          return;
      }

      // Revert houseguest stats/wins
      let updatedHouseguests = [...gameState.houseguests];
      published.forEach(eventKey => {
          const winnerId = gameState.weekResults?.[eventKey + 'Id'];
          if (winnerId && typeof winnerId === 'string') {
              updatedHouseguests = updatedHouseguests.map(hg => {
                  if (hg.id === winnerId) {
                      let newHg = { ...hg };
                      if (eventKey.startsWith('hoh')) newHg.hohWins = Math.max(0, (newHg.hohWins || 0) - 1);
                      if (eventKey.startsWith('veto')) newHg.vetoWins = Math.max(0, (newHg.vetoWins || 0) - 1);
                      if (eventKey === 'evicted') newHg.status = 'active';
                      return newHg;
                  }
                  return hg;
              });
          }
      });

      // Update local state patch first
      onPatchState({
          houseguests: updatedHouseguests,
          publishedEvents: [],
          weekResults: {}
      });

      // Recalculate users under clean mock state
      const nextGameState = {
          ...gameState,
          houseguests: updatedHouseguests,
          publishedEvents: [],
          weekResults: {}
      };

      const scoring = { ...SCORING, ...(gameState.scoring || {}) };
      const recalculatedUsers = users.map(u => recalculateUserPoints(u, nextGameState, scoring));

      const bulkUpdates = recalculatedUsers.map(u => ({
          id: u.id,
          lifetimePoints: u.lifetimePoints,
          pointsHistory: u.pointsHistory
      }));

      try {
          const res = await fetch('/api/users/bulk', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(bulkUpdates)
          });
          if (!res.ok) throw new Error("Wipe server sync failed");
          
          setShowResetConfirm(false);
          onNotification?.("Week results and points have been reset correctly.", "success");
      } catch (err) {
          console.error("Wipe sync error:", err);
          setShowResetConfirm(false);
          onNotification?.("Reset state, but failed to sync points to server. Use Sync Points to reconcile.", "error");
      }
  };

  const handleRevertWeek = async () => {
      if (gameState.currentWeek <= 1 && (!gameState.history || gameState.history.length === 0)) {
          if (onNotification) onNotification("Already at the start of the game. Nothing to revert.", "error");
          return;
      }
      
      const confirmRevert = window.confirm("Are you sure you want to revert to the previous week?\\n\\nThis will wipe the points and results given to players for the current week, and reset the state back to exactly before the last week advance.");
      if (!confirmRevert) return;
      
      let nextWeek = gameState.currentWeek - 1;
      let nextHistory = [...(gameState.history || [])];
      
      let restoredResults = {};
      let updatedHouseguests = [...gameState.houseguests];
      
      const lastHistoryEntry = nextHistory.pop(); 
      if (lastHistoryEntry) {
          nextWeek = lastHistoryEntry.week;
          restoredResults = {
              hohId: lastHistoryEntry.hohId,
              hoh2Id: lastHistoryEntry.hoh2Id,
              vetoId: lastHistoryEntry.vetoId,
              veto2Id: lastHistoryEntry.veto2Id,
              nominee1Id: lastHistoryEntry.nominee1Id,
              nominee2Id: lastHistoryEntry.nominee2Id,
              nominee3Id: lastHistoryEntry.nominee3Id,
              nominee4Id: lastHistoryEntry.nominee4Id,
              nominee5Id: lastHistoryEntry.nominee5Id,
              renomId: lastHistoryEntry.renomId,
              replacementId: lastHistoryEntry.replacementId,
              renom2Id: lastHistoryEntry.renom2Id,
              replacement2Id: lastHistoryEntry.replacement2Id,
              evictedId: lastHistoryEntry.evictedId,
              evicted2Id: lastHistoryEntry.evicted2Id,
              finalPart1Id: lastHistoryEntry.finalPart1Id,
              finalPart2Id: lastHistoryEntry.finalPart2Id,
              finalHohId: lastHistoryEntry.finalHohId,
              seasonWinnerId: lastHistoryEntry.seasonWinnerId,
          };
          
          updatedHouseguests = updatedHouseguests.map(hg => {
              if (lastHistoryEntry.evictedId === hg.id || lastHistoryEntry.evicted2Id === hg.id || lastHistoryEntry.seasonWinnerId === hg.id) {
                  return { ...hg, status: 'active' as any };
              }
              return hg;
          });
      }

      const nextVirtualGame = {
          ...(gameState.virtualGame || {}),
          week: nextWeek,
          evictedUserIds: (gameState.virtualGame?.evictedUserIds || []).filter(id => 
             id !== lastHistoryEntry?.evictedId && id !== lastHistoryEntry?.evicted2Id
          ),
          activePlayers: (users || []).filter(u => u.role !== 'admin').map(u => u.id).filter(id => 
              !(gameState.virtualGame?.evictedUserIds || []).filter(eid => 
                 eid !== lastHistoryEntry?.evictedId && eid !== lastHistoryEntry?.evicted2Id
              ).includes(id)
          )
      };

      onPatchState({
          currentWeek: nextWeek,
          currentPart: 1,
          history: nextHistory,
          houseguests: updatedHouseguests,
          publishedEvents: [], // Make sure it's fully reversible by wiping published events of the restored week.
          weekResults: restoredResults,
          virtualGame: nextVirtualGame as any
      });

      const nextGameState = {
          ...gameState,
          currentWeek: nextWeek,
          currentPart: 1,
          history: nextHistory,
          houseguests: updatedHouseguests,
          publishedEvents: [],
          weekResults: restoredResults
      };
      
      const scoring = { ...SCORING, ...(gameState.scoring || {}) };
      const recalculatedUsers = users.map(u => recalculateUserPoints(u, nextGameState, scoring));

      const bulkUpdates = recalculatedUsers.map(u => ({
          id: u.id,
          lifetimePoints: u.lifetimePoints,
          pointsHistory: u.pointsHistory
      }));

      try {
          const res = await fetch('/api/users/bulk', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(bulkUpdates)
          });
          if (!res.ok) throw new Error("Revert server sync failed");
          if (onNotification) onNotification("Successfully reverted to the previous week.", "success");
      } catch (err) {
          console.error("Revert week points sync failed:", err);
          if (onNotification) onNotification("Reverted week, but failed to sync points to server.", "error");
      }
  };

  const handleDeleteWeek = async (weekNumber: number) => {
      const confirmDelete = window.confirm(
          `⚠️ CRITICAL ACTION ⚠️\n\nAre you sure you want to permanently delete Week ${weekNumber} from historical records?\n\nThis will:\n1. Delete the history record of Week ${weekNumber} permanently.\n2. Automatically recalculate and sync ALL players' points history.\n3. Reverse houseguest statuses and competition wins gained in Week ${weekNumber}.\n\nThis cannot be undone. Proceed?`
      );
      if (!confirmDelete) return;

      setIsSyncing(true);
      try {
          // 1. Remove from history
          const nextHistory = (gameState.history || []).filter(entry => entry.week !== weekNumber);

          // 2. Completely rebuild houseguest stats from history to fix any desyncs
          let updatedHouseguests = [...gameState.houseguests].map(hg => ({
              ...hg,
              hohWins: 0,
              vetoWins: 0,
              status: 'active' as any
          }));

          const historicalEvents = [...nextHistory].sort((a, b) => {
              if (a.week !== b.week) return a.week - b.week;
              return (a.part || 1) - (b.part || 1);
          });

          historicalEvents.forEach(event => {
              if (event.hohId) { const h = updatedHouseguests.find(h => h.id === event.hohId); if (h) h.hohWins++; }
              if (event.hoh2Id) { const h = updatedHouseguests.find(h => h.id === event.hoh2Id); if (h) h.hohWins++; }
              if (event.vetoId) { const h = updatedHouseguests.find(h => h.id === event.vetoId); if (h) h.vetoWins++; }
              if (event.veto2Id) { const h = updatedHouseguests.find(h => h.id === event.veto2Id); if (h) h.vetoWins++; }
              if (event.evictedId) {
                  const h = updatedHouseguests.find(h => h.id === event.evictedId);
                  if (h) {
                      const activeCount = updatedHouseguests.filter(x => x.status === 'active').length;
                      h.status = activeCount <= 10 ? 'jury' : 'evicted';
                  }
              }
          });

          // 3. Update the game state (we also decrement currentWeek if we deleted the latest week)
          let nextWeek = gameState.currentWeek;
          if (weekNumber === gameState.currentWeek - 1 && nextWeek > 1) {
              nextWeek = weekNumber;
          }

          onPatchState({
              history: nextHistory,
              houseguests: updatedHouseguests,
              currentWeek: nextWeek
          });

          // 4. Complete recalculation of points history and totals for all users
          const nextGameState = {
              ...gameState,
              history: nextHistory,
              houseguests: updatedHouseguests,
              currentWeek: nextWeek
          };
          const scoring = { ...SCORING, ...(gameState.scoring || {}) };
          const recalculatedUsers = users.map(u => recalculateUserPoints(u, nextGameState, scoring));

          const bulkUpdates = recalculatedUsers.map(u => ({
              id: u.id,
              lifetimePoints: u.lifetimePoints,
              pointsHistory: u.pointsHistory
          }));

          const res = await fetch('/api/users/bulk', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(bulkUpdates)
          });
          if (!res.ok) throw new Error("Server bulk save failed during week deletion sync");

          onNotification?.(`Week ${weekNumber} has been successfully deleted from history. Player points synced.`, "success");
          if (onRefreshUsers) onRefreshUsers();
      } catch (error) {
          console.error("Delete week error:", error);
          onNotification?.("Failed to delete week and sync points.", "error");
      } finally {
          setIsSyncing(false);
      }
  };

  const handleRecalculateWeek = () => {
      setIsRecalculating(true);
      try {
          const events = gameState.publishedEvents || [];
          if (events.length === 0) {
              onNotification?.("No published events to recalculate.", "error");
              return;
          }

          const allUpdates: Record<string, { amount: number, reason: string, week?: number }[]> = {};
          
          events.forEach(eventKey => {
              const winnerId = gameState.weekResults?.[eventKey + 'Id'];
              if (winnerId && typeof winnerId === 'string') {
                  const getLabel = (key: string) => {
                      if (key === 'hoh') return 'HOH';
                      if (key === 'hoh2') return 'Co-HOH';
                      if (key === 'nominee1') return 'Nominee 1';
                      if (key === 'nominee2') return 'Nominee 2';
                      if (key === 'nominee3') return 'Nominee 3';
                      if (key === 'veto') return 'Veto Winner';
                      if (key === 'veto2') return 'Veto Winner 2';
                      if (key === 'renom') return 'POV Used?';
                      if (key === 'evicted') return 'Evicted';
                      return key.toUpperCase();
                  };
                  awardPoints(eventKey, getLabel(eventKey), winnerId, false, allUpdates);
              }
          });

          if (Object.keys(allUpdates).length > 0) {
              onAwardPoints?.(allUpdates);
          }

          onNotification?.("Week points re-awarded. Use 'Sync All Totals' if needed.", "success");
      } catch (error) {
          console.error("Recalculate error:", error);
          onNotification?.("Failed to recalculate points.", "error");
      } finally {
          setIsRecalculating(false);
      }
  };

  const handleSyncAllPoints = async () => {
      if (!users || !onUpdateUser) return;
      setIsSyncing(true);
      
      try {
          // 1. Completely rebuild houseguest stats from history to fix any desyncs
          let updatedHouseguests = [...gameState.houseguests].map(hg => ({
              ...hg,
              hohWins: 0,
              vetoWins: 0,
              status: 'active' as any
          }));

          const historicalEvents = [...(gameState.history || [])].sort((a, b) => {
              if (a.week !== b.week) return a.week - b.week;
              return (a.part || 1) - (b.part || 1);
          });

          historicalEvents.forEach(event => {
              if (event.hohId) { const h = updatedHouseguests.find(h => h.id === event.hohId); if (h) h.hohWins++; }
              if (event.hoh2Id) { const h = updatedHouseguests.find(h => h.id === event.hoh2Id); if (h) h.hohWins++; }
              if (event.vetoId) { const h = updatedHouseguests.find(h => h.id === event.vetoId); if (h) h.vetoWins++; }
              if (event.veto2Id) { const h = updatedHouseguests.find(h => h.id === event.veto2Id); if (h) h.vetoWins++; }
              if (event.evictedId) {
                  const h = updatedHouseguests.find(h => h.id === event.evictedId);
                  if (h) {
                      const activeCount = updatedHouseguests.filter(x => x.status === 'active').length;
                      h.status = activeCount <= 10 ? 'jury' : 'evicted';
                  }
              }
              if (event.seasonWinnerId) {
                  const h = updatedHouseguests.find(h => h.id === event.seasonWinnerId);
                  if (h) h.status = 'winner';
              }
          });

          // Also include any currently published events in the active week
          const currentEvents = gameState.weekResults || {};
          const pub = gameState.publishedEvents || [];
          if (pub.includes('hoh') && currentEvents.hohId) { const h = updatedHouseguests.find(h => h.id === currentEvents.hohId); if (h) h.hohWins++; }
          if (pub.includes('hoh2') && currentEvents.hoh2Id) { const h = updatedHouseguests.find(h => h.id === currentEvents.hoh2Id); if (h) h.hohWins++; }
          if (pub.includes('veto') && currentEvents.vetoId) { const h = updatedHouseguests.find(h => h.id === currentEvents.vetoId); if (h) h.vetoWins++; }
          if (pub.includes('veto2') && currentEvents.veto2Id) { const h = updatedHouseguests.find(h => h.id === currentEvents.veto2Id); if (h) h.vetoWins++; }
          if (pub.includes('evicted') && currentEvents.evictedId) {
              const h = updatedHouseguests.find(h => h.id === currentEvents.evictedId);
              if (h) {
                  const activeCount = updatedHouseguests.filter(x => x.status === 'active').length;
                  h.status = activeCount <= 10 ? 'jury' : 'evicted';
              }
          }
          if (pub.includes('seasonWinner') && currentEvents.seasonWinnerId) {
              const h = updatedHouseguests.find(h => h.id === currentEvents.seasonWinnerId);
              if (h) h.status = 'winner';
          }

          onPatchState({ houseguests: updatedHouseguests });

          // 2. Complete recalculation of points history and totals for all users using the deterministic engine!
          const nextGameState = {
              ...gameState,
              houseguests: updatedHouseguests
          };
          const scoring = { ...SCORING, ...(gameState.scoring || {}) };
          const recalculatedUsers = users.map(u => recalculateUserPoints(u, nextGameState, scoring));

          const bulkUpdates = recalculatedUsers.map(u => ({
              id: u.id,
              lifetimePoints: u.lifetimePoints,
              pointsHistory: u.pointsHistory
          }));

          const res = await fetch('/api/users/bulk', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(bulkUpdates)
          });
          if (!res.ok) throw new Error("Server bulk save failed on points synchronization");

          onNotification?.("Status and Point synchronization complete.", "success");
      } catch (error) {
          console.error("Sync error:", error);
          onNotification?.("Failed to sync some users.", "error");
      } finally {
          setIsSyncing(false);
      }
  };

  const handleAddManualPoints = () => {
      if (!selectedUserForPoints || !onAwardPoints) return;
      const amount = manualPoints.amount;
      if (amount === 0) return;

      onAwardPoints({
          [selectedUserForPoints.id]: [{
              amount,
              reason: manualPoints.reason || 'Admin Adjustment',
              week: manualPoints.week
          }]
      });

      setManualPoints({ amount: 0, reason: '', week: gameState.currentWeek || 1 });
      if (onNotification) onNotification("Points adjustment applied!", 'success');
  };

  const handleEditPointEntry = (entryId: string) => {
      if (!selectedUserForPoints || !onUpdateUser) return;
      const currentUser = users?.find(u => u.id === selectedUserForPoints.id) || selectedUserForPoints;
      
      const updatedHistory = (currentUser.pointsHistory || []).map(entry => {
          if (entry.id === entryId) {
              return { 
                  ...entry, 
                  amount: editPointForm.amount, 
                  reason: editPointForm.reason,
                  week: editPointForm.week
              };
          }
          return entry;
      });

      const newTotal = updatedHistory.reduce((sum, e) => sum + e.amount, 0);

      onUpdateUser(selectedUserForPoints.id, {
          pointsHistory: updatedHistory,
          lifetimePoints: newTotal
      });

      setEditingPointEntryId(null);
      if (onNotification) onNotification("Point entry updated!", 'success');
  };

  const handleDeletePointEntry = (entryId: string) => {
      if (!selectedUserForPoints || !onUpdateUser) return;
      const currentUser = users?.find(u => u.id === selectedUserForPoints.id) || selectedUserForPoints;
      
      const originalEntry = (currentUser.pointsHistory || []).find(entry => entry.id === entryId);
      const updatedHistory = (currentUser.pointsHistory || []).filter(entry => entry.id !== entryId);
      const newTotal = updatedHistory.reduce((sum, e) => sum + e.amount, 0);

      const cleanedEntryId = entryId.replace(/-0\.\d+$/, '');
      const isAuto = originalEntry ? isProgrammaticEntry(originalEntry) : entryId.startsWith('ph-auto-');
      const deletedIds = [...(currentUser.deletedPointEntryIds || [])];
      
      if (isAuto) {
          if (!deletedIds.includes(cleanedEntryId)) {
              deletedIds.push(cleanedEntryId);
          }
          if (originalEntry?.reason && !deletedIds.includes(`reason:${originalEntry.reason}`)) {
              deletedIds.push(`reason:${originalEntry.reason}`);
          }
      }

      onUpdateUser(selectedUserForPoints.id, {
          pointsHistory: updatedHistory,
          lifetimePoints: newTotal,
          deletedPointEntryIds: deletedIds
      });

      if (onNotification) onNotification("Point entry deleted!", 'success');
  };

  const awardPoints = (eventKey: string, label: string, winnerId: string, isRemoval: boolean = false, accumulatedUpdates?: Record<string, { amount: number, reason: string, week?: number }[]>) => {
      if (!onAwardPoints || !users || !winnerId || eventKey === 'replacement') return;

      const updates: Record<string, { amount: number, reason: string, week?: number }[]> = accumulatedUpdates || {};
      const scoring = pointValues; 
      const weekKey = `w${gameState.currentWeek}-p${gameState.currentPart}`;
      
      const getScoreKey = (key: string) => {
          if (key.startsWith('hoh')) return 'PREDICT_HOH';
          if (key.startsWith('veto')) return 'PREDICT_VETO';
          if (key.startsWith('nominee')) return 'PREDICT_NOMINEE';
          if (key === 'renom') return 'PREDICT_RENOM';
          if (key === 'evicted') return 'PREDICT_EVICTION';
          if (key === 'finalPart1') return 'PREDICT_FINALE_PART_1';
          if (key === 'finalPart2') return 'PREDICT_FINALE_PART_2';
          if (key === 'finalHoh') return 'PREDICT_FINAL_HOH';
          if (key === 'seasonWinner') return 'PREDICT_SEASON_WINNER';
          return 'PREDICT_HOH';
      };

      const scoreKey = getScoreKey(eventKey);
      
      // Prediction Points
      const baseAmount = (scoring as any)[scoreKey] || 0;
      
      // Alliance Points
      let allianceScoreKey: string | null = null;
      if (eventKey.startsWith('hoh')) allianceScoreKey = 'HOH_WIN';
      else if (eventKey.startsWith('veto')) allianceScoreKey = 'VETO_WIN';
      else if (eventKey === 'finalPart1') allianceScoreKey = 'FINALE_PART_1_WIN';
      else if (eventKey === 'finalPart2') allianceScoreKey = 'FINALE_PART_2_WIN';
      else if (eventKey === 'finalHoh') allianceScoreKey = 'FINAL_HOH_WIN';
      else if (eventKey === 'seasonWinner') allianceScoreKey = 'WINNER';
      
      const allianceAmount = allianceScoreKey ? ((scoring as any)[allianceScoreKey] || 0) : 0;
      const winnerName = gameState.houseguests.find(h => h.id === winnerId)?.name || 'Houseguest';

      users.forEach((u: UserProfile) => {
          const prediction = u.weeklyPredictions?.[weekKey];
          const alliance = [...(u.draftedTeamIds || []), u.winnerPickId].filter(Boolean) as string[];
          
          // 1. Check Prediction
          let isCorrectPrediction = false;
          if (prediction) {
              if (eventKey === 'hoh') isCorrectPrediction = prediction.hohId === winnerId;
              else if (eventKey === 'hoh2') isCorrectPrediction = prediction.hoh2Id === winnerId;
              else if (eventKey === 'veto') isCorrectPrediction = prediction.vetoId === winnerId;
              else if (eventKey === 'veto2') isCorrectPrediction = prediction.veto2Id === winnerId;
              else if (eventKey === 'renom') isCorrectPrediction = prediction.renomId === winnerId;
              else if (eventKey === 'renom2') isCorrectPrediction = prediction.renom2Id === winnerId;
              else if (eventKey === 'evicted') isCorrectPrediction = prediction.evictedId === winnerId;
              else if (eventKey === 'evicted2') isCorrectPrediction = prediction.evicted2Id === winnerId;
              else if (eventKey === 'finalPart1') isCorrectPrediction = prediction.finalPart1Id === winnerId;
              else if (eventKey === 'finalPart2') isCorrectPrediction = prediction.finalPart2Id === winnerId;
              else if (eventKey === 'finalHoh') isCorrectPrediction = prediction.finalHohId === winnerId;
              else if (eventKey === 'seasonWinner') isCorrectPrediction = prediction.seasonWinnerId === winnerId;
              else if (eventKey === 'nominee4' || eventKey === 'nominee5') {
                  const deNoms = [prediction.nominee4Id, prediction.nominee5Id].filter(Boolean);
                  isCorrectPrediction = deNoms.includes(winnerId);
              }
              else if (eventKey.startsWith('nominee')) {
                  isCorrectPrediction = [prediction.nominee1Id, prediction.nominee2Id, (prediction as any).nominee3Id].includes(winnerId);
              }
          }

          const userUpdates: { amount: number, reason: string, week?: number }[] = [];

          if (isCorrectPrediction && baseAmount > 0) {
              const isDeSlot = eventKey === 'nominee4' || eventKey === 'nominee5' || eventKey === 'renom2' || eventKey === 'evicted2' || 
                  ((eventKey === 'hoh2' || eventKey === 'veto2') && gameState.weekType === 'double_eviction');
              const predictionMultiplier = isDeSlot ? 2 : 1;
              const finalPredictionAmount = baseAmount * predictionMultiplier;

              userUpdates.push({
                  amount: isRemoval ? -finalPredictionAmount : finalPredictionAmount,
                  reason: `${isRemoval ? 'Correction' : 'Correct'} Prediction: ${label}${isDeSlot ? ' (2x Points)' : ''} (Week ${gameState.currentWeek})`,
                  week: gameState.currentWeek
              });
          }

          // 2. Check Alliance Bonus
          if (alliance.includes(winnerId) && allianceAmount > 0) {
              const isOnSlop = u.slopPicks?.[gameState.currentWeek] === winnerId;
              const activeDoubleDownWeek = gameState.doubleDownWeek ?? gameState.currentWeek;
              const isDoubleDown = (eventKey.startsWith('hoh') || eventKey.startsWith('veto')) && 
                (u.doubleDownPicks?.[activeDoubleDownWeek] === winnerId || u.doubleDownPicks?.[String(activeDoubleDownWeek)] === winnerId);
              
              const multiplier = isDoubleDown ? 2 : (isOnSlop ? 3 : 1);
              const finalAmount = (isRemoval ? -allianceAmount : allianceAmount) * multiplier;

              userUpdates.push({
                  amount: finalAmount,
                  reason: isDoubleDown 
                    ? `${isRemoval ? 'Correction' : 'Double Double X2 Boost'}: ${label} Win (${winnerName}) (Week ${gameState.currentWeek})`
                    : `${isRemoval ? 'Correction' : 'Alliance Bonus'}: ${label} Win (${winnerName}) ${isOnSlop ? '[SLOP 3x] ' : ''}(Week ${gameState.currentWeek})`,
                  week: gameState.currentWeek
              });
          }

          // 3. Slop Penalty
          const isOnSlop = u.slopPicks?.[gameState.currentWeek] === winnerId;
          const isNomination = eventKey.startsWith('nominee') || eventKey.startsWith('renom');
          const isEviction = eventKey.startsWith('evicted');

          if (isOnSlop && !isRemoval) {
              if (isNomination) {
                  userUpdates.push({
                      amount: -30,
                      reason: `Slop Penalty: HG Nominated (${winnerName}) (Week ${gameState.currentWeek})`,
                      week: gameState.currentWeek
                  });
              } else if (isEviction) {
                  userUpdates.push({
                      amount: -50,
                      reason: `Slop Penalty: HG Evicted (${winnerName}) (Week ${gameState.currentWeek})`,
                      week: gameState.currentWeek
                  });
              }
          } else if (isOnSlop && isRemoval) {
              if (isNomination) {
                  userUpdates.push({
                      amount: 30,
                      reason: `Slop Penalty Reverted: HG Nominated (${winnerName}) (Week ${gameState.currentWeek})`,
                      week: gameState.currentWeek
                  });
              } else if (isEviction) {
                  userUpdates.push({
                      amount: 50,
                      reason: `Slop Penalty Reverted: HG Evicted (${winnerName}) (Week ${gameState.currentWeek})`,
                      week: gameState.currentWeek
                  });
              }
          }

          if (userUpdates.length > 0) {
              if (!updates[u.id]) updates[u.id] = [];
              updates[u.id].push(...userUpdates);
          }
      });

      if (!accumulatedUpdates && Object.keys(updates).length > 0) {
          onAwardPoints(updates);
      }
  };

  const handlePublishEvent = (eventKey: string) => {
      const currentPublished = gameState.publishedEvents || [];
      const isAlreadyPublished = currentPublished.includes(eventKey);
      const oldWinnerId = gameState.weekResults?.[eventKey + 'Id'];
      const newWinnerId = resultForm[(eventKey + 'Id') as keyof typeof resultForm];

      const getLabel = (key: string) => {
          if (key === 'hoh') return 'HOH';
          if (key === 'hoh2') return 'Co-HOH';
          if (key === 'nominee1') return 'Nominee 1';
          if (key === 'nominee2') return 'Nominee 2';
          if (key === 'nominee3') return 'Nominee 3';
          if (key === 'veto') return 'Veto Winner';
          if (key === 'veto2') return 'Veto Winner 2';
          if (key === 'renom') return 'POV Used?';
          if (key === 'vetoSaved') return 'Saved by Veto';
          if (key === 'replacement') return 'Replacement Nom';
          if (key === 'renom2') return 'DE POV Used?';
          if (key === 'vetoSaved2') return 'DE Saved by Veto';
          if (key === 'replacement2') return 'DE Replacement Nom';
          if (key === 'evicted') return 'Evicted';
          if (key === 'finalPart1') return 'Finale Part 1 Winner';
          if (key === 'finalPart2') return 'Finale Part 2 Winner';
          if (key === 'finalHoh') return 'Final HOH Winner';
          if (key === 'seasonWinner') return 'Season Winner';
          return key.toUpperCase();
      };

      const label = getLabel(eventKey);

      const allUpdates: Record<string, { amount: number, reason: string, week?: number }[]> = {};

      // Handle point adjustments
      // If we are updating an already published event, we MUST reverse the old points first
      if (isAlreadyPublished && oldWinnerId && typeof oldWinnerId === 'string' && oldWinnerId !== newWinnerId) {
          awardPoints(eventKey, label, oldWinnerId, true, allUpdates); // Remove points for old winner
      }
      
      // Award points for new winner if it's the first time OR if the winner changed
      if (newWinnerId && typeof newWinnerId === 'string' && (!isAlreadyPublished || oldWinnerId !== newWinnerId)) {
          awardPoints(eventKey, label, newWinnerId, false, allUpdates); // Add points for new winner
      }

      if (Object.keys(allUpdates).length > 0) {
          onAwardPoints?.(allUpdates);
      }

      const updatedHouseguests = gameState.houseguests.map((hg: any) => {
          let newHg = { ...hg };
          // If updating, remove win or previous status from old winner
          if (isAlreadyPublished && hg.id === oldWinnerId) {
              if (eventKey.startsWith('hoh')) newHg.hohWins = Math.max(0, (newHg.hohWins || 0) - 1);
              if (eventKey.startsWith('veto')) newHg.vetoWins = Math.max(0, (newHg.vetoWins || 0) - 1);
              if (eventKey === 'seasonWinner') newHg.status = 'active';
              if (eventKey === 'evicted' || eventKey === 'evicted2') newHg.status = 'active';
          }
          // Add win or new status to new winner
          if (hg.id === newWinnerId) {
              if (eventKey.startsWith('hoh')) newHg.hohWins = (newHg.hohWins || 0) + 1;
              if (eventKey.startsWith('veto')) newHg.vetoWins = (newHg.vetoWins || 0) + 1;
              if (eventKey === 'seasonWinner') newHg.status = 'winner';
              if (eventKey === 'evicted' || eventKey === 'evicted2') {
                  const activeCount = gameState.houseguests.filter((h: any) => h.status === 'active').length;
                  newHg.status = activeCount <= 10 ? 'jury' : 'evicted';
              }
          }
          return newHg;
      });

      onPatchState({
          publishedEvents: isAlreadyPublished ? currentPublished : [...currentPublished, eventKey],
          houseguests: updatedHouseguests,
          weekResults: {
              ...gameState.weekResults,
              [eventKey + 'Id']: newWinnerId
          }
      });
      if (onNotification) onNotification(`${eventKey.toUpperCase()} ${isAlreadyPublished ? 'updated' : 'published'}!`, 'success');
      setConfirmingEvent(null);
  };

  const handleAdvanceWeek = async () => {
      // Logic to advance week
      const newHistoryEntry: HistoryEntry = {
          week: gameState.currentWeek,
          part: gameState.currentPart,
          hohId: resultForm.hohId || '',
          hoh2Id: resultForm.hoh2Id || '',
          nominee1Id: resultForm.nominee1Id || '',
          nominee2Id: resultForm.nominee2Id || '',
          nominee3Id: resultForm.nominee3Id || '',
          nominee4Id: resultForm.nominee4Id || '',
          nominee5Id: resultForm.nominee5Id || '',
          vetoId: resultForm.vetoId || '',
          veto2Id: resultForm.veto2Id || '',
          renomId: resultForm.renomId || '',
          vetoSavedId: resultForm.vetoSavedId || '',
          replacementId: resultForm.replacementId || '',
          renom2Id: resultForm.renom2Id || '',
          vetoSaved2Id: resultForm.vetoSaved2Id || '',
          replacement2Id: resultForm.replacement2Id || '',
          evictedId: resultForm.evictedId || '',
          evicted2Id: resultForm.evicted2Id || '',
          finalPart1Id: resultForm.finalPart1Id || '',
          finalPart2Id: resultForm.finalPart2Id || '',
          finalHohId: resultForm.finalHohId || '',
          seasonWinnerId: resultForm.seasonWinnerId || '',
          summary: resultForm.summary || `Week ${gameState.currentWeek} concluded.`,
          weekType: gameState.weekType
      };

      const updatedHouseguests = gameState.houseguests.map(hg => {
          // If the evicted ID matches a houseguest (for manual or custom simulation)
          if (hg.id === resultForm.evictedId || hg.id === resultForm.evicted2Id) {
              return { ...hg, status: gameState.houseguests.filter(h => h.status === 'active').length <= 10 ? 'jury' : 'evicted' as any };
          }
          if (resultForm.seasonWinnerId && hg.id === resultForm.seasonWinnerId) {
              return { ...hg, status: 'winner' as any };
          }
          return hg;
      });

      const newEvictedUserIds = [...(vg.evictedUserIds || [])];
      if (resultForm.evictedId && !newEvictedUserIds.includes(resultForm.evictedId)) {
          newEvictedUserIds.push(resultForm.evictedId);
      }

      const newActivePlayers = (activePlayers || []).filter(p => p.id !== resultForm.evictedId).map(p => p.id);

      const nextHistory = [...(gameState.history || []), newHistoryEntry];

      onPatchState({
          currentWeek: gameState.currentWeek + 1,
          currentPart: 1,
          history: nextHistory,
          houseguests: updatedHouseguests,
          publishedEvents: [],
          weekResults: {},
          weekType: 'standard',
          customPredictions: {},
          virtualGame: {
              ...vg,
              week: gameState.currentWeek + 1,
              phase: 'hoh_comp',
              activePlayers: newActivePlayers,
              evictedUserIds: newEvictedUserIds,
              previousHohUserId: resultForm.hohId,
              hohUserId: null,
              coHohUserId: null,
              nomineeIds: [],
              vetoWinnerId: null,
              vetoPlayers: [],
              hohScores: {},
              vetoScores: {},
              votes: {},
              twist: undefined,
              twistDescription: undefined
          }
      });

      // Recalculate users deterministically under the advanced game state
      const nextGameState = {
          ...gameState,
          currentWeek: gameState.currentWeek + 1,
          currentPart: 1,
          history: nextHistory,
          houseguests: updatedHouseguests,
          publishedEvents: [],
          weekResults: {},
          customPredictions: {}
      };

      const scoring = { ...SCORING, ...(gameState.scoring || {}) };
      const recalculatedUsers = users.map(u => recalculateUserPoints(u, nextGameState, scoring));

      const bulkUpdates = recalculatedUsers.map(u => ({
          id: u.id,
          lifetimePoints: u.lifetimePoints,
          pointsHistory: u.pointsHistory
      }));

      try {
          const res = await fetch('/api/users/bulk', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(bulkUpdates)
          });
          if (!res.ok) throw new Error("Advance server sync failed");
      } catch (err) {
          console.error("Advance week points sync failed:", err);
      }

      setShowAdvanceConfirm(false);
      if (onNotification) onNotification(`Advanced to Week ${gameState.currentWeek + 1}`, 'success');
  };

  const menuItems = [
      { id: 'control', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'check-ins', label: 'Check-Ins', icon: Trophy },
      { id: 'results', label: 'Week Entry', icon: Trophy },
      { id: 'cast', label: 'Cast Manager', icon: Star },
      { id: 'players', label: 'User Management', icon: Users },
      { id: 'predictions', label: 'Twists & Preds', icon: Zap },
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'settings', label: 'Platform config', icon: Settings },
  ];

  const SidebarItem = ({ item }: { item: typeof menuItems[0] }) => (
    <button
        onClick={() => {
            setActiveTab(item.id as any);
            setIsMobileMenuOpen(false);
        }}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all group ${
            activeTab === item.id 
                ? 'bg-emerald-500 text-zinc-950 shadow-[0_0_20px_rgba(16,185,129,0.2)]' 
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'
        }`}
    >
        <item.icon size={20} className={activeTab === item.id ? 'text-zinc-950' : 'text-zinc-500 group-hover:text-emerald-500 transition-colors'} />
        <span className="flex-1 text-left">{item.label}</span>
        {activeTab === item.id && <ChevronRight size={16} />}
    </button>
  );

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-300 font-sans selection:bg-emerald-500/30">
        {/* Desktop Sidebar */}
        <aside className={`hidden lg:flex flex-col w-72 bg-zinc-900 border-r border-zinc-800 transition-all duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full w-0'}`}>
            <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500 rounded-lg">
                        <Tv className="text-zinc-950" size={20} />
                    </div>
                    <span className="text-xl font-black text-white tracking-tighter uppercase italic">Control Panel</span>
                </div>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto no-scrollbar">
                <div className="px-4 py-2">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">Main Menu</span>
                </div>
                {menuItems.map(item => <SidebarItem key={item.id} item={item} />)}
            </nav>

            <div className="p-4 border-t border-zinc-800 space-y-3">
                <div className="bg-zinc-950/50 p-4 rounded-2xl border border-zinc-800">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">System Live</span>
                    </div>
                    <p className="text-[10px] font-bold text-zinc-600">Week {gameState.currentWeek} • Season 1</p>
                </div>
                <button 
                    onClick={onResetGame}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-red-500 hover:bg-red-500/10 font-bold text-xs uppercase tracking-widest border border-transparent hover:border-red-500/30 transition-all"
                >
                    <Skull size={16} /> Reset Season
                </button>
            </div>
        </aside>

        {/* Mobile Header / Nav */}
        <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-zinc-900/95 backdrop-blur-xl border-b border-zinc-800 px-4 py-3 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
                <div className="p-1.5 bg-emerald-500 rounded-lg">
                    <Tv className="text-zinc-950" size={18} />
                </div>
                <div className="flex flex-col">
                    <span className="text-sm font-black text-white tracking-tighter uppercase italic leading-none">Control Panel</span>
                    <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest leading-none mt-1">
                        {menuItems.find(m => m.id === activeTab)?.label || 'Admin'}
                    </span>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <button 
                    onClick={handleSyncAllPoints}
                    disabled={isSyncing}
                    className="p-2 bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
                    title="Sync Points"
                >
                    <History size={20} className={isSyncing ? 'animate-spin text-emerald-400' : ''} />
                </button>
                <button 
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="p-2 bg-zinc-800 rounded-lg text-white transition-all active:scale-95"
                >
                    {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>
        </div>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
            {isMobileMenuOpen && (
                <motion.div 
                    initial={{ opacity: 0, x: '100%' }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: '100%' }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="lg:hidden fixed inset-0 z-30 pt-16 bg-zinc-950/95 backdrop-blur-md flex flex-col"
                >
                    <div className="flex-1 p-6 space-y-2 overflow-y-auto">
                        <div className="px-4 py-2 border-b border-zinc-800/50 mb-4">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">Main Menu</span>
                        </div>
                        {menuItems.map(item => <SidebarItem key={item.id} item={item} />)}
                    </div>
                    <div className="p-6 border-t border-zinc-800 bg-zinc-900/50">
                        <button 
                            onClick={() => {
                                onResetGame?.();
                                setIsMobileMenuOpen(false);
                            }}
                            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl text-red-500 bg-red-500/5 font-black text-xs uppercase tracking-widest border border-red-500/20 active:bg-red-500/20 transition-all"
                        >
                            <Skull size={16} /> Reset Season
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 h-screen overflow-y-auto pt-20 lg:pt-0 no-scrollbar relative flex flex-col">
            {/* Context Breadcrumb (Desktop) */}
            <div className="hidden lg:flex items-center justify-between px-8 py-6 border-b border-zinc-900 bg-zinc-950/50 sticky top-0 z-20 backdrop-blur-md">
                <div className="flex items-center gap-3">
                    <span className="text-zinc-500 font-bold text-sm">Command</span>
                    <ChevronRight size={14} className="text-zinc-700" />
                    <span className="text-white font-black text-sm uppercase tracking-widest">{menuItems.find(m => m.id === activeTab)?.label}</span>
                </div>
                <div className="flex items-center gap-4">
                    <button 
                        onClick={handleSyncAllPoints}
                        disabled={isSyncing}
                        className="flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 rounded-xl border border-zinc-800 transition-all font-bold text-xs"
                    >
                        <History size={14} className={isSyncing ? 'animate-spin' : ''} />
                        {isSyncing ? 'Syncing...' : 'Sync Points'}
                    </button>
                    <div className="flex items-center gap-2 px-4 py-2 bg-zinc-900 rounded-xl border border-emerald-500/20">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span className="text-[10px] font-black text-white uppercase tracking-widest">W{gameState.currentWeek} Active</span>
                    </div>
                </div>
            </div>

            <div className="p-4 lg:p-8 space-y-8 flex-1">
            {activeTab === 'control' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="lg:col-span-2 space-y-6">
                        {/* Week Status */}
                        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-8 overflow-hidden relative group">
                            {/* Decorative Background */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-3xl -mr-32 -mt-32 rounded-full transition-all group-hover:bg-emerald-500/10" />
                            
                            <div className="relative flex flex-col md:flex-row gap-8 items-center">
                                <div className="shrink-0 flex flex-col items-center">
                                    <div className="w-40 h-40 md:w-48 md:h-48 rounded-full border-[8px] border-zinc-800 flex flex-col items-center justify-center bg-zinc-950 shadow-2xl relative">
                                        <div className="absolute inset-0 rounded-full border-t-emerald-500 border-t-2 animate-[spin_10s_linear_infinite]" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-1">Week</span>
                                        <span className="text-5xl md:text-7xl font-black text-white leading-none">{gameState.currentWeek}</span>
                                        <div className="mt-2 px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                                            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Active</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex-1 space-y-6 text-center md:text-left">
                                    <div>
                                        <h2 className="text-3xl font-black text-white tracking-tighter mb-2 uppercase">Season Operations</h2>
                                        <p className="text-zinc-500 font-medium">The season is currently in progress. Manage users, results, and twists from here.</p>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start w-full">
                                        <button 
                                            onClick={() => setShowAdvanceConfirm(true)}
                                            className="flex-1 sm:flex-none px-4 py-4 bg-emerald-500 text-zinc-950 font-black text-xs uppercase tracking-widest rounded-xl hover:scale-[1.02] transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] active:scale-95"
                                        >
                                            Next Week Logic
                                        </button>
                                        <button 
                                            onClick={() => setActiveTab('results')}
                                            className="flex-1 sm:flex-none px-4 py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all border border-zinc-700"
                                        >
                                            Input Results
                                        </button>
                                        <button 
                                            onClick={handleRevertWeek}
                                            className="flex-1 sm:flex-none px-4 py-4 bg-red-950/30 hover:bg-red-500 text-red-500 hover:text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all border border-red-500/20"
                                        >
                                            Revert Week
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Week Settings */}
                            <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
                                <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Calendar size={16} className="text-blue-400" /> Week Settings
                                </h3>
                                <div className="bg-zinc-950/50 rounded-xl border border-zinc-800/50 p-4">
                                    <label className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block mb-2">Current Week Type / Twist</label>
                                    <select 
                                        value={gameState.weekType}
                                        onChange={(e) => onPatchState({ weekType: e.target.value as WeekType })}
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-white text-xs outline-none focus:border-blue-500/50 transition-colors"
                                    >
                                        <option value="standard">Standard Week</option>
                                        <option value="double_eviction">Double Eviction</option>
                                        <option value="fast_forward">Fast Forward</option>
                                        <option value="finale">Finale</option>
                                        <option value="pre-season">Pre-Season</option>
                                    </select>
                                </div>
                            </div>

                            {/* Saboteur Controls */}
                            <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
                                <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Zap size={16} className="text-red-400" /> Saboteur Controls
                                </h3>
                                <div className="bg-zinc-950/50 rounded-xl border border-zinc-800/50 p-4 space-y-4">
                                    <div>
                                        <label className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block mb-2">Active Saboteur</label>
                                        <select 
                                            value={vg.saboteurId || ''}
                                            onChange={(e) => onPatchState({ virtualGame: { ...vg, saboteurId: e.target.value } })}
                                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-white text-xs outline-none focus:border-red-500/50 transition-colors"
                                        >
                                            <option value="">None</option>
                                            {activePlayers.map(p => <option key={p.id} value={p.id}>{p.username}</option>)}
                                        </select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block mb-2">Sabotaged HOH</label>
                                            <select 
                                                value={vg.sabotagedHohPlayerId || ''}
                                                onChange={(e) => onPatchState({ virtualGame: { ...vg, sabotagedHohPlayerId: e.target.value } })}
                                                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-white text-xs"
                                            >
                                                <option value="">None</option>
                                                {activePlayers.map(p => <option key={p.id} value={p.id}>{p.username}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block mb-2">Saboteur Nominee</label>
                                            <select 
                                                value={vg.saboteurNomineeId || ''}
                                                onChange={(e) => onPatchState({ virtualGame: { ...vg, saboteurNomineeId: e.target.value } })}
                                                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-white text-xs"
                                            >
                                                <option value="">None</option>
                                                {activePlayers.map(p => <option key={p.id} value={p.id}>{p.username}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Secret HOH Ops */}
                            <div className={`bg-zinc-900 rounded-2xl border border-zinc-800 p-6 transition-all ${gameState.isSecretHohDisabled ? 'opacity-50 grayscale' : ''}`}>
                                <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Key size={16} className="text-bb-yellow" /> Secret HOH Ops
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button 
                                            onClick={() => onPatchState({ isSecretHohDisabled: !gameState.isSecretHohDisabled })}
                                            className="bg-zinc-800 hover:bg-zinc-700 text-white text-[9px] uppercase tracking-wider font-bold px-2 py-1 rounded"
                                        >
                                            {gameState.isSecretHohDisabled ? 'Enable' : 'Disable'}
                                        </button>
                                        <span className="text-[10px] text-bb-yellow font-black uppercase tracking-widest hidden md:inline">Active Week {gameState.currentWeek}</span>
                                    </div>
                                </h3>
                                <div className={`space-y-4 ${gameState.isSecretHohDisabled ? 'pointer-events-none' : ''}`}>
                                    <div className="bg-zinc-950/50 p-4 rounded-xl border border-zinc-800/50">
                                        <label className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block mb-2">Assigned Houseguest</label>
                                        <div className="flex gap-2">
                                            <select 
                                                value={gameState.secretHohId || ''}
                                                onChange={(e) => onPatchState({ secretHohId: e.target.value })}
                                                className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-white text-xs outline-none focus:border-bb-yellow/50"
                                            >
                                                <option value="">None Assigned</option>
                                                {users.filter(u => u.role !== 'admin' && !u.isBanned).map(u => (
                                                    <option key={u.id} value={u.id}>{u.username}</option>
                                                ))}
                                            </select>
                                            <button 
                                                onClick={() => {
                                                    const eligible = users.filter(u => u.role !== 'admin' && !u.isBanned);
                                                    if (eligible.length > 0) {
                                                        const random = eligible[Math.floor(Math.random() * eligible.length)];
                                                        onPatchState({ secretHohId: random.id });
                                                    }
                                                }}
                                                className="px-3 bg-bb-yellow text-bb-border rounded-lg font-black text-[9px] uppercase hover:scale-105 transition-transform"
                                            >
                                                Reroll
                                            </button>
                                        </div>
                                    </div>

                                    {gameState.penaltyPoll?.isActive && (
                                        <div className="bg-red-950/20 border border-red-500/20 p-4 rounded-xl space-y-3">
                                            <div className="flex justify-between items-center">
                                                <span className="text-[9px] font-black text-red-500 uppercase tracking-widest animate-pulse">Penalty Poll Active</span>
                                                <span className="text-[9px] text-zinc-500 font-bold">{Object.keys(gameState.penaltyPoll.votes || {}).length} Voted</span>
                                            </div>

                                            {(() => {
                                                const poll = gameState.penaltyPoll;
                                                const nominee1 = users.find(u => u.id === poll.nominee1Id);
                                                const nominee2 = users.find(u => u.id === poll.nominee2Id);
                                                const votesMap = poll.votes || {};
                                                const hasVotes = Object.keys(votesMap).length > 0;

                                                return (
                                                    <>
                                                        {hasVotes ? (
                                                            <div className="space-y-1.5 py-2 border-t border-b border-red-500/20 max-h-48 overflow-y-auto no-scrollbar">
                                                                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Manage Cast Votes:</span>
                                                                {Object.entries(votesMap).map(([voterId, targetId]) => {
                                                                    const voter = users.find(u => u.id === voterId);
                                                                    return (
                                                                        <div key={voterId} className="flex items-center justify-between bg-zinc-950 p-2 rounded-lg border border-zinc-800/80 text-xs gap-2">
                                                                            <span className="text-zinc-200 font-bold truncate max-w-[110px]">{voter?.username || voterId}</span>
                                                                            <div className="flex items-center gap-1.5 shrink-0">
                                                                                <select
                                                                                    value={targetId}
                                                                                    onChange={(e) => {
                                                                                        const newTargetId = e.target.value;
                                                                                        onPatchState({
                                                                                            penaltyPoll: {
                                                                                                ...poll,
                                                                                                votes: { ...votesMap, [voterId]: newTargetId }
                                                                                            }
                                                                                        });
                                                                                    }}
                                                                                    className="bg-zinc-900 border border-zinc-700 text-red-400 font-bold text-[10px] uppercase rounded px-1.5 py-0.5 outline-none focus:border-red-500"
                                                                                >
                                                                                    <option value={poll.nominee1Id}>➔ {nominee1?.username || 'Nominee 1'}</option>
                                                                                    <option value={poll.nominee2Id}>➔ {nominee2?.username || 'Nominee 2'}</option>
                                                                                </select>
                                                                                <button
                                                                                    onClick={() => {
                                                                                        const newVotes = { ...votesMap };
                                                                                        delete newVotes[voterId];
                                                                                        onPatchState({
                                                                                            penaltyPoll: { ...poll, votes: newVotes }
                                                                                        });
                                                                                    }}
                                                                                    className="text-zinc-500 hover:text-red-400 p-1 transition-colors"
                                                                                    title="Remove Vote"
                                                                                >
                                                                                    <Trash2 size={13} />
                                                                                </button>
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        ) : (
                                                            <p className="text-[10px] text-zinc-500 italic py-1 border-t border-b border-red-500/20">No votes cast yet.</p>
                                                        )}

                                                        <div className="pt-2 space-y-2">
                                                            <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block">Add / Change User Vote:</span>
                                                            <div className="space-y-2">
                                                                <select
                                                                    value={manualPollVoterId}
                                                                    onChange={(e) => setManualPollVoterId(e.target.value)}
                                                                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs rounded-lg p-2 outline-none focus:border-red-500"
                                                                >
                                                                    <option value="">-- Select User to Vote --</option>
                                                                    {users.filter(u => !u.isBanned).map(u => (
                                                                        <option key={u.id} value={u.id}>
                                                                            {u.username} {votesMap[u.id] ? '(Voted: ' + (users.find(x => x.id === votesMap[u.id])?.username || 'Selected') + ')' : ''}
                                                                        </option>
                                                                    ))}
                                                                </select>

                                                                {manualPollVoterId && (
                                                                    <div className="flex gap-2">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                onPatchState({
                                                                                    penaltyPoll: {
                                                                                        ...poll,
                                                                                        votes: { ...votesMap, [manualPollVoterId]: poll.nominee1Id }
                                                                                    }
                                                                                });
                                                                                setManualPollVoterId('');
                                                                            }}
                                                                            className="flex-1 py-1.5 px-2 bg-red-950/60 border border-red-500/50 hover:bg-red-900/80 text-red-300 font-bold text-[10px] uppercase rounded-lg transition-colors truncate"
                                                                        >
                                                                            Vote {nominee1?.username || 'Nominee 1'}
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                onPatchState({
                                                                                    penaltyPoll: {
                                                                                        ...poll,
                                                                                        votes: { ...votesMap, [manualPollVoterId]: poll.nominee2Id }
                                                                                    }
                                                                                });
                                                                                setManualPollVoterId('');
                                                                            }}
                                                                            className="flex-1 py-1.5 px-2 bg-cyan-950/60 border border-cyan-500/50 hover:bg-cyan-900/80 text-cyan-300 font-bold text-[10px] uppercase rounded-lg transition-colors truncate"
                                                                        >
                                                                            Vote {nominee2?.username || 'Nominee 2'}
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </>
                                                );
                                            })()}

                                            <button 
                                                onClick={() => {
                                                    const poll = gameState.penaltyPoll;
                                                    if (!poll) return;
                                                    
                                                    const counts: Record<string, number> = { [poll.nominee1Id]: 0, [poll.nominee2Id]: 0 };
                                                    Object.values(poll.votes).forEach(vId => {
                                                        if (counts[vId] !== undefined) counts[vId]++;
                                                    });
                                                    
                                                    const loserId = counts[poll.nominee1Id] >= counts[poll.nominee2Id] ? poll.nominee1Id : poll.nominee2Id;
                                                    const victim = users.find(u => u.id === loserId);
                                                    
                                                    if (victim && onAwardPoints) {
                                                        onAwardPoints({
                                                            [loserId]: [{
                                                                amount: -25,
                                                                reason: "Lost Secret HOH Penalty Referendum",
                                                                week: gameState.currentWeek
                                                            }]
                                                        });
                                                    }
                                                    
                                                    onPatchState({
                                                        penaltyPoll: {
                                                            ...poll,
                                                            isActive: false,
                                                            resolved: true,
                                                            victimId: loserId
                                                        }
                                                    });
                                                }}
                                                className="w-full py-2 bg-red-600 text-white rounded-lg font-black text-[9px] uppercase shadow-lg shadow-red-900/20 hover:bg-red-500 transition-colors"
                                            >
                                                Conclude & Penalize
                                            </button>
                                        </div>
                                    )}

                                    {gameState.penaltyPoll && !gameState.penaltyPoll.isActive && (
                                        <div className="bg-amber-950/20 border border-amber-500/30 p-4 rounded-xl space-y-3">
                                            <div className="flex justify-between items-center">
                                                <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest">Concluded Nomination Referendum</span>
                                                <span className="text-[9px] text-zinc-500 font-bold">{Object.keys(gameState.penaltyPoll.votes || {}).length} Total Votes</span>
                                            </div>

                                            {(() => {
                                                const poll = gameState.penaltyPoll;
                                                const nominee1 = users.find(u => u.id === poll.nominee1Id);
                                                const nominee2 = users.find(u => u.id === poll.nominee2Id);
                                                const victim = users.find(u => u.id === poll.victimId);
                                                const votesMap = poll.votes || {};
                                                let count1 = 0;
                                                let count2 = 0;
                                                Object.values(votesMap).forEach(vId => {
                                                    if (vId === poll.nominee1Id) count1++;
                                                    if (vId === poll.nominee2Id) count2++;
                                                });

                                                return (
                                                    <div className="space-y-3">
                                                        <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 text-xs space-y-2">
                                                            <div className="flex justify-between items-center">
                                                                <span className="font-bold text-zinc-300">{nominee1?.username || 'Nominee 1'}</span>
                                                                <span className="font-mono font-bold text-red-400">{count1} votes</span>
                                                            </div>
                                                            <div className="flex justify-between items-center">
                                                                <span className="font-bold text-zinc-300">{nominee2?.username || 'Nominee 2'}</span>
                                                                <span className="font-mono font-bold text-cyan-400">{count2} votes</span>
                                                            </div>
                                                            {victim && (
                                                                <div className="pt-2 border-t border-zinc-800 text-[10px] text-red-400 font-semibold flex justify-between items-center">
                                                                    <span>Penalized Houseguest:</span>
                                                                    <strong className="text-white bg-red-950/80 px-2 py-0.5 rounded border border-red-500/30">{victim.username} (-25 pts)</strong>
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="flex gap-2">
                                                            <button 
                                                                onClick={() => {
                                                                    onPatchState({
                                                                        penaltyPoll: {
                                                                            ...poll,
                                                                            isActive: true,
                                                                            resolved: false
                                                                        }
                                                                    });
                                                                }}
                                                                className="flex-1 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg font-black text-[9px] uppercase shadow-lg shadow-amber-900/20 transition-colors flex items-center justify-center gap-1.5"
                                                            >
                                                                <RotateCcw size={12} /> Reopen Nomination Vote
                                                            </button>
                                                            <button 
                                                                onClick={() => {
                                                                    onPatchState({
                                                                        penaltyPoll: {
                                                                            ...poll,
                                                                            votes: {},
                                                                            isActive: true,
                                                                            resolved: false
                                                                        }
                                                                    });
                                                                }}
                                                                className="py-2 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg font-black text-[9px] uppercase transition-colors"
                                                                title="Reopen and clear all previous votes"
                                                            >
                                                                Reset & Reopen
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
                            <h2 className="text-xl font-black text-white mb-6 flex items-center gap-2">
                                <Activity className="text-blue-400" /> System Logs
                            </h2>
                            <div className="space-y-2 max-h-[400px] overflow-y-auto no-scrollbar pr-2">
                                {(vg.gameLog || []).length === 0 ? (
                                    <div className="text-zinc-500 text-sm font-medium italic py-8 text-center bg-zinc-950/50 rounded-2xl border border-zinc-800/50">No activity recorded yet</div>
                                ) : (
                                    [...(vg.gameLog || [])].reverse().map((log: GameLogEntry) => (
                                        <div key={log.id} className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex flex-col gap-1 hover:border-blue-500/30 transition-colors">
                                            <div className="flex justify-between items-start">
                                                <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${
                                                    log.type === 'hoh' ? 'bg-amber-500/10 text-amber-500' :
                                                    log.type === 'veto' ? 'bg-indigo-500/10 text-indigo-500' :
                                                    log.type === 'eviction' ? 'bg-red-500/10 text-red-500' :
                                                    'bg-zinc-800 text-zinc-400'
                                                }`}>
                                                    {log.type}
                                                </span>
                                                <span className="text-[10px] text-zinc-600 font-bold">{new Date(log.timestamp).toLocaleTimeString()}</span>
                                            </div>
                                            <p className="text-sm text-zinc-300 leading-relaxed">{log.message}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
                            <EventScheduleManager vg={vg} onPatchState={onPatchState} />
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
                            <h2 className="text-xl font-black text-white mb-6 flex items-center gap-2">
                                <Target className="text-emerald-400" /> Market Control
                            </h2>

                            <div className="mb-6 p-4 bg-zinc-950 rounded-xl border border-dashed border-amber-500/20">
                                <p className="text-xs font-black uppercase tracking-widest text-[#D4AF37] mb-2 flex items-center gap-1.5">
                                    <Clock size={14} className="text-[#D4AF37]" /> Active Prediction Target
                                </p>
                                <p className="text-[10px] text-zinc-400 mb-4 font-semibold leading-relaxed">
                                    Choose which week users are actively making predictions for. Essential when new comps start early or run live on eviction nights!
                                </p>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Override Week Target</span>
                                        <button
                                            onClick={() => {
                                                const hasOverride = gameState.predictionOverrideWeek !== undefined && gameState.predictionOverrideWeek !== null;
                                                onPatchState({
                                                    predictionOverrideWeek: hasOverride ? null : gameState.currentWeek + 1,
                                                    predictionOverridePart: hasOverride ? null : 1
                                                });
                                            }}
                                            className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border transition-all cursor-pointer ${
                                                gameState.predictionOverrideWeek !== undefined && gameState.predictionOverrideWeek !== null
                                                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                                    : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                                            }`}
                                        >
                                            {gameState.predictionOverrideWeek !== undefined && gameState.predictionOverrideWeek !== null ? 'OVERRIDE ACTIVE' : 'USE SYSTEM WEEK'}
                                        </button>
                                    </div>

                                    {gameState.predictionOverrideWeek !== undefined && gameState.predictionOverrideWeek !== null ? (
                                        <div className="pt-2 border-t border-zinc-850 grid grid-cols-2 gap-2">
                                            <div>
                                                <label className="text-[9px] uppercase font-black text-zinc-500 block mb-1">Target Week</label>
                                                <select
                                                    value={gameState.predictionOverrideWeek}
                                                    onChange={(e) => onPatchState({ predictionOverrideWeek: parseInt(e.target.value) })}
                                                    className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white outline-none font-bold"
                                                >
                                                    {Array.from({ length: 15 }, (_, i) => i + 1).map(wk => (
                                                        <option key={wk} value={wk}>Week {wk}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div>
                                                <label className="text-[9px] uppercase font-black text-zinc-500 block mb-1">Target Part</label>
                                                <select
                                                    value={gameState.predictionOverridePart ?? 1}
                                                    onChange={(e) => onPatchState({ predictionOverridePart: parseInt(e.target.value) })}
                                                    className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white outline-none font-bold"
                                                >
                                                    <option value={1}>Part 1</option>
                                                    <option value={2}>Part 2 (DE)</option>
                                                </select>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-zinc-950 p-2.5 rounded border border-zinc-850 text-center">
                                            <span className="text-[10px] text-zinc-500 font-bold">
                                                Locked to current game clock: <strong className="text-white">Week {gameState.currentWeek} (Part {gameState.currentPart})</strong>
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h3 className="text-sm font-black uppercase text-white mb-4">Week {gameState.predictionOverrideWeek ?? gameState.currentWeek} Markets</h3>
                                {/* Double Points Custom Week Card */}
								<div className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg mb-4 space-y-2">
									<div className="flex items-center justify-between">
										<span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Double Points Active Week</span>
										<button
											onClick={() => {
												const hasCustomDD = gameState.doubleDownWeek !== undefined && gameState.doubleDownWeek !== null;
												onPatchState({
													doubleDownWeek: hasCustomDD ? null : gameState.currentWeek
												});
											}}
											className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border transition-all cursor-pointer ${
												gameState.doubleDownWeek !== undefined && gameState.doubleDownWeek !== null
													? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
													: 'bg-zinc-800 text-zinc-400 border-zinc-700'
											}`}
										>
											{gameState.doubleDownWeek !== undefined && gameState.doubleDownWeek !== null ? 'CUSTOM WEEK ACTIVE' : 'USE SYSTEM WEEK'}
										</button>
									</div>

									{gameState.doubleDownWeek !== undefined && gameState.doubleDownWeek !== null ? (
										<div className="pt-2 border-t border-zinc-800 flex items-center justify-between">
											<label className="text-[9px] uppercase font-black text-zinc-500">Target Week</label>
											<select
												value={gameState.doubleDownWeek}
												onChange={(e) => onPatchState({ doubleDownWeek: parseInt(e.target.value) })}
												className="bg-zinc-950 border border-zinc-750 rounded px-2.5 py-1 text-xs text-amber-400 outline-none font-bold"
											>
												{Array.from({ length: 15 }, (_, i) => i + 1).map(wk => (
													<option key={wk} value={wk}>Week {wk}</option>
												))}
											</select>
										</div>
									) : (
										<div className="bg-zinc-950 p-2 rounded border border-zinc-850 text-center">
											<span className="text-[10px] text-zinc-500 font-bold">
												Locked to current system week: <strong className="text-white">Week {gameState.currentWeek}</strong>
											</span>
										</div>
									)}
								</div>

								{/* Bulk Lock / Unlock Controls */}
								<div className="flex items-center gap-2 mb-3">
									<button
										type="button"
										onClick={() => {
											if (gameState.weekType === 'finale') {
												onPatchState({
													predictionWindows: {
														...gameState.predictionWindows,
														finalPart1Id: false,
														finalPart2Id: false,
														finalHohId: false,
														seasonWinnerId: false,
													}
												});
												onNotification?.('All Finale prediction markets locked!', 'success');
											} else {
												onPatchState({
													predictionWindows: {
														...gameState.predictionWindows,
														hohId: false,
														nominee1Id: false,
														nominee2Id: false,
														vetoId: false,
														renomId: false,
														evictedId: false,
														hoh2Id: false,
														nominee4Id: false,
														nominee5Id: false,
														veto2Id: false,
														renom2Id: false,
														evicted2Id: false,
													}
												});
												onNotification?.('All prediction markets locked!', 'success');
											}
										}}
										className="flex-1 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
									>
										<Lock size={13} /> Lock All {gameState.weekType === 'finale' ? 'Finale' : 'Markets'}
									</button>
									<button
										type="button"
										onClick={() => {
											if (gameState.weekType === 'finale') {
												onPatchState({
													predictionWindows: {
														...gameState.predictionWindows,
														finalPart1Id: true,
														finalPart2Id: true,
														finalHohId: true,
														seasonWinnerId: true,
													}
												});
												onNotification?.('All Finale prediction markets opened!', 'success');
											} else {
												onPatchState({
													predictionWindows: {
														...gameState.predictionWindows,
														hohId: true,
														nominee1Id: true,
														nominee2Id: true,
														vetoId: true,
														renomId: true,
														evictedId: true,
														hoh2Id: true,
														nominee4Id: true,
														nominee5Id: true,
														veto2Id: true,
														renom2Id: true,
														evicted2Id: true,
													}
												});
												onNotification?.('All prediction markets opened!', 'success');
											}
										}}
										className="flex-1 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
									>
										<Unlock size={13} /> Open All {gameState.weekType === 'finale' ? 'Finale' : 'Markets'}
									</button>
								</div>

								{/* Finale Week Markets */}
								{gameState.weekType === 'finale' ? (
									<>
										<div className="pt-2 mb-2">
											<p className="text-[11px] uppercase font-black text-amber-400 tracking-wider flex items-center gap-1.5">
												<Star size={13} /> Finale Night Prediction Markets
											</p>
										</div>
										<MarketToggle label="Part 1 Winner (Endurance)" id="finalPart1Id" gameState={gameState} onPatchState={onPatchState} />
										<MarketToggle label="Part 2 Winner (Skill)" id="finalPart2Id" gameState={gameState} onPatchState={onPatchState} />
										<MarketToggle label="Final HOH (Part 3)" id="finalHohId" gameState={gameState} onPatchState={onPatchState} />
										<MarketToggle label="Season Winner" id="seasonWinnerId" gameState={gameState} onPatchState={onPatchState} />

										<details className="pt-2 mt-2 border-t border-zinc-800 group">
											<summary className="text-[10px] uppercase font-bold text-zinc-500 hover:text-zinc-300 cursor-pointer list-none flex items-center justify-between py-1">
												<span>Standard Week Markets (Fallback)</span>
												<span className="text-[9px] text-zinc-600 font-mono">Expand ▾</span>
											</summary>
											<div className="space-y-3 mt-2">
												<MarketToggle label="HOH Market" id="hohId" gameState={gameState} onPatchState={onPatchState} />
												<MarketToggle label="Nom 1 Market" id="nominee1Id" gameState={gameState} onPatchState={onPatchState} />
												<MarketToggle label="Nom 2 Market" id="nominee2Id" gameState={gameState} onPatchState={onPatchState} />
												<MarketToggle label="Veto Market" id="vetoId" gameState={gameState} onPatchState={onPatchState} />
												<MarketToggle label="POV Used" id="renomId" gameState={gameState} onPatchState={onPatchState} />
												<MarketToggle label="Eviction" id="evictedId" gameState={gameState} onPatchState={onPatchState} />
											</div>
										</details>
									</>
								) : (
									<>
										<MarketToggle label="HOH Market" id="hohId" gameState={gameState} onPatchState={onPatchState} />
										<MarketToggle label="Nom 1 Market" id="nominee1Id" gameState={gameState} onPatchState={onPatchState} />
										<MarketToggle label="Nom 2 Market" id="nominee2Id" gameState={gameState} onPatchState={onPatchState} />
										<MarketToggle label="Veto Market" id="vetoId" gameState={gameState} onPatchState={onPatchState} />
										<MarketToggle label="POV Used" id="renomId" gameState={gameState} onPatchState={onPatchState} />
										<MarketToggle label="Eviction" id="evictedId" gameState={gameState} onPatchState={onPatchState} />
										{gameState.weekType === 'double_eviction' && (
											<>
												<div className="pt-2 mt-2 border-t border-zinc-800">
													<p className="text-[10px] uppercase font-bold text-red-500 mb-2 mt-2">Double Eviction Markets</p>
												</div>
												<MarketToggle label="DE HOH Market" id="hoh2Id" gameState={gameState} onPatchState={onPatchState} />
												<MarketToggle label="DE Nom 1 Market" id="nominee4Id" gameState={gameState} onPatchState={onPatchState} />
												<MarketToggle label="DE Nom 2 Market" id="nominee5Id" gameState={gameState} onPatchState={onPatchState} />
												<MarketToggle label="DE Veto Market" id="veto2Id" gameState={gameState} onPatchState={onPatchState} />
												<MarketToggle label="DE POV Used" id="renom2Id" gameState={gameState} onPatchState={onPatchState} />
												<MarketToggle label="DE Eviction" id="evicted2Id" gameState={gameState} onPatchState={onPatchState} />
											</>
										)}
										<details className="pt-2 mt-2 border-t border-zinc-800 group">
											<summary className="text-[10px] uppercase font-bold text-amber-500/80 hover:text-amber-400 cursor-pointer list-none flex items-center justify-between py-1">
												<span className="flex items-center gap-1"><Star size={11} /> Finale Night Markets</span>
												<span className="text-[9px] text-zinc-600 font-mono">Expand ▾</span>
											</summary>
											<div className="space-y-3 mt-2">
												<MarketToggle label="Part 1 Winner (Endurance)" id="finalPart1Id" gameState={gameState} onPatchState={onPatchState} />
												<MarketToggle label="Part 2 Winner (Skill)" id="finalPart2Id" gameState={gameState} onPatchState={onPatchState} />
												<MarketToggle label="Final HOH (Part 3)" id="finalHohId" gameState={gameState} onPatchState={onPatchState} />
												<MarketToggle label="Season Winner" id="seasonWinnerId" gameState={gameState} onPatchState={onPatchState} />
											</div>
										</details>
									</>
								)}
                            </div>
                            
                            <div className="mt-6 pt-6 border-t border-zinc-800">
                                <button 
                                    onClick={() => {
                                        const newVal = !gameState.isGlobalLock;
                                        onPatchState({ isGlobalLock: newVal });
                                        onNotification?.(`App is now ${newVal ? 'LOCKED' : 'UNLOCKED'} for all users.`, newVal ? 'error' : 'success');
                                    }}
                                    className={`w-full ${gameState.isGlobalLock ? 'bg-red-500 text-white' : 'bg-zinc-800 text-zinc-400'} px-4 py-4 rounded-xl text-xs font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 border ${gameState.isGlobalLock ? 'border-red-400/50 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : 'border-zinc-700 hover:text-white hover:bg-zinc-700'} active:scale-95`}
                                >
                                    {gameState.isGlobalLock ? <Lock size={18} /> : <Unlock size={18} />}
                                    {gameState.isGlobalLock ? 'App Currently Locked' : 'Lock All Pages'}
                                </button>
                                <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest mt-3 text-center">
                                    {gameState.isGlobalLock ? 'Non-admins cannot navigate or view pages.' : 'Standard prediction & navigation rules apply.'}
                                </p>
                            </div>

                            <div className="mt-8 pt-8 border-t border-zinc-800">
                                <div className="flex items-center gap-2 mb-4">
                                    <Shield size={16} className="text-zinc-500" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Individual Page Locks</span>
                                </div>
                                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                                    {[
                                        { id: 'drafting', label: 'Drafting' },
                                        { id: 'prediction', label: 'Predictions' },
                                        { id: 'double-down', label: 'Double Down' },
                                        { id: 'vault', label: 'The Vault' },
                                        { id: 'high-rollers-room', label: 'High Roller' },
                                        { id: 'poker', label: 'BB Casino' },
                                        { id: 'leaderboard', label: 'League' },
                                        { id: 'bingo', label: 'BB Bingo' },
                                        { id: 'pandoras-box', label: 'Box' },
                                        { id: 'secret-suite', label: 'Suite' },
                                        { id: 'feed', label: 'Live Feed' },
                                        { id: 'announcements', label: 'News' },
                                        { id: 'points-history', label: 'Points' },
                                        { id: 'history', label: 'Stats' },
                                        { id: 'memory-wall', label: 'Cast' },
                                        { id: 'tutorial', label: 'Help' },
                                        { id: 'rules', label: 'Rules' },
                                    ].map(page => {
                                        const isLocked = (gameState.lockedPages || []).includes(page.id);
                                        return (
                                            <button 
                                                key={page.id}
                                                onClick={() => {
                                                    const current = gameState.lockedPages || [];
                                                    const next = isLocked 
                                                        ? current.filter(id => id !== page.id)
                                                        : [...current, page.id];
                                                    onPatchState({ lockedPages: next });
                                                }}
                                                className={`flex items-center justify-between p-3 rounded-xl border transition-all ${isLocked ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-zinc-800/50 border-zinc-700/50 text-zinc-400 hover:border-zinc-600'}`}
                                            >
                                                <span className="text-[10px] font-black uppercase tracking-wider truncate mr-1">{page.label}</span>
                                                <div className={`shrink-0 p-1.5 rounded-lg ${isLocked ? 'bg-red-500/20' : 'bg-zinc-950/50'}`}>
                                                    {isLocked ? <Lock size={12} /> : <Unlock size={12} className="opacity-20" />}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
                             <button onClick={handleGenerateMockUsers} className="w-full bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-3 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2 mb-4 border border-zinc-700 shadow-sm">
                                <Users size={16} className="text-indigo-400" /> Add Test Users
                            </button>
                            <button 
                                onClick={handleSyncAllPoints}
                                disabled={isSyncing}
                                className="w-full bg-zinc-800/50 hover:bg-zinc-800 text-zinc-400 px-4 py-3 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2 border border-zinc-700 disabled:opacity-50 mb-3"
                            >
                                <History size={16} className={isSyncing ? 'animate-spin' : ''} />
                                {isSyncing ? 'Syncing totals...' : 'Sync All Totals'}
                            </button>
                            <button 
                                onClick={handleRecalculateWeek}
                                disabled={isRecalculating}
                                className="w-full bg-amber-600/20 hover:bg-amber-600/30 text-amber-500 px-4 py-3 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2 border border-amber-500/30 disabled:opacity-50"
                            >
                                <RotateCw size={16} className={isRecalculating ? 'animate-spin' : ''} />
                                {isRecalculating ? 'Recalculating...' : 'Recalculate Week Points'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'check-ins' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                    <AdminDailyCheckIn users={users} />
                </div>
            )}

            {activeTab === 'results' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                    <div className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden">
                        <div className="border-b border-zinc-800 p-6 flex justify-between items-center bg-zinc-900/50">
                            <h2 className="text-xl font-black text-white flex items-center gap-2">
                                <Edit className="text-amber-500" /> Retroactive Point Correction
                            </h2>
                            <div className="text-[10px] font-black uppercase tracking-widest bg-zinc-800 px-3 py-1 rounded-full text-zinc-500">History Editor</div>
                        </div>
                        <AdminWeeklyResultsEditor 
                            gameState={gameState}
                            users={users}
                            onPatchState={onPatchState}
                            onAwardPoints={onAwardPoints || (() => {})}
                            onNotification={onNotification || (() => {})}
                            onUpdateUser={onUpdateUser}
                        />
                    </div>

                    <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                            <div>
                                <h2 className="text-2xl font-black text-white flex items-center gap-2">
                                    <Target size={24} className="text-emerald-400" /> Weekly Results Intake
                                </h2>
                                <p className="text-xs text-zinc-400 mt-1">Select houseguests and click the publish button to award points to all players.</p>
                            </div>
                            <button 
                                onClick={() => setShowResetConfirm(true)}
                                className="text-xs bg-red-950/30 text-red-500 px-4 py-2 rounded-xl border border-red-500/20 font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all self-start sm:self-auto"
                            >
                                Reset This Week
                            </button>
                        </div>

                        {/* PART FILTER CONTROLS */}
                        <div className="flex flex-wrap items-center gap-2 mb-6 pb-4 border-b border-zinc-800">
                            <button
                                type="button"
                                onClick={() => setResultsFilterMode('all')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                                    resultsFilterMode === 'all'
                                        ? 'bg-zinc-100 text-black shadow'
                                        : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
                                }`}
                            >
                                📋 All Events
                            </button>
                            <button
                                type="button"
                                onClick={() => setResultsFilterMode('part1')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                                    resultsFilterMode === 'part1'
                                        ? 'bg-amber-500 text-black shadow'
                                        : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
                                }`}
                            >
                                🎯 Part 1 (Regular)
                            </button>
                            <button
                                type="button"
                                onClick={() => setResultsFilterMode('part2')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                                    resultsFilterMode === 'part2'
                                        ? 'bg-red-500 text-white shadow-lg shadow-red-500/20'
                                        : 'bg-zinc-950 text-red-400 hover:text-red-300 border border-zinc-800'
                                }`}
                            >
                                ⚡ Part 2 (Double Eviction)
                            </button>
                            <button
                                type="button"
                                onClick={() => setResultsFilterMode('finale')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                                    resultsFilterMode === 'finale'
                                        ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20'
                                        : 'bg-zinc-950 text-yellow-500 hover:text-yellow-400 border border-zinc-800'
                                }`}
                            >
                                🏆 Finale Night
                            </button>
                        </div>

                        {/* PART 2 HELPER BANNER */}
                        {resultsFilterMode === 'part2' && gameState.weekType !== 'double_eviction' && (
                            <div className="mb-6 p-4 rounded-xl bg-red-950/30 border border-red-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs font-bold text-red-400">Current Week Type is "{gameState.weekType}".</p>
                                    <p className="text-[11px] text-red-300/70">To enable double eviction points and predictions for Part 2, switch Week Type to Double Eviction.</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onPatchState({ weekType: 'double_eviction' });
                                        if (onNotification) onNotification("Week type set to Double Eviction!", "success");
                                    }}
                                    className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-black uppercase tracking-wider rounded-lg transition-all"
                                >
                                    Set to Double Eviction
                                </button>
                            </div>
                        )}

                        {/* FINALE HELPER BANNER */}
                        {resultsFilterMode === 'finale' && gameState.weekType !== 'finale' && (
                            <div className="mb-6 p-4 rounded-xl bg-yellow-950/30 border border-yellow-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs font-bold text-yellow-400">Current Week Type is "{gameState.weekType}".</p>
                                    <p className="text-[11px] text-yellow-300/70">To enable finale night scoring, set Week Type to Finale.</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onPatchState({ weekType: 'finale' });
                                        if (onNotification) onNotification("Week type set to Finale!", "success");
                                    }}
                                    className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-black text-xs font-black uppercase tracking-wider rounded-lg transition-all"
                                >
                                    Set to Finale
                                </button>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {/* PART 1 / STANDARD FIELDS */}
                            {(resultsFilterMode === 'all' || resultsFilterMode === 'part1') && (
                                <>
                                    <ResultRow label="Shield Winner" color="text-amber-400" value={resultForm.hohId || ''} onChange={(val: string) => setResultForm({...resultForm, hohId: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="hoh" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                    {gameState.weekType !== 'double_eviction' && (
                                        <ResultRow label="Co-Shield Winner" color="text-amber-400/70" value={resultForm.hoh2Id || ''} onChange={(val: string) => setResultForm({...resultForm, hoh2Id: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="hoh2" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                    )}
                                    <ResultRow label="Suspect 1" color="text-red-400" value={resultForm.nominee1Id || ''} onChange={(val: string) => setResultForm({...resultForm, nominee1Id: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="nominee1" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                    <ResultRow label="Suspect 2" color="text-red-400" value={resultForm.nominee2Id || ''} onChange={(val: string) => setResultForm({...resultForm, nominee2Id: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="nominee2" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                    <ResultRow label="Suspect 3" color="text-red-400/70" value={resultForm.nominee3Id || ''} onChange={(val: string) => setResultForm({...resultForm, nominee3Id: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="nominee3" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                    <ResultRow label="Save / Twist Winner" color="text-indigo-400" value={resultForm.vetoId || ''} onChange={(val: string) => setResultForm({...resultForm, vetoId: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="veto" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                    {gameState.weekType !== 'double_eviction' && (
                                        <ResultRow label="Save / Twist Winner 2" color="text-indigo-400/70" value={resultForm.veto2Id || ''} onChange={(val: string) => setResultForm({...resultForm, veto2Id: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="veto2" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                    )}
                                    <ResultRow 
                                        label="Save / Twist Used" 
                                        color="text-emerald-400" 
                                        value={resultForm.renomId || ''} 
                                        onChange={(val: string) => setResultForm({...resultForm, renomId: val})} 
                                        options={gameState.houseguests.filter(hg => hg.status === 'active')} 
                                        eventKey="renom" 
                                        gameState={gameState} 
                                        setConfirmingEvent={setConfirmingEvent} 
                                        onPatchState={onPatchState} 
                                        onAwardPoints={onAwardPoints} 
                                        users={users} 
                                        awardPoints={awardPoints} 
                                        isBoolean={true}
                                    />
                                    {resultForm.renomId === 'yes' && (
                                        <>
                                            <ResultRow label="Saved Player" color="text-teal-400" value={resultForm.vetoSavedId || ''} onChange={(val: string) => setResultForm({...resultForm, vetoSavedId: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="vetoSaved" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                            <ResultRow label="New Target" color="text-red-300" value={resultForm.replacementId || ''} onChange={(val: string) => setResultForm({...resultForm, replacementId: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="replacement" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                        </>
                                    )}
                                    <ResultRow label="Eliminated Player" color="text-zinc-500" value={resultForm.evictedId || ''} onChange={(val: string) => setResultForm({...resultForm, evictedId: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="evicted" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                </>
                            )}

                            {/* PART 2 / DOUBLE ELIMINATION FIELDS */}
                            {(resultsFilterMode === 'all' || resultsFilterMode === 'part2') && (gameState.weekType === 'double_eviction' || resultsFilterMode === 'part2') && (
                                <>
                                    {resultsFilterMode === 'all' && (
                                        <div className="col-span-1 md:col-span-2 lg:col-span-3 border-t border-zinc-800 my-2 pt-4">
                                            <p className="text-red-500 font-bold text-xs uppercase tracking-widest mb-2">Double Elimination (Part 2)</p>
                                        </div>
                                    )}
                                    <ResultRow label="Part 2 Shield Winner" color="text-amber-400" value={resultForm.hoh2Id || ''} onChange={(val: string) => setResultForm({...resultForm, hoh2Id: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="hoh2" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                    <ResultRow label="Part 2 Suspect 1" color="text-red-500" value={resultForm.nominee4Id || ''} onChange={(val: string) => setResultForm({...resultForm, nominee4Id: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="nominee4" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                    <ResultRow label="Part 2 Suspect 2" color="text-red-500" value={resultForm.nominee5Id || ''} onChange={(val: string) => setResultForm({...resultForm, nominee5Id: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="nominee5" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                    <ResultRow label="Part 2 Save Winner" color="text-indigo-400" value={resultForm.veto2Id || ''} onChange={(val: string) => setResultForm({...resultForm, veto2Id: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="veto2" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                    <ResultRow label="Part 2 Save Used" color="text-emerald-500" value={resultForm.renom2Id || ''} onChange={(val: string) => setResultForm({...resultForm, renom2Id: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="renom2" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} isBoolean={true} />
                                    {resultForm.renom2Id === 'yes' && (
                                        <>
                                            <ResultRow label="Part 2 Saved Player" color="text-teal-400" value={resultForm.vetoSaved2Id || ''} onChange={(val: string) => setResultForm({...resultForm, vetoSaved2Id: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="vetoSaved2" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                            <ResultRow label="Part 2 New Target" color="text-red-400" value={resultForm.replacement2Id || ''} onChange={(val: string) => setResultForm({...resultForm, replacement2Id: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="replacement2" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                        </>
                                    )}
                                    <ResultRow label="2nd Eliminated (Part 2)" color="text-zinc-600" value={resultForm.evicted2Id || ''} onChange={(val: string) => setResultForm({...resultForm, evicted2Id: val})} options={gameState.houseguests.filter(hg => hg.status === 'active')} eventKey="evicted2" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                </>
                            )}

                            {/* FINALE FIELDS */}
                            {(resultsFilterMode === 'all' || resultsFilterMode === 'finale') && (gameState.weekType === 'finale' || resultsFilterMode === 'finale') && (() => {
                                const histEvicted = new Set<string>();
                                (gameState.history || []).forEach(h => {
                                    if (h.evictedId) histEvicted.add(h.evictedId);
                                    if (h.evicted2Id) histEvicted.add(h.evicted2Id);
                                });
                                const finaleOptions = gameState.houseguests.filter(hg => {
                                    const s = (hg.status || '').toLowerCase().trim();
                                    if (s === 'jury' || s === 'evicted') return false;
                                    if (histEvicted.has(hg.id)) return false;
                                    return s === 'active' || s === 'winner' || s === '';
                                });

                                return (
                                <>
                                    {resultsFilterMode === 'all' && (
                                        <div className="col-span-1 md:col-span-2 lg:col-span-3 border-t border-zinc-800 my-2 pt-4">
                                            <p className="text-amber-500 font-bold text-xs uppercase tracking-widest mb-4">Finale Week</p>
                                        </div>
                                    )}
                                    <ResultRow label="Final Mission 1 Winner" color="text-pink-500" value={resultForm.finalPart1Id || ''} onChange={(val: string) => setResultForm({...resultForm, finalPart1Id: val})} options={finaleOptions} eventKey="finalPart1" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                    <ResultRow label="Final Mission 2 Winner" color="text-amber-600" value={resultForm.finalPart2Id || ''} onChange={(val: string) => setResultForm({...resultForm, finalPart2Id: val})} options={finaleOptions} eventKey="finalPart2" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                    <ResultRow label="Final Shield / Safe" color="text-yellow-500" value={resultForm.finalHohId || ''} onChange={(val: string) => setResultForm({...resultForm, finalHohId: val})} options={finaleOptions} eventKey="finalHoh" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                    <ResultRow label="Season Winner" color="text-emerald-500" value={resultForm.seasonWinnerId || ''} onChange={(val: string) => setResultForm({...resultForm, seasonWinnerId: val})} options={finaleOptions} eventKey="seasonWinner" gameState={gameState} setConfirmingEvent={setConfirmingEvent} onPatchState={onPatchState} onAwardPoints={onAwardPoints} users={users} awardPoints={awardPoints} />
                                </>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'cast' && (
                <div className="animate-in fade-in slide-in-from-top-4 duration-500">
                    <AdminCastManager 
                        houseguests={gameState.houseguests}
                        onUpdate={(hg) => {
                            const exists = gameState.houseguests.some(h => h.id === hg.id);
                            const newHouseguests = exists 
                                ? gameState.houseguests.map(h => h.id === hg.id ? hg : h) 
                                : [...gameState.houseguests, hg];
                            onPatchState({ houseguests: newHouseguests });
                        }}
                        onDelete={(id) => onPatchState({ houseguests: gameState.houseguests.filter(h => h.id !== id) })}
                        onLogout={() => onNavigate?.('login')}
                        onClose={() => setActiveTab('control')}
                    />
                </div>
            )}

            {activeTab === 'players' && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                    <AdminPlayerManager 
                        users={users || []} 
                        houseguests={gameState.houseguests}
                        gameState={gameState}
                        onUpdateUser={(updatedUser) => onUpdateUser?.(updatedUser.id, updatedUser)}
                        onDeleteUser={(id) => onDeleteUser?.(id)}
                        onViewDetails={(u) => setSelectedUserForDetails(u)}
                        onEditPoints={(u) => setSelectedUserForPoints(u)}
                        onClose={() => setActiveTab('control')}
                    />
                </div>
            )}

            {activeTab === 'predictions' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    {/* SUB TAB SELECTOR */}
                    <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
                        <button
                            onClick={() => setPredictionsSubTab('user_predictions')}
                            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                                predictionsSubTab === 'user_predictions'
                                    ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                                    : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                            }`}
                        >
                            User Weekly Predictions
                        </button>
                        <button
                            onClick={() => setPredictionsSubTab('custom')}
                            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                                predictionsSubTab === 'custom'
                                    ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                                    : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                            }`}
                        >
                            Custom Twist Predictions
                        </button>
                    </div>

                    {predictionsSubTab === 'user_predictions' ? (
                        <AdminUserPredictionsManager
                            gameState={gameState}
                            users={users || []}
                            onUpdateUser={onUpdateUser}
                            onPatchState={onPatchState}
                            onNotification={onNotification}
                        />
                    ) : (
                        <AdminCustomPredictions 
                            gameState={gameState} 
                            onUpdateState={onUpdateState}
                            onPatchState={onPatchState}
                            users={users || []}
                            onAwardPoints={onAwardPoints}
                        />
                    )}
                </div>
            )}

            {activeTab === 'notifications' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <AdminNotifications users={users} />
                </div>
            )}

            {activeTab === 'settings' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in slide-in-from-left-4 duration-500">
                    <div className="space-y-6">
                        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
                            <h2 className="text-xl font-black text-white mb-6 flex items-center gap-2">
                                <Lock className="text-red-400" /> Platform Security
                            </h2>
                            <div className="space-y-4">
                                <button 
                                    onClick={() => onPatchState({ isRegistrationDisabled: !gameState.isRegistrationDisabled })}
                                    className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${!gameState.isRegistrationDisabled ? 'bg-zinc-950 border-zinc-800' : 'bg-red-900/10 border-red-500/50 shadow-lg shadow-red-900/20'}`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-xl ${gameState.isRegistrationDisabled ? 'bg-red-500/20 text-red-500' : 'bg-zinc-800 text-zinc-400'}`}>
                                            <Users size={20} />
                                        </div>
                                        <div className="text-left">
                                            <p className={`text-sm font-black uppercase tracking-widest ${gameState.isRegistrationDisabled ? 'text-red-500' : 'text-white'}`}>User Registrations</p>
                                            <p className="text-xs text-zinc-500 font-bold">{gameState.isRegistrationDisabled ? 'Platform is closed to new players' : 'Anyone can join the season'}</p>
                                        </div>
                                    </div>
                                    <div className={`w-12 h-6 rounded-full relative transition-colors ${gameState.isRegistrationDisabled ? 'bg-red-500' : 'bg-zinc-800'}`}>
                                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${gameState.isRegistrationDisabled ? 'left-7' : 'left-1'}`} />
                                    </div>
                                </button>

                                <button 
                                    onClick={() => onPatchState({ isDemoDisabled: !gameState.isDemoDisabled })}
                                    className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${!gameState.isDemoDisabled ? 'bg-zinc-950 border-zinc-800' : 'bg-red-900/10 border-red-500/50 shadow-lg shadow-red-900/20'}`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-xl ${gameState.isDemoDisabled ? 'bg-red-500/20 text-red-500' : 'bg-zinc-800 text-zinc-400'}`}>
                                            <Lock size={20} />
                                        </div>
                                        <div className="text-left">
                                            <p className={`text-sm font-black uppercase tracking-widest ${gameState.isDemoDisabled ? 'text-red-500' : 'text-white'}`}>Demo Access</p>
                                            <p className="text-xs text-zinc-500 font-bold">{gameState.isDemoDisabled ? 'Demo is disabled' : 'Demo access is enabled'}</p>
                                        </div>
                                    </div>
                                    <div className={`w-12 h-6 rounded-full relative transition-colors ${gameState.isDemoDisabled ? 'bg-red-500' : 'bg-zinc-800'}`}>
                                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${gameState.isDemoDisabled ? 'left-7' : 'left-1'}`} />
                                    </div>
                                </button>

                                <button 
                                    onClick={() => onPatchState({ allowDuplicateWinnerPicks: gameState.allowDuplicateWinnerPicks === false ? true : false })}
                                    className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${gameState.allowDuplicateWinnerPicks !== false ? 'bg-zinc-950 border-zinc-800' : 'bg-amber-900/10 border-amber-500/50 shadow-lg shadow-amber-900/20'}`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-xl ${gameState.allowDuplicateWinnerPicks !== false ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-500'}`}>
                                            <Trophy size={20} />
                                        </div>
                                        <div className="text-left">
                                            <p className="text-sm font-black uppercase tracking-widest text-white">Winner Pick Mode</p>
                                            <p className="text-xs text-zinc-500 font-bold">{gameState.allowDuplicateWinnerPicks !== false ? 'Shared (Multiple players can pick same contestant)' : 'Unique (Only 1 player per contestant)'}</p>
                                        </div>
                                    </div>
                                    <div className={`w-12 h-6 rounded-full relative transition-colors ${gameState.allowDuplicateWinnerPicks !== false ? 'bg-emerald-500' : 'bg-amber-500'}`}>
                                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${gameState.allowDuplicateWinnerPicks !== false ? 'left-7' : 'left-1'}`} />
                                    </div>
                                </button>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <PageLockToggle label="Pre-Season Draft" id="drafting" icon={Lock} gameState={gameState} onPatchState={onPatchState} />
                                    <PageLockToggle label="Arena Access" id="arena" icon={Swords} gameState={gameState} onPatchState={onPatchState} />
                                    <PageLockToggle label="House Navigation" id="house" icon={Users} gameState={gameState} onPatchState={onPatchState} />
                                    <PageLockToggle label="Memory Wall" id="memory-wall" icon={Eye} gameState={gameState} onPatchState={onPatchState} />
                                    <PageLockToggle label="Leaderboards" id="leaderboard" icon={Trophy} gameState={gameState} onPatchState={onPatchState} />
                                    <PageLockToggle label="In-Game Store" id="store" icon={ShoppingBag} gameState={gameState} onPatchState={onPatchState} />
                                    <PageLockToggle label="Vault Access" id="vault" icon={Vault} gameState={gameState} onPatchState={onPatchState} />
                                </div>
                            </div>
                        </div>

                        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-black text-white flex items-center gap-2">
                                    <Users className="text-blue-400" /> Waitlist Management
                                </h2>
                                <span className="text-xs font-black bg-blue-500/10 text-blue-500 px-3 py-1 rounded-full border border-blue-500/20">{(waitlist || []).length} Signups</span>
                            </div>
                            <div className="space-y-2 max-h-[300px] overflow-y-auto no-scrollbar pr-2">
                                {(!waitlist || waitlist.length === 0) ? (
                                    <div className="text-zinc-500 text-sm font-medium italic py-8 text-center bg-zinc-950/50 rounded-2xl border border-zinc-800/50">No users in waitlist</div>
                                ) : (
                                    waitlist.map((w, idx) => (
                                        <div key={idx} className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex justify-between items-center group hover:border-blue-500/30 transition-colors">
                                            <div>
                                                <div className="text-sm font-black text-white">{w.email}</div>
                                                <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{new Date(w.timestamp).toLocaleDateString()} at {new Date(w.timestamp).toLocaleTimeString()}</div>
                                            </div>
                                            <button className="opacity-0 group-hover:opacity-100 p-2 text-zinc-600 hover:text-red-500 transition-all">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
                            <h2 className="text-xl font-black text-white mb-6 flex items-center gap-2">
                                <Shield className="text-bb-yellow" /> Game Mechanics
                            </h2>
                            <div className="space-y-4">
                                <button 
                                    onClick={() => onPatchState({ isSecretHohDisabled: !gameState.isSecretHohDisabled })}
                                    className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${!gameState.isSecretHohDisabled ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-800 border-zinc-700 opacity-50'}`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-xl ${!gameState.isSecretHohDisabled ? 'bg-bb-yellow/20 text-bb-yellow' : 'bg-zinc-700 text-zinc-500'}`}>
                                            <Key size={20} />
                                        </div>
                                        <div className="text-left">
                                            <p className="text-sm font-black uppercase tracking-widest text-white">Secret HOH Protocol</p>
                                            <p className="text-xs text-zinc-500 font-bold">Allow system to assign shadow HOH roles</p>
                                        </div>
                                    </div>
                                    <div className={`w-12 h-6 rounded-full relative transition-colors ${!gameState.isSecretHohDisabled ? 'bg-bb-yellow' : 'bg-zinc-700'}`}>
                                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${!gameState.isSecretHohDisabled ? 'left-7' : 'left-1'}`} />
                                    </div>
                                </button>

                                <button 
                                    onClick={() => onPatchState({ isWheelSpinDisabled: !gameState.isWheelSpinDisabled })}
                                    className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${!gameState.isWheelSpinDisabled ? 'bg-zinc-950 border-zinc-800' : 'bg-red-900/10 border-red-500/50 shadow-lg shadow-red-900/20'}`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-xl ${gameState.isWheelSpinDisabled ? 'bg-red-500/20 text-red-500' : 'bg-green-500/20 text-green-500'}`}>
                                            <RotateCw size={20} />
                                        </div>
                                        <div className="text-left">
                                            <p className={`text-sm font-black uppercase tracking-widest ${gameState.isWheelSpinDisabled ? 'text-red-500' : 'text-white'}`}>Daily Spin Wheel</p>
                                            <p className="text-xs text-zinc-500 font-bold">{gameState.isWheelSpinDisabled ? 'Wheel is disabled' : 'Users can spin the wheel once a day'}</p>
                                        </div>
                                    </div>
                                    <div className={`w-12 h-6 rounded-full relative transition-colors ${gameState.isWheelSpinDisabled ? 'bg-red-500' : 'bg-green-500'}`}>
                                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${gameState.isWheelSpinDisabled ? 'left-7' : 'left-1'}`} />
                                    </div>
                                </button>

                                <button 
                                    onClick={() => setShowPointsEditor(true)}
                                    className="w-full flex items-center justify-between p-4 rounded-2xl border border-zinc-805 bg-zinc-95b hover:bg-zinc-950/70 border-zinc-800 bg-zinc-950 hover:bg-zinc-900 transition-all text-white group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500 group-hover:bg-amber-500/20 transition-all animate-pulse">
                                            <Zap size={20} />
                                        </div>
                                        <div className="text-left">
                                            <p className="text-sm font-black uppercase tracking-widest text-white">Scoring Configuration</p>
                                            <p className="text-xs text-zinc-500 font-bold">Customize points awarded for predictions and events</p>
                                        </div>
                                    </div>
                                    <ChevronRight size={16} className="text-zinc-500 group-hover:text-amber-500 transition-all transform group-hover:translate-x-1" />
                                </button>
                            </div>
                        </div>

                        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-black text-white flex items-center gap-2">
                                    <History className="text-emerald-400" /> Historical Weeks Manager
                                </h2>
                                <span className="text-xs font-black bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full border border-emerald-500/20">
                                    {(gameState.history || []).length} Completed
                                </span>
                            </div>

                            {(!gameState.history || gameState.history.length === 0) ? (
                                <div className="text-zinc-500 text-sm font-medium italic py-8 text-center bg-zinc-950/50 rounded-2xl border border-zinc-800/50">
                                    No completed weeks in history.
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                    {(gameState.history || []).map((entry, idx) => (
                                        <div key={idx} className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex justify-between items-center group hover:border-red-500/30 transition-all duration-300">
                                            <div className="space-y-1 bg-transparent">
                                                <div className="text-sm font-black text-white flex items-center gap-2">
                                                    <span>Week {entry.week}</span>
                                                    <span className="text-[10px] text-zinc-500 font-bold uppercase py-0.5 px-2 bg-zinc-900 border border-zinc-800 rounded">Part {entry.part}</span>
                                                </div>
                                                <div className="text-xs text-zinc-400 font-medium max-w-[220px] md:max-w-[280px] break-words line-clamp-2">
                                                    {entry.summary || `Week ${entry.week} results finalized.`}
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => handleDeleteWeek(entry.week)}
                                                disabled={isSyncing}
                                                className="p-2.5 bg-red-950/20 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all disabled:opacity-50"
                                                title={`Delete Week ${entry.week}`}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="bg-red-900/10 rounded-2xl border border-red-500/20 p-6">
                            <h2 className="text-xl font-black text-red-500 mb-6 flex items-center gap-2">
                                <Skull size={20} /> Danger Zone
                            </h2>
                            <p className="text-xs text-red-500/60 font-bold uppercase tracking-widest mb-6">Irreversible System Actions</p>
                            <button 
                                onClick={onResetGame}
                                className="w-full bg-red-600 hover:bg-red-500 text-white font-black py-4 px-6 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-red-900/20"
                            >
                                <Skull size={24} />
                                RESET ENTIRE SEASON
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
        </main>

        {/* Modals */}
        {confirmingEvent && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full">
                    <h3 className="text-xl font-bold text-white mb-2">Publish {confirmingEvent.toUpperCase()}?</h3>
                    <p className="text-zinc-400 text-sm mb-6">
                        This will lock in the result and make it visible to all players. This action cannot be easily undone.
                    </p>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => setConfirmingEvent(null)}
                            className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-2 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={() => handlePublishEvent(confirmingEvent)}
                            className="flex-1 bg-amber-600 hover:bg-amber-500 text-white font-bold py-2 rounded-lg transition-colors"
                        >
                            Publish
                        </button>
                    </div>
                </div>
            </div>
        )}

        {showResetConfirm && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full">
                    <div className="w-12 h-12 bg-red-900/20 rounded-full flex items-center justify-center mb-4 mx-auto">
                        <AlertTriangle className="text-red-500" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2 text-center">Reset Week {gameState.currentWeek}?</h3>
                    <p className="text-zinc-400 text-sm mb-6 text-center">
                        This will unpublish all results for the current week and <span className="text-red-400 font-bold">automatically reverse all points</span> awarded for predictions and alliance bonuses. This cannot be undone.
                    </p>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => setShowResetConfirm(false)}
                            className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-2 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={handleResetWeek}
                            className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-2 rounded-lg transition-colors"
                        >
                            Reset Everything
                        </button>
                    </div>
                </div>
            </div>
        )}

        {showAdvanceConfirm && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full">
                    <h3 className="text-xl font-bold text-white mb-2">Advance to Week {gameState.currentWeek + 1}?</h3>
                    <p className="text-zinc-400 text-sm mb-6">
                        This will finalize the current week, update history, and start the next week's cycle. Ensure all events are published.
                    </p>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => setShowAdvanceConfirm(false)}
                            className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-2 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={handleAdvanceWeek}
                            className="flex-1 bg-amber-600 hover:bg-amber-500 text-white font-bold py-2 rounded-lg transition-colors"
                        >
                            Advance Week
                        </button>
                    </div>
                </div>
            </div>
        )}

        {selectedUserForDetails && (() => {
            const currentUser = users?.find(u => u.id === selectedUserForDetails.id) || selectedUserForDetails;
            return (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
                <div className="bg-zinc-900 border-t sm:border border-zinc-800 rounded-t-2xl sm:rounded-2xl p-4 sm:p-6 max-w-2xl w-full h-[90vh] sm:h-auto sm:max-h-[90vh] overflow-y-auto custom-scrollbar">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-white flex items-center gap-3">
                            <img src={currentUser.avatar} className="w-10 h-10 rounded-full border border-zinc-700" alt="" />
                            {currentUser.username}'s Details
                        </h3>
                        <button onClick={() => setSelectedUserForDetails(null)} className="text-zinc-500 hover:text-white transition-colors">
                            <XCircle size={24} />
                        </button>
                    </div>
                    
                    <div className="space-y-6">
                        {/* Pool Draft Picks */}
                        <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-800">
                            <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <ShieldCheck size={16} className="text-emerald-400" /> Draft Picks
                            </h4>
                            {(() => {
                                const picks = (currentUser.draftedTeamIds || [])
                                    .map(id => gameState.houseguests.find(h => h.id === id))
                                    .filter(Boolean);
                                const slot1 = picks.find(h => h!.gender === 'female') || picks[0];
                                const slot2 = picks.find(h => h!.id !== slot1?.id && h!.gender === 'male') || picks.find(h => h!.id !== slot1?.id);
                                return (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <div className="text-xs text-zinc-500 mb-2 uppercase font-bold tracking-wider">
                                                {slot1 ? `${slot1.gender === 'female' ? 'Female' : 'Male'} Pick` : 'Pick 1 (Female)'}
                                            </div>
                                            <div className="text-base text-amber-400 font-bold bg-zinc-900 p-3 rounded-lg border border-zinc-800/50">
                                                {slot1?.name || 'None'}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-zinc-500 mb-2 uppercase font-bold tracking-wider">
                                                {slot2 ? `${slot2.gender === 'female' ? 'Female' : 'Male'} Pick` : 'Pick 2 (Male)'}
                                            </div>
                                            <div className="text-base text-amber-400 font-bold bg-zinc-900 p-3 rounded-lg border border-zinc-800/50">
                                                {slot2?.name || 'None'}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>

                        {/* Weekly Predictions */}
                        <AdminUserPredictionsManager
                            gameState={gameState}
                            users={users || []}
                            onUpdateUser={onUpdateUser}
                            onPatchState={onPatchState}
                            onNotification={onNotification}
                            initialUserId={currentUser.id}
                            key={currentUser.id}
                        />

                        {/* Vault Activity */}
                        <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-800">
                            <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 flex items-center justify-between">
                                <span className="flex items-center gap-2"><Vault size={16} className="text-yellow-400" /> Vault Activity</span>
                                { ((currentUser.lockedVaultBoxIds?.length || 0) > 0 || (currentUser.vaultAttempts || 0) > 0 || currentUser.vaultLockoutUntil) && (
                                    <button 
                                        onClick={() => {
                                            if(window.confirm('Reset all vault locks and tries for this user?')) {
                                                if (onUpdateUser) {
                                                    onUpdateUser(currentUser.id, { lockedVaultBoxIds: [], vaultAttempts: 0, vaultLockoutUntil: 0 });
                                                }
                                            }
                                        }}
                                        className="text-xs bg-zinc-800 hover:bg-zinc-700 text-white px-2 py-1 rounded transition-colors"
                                    >
                                        Reset Locks & Tries
                                    </button>
                                )}
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <div className="text-xs text-zinc-500 mb-2 uppercase font-bold tracking-wider">Total Tries</div>
                                    <div className="text-lg text-white font-bold bg-zinc-900 p-3 rounded-lg border border-zinc-800/50">
                                        {currentUser.vaultAttempts || 0}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-zinc-500 mb-2 uppercase font-bold tracking-wider">Locked Boxes</div>
                                    <div className="text-sm text-red-400 font-bold bg-zinc-900 p-3 rounded-lg border border-zinc-800/50">
                                        {currentUser.lockedVaultBoxIds?.length ? currentUser.lockedVaultBoxIds.join(', ') : 'None'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-zinc-500 mb-2 uppercase font-bold tracking-wider">Opened Boxes</div>
                                    <div className="text-sm text-emerald-400 font-bold bg-zinc-900 p-3 rounded-lg border border-zinc-800/50">
                                        {currentUser.openedVaultBoxIds?.length ? currentUser.openedVaultBoxIds.join(', ') : 'None'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Points History by Weeks and Dates */}
                        <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-800">
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                                    <History size={16} className="text-amber-400" /> Points History ({currentUser.lifetimePoints} PTS)
                                </h4>
                                <button
                                    onClick={() => {
                                        setSelectedUserForDetails(null);
                                        setSelectedUserForPoints(currentUser);
                                    }}
                                    className="text-xs bg-amber-600 hover:bg-amber-500 text-white font-bold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                                >
                                    <Edit size={13} /> Manage Points
                                </button>
                            </div>

                            {(() => {
                                const history = [...(currentUser.pointsHistory || [])];
                                if (history.length === 0) {
                                    return <div className="text-xs text-zinc-500 italic py-2">No point history recorded.</div>;
                                }

                                const grouped: Record<string, { weekLabel: string; weekNum: number; total: number; items: PointHistoryEntry[] }> = {};
                                history.forEach(entry => {
                                    const isGeneral = entry.week === undefined || entry.week === null;
                                    const weekNum = isGeneral ? -1 : Number(entry.week);
                                    const key = isGeneral ? 'general' : `w_${weekNum}`;
                                    const weekLabel = isGeneral ? 'General / Adjustments' : weekNum === 0 ? 'Pre-Season' : `Week ${weekNum}`;
                                    if (!grouped[key]) {
                                        grouped[key] = { weekLabel, weekNum, total: 0, items: [] };
                                    }
                                    grouped[key].total += entry.amount;
                                    grouped[key].items.push(entry);
                                });

                                const sortedGroups = Object.values(grouped).sort((a, b) => b.weekNum - a.weekNum);
                                sortedGroups.forEach(g => g.items.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)));

                                return (
                                    <div className="space-y-3 max-h-[350px] overflow-y-auto custom-scrollbar pr-1">
                                        {sortedGroups.map(g => (
                                            <div key={g.weekLabel} className="bg-zinc-900/60 border border-zinc-800 rounded-lg overflow-hidden">
                                                <div className="bg-zinc-900 px-3 py-1.5 border-b border-zinc-800 flex justify-between items-center text-xs">
                                                    <span className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                                                        <Calendar size={12} className="text-amber-400" /> {g.weekLabel}
                                                    </span>
                                                    <span className={`font-mono font-bold ${g.total >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                                        {g.total > 0 ? `+${g.total}` : g.total} PTS ({g.items.length})
                                                    </span>
                                                </div>
                                                <div className="p-2 space-y-1.5">
                                                    {g.items.map(item => (
                                                        <div key={item.id} className="flex justify-between items-center text-xs py-1 border-b border-zinc-800/40 last:border-0">
                                                            <div className="min-w-0 pr-2">
                                                                <div className="text-zinc-200 font-medium truncate">{item.reason}</div>
                                                                <div className="text-[10px] text-zinc-500 font-mono flex items-center gap-1 mt-0.5">
                                                                    <Clock size={10} className="text-zinc-600" />
                                                                    {item.timestamp ? (
                                                                        new Date(item.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) + ' · ' +
                                                                        new Date(item.timestamp).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
                                                                    ) : 'Date N/A'}
                                                                </div>
                                                            </div>
                                                            <span className={`font-mono font-bold shrink-0 ${item.amount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                                                {item.amount > 0 ? '+' : ''}{item.amount}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            </div>
            );
        })()}

        {selectedUserForPoints && (() => {
            const currentUser = users.find(u => u.id === selectedUserForPoints.id) || selectedUserForPoints;
            const rawHistory = currentUser.pointsHistory || [];

            // Unique weeks available in this user's history
            const availableWeeks = Array.from(
                new Set(
                    rawHistory.map(e => e.week !== undefined && e.week !== null ? Number(e.week) : 'general')
                )
            ).sort((a, b) => {
                if (a === 'general') return 1;
                if (b === 'general') return -1;
                return (b as number) - (a as number);
            });

            // Filter by search query
            const searchFiltered = rawHistory.filter(e => {
                if (!pointHistorySearch.trim()) return true;
                const q = pointHistorySearch.toLowerCase();
                const matchesReason = e.reason?.toLowerCase().includes(q);
                const matchesWeek = e.week !== undefined && `week ${e.week}`.toLowerCase().includes(q);
                const matchesAmount = String(e.amount).includes(q);
                return Boolean(matchesReason || matchesWeek || matchesAmount);
            });

            // Filter by week
            const filteredEntries = searchFiltered.filter(e => {
                if (pointHistoryWeekFilter === 'all') return true;
                if (pointHistoryWeekFilter === 'general') return e.week === undefined || e.week === null;
                return Number(e.week) === Number(pointHistoryWeekFilter);
            });

            // Group by Week
            const groupedByWeek = filteredEntries.reduce<Record<string, {
                weekLabel: string;
                weekNum: number;
                totalPoints: number;
                entries: PointHistoryEntry[];
            }>>((acc, entry) => {
                const isGeneral = entry.week === undefined || entry.week === null;
                const weekNum = isGeneral ? -1 : Number(entry.week);
                const key = isGeneral ? 'general' : `week_${weekNum}`;
                const weekLabel = isGeneral 
                    ? 'General / Other Adjustments' 
                    : weekNum === 0 
                        ? 'Pre-Season' 
                        : `Week ${weekNum}`;

                if (!acc[key]) {
                    acc[key] = {
                        weekLabel,
                        weekNum,
                        totalPoints: 0,
                        entries: []
                    };
                }
                acc[key].totalPoints += entry.amount;
                acc[key].entries.push(entry);
                return acc;
            }, {});

            // Sort week groups descending (highest week first, then pre-season, then general)
            const sortedWeekGroups = Object.values(groupedByWeek).sort((a, b) => b.weekNum - a.weekNum);

            // Within each week group, sort entries chronologically by date
            sortedWeekGroups.forEach(group => {
                group.entries.sort((a, b) => {
                    const timeA = a.timestamp || 0;
                    const timeB = b.timestamp || 0;
                    return pointHistorySortOrder === 'desc' ? timeB - timeA : timeA - timeB;
                });
            });

            const formatEntryDate = (timestamp?: number) => {
                if (!timestamp) return 'Date N/A';
                const d = new Date(timestamp);
                if (isNaN(d.getTime())) return 'Date N/A';
                return d.toLocaleDateString(undefined, { 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric' 
                }) + ' · ' + d.toLocaleTimeString(undefined, { 
                    hour: 'numeric', 
                    minute: '2-digit' 
                });
            };

            return (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
                <div className="bg-zinc-900 border-t sm:border border-zinc-800 rounded-t-2xl sm:rounded-2xl p-4 sm:p-6 max-w-4xl w-full h-[90vh] sm:h-auto sm:max-h-[90vh] overflow-y-auto custom-scrollbar">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-white flex items-center gap-3">
                            <img src={currentUser.avatar} className="w-10 h-10 rounded-full border border-zinc-700" alt="" />
                            Adjust Points for {currentUser.username}
                        </h3>
                        <button onClick={() => setSelectedUserForPoints(null)} className="text-zinc-500 hover:text-white transition-colors">
                            <XCircle size={24} />
                        </button>
                    </div>

                    <div className="flex flex-col-reverse md:grid md:grid-cols-12 gap-6">
                        {/* Left Column: Add New Points */}
                        <div className="md:col-span-5">
                            <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4">Add Manual Points</h4>
                            <div className="space-y-4 mb-6">
                                <div>
                                    <label className="text-xs text-zinc-500 uppercase font-bold block mb-1">Amount (Negative to subtract)</label>
                                    <input 
                                        type="number" 
                                        value={manualPoints.amount}
                                        onChange={(e) => setManualPoints({ ...manualPoints, amount: parseInt(e.target.value) || 0 })}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white outline-none focus:border-amber-500"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-zinc-500 uppercase font-bold block mb-1">Reason</label>
                                    <input 
                                        type="text" 
                                        placeholder="e.g. Manual Correction, Bonus for participation"
                                        value={manualPoints.reason}
                                        onChange={(e) => setManualPoints({ ...manualPoints, reason: e.target.value })}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white outline-none focus:border-amber-500"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-zinc-500 uppercase font-bold block mb-1">Week</label>
                                    <input 
                                        type="number" 
                                        min="0"
                                        value={manualPoints.week}
                                        onChange={(e) => setManualPoints({ ...manualPoints, week: parseInt(e.target.value) || 0 })}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white outline-none focus:border-amber-500"
                                    />
                                </div>
                                <button 
                                    onClick={handleAddManualPoints}
                                    className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 rounded-lg transition-colors"
                                >
                                    Apply Adjustment
                                </button>
                            </div>
                        </div>

                        {/* Right Column: Point History (Organized by Weeks and Dates) */}
                        <div className="md:col-span-7 flex flex-col min-h-0">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                <div>
                                    <h4 className="text-sm font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                                        <History size={16} className="text-amber-400" /> Point History
                                    </h4>
                                    <p className="text-[11px] text-zinc-500 font-medium">
                                        Organized by week and date
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs bg-zinc-800 text-zinc-300 px-2.5 py-1 rounded-md font-mono font-bold">
                                        Total: <span className="text-amber-400 font-black">{currentUser.lifetimePoints} PTS</span>
                                    </span>
                                </div>
                            </div>

                            {/* Filter & Sort Controls */}
                            <div className="space-y-2 mb-3 bg-zinc-950/60 p-2.5 rounded-xl border border-zinc-800">
                                {/* Search */}
                                <div className="relative">
                                    <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                                    <input 
                                        type="text"
                                        placeholder="Search reasons or points..."
                                        value={pointHistorySearch}
                                        onChange={(e) => setPointHistorySearch(e.target.value)}
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-7 pr-7 py-1.5 text-xs text-white placeholder-zinc-500 outline-none focus:border-amber-500"
                                    />
                                    {pointHistorySearch && (
                                        <button 
                                            onClick={() => setPointHistorySearch('')}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                                        >
                                            <X size={12} />
                                        </button>
                                    )}
                                </div>

                                {/* Week filter and Date sort row */}
                                <div className="flex flex-wrap items-center gap-2">
                                    <div className="flex-1 min-w-[140px] flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1">
                                        <Filter size={12} className="text-zinc-500 shrink-0" />
                                        <select 
                                            value={pointHistoryWeekFilter} 
                                            onChange={(e) => setPointHistoryWeekFilter(e.target.value)}
                                            className="w-full bg-transparent text-xs text-white font-medium outline-none cursor-pointer"
                                        >
                                            <option value="all" className="bg-zinc-900 text-white">All Weeks ({rawHistory.length})</option>
                                            {availableWeeks.map(wk => (
                                                <option key={String(wk)} value={String(wk)} className="bg-zinc-900 text-white">
                                                    {wk === 'general' ? 'General / Other' : wk === 0 ? 'Pre-Season' : `Week ${wk}`}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <button 
                                        type="button"
                                        onClick={() => setPointHistorySortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                                        className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white px-2.5 py-1 rounded-lg text-xs font-medium transition-colors shrink-0"
                                        title="Sort by date"
                                    >
                                        <ArrowUpDown size={12} className="text-amber-400 shrink-0" />
                                        <span>Date: {pointHistorySortOrder === 'desc' ? 'Newest' : 'Oldest'}</span>
                                    </button>
                                </div>
                            </div>

                            {/* Grouped Week List */}
                            <div className="space-y-3 max-h-[460px] overflow-y-auto custom-scrollbar pr-1">
                                {sortedWeekGroups.map(group => (
                                    <div key={group.weekLabel} className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
                                        {/* Week Header */}
                                        <div className="bg-zinc-900/90 px-3 py-2 border-b border-zinc-800/80 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Calendar size={13} className="text-amber-400 shrink-0" />
                                                <span className="text-xs font-bold text-white uppercase tracking-wider">
                                                    {group.weekLabel}
                                                </span>
                                                <span className="text-[10px] text-zinc-500 font-bold bg-zinc-800 px-1.5 py-0.5 rounded">
                                                    {group.entries.length} {group.entries.length === 1 ? 'entry' : 'entries'}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <span className="text-[10px] text-zinc-400 uppercase font-bold">Week Net:</span>
                                                <span className={`text-xs font-mono font-black ${group.totalPoints >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                                    {group.totalPoints > 0 ? `+${group.totalPoints}` : group.totalPoints} PTS
                                                </span>
                                            </div>
                                        </div>

                                        {/* Entries sorted by date */}
                                        <div className="p-2 space-y-2">
                                            {group.entries.map((entry) => (
                                                <div key={entry.id} className="bg-zinc-900/50 p-2.5 rounded-lg border border-zinc-800/80 hover:border-zinc-700 transition-colors">
                                                    {editingPointEntryId === entry.id ? (
                                                        <div className="space-y-2">
                                                            <div>
                                                                <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-0.5">Points</label>
                                                                <input 
                                                                    type="number" 
                                                                    value={editPointForm.amount}
                                                                    onChange={(e) => setEditPointForm({ ...editPointForm, amount: parseInt(e.target.value) || 0 })}
                                                                    className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-white text-xs font-mono"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-0.5">Reason</label>
                                                                <input 
                                                                    type="text" 
                                                                    value={editPointForm.reason}
                                                                    onChange={(e) => setEditPointForm({ ...editPointForm, reason: e.target.value })}
                                                                    className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-white text-xs"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-0.5">Week Number</label>
                                                                <input 
                                                                    type="number" 
                                                                    min="0"
                                                                    placeholder="Week"
                                                                    value={editPointForm.week}
                                                                    onChange={(e) => setEditPointForm({ ...editPointForm, week: parseInt(e.target.value) || 0 })}
                                                                    className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-white text-xs font-mono"
                                                                />
                                                            </div>
                                                            <div className="flex gap-2 pt-1">
                                                                <button 
                                                                    onClick={() => handleEditPointEntry(entry.id)}
                                                                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-1.5 rounded transition-colors"
                                                                >
                                                                    Save
                                                                </button>
                                                                <button 
                                                                    onClick={() => setEditingPointEntryId(null)}
                                                                    className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold py-1.5 rounded transition-colors"
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <div className="flex justify-between items-start gap-2 mb-1.5">
                                                                <div className="text-xs font-medium text-white leading-snug break-words flex-1">
                                                                    {entry.reason}
                                                                </div>
                                                                <div className={`text-xs font-mono font-bold shrink-0 px-2 py-0.5 rounded ${
                                                                    entry.amount >= 0 
                                                                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                                                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                                                }`}>
                                                                    {entry.amount > 0 ? '+' : ''}{entry.amount} PTS
                                                                </div>
                                                            </div>

                                                            <div className="flex flex-wrap justify-between items-center gap-2 pt-1.5 border-t border-zinc-800/60">
                                                                <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 font-mono">
                                                                    <Clock size={11} className="text-zinc-500 shrink-0" />
                                                                    <span>{formatEntryDate(entry.timestamp)}</span>
                                                                </div>

                                                                <div className="flex gap-1.5 items-center">
                                                                    {confirmDeletePointId === entry.id ? (
                                                                        <div className="flex items-center gap-1.5 bg-red-950/30 border border-red-500/20 px-2 py-0.5 rounded">
                                                                            <span className="text-[10px] text-red-400 font-bold uppercase">Delete?</span>
                                                                            <button
                                                                                onClick={() => {
                                                                                    handleDeletePointEntry(entry.id);
                                                                                    setConfirmDeletePointId(null);
                                                                                }}
                                                                                className="text-emerald-400 hover:text-emerald-300 text-xs font-black px-1.5 py-0.5 rounded border border-emerald-500/30 bg-emerald-950/20 transition-colors uppercase"
                                                                            >
                                                                                Yes
                                                                            </button>
                                                                            <button
                                                                                onClick={() => setConfirmDeletePointId(null)}
                                                                                className="text-zinc-400 hover:text-zinc-300 text-xs font-bold px-1.5 py-0.5 rounded border border-zinc-500/30 bg-zinc-950/20 transition-colors uppercase"
                                                                            >
                                                                                No
                                                                            </button>
                                                                        </div>
                                                                    ) : (
                                                                        <>
                                                                            <button 
                                                                                onClick={() => {
                                                                                    setEditingPointEntryId(entry.id);
                                                                                    setEditPointForm({ 
                                                                                        amount: entry.amount, 
                                                                                        reason: entry.reason, 
                                                                                        week: entry.week !== undefined ? entry.week : (gameState.currentWeek || 1)
                                                                                    });
                                                                                }}
                                                                                className="p-1 text-zinc-400 hover:text-amber-400 transition-colors rounded hover:bg-zinc-800"
                                                                                title="Edit"
                                                                            >
                                                                                <Edit size={13} />
                                                                            </button>
                                                                            <button 
                                                                                onClick={() => {
                                                                                    setConfirmDeletePointId(entry.id);
                                                                                }}
                                                                                className="p-1 text-zinc-400 hover:text-red-400 transition-colors rounded hover:bg-zinc-800"
                                                                                title="Delete"
                                                                            >
                                                                                <Trash2 size={13} />
                                                                            </button>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}

                                {sortedWeekGroups.length === 0 && (
                                    <div className="text-center py-8 bg-zinc-950/50 rounded-xl border border-zinc-800/80 p-4">
                                        <p className="text-xs text-zinc-400 font-medium">
                                            {rawHistory.length === 0 ? 'No point history recorded for this user.' : 'No entries match your current week or search filter.'}
                                        </p>
                                        {(pointHistoryWeekFilter !== 'all' || pointHistorySearch) && (
                                            <button 
                                                onClick={() => {
                                                    setPointHistoryWeekFilter('all');
                                                    setPointHistorySearch('');
                                                }}
                                                className="mt-2 text-xs text-amber-400 hover:underline font-bold"
                                            >
                                                Clear filters
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            );
        })()}

        {showPointsEditor && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <Zap className="text-amber-400" /> Edit Scoring Configuration
                    </h3>
                    <div className="space-y-4">
                        {Object.entries(pointValues).map(([key, value]) => (
                            <div key={key} className="flex items-center justify-between bg-zinc-950 p-3 rounded-lg border border-zinc-800">
                                <label className="text-sm text-zinc-300 font-medium">{key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')}</label>
                                <input 
                                    type="number" 
                                    value={value as number}
                                    onChange={(e) => setPointValues({...pointValues, [key]: parseInt(e.target.value) || 0})}
                                    className="bg-zinc-900 border border-zinc-700 rounded p-2 text-white w-24 text-right"
                                />
                            </div>
                        ))}
                    </div>
                    <div className="flex gap-3 mt-6">
                        <button 
                            onClick={() => setShowPointsEditor(false)}
                            className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded-xl transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={handleSavePoints}
                            className="flex-1 bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
                        >
                            <Save size={18} /> Save Configuration
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default AdminDashboard;
