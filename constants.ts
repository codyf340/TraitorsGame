import { Houseguest, UserProfile, ShopItem, GameState } from './types';

// --- THEME CONFIGURATION ---
export const THEME = {
  logoSrc: "/d2d65e2c-0d10-4217-8642-d600fa9be1c2.png",
  appName: "THE TRAITORS",
  appSubtitle: "USA SEASON 5 POOL",
  loginBgSrc: "",
  appBgSrc: ""
};

export const MOCK_USERS: UserProfile[] = [
  {
    id: 'admin-0',
    username: 'Admin',
    password: 'password',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=AD&backgroundColor=6e0d16&textColor=d4af37',
    lifetimePoints: 0,
    draftedTeamIds: [],
    winnerPickId: null,
    isDraftLocked: true,
    isPaid: true,
    paymentStatus: 'paid',
    joinedDate: '2026-01-01',
    weeklyPredictions: {},
    securityQuestion: 'What is your favorite color?',
    securityAnswer: 'Gold',
    inventory: ['badge_verified', 'frame_hoh'],
  },
  {
    id: 'admin-1',
    username: 'PoolHost',
    password: 'password',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=PH&backgroundColor=1a1512&textColor=d4af37',
    lifetimePoints: 0,
    draftedTeamIds: [],
    winnerPickId: null,
    isDraftLocked: true,
    isPaid: true,
    paymentStatus: 'paid',
    joinedDate: '2026-01-01',
    weeklyPredictions: {},
    securityQuestion: 'What was the name of your first pet?',
    securityAnswer: 'Castle',
    inventory: ['badge_verified', 'frame_hoh'],
  }
];

