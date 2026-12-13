
export type HouseguestStatus = 'active' | 'banished' | 'murdered' | 'evicted' | 'jury' | 'winner';
export type HouseguestRole = 'unknown' | 'faithful' | 'traitor' | 'recruited_traitor';
export type Gender = 'male' | 'female' | 'non-binary';
export type WeekType = 'standard' | 'double_eviction' | 'fast_forward' | 'finale' | 'pre-season';

export interface Houseguest {
  id: string;
  name: string;
  archetype: string;
  age: number;
  gender: Gender;
  hometown: string;
  status: HouseguestStatus;
  gameRole?: HouseguestRole;
  eliminatedEpisode?: number;
  hohWins: number;
  vetoWins: number;
  imageUrl: string;
  description: string;
  occupation: string;
}

export interface WeeklyPrediction {
  week: number;
  part: number;
  weekType?: WeekType;
  hohId: string;
  hoh2Id?: string;
  vetoId: string;
  veto2Id?: string;
  evictedId: string;
  evicted2Id?: string;
  nominee1Id: string;
  nominee2Id: string;
  nominee3Id?: string;
  nominee4Id?: string; // DE Nominee 1
  nominee5Id?: string; // DE Nominee 2
  renomId?: string; // "yes" or "no" for POV Used prediction
  vetoSavedId?: string; // Houseguest saved from the block with POV
  replacementId?: string; // Actual replacement nominee houseguest ID
  renom2Id?: string; // POV used in DE?
  vetoSaved2Id?: string; // DE Houseguest saved from the block with POV
  replacement2Id?: string; // DE replacement
  // Finale Specifics
  finalPart1Id?: string;
  finalPart2Id?: string;
  finalHohId?: string;
  seasonWinnerId?: string;
  submitted: boolean;
  lockedSlots?: string[]; // Array of slot IDs that are locked by the user
  blockedSlots?: string[]; // Array of slot IDs blocked by Secret HOH
  bonusClaimed?: boolean;
}

export interface PointHistoryEntry {
  id: string;
  timestamp: number;
  amount: number;
  reason: string;
  week?: number;
}

export interface DraftSwapRecord {
  fromId: string;
  toId: string;
  fromName?: string;
  toName?: string;
  episode: number;
  swappedAt: number;
}

export interface UserProfile {
  id: string;
  username: string;
  email?: string;
  password: string;
  role: 'admin' | 'user';
  isDemo?: boolean;
  isTestUser?: boolean;
  hasBeenAccessed?: boolean;
  avatar: string;
  avatar3DUrl?: string;
  lifetimePoints: number;
  pointsHistory?: PointHistoryEntry[];
  deletedPointEntryIds?: string[];
  // Traitors Pool Draft Structure: [femaleId, maleId] (1 Female + 1 Male, unique per user)
  draftedTeamIds: string[];
  winnerPickId: string | null; // Deprecated in 1F + 1M pool format
  isDraftLocked: boolean;
  isDraftExplicitlyUnlocked?: boolean;
  hasUsedDraftSwap?: boolean;
  draftSwapRecord?: DraftSwapRecord;
  joinedDate: string;
  weeklyPredictions: Record<string, WeeklyPrediction>;
  customPredictions?: Record<string, string>; // predictionId -> optionId
  recoveryKey?: string;
  securityQuestion?: string;
  securityAnswer?: string;
  highRollerLastPlayedWeek?: number;
  highRollerLastPlayedTimestamp?: number;
  highRollerFirstPlayFreeUsed?: boolean;
  // Challenge Fields
  lastDailyClaim?: number; 
  lastWheelSpin?: number; 
  lastChallengeAttempt?: number; 
  lastSlopEaten?: number;
  lastQuestClaimedDate?: string;
  slopPicks?: Record<number, string>; // Maps week number to houseguest ID put on slop
  doubleDownPicks?: Record<number, string>; // Maps week number to double down houseguest pick
  completedChallengeIds?: string[];
  // Shop
  inventory: string[];
  // Moderation
  isBanned?: boolean;
  // Payment
  isPaid?: boolean;
  paymentStatus?: 'unpaid' | 'pending' | 'paid';
  selectedPackage?: 'predictions_alliance' | 'predictions_alliance_arena';
  // Profile Customization
  bio?: string;
  favoriteHouseguestId?: string;
  themeColor?: string;
  badges?: string[];
  stats?: {
    hohWins: number;
    povWins: number;
    nominations: number;
    votesCast: number;
  };
  // Vault
  vaultAttempts?: number;
  currentSessionVaultAttempts?: number;
  lastVaultAttempt?: number;
  openedVaultBoxIds?: string[];
  lockedVaultBoxIds?: string[];
  vaultLockoutUntil?: number;
  // Pandora's Box
  lastPandorasBoxOpen?: number;
  // Den of Temptation
  lastDenOfTemptationClaim?: number;
  lastQuestInteraction?: number;
  lastQuestInteractionId?: string;
  pushNotificationsEnabled?: boolean;
  fcmToken?: string;
  readNotificationIds?: string[];
  clearedNotificationIds?: string[];
  // Daily Check-In
  checkInStreak?: number;
  lastCheckInDate?: string;
  checkInDates?: string[];
  selectedGiftCard?: string;
  // Secret Suite
  claimedSecretHohRewardWeeks?: number[];
  // Traitors Season Predictions
  seasonCalls?: SeasonCalls;
}

