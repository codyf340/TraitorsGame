import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Shield,
  Flame,
  Eye,
  EyeOff,
  Check,
  RotateCcw,
  X,
  Lock,
  Skull,
  Moon,
  Sun,
  Trophy,
  Mail,
  Flag,
  Gavel,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  MessageSquare
} from 'lucide-react';
import { CastleGameClientView, CastleGamePhase, CastleGamePlayer, UserProfile } from '../types';
import { AvatarDisplay } from './AvatarDisplay';
import { CastleChatRooms } from './CastleChatRooms';
import { TraitorInvitationModal } from './TraitorInvitationModal';
import { GreatHallAtmosphere } from './TraitorsAnimation';

interface Props {
  user: UserProfile;
  poolMembers: UserProfile[];
  refreshSignal: number;
  onBack: () => void;
}

const STAGE_STEPS: { id: CastleGamePhase; label: string }[] = [
  { id: 'role_reveal', label: 'Roles' },
  { id: 'round_table', label: 'Round Table' },
  { id: 'banishment_reveal', label: 'Verdict' },
  { id: 'night_turret', label: 'Turret' },
  { id: 'breakfast', label: 'Breakfast' }
];

function getStageBackdrop(phase: CastleGamePhase): string {
  switch (phase) {
    case 'round_table':
    case 'banishment_reveal':
      return '/assets/castle_round_table_room.jpg';
    case 'night_turret':
      return '/assets/castle_turret_chamber.jpg';
    case 'breakfast':
      return '/assets/manor_doors.jpg';
    default:
      return '/assets/manor_great_hall.jpg';
  }
}