export const INITIAL_HOUSEGUESTS: Houseguest[] = [
  {
    id: 't5-f-cynthia',
    name: 'Cynthia Bailey',
    gender: 'female',
    archetype: 'Housewives Icon',
    age: 59,
    hometown: 'Tuscumbia, AL',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/b/ba/US5_Cynthia_Bailey.webp/revision/latest?cb=20261118075101',
    description: 'The Real Housewives of Atlanta standout known for calm composure and runway poise.',
    occupation: 'TV Personality & Model'
  },
  {
    id: 't5-f-gizelle',
    name: 'Gizelle Bryant',
    gender: 'female',
    archetype: 'Potomac Veteran',
    age: 56,
    hometown: 'Potomac, MD',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/6/6d/US5_Gizelle_Bryant.webp/revision/latest?cb=20261118075102',
    description: 'The Real Housewives of Potomac original with sharp instincts for stirring the Round Table.',
    occupation: 'TV Personality & Author'
  },
  {
    id: 't5-f-kristin',
    name: 'Kristin Chenoweth',
    gender: 'female',
    archetype: 'Broadway Star',
    age: 58,
    hometown: 'Broken Arrow, OK',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/e/e9/US5_Kristin_Chenoweth.webp/revision/latest?cb=20261118075102',
    description: 'Tony and Emmy Award-winning stage and screen star stepping into the Scottish castle.',
    occupation: 'Actress & Singer'
  },
  {
    id: 't5-f-jana',
    name: 'JaNa Craig',
    gender: 'female',
    archetype: 'Love Island Star',
    age: 29,
    hometown: 'Las Vegas, NV',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/f/f3/US5_JaNa_Craig.webp/revision/latest?cb=20261118075102',
    description: 'Love Island USA fan favorite bringing charm, wit, and sharp social reads.',
    occupation: 'Reality TV Personality'
  },
  {
    id: 't5-f-emira',
    name: "Emira D'Spain",
    gender: 'female',
    archetype: 'Model & Creator',
    age: 30,
    hometown: 'New York, NY',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/5/52/US5_Emira_D%27Spain.webp/revision/latest?cb=20261118075101',
    description: 'Model and Next Gen NYC personality navigating high-stakes alliances in the castle.',
    occupation: 'Model & TV Personality'
  },
  {
    id: 't5-f-michele',
    name: 'Michele Fitzgerald',
    gender: 'female',
    archetype: 'Survivor Winner',
    age: 36,
    hometown: 'Freehold, NJ',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/1/18/US5_Michele_Fitzgerald.webp/revision/latest?cb=20261118075102',
    description: 'Survivor: Kaoh Rong winner and Challenge veteran known for elite social strategy.',
    occupation: 'Reality Competition Star'
  },
  {
    id: 't5-f-taylor',
    name: 'Taylor Hale',
    gender: 'female',
    archetype: 'Big Brother Winner',
    age: 31,
    hometown: 'West Bloomfield, MI',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/d/d4/US5_Taylor_Hale.webp/revision/latest?cb=20261118075102',
    description: 'Big Brother 24 champion and Amazing Race competitor built for long-term social survival.',
    occupation: 'TV Host & Strategist'
  },
  {
    id: 't5-f-chloe',
    name: 'Chloe Kim',
    gender: 'female',
    archetype: 'Olympian',
    age: 26,
    hometown: 'Torrance, CA',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/5/55/US5_Chloe_Kim.webp/revision/latest?cb=20261118075101',
    description: 'Two-time Olympic gold medalist snowboarder testing her competitive edge at the Round Table.',
    occupation: 'Olympic Snowboarder'
  },
  {
    id: 't5-f-whitney',
    name: 'Whitney Leavitt',
    gender: 'female',
    archetype: 'Reality Star',
    age: 33,
    hometown: 'American Fork, UT',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/d/d6/US5_Whitney_Leavitt.webp/revision/latest?cb=20261118075102',
    description: 'The Secret Lives of Mormon Wives breakout star and Dancing with the Stars finalist.',
    occupation: 'TV Personality & Creator'
  },
  {
    id: 't5-f-bronwyn',
    name: 'Bronwyn Newport',
    gender: 'female',
    archetype: 'Salt Lake City Star',
    age: 41,
    hometown: 'Salt Lake City, UT',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/6/69/US5_Bronwyn_Newport.webp/revision/latest?cb=20261118075101',
    description: 'The Real Housewives of Salt Lake City standout with fearless opinions and quick comebacks.',
    occupation: 'TV Personality & Philanthropist'
  },
  {
    id: 't5-f-rachel',
    name: 'Rachel Robinson',
    gender: 'female',
    archetype: 'Challenge Legend',
    age: 43,
    hometown: 'Miami, FL',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/9/91/US5_Rachel_Robinson.webp/revision/latest?cb=20261118075102',
    description: 'Multi-time Challenge champion bringing fierce athleticism and veteran political instincts.',
    occupation: 'Reality Competition Star'
  },
  {
    id: 't5-f-casey',
    name: 'Casey Wilson',
    gender: 'female',
    archetype: 'Comedian & Actress',
    age: 45,
    hometown: 'Alexandria, VA',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/9/94/US5_Casey_Wilson.webp/revision/latest?cb=20261118075101',
    description: 'Happy Endings and SNL alum using humor and sharp observation to spot Traitors.',
    occupation: 'Actress & Podcast Host'
  },
  {
    id: 't5-m-jag',
    name: 'Jag Bains',
    gender: 'male',
    archetype: 'Big Brother Winner',
    age: 28,
    hometown: 'Omak, WA',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/7/76/US5_Jag_Bains.webp/revision/latest?cb=20261118075101',
    description: 'Big Brother 25 winner and Amazing Race competitor known for loyal alliances and clutch wins.',
    occupation: 'Competition Strategist'
  },
  {
    id: 't5-m-q',
    name: 'Q Burdette',
    gender: 'male',
    archetype: 'Survivor Strategist',
    age: 32,
    hometown: 'Memphis, TN',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/f/f5/US5_Q_Burdette.webp/revision/latest?cb=20261118075102',
    description: 'Survivor 46 powerhouse bringing big swings and unpredictable energy to the castle.',
    occupation: 'Real Estate Broker'
  },
  {
    id: 't5-m-craig',
    name: 'Craig Conover',
    gender: 'male',
    archetype: 'Southern Charm',
    age: 37,
    hometown: 'Charleston, SC',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/7/7c/US5_Craig_Conover.webp/revision/latest?cb=20261118075101',
    description: 'Southern Charm mainstay and Winter House veteran ready to read every room in Scotland.',
    occupation: 'TV Personality & Entrepreneur'
  },
  {
    id: 't5-m-bianca',
    name: 'Bianca Del Rio',
    gender: 'male',
    archetype: 'Drag Race Winner',
    age: 51,
    hometown: 'New York, NY',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/1/14/US5_Bianca_Del_Rio.webp/revision/latest?cb=20261118075100',
    description: 'RuPaul\'s Drag Race Season 6 winner with razor-sharp wit and zero hesitation at the Round Table.',
    occupation: 'Comedian & Performer'
  },
  {
    id: 't5-m-joey',
    name: 'Joey Graziadei',
    gender: 'male',
    archetype: 'The Bachelor',
    age: 31,
    hometown: 'Royersford, PA',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/d/d2/US5_Joey_Graziadei.webp/revision/latest?cb=20261118075059',
    description: 'Former Bachelor lead and Dancing with the Stars champion balancing charm with suspicion.',
    occupation: 'TV Personality & Tennis Pro'
  },
  {
    id: 't5-m-rashad',
    name: 'Rashad Jennings',
    gender: 'male',
    archetype: 'NFL & DWTS Champ',
    age: 41,
    hometown: 'Forest, VA',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/5/51/US5_Rashad_Jennings.webp/revision/latest?cb=20261118075102',
    description: 'Former NFL standout and Dancing with the Stars winner bringing locker-room discipline.',
    occupation: 'Former NFL Running Back'
  },
  {
    id: 't5-m-boman',
    name: 'Boman Martinez-Reid',
    gender: 'male',
    archetype: 'Content Creator',
    age: 28,
    hometown: 'Mississauga, ON',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/3/37/US5_Boman_Martinez-Reid.webp/revision/latest?cb=20261118075101',
    description: 'Comedy creator and actor blending social charisma with sharp pop-culture instincts.',
    occupation: 'Actor & Digital Creator'
  },
  {
    id: 't5-m-dominic',
    name: 'Dominic Monaghan',
    gender: 'male',
    archetype: 'Film & TV Actor',
    age: 49,
    hometown: 'Manchester, UK',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/9/94/US5_Dom_Monaghan.webp/revision/latest?cb=20261118075101',
    description: 'The Lord of the Rings and Lost star stepping into a real-life mystery at Ardross Castle.',
    occupation: 'Actor'
  },
  {
    id: 't5-m-johnny',
    name: 'Johnny Sibilly',
    gender: 'male',
    archetype: 'TV Actor',
    age: 39,
    hometown: 'Metairie, LA',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/7/71/US5_Johnny_Sibilly.webp/revision/latest?cb=20261118075102',
    description: 'Hacks, Pose, and Queer as Folk actor bringing sharp dramatic instincts to the game.',
    occupation: 'Actor & Host'
  },
  {
    id: 't5-m-cody',
    name: 'Cody Simpson',
    gender: 'male',
    archetype: 'Singer & Swimmer',
    age: 29,
    hometown: 'Gold Coast, AU',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/b/b2/US5_Cody_Simpson.webp/revision/latest?cb=20261118075101',
    description: 'Pop singer and competitive swimmer bringing quiet focus to every mission and vote.',
    occupation: 'Musician & Athlete'
  },
  {
    id: 't5-m-iain',
    name: 'Iain Stirling',
    gender: 'male',
    archetype: 'Comedian & Host',
    age: 38,
    hometown: 'Edinburgh, Scotland',
    status: 'active',
    hohWins: 0,
    vetoWins: 0,
    imageUrl: 'https://static.wikia.nocookie.net/thetraitors/images/d/d0/US5_Iain_Stirling.webp/revision/latest?cb=20261118075101',
    description: 'Scottish comedian and Love Island narrator playing on home turf in the Highlands.',
    occupation: 'Comedian & Narrator'
  }
];

