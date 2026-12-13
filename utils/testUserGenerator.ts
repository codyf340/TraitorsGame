import { Houseguest, UserProfile } from '../types';

const TEST_USER_NAMES = [
  'Maya',
  'Jordan',
  'Sam',
  'Devon',
  'Hannah',
  'Marcus',
  'Nadia',
  'Caleb',
  'Priya',
  'Owen',
  'Elena',
  'Toby',
  'Zoe',
  'Grant',
  'Tessa',
  'Miles',
  'Sienna',
  'Derek',
  'Mila',
  'Gavin',
  'Clara',
  'Andre',
  'Ruby',
  'Lucas'
];

const AVATAR_PALETTES = [
  { bg: '#6E1822', ring: '#D8B45E', text: '#F6EFE0' },
  { bg: '#233D2E', ring: '#C9A449', text: '#F6EFE0' },
  { bg: '#3E2B19', ring: '#DFBD6A', text: '#F6EFE0' },
  { bg: '#2F273D', ring: '#C9A449', text: '#F6EFE0' },
  { bg: '#57241C', ring: '#D8B45E', text: '#F6EFE0' },
  { bg: '#1F343D', ring: '#C9A449', text: '#F6EFE0' }
];

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function isGeneratedTestUser(user: UserProfile): boolean {
  return Boolean(user.isTestUser || user.id.startsWith('test-user-'));
}

function makeMonogramAvatar(name: string, paletteIndex: number): string {
  const palette = AVATAR_PALETTES[paletteIndex % AVATAR_PALETTES.length];
  const initials = name
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 2)
    .toUpperCase() || 'TP';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="${palette.bg}"/><circle cx="40" cy="40" r="35" fill="none" stroke="${palette.ring}" stroke-width="2" opacity="0.75"/><text x="40" y="48" text-anchor="middle" font-family="Georgia, serif" font-size="28" font-weight="700" fill="${palette.text}">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function getClaimedHouseguestIds(users: UserProfile[]): Set<string> {
  const claimed = new Set<string>();
  for (const u of users) {
    if (u.role === 'admin' || u.isDemo || u.isBanned) continue;
    for (const id of u.draftedTeamIds || []) {
      if (id) claimed.add(id);
    }
  }
  return claimed;
}

export function generateRandomTestUsers({
  count,
  existingUsers,
  houseguests,
  includeDraftPicks
}: {
  count: number;
  existingUsers: UserProfile[];
  houseguests: Houseguest[];
  includeDraftPicks: boolean;
}): UserProfile[] {
  const safeCount = Math.max(1, Math.min(20, Math.floor(count)));
  const takenNames = new Set(existingUsers.map((u) => u.username.trim().toLowerCase()));
  const availableNames = shuffleArray(
    TEST_USER_NAMES.filter((name) => !takenNames.has(name.toLowerCase()))
  );

  const claimedIds = getClaimedHouseguestIds(existingUsers);
  const activeHouseguests = houseguests.filter((h) => h.status === 'active');
  const openFemales = shuffleArray(
    activeHouseguests.filter((h) => h.gender === 'female' && !claimedIds.has(h.id))
  );
  const openMales = shuffleArray(
    activeHouseguests.filter((h) => h.gender === 'male' && !claimedIds.has(h.id))
  );

  const generated: UserProfile[] = [];
  const baseTime = Date.now();
  const joinedDate = new Date().toISOString().split('T')[0];

  let fallbackNum = 1;
  for (let i = 0; i < safeCount; i++) {
    let username = availableNames[i];
    if (!username) {
      while (takenNames.has(`player${fallbackNum}`)) {
        fallbackNum++;
      }
      username = `Player${fallbackNum}`;
      fallbackNum++;
    }
    takenNames.add(username.toLowerCase());

    const draftedTeamIds: string[] = [];
    if (includeDraftPicks) {
      const f = openFemales.shift();
      const m = openMales.shift();
      if (f) draftedTeamIds.push(f.id);
      if (m) draftedTeamIds.push(m.id);
    }

    const hasCompleteTeam = draftedTeamIds.length === 2;
    const isDraftLocked = hasCompleteTeam && Math.random() < 0.7;

    generated.push({
      id: `test-user-${baseTime}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      username,
      password: 'test',
      role: 'user',
      isDemo: false,
      isTestUser: true,
      avatar: makeMonogramAvatar(username, existingUsers.length + i),
      lifetimePoints: 0,
      draftedTeamIds,
      winnerPickId: null,
      isDraftLocked,
      isDraftExplicitlyUnlocked: false,
      joinedDate,
      weeklyPredictions: {},
      inventory: []
    });
  }

  return generated;
}

export function randomizeOpenPicksForMembers({
  allUsers,
  houseguests
}: {
  allUsers: UserProfile[];
  houseguests: Houseguest[];
}): { updatedUsers: UserProfile[]; filledCount: number } {
  const claimedIds = getClaimedHouseguestIds(allUsers);
  const activeHouseguests = houseguests.filter((h) => h.status === 'active');
  const openFemales = shuffleArray(
    activeHouseguests.filter((h) => h.gender === 'female' && !claimedIds.has(h.id))
  );
  const openMales = shuffleArray(
    activeHouseguests.filter((h) => h.gender === 'male' && !claimedIds.has(h.id))
  );

  let filledCount = 0;
  const updatedUsers = allUsers.map((u) => {
    if (u.role === 'admin' || u.isDemo || u.isBanned || u.isDraftLocked) return u;

    const currentIds = Array.from(new Set((u.draftedTeamIds || []).filter(Boolean)));
    const validCurrentIds = currentIds.filter((id) =>
      activeHouseguests.some((h) => h.id === id)
    );
    if (validCurrentIds.length >= 2) return u;

    const nextIds = [...validCurrentIds];
    const hasFemale = validCurrentIds.some(
      (id) => houseguests.find((h) => h.id === id)?.gender === 'female'
    );
    const hasMale = validCurrentIds.some(
      (id) => houseguests.find((h) => h.id === id)?.gender === 'male'
    );

    if (!hasFemale && nextIds.length < 2) {
      const f = openFemales.shift();
      if (f) {
        nextIds.push(f.id);
      } else if (openMales.length > 0) {
        const mFallback = openMales.shift();
        if (mFallback) nextIds.push(mFallback.id);
      }
    }

    if (!hasMale && nextIds.length < 2) {
      const m = openMales.shift();
      if (m) {
        nextIds.push(m.id);
      } else if (openFemales.length > 0) {
        const fFallback = openFemales.shift();
        if (fFallback) nextIds.push(fFallback.id);
      }
    }

    const deduped = Array.from(new Set(nextIds)).slice(0, 2);
    if (deduped.length <= validCurrentIds.length) return u;
    filledCount++;

    return {
      ...u,
      draftedTeamIds: deduped,
      winnerPickId: null
    };
  });

  return { updatedUsers, filledCount };
}
