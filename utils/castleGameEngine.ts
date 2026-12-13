import {
  CastleGameClientView,
  CastleGamePhase,
  CastleGamePlayer,
  CastleGameServerState,
  CastleProgressionMode,
  CastleSecretRole,
  CastleShieldMode,
  UserProfile
} from '../types';

const uid = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createInitialCastleGame(hostUserId = ''): CastleGameServerState {
  return {
    id: uid('castle'),
    isEnabled: false,
    autoAssignOnSignup: true,
    progressionMode: 'manual', // 'manual' = Host controls stage advance; 'auto' = auto-advance when all vote
    phase: 'role_reveal',
    day: 1,
    hostUserId,
    traitorCountSetting: 2, // Default: exactly 2 Traitors (or admin override 1..4)
    shieldMode: 'single', // 'single' = 1 random player, 'random_group' = random multiple players
    shieldHolderIds: [],
    shieldAssignedDay: undefined,
    prizePot: 5000,
    players: [],
    votes: {},
    lastBanishment: null,
    murderVotes: {},
    pendingRecruitment: null,
    lastBreakfast: null,
    winner: null,
    messages: [],
    log: [],
    updatedAt: Date.now()
  };
}

export function ensureCastleGame(existing?: CastleGameServerState): CastleGameServerState {
  if (!existing || typeof existing !== 'object' || !Array.isArray(existing.players)) {
    return createInitialCastleGame();
  }
  const normalizedSetting =
    existing.traitorCountSetting && existing.traitorCountSetting >= 1
      ? existing.traitorCountSetting
      : 2;

  const rawPhase = existing.phase as string;
  const migratedPhase: CastleGamePhase =
    rawPhase === 'lobby'
      ? 'role_reveal'
      : rawPhase === 'mission'
        ? 'round_table'
        : existing.phase;

  const legacySingleShield = (existing as unknown as { shieldHolderId?: string | null })
    .shieldHolderId;
  const shieldHolderIds: string[] = Array.isArray(existing.shieldHolderIds)
    ? existing.shieldHolderIds.filter((id): id is string => typeof id === 'string' && id.length > 0)
    : legacySingleShield
      ? [legacySingleShield]
      : [];

  const shieldMode: CastleShieldMode =
    existing.shieldMode === 'random_group' ? 'random_group' : 'single';

  const progressionMode: CastleProgressionMode =
    existing.progressionMode === 'auto' ? 'auto' : 'manual';

  return {
    ...createInitialCastleGame(existing.hostUserId || ''),
    ...existing,
    traitorCountSetting: normalizedSetting,
    shieldMode,
    progressionMode,
    shieldHolderIds,
    shieldAssignedDay:
      existing.shieldAssignedDay !== undefined
        ? existing.shieldAssignedDay
        : shieldHolderIds.length > 0
          ? existing.day || 1
          : undefined,
    isEnabled: existing.isEnabled !== undefined ? existing.isEnabled : false,
    autoAssignOnSignup:
      existing.autoAssignOnSignup !== undefined ? existing.autoAssignOnSignup : true,
    phase: migratedPhase,
    players: Array.isArray(existing.players) ? existing.players.filter((p) => !p.isBot) : [],
    votes: existing.votes || {},
    murderVotes: existing.murderVotes || {},
    pendingRecruitment: existing.pendingRecruitment || null,
    messages: Array.isArray(existing.messages) ? existing.messages : [],
    log: Array.isArray(existing.log) ? existing.log : []
  };
}

function getTargetTraitorCount(totalPlayers: number, setting: number): number {
  if (totalPlayers <= 0) return 0;
  const desired = setting && setting >= 1 ? setting : 2;
  if (totalPlayers === 1) return 1;
  if (totalPlayers === 2) return 1;
  return Math.min(desired, Math.max(1, totalPlayers - 1));
}

function canRecruitTraitorNow(state: CastleGameServerState): boolean {
  if (state.phase === 'game_over') return false;
  if (state.pendingRecruitment && state.pendingRecruitment.status === 'pending') {
    return false;
  }
  const eliminatedTraitors = state.players.filter(
    (p) => p.role === 'traitor' && p.status !== 'alive'
  ).length;
  const aliveTraitors = state.players.filter(
    (p) => p.role === 'traitor' && p.status === 'alive'
  ).length;
  const aliveFaithful = state.players.filter(
    (p) => p.role === 'faithful' && p.status === 'alive'
  ).length;
  const targetTraitors = getTargetTraitorCount(
    state.players.length,
    state.traitorCountSetting
  );
  return (
    eliminatedTraitors >= 1 &&
    aliveTraitors >= 1 &&
    aliveTraitors < targetTraitors &&
    aliveFaithful >= 2
  );
}