export interface SeasonCalls {
  winnerId?: string;
  traitorPickId?: string;
  firstBanishedId?: string;
  firstMurderedId?: string;
  lockedKeys?: string[];
  updatedAt?: number;
}

export interface ShopItem {
    id: string;
    name: string;
    price: number;
    description: string;
    iconName: string;
    type: 'badge' | 'effect' | 'cosmetic' | 'gameplay';
    color: string;
    weekRestricted?: boolean;
    premium?: boolean;
}

export interface LeaderboardEntry {
  username: string;
  points: number;
  rank: number;
  isCurrentUser?: boolean;
  avatar: string;
  inventory: string[];
}

export interface HistoryEntry {
  week: number;
  part: number;
  title?: string;
  hohName?: string;
  hohId: string;
  hoh2Name?: string;
  hoh2Id?: string;
  vetoName?: string;
  vetoId: string;
  veto2Name?: string;
  veto2Id?: string;
  evictedName?: string;
  evictedId: string;
  evicted2Name?: string;
  evicted2Id?: string;
  nominee1Name?: string;
  nominee1Id: string;
  nominee2Name?: string;
  nominee2Id: string;
  nominee3Name?: string;
  nominee3Id?: string;
  nominee4Name?: string;
  nominee4Id?: string;
  nominee5Name?: string;
  nominee5Id?: string;
  renomName?: string;
  renomId?: string; // "yes" or "no"
  vetoSavedName?: string;
  vetoSavedId?: string;
  replacementId?: string; // houseguest ID
  replacementName?: string;
  renom2Id?: string;
  vetoSaved2Name?: string;
  vetoSaved2Id?: string;
  replacement2Id?: string;
  // Finale Specifics
  finalPart1Name?: string;
  finalPart1Id?: string;
  finalPart2Name?: string;
  finalPart2Id?: string;
  finalHohName?: string;
  finalHohId?: string;
  seasonWinnerName?: string;
  seasonWinnerId?: string;
  
  summary: string;
  weekType?: WeekType;
}

export interface VirtualGameChatMessage {
    id: string;
    userId: string;
    username: string;
    avatar: string;
    content: string;
    timestamp: number;
}

export interface SecretMission {
    id: string;
    userId: string;
    description: string;
    completed: boolean;
}

export interface GameLogEntry {
    id: string;
    type: 'hoh' | 'nomination' | 'veto' | 'eviction' | 'system' | 'chat';
    message: string;
    timestamp: number;
}

export interface ArenaEvent {
    id: string;
    name: string;
    time: string;
    icon: 'veto' | 'eviction' | 'hoh';
}