export const INITIAL_SHOP_ITEMS: ShopItem[] = [
  {
    id: 'swap_pass',
    name: 'Roster Swap Pass',
    price: 500,
    description: 'Swap 1 unpicked player in your locked roster during open weeks.',
    iconName: 'RefreshCw',
    type: 'gameplay',
    color: 'text-amber-400',
    weekRestricted: true
  },
  {
    id: 'double_eviction_shield',
    name: 'Castle Shield',
    price: 1500,
    description: 'Protects your score from negative points during a double elimination.',
    iconName: 'ShieldCheck',
    type: 'gameplay',
    color: 'text-emerald-400'
  },
  {
    id: 'point_multiplier',
    name: '2x Score Boost',
    price: 2000,
    description: 'Doubles the points you earn for the next episode\'s picks.',
    iconName: 'Zap',
    type: 'gameplay',
    color: 'text-yellow-500'
  },
  {
    id: 'badge_veto',
    name: 'Golden Shield Badge',
    price: 1500,
    description: 'Display a golden shield badge next to your name on the standings.',
    iconName: 'VetoIcon',
    type: 'badge',
    color: 'text-yellow-400'
  },
  {
    id: 'frame_hoh',
    name: 'Gold Portrait Frame',
    price: 3000,
    description: 'A gold border around your profile avatar on the leaderboard.',
    iconName: 'HohIcon',
    type: 'cosmetic',
    color: 'text-amber-400',
    premium: true
  },
  {
    id: 'badge_verified',
    name: 'Verified Pool Member',
    price: 5000,
    description: 'Verified checkmark badge on the pool standings.',
    iconName: 'BadgeCheck',
    type: 'badge',
    color: 'text-amber-300',
    premium: true
  }
];