function addLog(
  state: CastleGameServerState,
  text: string,
  tone: 'neutral' | 'traitor' | 'faithful' | 'gold' = 'neutral'
) {
  state.log.unshift({
    id: uid('log'),
    day: state.day,
    text,
    tone,
    timestamp: Date.now()
  });
  if (state.log.length > 50) {
    state.log = state.log.slice(0, 50);
  }
}

function addMessage(
  state: CastleGameServerState,
  senderId: string,
  senderName: string,
  text: string,
  channel: 'hall' | 'turret' | 'system'
) {
  state.messages.push({
    id: uid('msg'),
    senderId,
    senderName,
    text: text.slice(0, 260),
    timestamp: Date.now(),
    channel
  });
  if (state.messages.length > 100) {
    state.messages = state.messages.slice(-100);
  }
}

/**
 * Automatically gives The Shield to 1 random living player ('single')
 * or a random group of living players ('random_group') for the current day.
 */
function assignRandomShieldsForDay(state: CastleGameServerState, announce = true) {
  const alive = state.players.filter((p) => p.status === 'alive');
  if (alive.length === 0) {
    state.shieldHolderIds = [];
    state.shieldAssignedDay = state.day;
    return;
  }

  let count = 1;
  if (state.shieldMode === 'random_group') {
    const maxShields = Math.min(3, Math.max(1, alive.length - 1));
    count = 1 + Math.floor(Math.random() * maxShields);
  } else {
    count = 1;
  }

  const picked = shuffle(alive).slice(0, Math.min(count, alive.length));
  state.shieldHolderIds = picked.map((p) => p.id);
  state.shieldAssignedDay = state.day;

  if (announce && picked.length > 0) {
    const label =
      picked.length === 1 ? '1 random player' : `${picked.length} random players`;
    addLog(
      state,
      `Day ${state.day}: The Shield was automatically given to ${label}.`,
      'gold'
    );
    addMessage(
      state,
      'system',
      'The Manor',
      `The Shield was secretly given to ${label} for tonight.`,
      'system'
    );
  }
}

/**
 * Keeps all signed-up pool members automatically enrolled in the secret-role game,
 * assigns a secret role (Faithful or Traitor) automatically upon sign-up,
 * and ensures automatic random Shield assignment is active for the current day.
 */
export function syncMembersAndAssignRoles(
  rawState: CastleGameServerState | undefined,
  allUsers: UserProfile[]
): { state: CastleGameServerState; changed: boolean } {
  const state = ensureCastleGame(rawState);
  let changed = false;

  const eligibleMembers = allUsers.filter(
    (u) => u.role !== 'admin' && !u.isDemo && !u.isBanned
  );
  const eligibleIds = new Set(eligibleMembers.map((u) => u.id));

  // Remove players who are no longer eligible (deleted/banned)
  const beforeLen = state.players.length;
  state.players = state.players.filter((p) => eligibleIds.has(p.id));
  if (state.players.length !== beforeLen) {
    changed = true;
  }

  // Update existing player metadata & add newly signed-up members
  for (const member of eligibleMembers) {
    const existing = state.players.find((p) => p.id === member.id);
    if (existing) {
      const nextAvatar = member.avatar || member.username.slice(0, 2).toUpperCase();
      if (existing.username !== member.username || existing.avatar !== nextAvatar) {
        existing.username = member.username;
        existing.avatar = nextAvatar;
        changed = true;
      }
    } else {
      state.players.push({
        id: member.id,
        username: member.username,
        avatar: member.avatar || member.username.slice(0, 2).toUpperCase(),
        isBot: false,
        status: 'alive',
        role: undefined,
        ready: false,
        hasRevealedRole: false
      });
      changed = true;
    }
  }

  // Prune any dead or removed players from active shields
  const aliveIds = new Set(
    state.players.filter((p) => p.status === 'alive').map((p) => p.id)
  );
  const validShields = state.shieldHolderIds.filter((id) => aliveIds.has(id));
  if (validShields.length !== state.shieldHolderIds.length) {
    state.shieldHolderIds = validShields;
    changed = true;
  }

  // Automatically deal roles to any unassigned member when autoAssignOnSignup is enabled
  if (state.autoAssignOnSignup && state.players.length > 0) {
    const unassigned = state.players.filter((p) => !p.role);
    if (unassigned.length > 0) {
      const targetTraitors = getTargetTraitorCount(
        state.players.length,
        state.traitorCountSetting
      );
      let currentTraitors = state.players.filter((p) => p.role === 'traitor').length;

      const shuffledUnassigned = shuffle(unassigned);
      for (let i = 0; i < shuffledUnassigned.length; i++) {
        const player = shuffledUnassigned[i];
        const remainingSlots = shuffledUnassigned.length - i;
        const neededTraitors = Math.max(0, targetTraitors - currentTraitors);

        let assignedRole: CastleSecretRole = 'faithful';
        if (neededTraitors > 0) {
          if (state.players.length === 1) {
            assignedRole = Math.random() < 0.45 ? 'traitor' : 'faithful';
          } else if (remainingSlots <= neededTraitors) {
            assignedRole = 'traitor';
          } else {
            const prob = Math.min(0.65, Math.max(0.25, neededTraitors / remainingSlots));
            assignedRole = Math.random() < prob ? 'traitor' : 'faithful';
          }
        }

        player.role = assignedRole;
        player.hasRevealedRole = false;
        if (assignedRole === 'traitor') currentTraitors += 1;
        changed = true;
      }

      if (unassigned.length === 1) {
        addLog(
          state,
          `${unassigned[0].username} joined the Manor and was secretly assigned a role.`,
          'neutral'
        );
      } else {
        addLog(
          state,
          `${unassigned.length} members were automatically assigned secret roles.`,
          'gold'
        );
      }
    }
  }

  // Automatically award random Shield(s) for the active day if not yet dealt
  if (
    state.phase !== 'game_over' &&
    state.phase !== 'breakfast' &&
    state.shieldAssignedDay !== state.day &&
    aliveIds.size > 0
  ) {
    assignRandomShieldsForDay(state, true);
    changed = true;
  }

  if (changed) {
    state.updatedAt = Date.now();
  }
  return { state, changed };
}