export interface VirtualGame {
    week?: number;
    hohUserId?: string | null;
    coHohUserId?: string | null;
    nomineeIds?: string[]; // User IDs
    vetoPlayers?: string[]; // User IDs
    vetoWinnerId?: string | null; // User ID
    vetoUsedOnId?: string | null; // User ID
    replacementNomineeId?: string | null; // User ID
    finalNomineeIds?: string[]; // User IDs
    votes?: Record<string, string>; // voterId -> nomineeId
    pleas?: Record<string, string>; // nomineeId -> plea message
    ratings?: Record<number, Record<string, Record<string, number>>>; // week -> raterId -> ratedUserId -> rating (1-10)
    evictedUserIds?: string[]; // User IDs
    phase?: 'hoh_comp' | 'nominations' | 'veto_comp' | 'veto_ceremony' | 'eviction_voting' | 'evicted' | 'jury_voting' | 'finale' | 'tie_break' | 'hoh_replacement_nomination';
    tiedNomineeIds?: string[]; // Nominees involved in a tie
    tieBreakCount?: number; // Number of people to evict in a tie break
    previousHohUserId?: string | null;
    activePlayers?: string[]; // User IDs
    pendingPlayers?: string[]; // User IDs waiting for admin approval
    hohScores?: Record<string, number>; // userId -> score (ms)
    vetoScores?: Record<string, number>; // userId -> score (ms)
    hohVotes?: Record<string, string>; // voterId -> votedUserId
    chatMessages?: VirtualGameChatMessage[];
    hohCompType?: string;
    vetoCompType?: string;
    twist?: string; // Add this
    twistDescription?: string;
    claimedBoxUserIds?: string[]; // User IDs who have claimed their bonus box
    juryVotes?: Record<string, string>; // jurorId -> finalistId
    alliances?: Alliance[]; // User created alliances
    allianceChatMessages?: Record<string, VirtualGameChatMessage[]>; // allianceId -> messages
    juryChatMessages?: VirtualGameChatMessage[]; // Messages for the jury house
    diaryChatMessages?: Record<string, VirtualGameChatMessage[]>; // userId -> messages (private with host)
    secretMission?: SecretMission;
    safeUserIds?: string[]; // User IDs who are safe from eviction
    dayCount?: number; // Current day in the house
    saboteurId?: string | null;
    sabotagedHohPlayerId?: string | null;
    saboteurNomineeId?: string | null;
    gameLog?: GameLogEntry[];
    eventSchedule?: ArenaEvent[];
}

export interface Announcement {
    id: string;
    title: string;
    content: string;
    timestamp: number;
    author: string;
    type: 'alert' | 'update' | 'twist' | 'eviction';
}

export interface ScoringConfig {
  HOH_WIN: number;
  VETO_WIN: number;
  SURVIVE_WEEK: number;
  PREDICT_EVICTION: number;
  PREDICT_HOH: number;
  PREDICT_VETO: number;
  PREDICT_NOMINEE: number;
  PREDICT_RENOM: number;
  WINNER: number;
  FINALE_PART_1_WIN: number;
  FINALE_PART_2_WIN: number;
  FINAL_HOH_WIN: number;
  PREDICT_SEASON_WINNER: number;
  PREDICT_FINAL_HOH: number;
  PREDICT_FINALE_PART_1: number;
  PREDICT_FINALE_PART_2: number;
}

export interface CustomPredictionDef {
  id: string;
  title: string;
  description: string;
  points: number;
  options: { id: string; label: string }[];
  isOpen: boolean;
  resultId?: string;
}