export const CastleGame: React.FC<Props> = ({
  user,
  poolMembers,
  refreshSignal,
  onBack
}) => {
  const [game, setGame] = useState<CastleGameClientView | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [cardFlipped, setCardFlipped] = useState(false);
  const [peekRoleOpen, setPeekRoleOpen] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [selectedVoteId, setSelectedVoteId] = useState<string | null>(null);
  const [selectedMurderId, setSelectedMurderId] = useState<string | null>(null);
  const [selectedRecruitId, setSelectedRecruitId] = useState<string | null>(null);
  const [localSuspects, setLocalSuspects] = useState<Record<string, boolean>>({});
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [dismissedInviteId, setDismissedInviteId] = useState<string | null>(null);

  const fetchGame = useCallback(async () => {
    try {
      const res = await fetch(`/api/castle-game?userId=${encodeURIComponent(user.id)}`);
      if (!res.ok) return;
      const data: CastleGameClientView = await res.json();
      setGame(data);
    } catch {
      // silent retry
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    fetchGame();
  }, [fetchGame, refreshSignal]);

  useEffect(() => {
    if (!game) return;
    setCardFlipped(!!game.hasRevealedMyRole);
    if (game.phase !== 'round_table') setSelectedVoteId(null);
    if (game.phase !== 'night_turret') setSelectedMurderId(null);
  }, [game?.id, game?.phase, game?.day, game?.hasRevealedMyRole]);

  useEffect(() => {
    const invite = game?.pendingRecruitment;
    if (
      invite &&
      invite.status === 'pending' &&
      invite.targetId === user.id &&
      dismissedInviteId !== invite.id
    ) {
      setInviteModalOpen(true);
    }
  }, [game?.pendingRecruitment?.id, game?.pendingRecruitment?.status, user.id, dismissedInviteId]);

  const sendAction = async (action: string, payload: Record<string, any> = {}) => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/castle-game/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, action, payload })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not complete action.');
        if (data.view) setGame(data.view);
      } else {
        setGame(data);
      }
    } catch {
      setErrorMsg('Connection error. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const renderAvatar = (p: CastleGamePlayer, sizeClass = 'w-12 h-12') => {
    const matched = p.id === user.id ? user : poolMembers.find((m) => m.id === p.id);
    if (matched) {
      return (
        <div className={`${sizeClass} rounded-full overflow-hidden bg-[#19120E] shrink-0`}>
          <AvatarDisplay user={matched} className="w-full h-full object-cover" />
        </div>
      );
    }
    return (
      <div
        className={`${sizeClass} rounded-full bg-[#1E1510] text-[#D4AF5A] flex items-center justify-center text-sm font-brand shrink-0`}
      >
        {p.avatar.slice(0, 2).toUpperCase()}
      </div>
    );
  };

  if (loading || !game) {
    return (
      <section className="min-h-[calc(100dvh-4rem)] flex flex-col items-center justify-center bg-[#090605] text-[#B8A790] gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-[#C9A44C]/25 border-t-[#C9A44C] animate-spin" />
        <span className="font-brand text-xs tracking-[0.2em] text-[#D4AF5A]">
          Entering the Castle
        </span>
      </section>
    );
  }

  const isAdmin = user.role === 'admin';
  const alivePlayers = game.players.filter((p) => p.status === 'alive');
  const eliminatedPlayers = game.players.filter((p) => p.status !== 'alive');
  const isMeAlive = game.myStatus === 'alive';
  const isMeTraitor = game.myRole === 'traitor';
  const isNight = game.phase === 'night_turret';
  const canSeeTurret = isAdmin || isMeTraitor || game.phase === 'game_over';
  const canSpeakInHall = isAdmin || isMeAlive;
  const canSpeakInTurret = isAdmin || (isMeAlive && isMeTraitor);

  const myPendingInvite =
    game.pendingRecruitment &&
    game.pendingRecruitment.status === 'pending' &&
    game.pendingRecruitment.targetId === user.id
      ? game.pendingRecruitment
      : null;

  const livingFaithfulCandidates = alivePlayers.filter(
    (p) => p.role !== 'traitor' && p.id !== user.id
  );

  const showTraitorRecruitCard =
    isMeAlive &&
    isMeTraitor &&
    game.phase !== 'game_over' &&
    (game.canRecruitTraitor || !!game.pendingRecruitment);

  const partnerTargetIds = Object.entries(game.turretVotesForTraitors || {})
    .filter(([tid]) => tid !== user.id)
    .map(([, targetId]) => targetId);

  const activeStepIndex = STAGE_STEPS.findIndex(
    (s) => s.id === (game.phase === 'lobby' ? 'role_reveal' : game.phase)
  );
  const allRoundVotesLocked =
    alivePlayers.length > 0 && game.votedPlayerIds.length >= alivePlayers.length;
  const allTurretPicksLocked =
    game.aliveTraitorCount > 0 && game.murderSubmittedCount >= game.aliveTraitorCount;

  const banishedPlayer = game.lastBanishment?.banishedId
    ? game.players.find((p) => p.id === game.lastBanishment?.banishedId) || null
    : null;

  const murderedPlayer = game.lastBreakfast?.murderedId
    ? game.players.find((p) => p.id === game.lastBreakfast?.murderedId) || null
    : null;

  const lockedVotePlayer = game.myVoteTargetId
    ? game.players.find((p) => p.id === game.myVoteTargetId) || null
    : null;

  const selectedVotePlayer = selectedVoteId
    ? game.players.find((p) => p.id === selectedVoteId) || null
    : null;

  const selectedMurderPlayer = selectedMurderId
    ? game.players.find((p) => p.id === selectedMurderId) || null
    : null;

  const totalChatCount = game.messages.length;

  const handleFlipRoleCard = () => {
    if (!cardFlipped) {
      setCardFlipped(true);
      if (!game.hasRevealedMyRole) {
        sendAction('reveal_my_role');
      }
    } else {
      setCardFlipped(false);
    }
  };

  // Compute radial coordinates around an oval Round Table for desktop seating
  const seatCount = alivePlayers.length;
  const getOvalSeatPosition = (index: number, total: number) => {
    const angle = (index / Math.max(1, total)) * Math.PI * 2 - Math.PI / 2;
    const xPct = 50 + Math.cos(angle) * 43;
    const yPct = 50 + Math.sin(angle) * 40;
    return { left: `${xPct}%`, top: `${yPct}%` };
  };

  return (
    <section className="relative min-h-[calc(100dvh-4rem)] w-full bg-[#090605] text-[#F5ECD9] overflow-x-clip flex flex-col">
      {/* Full-Room Candlelit Castle Backdrop */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-1000 scale-105 opacity-25"
          style={{ backgroundImage: `url('${getStageBackdrop(game.phase)}')` }}
        />
        <div
          className={`absolute inset-0 transition-colors duration-700 ${
            isNight
              ? 'bg-[radial-gradient(circle_at_45%_35%,rgba(155,24,38,0.34)_0%,rgba(14,6,8,0.88)_55%,#060304_100%)]'
              : 'bg-[radial-gradient(circle_at_45%_35%,rgba(212,175,90,0.16)_0%,rgba(14,9,7,0.88)_55%,#070403_100%)]'
          }`}
        />
        <GreatHallAtmosphere intensity="subtle" />
      </div>

      {/* Main Arena Shell */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16 flex-1 flex flex-col gap-5">
        {/* Top Floating HUD Ribbon (Borderless Glass, No Box) */}
        <header className="flex flex-wrap items-center justify-between gap-3 py-2 border-b border-white/[0.08]">
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-medium text-[#E8DFD0] transition-colors"
            >
              <ArrowLeft size={13} />
              <span>Great Hall</span>
            </button>

            <div className="flex items-center gap-2.5 text-xs tabular-nums">
              <span className="font-brand text-sm text-[#F5ECD9] tracking-[0.12em]">
                Day {game.day}
              </span>
              <span className="text-white/20">&bull;</span>
              <span className="text-[#C8B8A2]">
                <strong className="text-[#F5ECD9]">{alivePlayers.length}</strong> Alive
              </span>
              {game.shieldCountActive > 0 && game.phase !== 'game_over' && (
                <>
                  <span className="text-white/20">&bull;</span>
                  <span className="inline-flex items-center gap-1 text-[#E6C77A] font-medium">
                    <Shield size={12} />
                    <span>
                      {game.shieldCountActive === 1
                        ? '1 Shield Active'
                        : `${game.shieldCountActive} Shields Active`}
                    </span>
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Center Minimal Stage Timeline (Clickable for Admin) */}
          {game.phase !== 'game_over' && (
            <nav
              aria-label="Castle stages"
              className="hidden xl:flex items-center gap-2 bg-black/35 border border-white/[0.08] rounded-full px-3 py-1.5"
            >
              {STAGE_STEPS.map((step, idx) => {
                const isActive = idx === activeStepIndex;
                const isDone = activeStepIndex > idx;
                const pillClass = `inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-colors ${
                  isActive
                    ? isNight
                      ? 'bg-[#8B1A24] text-white font-semibold'
                      : 'bg-[#D4AF5A] text-[#0E0906] font-semibold'
                    : isDone
                      ? 'text-[#C9A44C]'
                      : 'text-[#7B6E60]'
                } ${isAdmin && !isActive ? 'hover:bg-white/[0.08] hover:text-[#F5ECD9] cursor-pointer' : ''}`;

                return (
                  <React.Fragment key={step.id}>
                    {isAdmin ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => sendAction('admin_set_phase', { phase: step.id })}
                        title={`Jump to ${step.label}`}
                        className={pillClass}
                      >
                        {isDone && <Check size={10} />}
                        <span>{step.label}</span>
                      </button>
                    ) : (
                      <div className={pillClass}>
                        {isDone && <Check size={10} />}
                        <span>{step.label}</span>
                      </div>
                    )}
                    {idx < STAGE_STEPS.length - 1 && (
                      <span className="w-3 h-px bg-white/15" />
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          )}

          {/* Right HUD Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            {game.myRole && (
              <button
                type="button"
                onClick={() => setPeekRoleOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  peekRoleOpen
                    ? isMeTraitor
                      ? 'bg-[#8B1A24] border-[#C93B47] text-white'
                      : 'bg-[#174D32] border-[#3F9467] text-[#E6FAEE]'
                    : 'bg-white/[0.06] border-white/[0.12] text-[#F5ECD9] hover:border-[#D4AF5A]'
                }`}
              >
                {peekRoleOpen ? <EyeOff size={13} /> : <Eye size={13} className="text-[#D4AF5A]" />}
                <span>{peekRoleOpen ? 'Hide Role' : 'My Role'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileChatOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.12] text-xs font-semibold text-[#F5ECD9]"
            >
              <MessageSquare size={13} className="text-[#D4AF5A]" />
              <span>Chat</span>
              {totalChatCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-[#D4AF5A] text-[#0D0A08] text-[10px] font-bold tabular-nums">
                  {totalChatCount}
                </span>
              )}
            </button>

            {isAdmin && (
              <>
                {game.phase !== 'game_over' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => sendAction('advance_phase')}
                    className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full manor-gold-button text-xs font-semibold disabled:opacity-40"
                  >
                    <span>Next Stage</span>
                    <ChevronRight size={13} />
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => sendAction('admin_toggle_enabled')}
                  className="px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.1] text-xs font-medium text-[#D6C6AE] hover:text-white"
                >
                  {game.isEnabled ? 'Pause' : 'Resume'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (
                      window.confirm(
                        'Deal fresh secret roles to all members and restart Day 1?'
                      )
                    ) {
                      sendAction('admin_redeal_roles');
                    }
                  }}
                  aria-label="Redeal roles"
                  title="Redeal all roles"
                  className="p-2 rounded-full bg-white/[0.06] border border-white/[0.1] text-[#C8B8A2] hover:text-white"
                >
                  <RotateCcw size={13} />
                </button>
              </>
            )}
          </div>
        </header>

        {/* Compact Mobile Stage Pills (Clickable for Admin) */}
        {game.phase !== 'game_over' && (
          <nav
            aria-label="Castle stages mobile"
            className="flex xl:hidden items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
          >
            {STAGE_STEPS.map((step, idx) => {
              const isActive = idx === activeStepIndex;
              const isDone = activeStepIndex > idx;
              const pillClass = `inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap border transition-colors ${
                isActive
                  ? isNight
                    ? 'bg-[#8B1A24] border-[#C93B47] text-white font-semibold'
                    : 'bg-[#D4AF5A] border-[#E8CA78] text-[#0E0906] font-semibold'
                  : isDone
                    ? 'bg-white/[0.04] border-white/[0.08] text-[#D4AF5A]'
                    : 'bg-transparent border-white/[0.06] text-[#7D7062]'
              }`;

              return isAdmin ? (
                <button
                  key={step.id}
                  type="button"
                  disabled={busy}
                  onClick={() => sendAction('admin_set_phase', { phase: step.id })}
                  className={pillClass}
                >
                  {isDone && <Check size={10} />}
                  <span>{step.label}</span>
                </button>
              ) : (
                <div key={step.id} className={pillClass}>
                  {isDone && <Check size={10} />}
                  <span>{step.label}</span>
                </div>
              );
            })}
          </nav>
        )}

        {/* Host Progression Strip (Admin Only) */}
        {isAdmin && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2 rounded-xl bg-black/45 backdrop-blur-md border border-[#C9A44C]/30">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-brand tracking-[0.18em] text-[#D4AF5A] pr-1">
                Host Controls
              </span>
              <div className="inline-flex rounded-full bg-white/[0.05] border border-white/[0.1] p-0.5">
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
                      disabled={busy}
                      onClick={() =>
                        sendAction('admin_set_progression_mode', { mode: opt.id })
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                        active
                          ? 'bg-[#D4AF5A] text-[#0E0906]'
                          : 'text-[#B8A790] hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={busy || game.phase === 'role_reveal'}
                onClick={() => sendAction('admin_previous_phase')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.1] text-[11px] font-medium text-[#E8DFD0] hover:border-[#D4AF5A] disabled:opacity-35"
              >
                <ChevronLeft size={12} />
                <span>Prev</span>
              </button>

              <div className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] border border-white/[0.1] px-2 py-0.5 text-[11px] tabular-nums">
                <button
                  type="button"
                  disabled={busy || game.day <= 1}
                  onClick={() => sendAction('admin_step_day', { delta: -1 })}
                  aria-label="Previous day"
                  className="px-1.5 py-0.5 text-[#C8B8A2] hover:text-white disabled:opacity-35 font-semibold"
                >
                  -
                </button>
                <span className="text-[#E6C77A] font-semibold px-1">Day {game.day}</span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => sendAction('admin_step_day', { delta: 1 })}
                  aria-label="Next day"
                  className="px-1.5 py-0.5 text-[#C8B8A2] hover:text-white disabled:opacity-35 font-semibold"
                >
                  +
                </button>
              </div>

              {(game.phase === 'round_table' || game.phase === 'night_turret') && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => sendAction('admin_reset_stage_votes')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#360C13]/85 border border-[#C93B47]/55 text-[11px] font-medium text-[#F5D0D4] hover:bg-[#4A121C] disabled:opacity-40"
                >
                  <RotateCw size={11} />
                  <span>Reset Votes</span>
                </button>
              )}

              {game.phase !== 'game_over' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => sendAction('admin_reroll_shields')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.1] text-[11px] font-medium text-[#E6C77A] hover:border-[#D4AF5A] disabled:opacity-40"
                >
                  <Shield size={11} />
                  <span>New Shield</span>
                </button>
              )}

              {game.phase !== 'game_over' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (
                      window.confirm(
                        'End the Castle Game now and unmask all remaining players?'
                      )
                    ) {
                      sendAction('admin_set_phase', { phase: 'game_over' });
                    }
                  }}
                  className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.1] text-[11px] font-medium text-[#C8B8A2] hover:border-[#C93B47] hover:text-[#F5D0D4] disabled:opacity-40"
                >
                  End Game
                </button>
              )}
            </div>
          </div>
        )}

        {/* Quick-Peek Role Card Drawer */}
        <AnimatePresence>
          {peekRoleOpen && game.myRole && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className={`rounded-xl border px-5 py-4 backdrop-blur-xl flex flex-wrap items-center justify-between gap-4 ${
                isMeTraitor
                  ? 'bg-[#28090F]/90 border-[#B83240]/60'
                  : 'bg-[#0E2418]/90 border-[#36825A]/60'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center border ${
                    isMeTraitor
                      ? 'bg-[#180609] border-[#D94B57]'
                      : 'bg-[#091810] border-[#4CA676]'
                  }`}
                >
                  {isMeTraitor ? (
                    <Flame size={20} className="text-[#EE8791]" />
                  ) : (
                    <Shield size={20} className="text-[#8AD4AA]" />
                  )}
                </div>
                <div>
                  <p className="text-[10px] font-brand tracking-[0.18em] text-[#D4AF5A]">
                    Your Secret Role
                  </p>
                  <p className="font-brand text-2xl font-extrabold text-white leading-tight">
                    {isMeTraitor ? 'TRAITOR' : 'FAITHFUL'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap text-xs">
                {game.hasShield && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF5A]/20 border border-[#D4AF5A]/50 text-[#F2D68B] font-semibold">
                    <Shield size={12} /> Protected by The Shield
                  </span>
                )}
                {isMeTraitor && game.fellowTraitors.length > 0 && (
                  <span className="text-[#F0CFD3]">
                    Partner:{' '}
                    <strong className="text-white">
                      {game.fellowTraitors
                        .map((t) => `${t.username}${t.status !== 'alive' ? ` (${t.status})` : ''}`)
                        .join(', ')}
                    </strong>
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Toast */}
        {errorMsg && (
          <div className="px-4 py-3 rounded-xl bg-[#2A0B10]/95 border border-[#B83240] text-xs text-[#FAD7DA] flex items-center justify-between gap-3">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              aria-label="Dismiss error"
              className="text-[#EE8791] hover:text-white"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Paused State */}
        {!game.isEnabled && !isAdmin ? (
          <div className="flex-1 flex items-center justify-center py-20">
            <div className="max-w-md w-full rounded-2xl bg-black/55 backdrop-blur-xl border border-white/10 p-10 text-center space-y-4">
              <Lock size={28} className="mx-auto text-[#D4AF5A]" />
              <h2 className="font-display text-3xl font-bold text-[#F5ECD9]">
                The Castle Game is Closed
              </h2>
              <p className="text-sm text-[#B8A790]">
                The Host has turned off The Castle Game for now. Check back later when it opens.
              </p>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full manor-gold-button text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Back to Great Hall</span>
              </button>
            </div>
          </div>
        ) : (
          /* OPEN THEATRE STAGE + FLOATING GLASS CHAT DOCK */
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT 8/9 COLUMNS: OPEN INTERACTIVE CASTLE FLOOR (NO OUTER BOX!) */}
            <div className="lg:col-span-8 xl:col-span-8 flex flex-col gap-5">
              {/* Incoming Traitor Invitation Alert */}
              {myPendingInvite && (
                <div className="rounded-xl bg-gradient-to-r from-[#360C13]/95 via-[#22090D]/95 to-[#16070A]/95 border border-[#C93B47]/65 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_14px_38px_rgba(139,26,36,0.35)]">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-full manor-wax-seal flex items-center justify-center shrink-0">
                      <Mail size={17} className="text-white" />
                    </div>
                    <div>
                      <p className="text-[10px] font-brand tracking-[0.18em] text-[#F2A3AB]">
                        Secret Letter Under Your Door
                      </p>
                      <p className="font-display text-xl font-bold text-white">
                        You Have Been Invited to Join the Traitors
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInviteModalOpen(true)}
                    className="px-5 py-2.5 rounded-full bg-[#9E1F2B] hover:bg-[#B82836] text-xs font-brand tracking-[0.12em] text-white transition-colors shrink-0"
                  >
                    Open Letter
                  </button>
                </div>
              )}

              {/* Private Random Shield Medallion Strip */}
              {game.hasShield && isMeAlive && game.phase !== 'game_over' && (
                <div className="rounded-xl bg-gradient-to-r from-[#2A1E0C]/90 via-[#1B140A]/90 to-[#140E08]/90 border border-[#D4AF5A]/55 px-4 py-3 flex items-center gap-3.5 shadow-[0_12px_32px_rgba(212,175,90,0.14)]">
                  <div className="w-10 h-10 rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A] flex items-center justify-center shrink-0">
                    <Shield size={18} className="text-[#F0D388]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-brand tracking-[0.16em] text-[#E6C77A]">
                      Private Shield &middot; Day {game.day}
                    </p>
                    <p className="text-xs sm:text-sm text-[#F5ECD9] font-medium">
                      You were automatically given The Shield today. You cannot be eliminated tonight.
                    </p>
                  </div>
                </div>
              )}

              {/* ============================================================
                  STAGE 1: 3D INTERACTIVE FLIPPING COLLECTOR ROLE CARD
                 ============================================================ */}
              {(game.phase === 'role_reveal' || game.phase === 'lobby') && (
                !game.inGame ? (
                  <div className="py-6 sm:py-10 flex flex-col items-center text-center gap-6">
                    <div className="space-y-2 max-w-lg">
                      <p className="text-[11px] font-brand tracking-[0.22em] text-[#D4AF5A]">
                        {isAdmin ? 'Host Table' : 'The Castle Game'}
                      </p>
                      <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F5ECD9]">
                        Secret Envelopes Are Dealt
                      </h1>
                      <p className="text-sm text-[#B8A790]">
                        Every member received a sealed Faithful or Traitor card. Open the Round Table whenever everyone is ready.
                      </p>
                    </div>

                    {/* Visual Row of Player Sealed/Opened Envelope Chips */}
                    <div className="flex flex-wrap items-center justify-center gap-3 max-w-2xl">
                      {game.players.map((p) => (
                        <div
                          key={p.id}
                          className={`flex items-center gap-2.5 pl-2 pr-3.5 py-2 rounded-full border backdrop-blur-md transition-colors ${
                            p.hasRevealedRole
                              ? 'bg-[#10261A]/85 border-[#3A845C]/60 text-[#D7F5E3]'
                              : 'bg-black/45 border-white/10 text-[#C8B8A2]'
                          }`}
                        >
                          {renderAvatar(p, 'w-7 h-7')}
                          <span className="text-xs font-medium">{p.username}</span>
                          <span
                            className={`text-[10px] font-semibold ${
                              p.hasRevealedRole ? 'text-[#84CFA5]' : 'text-[#8E7F6D]'
                            }`}
                          >
                            {p.hasRevealedRole ? 'Opened' : 'Sealed'}
                          </span>
                        </div>
                      ))}
                    </div>

                    {isAdmin && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => sendAction('advance_phase')}
                        className="px-7 py-3.5 rounded-full manor-gold-button text-xs font-brand tracking-[0.14em] shadow-[0_0_32px_rgba(212,175,90,0.3)]"
                      >
                        Open Day 1 Round Table
                      </button>
                    )}
                  </div>
                ) : !game.myRole ? (
                  <div className="py-16 text-center space-y-3">
                    <Lock size={28} className="mx-auto text-[#D4AF5A]" />
                    <h2 className="font-display text-3xl font-bold text-[#F5ECD9]">
                      Waiting for Your Role
                    </h2>
                    <p className="text-sm text-[#A89882]">
                      The Host is assigning roles manually. Your card will appear right here soon.
                    </p>
                  </div>
                ) : (
                  <div className="py-4 sm:py-6 flex flex-col items-center gap-6">
                    <div className="text-center space-y-1">
                      <p className="text-[11px] font-brand tracking-[0.22em] text-[#D4AF5A]">
                        Private Collector Card &middot; {user.username}
                      </p>
                      <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5ECD9]">
                        {cardFlipped ? 'Tap Card to Hide Screen' : 'Tap Wax Seal to Reveal'}
                      </h2>
                    </div>

                    {/* REAL 3D FLIPPING ROLE CARD */}
                    <div
                      className="w-full max-w-[330px] aspect-[3/4] cursor-pointer"
                      style={{ perspective: '1400px' }}
                      onClick={handleFlipRoleCard}
                    >
                      <motion.div
                        animate={{ rotateY: cardFlipped ? 180 : 0 }}
                        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                        className="relative w-full h-full"
                        style={{ transformStyle: 'preserve-3d' }}
                      >
                        {/* FRONT FACE: SEALED ENVELOPE CARD */}
                        <div
                          className="absolute inset-0 rounded-2xl overflow-hidden border-2 border-[#C9A44C]/65 bg-[#140D0B] shadow-[0_30px_70px_rgba(0,0,0,0.85)] flex flex-col items-center justify-between p-6 text-center"
                          style={{ backfaceVisibility: 'hidden' }}
                        >
                          <img
                            src="/assets/castle_wax_letter.jpg"
                            alt=""
                            className="absolute inset-0 w-full h-full object-cover opacity-55"
                          />
                          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/85" />
                          <div className="absolute inset-3 rounded-xl border border-[#C9A44C]/35 pointer-events-none" />

                          <p className="relative z-10 text-[10px] font-brand tracking-[0.24em] text-[#E6C77A] pt-1">
                            Big Coco&apos;s Manor
                          </p>

                          <div className="relative z-10 flex flex-col items-center gap-3">
                            <div className="w-24 h-24 rounded-full manor-wax-seal flex items-center justify-center shadow-[0_0_42px_rgba(165,24,38,0.85)]">
                              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[#E6C77A]/80">
                                <img
                                  src="/assets/aistudio/images__33__a5296e92.jpeg"
                                  alt=""
                                  className="w-full h-full object-cover scale-110"
                                />
                              </div>
                            </div>
                            <span className="px-3.5 py-1 rounded-full bg-black/70 border border-[#C9A44C]/55 text-[10px] font-brand tracking-[0.2em] text-[#F2D68B]">
                              Tap to Reveal
                            </span>
                          </div>

                          <div className="relative z-10 pb-1">
                            <p className="font-display text-2xl font-bold text-[#F5ECD9]">
                              {user.username}
                            </p>
                            <p className="text-[11px] text-[#C8B8A2] mt-0.5">
                              Keep your screen hidden
                            </p>
                          </div>
                        </div>

                        {/* BACK FACE: REVEALED TRAITOR / FAITHFUL CARD */}
                        <div
                          className={`absolute inset-0 rounded-2xl overflow-hidden border-2 shadow-[0_30px_70px_rgba(0,0,0,0.85)] flex flex-col items-center justify-between p-6 text-center ${
                            isMeTraitor
                              ? 'border-[#C93B47] bg-gradient-to-b from-[#330B12] via-[#1B070A] to-[#0D0405]'
                              : 'border-[#499C6E] bg-gradient-to-b from-[#123020] via-[#0B1E14] to-[#060E0A]'
                          }`}
                          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                        >
                          <div
                            className={`absolute inset-3 rounded-xl border pointer-events-none ${
                              isMeTraitor ? 'border-[#C93B47]/40' : 'border-[#499C6E]/40'
                            }`}
                          />

                          <p className="relative z-10 text-[10px] font-brand tracking-[0.22em] text-[#E6C77A] pt-1">
                            You Are A
                          </p>

                          <div className="relative z-10 flex flex-col items-center gap-4">
                            <div
                              className={`w-20 h-20 rounded-full border-2 flex items-center justify-center shadow-xl ${
                                isMeTraitor
                                  ? 'bg-[#1D0609] border-[#E04F5D]'
                                  : 'bg-[#091D12] border-[#5BB885]'
                              }`}
                            >
                              {isMeTraitor ? (
                                <Flame size={34} className="text-[#F08892]" />
                              ) : (
                                <Shield size={34} className="text-[#8AD4AA]" />
                              )}
                            </div>

                            <h3 className="font-brand text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-[#FDF2CB] via-[#DCBA63] to-[#98722B]">
                              {isMeTraitor ? 'TRAITOR' : 'FAITHFUL'}
                            </h3>

                            <p className="text-xs text-[#E4DBCC] leading-relaxed px-2">
                              {isMeTraitor
                                ? 'Use the private Turret room to plot with your partner and blend in by day.'
                                : 'Spot lies in the Great Hall and banish both Traitors at the Round Table.'}
                            </p>
                          </div>

                          <div className="relative z-10 w-full space-y-2 pb-1">
                            {isMeTraitor && (
                              <div className="rounded-lg bg-black/45 border border-[#C93B47]/45 px-3 py-2 text-[11px] text-[#F5D0D4]">
                                {game.fellowTraitors.length > 0 ? (
                                  <>
                                    Partner:{' '}
                                    <strong className="text-white">
                                      {game.fellowTraitors.map((t) => t.username).join(', ')}
                                    </strong>
                                  </>
                                ) : (
                                  'Only Traitor right now'
                                )}
                              </div>
                            )}
                            <p className="text-[10px] font-brand tracking-[0.16em] text-white/60">
                              Tap card to hide
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    </div>

                    <p className="text-xs text-[#A89882] tabular-nums">
                      {game.players.filter((p) => p.hasRevealedRole).length} of{' '}
                      {game.players.length} players checked their card &middot; Waiting for Round Table
                    </p>
                  </div>
                )
              )}

              {/* ============================================================
                  STAGE 2: INTERACTIVE OVAL ROUND TABLE ARENA
                 ============================================================ */}
              {game.phase === 'round_table' && (
                <div className="space-y-6">
                  {/* Minimal Floating Stage Title */}
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-brand tracking-[0.2em] text-[#D4AF5A]">
                        Day {game.day} &middot; The Round Table
                      </p>
                      <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5ECD9]">
                        Cast Your Banishment Vote
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`px-3.5 py-1.5 rounded-full border text-xs tabular-nums ${
                          allRoundVotesLocked && game.progressionMode === 'manual'
                            ? 'bg-[#1D150A]/85 border-[#D4AF5A]/60 text-[#F3D88B]'
                            : 'bg-black/45 border-white/10 text-[#E8DFD1]'
                        }`}
                      >
                        <strong className="text-[#D4AF5A]">{game.votedPlayerIds.length}</strong> /{' '}
                        {alivePlayers.length} Slates Locked
                        {allRoundVotesLocked && game.progressionMode === 'manual'
                          ? ' · Ready for Host'
                          : ''}
                      </span>
                      {isAdmin && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => sendAction('advance_phase')}
                          className={`px-4 py-1.5 rounded-full manor-gold-button text-xs font-semibold ${
                            allRoundVotesLocked ? 'shadow-[0_0_24px_rgba(212,175,90,0.45)]' : ''
                          }`}
                        >
                          Reveal Votes Now
                        </button>
                      )}
                    </div>
                  </div>

                  {/* DESKTOP: ACTUAL RADIAL OVAL ROUND TABLE */}
                  <div className="hidden md:block relative w-full h-[540px] my-2 select-none">
                    {/* Outer Wooden & Candlelit Table Surface */}
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[78%] h-[74%] rounded-[999px] bg-[radial-gradient(ellipse_at_center,#2B1B13_0%,#190F0B_65%,#0E0806_100%)] border-2 border-[#75592D]/70 shadow-[0_30px_90px_rgba(0,0,0,0.9),inset_0_0_70px_rgba(212,175,90,0.1)] flex items-center justify-center">
                      {/* Inner Brass Table Inlay Ring */}
                      <div className="absolute inset-5 rounded-[999px] border border-[#C9A44C]/25 pointer-events-none" />

                      {/* CENTER OF THE TABLE: CHALKBOARD SLATE */}
                      <div className="relative z-10 w-[265px] rounded-xl p-[2px] bg-gradient-to-b from-[#B38E46] via-[#664D25] to-[#3B2B14] shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
                        <div className="rounded-[10px] bg-[#101113] px-5 py-4 text-center space-y-3">
                          <p className="text-[10px] font-brand tracking-[0.2em] text-[#C9A44C]">
                            {isMeAlive ? 'Your Slate' : 'Round Table'}
                          </p>

                          {isMeAlive ? (
                            lockedVotePlayer ? (
                              <>
                                <p className="font-display text-3xl font-bold text-[#F5ECD9] italic truncate">
                                  {lockedVotePlayer.username}
                                </p>
                                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#133824] border border-[#3B8B5E] text-[11px] font-semibold text-[#9CE3BC]">
                                  <Check size={12} />
                                  <span>Vote Locked</span>
                                </div>
                                {allRoundVotesLocked && game.progressionMode === 'manual' && (
                                  <p className="text-[11px] text-[#E6C77A]">
                                    All votes locked — waiting for Host
                                  </p>
                                )}
                              </>
                            ) : selectedVotePlayer ? (
                              <>
                                <p className="font-display text-3xl font-bold text-[#F5ECD9] italic truncate">
                                  {selectedVotePlayer.username}
                                </p>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    sendAction('cast_vote', { targetId: selectedVotePlayer.id })
                                  }
                                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full manor-gold-button text-xs font-brand tracking-[0.1em]"
                                >
                                  <Gavel size={13} />
                                  <span>Lock In Vote</span>
                                </button>
                              </>
                            ) : (
                              <>
                                <p className="font-display text-2xl text-[#6F6A63] italic">
                                  Pick a seat...
                                </p>
                                <p className="text-[11px] text-[#8E7F6D]">
                                  Click any player around the table
                                </p>
                              </>
                            )
                          ) : (
                            <p className="text-xs text-[#A89882] py-2">
                              {allRoundVotesLocked && game.progressionMode === 'manual'
                                ? isAdmin
                                  ? 'All votes are locked. Click Reveal Votes Now when ready.'
                                  : 'All votes are locked — waiting for the Host to reveal.'
                                : isAdmin
                                  ? 'Waiting for players to lock their slates.'
                                  : 'Spectating Round Table vote.'}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* PLAYERS SEATED AROUND THE OVAL RIM */}
                    {alivePlayers.map((p, idx) => {
                      const pos = getOvalSeatPosition(idx, seatCount);
                      const isMe = p.id === user.id;
                      const canPick = isMeAlive && !isMe && !game.myVoteTargetId;
                      const isPicked = selectedVoteId === p.id || game.myVoteTargetId === p.id;
                      const hasVoted = game.votedPlayerIds.includes(p.id);
                      const isSuspect = !!localSuspects[p.id];
                      const isFellowTraitor = isMeTraitor && p.role === 'traitor' && !isMe;

                      return (
                        <div
                          key={p.id}
                          style={{ left: pos.left, top: pos.top }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-1.5"
                        >
                          <div className="relative group">
                            <button
                              type="button"
                              disabled={!canPick}
                              onClick={() => canPick && setSelectedVoteId(p.id)}
                              className={`relative p-1 rounded-full border-2 transition-all duration-200 ${
                                isPicked
                                  ? 'border-[#E6C77A] scale-110 shadow-[0_0_26px_rgba(212,175,90,0.6)] bg-[#291F10]'
                                  : isFellowTraitor
                                    ? 'border-[#C93B47] bg-[#22090D]'
                                    : canPick
                                      ? 'border-[#6D5430] hover:border-[#D4AF5A] hover:scale-105 bg-[#140D0A] cursor-pointer'
                                      : 'border-[#4D3B23] bg-[#140D0A]'
                              }`}
                            >
                              {renderAvatar(p, 'w-14 h-14 xl:w-16 xl:h-16')}
                              {hasVoted && (
                                <span
                                  title="Slate locked"
                                  className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#1C6E42] border-2 border-[#0E0908] flex items-center justify-center text-white"
                                >
                                  <Check size={10} />
                                </span>
                              )}
                            </button>

                            {/* Suspect Pin */}
                            {!isMe && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setLocalSuspects((prev) => ({ ...prev, [p.id]: !prev[p.id] }));
                                }}
                                title={isSuspect ? 'Clear suspect mark' : 'Mark suspect'}
                                aria-label={`Flag ${p.username}`}
                                className={`absolute -top-1 -right-1 w-6 h-6 rounded-full border flex items-center justify-center transition-all ${
                                  isSuspect
                                    ? 'bg-[#8B1A24] border-[#E04F5D] text-white opacity-100'
                                    : 'bg-black/75 border-white/15 text-[#9C8D7B] opacity-0 group-hover:opacity-100 hover:text-white'
                                }`}
                              >
                                <Flag size={10} />
                              </button>
                            )}
                          </div>

                          {/* Seat Nameplate */}
                          <div
                            className={`px-2.5 py-0.5 rounded-full border text-center max-w-[120px] shadow-md ${
                              isPicked
                                ? 'bg-[#D4AF5A] border-[#F0D388] text-[#0E0906]'
                                : isFellowTraitor
                                  ? 'bg-[#2C0B10]/95 border-[#B83240]/70 text-[#FAD4D8]'
                                  : 'bg-[#120C09]/92 border-white/[0.12] text-[#F5ECD9]'
                            }`}
                          >
                            <p className="text-[11px] font-semibold truncate">
                              {p.username}
                              {isMe ? ' (You)' : ''}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* MOBILE: COMPACT OPPOSITION SEATS + SLATE */}
                  <div className="md:hidden space-y-4">
                    {isMeAlive && (
                      <div className="rounded-xl p-[1.5px] bg-gradient-to-b from-[#B38E46] to-[#45341B]">
                        <div className="rounded-[10px] bg-[#101113] p-4 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[10px] font-brand tracking-[0.18em] text-[#C9A44C]">
                              Your Slate
                            </p>
                            <p className="font-display text-2xl font-bold text-[#F5ECD9] italic truncate">
                              {lockedVotePlayer
                                ? lockedVotePlayer.username
                                : selectedVotePlayer
                                  ? selectedVotePlayer.username
                                  : 'Tap a player below'}
                            </p>
                          </div>
                          {lockedVotePlayer ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#133824] border border-[#3B8B5E] text-[11px] font-semibold text-[#9CE3BC] shrink-0">
                              <Check size={12} /> Locked
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={busy || !selectedVotePlayer}
                              onClick={() =>
                                selectedVoteId && sendAction('cast_vote', { targetId: selectedVoteId })
                              }
                              className="px-4 py-2 rounded-full manor-gold-button text-xs font-brand tracking-[0.08em] disabled:opacity-35 shrink-0"
                            >
                              Lock Vote
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      {alivePlayers.map((p) => {
                        const isMe = p.id === user.id;
                        const canPick = isMeAlive && !isMe && !game.myVoteTargetId;
                        const isPicked = selectedVoteId === p.id || game.myVoteTargetId === p.id;
                        const hasVoted = game.votedPlayerIds.includes(p.id);
                        const isFellowTraitor = isMeTraitor && p.role === 'traitor' && !isMe;

                        return (
                          <button
                            key={p.id}
                            type="button"
                            disabled={!canPick}
                            onClick={() => canPick && setSelectedVoteId(p.id)}
                            className={`rounded-xl border p-3 flex flex-col items-center text-center gap-2 transition-all ${
                              isPicked
                                ? 'bg-[#291F10] border-[#D4AF5A]'
                                : 'bg-black/45 border-white/10'
                            }`}
                          >
                            <div className="relative">
                              {renderAvatar(p, 'w-14 h-14')}
                              {hasVoted && (
                                <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#1C6E42] border border-black flex items-center justify-center text-white">
                                  <Check size={9} />
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-semibold text-[#F5ECD9] truncate w-full">
                              {p.username}
                              {isMe ? ' (You)' : ''}
                            </p>
                            {isFellowTraitor && (
                              <span className="text-[10px] text-[#EE8791]">Partner</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Eliminated Seats Strip */}
                  {eliminatedPlayers.length > 0 && (
                    <div className="pt-2 border-t border-white/[0.07] flex flex-wrap items-center gap-2.5 text-xs text-[#9C8D7B]">
                      <span className="text-[10px] font-brand tracking-[0.16em] text-[#8E7F6D]">
                        Out:
                      </span>
                      {eliminatedPlayers.map((p) => (
                        <span
                          key={p.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 border border-white/[0.07] opacity-75"
                        >
                          <Skull size={11} className="text-[#C93B47]" />
                          <span>{p.username}</span>
                          {p.status === 'banished' && p.role && (
                            <span className="text-[10px] text-[#D4AF5A]">
                              ({p.role === 'traitor' ? 'Traitor' : 'Faithful'})
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================
                  STAGE 3: CIRCLE OF TRUTH (BANISHMENT SPOTLIGHT)
                 ============================================================ */}
              {game.phase === 'banishment_reveal' && game.lastBanishment && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="py-6 sm:py-8 flex flex-col items-center text-center gap-6"
                >
                  <p className="text-[11px] font-brand tracking-[0.22em] text-[#D4AF5A]">
                    Day {game.lastBanishment.day} &middot; Circle of Truth
                  </p>

                  {game.lastBanishment.wasTie ? (
                    <div className="space-y-2 max-w-md">
                      <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#F5ECD9]">
                        Round Table Tie
                      </h2>
                      <p className="text-sm text-[#B8A790]">
                        The votes split evenly. Nobody was banished today.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {banishedPlayer && (
                        <div className="flex justify-center">
                          <div
                            className={`p-1.5 rounded-full border-2 shadow-2xl ${
                              game.lastBanishment.revealedRole === 'traitor'
                                ? 'border-[#D94B57] shadow-[0_0_45px_rgba(217,75,87,0.4)]'
                                : 'border-[#4CA676] shadow-[0_0_45px_rgba(76,166,118,0.35)]'
                            }`}
                          >
                            {renderAvatar(banishedPlayer, 'w-28 h-28')}
                          </div>
                        </div>
                      )}
                      <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#F5ECD9]">
                        {game.lastBanishment.banishedName} Was Banished
                      </h2>
                      <div
                        className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full border shadow-xl ${
                          game.lastBanishment.revealedRole === 'traitor'
                            ? 'bg-[#360C13] border-[#C93B47] text-[#FBECEF]'
                            : 'bg-[#10291C] border-[#499C6E] text-[#E4F7EC]'
                        }`}
                      >
                        {game.lastBanishment.revealedRole === 'traitor' ? (
                          <Flame size={19} className="text-[#EE8791]" />
                        ) : (
                          <Shield size={19} className="text-[#8AD4AA]" />
                        )}
                        <span className="font-brand text-xl tracking-[0.16em]">
                          {game.lastBanishment.revealedRole === 'traitor'
                            ? 'A TRAITOR'
                            : 'A FAITHFUL'}
                        </span>
                      </div>
                    </div>
                  )}

                  {Object.keys(game.lastBanishment.tally).length > 0 && (
                    <div className="w-full max-w-md space-y-2 text-left pt-2">
                      <p className="text-[10px] font-brand tracking-[0.2em] text-[#C9A44C] text-center mb-2">
                        Vote Tally
                      </p>
                      {Object.entries(game.lastBanishment.tally).map(([targetId, voters]) => {
                        const targetName =
                          game.players.find((p) => p.id === targetId)?.username || 'Player';
                        return (
                          <div
                            key={targetId}
                            className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-black/45 backdrop-blur-md border border-white/10 text-xs"
                          >
                            <span className="font-semibold text-[#F5ECD9]">{targetName}</span>
                            <span className="text-[#C8B8A2] truncate">
                              <strong className="text-[#E6C77A] mr-1.5">{voters.length}</strong>
                              {voters.join(', ')}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {isAdmin ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => sendAction('advance_phase')}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full manor-gold-button text-xs font-brand tracking-[0.14em]"
                    >
                      <Moon size={14} />
                      <span>Open Night Turret</span>
                    </button>
                  ) : (
                    <p className="text-xs text-[#A89882]">
                      Waiting for the Host to open the Night Turret...
                    </p>
                  )}
                </motion.div>
              )}

              {/* ============================================================
                  STAGE 4: NIGHT TURRET (CRIMSON WAR ROOM / WATCHTOWER)
                 ============================================================ */}
              {game.phase === 'night_turret' && (
                isMeAlive && isMeTraitor ? (
                  <div className="py-4 space-y-6">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-brand tracking-[0.2em] text-[#EE8791]">
                          Night {game.day} &middot; The Turret
                        </p>
                        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5ECD9]">
                          Select Someone to Eliminate
                        </h2>
                      </div>
                      <span
                        className={`px-3.5 py-1.5 rounded-full border text-xs tabular-nums ${
                          allTurretPicksLocked && game.progressionMode === 'manual'
                            ? 'bg-[#360C13] border-[#E6C77A]/70 text-[#F3D88B]'
                            : 'bg-[#360C13]/85 border-[#C93B47]/50 text-[#F5D0D4]'
                        }`}
                      >
                        {game.murderSubmittedCount} / {game.aliveTraitorCount} Locked
                        {allTurretPicksLocked && game.progressionMode === 'manual'
                          ? ' · Waiting for Host'
                          : ''}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                      {livingFaithfulCandidates.map((p) => {
                        const isPicked =
                          selectedMurderId === p.id || game.myMurderTargetId === p.id;
                        const isPartnerPick = partnerTargetIds.includes(p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            disabled={!!game.myMurderTargetId}
                            onClick={() => setSelectedMurderId(p.id)}
                            className={`rounded-2xl border p-4 flex flex-col items-center text-center gap-2.5 backdrop-blur-md transition-all ${
                              isPicked
                                ? 'bg-[#3A0E16]/90 border-[#E04F5D] shadow-[0_0_28px_rgba(224,79,93,0.3)] -translate-y-0.5'
                                : 'bg-black/45 border-[#8B1A24]/40 hover:border-[#C93B47] hover:-translate-y-0.5'
                            }`}
                          >
                            <div
                              className={`p-1 rounded-full border-2 ${
                                isPicked ? 'border-[#E04F5D]' : 'border-[#7A1E28]'
                              }`}
                            >
                              {renderAvatar(p, 'w-16 h-16')}
                            </div>
                            <div className="min-w-0 w-full">
                              <p className="text-sm font-semibold text-[#F5ECD9] truncate">
                                {p.username}
                              </p>
                              {isPartnerPick ? (
                                <p className="text-[11px] text-[#E6C77A] font-medium mt-0.5">
                                  Partner&apos;s Pick
                                </p>
                              ) : (
                                <p className="text-[11px] text-[#BA8A90] mt-0.5">
                                  {isPicked ? 'Target selected' : 'Tap to target'}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      {game.myMurderTargetId ? (
                        <span className="text-xs font-medium text-[#E6C77A]">
                          Target locked:{' '}
                          <strong className="text-white">
                            {game.players.find((p) => p.id === game.myMurderTargetId)?.username}
                          </strong>
                          .{' '}
                          {allTurretPicksLocked && game.progressionMode === 'manual'
                            ? 'All selections locked — waiting for the Host to reveal breakfast.'
                            : 'Waiting for morning...'}
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={busy || !selectedMurderPlayer}
                          onClick={() =>
                            selectedMurderId &&
                            sendAction('turret_murder', { targetId: selectedMurderId })
                          }
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#9E1F2B] hover:bg-[#B82836] text-white text-xs font-brand tracking-[0.12em] disabled:opacity-35 transition-colors"
                        >
                          <Skull size={14} />
                          <span>
                            {selectedMurderPlayer
                              ? `Eliminate ${selectedMurderPlayer.username}`
                              : 'Select a Target'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="py-16 flex flex-col items-center text-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-[#240B10]/85 border border-[#C93B47]/50 flex items-center justify-center shadow-[0_0_40px_rgba(165,24,38,0.3)]">
                      <Moon size={30} className="text-[#EE8791]" />
                    </div>
                    <p className="text-[11px] font-brand tracking-[0.22em] text-[#D4AF5A]">
                      Night {game.day} &middot; The Castle Sleeps
                    </p>
                    <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#F5ECD9]">
                      The Traitors Are in the Turret
                    </h2>
                    <p className="text-sm text-[#C8B8A2] max-w-md">
                      {game.hasShield
                        ? 'You hold The Shield tonight. Even if the Traitors target you, you will return to breakfast.'
                        : 'Someone in the castle will not return for breakfast in the morning.'}
                    </p>
                    {isAdmin && (
                      <div className="mt-2 flex flex-col items-center gap-2">
                        {allTurretPicksLocked && game.progressionMode === 'manual' && (
                          <span className="text-xs font-semibold text-[#F3D88B]">
                            All Traitor selections are locked — ready to reveal.
                          </span>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => sendAction('advance_phase')}
                          className={`inline-flex items-center gap-2 px-7 py-3 rounded-full manor-gold-button text-xs font-brand tracking-[0.14em] ${
                            allTurretPicksLocked ? 'shadow-[0_0_28px_rgba(212,175,90,0.45)]' : ''
                          }`}
                        >
                          <Sun size={14} />
                          <span>Reveal Breakfast</span>
                        </button>
                      </div>
                    )}
                  </div>
                )
              )}

              {/* ============================================================
                  STAGE 5: BREAKFAST REVEAL
                 ============================================================ */}
              {game.phase === 'breakfast' && game.lastBreakfast && (
                <div className="py-10 flex flex-col items-center text-center gap-5">
                  {game.lastBreakfast.shieldBlocked ? (
                    <div className="w-24 h-24 rounded-full bg-[#241B0D] border-2 border-[#D4AF5A] shadow-[0_0_40px_rgba(212,175,90,0.4)] flex items-center justify-center">
                      <Shield size={36} className="text-[#F0D388]" />
                    </div>
                  ) : murderedPlayer ? (
                    <div className="p-1.5 rounded-full border-2 border-[#C93B47] bg-black grayscale shadow-2xl">
                      {renderAvatar(murderedPlayer, 'w-28 h-28')}
                    </div>
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-[#240B10] border-2 border-[#8B1A24] flex items-center justify-center">
                      <Skull size={34} className="text-[#EE8791]" />
                    </div>
                  )}

                  <p className="text-[11px] font-brand tracking-[0.22em] text-[#D4AF5A]">
                    Day {game.lastBreakfast.day} &middot; Breakfast
                  </p>

                  {game.lastBreakfast.shieldBlocked ? (
                    <>
                      <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#F5ECD9]">
                        Everyone Arrived for Breakfast
                      </h2>
                      <p className="text-sm text-[#C8B8A2] max-w-md">
                        The Traitors struck last night, but their target was protected by The Shield. Nobody was eliminated.
                      </p>
                    </>
                  ) : game.lastBreakfast.murderedName ? (
                    <>
                      <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#F5ECD9]">
                        {game.lastBreakfast.murderedName} Did Not Arrive
                      </h2>
                      <p className="text-sm text-[#D6B4B8] max-w-md">
                        {game.lastBreakfast.murderedName} was eliminated in the night. {alivePlayers.length} players remain at the table.
                      </p>
                    </>
                  ) : (
                    <h2 className="font-display text-4xl font-bold text-[#F5ECD9]">
                      A Quiet Morning at the Castle
                    </h2>
                  )}

                  {isAdmin ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => sendAction('advance_phase')}
                      className="mt-2 px-7 py-3 rounded-full manor-gold-button text-xs font-brand tracking-[0.14em]"
                    >
                      Start Day {game.day + 1} Round Table
                    </button>
                  ) : (
                    <p className="text-xs text-[#A89882]">
                      Waiting for the Host to open Day {game.day + 1} Round Table...
                    </p>
                  )}
                </div>
              )}

              {/* ============================================================
                  STAGE 6: GAME OVER (CAST UNMASKING)
                 ============================================================ */}
              {game.phase === 'game_over' && (
                <div className="py-6 space-y-8 text-center">
                  <div className="space-y-3">
                    <Trophy size={38} className="mx-auto text-[#E6C77A]" />
                    <p className="text-xs font-brand tracking-[0.22em] text-[#D4AF5A]">
                      Final Verdict &middot; Day {game.day}
                    </p>
                    <h2 className="font-brand text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-[#FDF2CB] via-[#DCBA63] to-[#98722B]">
                      {game.winner === 'faithful' ? 'THE FAITHFUL WIN' : 'THE TRAITORS WIN'}
                    </h2>
                    <p className="text-sm text-[#DDD3C3] max-w-md mx-auto">
                      {game.winner === 'faithful'
                        ? 'Every Traitor was uncovered and banished from the castle.'
                        : 'The Traitors stayed hidden long enough to take control of the Round Table.'}
                    </p>
                    {isAdmin && (
                      <div className="pt-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => sendAction('admin_redeal_roles')}
                          className="inline-flex items-center gap-2 px-7 py-3 rounded-full manor-gold-button text-xs font-brand tracking-[0.14em]"
                        >
                          <RotateCcw size={14} />
                          <span>Deal New Secret Roles</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 text-left">
                    {game.players.map((p) => (
                      <div
                        key={p.id}
                        className={`rounded-2xl border p-4 flex flex-col items-center text-center gap-2.5 backdrop-blur-md ${
                          p.role === 'traitor'
                            ? 'bg-[#28090F]/85 border-[#C93B47]/55'
                            : 'bg-[#0E2418]/85 border-[#499C6E]/55'
                        }`}
                      >
                        <div
                          className={`p-1 rounded-full border-2 ${
                            p.role === 'traitor' ? 'border-[#D94B57]' : 'border-[#4CA676]'
                          }`}
                        >
                          {renderAvatar(p, 'w-14 h-14')}
                        </div>
                        <div className="min-w-0 w-full">
                          <p className="text-sm font-semibold text-[#F5ECD9] truncate">
                            {p.username}
                          </p>
                          <p className="text-[11px] text-[#B8A790] mt-0.5">
                            {p.status === 'alive'
                              ? 'Survived'
                              : p.status === 'banished'
                                ? `Banished Day ${p.eliminatedDay || ''}`
                                : `Out Night ${p.eliminatedDay || ''}`}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-0.5 rounded-full text-[10px] font-brand tracking-[0.14em] ${
                            p.role === 'traitor'
                              ? 'bg-[#8B1A24] text-[#F5ECD9]'
                              : 'bg-[#194B31] text-[#A8E6C3]'
                          }`}
                        >
                          {p.role === 'traitor' ? 'Traitor' : 'Faithful'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SURVIVING TRAITOR RECRUITMENT PANEL */}
              {showTraitorRecruitCard && (
                <div className="rounded-2xl bg-[#22090D]/90 backdrop-blur-md border border-[#9E2A36]/55 p-5 space-y-4">
                  <div>
                    <p className="text-[10px] font-brand tracking-[0.18em] text-[#EE8791]">
                      Traitor Recruitment
                    </p>
                    <h3 className="font-display text-2xl font-bold text-[#F5ECD9] mt-0.5">
                      Invite a Faithful to Join You
                    </h3>
                    <p className="text-xs text-[#CFA3A8] mt-1">
                      A Traitor was eliminated. Send a private invitation to any living Faithful.
                    </p>
                  </div>

                  {game.pendingRecruitment?.status === 'pending' ? (
                    <div className="rounded-xl bg-black/40 border border-[#9E2A36]/45 px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#F2D3D6]">
                      <span>
                        Invitation sent to{' '}
                        <strong className="text-white">{game.pendingRecruitment.targetName}</strong>
                        . Waiting for their answer...
                      </span>
                      <span className="text-[#EE8791] font-semibold shrink-0">Pending</span>
                    </div>
                  ) : game.pendingRecruitment?.status === 'accepted' && !game.canRecruitTraitor ? (
                    <p className="text-xs text-[#F2D3D6]">
                      <strong className="text-white">{game.pendingRecruitment.targetName}</strong>{' '}
                      accepted and joined the Traitors.
                    </p>
                  ) : game.canRecruitTraitor ? (
                    <div className="space-y-3">
                      {game.pendingRecruitment?.status === 'declined' && (
                        <p className="text-xs text-[#F0A8B0]">
                          {game.pendingRecruitment.targetName} declined. Pick another Faithful.
                        </p>
                      )}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {livingFaithfulCandidates.map((p) => {
                          const selected = selectedRecruitId === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setSelectedRecruitId(p.id)}
                              className={`p-3 rounded-xl border flex items-center justify-between gap-2 text-left transition-colors ${
                                selected
                                  ? 'bg-[#3D0F17] border-[#E04F5D]'
                                  : 'bg-black/35 border-[#7A1E28]/60 hover:border-[#C93B47]'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {renderAvatar(p, 'w-8 h-8')}
                                <span className="text-xs font-semibold text-[#F5ECD9] truncate">
                                  {p.username}
                                </span>
                              </div>
                              <Mail size={13} className="text-[#EE8791] shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        disabled={busy || !selectedRecruitId}
                        onClick={() => {
                          if (!selectedRecruitId) return;
                          sendAction('send_recruitment_invite', { targetId: selectedRecruitId });
                          setSelectedRecruitId(null);
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#9E1F2B] hover:bg-[#B82836] text-white text-xs font-brand tracking-[0.1em] disabled:opacity-35 transition-colors"
                      >
                        <Mail size={13} />
                        <span>
                          {selectedRecruitId
                            ? `Send Invite to ${
                                livingFaithfulCandidates.find((p) => p.id === selectedRecruitId)
                                  ?.username || 'Player'
                              }`
                            : 'Select a Faithful'}
                        </span>
                      </button>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            {/* DESKTOP RIGHT 4 COLUMNS: FLOATING FROSTED GLASS CHAT DOCK */}
            <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-20 h-[660px]">
              <CastleChatRooms
                game={game}
                currentUserId={user.id}
                poolMembers={poolMembers}
                canSeeTurret={canSeeTurret}
                canSpeakInHall={canSpeakInHall}
                canSpeakInTurret={canSpeakInTurret}
                busy={busy}
                onSendMessage={(channel, text) => sendAction('chat', { channel, text })}
              />
            </div>
          </div>
        )}
      </div>

      {/* Mobile Slide-Over Chat Drawer */}
      <AnimatePresence>
        {mobileChatOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm p-4 flex items-end sm:items-center justify-center lg:hidden"
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              className="w-full max-w-md h-[80dvh]"
            >
              <CastleChatRooms
                game={game}
                currentUserId={user.id}
                poolMembers={poolMembers}
                canSeeTurret={canSeeTurret}
                canSpeakInHall={canSpeakInHall}
                canSpeakInTurret={canSpeakInTurret}
                busy={busy}
                onSendMessage={(channel, text) => sendAction('chat', { channel, text })}
                onCloseMobile={() => setMobileChatOpen(false)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wax-Sealed Traitor Recruitment Invitation Modal */}
      {inviteModalOpen &&
        game.pendingRecruitment &&
        game.pendingRecruitment.targetId === user.id && (
          <TraitorInvitationModal
            user={user}
            invite={game.pendingRecruitment}
            onRespond={async (accept) => {
              await sendAction('respond_recruitment', { accept });
            }}
            onClose={() => {
              setInviteModalOpen(false);
              setDismissedInviteId(game.pendingRecruitment!.id);
            }}
          />
        )}
    </section>
  );
};