function checkWinCondition(state: CastleGameServerState): 'faithful' | 'traitors' | null {
  const alive = state.players.filter((p) => p.status === 'alive');
  if (alive.length < 2) return null;
  const aliveTraitors = alive.filter((p) => p.role === 'traitor');
  const aliveFaithful = alive.filter((p) => p.role === 'faithful');

  if (aliveTraitors.length === 0 && state.players.some((p) => p.role === 'traitor')) {
    state.winner = 'faithful';
    state.phase = 'game_over';
    addLog(
      state,
      'All Traitors have been banished. The Faithful win the Castle Game!',
      'faithful'
    );
    return 'faithful';
  }
  if (aliveTraitors.length > 0 && aliveTraitors.length >= aliveFaithful.length) {
    state.winner = 'traitors';
    state.phase = 'game_over';
    addLog(
      state,
      'The Traitors outnumber the Faithful and take control of the castle.',
      'traitor'
    );
    return 'traitors';
  }
  return null;
}

function resolveRoundTableVotes(state: CastleGameServerState) {
  const alive = state.players.filter((p) => p.status === 'alive');
  const tally: Record<string, string[]> = {};
  const counts: Record<string, number> = {};

  for (const voter of alive) {
    const targetId = state.votes[voter.id];
    if (!targetId) continue;
    if (!tally[targetId]) tally[targetId] = [];
    tally[targetId].push(voter.username);
    counts[targetId] = (counts[targetId] || 0) + 1;
  }

  let topCount = 0;
  let topIds: string[] = [];
  for (const [targetId, count] of Object.entries(counts)) {
    if (count > topCount) {
      topCount = count;
      topIds = [targetId];
    } else if (count === topCount) {
      topIds.push(targetId);
    }
  }

  if (topIds.length === 1 && topCount > 0) {
    const banished = state.players.find((p) => p.id === topIds[0]);
    if (banished) {
      banished.status = 'banished';
      banished.eliminatedDay = state.day;
      state.shieldHolderIds = state.shieldHolderIds.filter((id) => id !== banished.id);
      const revealedRole = banished.role || 'faithful';
      state.lastBanishment = {
        day: state.day,
        banishedId: banished.id,
        banishedName: banished.username,
        revealedRole,
        wasTie: false,
        tally
      };
      addLog(
        state,
        `Day ${state.day} Round Table: ${banished.username} was banished (${topCount} votes) and revealed they were a ${
          revealedRole === 'traitor' ? 'Traitor' : 'Faithful'
        }.`,
        revealedRole === 'traitor' ? 'traitor' : 'faithful'
      );
      if (!checkWinCondition(state)) {
        state.phase = 'banishment_reveal';
      }
      state.updatedAt = Date.now();
      return;
    }
  }

  state.lastBanishment = {
    day: state.day,
    banishedId: null,
    banishedName: null,
    revealedRole: null,
    wasTie: true,
    tally
  };
  addLog(
    state,
    `Day ${state.day} Round Table ended in a tie or no votes. Nobody was banished tonight.`,
    'neutral'
  );
  state.phase = 'banishment_reveal';
  state.updatedAt = Date.now();
}