export interface GameState {
  seasonTitle: string;
  currentWeek: number;
  currentPart: number;
  weekType: WeekType;
  isSeasonStarted: boolean;
  houseguests: Houseguest[];
  history: HistoryEntry[];
  announcements: Announcement[];
  predictionWindows: {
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
  predictionOverrideWeek?: number; // Override the week users can predict for
  predictionOverridePart?: number; // Override the part users can predict for
  // New fields for partial publishing
  isWheelSpinDisabled?: boolean;
  publishedEvents: string[]; // e.g. ['hoh', 'noms']
  weekResults: Partial<WeeklyPrediction>; // Holds the specific IDs locked in for this week so far
  countdownTarget?: number; // Timestamp for the main countdown
  countdownLabel?: string; // Label for the main countdown
  arenaCountdownTarget?: number; // Timestamp for the arena countdown
  arenaCountdownLabel?: string; // Label for the arena countdown
  predictionCountdownTarget?: number; // Timestamp for the prediction countdown
  predictionCountdownLabel?: string; // Label for the prediction countdown
  secretHohId?: string; // ID of the user who has access to the Secret HOH Suite
  isSecretHohDisabled?: boolean; // If true, the Secret HOH feature is disabled
  doubleDownWeek?: number; // Custom week for Double Points / Double Down (defaults to currentWeek)
  lockedPages?: string[]; // Array of view IDs that are locked by the admin
  isGlobalLock?: boolean; // If true, all pages are locked for non-admins
  virtualGame?: VirtualGame; // Weekly virtual game state
  eliminationCompUsed?: boolean;
  penaltyPoll?: PenaltyPoll;
  evictionPoll?: {
      isActive: boolean;
      nomineeIds: string[];
      votes: Record<string, string>; // userId -> nomineeId
  };
  isRegistrationDisabled?: boolean;
  isPredictionsDisabled?: boolean;
  isDraftSwapEnabled?: boolean;
  castleDefaultPausedApplied?: boolean;
  scoring?: ScoringConfig;
  vaultConfig?: {
      isActive: boolean;
      boxes: {
          id: string;
          label: string;
          prizeType: 'points' | 'badge' | 'item';
          prizeValue: any;
          difficulty: 'easy' | 'medium' | 'hard';
      }[];
  };
  customPredictions?: Record<string, CustomPredictionDef>;
  isDemoDisabled?: boolean;
  allowDuplicateWinnerPicks?: boolean;
  prizePotBase?: number;
  prizePotTarget?: number;
  episodePrize?: EpisodePrizeState;
  draftOrder?: DraftOrderEntry[];
  castleGame?: CastleGameServerState;
}

export type CastleGamePhase =
  | 'lobby'
  | 'role_reveal'
  | 'round_table'
  | 'banishment_reveal'
  | 'night_turret'
  | 'breakfast'
  | 'game_over';

export type CastleSecretRole = 'faithful' | 'traitor';
export type CastleShieldMode = 'single' | 'random_group';
export type CastleProgressionMode = 'manual' | 'auto';

export interface CastleGamePlayer {
  id: string;
  username: string;
  avatar: string;
  isBot?: boolean;
  status: 'alive' | 'banished' | 'murdered';
  role?: CastleSecretRole; // Server strips this for non-authorized living players
  ready?: boolean;
  hasRevealedRole?: boolean;
  eliminatedDay?: number;
}

export interface CastleGameMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  channel: 'hall' | 'turret' | 'system';
}

export interface CastleGameLogItem {
  id: string;
  day: number;
  text: string;
  tone: 'neutral' | 'traitor' | 'faithful' | 'gold';
  timestamp: number;
}

export interface CastleRecruitmentInvite {
  id: string;
  targetId: string;
  targetName: string;
  invitedById: string;
  invitedByName: string;
  day: number;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: number;
  respondedAt?: number;
}

export interface CastleGameServerState {
  id: string;
  isEnabled: boolean;
  autoAssignOnSignup: boolean;
  progressionMode: CastleProgressionMode;
  phase: CastleGamePhase;
  day: number;
  hostUserId: string;
  traitorCountSetting: number; // Default 2 (or admin override 1..4)
  shieldMode: CastleShieldMode; // 'single' = 1 random player, 'random_group' = random multiple players
  shieldHolderIds: string[];
  shieldAssignedDay?: number;
  prizePot: number;
  players: CastleGamePlayer[];
  // Round Table state
  votes: Record<string, string>; // voterId -> targetId
  lastBanishment?: {
    day: number;
    banishedId: string | null;
    banishedName: string | null;
    revealedRole: CastleSecretRole | null;
    wasTie: boolean;
    tally: Record<string, string[]>; // targetId -> voterNames[]
  } | null;
  // Night Turret state
  murderVotes: Record<string, string>; // traitorId -> targetId
  pendingRecruitment?: CastleRecruitmentInvite | null;
  lastBreakfast?: {
    day: number;
    murderedId: string | null;
    murderedName: string | null;
    shieldBlocked: boolean;
  } | null;
  winner?: 'faithful' | 'traitors' | null;
  messages: CastleGameMessage[];
  log: CastleGameLogItem[];
  updatedAt: number;
}

export interface CastleGameClientView {
  id: string;
  isEnabled: boolean;
  autoAssignOnSignup: boolean;
  progressionMode: CastleProgressionMode;
  phase: CastleGamePhase;
  day: number;
  hostUserId: string;
  traitorCountSetting: number;
  shieldMode: CastleShieldMode;
  prizePot: number;
  players: CastleGamePlayer[];
  myRole: CastleSecretRole | null;
  myStatus: 'alive' | 'banished' | 'murdered' | null;
  hasRevealedMyRole: boolean;
  inGame: boolean;
  fellowTraitors: { id: string; username: string; status: 'alive' | 'banished' | 'murdered' }[];
  hasShield: boolean;
  shieldCountActive: number;
  shieldHolderIdsForAdmin?: string[];
  myVoteTargetId: string | null;
  votedPlayerIds: string[];
  lastBanishment: CastleGameServerState['lastBanishment'];
  myMurderTargetId: string | null;
  turretVotesForTraitors?: Record<string, string>;
  murderSubmittedCount: number;
  aliveTraitorCount: number;
  eliminatedTraitorCount: number;
  canRecruitTraitor: boolean;
  pendingRecruitment: CastleRecruitmentInvite | null; // Strictly filtered server-side: only visible to invited player, living Traitors, and Admin
  lastBreakfast: CastleGameServerState['lastBreakfast'];
  winner: 'faithful' | 'traitors' | null;
  messages: CastleGameMessage[];
  log: CastleGameLogItem[];
  updatedAt: number;
}

