
import React, { useState } from 'react';
import { UserProfile, Houseguest } from '../types';
import { Users, X, Shield, ShieldAlert, Ban, CheckCircle, Search, Gift, Plus, Minus, Trash2, AlertTriangle, CreditCard, Trophy, Users2, Eye, History, Lock, Unlock } from 'lucide-react';
import { AvatarDisplay } from './AvatarDisplay';

interface Props {
  users: UserProfile[];
  houseguests: Houseguest[];
  gameState: { currentWeek: number };
  onUpdateUser: (updatedUser: UserProfile) => void;
  onDeleteUser: (userId: string) => void;
  onViewDetails?: (user: UserProfile) => void;
  onEditPoints?: (user: UserProfile) => void;
  onClose: () => void;
}

const AdminPlayerManager: React.FC<Props> = ({ users, houseguests, gameState, onUpdateUser, onDeleteUser, onViewDetails, onEditPoints, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [pointsMenuId, setPointsMenuId] = useState<string | null>(null);
  const [customPoints, setCustomPoints] = useState('50');
  const [customReason, setCustomReason] = useState('Admin Adjustment');
  const [userToDelete, setUserToDelete] = useState<UserProfile | null>(null);

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdjustPoints = (user: UserProfile, multiplier: number) => {
      const amount = parseInt(customPoints);
      if (isNaN(amount) || amount <= 0) return;

      const newEntry = {
          id: Date.now().toString(),
          timestamp: Date.now(),
          amount: amount * multiplier,
          reason: customReason || 'Admin Adjustment',
          week: gameState.currentWeek
      };

      onUpdateUser({
          ...user,
          lifetimePoints: Math.max(0, user.lifetimePoints + (amount * multiplier)),
          pointsHistory: [...(user.pointsHistory || []), newEntry]
      });
      setPointsMenuId(null);
      setCustomReason('Admin Adjustment');
  };

  const handleToggleBan = (user: UserProfile) => {
      onUpdateUser({
          ...user,
          isBanned: !user.isBanned
      });
  };

  const handleToggleDraftLock = (user: UserProfile) => {
      const nextLocked = !user.isDraftLocked;
      onUpdateUser({
          ...user,
          isDraftLocked: nextLocked,
          isDraftExplicitlyUnlocked: !nextLocked
      });
  };

  const handleTogglePayment = (user: UserProfile) => {
      let nextStatus: 'unpaid' | 'pending' | 'paid';
      
      if (user.paymentStatus === 'paid') {
          nextStatus = 'unpaid';
      } else {
          nextStatus = 'paid';
      }

      onUpdateUser({
          ...user,
          paymentStatus: nextStatus,
          isPaid: nextStatus === 'paid'
      });
  };

  const handleSetUnpaid = (user: UserProfile) => {
      onUpdateUser({
          ...user,
          paymentStatus: 'unpaid',
          isPaid: false
      });
  };

  const confirmDelete = () => {
      if (userToDelete) {
          onDeleteUser(userToDelete.id);
          setUserToDelete(null);
      }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in zoom-in-95 duration-300">
      <div className="bg-stone-900/95 border border-stone-700/50 w-full max-w-4xl h-full sm:h-[80vh] rounded-none sm:rounded-2xl flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden relative">
        
        {/* Header */}
        <div className="p-6 border-b border-stone-700/50 flex items-center justify-between bg-stone-800/30">
          <div className="flex items-center gap-4">
            <div className="bg-amber-500/20 p-2 rounded-lg border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
              <ShieldAlert size={24} className="text-amber-400" />
            </div>
            <div>
              <h2 className="font-brand text-2xl text-stone-100 uppercase tracking-wider drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">Player Management</h2>
              <p className="text-xs text-stone-500 font-bold uppercase tracking-widest">Moderation & Scoring Console</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-stone-700/50 rounded-full transition-colors text-stone-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-stone-700/50 bg-stone-800/30 flex flex-col sm:flex-row gap-4">
            <div className="relative w-full sm:flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-600" size={16} />
                <input 
                    type="text" 
                    placeholder="Search players..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-stone-950/60 border border-stone-700/50 rounded-lg py-2 pl-10 pr-4 text-sm text-stone-100 focus:border-amber-400 focus:outline-none transition-colors"
                />
            </div>
            <div className="flex items-center gap-4 align-end sm:justify-end">
                <div className="text-xs font-black text-stone-600 uppercase tracking-widest bg-stone-950/60 border border-stone-700/50 px-3 py-2 rounded-lg">
                    {filteredUsers.length} TOTAL
                </div>
                <div className="text-xs font-black text-amber-400 uppercase tracking-widest bg-amber-500/10 border border-amber-500/30 px-3 py-2 rounded-lg animate-pulse">
                    {users.filter(u => u.paymentStatus === 'pending').length} PENDING VERIFICATION
                </div>
            </div>
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar relative">
            <div className="space-y-2">
                {filteredUsers.map(user => {
                    const isBanned = user.isBanned || false;
                    const isAdmin = user.role === 'admin';
                    const showPointsMenu = pointsMenuId === user.id;

                    return (
                        <div key={user.id} className={`flex flex-col rounded-xl border transition-all overflow-hidden ${isBanned ? 'bg-red-950/10 border-red-900/50' : 'bg-stone-900/60 border-stone-700/50 hover:border-amber-400 shadow-[inset_0_0_20px_rgba(245,158,11,0.05)]'}`}>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-4">
                                <div className="flex items-center gap-4 w-full sm:w-auto">
                                    <div className="relative flex-shrink-0">
                                        <AvatarDisplay user={user} className={`w-12 h-12 rounded-lg bg-stone-800/50 border-2 ${isBanned ? 'border-red-500 grayscale' : 'border-stone-700/50'}`} />
                                        {isBanned && (
                                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                                                <Ban size={20} className="text-red-500" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className={`font-bold text-sm tracking-wide truncate ${isBanned ? 'text-red-400 line-through' : 'text-stone-100'}`}>{user.username}</h3>
                                            {(user.badges || []).includes('VIP_High_Roller') && (
                                                <span className="flex-shrink-0 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-[9px] px-2 py-0.5 rounded uppercase font-black tracking-wider border border-amber-300 shadow-sm">
                                                    VIP
                                                </span>
                                            )}
                                            {isAdmin && <span className="flex-shrink-0 bg-amber-500/20 text-amber-400 text-[9px] px-2 py-0.5 rounded uppercase font-black tracking-wider border border-amber-500/30 shadow-[0_0_8px_rgba(245,158,11,0.2)]">Admin</span>}
                                            {isBanned && <span className="flex-shrink-0 bg-red-500/20 text-red-400 text-[9px] px-2 py-0.5 rounded uppercase font-black tracking-wider border border-red-500/30">Expelled</span>}
                                            {user.paymentStatus === 'pending' && <span className="flex-shrink-0 bg-amber-500 text-black text-[9px] px-2 py-0.5 rounded uppercase font-black tracking-wider border-2 border-black shadow-[2px_2px_0_rgba(245,158,11,0.3)] animate-pulse">VERIFICATION REQUIRED</span>}
                                            {user.paymentStatus === 'paid' && <span className="flex-shrink-0 bg-green-500 text-white text-[9px] px-2 py-0.5 rounded uppercase font-black tracking-wider border-2 border-black shadow-[2px_2px_0_rgba(34,197,94,0.3)]">VERIFIED PREMIUM</span>}
                                        </div>
                                        <p className="text-[10px] text-stone-600 font-mono truncate">
                                            Joined: {user.joinedDate} • <span className="text-amber-400 font-bold">{user.lifetimePoints} PTS</span>
                                            {user.isDraftLocked ? (
                                                <span className="ml-2 text-red-500 font-bold">🔒 DRAFT LOCKED</span>
                                            ) : (
                                                <span className="ml-2 text-green-500 font-bold">🔓 DRAFT OPEN</span>
                                            )}
                                        </p>
                                        <div className="flex gap-4 mt-1 flex-wrap">
                                            <div className="flex items-center gap-1.5 min-w-0" title="Female Pick">
                                                <Users2 size={10} className="text-amber-500 flex-shrink-0" />
                                                <span className="text-[10px] text-stone-400 font-bold truncate">
                                                    F: {(user.draftedTeamIds || []).map(id => houseguests.find(h => h.id === id && h.gender === 'female')?.name).filter(Boolean)[0] || 'None'}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5 min-w-0" title="Male Pick">
                                                <Users2 size={10} className="text-indigo-400 flex-shrink-0" />
                                                <span className="text-[10px] text-stone-400 font-bold truncate">
                                                    M: {(user.draftedTeamIds || []).map(id => houseguests.find(h => h.id === id && h.gender === 'male')?.name).filter(Boolean)[0] || 'None'}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5 flex-shrink-0" title="Vault Tries / Lockouts">
                                                <Lock size={10} className="text-amber-400" />
                                                <span className="text-[10px] text-stone-400 font-bold">
                                                    {user.vaultAttempts || 0} Tries
                                                    {((user.lockedVaultBoxIds?.length || 0) > 0) && <span className="text-red-400 ml-1">({user.lockedVaultBoxIds!.length} Locked)</span>}
                                                    {(user.vaultLockoutUntil && user.vaultLockoutUntil > Date.now()) && <span className="text-red-400 ml-1">⏱️ Locked Out</span>}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 justify-end sm:justify-start">
                                    <button 
                                        onClick={() => onViewDetails?.(user)}
                                        className="p-3 sm:p-2 rounded-lg bg-indigo-900/40 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white transition-all flex-1 sm:flex-none flex items-center justify-center"
                                        title="View Predictions & History"
                                    >
                                        <Eye size={18} className="sm:w-4 sm:h-4" />
                                    </button>
                                    <button 
                                        onClick={() => onEditPoints?.(user)}
                                        className="p-3 sm:p-2 rounded-lg bg-amber-900/40 text-amber-400 border border-amber-500/30 hover:bg-amber-600 hover:text-white transition-all flex-1 sm:flex-none flex items-center justify-center"
                                        title="Full Points Management"
                                    >
                                        <History size={18} className="sm:w-4 sm:h-4" />
                                    </button>

                                    {!isAdmin && (
                                        <>
                                            <button 
                                                onClick={() => handleTogglePayment(user)}
                                                className={`p-2 rounded-lg transition-all ${
                                                    user.paymentStatus === 'paid' 
                                                    ? 'bg-green-600 hover:bg-green-500 text-white shadow-[0_0_15px_rgba(22,163,74,0.3)]' 
                                                    : user.paymentStatus === 'pending'
                                                        ? 'bg-amber-500 hover:bg-amber-400 text-white shadow-[0_0_15px_rgba(245,158,11,0.3)] animate-pulse'
                                                        : 'bg-stone-800/50 text-stone-400 border border-stone-700/50 hover:bg-stone-600 hover:text-white transition-all'
                                                }`}
                                                title={user.paymentStatus === 'paid' ? "Mark as Unpaid" : user.paymentStatus === 'pending' ? "Verify & Approve" : "Approve Payment"}
                                            >
                                                {user.paymentStatus === 'pending' ? <CheckCircle size={16} /> : <CreditCard size={16} />}
                                            </button>
                                            {user.paymentStatus === 'pending' && (
                                                <button 
                                                    onClick={() => handleSetUnpaid(user)}
                                                    className="p-2 rounded-lg bg-red-600/20 text-red-500 border border-red-500/30 hover:bg-red-500 hover:text-white transition-all"
                                                    title="Reject Verification"
                                                >
                                                    <X size={16} />
                                                </button>
                                            )}
                                            <button 
                                                onClick={() => handleToggleDraftLock(user)}
                                                className={`p-2 rounded-lg transition-all ${
                                                    user.isDraftLocked 
                                                    ? 'bg-amber-950/50 text-amber-500 border border-amber-900/50 hover:bg-amber-900/50 hover:text-amber-400' 
                                                    : 'bg-green-950/50 text-green-500 border border-green-900/50 hover:bg-green-900/50 hover:text-green-400'
                                                }`}
                                                title={user.isDraftLocked ? "Unlock / Re-open Pool Picks" : "Lock Pool Picks"}
                                            >
                                                {user.isDraftLocked ? <Lock size={16} /> : <Unlock size={16} />}
                                            </button>
                                            <button 
                                                onClick={() => setPointsMenuId(showPointsMenu ? null : user.id)}
                                                className={`p-2 rounded-lg transition-all ${showPointsMenu ? 'bg-amber-400 text-black shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 'bg-stone-800/50 text-stone-400 hover:bg-stone-700 transition-colors'}`}
                                                title="Adjust Points"
                                            >
                                                <Gift size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleToggleBan(user)}
                                                className={`p-2 rounded-lg transition-all ${
                                                    isBanned 
                                                    ? 'bg-green-600 hover:bg-green-500 text-white shadow-[0_0_15px_rgba(22,163,74,0.3)]' 
                                                    : 'bg-red-950/50 text-red-400 border border-red-900/50 hover:bg-red-900/80 hover:text-white'
                                                }`}
                                                title={isBanned ? "Unban" : "Ban"}
                                            >
                                                {isBanned ? <CheckCircle size={16} /> : <Ban size={16} />}
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setUserToDelete(user);
                                                }}
                                                className="p-2 rounded-lg transition-colors bg-stone-800/50 text-stone-600 hover:bg-red-600 hover:text-white"
                                                title="Delete User"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </>
                                    )}
                                    {isAdmin && (
                                        <div className="p-2 opacity-50 cursor-not-allowed">
                                            <Shield size={16} className="text-stone-800" />
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {/* Points Adjustment Menu */}
                            {showPointsMenu && (
                                <div className="px-4 pb-4 pt-0 animate-in slide-in-from-top-2">
                                    <div className="bg-stone-950/60 p-3 rounded-lg border border-stone-700/50 flex flex-col gap-3 shadow-[inset_0_0_20px_rgba(245,158,11,0.05)]">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <span className="text-[10px] font-bold text-stone-600 uppercase">Adjust Amount:</span>
                                            <input 
                                                type="number" 
                                                value={customPoints}
                                                onChange={(e) => setCustomPoints(e.target.value)}
                                                className="w-20 bg-stone-950/80 border border-stone-700/50 rounded px-2 py-1 text-sm text-stone-100 focus:border-amber-400 outline-none font-mono transition-colors"
                                            />
                                            <div className="flex items-center gap-2 w-full sm:w-auto sm:ml-auto">
                                                <button 
                                                    onClick={() => handleAdjustPoints(user, 1)}
                                                    className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded font-bold text-xs uppercase tracking-wider shadow-[0_0_10px_rgba(22,163,74,0.3)] transition-all"
                                                >
                                                    <Plus size={12} /> Add
                                                </button>
                                                <button 
                                                    onClick={() => handleAdjustPoints(user, -1)}
                                                    className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded font-bold text-xs uppercase tracking-wider shadow-[0_0_10px_rgba(239,68,68,0.3)] transition-all"
                                                >
                                                    <Minus size={12} /> Remove
                                                </button>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-3">
                                            <span className="text-[10px] font-bold text-stone-600 uppercase w-full sm:w-[90px]">Reason:</span>
                                            <input 
                                                type="text" 
                                                value={customReason}
                                                onChange={(e) => setCustomReason(e.target.value)}
                                                placeholder="e.g., Won secret power"
                                                className="flex-1 min-w-[200px] w-full bg-stone-950/80 border border-stone-700/50 rounded px-2 py-1 text-sm text-stone-100 focus:border-amber-400 outline-none transition-colors"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
                {filteredUsers.length === 0 && (
                    <div className="text-center py-12 text-stone-800">
                        <p className="uppercase font-bold text-xs tracking-widest">No players found matching criteria</p>
                    </div>
                )}
            </div>

            {/* Deletion Confirmation Modal */}
            {userToDelete && (
                <div className="absolute inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-stone-950 border border-red-500/50 p-6 rounded-2xl w-full max-w-sm shadow-[0_0_50px_rgba(0,0,0,0.8)] relative">
                        <div className="flex flex-col items-center text-center mb-6">
                            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mb-4 border border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.2)]">
                                <Trash2 size={32} className="text-red-500" />
                            </div>
                            <h3 className="font-brand text-xl text-white uppercase mb-2 drop-shadow-[0_0_8px_rgba(239,68,68,0.3)]">Delete Account?</h3>
                            <p className="text-stone-400/70 text-sm">
                                Are you sure you want to delete <strong className="text-white">{userToDelete.username}</strong>? 
                                <br/>This action cannot be undone.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setUserToDelete(null)}
                                className="flex-1 py-3 rounded-lg bg-stone-900/50 hover:bg-stone-800 text-stone-100 font-bold uppercase text-xs transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={confirmDelete}
                                className="flex-1 py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-black uppercase text-xs shadow-[0_0_15px_rgba(239,68,68,0.3)] transition-all"
                            >
                                Confirm Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default AdminPlayerManager;