function resolveNightTurret(state: CastleGameServerState) {
  const voteCounts: Record<string, number> = {};
  for (const targetId of Object.values(state.murderVotes)) {
    voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
  }

  let targetId: string | null = null;
  let maxVotes = 0;
  for (const [id, c] of Object.entries(voteCounts)) {
    if (c > maxVotes) {
      maxVotes = c;
      targetId = id;
    }
  }

  const victim = targetId
    ? state.players.find((p) => p.id === targetId && p.status === 'alive')
    : null;

  if (victim && state.shieldHolderIds.includes(victim.id)) {
    state.lastBreakfast = {
      day: state.day + 1,
      murderedId: null,
      murderedName: null,
      shieldBlocked: true
    };
    addLog(
      state,
      `Night ${state.day}: The Traitors struck, but The Shield protected their target! Everyone arrived for breakfast.`,
      'gold'
    );
  } else if (victim) {
    victim.status = 'murdered';
    victim.eliminatedDay = state.day;
    state.lastBreakfast = {
      day: state.day + 1,
      murderedId: victim.id,
      murderedName: victim.username,
      shieldBlocked: false
    };
    addLog(
      state,
      `Night ${state.day}: ${victim.username} was eliminated in the night and did not arrive for breakfast.`,
      'traitor'
    );
  } else {
    state.lastBreakfast = {
      day: state.day + 1,
      murderedId: null,
      murderedName: null,
      shieldBlocked: false
    };
    addLog(state, `Night ${state.day}: Dawn arrived with no elimination.`, 'neutral');
  }

  state.shieldHolderIds = [];
  state.murderVotes = {};

  if (!checkWinCondition(state)) {
    state.phase = 'breakfast';
  }
  state.updatedAt = Date.now();
}