export interface DraftOrderEntry {
  position: number;
  userId?: string;
  name: string;
  assignedAt: number;
}

export interface EpisodePrizePick {
  userId: string;
  username: string;
  houseguestId: string;
  houseguestName: string;
  submittedAt: number;
}

export interface EpisodePrizeRoundResult {
  episode: number;
  roundType: 'traitor_selection' | 'elimination';
  rewardAmount: number;
  earnedAmount: number;
  selectedIds: string[];
  selectedNames: string[];
  winnerUserIds: string[];
  winnerUsernames: string[];
  settledAt: number;
}

export interface EpisodePrizeState {
  currentEpisode: number;
  episodeReward: number;
  isEpisodeLocked: boolean;
  picks: Record<number, Record<string, EpisodePrizePick>>;
  history: EpisodePrizeRoundResult[];
}

export interface PenaltyPoll {
    isActive: boolean;
    nominee1Id: string;
    nominee2Id: string;
    votes: Record<string, string>; // userId -> nomineeId
    resolved: boolean;
    victimId?: string; // Who lost the points
}

export interface SimPlayer {
    id: string;
    username: string;
    avatar: string;
    status: 'active' | 'evicted' | 'winner';
    isHoh: boolean;
    isNominated: boolean;
    isVetoHolder: boolean;
    votes: number;
}

export interface SimChatMessage {
    id: string;
    senderId: string;
    senderUsername: string;
    content: string;
    timestamp: number;
    type: 'public' | 'private' | 'system' | 'diary' | 'jury';
    targetId?: string; // For private messages
}

export interface Alliance {
    id: string;
    name: string;
    memberIds: string[];
    color: string;
}

export interface SimState {
    status: 'lobby' | 'hoh_comp' | 'nominations' | 'veto_comp' | 'veto_ceremony' | 'eviction' | 'results' | 'final_hoh_p1' | 'final_hoh_p2' | 'final_hoh_p3' | 'final_eviction' | 'jury_vote';
    compType?: 'clicker' | 'trivia' | 'reaction' | 'math' | 'memory' | 'scramble' | 'luck';
    compData?: any;
    players: SimPlayer[];
    hohId?: string;
    nomineeIds: string[];
    vetoId?: string;
    evictedId?: string;
    winnerId?: string;
    timer?: number;
    round: number;
    finalHohP1WinnerId?: string;
    finalHohP2WinnerId?: string;
    finalHohP3WinnerId?: string;
    juryVotes?: Record<string, string>; // jurorId -> nomineeId
    chat: SimChatMessage[];
    alliances: Alliance[];
    twist?: string;
    safeId?: string;
}

export interface Story {
  id: string;
  userId: string;
  type: 'photo' | 'poll' | 'collage';
  content: any; // URL for photo, array of URLs for collage, { question, options } for poll
  timestamp: number;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  content: string;
  timestamp: number;
}

export interface FeedPost {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  content: string;
  image?: string;
  timestamp: number;
  likes: string[]; // Array of user IDs who liked the post
  comments: Comment[];
  taggedUsers?: string[];
  authorId?: string;
  isPinned?: boolean;
  predictionShare?: {
    weekLabel: string;
    totalPoints: number;
    picks: { label: string; hgId: string; points: number }[];
  };
}

export interface BugReport {
    id: string;
    userId: string;
    username: string;
    description: string;
    timestamp: number;
    status: 'open' | 'resolved';
}

export interface AppNotification {
    id: string;
    title: string;
    message: string;
    timestamp: number;
    type: 'system' | 'social' | 'spin' | 'lock' | 'secret' | 'error';
    read: boolean;
    actionUrl?: string;
    userId?: string;
    targetUserId?: string;
}