export const SCORING = {
  HOH_WIN: 20,         // Mission / Shield win by your drafted player
  VETO_WIN: 15,        // Dagger / Twist save win by your drafted player
  SURVIVE_WEEK: 10,    // Each drafted player who survives an episode
  PREDICT_EVICTION: 30,// Correctly predict banished/murdered player
  PREDICT_HOH: 25,     // Correctly predict Shield winner
  PREDICT_VETO: 20,    // Correctly predict Dagger/Save winner
  PREDICT_NOMINEE: 10, // Correctly predict suspect at Round Table
  PREDICT_RENOM: 10,   // Correctly predict Shield/Save used
  WINNER: 200,         // Drafted player wins the season
  FINALE_PART_1_WIN: 25,
  FINALE_PART_2_WIN: 25,
  FINAL_HOH_WIN: 50,
  PREDICT_SEASON_WINNER: 200,
  PREDICT_FINAL_HOH: 50,
  PREDICT_FINALE_PART_1: 25,
  PREDICT_FINALE_PART_2: 25
};

export const REGISTRATION_PACKAGES = [
  {
    id: 'predictions_alliance' as const,
    name: 'Pool Entry',
    price: 15,
    description: 'Full access to the Traitors USA Season 5 Pool.',
    features: [
      'Draft 1 Female & 1 Male Player (Unique to You)',
      'Weekly Episode & Round Table Picks',
      'Live Pool Standings & Point History',
      'Full Season Tracking'
    ]
  }
];

export const SIMULATED_BOTS = [
  { username: 'CastleGuest01', avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=CG&backgroundColor=6e0d16&textColor=d4af37' },
  { username: 'RoundTablePro', avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=RT&backgroundColor=1e1b18&textColor=d4af37' },
  { username: 'FaithfulFan', avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=FF&backgroundColor=2b1810&textColor=d4af37' },
  { username: 'CloakAndDagger', avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=CD&backgroundColor=18181b&textColor=d4af37' }
];

export interface ShowScheduleItem {
  day: string;
  time: string;
  timeEt?: string;
  event: string;
  icon: string;
  color: string;
}

export const SHOW_SCHEDULE: ShowScheduleItem[] = [
  { day: 'Thursdays (Peacock)', time: '9:00', timeEt: '6:00', event: 'New Episodes Drop & Round Table Results', icon: 'Crown', color: 'text-[#D4AF37]' },
];

export const INITIAL_GAME_STATE: GameState = {
  seasonTitle: "Traitors USA Season 5",
  currentWeek: 0,
  currentPart: 1,
  weekType: 'pre-season',
  isSeasonStarted: false,
  houseguests: INITIAL_HOUSEGUESTS,
  history: [],
  announcements: [],
  predictionWindows: {
    hohId: true,
    nominee1Id: true,
    nominee2Id: true,
    vetoId: true,
    evictedId: true,
    renomId: true,
    finalPart1Id: true,
    finalPart2Id: true,
    finalHohId: true,
    seasonWinnerId: true
  },
  publishedEvents: [],
  weekResults: {},
  lockedPages: [],
  isPredictionsDisabled: true,
  isDraftSwapEnabled: false,
  penaltyPoll: {
    isActive: false,
    nominee1Id: '',
    nominee2Id: '',
    votes: {},
    resolved: false
  },
  scoring: SCORING,
  allowDuplicateWinnerPicks: false,
  prizePotBase: 50,
  prizePotTarget: 100,
  episodePrize: {
    currentEpisode: 1,
    episodeReward: 5,
    isEpisodeLocked: false,
    picks: {},
    history: []
  }
};