export function applyCastleGameAction(
  currentState: CastleGameServerState,
  action: string,
  actor: UserProfile,
  payload: Record<string, any>,
  allUsers: UserProfile[]
): { state: CastleGameServerState; error?: string } {
  const synced = syncMembersAndAssignRoles(currentState, allUsers);
  const state = synced.state;
  const isAdmin = actor.role === 'admin';

  switch (action) {
    // ================= PLAYER ACTIONS =================
    case 'reveal_my_role': {
      const player = state.players.find((p) => p.id === actor.id);
      if (player) {
        player.hasRevealedRole = true;
        player.ready = true;
      }
      state.updatedAt = Date.now();
      return { state };
    }

    case 'chat': {
      if (!state.isEnabled) return { state, error: 'The Secret Role Game is paused.' };
      const text = String(payload.text || '').trim();
      if (!text) return { state };
      const player = state.players.find((p) => p.id === actor.id);
      if (!isAdmin && (!player || player.status !== 'alive')) {
        return { state, error: 'Only living players can speak.' };
      }
      const channel: 'hall' | 'turret' =
        payload.channel === 'turret' && (player?.role === 'traitor' || isAdmin)
          ? 'turret'
          : 'hall';
      addMessage(state, actor.id, isAdmin ? `${actor.username} (Host)` : actor.username, text, channel);
      state.updatedAt = Date.now();
      return { state };
    }

    case 'cast_vote': {
      if (!state.isEnabled) return { state, error: 'The Secret Role Game is paused.' };
      if (state.phase !== 'round_table') return { state, error: 'Round Table voting is not open right now.' };
      const voter = state.players.find((p) => p.id === actor.id && p.status === 'alive');
      if (!voter) return { state, error: 'Only living pool members can vote.' };
      const target = state.players.find(
        (p) => p.id === payload.targetId && p.status === 'alive' && p.id !== voter.id
      );
      if (!target) return { state, error: 'Pick a living player other than yourself.' };

      state.votes[voter.id] = target.id;
      const alivePlayers = state.players.filter((p) => p.status === 'alive');
      if (
        state.progressionMode === 'auto' &&
        alivePlayers.length > 0 &&
        alivePlayers.every((p) => !!state.votes[p.id])
      ) {
        resolveRoundTableVotes(state);
      } else {
        state.updatedAt = Date.now();
      }
      return { state };
    }

    case 'turret_murder': {
      if (!state.isEnabled) return { state, error: 'The Secret Role Game is paused.' };
      if (state.phase !== 'night_turret') return { state, error: 'The Turret is not open right now.' };
      const traitor = state.players.find(
        (p) => p.id === actor.id && p.status === 'alive' && p.role === 'traitor'
      );
      if (!traitor) return { state, error: 'Only living Traitors can select someone to banish at night.' };
      const victim = state.players.find(
        (p) => p.id === payload.targetId && p.status === 'alive' && p.role === 'faithful'
      );
      if (!victim) return { state, error: 'Choose a living Faithful player to target.' };

      state.murderVotes[traitor.id] = victim.id;
      const aliveTraitors = state.players.filter(
        (p) => p.status === 'alive' && p.role === 'traitor'
      );
      if (
        state.progressionMode === 'auto' &&
        aliveTraitors.length > 0 &&
        aliveTraitors.every((t) => !!state.murderVotes[t.id])
      ) {
        resolveNightTurret(state);
      } else {
        state.updatedAt = Date.now();
      }
      return { state };
    }

    case 'send_recruitment_invite': {
      if (!state.isEnabled) return { state, error: 'The Secret Role Game is paused.' };
      const traitor = state.players.find(
        (p) => p.id === actor.id && p.status === 'alive' && p.role === 'traitor'
      );
      if (!traitor) {
        return { state, error: 'Only a surviving Traitor can send a recruitment invitation.' };
      }
      if (!canRecruitTraitorNow(state)) {
        return {
          state,
          error: 'Recruitment is only available after a Traitor has been eliminated and no invite is pending.'
        };
      }
      const target = state.players.find(
        (p) => p.id === payload.targetId && p.status === 'alive' && p.role === 'faithful'
      );
      if (!target) {
        return { state, error: 'Pick a living Faithful player to invite.' };
      }

      state.pendingRecruitment = {
        id: uid('recruit'),
        targetId: target.id,
        targetName: target.username,
        invitedById: traitor.id,
        invitedByName: traitor.username,
        day: state.day,
        status: 'pending',
        createdAt: Date.now()
      };

      addMessage(
        state,
        'system',
        'The Turret',
        `${traitor.username} sent a secret Traitor invitation to ${target.username}. Waiting for their answer.`,
        'turret'
      );
      addLog(
        state,
        'A wax-sealed recruitment letter was slipped under a door.',
        'traitor'
      );
      state.updatedAt = Date.now();
      return { state };
    }

    case 'respond_recruitment': {
      if (!state.isEnabled) return { state, error: 'The Secret Role Game is paused.' };
      const invite = state.pendingRecruitment;
      if (!invite || invite.status !== 'pending') {
        return { state, error: 'There is no active invitation waiting for your response.' };
      }
      if (invite.targetId !== actor.id) {
        return { state, error: 'This invitation belongs to another player.' };
      }
      const target = state.players.find((p) => p.id === actor.id && p.status === 'alive');
      if (!target) {
        return { state, error: 'Only living players can answer an invitation.' };
      }

      const accept = Boolean(payload.accept);
      invite.status = accept ? 'accepted' : 'declined';
      invite.respondedAt = Date.now();

      if (accept) {
        target.role = 'traitor';
        target.hasRevealedRole = true;
        addMessage(
          state,
          'system',
          'The Turret',
          `${target.username} accepted the invitation and joined the Traitors.`,
          'turret'
        );
        addLog(
          state,
          'Someone answered a secret invitation in the dark.',
          'traitor'
        );
      } else {
        addMessage(
          state,
          'system',
          'The Turret',
          `${target.username} declined the invitation and chose to remain Faithful.`,
          'turret'
        );
      }

      state.updatedAt = Date.now();
      return { state };
    }

    case 'admin_cancel_recruitment': {
      if (!isAdmin) return { state, error: 'Only the admin can cancel an invitation.' };
      state.pendingRecruitment = null;
      state.updatedAt = Date.now();
      return { state };
    }

    // ================= ADMIN DASHBOARD CONTROLS =================
    case 'admin_toggle_enabled': {
      if (!isAdmin) return { state, error: 'Only the admin can change game settings.' };
      state.isEnabled = !state.isEnabled;
      addLog(
        state,
        state.isEnabled
          ? 'The Host opened the Secret Role Game.'
          : 'The Host paused the Secret Role Game.',
        'neutral'
      );
      state.updatedAt = Date.now();
      return { state };
    }

    case 'admin_toggle_auto_assign': {
      if (!isAdmin) return { state, error: 'Only the admin can change signup role settings.' };
      state.autoAssignOnSignup = !state.autoAssignOnSignup;
      state.updatedAt = Date.now();
      return { state };
    }

    case 'set_traitor_count': {
      if (!isAdmin) return { state, error: 'Only the admin can set the Traitor count.' };
      const val = Number(payload.count);
      if (![1, 2, 3, 4].includes(val)) return { state, error: 'Choose between 1 and 4 Traitors.' };
      state.traitorCountSetting = val;
      state.updatedAt = Date.now();
      return { state };
    }

    case 'admin_set_shield_mode': {
      if (!isAdmin) return { state, error: 'Only the admin can change Shield settings.' };
      const mode: CastleShieldMode =
        payload.mode === 'random_group' ? 'random_group' : 'single';
      state.shieldMode = mode;
      if (state.phase !== 'game_over' && state.phase !== 'breakfast') {
        assignRandomShieldsForDay(state, true);
      }
      state.updatedAt = Date.now();
      return { state };
    }

    case 'admin_reroll_shields': {
      if (!isAdmin) return { state, error: 'Only the admin can assign random Shields.' };
      assignRandomShieldsForDay(state, true);
      state.updatedAt = Date.now();
      return { state };
    }

    case 'admin_redeal_roles': {
      if (!isAdmin) return { state, error: 'Only the admin can redeal roles.' };
      if (state.players.length === 0) {
        return { state, error: 'No signed-up members to deal roles to yet.' };
      }
      const numTraitors = getTargetTraitorCount(state.players.length, state.traitorCountSetting);
      const shuffledIds = shuffle(state.players.map((p) => p.id));
      const traitorSet = new Set(shuffledIds.slice(0, numTraitors));

      state.id = uid('castle');
      state.day = 1;
      state.prizePot = 5000;
      state.phase = 'role_reveal';
      state.shieldHolderIds = [];
      state.shieldAssignedDay = undefined;
      state.votes = {};
      state.lastBanishment = null;
      state.murderVotes = {};
      state.pendingRecruitment = null;
      state.lastBreakfast = null;
      state.winner = null;
      state.messages = [];
      state.log = [];

      state.players = state.players.map((p) => ({
        ...p,
        status: 'alive',
        role: traitorSet.has(p.id) ? 'traitor' : 'faithful',
        ready: false,
        hasRevealedRole: false,
        eliminatedDay: undefined
      }));

      addLog(
        state,
        `Host dealt fresh secret roles to ${state.players.length} members (${numTraitors} ${
          numTraitors === 1 ? 'Traitor' : 'Traitors'
        }).`,
        'gold'
      );
      assignRandomShieldsForDay(state, true);
      state.updatedAt = Date.now();
      return { state };
    }

    case 'admin_set_player_role': {
      if (!isAdmin) return { state, error: 'Only the admin can reassign roles.' };
      const target = state.players.find((p) => p.id === payload.playerId);
      const nextRole = payload.role === 'traitor' ? 'traitor' : 'faithful';
      if (!target) return { state, error: 'Member not found.' };
      target.role = nextRole;
      if (payload.forceRevealPrompt) {
        target.hasRevealedRole = false;
      }
      state.updatedAt = Date.now();
      return { state };
    }

    case 'admin_set_player_status': {
      if (!isAdmin) return { state, error: 'Only the admin can change player status.' };
      const target = state.players.find((p) => p.id === payload.playerId);
      if (!target) return { state, error: 'Member not found.' };
      const status = payload.status;
      if (!['alive', 'banished', 'murdered'].includes(status)) {
        return { state, error: 'Invalid status.' };
      }
      target.status = status;
      target.eliminatedDay = status === 'alive' ? undefined : state.day;
      if (status !== 'alive') {
        state.shieldHolderIds = state.shieldHolderIds.filter((id) => id !== target.id);
      }
      state.updatedAt = Date.now();
      return { state };
    }

    case 'admin_toggle_shield': {
      if (!isAdmin) return { state, error: 'Only the admin can manage The Shield.' };
      const targetId = String(payload.playerId || '');
      const target = state.players.find((p) => p.id === targetId && p.status === 'alive');
      if (!target) return { state, error: 'Only living players can hold The Shield.' };

      if (state.shieldHolderIds.includes(targetId)) {
        state.shieldHolderIds = state.shieldHolderIds.filter((id) => id !== targetId);
      } else if (state.shieldMode === 'single') {
        state.shieldHolderIds = [targetId];
      } else {
        state.shieldHolderIds = [...state.shieldHolderIds, targetId];
      }
      state.shieldAssignedDay = state.day;
      state.updatedAt = Date.now();
      return { state };
    }

    case 'admin_set_progression_mode': {
      if (!isAdmin) return { state, error: 'Only the admin can change progression settings.' };
      const mode: CastleProgressionMode = payload.mode === 'auto' ? 'auto' : 'manual';
      state.progressionMode = mode;
      addLog(
        state,
        mode === 'manual'
          ? 'Host set game progression to Host Controlled.'
          : 'Host set game progression to Auto-Advance when all votes lock.',
        'neutral'
      );
      state.updatedAt = Date.now();
      return { state };
    }

    case 'admin_reset_stage_votes': {
      if (!isAdmin) return { state, error: 'Only the admin can reset votes.' };
      if (state.phase === 'round_table') {
        state.votes = {};
        addLog(state, `Host cleared Day ${state.day} Round Table votes for a revote.`, 'neutral');
      } else if (state.phase === 'night_turret') {
        state.murderVotes = {};
        addLog(state, `Host cleared Night ${state.day} Turret selections.`, 'traitor');
      }
      state.updatedAt = Date.now();
      return { state };
    }

    case 'admin_step_day': {
      if (!isAdmin) return { state, error: 'Only the admin can change the day.' };
      const delta = Number(payload.delta) || 0;
      state.day = Math.max(1, state.day + delta);
      state.updatedAt = Date.now();
      return { state };
    }

    case 'admin_previous_phase': {
      if (!isAdmin) return { state, error: 'Only the admin can move stages back.' };
      if (state.phase === 'round_table') {
        state.phase = 'role_reveal';
      } else if (state.phase === 'banishment_reveal') {
        state.phase = 'round_table';
      } else if (state.phase === 'night_turret') {
        state.phase = state.lastBanishment ? 'banishment_reveal' : 'round_table';
      } else if (state.phase === 'breakfast') {
        state.phase = 'night_turret';
      } else if (state.phase === 'game_over') {
        state.winner = null;
        state.phase = 'round_table';
      }
      state.updatedAt = Date.now();
      return { state };
    }

    case 'admin_set_phase': {
      if (!isAdmin) return { state, error: 'Only the admin can change the game stage.' };
      const nextPhase = payload.phase as CastleGamePhase;
      const validPhases: CastleGamePhase[] = [
        'role_reveal',
        'round_table',
        'banishment_reveal',
        'night_turret',
        'breakfast',
        'game_over'
      ];
      if (!validPhases.includes(nextPhase)) {
        return { state, error: 'Invalid stage.' };
      }

      if (nextPhase === 'round_table') {
        if (state.phase === 'breakfast') {
          state.day += 1;
        }
        state.winner = null;
        state.votes = {};
        state.phase = 'round_table';
        if (state.shieldAssignedDay !== state.day) {
          assignRandomShieldsForDay(state, true);
        }
        addLog(state, `Host opened Day ${state.day} Round Table voting.`, 'neutral');
      } else if (nextPhase === 'banishment_reveal') {
        resolveRoundTableVotes(state);
      } else if (nextPhase === 'night_turret') {
        state.winner = null;
        state.murderVotes = {};
        state.phase = 'night_turret';
        addLog(state, `Night ${state.day} fell. Traitors may now meet in the Turret.`, 'traitor');
      } else if (nextPhase === 'breakfast') {
        resolveNightTurret(state);
      } else if (nextPhase === 'game_over') {
        const aliveTraitors = state.players.filter(
          (p) => p.status === 'alive' && p.role === 'traitor'
        );
        state.winner = aliveTraitors.length > 0 ? 'traitors' : 'faithful';
        state.phase = 'game_over';
        addLog(state, 'Host ended the game and unmasked every player.', 'gold');
      } else {
        state.winner = null;
        state.phase = nextPhase;
      }

      state.updatedAt = Date.now();
      return { state };
    }

    case 'advance_phase': {
      if (!isAdmin) return { state, error: 'Only the admin can advance the stage.' };
      if (state.phase === 'role_reveal') {
        state.votes = {};
        state.phase = 'round_table';
        if (state.shieldAssignedDay !== state.day) {
          assignRandomShieldsForDay(state, true);
        }
        addLog(state, `Day ${state.day} Round Table voting is now open.`, 'neutral');
      } else if (state.phase === 'round_table') {
        resolveRoundTableVotes(state);
      } else if (state.phase === 'banishment_reveal') {
        state.murderVotes = {};
        state.phase = 'night_turret';
        addLog(state, `Night ${state.day} fell. Traitors may now meet in the Turret.`, 'traitor');
      } else if (state.phase === 'night_turret') {
        resolveNightTurret(state);
      } else if (state.phase === 'breakfast') {
        state.day += 1;
        state.votes = {};
        state.phase = 'round_table';
        assignRandomShieldsForDay(state, true);
        addLog(state, `Day ${state.day} Round Table voting is now open.`, 'neutral');
      }
      state.updatedAt = Date.now();
      return { state };
    }

    default:
      return { state, error: 'Unknown game action.' };
  }
}

