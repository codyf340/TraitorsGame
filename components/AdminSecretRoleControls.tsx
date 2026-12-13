import React, { useCallback, useEffect, useState } from 'react';
import {
  CastleGameClientView,
  CastleGamePhase,
  CastleSecretRole,
  UserProfile
} from '../types';
import {
  Eye,
  EyeOff,
  Flame,
  Lock,
  Play,
  RefreshCw,
  Shield,
  Skull,
  Unlock,
  UserCheck,
  Users,
  ChevronLeft,
  ChevronRight,
  RotateCw
} from 'lucide-react';

interface AdminSecretRoleControlsProps {
  user: UserProfile;
  refreshSignal: number;
  onOpenGame: () => void;
  onStatusChange?: () => void;
  onNotify?: (msg: string) => void;
}

const PHASE_OPTIONS: { id: CastleGamePhase; label: string }[] = [
  { id: 'role_reveal', label: 'Role Reveal' },
  { id: 'round_table', label: 'Round Table' },
  { id: 'banishment_reveal', label: 'Reveal Votes' },
  { id: 'night_turret', label: 'Night Turret' },
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'game_over', label: 'End & Unmask' }
];

export const AdminSecretRoleControls: React.FC<AdminSecretRoleControlsProps> = ({
  user,
  refreshSignal,
  onOpenGame,
  onStatusChange,
  onNotify
}) => {
  const [game, setGame] = useState<CastleGameClientView | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showRoles, setShowRoles] = useState(false);

  const fetchGame = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/castle-game?userId=${encodeURIComponent(user.id)}`
      );
      if (!res.ok) return;
      const data: CastleGameClientView = await res.json();
      setGame(data);
      setError(null);
    } catch {
      // ignore transient network errors
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    fetchGame();
  }, [fetchGame, refreshSignal]);

  const sendAction = async (
    action: string,
    payload: Record<string, any> = {},
    key?: string,
    successMessage?: string
  ) => {
    setBusyKey(key || action);
    setError(null);
    try {
      const res = await fetch('/api/castle-game/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, action, payload })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not update game.');
        if (data.view) setGame(data.view);
      } else {
        setGame(data);
        if (onStatusChange) onStatusChange();
        if (successMessage && onNotify) onNotify(successMessage);
      }
    } catch {
      setError('Connection issue. Please try again.');
    } finally {
      setBusyKey(null);
    }
  };

  if (loading && !game) {
    return (
      <div className="pt-5 border-t border-[#3A2B1B]">
        <p className="text-xs text-[#9E8E78]">Loading Secret Role Game controls...</p>
      </div>
    );
  }

  if (!game) return null;

  const totalMembers = game.players.length;
  const traitorCount = game.players.filter((p) => p.role === 'traitor').length;
  const faithfulCount = game.players.filter((p) => p.role === 'faithful').length;
  const openedCount = game.players.filter((p) => p.hasRevealedRole).length;
  const currentPhaseLabel =
    PHASE_OPTIONS.find((p) => p.id === game.phase)?.label || 'Role Reveal';

  return (
    <div className="space-y-5 pt-5 border-t border-[#3A2B1B]">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9A44C]">
            Secret Role Game
          </p>
          <h3 className="text-xl font-display font-bold text-[#F5EDE0] mt-0.5">
            Faithful &amp; Traitor Assignment Controls
          </h3>
          <p className="text-xs text-[#A89882] mt-0.5 tabular-nums">
            {totalMembers} {totalMembers === 1 ? 'member' : 'members'} enrolled &middot;{' '}
            {showRoles
              ? `${traitorCount} ${traitorCount === 1 ? 'Traitor' : 'Traitors'} · ${faithfulCount} Faithful`
              : `${openedCount}/${totalMembers} opened letter`}{' '}
            &middot; Day {game.day} ({currentPhaseLabel})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowRoles((prev) => !prev)}
            className={`px-3 py-1.5 rounded-[3px] text-xs font-medium border transition-colors flex items-center gap-1.5 ${
              showRoles
                ? 'bg-[#7D1922]/25 border-[#8E2A34] text-[#F2D5D8]'
                : 'bg-[#1A130F] border-[#453520] text-[#EFE6D7] hover:border-[#8F6F36]'
            }`}
          >
            {showRoles ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{showRoles ? 'Hide Roles' : 'Show Roles'}</span>
          </button>

          <button
            type="button"
            disabled={!!busyKey || totalMembers === 0}
            onClick={() => {
              if (
                window.confirm(
                  'Deal brand-new random secret roles to all signed-up members and reset to Day 1?'
                )
              ) {
                sendAction(
                  'admin_redeal_roles',
                  {},
                  'redeal',
                  'Fresh secret roles dealt to all members.'
                );
              }
            }}
            className="px-3 py-1.5 rounded-[3px] text-xs font-medium bg-[#1A130F] border border-[#453520] text-[#EFE6D7] hover:border-[#8F6F36] transition-colors flex items-center gap-1.5 disabled:opacity-40"
          >
            <RefreshCw size={13} className={busyKey === 'redeal' ? 'animate-spin' : ''} />
            <span>Redeal All</span>
          </button>

          <button
            type="button"
            onClick={onOpenGame}
            className="px-3 py-1.5 rounded-[3px] text-xs font-medium bg-[#C9A44C] hover:bg-[#D6B35D] text-[#140D09] transition-colors flex items-center gap-1.5"
          >
            <Play size={13} />
            <span>Open Game</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="px-3.5 py-2.5 rounded-[4px] bg-[#7D1922]/20 border border-[#8E2A34] text-xs text-[#F2D5D8]">
          {error}
        </div>
      )}

      {/* Top Control Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Game Enabled Toggle */}
        <button
          type="button"
          disabled={!!busyKey}
          onClick={() =>
            sendAction(
              'admin_toggle_enabled',
              {},
              'toggle_enabled',
              game.isEnabled ? 'Secret Role Game paused.' : 'Secret Role Game opened.'
            )
          }
          className={`p-4 rounded-[4px] border text-left flex items-center justify-between gap-3 transition-colors ${
            !game.isEnabled
              ? 'bg-[#7D1922]/20 border-[#8E2A34]'
              : 'bg-[#0E0908] border-[#453520] hover:border-[#8F6F36]'
          }`}
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9A44C]">
              The Castle Game
            </p>
            <p className="text-sm font-semibold text-[#F5EDE0] mt-1">
              {game.isEnabled ? 'Enabled' : 'Disabled'}
            </p>
            <p className="text-xs text-[#A89882] mt-0.5">
              {game.isEnabled ? 'Members can view & play' : 'Hidden from members · Tap to enable'}
            </p>
          </div>
          <span
            className={`w-9 h-9 rounded-[3px] border flex items-center justify-center shrink-0 ${
              game.isEnabled
                ? 'bg-[#13291C] border-[#3C6A4D] text-[#A2DBB8]'
                : 'bg-[#7D1922] border-[#993640] text-[#F5EDE0]'
            }`}
          >
            {game.isEnabled ? <Unlock size={16} /> : <Lock size={16} />}
          </span>
        </button>

        {/* Auto-Assign on Sign-Up Toggle */}
        <button
          type="button"
          disabled={!!busyKey}
          onClick={() =>
            sendAction(
              'admin_toggle_auto_assign',
              {},
              'toggle_auto',
              game.autoAssignOnSignup
                ? 'Auto-assign on sign-up turned off.'
                : 'New sign-ups will automatically get a secret role.'
            )
          }
          className={`p-4 rounded-[4px] border text-left flex items-center justify-between gap-3 transition-colors ${
            !game.autoAssignOnSignup
              ? 'bg-[#7D1922]/20 border-[#8E2A34]'
              : 'bg-[#0E0908] border-[#453520] hover:border-[#8F6F36]'
          }`}
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9A44C]">
              Auto-Assign Role
            </p>
            <p className="text-sm font-semibold text-[#F5EDE0] mt-1">
              {game.autoAssignOnSignup ? 'Automatic on Sign-Up' : 'Manual Only'}
            </p>
            <p className="text-xs text-[#A89882] mt-0.5">
              {game.autoAssignOnSignup
                ? 'Assigned right after sign-up'
                : 'Admin assigns each member'}
            </p>
          </div>
          <span
            className={`w-9 h-9 rounded-[3px] border flex items-center justify-center shrink-0 ${
              game.autoAssignOnSignup
                ? 'bg-[#13291C] border-[#3C6A4D] text-[#A2DBB8]'
                : 'bg-[#1A130F] border-[#453520] text-[#A89882]'
            }`}
          >
            <UserCheck size={16} />
          </span>
        </button>

        {/* Traitor Target Count */}
        <div className="p-4 rounded-[4px] bg-[#0E0908] border border-[#453520] flex flex-col justify-between gap-2.5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9A44C]">
              Target Traitors
            </p>
            <p className="text-xs text-[#A89882] mt-0.5">
              Default is 2 Traitors (automatic or manual below)
            </p>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((val) => {
              const active = (game.traitorCountSetting || 2) === val;
              return (
                <button
                  key={val}
                  type="button"
                  disabled={!!busyKey}
                  onClick={() =>
                    sendAction(
                      'set_traitor_count',
                      { count: val },
                      `count-${val}`,
                      `Target Traitors set to ${val}.`
                    )
                  }
                  className={`py-1.5 rounded-[3px] text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[#7D1922] border-[#993640] text-[#F5EDE0]'
                      : 'bg-[#1A130F] border-[#3D2E1D] text-[#B8A68E] hover:border-[#8F6F36] hover:text-[#F5EDE0]'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </div>

        {/* Automatic Random Shield Control */}
        <div className="p-4 rounded-[4px] bg-[#0E0908] border border-[#453520] flex flex-col justify-between gap-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9A44C]">
                Auto Shield
              </p>
              <p className="text-xs text-[#A89882] mt-0.5">
                {game.shieldMode === 'random_group'
                  ? 'Random players each day'
                  : '1 random player each day'}
              </p>
            </div>
            <button
              type="button"
              disabled={!!busyKey || totalMembers === 0}
              onClick={() =>
                sendAction(
                  'admin_reroll_shields',
                  {},
                  'reroll-shield',
                  'Random Shield(s) dealt for today.'
                )
              }
              title="Re-roll random Shield(s) now"
              className="px-2 py-1 rounded-[3px] text-[10px] font-semibold bg-[#1A130F] border border-[#453520] text-[#E5C97B] hover:border-[#C9A44C] transition-colors shrink-0 disabled:opacity-40"
            >
              Re-Roll
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'single', label: '1 Person' },
                { id: 'random_group', label: 'Random People' }
              ] as const
            ).map((opt) => {
              const active = (game.shieldMode || 'single') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!!busyKey}
                  onClick={() =>
                    sendAction(
                      'admin_set_shield_mode',
                      { mode: opt.id },
                      `shield-mode-${opt.id}`,
                      opt.id === 'single'
                        ? 'Shield set to 1 random player each day.'
                        : 'Shield set to random people each day.'
                    )
                  }
                  className={`py-1.5 px-2 rounded-[3px] text-[11px] font-semibold border transition-colors ${
                    active
                      ? 'bg-[#C9A44C] border-[#C9A44C] text-[#140D09]'
                      : 'bg-[#1A130F] border-[#3D2E1D] text-[#B8A68E] hover:border-[#8F6F36] hover:text-[#F5EDE0]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pending Traitor Recruitment Status (Only shown when Show Roles is active) */}
      {showRoles && game.pendingRecruitment && (
        <div className="p-3.5 rounded-[4px] bg-[#220B0F] border border-[#7D1922] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#F2D5D8]">
            <strong className="text-[#F6EFE0]">Traitor Invitation ({game.pendingRecruitment.status}):</strong>{' '}
            {game.pendingRecruitment.invitedByName} invited{' '}
            <strong className="text-[#F6EFE0]">{game.pendingRecruitment.targetName}</strong> to join the Traitors on Day {game.pendingRecruitment.day}.
          </div>
          {game.pendingRecruitment.status === 'pending' && (
            <button
              type="button"
              disabled={!!busyKey}
              onClick={() =>
                sendAction(
                  'admin_cancel_recruitment',
                  {},
                  'cancel_recruit',
                  'Pending Traitor invitation canceled.'
                )
              }
              className="px-2.5 py-1 rounded-[3px] bg-[#140709] border border-[#8E2A34] text-[11px] font-semibold text-[#F2D5D8] hover:bg-[#7D1922]"
            >
              Cancel Invite
            </button>
          )}
        </div>
      )}

      {/* Live Game Stage & Progression Controls */}
      <div className="p-4 rounded-[4px] bg-[#0E0908] border border-[#3D2E1D] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#F5EDE0]">
              Live Stage &amp; Progression Control &middot; Day {game.day}
            </p>
            <p className="text-xs text-[#9E8E78]">
              Choose whether stages wait for you or advance on their own, and jump to any stage.
            </p>
          </div>

          {/* Progression Mode Toggle */}
          <div className="inline-flex rounded-[3px] bg-[#150F0C] border border-[#3D2E1D] p-0.5 self-start lg:self-auto">
            {(
              [
                { id: 'manual', label: 'Host Controlled' },
                { id: 'auto', label: 'Auto on Votes' }
              ] as const
            ).map((opt) => {
              const active = game.progressionMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!!busyKey}
                  onClick={() =>
                    sendAction(
                      'admin_set_progression_mode',
                      { mode: opt.id },
                      `prog-${opt.id}`,
                      opt.id === 'manual'
                        ? 'Game set to Host Controlled. Stages wait for you to advance.'
                        : 'Game set to Auto on Votes. Voting stages reveal automatically.'
                    )
                  }
                  className={`px-3 py-1 rounded-[2px] text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#C9A44C] text-[#140D09]'
                      : 'text-[#B8A68E] hover:text-[#F5EDE0]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stepper, Day Adjuster & Reset Votes */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#261C12]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={!!busyKey || game.phase === 'role_reveal'}
              onClick={() =>
                sendAction('admin_previous_phase', {}, 'prev_stage', 'Moved back one stage.')
              }
              className="px-2.5 py-1.5 rounded-[3px] text-xs font-medium bg-[#1A130F] border border-[#3D2E1D] text-[#E6D9C5] hover:border-[#8F6F36] disabled:opacity-40 transition-colors flex items-center gap-1"
            >
              <ChevronLeft size={14} />
              <span>Prev Stage</span>
            </button>

            {game.phase !== 'game_over' && (
              <button
                type="button"
                disabled={!!busyKey}
                onClick={() =>
                  sendAction('advance_phase', {}, 'advance', 'Advanced to next stage.')
                }
                className="px-3 py-1.5 rounded-[3px] text-xs font-semibold bg-[#C9A44C] text-[#140D09] hover:bg-[#D8B45E] disabled:opacity-40 transition-colors flex items-center gap-1"
              >
                <span>Next Stage</span>
                <ChevronRight size={14} />
              </button>
            )}

            {(game.phase === 'round_table' || game.phase === 'night_turret') && (
              <button
                type="button"
                disabled={!!busyKey}
                onClick={() =>
                  sendAction(
                    'admin_reset_stage_votes',
                    {},
                    'reset_votes',
                    game.phase === 'round_table'
                      ? 'Round Table votes cleared for a revote.'
                      : 'Night Turret selections cleared.'
                  )
                }
                className="px-2.5 py-1.5 rounded-[3px] text-xs font-medium bg-[#220B0F] border border-[#7D1922] text-[#F2D5D8] hover:bg-[#3A1017] disabled:opacity-40 transition-colors flex items-center gap-1"
              >
                <RotateCw size={12} />
                <span>Reset Votes</span>
              </button>
            )}
          </div>

          <div className="inline-flex items-center gap-1 bg-[#150F0C] border border-[#3D2E1D] rounded-[3px] px-1.5 py-1">
            <button
              type="button"
              disabled={!!busyKey || game.day <= 1}
              onClick={() =>
                sendAction('admin_step_day', { delta: -1 }, 'day_minus', 'Stepped back one day.')
              }
              className="px-2 py-0.5 rounded-[2px] text-xs font-semibold text-[#C4B49F] hover:bg-[#241B14] hover:text-[#F5EDE0] disabled:opacity-35"
            >
              -
            </button>
            <span className="px-2 text-[11px] font-semibold text-[#E5C97B] tabular-nums">
              Day {game.day}
            </span>
            <button
              type="button"
              disabled={!!busyKey}
              onClick={() =>
                sendAction('admin_step_day', { delta: 1 }, 'day_plus', 'Stepped forward one day.')
              }
              className="px-2 py-0.5 rounded-[2px] text-xs font-semibold text-[#C4B49F] hover:bg-[#241B14] hover:text-[#F5EDE0] disabled:opacity-35"
            >
              +
            </button>
          </div>
        </div>

        {/* Direct Stage Jump Buttons */}
        <div className="flex flex-wrap gap-1.5">
          {PHASE_OPTIONS.map((stage) => {
            const isCurrent = game.phase === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                disabled={!!busyKey}
                onClick={() =>
                  sendAction(
                    'admin_set_phase',
                    { phase: stage.id },
                    `phase-${stage.id}`,
                    `Game stage set to ${stage.label}.`
                  )
                }
                className={`px-3 py-1.5 rounded-[3px] text-xs font-medium border transition-colors ${
                  isCurrent
                    ? 'bg-[#C9A44C] border-[#C9A44C] text-[#140D09] font-semibold'
                    : 'bg-[#150F0C] border-[#3A2B1B] text-[#C4B49F] hover:border-[#8F6F36] hover:text-[#F5EDE0]'
                }`}
              >
                {stage.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Member Secret Roles Roster */}
      <div className="rounded-[4px] bg-[#0E0908] border border-[#3D2E1D] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#2F2316] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users size={14} className="text-[#C9A44C]" />
            <span className="text-xs font-semibold text-[#F5EDE0]">
              Member Secret Roles ({totalMembers})
            </span>
          </div>
          {!showRoles && totalMembers > 0 && (
            <span className="text-[11px] text-[#9E8E78]">
              Roles hidden to prevent screen spoilers
            </span>
          )}
        </div>

        {totalMembers === 0 ? (
          <div className="p-5 text-center text-xs text-[#9E8E78]">
            No signed-up pool members yet. As soon as a user signs up, they will appear here with a secret role.
          </div>
        ) : (
          <div className="divide-y divide-[#241B12]">
            {game.players.map((p) => {
              const isTraitor = p.role === 'traitor';
              const hasShield = (game.shieldHolderIdsForAdmin || []).includes(p.id);
              return (
                <div
                  key={p.id}
                  className="px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-[3px] bg-[#1A130F] border border-[#453520] flex items-center justify-center text-xs font-semibold text-[#E5C97B] shrink-0">
                      {p.avatar.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-[#F5EDE0] truncate">
                          {p.username}
                        </span>
                        <span
                          className={`text-[10px] font-medium px-1.5 py-0.5 rounded-[2px] border ${
                            p.hasRevealedRole
                              ? 'bg-[#13291C]/60 border-[#3C6A4D] text-[#A2DBB8]'
                              : 'bg-[#1A130F] border-[#3D2E1D] text-[#9E8E78]'
                          }`}
                        >
                          {p.hasRevealedRole ? 'Opened' : 'Sealed'}
                        </span>
                        {hasShield && (
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-[2px] bg-[#C9A44C]/15 border border-[#C9A44C]/50 text-[#E5C97B] flex items-center gap-1">
                            <Shield size={10} /> Shield
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#9E8E78] mt-0.5">
                        Status:{' '}
                        <span className="capitalize text-[#C4B49F]">{p.status}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Role Toggle (only editable/visible when showRoles is enabled) */}
                    {showRoles ? (
                      <div className="inline-flex rounded-[3px] border border-[#3D2E1D] overflow-hidden">
                        {(['faithful', 'traitor'] as CastleSecretRole[]).map((r) => {
                          const selected = p.role === r;
                          return (
                            <button
                              key={r}
                              type="button"
                              disabled={!!busyKey}
                              onClick={() => {
                                if (selected) return;
                                sendAction(
                                  'admin_set_player_role',
                                  { playerId: p.id, role: r, forceRevealPrompt: true },
                                  `role-${p.id}`,
                                  `${p.username} is now ${r === 'traitor' ? 'a Traitor' : 'Faithful'}.`
                                );
                              }}
                              className={`px-2.5 py-1 text-[11px] font-semibold transition-colors flex items-center gap-1 ${
                                selected
                                  ? r === 'traitor'
                                    ? 'bg-[#7D1922] text-[#F5EDE0]'
                                    : 'bg-[#13291C] text-[#A2DBB8]'
                                  : 'bg-[#150F0C] text-[#8F7F6B] hover:text-[#EFE6D7]'
                              }`}
                            >
                              {r === 'traitor' ? <Flame size={11} /> : <Shield size={11} />}
                              <span>{r === 'traitor' ? 'Traitor' : 'Faithful'}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="px-2.5 py-1 rounded-[3px] text-[11px] font-medium bg-[#150F0C] border border-[#3A2B1B] text-[#8F7F6B]">
                        {p.role ? 'Role Assigned' : 'Unassigned'}
                      </span>
                    )}

                    {/* Status Selector */}
                    <select
                      aria-label={`Status for ${p.username}`}
                      value={p.status}
                      disabled={!!busyKey}
                      onChange={(e) =>
                        sendAction(
                          'admin_set_player_status',
                          { playerId: p.id, status: e.target.value },
                          `status-${p.id}`,
                          `${p.username} marked ${e.target.value}.`
                        )
                      }
                      className="px-2 py-1 rounded-[3px] text-[11px] font-medium bg-[#150F0C] border border-[#3D2E1D] text-[#EFE6D7] focus:outline-none focus:border-[#C9A44C]"
                    >
                      <option value="alive">Alive</option>
                      <option value="banished">Banished</option>
                      <option value="murdered">Murdered</option>
                    </select>

                    {/* Shield Toggle */}
                    <button
                      type="button"
                      disabled={!!busyKey || p.status !== 'alive'}
                      onClick={() =>
                        sendAction(
                          'admin_toggle_shield',
                          { playerId: p.id },
                          `shield-${p.id}`,
                          hasShield
                            ? `Removed Shield from ${p.username}.`
                            : `Gave The Shield to ${p.username}.`
                        )
                      }
                      title="Toggle Shield protection"
                      className={`px-2 py-1 rounded-[3px] text-[11px] font-medium border transition-colors flex items-center gap-1 disabled:opacity-35 ${
                        hasShield
                          ? 'bg-[#C9A44C]/20 border-[#C9A44C] text-[#E5C97B]'
                          : 'bg-[#150F0C] border-[#3D2E1D] text-[#9E8E78] hover:border-[#8F6F36] hover:text-[#EFE6D7]'
                      }`}
                    >
                      <Shield size={11} />
                      <span>Shield</span>
                    </button>

                    {showRoles && isTraitor && p.status !== 'alive' && (
                      <span className="text-[10px] text-[#E3757E] flex items-center gap-0.5">
                        <Skull size={10} /> Out
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