export function sanitizeCastleGameForUser(
  rawState: CastleGameServerState | undefined,
  userId: string,
  isAdmin = false
): CastleGameClientView {
  const state = ensureCastleGame(rawState);
  const me = state.players.find((p) => p.id === userId) || null;
  const isGameOver = state.phase === 'game_over';
  const myRole: CastleSecretRole | null = me ? me.role || null : null;
  const isTraitorViewer = myRole === 'traitor';

  const sanitizedPlayers: CastleGamePlayer[] = state.players.map((p) => {
    const canSeeRole =
      isAdmin ||
      isGameOver ||
      p.status === 'banished' ||
      p.id === userId ||
      (isTraitorViewer && p.role === 'traitor');
    return {
      id: p.id,
      username: p.username,
      avatar: p.avatar,
      isBot: false,
      status: p.status,
      ready: p.ready,
      hasRevealedRole: p.hasRevealedRole,
      eliminatedDay: p.eliminatedDay,
      role: canSeeRole ? p.role : undefined
    };
  });

  const fellowTraitors =
    isTraitorViewer || isGameOver || isAdmin
      ? state.players
          .filter((p) => p.role === 'traitor' && p.id !== userId)
          .map((p) => ({ id: p.id, username: p.username, status: p.status }))
      : [];

  const visibleMessages = state.messages.filter(
    (m) => m.channel !== 'turret' || isTraitorViewer || isGameOver || isAdmin
  );

  const eliminatedTraitorCount = state.players.filter(
    (p) => p.role === 'traitor' && p.status !== 'alive'
  ).length;
  const aliveTraitorCount = state.players.filter(
    (p) => p.role === 'traitor' && p.status === 'alive'
  ).length;
  const recruitmentEligible = canRecruitTraitorNow(state);
  const canRecruitForViewer =
    recruitmentEligible && ((isTraitorViewer && me?.status === 'alive') || isAdmin);

  const rawInvite = state.pendingRecruitment || null;
  const canSeeInvite =
    !!rawInvite &&
    (isAdmin ||
      (isTraitorViewer && me?.status === 'alive') ||
      rawInvite.targetId === userId);

  return {
    id: state.id,
    isEnabled: state.isEnabled,
    autoAssignOnSignup: state.autoAssignOnSignup,
    progressionMode: state.progressionMode,
    phase: state.phase,
    day: state.day,
    hostUserId: state.hostUserId,
    traitorCountSetting: state.traitorCountSetting,
    shieldMode: state.shieldMode,
    prizePot: state.prizePot,
    players: sanitizedPlayers,
    myRole,
    myStatus: me ? me.status : null,
    hasRevealedMyRole: !!me?.hasRevealedRole,
    inGame: !!me,
    fellowTraitors,
    hasShield: !!me && me.status === 'alive' && state.shieldHolderIds.includes(me.id),
    shieldCountActive: state.shieldHolderIds.length,
    shieldHolderIdsForAdmin: isAdmin ? [...state.shieldHolderIds] : undefined,
    myVoteTargetId: me ? state.votes[me.id] || null : null,
    votedPlayerIds: Object.keys(state.votes),
    lastBanishment: state.lastBanishment || null,
    myMurderTargetId: me && isTraitorViewer ? state.murderVotes[me.id] || null : null,
    turretVotesForTraitors:
      isTraitorViewer || isAdmin ? { ...state.murderVotes } : undefined,
    murderSubmittedCount: Object.keys(state.murderVotes).length,
    aliveTraitorCount,
    eliminatedTraitorCount,
    canRecruitTraitor: canRecruitForViewer,
    pendingRecruitment: canSeeInvite ? rawInvite : null,
    lastBreakfast: state.lastBreakfast || null,
    winner: state.winner || null,
    messages: visibleMessages,
    log: state.log,
    updatedAt: state.updatedAt
  };
}
