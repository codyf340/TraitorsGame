import React, { useState, useEffect, useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Unlock,
  UserCheck,
  RotateCcw,
  Settings,
  UserX,
  Search,
  Trophy,
  X,
  Dices,
  UserPlus,
  Home,
  Shield,
  Flame,
  Users,
  Compass,
  HelpCircle,
  Target,
  ChevronRight
} from 'lucide-react';
import { Houseguest, HouseguestStatus, HouseguestRole, GameState, UserProfile, EpisodePrizePick, CastleGameClientView } from './types';
import { INITIAL_GAME_STATE, MOCK_USERS, THEME } from './constants';
import { Header } from './components/Header';
import LoginPage from './components/LoginPage';
import { LivingRoomDraftBoard } from './components/LivingRoomDraftBoard';
import { FaithfulOrTraitorQuiz } from './components/FaithfulOrTraitorQuiz';
import { CastleGame } from './components/CastleGame';
import { RoundTablePage } from './components/RoundTablePage';
import { PredictionsPage } from './components/PredictionsPage';
import { AdminSecretRoleControls } from './components/AdminSecretRoleControls';
import { SecretRoleRevealModal } from './components/SecretRoleRevealModal';
import { TraitorInvitationModal } from './components/TraitorInvitationModal';
import { TraitorsCinemaOverlay, GreatHallAtmosphere } from './components/TraitorsAnimation';
import {
  TraitorsDaggerCrest,
  ManorTartanStrip,
  ManorArchDivider,
  TraitorsWaxSealBadge
} from './components/TraitorsCrestGraphics';
import HouseguestProfileModal from './components/HouseguestProfileModal';
import AdminCastManager from './components/AdminCastManager';
import { AvatarDisplay } from './components/AvatarDisplay';
import {
  generateRandomTestUsers,
  isGeneratedTestUser,
  randomizeOpenPicksForMembers,
  shuffleArray
} from './utils/testUserGenerator';

const App: React.FC = () => {
  const [allUsers, setAllUsers] = useState<UserProfile[]>(MOCK_USERS);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [gameState, setGameState] = useState<GameState>(INITIAL_GAME_STATE);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  const [profileModalHgId, setProfileModalHgId] = useState<string | null>(null);
  const [castFilter, setCastFilter] = useState<
    'all' | 'female' | 'male' | 'available' | 'traitor' | 'recruited_traitor' | 'faithful' | 'banished' | 'murdered'
  >('all');
  const [castSearch, setCastSearch] = useState('');
  const [adminCastFilter, setAdminCastFilter] = useState<
    'all' | 'active' | 'traitor' | 'recruited_traitor' | 'faithful' | 'banished' | 'murdered'
  >('all');
  const [isAdminView, setIsAdminView] = useState(false);
  const [isRoundTableView, setIsRoundTableView] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash === '#round-table' : false
  );
  const [isQuizView, setIsQuizView] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash === '#quiz' : false
  );
  const [isGameView, setIsGameView] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash === '#game' : false
  );
  const [isPredictionsView, setIsPredictionsView] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash === '#predictions' : false
  );
  const [activeHomeTab, setActiveHomeTab] = useState<'hall' | 'draft' | 'cast'>('hall');
  const [castleGameRefreshSignal, setCastleGameRefreshSignal] = useState(0);
  const [myCastleGameView, setMyCastleGameView] = useState<CastleGameClientView | null>(null);
  const [dismissedRoleModalKey, setDismissedRoleModalKey] = useState<string | null>(null);
  const [forceOpenRoleModal, setForceOpenRoleModal] = useState(false);
  const [dismissedRecruitInviteId, setDismissedRecruitInviteId] = useState<string | null>(null);
  const [forceOpenRecruitModal, setForceOpenRecruitModal] = useState(false);
  const [showCastManager, setShowCastManager] = useState(false);
  const [episodePickHgId, setEpisodePickHgId] = useState('');
  const [isSavingEpisodePick, setIsSavingEpisodePick] = useState(false);
  const [settleSelectedIds, setSettleSelectedIds] = useState<string[]>([]);
  const [settleRewardInput, setSettleRewardInput] = useState('5');
  const [isSettlingEpisode, setIsSettlingEpisode] = useState(false);
  const [isPrizeMenuOpen, setIsPrizeMenuOpen] = useState(false);
  const [testUserCount, setTestUserCount] = useState<number>(5);
  const [testIncludeDraftPicks, setTestIncludeDraftPicks] = useState(true);
  const [testIncludePrizePicks, setTestIncludePrizePicks] = useState(true);
  const [isGeneratingTestUsers, setIsGeneratingTestUsers] = useState(false);
  const [isAutoPickingDraft, setIsAutoPickingDraft] = useState(false);
  const [isSwappingDraftPlayer, setIsSwappingDraftPlayer] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void | Promise<void>;
  } | null>(null);
  const [isConfirmRunning, setIsConfirmRunning] = useState(false);
  const [showTraitorsIntro, setShowTraitorsIntro] = useState(false);
  const [isIntroMandatory, setIsIntroMandatory] = useState(false);

  useEffect(() => {
    const syncHash = () => {
      const onRoundTableHash = window.location.hash === '#round-table';
      const onQuizHash = window.location.hash === '#quiz';
      const onGameHash = window.location.hash === '#game';
      const onPredictionsHash = window.location.hash === '#predictions';
      setIsRoundTableView(onRoundTableHash);
      setIsQuizView(onQuizHash);
      setIsGameView(onGameHash);
      setIsPredictionsView(onPredictionsHash);
      if (onRoundTableHash || onQuizHash || onGameHash || onPredictionsHash) {
        setIsAdminView(false);
      }
    };
    window.addEventListener('hashchange', syncHash);
    window.addEventListener('popstate', syncHash);
    return () => {
      window.removeEventListener('hashchange', syncHash);
      window.removeEventListener('popstate', syncHash);
    };
  }, []);

  const navigateToRoundTable = (open: boolean) => {
    setIsRoundTableView(open);
    if (open) {
      setIsAdminView(false);
      setIsQuizView(false);
      setIsGameView(false);
      setIsPredictionsView(false);
      setIsPrizeMenuOpen(false);
      if (window.location.hash !== '#round-table') {
        window.history.pushState(null, '', '#round-table');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (window.location.hash === '#round-table') {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  };

  const navigateToQuiz = (open: boolean) => {
    setIsQuizView(open);
    if (open) {
      setIsAdminView(false);
      setIsRoundTableView(false);
      setIsGameView(false);
      setIsPredictionsView(false);
      setIsPrizeMenuOpen(false);
      if (window.location.hash !== '#quiz') {
        window.history.pushState(null, '', '#quiz');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (window.location.hash === '#quiz') {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  };

  const navigateToGame = (open: boolean) => {
    setIsGameView(open);
    if (open) {
      setIsAdminView(false);
      setIsRoundTableView(false);
      setIsQuizView(false);
      setIsPredictionsView(false);
      setIsPrizeMenuOpen(false);
      if (window.location.hash !== '#game') {
        window.history.pushState(null, '', '#game');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (window.location.hash === '#game') {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  };

  const navigateToPredictions = (open: boolean) => {
    setIsPredictionsView(open);
    if (open) {
      setIsAdminView(false);
      setIsRoundTableView(false);
      setIsQuizView(false);
      setIsGameView(false);
      setIsPrizeMenuOpen(false);
      if (window.location.hash !== '#predictions') {
        window.history.pushState(null, '', '#predictions');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (window.location.hash === '#predictions') {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleGoHome = () => {
    setIsAdminView(false);
    setIsRoundTableView(false);
    setIsQuizView(false);
    setIsGameView(false);
    setIsPredictionsView(false);
    setIsPrizeMenuOpen(false);
    setActiveHomeTab('hall');
    if (
      window.location.hash === '#round-table' ||
      window.location.hash === '#quiz' ||
      window.location.hash === '#game' ||
      window.location.hash === '#predictions'
    ) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  };

  const scrollToManorSection = (id: string, tab?: 'draft' | 'cast') => {
    setIsPrizeMenuOpen(false);
    if (isRoundTableView || isQuizView || isGameView || isPredictionsView || isAdminView) {
      handleGoHome();
      if (tab) setActiveHomeTab(tab);
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }
    if (tab) setActiveHomeTab(tab);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    if (!user) {
      setMyCastleGameView(null);
      setDismissedRoleModalKey(null);
      setForceOpenRoleModal(false);
      return;
    }
    let cancelled = false;
    fetch(`/api/castle-game?userId=${encodeURIComponent(user.id)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: CastleGameClientView | null) => {
        if (!cancelled && data) {
          setMyCastleGameView(data);
        }
      })
      .catch(() => {
        // silent background check
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id, castleGameRefreshSignal]);

  const handleConfirmSecretRoleReveal = async () => {
    if (!user) return;
    setForceOpenRoleModal(true);
    try {
      const res = await fetch('/api/castle-game/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, action: 'reveal_my_role', payload: {} })
      });
      if (res.ok) {
        const updated: CastleGameClientView = await res.json();
        setMyCastleGameView(updated);
      }
    } catch {
      // ignore
    }
  };

  const handleRespondTraitorInvite = async (accept: boolean) => {
    if (!user) return;
    setForceOpenRecruitModal(true);
    try {
      const res = await fetch('/api/castle-game/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          action: 'respond_recruitment',
          payload: { accept }
        })
      });
      if (res.ok) {
        const updated: CastleGameClientView = await res.json();
        setMyCastleGameView(updated);
      }
    } catch {
      // ignore
    }
  };

  const showNotification = (msg: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message: msg, type });
    setTimeout(() => {
      setNotification((prev) => (prev?.message === msg ? null : prev));
    }, 3500);
  };

  const fetchData = async () => {
    setConnectionError(null);
    setLoading(true);
    try {
      const [usersRes, gameRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/gamestate')
      ]);

      if (!usersRes.ok) throw new Error(`Users API Error: ${usersRes.status}`);
      if (!gameRes.ok) throw new Error(`GameState API Error: ${gameRes.status}`);

      const usersData = await usersRes.json();
      const gameData = await gameRes.json();

      if (Array.isArray(usersData)) {
        const safeUsers: UserProfile[] = usersData.map((u: any, index: number) => ({
          ...u,
          id: u.id || u._id || `legacy-${index}`,
          draftedTeamIds: Array.isArray(u.draftedTeamIds) ? u.draftedTeamIds.filter(Boolean) : [],
          weeklyPredictions: u.weeklyPredictions || {},
          inventory: u.inventory || []
        }));
        const uniqueUsers = Array.from(
          new Map(safeUsers.map((u) => [u.id, u])).values()
        );
        const finalUsers = uniqueUsers.length > 0 ? uniqueUsers : MOCK_USERS;
        setAllUsers(finalUsers);

        const savedUserId = localStorage.getItem('currentUserId');
        if (savedUserId) {
          const savedUser = finalUsers.find((u) => u.id === savedUserId);
          if (savedUser) {
            setUser(savedUser);
          }
        }
      }

      if (gameData && typeof gameData === 'object') {
        setGameState({
          ...INITIAL_GAME_STATE,
          ...gameData,
          houseguests: gameData.houseguests || INITIAL_GAME_STATE.houseguests,
          lockedPages: gameData.lockedPages || [],
          episodePrize: gameData.episodePrize || INITIAL_GAME_STATE.episodePrize
        });
      }
    } catch (err: any) {
      setConnectionError(err.message || 'Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    const socket = new WebSocket(wsUrl);

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'GAME_STATE_UPDATE' && data.gameState) {
          setGameState((prev) => ({
            ...prev,
            ...data.gameState,
            houseguests: data.gameState.houseguests || prev.houseguests,
            lockedPages: data.gameState.lockedPages || [],
            episodePrize: data.gameState.episodePrize || prev.episodePrize
          }));
        } else if (data.type === 'user_updated' && data.user) {
          setAllUsers((prev) => {
            const index = prev.findIndex((u) => u.id === data.user.id);
            if (index > -1) {
              const next = [...prev];
              next[index] = data.user;
              return next;
            }
            return [...prev, data.user];
          });
          setUser((prevUser) =>
            prevUser && prevUser.id === data.user.id ? data.user : prevUser
          );
        } else if (data.type === 'user_deleted' && data.userId) {
          setAllUsers((prev) => prev.filter((u) => u.id !== data.userId));
          setUser((prevUser) =>
            prevUser && prevUser.id === data.userId ? null : prevUser
          );
        } else if (data.type === 'users_updated' && Array.isArray(data.users)) {
          const uniqueUsers = Array.from(
            new Map<string, UserProfile>(data.users.map((u: UserProfile) => [u.id, u])).values()
          );
          setAllUsers(uniqueUsers);
          const currentUserId = localStorage.getItem('currentUserId');
          if (currentUserId) {
            const foundUser = uniqueUsers.find((u) => u.id === currentUserId);
            if (foundUser) setUser(foundUser);
          }
        } else if (data.type === 'CASTLE_GAME_UPDATE') {
          setCastleGameRefreshSignal((n) => n + 1);
        }
      } catch {
        // ignore malformed websocket messages
      }
    };

    return () => {
      socket.close();
    };
  }, []);

  const currentPrizeEpisodeForEffect = gameState.episodePrize?.currentEpisode || 1;
  const savedEpisodePickIdForEffect =
    (user &&
      (gameState.episodePrize?.picks?.[currentPrizeEpisodeForEffect]?.[user.id]?.houseguestId ||
        (gameState.episodePrize?.picks as any)?.[String(currentPrizeEpisodeForEffect)]?.[user.id]?.houseguestId)) ||
    '';

  useEffect(() => {
    setEpisodePickHgId(savedEpisodePickIdForEffect);
  }, [currentPrizeEpisodeForEffect, savedEpisodePickIdForEffect]);

  useEffect(() => {
    if (!isPrizeMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPrizeMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPrizeMenuOpen]);

  useEffect(() => {
    if (!confirmDialog) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isConfirmRunning) {
        setConfirmDialog(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmDialog, isConfirmRunning]);

  const patchGameState = (updates: Partial<GameState>) => {
    setGameState((prev) => {
      fetch('/api/gamestate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      }).catch(console.error);
      return { ...prev, ...updates };
    });
  };

  const handleUpdateUser = async (updatedUser: UserProfile) => {
    const previousUsers = allUsers;
    const previousCurrentUser = user;

    setAllUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    if (user && user.id === updatedUser.id) {
      setUser(updatedUser);
    }

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser)
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to update picks');
      }
      return await response.json();
    } catch (error: any) {
      setAllUsers(previousUsers);
      if (previousCurrentUser && previousCurrentUser.id === updatedUser.id) {
        setUser(previousCurrentUser);
      }
      showNotification(error.message || 'Could not save changes', 'error');
      throw error;
    }
  };

  const handleLogin = (selectedUser: UserProfile, isNewRegistration?: boolean) => {
    if (!selectedUser || !selectedUser.id) return;

    const existingUser = allUsers.find((u) => u.id === selectedUser.id);
    if (existingUser) {
      setUser(existingUser);
      localStorage.setItem('currentUserId', existingUser.id);
    } else {
      setAllUsers((prev) =>
        prev.some((u) => u.id === selectedUser.id) ? prev : [...prev, selectedUser]
      );
      if (!isNewRegistration) {
        fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(selectedUser)
        }).catch(console.error);
      }
      setUser(selectedUser);
      localStorage.setItem('currentUserId', selectedUser.id);
    }
    setIsAdminView(false);
    setShowTraitorsIntro(true);
    setIsIntroMandatory(true);
  };

  const handleLogout = () => {
    setUser(null);
    setIsAdminView(false);
    setShowTraitorsIntro(false);
    localStorage.removeItem('currentUserId');
  };

  const isDraftLockedForUser = (u: UserProfile | null): boolean => {
    if (!u) return true;
    if (u.role === 'admin') return false;
    const isGlobalLocked = gameState.lockedPages?.includes('drafting');
    if (u.isDraftLocked) return true;
    if (isGlobalLocked && !u.isDraftExplicitlyUnlocked) return true;
    return false;
  };

  const getOwnerForMember = (hgId: string, currentUserId?: string) => {
    return allUsers.find(
      (u) =>
        u.id !== currentUserId &&
        u.role !== 'admin' &&
        !u.isDemo &&
        !u.isBanned &&
        Array.isArray(u.draftedTeamIds) &&
        u.draftedTeamIds.includes(hgId)
    );
  };

  const getWinnerOwner = (hgId: string) => {
    const owner = getOwnerForMember(hgId, user?.id);
    return owner ? owner.username : undefined;
  };

  const handleDraftToggle = (_type: 'team' | 'winner', id: string) => {
    if (!user || isDraftLockedForUser(user)) {
      showNotification('Your picks are currently locked.', 'error');
      return;
    }

    const hg = gameState.houseguests.find((h) => h.id === id);
    if (!hg) return;

    const currentIds = (user.draftedTeamIds || []).filter(Boolean);
    const isAlreadyPicked = currentIds.includes(id);

    if (!isAlreadyPicked && user.role !== 'admin') {
      const takenBy = getWinnerOwner(id);
      if (takenBy) {
        showNotification(`${hg.name} is already taken by ${takenBy}.`, 'error');
        return;
      }
    }

    let nextIds: string[];
    if (isAlreadyPicked) {
      nextIds = currentIds.filter((existingId) => existingId !== id);
    } else {
      const availableFemales = gameState.houseguests.filter(
        (h) =>
          h.gender === 'female' &&
          (h.status === 'active' || currentIds.includes(h.id)) &&
          (user.role === 'admin' || !getOwnerForMember(h.id, user.id))
      );
      const availableMales = gameState.houseguests.filter(
        (h) =>
          h.gender === 'male' &&
          (h.status === 'active' || currentIds.includes(h.id)) &&
          (user.role === 'admin' || !getOwnerForMember(h.id, user.id))
      );
      const fallbackAllowed =
        (hg.gender === 'female' && availableMales.length === 0) ||
        (hg.gender === 'male' && availableFemales.length === 0);

      if (fallbackAllowed) {
        if (currentIds.length < 2) {
          nextIds = [...currentIds, hg.id];
        } else {
          // Replace the second slot if already holding 2 picks
          nextIds = [currentIds[0], hg.id];
        }
      } else {
        const otherGenderPickId = currentIds.find((existingId) => {
          const existingHg = gameState.houseguests.find((h) => h.id === existingId);
          return existingHg && existingHg.gender !== hg.gender;
        });
        nextIds = [
          hg.gender === 'female' ? hg.id : otherGenderPickId,
          hg.gender === 'male' ? hg.id : otherGenderPickId
        ].filter((val): val is string => Boolean(val));
      }
    }

    handleUpdateUser({
      ...user,
      draftedTeamIds: nextIds,
      winnerPickId: null
    })
      .then(() => {
        showNotification(
          isAlreadyPicked ? `Removed ${hg.name}.` : `Picked ${hg.name}!`,
          'success'
        );
        setProfileModalHgId(null);
      })
      .catch(() => {});
  };

  const handleAutoPickDraft = async (targetUserId?: string) => {
    if (!user || isAutoPickingDraft) return;
    const resolvedTargetId = targetUserId || user.id;
    setIsAutoPickingDraft(true);
    try {
      const res = await fetch('/api/draft/autopick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: resolvedTargetId,
          actorUserId: user.id
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not auto-pick draft.');
      }

      const updatedUser: UserProfile = data;
      setAllUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
      if (user.id === updatedUser.id) {
        setUser(updatedUser);
      }

      const pickedNames = (updatedUser.draftedTeamIds || [])
        .map((id) => gameState.houseguests.find((h) => h.id === id)?.name)
        .filter((name): name is string => Boolean(name));

      const namesLabel = pickedNames.length > 0 ? pickedNames.join(' & ') : 'your picks';
      showNotification(
        resolvedTargetId === user.id
          ? `Auto-picked ${namesLabel}!`
          : `Auto-picked ${namesLabel} for ${updatedUser.username}.`,
        'success'
      );
    } catch (error: any) {
      showNotification(error.message || 'Could not auto-pick draft.', 'error');
    } finally {
      setIsAutoPickingDraft(false);
    }
  };

  const handleSwapDraftPlayer = async (fromId: string, toId: string) => {
    if (!user || isSwappingDraftPlayer) return;
    setIsSwappingDraftPlayer(true);
    try {
      const res = await fetch('/api/draft/swap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          fromId,
          toId,
          actorUserId: user.id
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not swap player.');
      }
      const updatedUser: UserProfile = data;
      setAllUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
      if (user.id === updatedUser.id) {
        setUser(updatedUser);
      }
      const fromName = gameState.houseguests.find((h) => h.id === fromId)?.name || 'previous pick';
      const toName = gameState.houseguests.find((h) => h.id === toId)?.name || 'new pick';
      showNotification(`Swapped ${fromName} for ${toName}!`, 'success');
    } catch (error: any) {
      showNotification(error.message || 'Could not swap player.', 'error');
    } finally {
      setIsSwappingDraftPlayer(false);
    }
  };

  // Admin handlers
  const handleResetAllDrafts = () => {
    setConfirmDialog({
      title: 'Reset All Picks',
      message: 'Clear all drafted picks and unlock drafting for every member?',
      confirmLabel: 'Reset All Picks',
      onConfirm: async () => {
        const resetUsers = allUsers.map((u) => ({
          ...u,
          draftedTeamIds: [],
          winnerPickId: null,
          isDraftLocked: false,
          isDraftExplicitlyUnlocked: false,
          hasUsedDraftSwap: false,
          draftSwapRecord: undefined
        }));

        const bulkPayload = allUsers.map((u) => ({
          id: u.id,
          draftedTeamIds: [],
          winnerPickId: null,
          isDraftLocked: false,
          isDraftExplicitlyUnlocked: false,
          hasUsedDraftSwap: false,
          draftSwapRecord: undefined
        }));

        setAllUsers(resetUsers);
        if (user) {
          const updatedSelf = resetUsers.find((u) => u.id === user.id);
          if (updatedSelf) setUser(updatedSelf);
        }

        try {
          const res = await fetch('/api/users/bulk', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bulkPayload)
          });
          if (!res.ok) throw new Error('Failed to reset drafts');

          if (gameState.lockedPages?.includes('drafting')) {
            const nextLockedPages = (gameState.lockedPages || []).filter((p) => p !== 'drafting');
            patchGameState({ lockedPages: nextLockedPages });
          }

          showNotification('All member draft picks have been cleared.');
        } catch {
          showNotification('Failed to reset member picks.', 'error');
          fetchData();
        }
      }
    });
  };

  const handleDeleteMember = (userId: string, username: string) => {
    setConfirmDialog({
      title: 'Remove Member',
      message: `Remove "${username}" from the pool? Their picks will be freed up.`,
      confirmLabel: 'Remove Member',
      onConfirm: async () => {
        setAllUsers((prev) => prev.filter((u) => u.id !== userId));
        try {
          await fetch(`/api/users/${userId}`, { method: 'DELETE' });
          showNotification(`Removed ${username}.`);
        } catch {
          showNotification(`Failed to remove ${username}.`, 'error');
          fetchData();
        }
      }
    });
  };

  const patchHouseguests = (updater: (houseguests: Houseguest[]) => Houseguest[]) => {
    setGameState((prev) => {
      const nextHouseguests = updater(prev.houseguests || []);
      fetch('/api/gamestate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ houseguests: nextHouseguests })
      }).catch(console.error);
      return { ...prev, houseguests: nextHouseguests };
    });
  };

  const handleUpdateHouseguest = (updatedHg: Houseguest) => {
    patchHouseguests((prev) => {
      const exists = prev.some((h) => h.id === updatedHg.id);
      return exists ? prev.map((h) => (h.id === updatedHg.id ? updatedHg : h)) : [...prev, updatedHg];
    });
    showNotification(`Saved ${updatedHg.name}.`);
  };

  const handleDeleteHouseguest = (id: string) => {
    patchHouseguests((prev) => prev.filter((h) => h.id !== id));
    showNotification('Player deleted.');
  };

  const handleSetHouseguestStatus = (hg: Houseguest, status: HouseguestStatus) => {
    const isOut = status === 'banished' || status === 'murdered';
    const nextEpisode = isOut ? (hg.eliminatedEpisode ?? episodePrize.currentEpisode ?? 1) : undefined;
    patchHouseguests((prev) =>
      prev.map((h) => (h.id === hg.id ? { ...h, status, eliminatedEpisode: nextEpisode } : h))
    );
    const statusLabel =
      status === 'banished'
        ? `Banished${nextEpisode ? ` (Ep ${nextEpisode})` : ''}`
        : status === 'murdered'
          ? `Murdered${nextEpisode ? ` (Ep ${nextEpisode})` : ''}`
          : status === 'winner'
            ? 'Winner'
            : 'In the Game';
    showNotification(`${hg.name} marked as ${statusLabel}.`);
  };

  const handleSetHouseguestEliminatedEpisode = (hg: Houseguest, episode?: number) => {
    patchHouseguests((prev) =>
      prev.map((h) => (h.id === hg.id ? { ...h, eliminatedEpisode: episode } : h))
    );
    if (episode) {
      const label = isBanishedHg(hg) ? 'Banished' : 'Murdered';
      showNotification(`${hg.name} updated: ${label} in Episode ${episode}.`);
    }
  };

  const handleSetHouseguestRole = (hg: Houseguest, gameRole: HouseguestRole) => {
    patchHouseguests((prev) => prev.map((h) => (h.id === hg.id ? { ...h, gameRole } : h)));
    const roleLabel =
      gameRole === 'traitor'
        ? 'Traitor'
        : gameRole === 'recruited_traitor'
          ? 'Recruited Traitor'
          : gameRole === 'faithful'
            ? 'Faithful'
            : 'Unrevealed';
    showNotification(`${hg.name} marked as ${roleLabel}.`);
  };

  const handleResetAllCastStatus = () => {
    setConfirmDialog({
      title: 'Reset Cast',
      message: 'Set all cast members back to In the Game and clear revealed roles?',
      confirmLabel: 'Reset Cast',
      onConfirm: () => {
        patchHouseguests((prev) =>
          prev.map((h) => ({
            ...h,
            status: 'active' as HouseguestStatus,
            gameRole: 'unknown' as HouseguestRole,
            eliminatedEpisode: undefined
          }))
        );
        showNotification('All cast members set back to In the Game.');
      }
    });
  };

  const saveEpisodePickById = async (houseguestId: string): Promise<boolean> => {
    if (!user || isSavingEpisodePick) return false;
    if (!houseguestId) {
      showNotification('Select a cast member first.', 'error');
      return false;
    }

    setEpisodePickHgId(houseguestId);
    setIsSavingEpisodePick(true);
    try {
      const res = await fetch('/api/prizepot/pick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          username: user.username,
          houseguestId
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not save episode pick.');
      }
      if (data.gameState) {
        setGameState((prev) => ({ ...prev, ...data.gameState }));
      }
      const pickedHg = gameState.houseguests.find((h) => h.id === houseguestId);
      showNotification(`Episode ${episodePrize.currentEpisode} slate saved: ${pickedHg?.name || 'Selected'}.`);
      return true;
    } catch (error: any) {
      showNotification(error.message || 'Could not save episode pick.', 'error');
      return false;
    } finally {
      setIsSavingEpisodePick(false);
    }
  };

  const handleSaveEpisodePick = async () => {
    await saveEpisodePickById(episodePickHgId);
  };

  const handleToggleGlobalDraftLock = () => {
    const currentlyLocked = !!gameState.lockedPages?.includes('drafting');
    const nextLocked = currentlyLocked
      ? (gameState.lockedPages || []).filter((p) => p !== 'drafting')
      : Array.from(new Set([...(gameState.lockedPages || []), 'drafting']));
    patchGameState({ lockedPages: nextLocked });
    showNotification(
      currentlyLocked ? 'Draft unlocked for the pool.' : 'Draft locked for all members.'
    );
  };

  const handleSetAllMembersDraftLock = async (lockAll: boolean) => {
    const updatedUsers = allUsers.map((u) =>
      u.role === 'admin' || u.isDemo || u.isBanned
        ? u
        : {
            ...u,
            isDraftLocked: lockAll,
            isDraftExplicitlyUnlocked: !lockAll
          }
    );

    setAllUsers(updatedUsers);
    try {
      const res = await fetch('/api/users/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUsers)
      });
      if (!res.ok) throw new Error('Failed to update member locks');
      showNotification(lockAll ? 'All member drafts locked.' : 'All member drafts unlocked.');
    } catch {
      showNotification('Could not update member draft locks.', 'error');
      fetchData();
    }
  };

  const handleGenerateTestUsers = async () => {
    if (isGeneratingTestUsers) return;
    setIsGeneratingTestUsers(true);
    try {
      const generated = generateRandomTestUsers({
        count: testUserCount,
        existingUsers: allUsers,
        houseguests: gameState.houseguests || [],
        includeDraftPicks: testIncludeDraftPicks
      });

      const res = await fetch('/api/users/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(generated)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to create test users.');
      }

      setAllUsers((prev) => {
        const merged = new Map<string, UserProfile>(prev.map((u) => [u.id, u]));
        for (const u of generated) {
          merged.set(u.id, u);
        }
        return Array.from(merged.values());
      });

      if (testIncludePrizePicks && activeHouseguests.length > 0 && remainingToCap > 0) {
        const epNum = episodePrize.currentEpisode;
        const epKey = String(epNum);
        const existingPicksForEp =
          (episodePrize.picks && (episodePrize.picks[epNum] || (episodePrize.picks as any)[epKey])) || {};
        const nextEpPicks: Record<string, EpisodePrizePick> = { ...existingPicksForEp };

        for (const testUser of generated) {
          const randomHg =
            activeHouseguests[Math.floor(Math.random() * activeHouseguests.length)];
          if (randomHg) {
            nextEpPicks[testUser.id] = {
              userId: testUser.id,
              username: testUser.username,
              houseguestId: randomHg.id,
              houseguestName: randomHg.name,
              submittedAt: Date.now()
            };
          }
        }

        const nextEpisodePrize = {
          ...episodePrize,
          picks: {
            ...(episodePrize.picks || {}),
            [epKey]: nextEpPicks
          }
        };
        patchGameState({ episodePrize: nextEpisodePrize });
      }

      showNotification(
        `Added ${generated.length} test ${generated.length === 1 ? 'user' : 'users'}${
          testIncludeDraftPicks ? ' with random picks' : ''
        }.`
      );
    } catch (error: any) {
      showNotification(error.message || 'Could not generate test users.', 'error');
      fetchData();
    } finally {
      setIsGeneratingTestUsers(false);
    }
  };

  const handleRandomizeOpenPicks = async () => {
    if (isGeneratingTestUsers) return;
    setIsGeneratingTestUsers(true);
    try {
      const { updatedUsers, filledCount } = randomizeOpenPicksForMembers({
        allUsers,
        houseguests: gameState.houseguests || []
      });

      let prizePicksAdded = 0;
      if (testIncludePrizePicks && activeHouseguests.length > 0 && remainingToCap > 0) {
        const epNum = episodePrize.currentEpisode;
        const epKey = String(epNum);
        const existingPicksForEp =
          (episodePrize.picks && (episodePrize.picks[epNum] || (episodePrize.picks as any)[epKey])) || {};
        const nextEpPicks: Record<string, EpisodePrizePick> = { ...existingPicksForEp };
        const shuffledActive = shuffleArray(activeHouseguests);

        for (let i = 0; i < poolMembers.length; i++) {
          const member = poolMembers[i];
          if (!nextEpPicks[member.id]) {
            const pickHg = shuffledActive[i % shuffledActive.length];
            if (pickHg) {
              nextEpPicks[member.id] = {
                userId: member.id,
                username: member.username,
                houseguestId: pickHg.id,
                houseguestName: pickHg.name,
                submittedAt: Date.now()
              };
              prizePicksAdded++;
            }
          }
        }

        if (prizePicksAdded > 0) {
          patchGameState({
            episodePrize: {
              ...episodePrize,
              picks: {
                ...(episodePrize.picks || {}),
                [epKey]: nextEpPicks
              }
            }
          });
        }
      }

      if (filledCount === 0 && prizePicksAdded === 0) {
        showNotification('All members already have picks or no open players left.');
        return;
      }

      if (filledCount > 0) {
        const res = await fetch('/api/users/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedUsers)
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Failed to randomize member picks.');
        }
        setAllUsers(updatedUsers);
      }

      showNotification(
        `Randomized picks${filledCount > 0 ? ` for ${filledCount} ${filledCount === 1 ? 'member' : 'members'}` : ''}${
          prizePicksAdded > 0 ? `${filledCount > 0 ? ' and ' : ' for '}${prizePicksAdded} Ep ${episodePrize.currentEpisode} prize picks` : ''
        }.`
      );
    } catch (error: any) {
      showNotification(error.message || 'Could not randomize picks.', 'error');
      fetchData();
    } finally {
      setIsGeneratingTestUsers(false);
    }
  };

  const handleRemoveTestUsers = () => {
    const testUsers = allUsers.filter(isGeneratedTestUser);
    if (testUsers.length === 0 || isGeneratingTestUsers) return;

    setConfirmDialog({
      title: 'Remove Test Users',
      message: `Remove all ${testUsers.length} generated test ${testUsers.length === 1 ? 'user' : 'users'} and their picks?`,
      confirmLabel: 'Remove Test Users',
      onConfirm: async () => {
        setIsGeneratingTestUsers(true);
        try {
          const testUserIds = new Set(testUsers.map((u) => u.id));
          for (const testUser of testUsers) {
            await fetch(`/api/users/${testUser.id}`, { method: 'DELETE' });
          }
          setAllUsers((prev) => prev.filter((u) => !testUserIds.has(u.id)));

          if (episodePrize.picks && Object.keys(episodePrize.picks).length > 0) {
            const cleanedPicks: Record<string, Record<string, EpisodePrizePick>> = {};
            let changed = false;
            for (const [epKey, epMap] of Object.entries(episodePrize.picks)) {
              const nextMap: Record<string, EpisodePrizePick> = {};
              for (const [uid, pick] of Object.entries(epMap || {})) {
                if (testUserIds.has(uid)) {
                  changed = true;
                } else {
                  nextMap[uid] = pick;
                }
              }
              cleanedPicks[epKey] = nextMap;
            }
            if (changed) {
              patchGameState({
                episodePrize: {
                  ...episodePrize,
                  picks: cleanedPicks
                }
              });
            }
          }

          showNotification(`Removed ${testUsers.length} test ${testUsers.length === 1 ? 'user' : 'users'}.`);
        } catch {
          showNotification('Could not remove all test users.', 'error');
          fetchData();
        } finally {
          setIsGeneratingTestUsers(false);
        }
      }
    });
  };

  const handleSetCurrentEpisode = async (nextEpisode: number) => {
    const clamped = Math.max(1, Math.min(20, Math.floor(nextEpisode)));
    try {
      const res = await fetch('/api/prizepot/episode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentEpisode: clamped })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not update episode.');
      if (data.gameState) {
        setGameState((prev) => ({ ...prev, ...data.gameState }));
      }
      showNotification(`Season moved to Episode ${clamped}.`);
    } catch (error: any) {
      showNotification(error.message || 'Could not update episode.', 'error');
    }
  };

  const handleToggleEpisodeLock = async () => {
    try {
      const res = await fetch('/api/prizepot/toggle-lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isEpisodeLocked: !episodePrize.isEpisodeLocked })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not update prize fund lock.');
      if (data.gameState) {
        setGameState((prev) => ({ ...prev, ...data.gameState }));
      }
      showNotification(
        !episodePrize.isEpisodeLocked
          ? 'Season Prize Fund locked.'
          : 'Season Prize Fund unlocked.'
      );
    } catch (error: any) {
      showNotification(error.message || 'Could not update prize fund lock.', 'error');
    }
  };

  const handleSettleEpisode = async () => {
    if (isSettlingEpisode) return;
    if (settleSelectedIds.length === 0) {
      showNotification(
        isTraitorSelectionEpisode
          ? 'Select who was chosen as a Traitor in Episode 1.'
          : `Select who was banished or murdered in Episode ${episodePrize.currentEpisode}.`,
        'error'
      );
      return;
    }

    setIsSettlingEpisode(true);
    try {
      const res = await fetch('/api/prizepot/settle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedIds: settleSelectedIds,
          episodeReward: Number(settleRewardInput) || episodePrize.episodeReward || 5
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not settle episode.');
      if (data.gameState) {
        setGameState((prev) => ({ ...prev, ...data.gameState }));
      }
      setSettleSelectedIds([]);
      const earned = Number(data.result?.earnedAmount || 0);
      showNotification(
        earned > 0
          ? `Episode ${data.result.episode} settled: +$${earned} earned for the pot.`
          : `Episode ${data.result?.episode || episodePrize.currentEpisode} settled: $0 earned.`
      );
    } catch (error: any) {
      showNotification(error.message || 'Could not settle episode.', 'error');
    } finally {
      setIsSettlingEpisode(false);
    }
  };

  const handleResetPrizePot = () => {
    setConfirmDialog({
      title: 'Reset Prize Fund',
      message: 'Reset the season prize fund back to $50 and Episode 1?',
      confirmLabel: 'Reset Prize Fund',
      onConfirm: async () => {
        try {
          const res = await fetch('/api/prizepot/reset', { method: 'POST' });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || 'Failed to reset prize fund.');
          if (data.gameState) {
            setGameState((prev) => ({ ...prev, ...data.gameState }));
          }
          setSettleSelectedIds([]);
          showNotification('Prize fund reset to $50.');
        } catch (error: any) {
          showNotification(error.message || 'Failed to reset prize fund.', 'error');
        }
      }
    });
  };

  const isBanishedHg = (hg: Houseguest) =>
    hg.status === 'banished' || hg.status === 'jury';
  const isMurderedHg = (hg: Houseguest) =>
    hg.status === 'murdered' || hg.status === 'evicted';

  const activeHouseguests = useMemo(
    () => (gameState.houseguests || []).filter((h) => h.status === 'active'),
    [gameState.houseguests]
  );

  const banishedCount = useMemo(
    () => (gameState.houseguests || []).filter(isBanishedHg).length,
    [gameState.houseguests]
  );

  const murderedCount = useMemo(
    () => (gameState.houseguests || []).filter(isMurderedHg).length,
    [gameState.houseguests]
  );

  const isTraitorHg = (hg: Houseguest) =>
    hg.gameRole === 'traitor' || hg.gameRole === 'recruited_traitor';

  const traitorCount = useMemo(
    () => (gameState.houseguests || []).filter(isTraitorHg).length,
    [gameState.houseguests]
  );

  const recruitedTraitorCount = useMemo(
    () => (gameState.houseguests || []).filter((h) => h.gameRole === 'recruited_traitor').length,
    [gameState.houseguests]
  );

  const faithfulCount = useMemo(
    () => (gameState.houseguests || []).filter((h) => h.gameRole === 'faithful').length,
    [gameState.houseguests]
  );

  const poolMembers = useMemo(() => {
    const unique = new Map<string, UserProfile>();
    for (const u of allUsers) {
      if (u.role !== 'admin' && !u.isDemo && !u.isBanned) {
        unique.set(u.id, u);
      }
    }
    return Array.from(unique.values()).sort((a, b) => a.username.localeCompare(b.username));
  }, [allUsers]);

  const availableFemaleCount = useMemo(
    () =>
      activeHouseguests.filter(
        (h) => h.gender === 'female' && !getOwnerForMember(h.id)
      ).length,
    [activeHouseguests, allUsers]
  );

  const totalFemaleCount = useMemo(
    () => activeHouseguests.filter((h) => h.gender === 'female').length,
    [activeHouseguests]
  );

  const availableMaleCount = useMemo(
    () =>
      activeHouseguests.filter(
        (h) => h.gender === 'male' && !getOwnerForMember(h.id)
      ).length,
    [activeHouseguests, allUsers]
  );

  const totalMaleCount = useMemo(
    () => activeHouseguests.filter((h) => h.gender === 'male').length,
    [activeHouseguests]
  );

  const filteredCast = useMemo(() => {
    const q = castSearch.trim().toLowerCase();
    return (gameState.houseguests || []).filter((hg) => {
      if (castFilter === 'female' && hg.gender !== 'female') return false;
      if (castFilter === 'male' && hg.gender !== 'male') return false;
      if (castFilter === 'available' && (hg.status !== 'active' || !!getOwnerForMember(hg.id))) {
        return false;
      }
      if (castFilter === 'traitor' && !isTraitorHg(hg)) return false;
      if (castFilter === 'recruited_traitor' && hg.gameRole !== 'recruited_traitor') return false;
      if (castFilter === 'faithful' && hg.gameRole !== 'faithful') return false;
      if (castFilter === 'banished' && !isBanishedHg(hg)) return false;
      if (castFilter === 'murdered' && !isMurderedHg(hg)) return false;
      if (q) {
        const match =
          hg.name.toLowerCase().includes(q) ||
          (hg.archetype || '').toLowerCase().includes(q) ||
          (hg.occupation || '').toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [gameState.houseguests, castFilter, castSearch, allUsers]);

  const filteredAdminCast = useMemo(() => {
    return (gameState.houseguests || []).filter((hg) => {
      if (adminCastFilter === 'active') return hg.status === 'active';
      if (adminCastFilter === 'traitor') return isTraitorHg(hg);
      if (adminCastFilter === 'recruited_traitor') return hg.gameRole === 'recruited_traitor';
      if (adminCastFilter === 'faithful') return hg.gameRole === 'faithful';
      if (adminCastFilter === 'banished') return isBanishedHg(hg);
      if (adminCastFilter === 'murdered') return isMurderedHg(hg);
      return true;
    });
  }, [gameState.houseguests, adminCastFilter]);

  const prizePotBase = typeof gameState.prizePotBase === 'number' ? gameState.prizePotBase : 50;
  const prizePotTarget = typeof gameState.prizePotTarget === 'number' ? gameState.prizePotTarget : 100;
  const episodePrize = gameState.episodePrize || {
    currentEpisode: 1,
    episodeReward: 5,
    isEpisodeLocked: false,
    picks: {},
    history: []
  };
  const episodeHistory = Array.isArray(episodePrize.history) ? episodePrize.history : [];
  const earnedTotal = episodeHistory.reduce((sum, r) => sum + (Number(r.earnedAmount) || 0), 0);
  const currentPrizePot = Math.min(prizePotTarget, prizePotBase + earnedTotal);

  const traitorsIntroOverlay = (
    <TraitorsCinemaOverlay
      isOpen={showTraitorsIntro}
      mandatory={isIntroMandatory}
      onClose={() => {
        setShowTraitorsIntro(false);
        setIsIntroMandatory(false);
      }}
      activeCount={activeHouseguests.length}
      prizePot={currentPrizePot}
      currentEpisode={episodePrize.currentEpisode}
      members={poolMembers}
      currentUser={user}
    />
  );

  if (loading) {
    return (
      <div className="fixed inset-0 bg-[#090809] flex flex-col items-center justify-center z-[1000]">
        <div className="w-12 h-12 border-4 border-[#D4AF37]/20 border-t-[#D4AF37] rounded-full animate-spin mb-4" />
        <p className="text-[#D4AF37] font-serif tracking-widest uppercase text-xs">
          Loading Pool...
        </p>
      </div>
    );
  }

  if (connectionError) {
    return (
      <div className="fixed inset-0 bg-[#090809] flex flex-col items-center justify-center z-[100] p-6 text-center">
        <div className="w-16 h-16 bg-[#8B111C]/25 border border-[#8B111C] rounded-full flex items-center justify-center mb-5 text-[#E84855]">
          <AlertTriangle size={32} />
        </div>
        <h2 className="text-2xl font-brand font-bold text-[#F5F0E6] uppercase tracking-wider mb-2">
          Connection Error
        </h2>
        <p className="text-[#A69D8E] text-sm max-w-md mb-6">{connectionError}</p>
        <button
          onClick={fetchData}
          className="px-6 py-3 bg-[#D4AF37] text-[#090809] rounded-full font-bold uppercase text-xs tracking-widest flex items-center gap-2 hover:brightness-110 transition-all"
        >
          <RefreshCw size={16} /> Retry
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginPage
        onLogin={handleLogin}
        availableUsers={allUsers}
        onUpdateUser={handleUpdateUser}
        isRegistrationDisabled={gameState.isRegistrationDisabled}
        currentPrizePot={currentPrizePot}
        prizePotTarget={prizePotTarget}
        castCount={(gameState.houseguests || []).length}
      />
    );
  }

  if (user.isBanned) {
    return (
      <div className="fixed inset-0 z-[999] bg-[#090809] flex items-center justify-center p-8">
        <div className="max-w-md w-full bg-[#141112] border border-[#8B111C] rounded-2xl p-8 text-center shadow-2xl">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#8B111C]/20 border border-[#8B111C] text-[#D4AF37] rounded-full mb-5">
            <ShieldAlert size={32} />
          </div>
          <h1 className="text-2xl font-serif font-bold text-[#F5F0E6] uppercase tracking-wider mb-3">
            Account Removed
          </h1>
          <p className="text-[#A69D8E] text-sm leading-relaxed mb-6">
            Your account has been removed from the Traitors USA Season 5 Pool.
          </p>
          <button
            onClick={handleLogout}
            className="w-full py-3 bg-[#D4AF37] text-[#090809] font-bold uppercase tracking-widest rounded-xl"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const profileModalHg = profileModalHgId
    ? gameState.houseguests.find((h) => h.id === profileModalHgId) || null
    : null;
  const isGlobalDraftLocked = !!gameState.lockedPages?.includes('drafting');
  const isPredictionsDisabled = !!gameState.isPredictionsDisabled;
  const isCastleGameEnabled = !!myCastleGameView?.isEnabled;
  const myDraftedIds = (user.draftedTeamIds || []).filter(Boolean);
  const myFemalePick = (gameState.houseguests || []).find(
    (h) => h.gender === 'female' && myDraftedIds.includes(h.id)
  );
  const myMalePick = (gameState.houseguests || []).find(
    (h) => h.gender === 'male' && myDraftedIds.includes(h.id)
  );
  const isUserLocked = isDraftLockedForUser(user);

  const remainingToCap = Math.max(0, prizePotTarget - currentPrizePot);
  const currentEpisodeReward = Math.min(remainingToCap, episodePrize.episodeReward || 5);
  const baseBarPct = Math.min(100, (prizePotBase / prizePotTarget) * 100);
  const totalBarPct = Math.min(100, (currentPrizePot / prizePotTarget) * 100);
  const earnedBarPct = Math.max(0, totalBarPct - baseBarPct);
  const isTraitorSelectionEpisode = episodePrize.currentEpisode === 1;

  const currentEpisodePicksMap: Record<string, EpisodePrizePick> =
    (episodePrize.picks && (episodePrize.picks[episodePrize.currentEpisode] || (episodePrize.picks as any)[String(episodePrize.currentEpisode)])) || {};
  const currentEpisodePicks = Object.values(currentEpisodePicksMap);
  const myEpisodePick = currentEpisodePicksMap[user.id];
  const myEpisodePickHg = myEpisodePick
    ? (gameState.houseguests || []).find((h) => h.id === myEpisodePick.houseguestId)
    : undefined;
  const selectedEpisodePickHg = episodePickHgId
    ? (gameState.houseguests || []).find((h) => h.id === episodePickHgId)
    : undefined;

  const previouslyEliminatedIds = new Set(
    episodeHistory
      .filter((r) => r.roundType !== 'traitor_selection')
      .flatMap((r) => r.selectedIds || [])
  );
  const adminSettleCandidates = (gameState.houseguests || []).filter(
    (h) => !previouslyEliminatedIds.has(h.id)
  );
  const matchingAdminWinners = currentEpisodePicks.filter((p) =>
    settleSelectedIds.includes(p.houseguestId)
  );

  return (
    <>
    <div className="min-h-[100dvh] bg-[#0E0908] text-[#F3EAD8] font-sans flex flex-col relative">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-top-4">
          <div
            className={`px-5 py-3 rounded-[2px] shadow-2xl flex items-center gap-2.5 border text-xs font-medium tracking-wide ${
              notification.type === 'success'
                ? 'manor-brass-plaque text-[#F3EAD8]'
                : 'manor-wax-seal text-[#F3EAD8]'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 size={16} className="text-[#D8B45E]" />
            ) : (
              <AlertTriangle size={16} />
            )}
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      <Header
        user={user}
        onLogout={handleLogout}
        isAdminView={isAdminView}
        onToggleAdminView={
          user.role === 'admin'
            ? () => {
                setIsAdminView((prev) => {
                  const next = !prev;
                  if (next) {
                    navigateToRoundTable(false);
                    navigateToPredictions(false);
                    navigateToQuiz(false);
                    navigateToGame(false);
                  }
                  return next;
                });
              }
            : undefined
        }
        onGoHome={handleGoHome}
      />

      <main className="relative z-10 flex-1 w-full">
        {user.role === 'admin' && isAdminView ? (
          <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10 space-y-6">
            <div className="relative rounded-[4px] manor-leather-book overflow-hidden">
              <ManorTartanStrip />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-cover bg-center opacity-20"
                style={{ backgroundImage: "url('/assets/castle_turret_chamber.jpg')" }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#1A0B0D]/60 via-[#150F0C]/85 to-[#150F0C]"
              />
              <div className="relative z-10 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#4A361F] pb-6">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-[3px] bg-[#1B0B0D] border border-[#9E7B36]/75 flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(0,0,0,0.65)] mt-0.5">
                    <TraitorsDaggerCrest className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-[11px] font-brand tracking-[0.18em] text-[#D4AF5A] mb-1">
                      Host Controls
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#F5EDE0]">
                      Manage Member Draft
                    </h2>
                    <p className="text-sm text-[#B8A68E] mt-1">
                      Control draft locks, edit the Season 5 cast, or clear member picks.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowCastManager(true)}
                    className="px-3.5 py-2 rounded-[3px] manor-gold-button font-semibold text-xs transition-colors"
                  >
                    Edit Cast ({gameState.houseguests.length})
                  </button>
                  <button
                    type="button"
                    onClick={handleResetAllDrafts}
                    className="px-3.5 py-2 rounded-[3px] bg-[#7D1922]/25 border border-[#8E2A34] text-[#F2D5D8] font-medium text-xs hover:bg-[#7D1922] hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <RotateCcw size={13} /> Reset All Picks
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={handleToggleGlobalDraftLock}
                  className={`p-4 rounded-[4px] border text-left flex items-center justify-between gap-3 transition-all ${
                    isGlobalDraftLocked
                      ? 'bg-[#8B111C]/20 border-[#C94A55]'
                      : 'bg-black/40 border-[#523C22] hover:border-[#D8B45E]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D8B45E]">
                      Draft
                    </p>
                    <p className="text-sm font-semibold text-[#F6EFE0] mt-1">
                      {isGlobalDraftLocked ? 'Locked' : 'Unlocked'}
                    </p>
                    <p className="text-xs text-[#B8A68E] mt-0.5">
                      {isGlobalDraftLocked ? 'Tap to unlock draft' : 'Tap to lock draft'}
                    </p>
                  </div>
                  <span
                    className={`w-9 h-9 rounded-[3px] border flex items-center justify-center shrink-0 ${
                      isGlobalDraftLocked
                        ? 'manor-wax-seal text-[#F6EFE0]'
                        : 'bg-[#183022] border-[#47825F] text-[#A2DBB8]'
                    }`}
                  >
                    {isGlobalDraftLocked ? <Lock size={16} /> : <Unlock size={16} />}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleEpisodeLock}
                  className={`p-4 rounded-[4px] border text-left flex items-center justify-between gap-3 transition-all ${
                    episodePrize.isEpisodeLocked
                      ? 'bg-[#8B111C]/20 border-[#C94A55]'
                      : 'bg-black/40 border-[#523C22] hover:border-[#D8B45E]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D8B45E]">
                      Season Prize Fund
                    </p>
                    <p className="text-sm font-semibold text-[#F6EFE0] mt-1">
                      {episodePrize.isEpisodeLocked ? 'Locked' : 'Unlocked'}
                    </p>
                    <p className="text-xs text-[#B8A68E] mt-0.5">
                      {episodePrize.isEpisodeLocked
                        ? `Ep ${episodePrize.currentEpisode} · Tap to unlock`
                        : `Ep ${episodePrize.currentEpisode} · Tap to lock`}
                    </p>
                  </div>
                  <span
                    className={`w-9 h-9 rounded-[3px] border flex items-center justify-center shrink-0 ${
                      episodePrize.isEpisodeLocked
                        ? 'manor-wax-seal text-[#F6EFE0]'
                        : 'bg-[#183022] border-[#47825F] text-[#A2DBB8]'
                    }`}
                  >
                    {episodePrize.isEpisodeLocked ? <Lock size={16} /> : <Unlock size={16} />}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const nextVal = !isPredictionsDisabled;
                    patchGameState({ isPredictionsDisabled: nextVal });
                    showNotification(
                      nextVal
                        ? 'Predictions disabled for members.'
                        : 'Predictions enabled for members.'
                    );
                  }}
                  className={`p-4 rounded-[4px] border text-left flex items-center justify-between gap-3 transition-all ${
                    isPredictionsDisabled
                      ? 'bg-[#8B111C]/20 border-[#C94A55]'
                      : 'bg-black/40 border-[#523C22] hover:border-[#D8B45E]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D8B45E]">
                      Predictions
                    </p>
                    <p className="text-sm font-semibold text-[#F6EFE0] mt-1">
                      {isPredictionsDisabled ? 'Disabled' : 'Enabled'}
                    </p>
                    <p className="text-xs text-[#B8A68E] mt-0.5">
                      {isPredictionsDisabled
                        ? 'Hidden from members · Tap to enable'
                        : 'Visible in menu · Tap to disable'}
                    </p>
                  </div>
                  <span
                    className={`w-9 h-9 rounded-[3px] border flex items-center justify-center shrink-0 ${
                      isPredictionsDisabled
                        ? 'manor-wax-seal text-[#F6EFE0]'
                        : 'bg-[#183022] border-[#47825F] text-[#A2DBB8]'
                    }`}
                  >
                    {isPredictionsDisabled ? <Lock size={16} /> : <Unlock size={16} />}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const nextVal = !gameState.isDraftSwapEnabled;
                    patchGameState({ isDraftSwapEnabled: nextVal });
                    showNotification(
                      nextVal
                        ? 'Player swaps enabled for members.'
                        : 'Player swaps disabled for members.'
                    );
                  }}
                  className={`p-4 rounded-[4px] border text-left flex items-center justify-between gap-3 transition-all ${
                    gameState.isDraftSwapEnabled
                      ? 'bg-black/40 border-[#523C22] hover:border-[#D8B45E]'
                      : 'bg-[#8B111C]/20 border-[#C94A55]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D8B45E]">
                      Player Swap
                    </p>
                    <p className="text-sm font-semibold text-[#F6EFE0] mt-1">
                      {gameState.isDraftSwapEnabled ? 'Enabled' : 'Disabled'}
                    </p>
                    <p className="text-xs text-[#B8A68E] mt-0.5">
                      {gameState.isDraftSwapEnabled
                        ? 'Members can swap 1 player · Tap to disable'
                        : 'Swaps locked · Tap to enable'}
                    </p>
                  </div>
                  <span
                    className={`w-9 h-9 rounded-[3px] border flex items-center justify-center shrink-0 ${
                      gameState.isDraftSwapEnabled
                        ? 'bg-[#183022] border-[#47825F] text-[#A2DBB8]'
                        : 'manor-wax-seal text-[#F6EFE0]'
                    }`}
                  >
                    {gameState.isDraftSwapEnabled ? <Unlock size={16} /> : <Lock size={16} />}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const nextVal = !gameState.isRegistrationDisabled;
                    patchGameState({ isRegistrationDisabled: nextVal });
                    showNotification(
                      nextVal ? 'New sign-ups paused.' : 'New sign-ups enabled.'
                    );
                  }}
                  className={`p-4 rounded-[4px] border text-left flex items-center justify-between gap-3 transition-all ${
                    gameState.isRegistrationDisabled
                      ? 'bg-[#8B111C]/20 border-[#C94A55]'
                      : 'bg-black/40 border-[#523C22] hover:border-[#D8B45E]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D8B45E]">
                      Member Sign Up
                    </p>
                    <p className="text-sm font-semibold text-[#F6EFE0] mt-1">
                      {gameState.isRegistrationDisabled ? 'Closed' : 'Open'}
                    </p>
                    <p className="text-xs text-[#B8A68E] mt-0.5">
                      {gameState.isRegistrationDisabled ? 'Tap to open sign ups' : 'Tap to close sign ups'}
                    </p>
                  </div>
                  <span
                    className={`w-9 h-9 rounded-[3px] border flex items-center justify-center shrink-0 ${
                      gameState.isRegistrationDisabled
                        ? 'manor-wax-seal text-[#F6EFE0]'
                        : 'bg-[#183022] border-[#47825F] text-[#A2DBB8]'
                    }`}
                  >
                    {gameState.isRegistrationDisabled ? <UserX size={16} /> : <UserCheck size={16} />}
                  </span>
                </button>
              </div>

              {/* Secret Role Game Admin Controls */}
              <AdminSecretRoleControls
                user={user}
                refreshSignal={castleGameRefreshSignal}
                onOpenGame={() => navigateToGame(true)}
                onStatusChange={() => setCastleGameRefreshSignal((n) => n + 1)}
                onNotify={(msg) => showNotification(msg)}
              />

              {/* Episode Prize Fund Controls */}
              <div className="space-y-4 pt-5 border-t border-[#3A2B1B]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-display font-bold text-[#F5EDE0]">
                      Season Prize Fund &middot; Episode {episodePrize.currentEpisode}
                    </h3>
                    <p className="text-xs text-[#A89882] mt-0.5 tabular-nums">
                      ${currentPrizePot} / ${prizePotTarget} (${prizePotBase} start + ${earnedTotal} earned) &middot;{' '}
                      {isTraitorSelectionEpisode ? 'Traitor Selection' : 'Banishment / Murder'} &middot;{' '}
                      {gameState.isDraftSwapEnabled ? 'Player Swap Enabled' : 'Player Swap Disabled'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center rounded-[3px] border border-[#453520] bg-[#1A130F] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => handleSetCurrentEpisode(episodePrize.currentEpisode - 1)}
                        disabled={episodePrize.currentEpisode <= 1}
                        aria-label="Previous episode"
                        className="px-2.5 py-1.5 text-xs font-semibold text-[#EFE6D7] hover:bg-[#261D15] disabled:opacity-35 transition-colors"
                      >
                        -
                      </button>
                      <span className="px-2.5 py-1.5 text-xs font-semibold text-[#D8B45E] border-x border-[#3A2B1B] tabular-nums">
                        Ep {episodePrize.currentEpisode}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSetCurrentEpisode(episodePrize.currentEpisode + 1)}
                        disabled={episodePrize.currentEpisode >= 20}
                        aria-label="Next episode"
                        className="px-2.5 py-1.5 text-xs font-semibold text-[#EFE6D7] hover:bg-[#261D15] disabled:opacity-35 transition-colors"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleEpisodeLock}
                      className={`px-3 py-1.5 rounded-[3px] text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                        episodePrize.isEpisodeLocked
                          ? 'bg-[#7D1922]/25 border-[#8E2A34] text-[#F2D5D8] hover:bg-[#7D1922] hover:text-white'
                          : 'bg-[#1A130F] border-[#453520] text-[#EFE6D7] hover:border-[#8F6F36]'
                      }`}
                    >
                      {episodePrize.isEpisodeLocked ? <Unlock size={12} /> : <Lock size={12} />}
                      {episodePrize.isEpisodeLocked
                        ? 'Unlock Prize Fund'
                        : 'Lock Prize Fund'}
                    </button>
                    {(episodeHistory.length > 0 || currentEpisodePicks.length > 0) && (
                      <button
                        type="button"
                        onClick={handleResetPrizePot}
                        className="px-3 py-1.5 rounded-[3px] bg-[#1A130F] border border-[#453520] text-xs font-medium text-[#EFE6D7] hover:border-[#8E2A34] hover:text-[#F2D5D8] transition-colors"
                      >
                        Reset to ${prizePotBase}
                      </button>
                    )}
                  </div>
                </div>

                {remainingToCap > 0 && (
                  <div className="p-4 rounded-[3px] bg-[#100B09] border border-[#3A2B1B] space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#D8B45E]">
                        Episode {episodePrize.currentEpisode} Picks ({currentEpisodePicks.length})
                      </p>
                      <div className="flex items-center gap-2 text-xs text-[#A89882]">
                        <label htmlFor="settle-reward-input">Episode Reward ($):</label>
                        <input
                          id="settle-reward-input"
                          type="number"
                          min={1}
                          max={remainingToCap}
                          value={settleRewardInput}
                          onChange={(e) => setSettleRewardInput(e.target.value)}
                          className="w-16 px-2 py-1 rounded-[3px] bg-[#16100C] border border-[#453520] text-xs text-[#F5EDE0] tabular-nums focus:outline-none focus:border-[#C9A44C]"
                        />
                      </div>
                    </div>

                    {currentEpisodePicks.length === 0 ? (
                      <p className="text-xs text-[#A89882]">
                        No members have submitted an Episode {episodePrize.currentEpisode} pick yet.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {currentEpisodePicks.map((pick) => (
                          <span
                            key={pick.userId}
                            className="px-2.5 py-1 rounded-[3px] bg-[#18110D] border border-[#3A2B1B] text-xs text-[#F5EDE0]"
                          >
                            <span className="font-medium">{pick.username}</span>
                            <span className="text-[#8E7D67]"> &rarr; </span>
                            <span className="text-[#D8B45E]">{pick.houseguestName}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="space-y-2.5 pt-3 border-t border-[#2E2216]">
                      <p className="text-xs font-medium text-[#EFE6D7]">
                        {isTraitorSelectionEpisode
                          ? 'Select who was chosen as a Traitor in Episode 1:'
                          : `Select who was banished or murdered in Episode ${episodePrize.currentEpisode}:`}
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                        {adminSettleCandidates.map((hg) => {
                          const isSelected = settleSelectedIds.includes(hg.id);
                          return (
                            <button
                              key={hg.id}
                              type="button"
                              onClick={() =>
                                setSettleSelectedIds((prev) =>
                                  prev.includes(hg.id)
                                    ? prev.filter((id) => id !== hg.id)
                                    : [...prev, hg.id]
                                )
                              }
                              className={`flex items-center gap-2 px-2 py-1.5 rounded-[3px] text-xs font-medium border text-left transition-colors min-w-0 ${
                                isSelected
                                  ? 'bg-[#7D1922] border-[#A4303B] text-white'
                                  : 'bg-[#16100C] border-[#332618] text-[#CFC1AE] hover:border-[#8F6F36] hover:text-[#F5EDE0]'
                              }`}
                            >
                              <img
                                src={hg.imageUrl}
                                alt={hg.name}
                                referrerPolicy="no-referrer"
                                className="w-6 h-6 rounded-[2px] object-cover object-top shrink-0"
                              />
                              <span className="truncate">{hg.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                      <p className="text-xs text-[#A89882]">
                        {settleSelectedIds.length === 0
                          ? isTraitorSelectionEpisode
                            ? 'Select the Episode 1 Traitors above to settle.'
                            : 'Select at least one contestant above to settle the episode.'
                          : matchingAdminWinners.length > 0
                            ? `${matchingAdminWinners.length} ${matchingAdminWinners.length === 1 ? 'member' : 'members'} called it right — pot earns +$${Math.min(remainingToCap, Math.max(1, Number(settleRewardInput) || episodePrize.episodeReward || 5))}.`
                            : `Nobody called those players — Episode ${episodePrize.currentEpisode} settles with $0 earned.`}
                      </p>
                      <button
                        type="button"
                        disabled={isSettlingEpisode || settleSelectedIds.length === 0}
                        onClick={handleSettleEpisode}
                        className="px-4 py-2 rounded-[3px] manor-gold-button font-semibold text-xs disabled:opacity-40 transition-colors shrink-0"
                      >
                        {isSettlingEpisode ? 'Settling...' : `Settle Episode ${episodePrize.currentEpisode}`}
                      </button>
                    </div>
                  </div>
                )}

                {episodeHistory.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[...episodeHistory].reverse().map((round) => (
                      <div
                        key={round.episode}
                        className="px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-[#F5F0E6]">
                            Episode {round.episode}:{' '}
                            <span className={round.earnedAmount > 0 ? 'text-[#D4AF37]' : 'text-[#A69D8E]'}>
                              {round.earnedAmount > 0 ? `+$${round.earnedAmount} earned` : '$0 earned'}
                            </span>
                          </p>
                          <p className="text-[11px] text-[#A69D8E] truncate">
                            {round.roundType === 'traitor_selection' ? 'Traitors: ' : 'Out: '}
                            {round.selectedNames.join(', ')}
                            {round.winnerUsernames.length > 0
                              ? ` • Winners: ${round.winnerUsernames.join(', ')}`
                              : ' • No correct picks'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Banishments, Murders & Player Roles Controls */}
              <div className="space-y-4 pt-5 border-t border-[#3A2B1B]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-display font-bold text-[#F5EDE0]">
                      Cast Status &amp; Roles
                    </h3>
                    <p className="text-xs text-[#A89882] mt-0.5 tabular-nums">
                      {activeHouseguests.length} In Game &middot; {banishedCount} Banished &middot; {murderedCount} Murdered
                      {(traitorCount > 0 || faithfulCount > 0) &&
                        ` · ${traitorCount} Traitors${recruitedTraitorCount > 0 ? ` (${recruitedTraitorCount} recruited)` : ''} · ${faithfulCount} Faithful`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex flex-wrap p-1 rounded-[3px] bg-[#100B09] border border-[#3A2B1B] gap-0.5">
                      {(
                        [
                          { id: 'all', label: 'All' },
                          { id: 'active', label: 'In Game' },
                          { id: 'traitor', label: 'Traitors' },
                          { id: 'recruited_traitor', label: 'Recruited' },
                          { id: 'faithful', label: 'Faithful' },
                          { id: 'banished', label: 'Banished' },
                          { id: 'murdered', label: 'Murdered' }
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setAdminCastFilter(tab.id)}
                          className={`px-2.5 py-1 rounded-[2px] text-xs font-medium transition-colors ${
                            adminCastFilter === tab.id
                              ? 'manor-gold-button font-semibold'
                              : 'text-[#A89882] hover:text-[#F5EDE0]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {(banishedCount > 0 || murderedCount > 0 || traitorCount > 0 || faithfulCount > 0) && (
                      <button
                        type="button"
                        onClick={handleResetAllCastStatus}
                        className="px-3 py-1.5 rounded-[3px] bg-[#1A130F] border border-[#453520] text-xs font-medium text-[#EFE6D7] hover:border-[#8F6F36]"
                      >
                        Reset Cast
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredAdminCast.map((hg) => {
                    const owner = getOwnerForMember(hg.id);
                    const banished = isBanishedHg(hg);
                    const murdered = isMurderedHg(hg);
                    const isWinner = hg.status === 'winner';
                    const role = hg.gameRole || 'unknown';

                    return (
                      <div
                        key={hg.id}
                        className="p-3.5 rounded-[3px] bg-[#100B09] border border-[#3A2B1B] flex flex-col gap-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={hg.imageUrl}
                              alt={hg.name}
                              referrerPolicy="no-referrer"
                              className={`w-10 h-10 rounded-[2px] object-cover object-top shrink-0 ${
                                banished || murdered ? 'grayscale opacity-70' : ''
                              }`}
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-sm text-[#F5F0E6] truncate">{hg.name}</p>
                              <p className="text-[11px] text-[#A69D8E] truncate">
                                {hg.gender === 'female' ? 'Female' : 'Male'}
                                {owner ? ` • Picked by ${owner.username}` : ' • Open'}
                              </p>
                            </div>
                          </div>

                          <div className="inline-flex flex-wrap p-0.5 rounded-lg bg-[#100D0E] border border-white/10 gap-0.5 shrink-0">
                            {(
                              [
                                { id: 'unknown', label: 'Unset' },
                                { id: 'faithful', label: 'Faithful' },
                                { id: 'traitor', label: 'Traitor' },
                                { id: 'recruited_traitor', label: 'Recruited' }
                              ] as const
                            ).map((r) => (
                              <button
                                key={r.id}
                                type="button"
                                onClick={() => handleSetHouseguestRole(hg, r.id)}
                                className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${
                                  role === r.id
                                    ? r.id === 'traitor'
                                      ? 'bg-[#8B111C] text-white'
                                      : r.id === 'recruited_traitor'
                                        ? 'bg-[#7A101C] ring-1 ring-[#D4AF37]/80 text-[#F5E09B]'
                                        : r.id === 'faithful'
                                          ? 'bg-emerald-600/35 text-emerald-200'
                                          : 'bg-white/15 text-[#F5F0E6]'
                                    : 'text-[#A69D8E] hover:text-white'
                                }`}
                              >
                                {r.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSetHouseguestStatus(hg, 'active')}
                            className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border transition-all ${
                              hg.status === 'active'
                                ? 'bg-emerald-600/25 border-emerald-400 text-emerald-300'
                                : 'bg-white/5 border-white/15 text-[#A69D8E] hover:text-white'
                            }`}
                          >
                            In Game
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSetHouseguestStatus(hg, 'banished')}
                            className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border transition-all ${
                              banished
                                ? 'bg-[#D4AF37]/25 border-[#D4AF37] text-[#D4AF37]'
                                : 'bg-white/5 border-white/15 text-[#A69D8E] hover:text-[#D4AF37] hover:border-[#D4AF37]/50'
                            }`}
                          >
                            Banished
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSetHouseguestStatus(hg, 'murdered')}
                            className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border transition-all ${
                              murdered
                                ? 'bg-[#8B111C] border-[#E84855] text-white'
                                : 'bg-white/5 border-white/15 text-[#A69D8E] hover:text-[#E84855] hover:border-[#8B111C]'
                            }`}
                          >
                            Murdered
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSetHouseguestStatus(hg, 'winner')}
                            className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border transition-all ${
                              isWinner
                                ? 'bg-[#D4AF37] border-[#D4AF37] text-[#090809]'
                                : 'bg-white/5 border-white/15 text-[#A69D8E] hover:text-[#D4AF37]'
                            }`}
                          >
                            Winner
                          </button>
                          {(banished || murdered) && (
                            <select
                              aria-label={`${hg.name} elimination episode`}
                              value={hg.eliminatedEpisode ?? ''}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10);
                                handleSetHouseguestEliminatedEpisode(hg, isNaN(val) ? undefined : val);
                              }}
                              className={`ml-auto px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border bg-[#100D0E] focus:outline-none tabular-nums ${
                                banished
                                  ? 'border-[#D4AF37]/60 text-[#D4AF37]'
                                  : 'border-[#E84855]/60 text-[#F5F0E6]'
                              }`}
                            >
                              <option value="">Ep?</option>
                              {Array.from({ length: 15 }, (_, idx) => idx + 1).map((epNum) => (
                                <option key={epNum} value={epNum}>
                                  Ep {epNum}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Test Users & Random Picks Controls */}
              <div className="space-y-4 pt-5 border-t border-[#3A2B1B]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-display font-bold text-[#F5EDE0]">
                      Test Users &amp; Random Picks
                    </h3>
                    <p className="text-xs text-[#A89882] mt-0.5">
                      Add sample members with unique random picks to test the pool. Password is <span className="text-[#F5EDE0] font-medium">test</span>.
                    </p>
                  </div>

                  {allUsers.some(isGeneratedTestUser) && (
                    <button
                      type="button"
                      disabled={isGeneratingTestUsers}
                      onClick={handleRemoveTestUsers}
                      className="px-3 py-1.5 rounded-[3px] bg-[#7D1922]/25 border border-[#8E2A34] text-[#F2D5D8] hover:bg-[#7D1922] hover:text-white text-xs font-medium transition-colors flex items-center gap-1.5 disabled:opacity-40 shrink-0"
                    >
                      <Trash2 size={12} />
                      <span>Remove Test Users ({allUsers.filter(isGeneratedTestUser).length})</span>
                    </button>
                  )}
                </div>

                <div className="p-4 rounded-[3px] bg-[#100B09] border border-[#3A2B1B] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-[#A89882]">Count:</span>
                      <div className="inline-flex p-0.5 rounded-[3px] bg-[#16100C] border border-[#3A2B1B] gap-0.5">
                        {[1, 3, 5, 8].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setTestUserCount(n)}
                            className={`px-2.5 py-1 rounded-[2px] text-xs font-semibold tabular-nums transition-colors ${
                              testUserCount === n
                                ? 'manor-gold-button'
                                : 'text-[#A89882] hover:text-[#F5EDE0]'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-[#EFE6D7] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={testIncludeDraftPicks}
                        onChange={(e) => setTestIncludeDraftPicks(e.target.checked)}
                        className="accent-[#C9A44C] rounded-[2px]"
                      />
                      <span>Random draft picks</span>
                    </label>

                    <label className="inline-flex items-center gap-2 text-xs text-[#EFE6D7] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={testIncludePrizePicks}
                        onChange={(e) => setTestIncludePrizePicks(e.target.checked)}
                        className="accent-[#C9A44C] rounded-[2px]"
                      />
                      <span>Random Ep {episodePrize.currentEpisode} prize picks</span>
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isGeneratingTestUsers}
                      onClick={handleGenerateTestUsers}
                      className="px-3.5 py-2 rounded-[3px] manor-gold-button font-semibold text-xs disabled:opacity-40 transition-colors flex items-center gap-1.5"
                    >
                      <UserPlus size={13} />
                      <span>
                        {isGeneratingTestUsers
                          ? 'Generating...'
                          : `Generate ${testUserCount} Test ${testUserCount === 1 ? 'User' : 'Users'}`}
                      </span>
                    </button>

                    {poolMembers.length > 0 && (
                      <button
                        type="button"
                        disabled={isGeneratingTestUsers}
                        onClick={handleRandomizeOpenPicks}
                        className="px-3.5 py-2 rounded-[3px] bg-[#1A130F] border border-[#453520] text-[#EFE6D7] hover:border-[#8F6F36] font-medium text-xs disabled:opacity-40 transition-colors flex items-center gap-1.5"
                      >
                        <Dices size={13} />
                        <span>Fill Open Picks</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Member Draft Controls */}
              <div className="space-y-3 pt-5 border-t border-[#3A2B1B]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xl font-display font-bold text-[#F5EDE0]">
                    Pool Members ({poolMembers.length})
                  </h3>
                  {poolMembers.length > 0 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSetAllMembersDraftLock(true)}
                        className="px-3 py-1.5 rounded-[3px] text-xs font-medium bg-[#1A130F] border border-[#453520] text-[#EFE6D7] hover:border-[#8F6F36] transition-colors flex items-center gap-1.5"
                      >
                        <Lock size={12} /> Lock All
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSetAllMembersDraftLock(false)}
                        className="px-3 py-1.5 rounded-[3px] text-xs font-medium bg-[#1A130F] border border-[#453520] text-[#EFE6D7] hover:border-[#8F6F36] transition-colors flex items-center gap-1.5"
                      >
                        <Unlock size={12} /> Unlock All
                      </button>
                    </div>
                  )}
                </div>
                {poolMembers.length === 0 ? (
                  <div className="p-8 text-center rounded-[3px] bg-[#100B09] border border-[#3A2B1B] text-sm text-[#A89882]">
                    No members have signed up yet.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {poolMembers.map((member) => {
                      const memberIds = (member.draftedTeamIds || []).filter(Boolean);
                      const memberPicks = memberIds
                        .map((id) => gameState.houseguests.find((h) => h.id === id))
                        .filter((h): h is Houseguest => Boolean(h));
                      const slot1 = memberPicks.find((h) => h.gender === 'female') || memberPicks[0];
                      const slot2 =
                        memberPicks.find((h) => h.id !== slot1?.id && h.gender === 'male') ||
                        memberPicks.find((h) => h.id !== slot1?.id);

                      return (
                        <div
                          key={member.id}
                          className="p-3.5 rounded-[3px] bg-[#100B09] border border-[#3A2B1B] flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-full overflow-hidden border border-[#594429] shrink-0">
                              <AvatarDisplay user={member} className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-semibold text-sm text-[#F5EDE0] truncate">{member.username}</p>
                                {isGeneratedTestUser(member) && (
                                  <span className="px-1.5 py-0.5 rounded-[2px] bg-[#1E1611] border border-[#453520] text-[10px] font-medium text-[#B8A58C] shrink-0">
                                    Test
                                  </span>
                                )}
                                {(member.hasUsedDraftSwap || member.draftSwapRecord) && (
                                  <span className="px-1.5 py-0.5 rounded-[2px] bg-[#241B10] border border-[#7A5B2C] text-[10px] font-medium text-[#E5C675] shrink-0">
                                    Swapped{member.draftSwapRecord?.episode ? ` Ep ${member.draftSwapRecord.episode}` : ''}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#A89882]">
                                {slot1 ? (slot1.gender === 'female' ? 'Female' : 'Male') : 'Pick 1'}:{' '}
                                <span className="text-[#F5EDE0]">{slot1?.name || 'None'}</span> &middot;{' '}
                                {slot2 ? (slot2.gender === 'female' ? 'Female' : 'Male') : 'Pick 2'}:{' '}
                                <span className="text-[#F5EDE0]">{slot2?.name || 'None'}</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {!member.isDraftLocked && memberIds.length < 2 && (
                              <button
                                type="button"
                                disabled={isAutoPickingDraft}
                                onClick={() => handleAutoPickDraft(member.id)}
                                className="px-3 py-1.5 rounded-[3px] text-xs font-medium bg-[#1A130F] border border-[#5B4527] text-[#E5C675] hover:border-[#D8B45E] transition-colors flex items-center gap-1.5 disabled:opacity-40"
                              >
                                <Dices size={13} />
                                Auto Pick
                              </button>
                            )}
                            {(member.hasUsedDraftSwap || member.draftSwapRecord) && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateUser({
                                    ...member,
                                    hasUsedDraftSwap: false,
                                    draftSwapRecord: undefined
                                  })
                                }
                                className="px-3 py-1.5 rounded-[3px] text-xs font-medium bg-[#1A130F] border border-[#5B4527] text-[#E5C675] hover:border-[#D8B45E] transition-colors"
                              >
                                Reset Swap
                              </button>
                            )}
                            <button
                              onClick={() =>
                                handleUpdateUser({
                                  ...member,
                                  isDraftLocked: !member.isDraftLocked,
                                  isDraftExplicitlyUnlocked: member.isDraftLocked
                                })
                              }
                              className={`px-3 py-1.5 rounded-[3px] text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                                member.isDraftLocked
                                  ? 'bg-[#261D12] border-[#8F6F36] text-[#E5C675] hover:bg-[#332717]'
                                  : 'bg-[#1A130F] border-[#453520] text-[#EFE6D7] hover:border-[#8F6F36]'
                              }`}
                            >
                              {member.isDraftLocked ? <Unlock size={13} /> : <Lock size={13} />}
                              {member.isDraftLocked ? 'Unlock' : 'Lock'}
                            </button>
                            <button
                              onClick={() =>
                                handleUpdateUser({
                                  ...member,
                                  draftedTeamIds: [],
                                  winnerPickId: null,
                                  isDraftLocked: false,
                                  hasUsedDraftSwap: false,
                                  draftSwapRecord: undefined
                                })
                              }
                              className="px-3 py-1.5 rounded-[3px] text-xs font-medium bg-[#1A130F] border border-[#453520] text-[#EFE6D7] hover:border-[#8E2A34] hover:text-[#F2D5D8] transition-colors"
                            >
                              Clear Picks
                            </button>
                            <button
                              onClick={() => handleDeleteMember(member.id, member.username)}
                              aria-label={`Delete ${member.username}`}
                              className="p-2 rounded-[3px] bg-[#7D1922]/20 border border-[#7D1922] text-[#E3757E] hover:bg-[#7D1922] hover:text-white transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              </div>
            </div>
          </section>
        ) : isQuizView ? (
          <FaithfulOrTraitorQuiz
            user={user}
            houseguests={gameState.houseguests}
            onBack={() => navigateToQuiz(false)}
            onInspectHouseguest={(hg) => setProfileModalHgId(hg.id)}
          />
        ) : isGameView ? (
          <CastleGame
            user={user}
            poolMembers={poolMembers}
            refreshSignal={castleGameRefreshSignal}
            onBack={() => navigateToGame(false)}
          />
        ) : isRoundTableView ? (
          <RoundTablePage
            user={user}
            poolMembers={poolMembers}
            houseguests={gameState.houseguests}
            draftOrder={gameState.draftOrder || []}
            onInspectHouseguest={(hg) => setProfileModalHgId(hg.id)}
            onBack={() => navigateToRoundTable(false)}
          />
        ) : isPredictionsView ? (
          isPredictionsDisabled && user.role !== 'admin' ? (
            <section className="max-w-[680px] mx-auto px-4 sm:px-6 py-16">
              <div className="rounded-[6px] manor-leather-book border border-[#4D3821] p-8 sm:p-10 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#1C120F] border border-[#7A5B2C] flex items-center justify-center text-[#D8B45E]">
                  <Lock size={22} />
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#F5EDE0]">
                  Predictions Disabled
                </h2>
                <p className="text-sm text-[#B8A68E] max-w-md mx-auto">
                  Predictions are currently turned off by the host. Check back later once they open.
                </p>
                <button
                  type="button"
                  onClick={() => navigateToPredictions(false)}
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-[3px] manor-gold-button text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Back to Great Hall
                </button>
              </div>
            </section>
          ) : (
            <div className="space-y-4">
              {isPredictionsDisabled && user.role === 'admin' && (
                <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 pt-5">
                  <div className="rounded-xl bg-[#2A0E12] border border-[#8E2A34] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-xs text-[#F5D7DA]">
                      <Lock size={14} className="shrink-0 text-[#E58D95]" />
                      <span>Predictions are currently disabled for members.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        patchGameState({ isPredictionsDisabled: false });
                        showNotification('Predictions enabled for members.');
                      }}
                      className="px-3.5 py-1.5 rounded-lg manor-gold-button text-xs font-bold uppercase tracking-wider self-start sm:self-center cursor-pointer"
                    >
                      Enable Predictions
                    </button>
                  </div>
                </div>
              )}
              <PredictionsPage
                user={user}
                poolMembers={poolMembers}
                gameState={gameState}
                episodePrize={episodePrize}
                currentPrizePot={currentPrizePot}
                prizePotTarget={prizePotTarget}
                isSavingEpisodePick={isSavingEpisodePick}
                onSubmitEpisodePick={saveEpisodePickById}
                onUpdateUser={handleUpdateUser}
                onInspectHouseguest={(hg) => setProfileModalHgId(hg.id)}
                onNotify={showNotification}
              />
            </div>
          )
        ) : (
          <>
            {/* Great Hall Hero with Clean Framed Original Photo */}
            <section className="relative w-full overflow-hidden border-b border-[#3A2B1B]">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-cover bg-center opacity-35"
                style={{ backgroundImage: "url('/assets/manor_great_hall.jpg')" }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#0E0908]/75 via-[#0E0908]/82 to-[#0E0908]"
              />
              <GreatHallAtmosphere intensity="subtle" />

              <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-7 sm:py-11">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
                  {/* Left: Manor Title & 2x2 Ledger */}
                  <div className="order-2 lg:order-1 lg:col-span-5 flex flex-col gap-5 sm:gap-6">
                    <div className="space-y-2.5">
                      <div className="inline-flex items-center gap-2.5">
                        <TraitorsDaggerCrest className="w-6 h-6 shrink-0" />
                        <span className="text-[11px] font-brand tracking-[0.2em] text-[#D4AF5A]">
                          Season 5 Pool
                        </span>
                        <span className="w-8 h-px bg-gradient-to-r from-[#C9A44C]/70 to-transparent" />
                      </div>

                      <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F5EDE0] tracking-tight leading-[1.04]">
                        The Great Hall
                      </h1>

                      <p className="text-sm text-[#C4B49F] leading-relaxed">
                        Pick 1 female and 1 male player (or 2 of one if the other runs out). No duplicates.
                      </p>
                    </div>

                    {/* Heritage Manor 2x2 Stat Ledger */}
                    <div className="relative bg-gradient-to-b from-[#1D1510]/96 to-[#130D0A]/98 backdrop-blur-md rounded-xl border border-[#C9A44C]/28 shadow-[inset_0_1px_0_rgba(255,240,210,0.14),0_6px_14px_rgba(0,0,0,0.5),0_18px_36px_-10px_rgba(0,0,0,0.82)] overflow-hidden">
                      <ManorTartanStrip />
                      <div className="grid grid-cols-2 gap-px bg-[#C9A44C]/18">
                        <div className="relative px-4 py-3.5 bg-gradient-to-b from-[#18110D] to-[#120C09] shadow-[inset_0_1px_0_rgba(255,236,190,0.05)]">
                          <div className="flex items-center justify-between gap-1.5 border-b border-white/[0.06] pb-1.5">
                            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.1em] text-[#B8A58C]">
                              Open Players
                            </p>
                          </div>
                          <p className="text-2xl sm:text-[26px] font-semibold text-[#F5EDE0] tabular-nums leading-tight mt-2">
                            {availableFemaleCount + availableMaleCount}
                          </p>
                          <p className="text-xs text-[#958570] tabular-nums mt-0.5">
                            {availableFemaleCount}F &middot; {availableMaleCount}M
                            {isGlobalDraftLocked && (
                              <span className="text-[#E3757E] font-medium"> &middot; Locked</span>
                            )}
                          </p>
                        </div>

                        <div className="relative px-4 py-3.5 bg-gradient-to-b from-[#18110D] to-[#120C09] shadow-[inset_0_1px_0_rgba(255,236,190,0.05)]">
                          <div className="flex items-center justify-between gap-1.5 border-b border-white/[0.06] pb-1.5">
                            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.1em] text-[#B8A58C]">
                              In Game
                            </p>
                          </div>
                          <p className="text-2xl sm:text-[26px] font-semibold text-[#F5EDE0] tabular-nums leading-tight mt-2">
                            {activeHouseguests.length}
                          </p>
                          <p className="text-xs text-[#958570] tabular-nums mt-0.5">
                            of {gameState.houseguests.length} players
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigateToRoundTable(true)}
                          className="relative px-4 py-3.5 bg-gradient-to-b from-[#18110D] to-[#120C09] shadow-[inset_0_1px_0_rgba(255,236,190,0.05)] text-left hover:from-[#241913] hover:to-[#18100C] active:bg-[#281A14] transition-colors group cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-1 border-b border-white/[0.06] pb-1.5">
                            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.1em] text-[#B8A58C] group-hover:text-[#E5C675] transition-colors">
                              Round Table
                            </p>
                            <ChevronRight
                              size={13}
                              className="text-[#7D6C58] group-hover:text-[#E5C675] group-hover:translate-x-0.5 transition-all"
                            />
                          </div>
                          <p className="text-2xl sm:text-[26px] font-semibold text-[#F5EDE0] tabular-nums leading-tight mt-2">
                            {poolMembers.length}
                          </p>
                          <p className="text-xs text-[#958570] group-hover:text-[#D2C1A9] tabular-nums mt-0.5 transition-colors">
                            {poolMembers.filter((m) => m.isDraftLocked).length} locked
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => setIsPrizeMenuOpen(true)}
                          className="relative px-4 py-3.5 bg-gradient-to-b from-[#18110D] to-[#120C09] shadow-[inset_0_1px_0_rgba(255,236,190,0.05)] text-left hover:from-[#241913] hover:to-[#18100C] active:bg-[#281A14] transition-colors group cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-1 border-b border-[#C9A44C]/20 pb-1.5">
                            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.1em] text-[#D4AF5A] group-hover:text-[#F2D58B] transition-colors">
                              Prize Vault
                            </p>
                            <ChevronRight
                              size={13}
                              className="text-[#9E7D38] group-hover:text-[#F2D58B] group-hover:translate-x-0.5 transition-all"
                            />
                          </div>
                          <p className="text-2xl sm:text-[26px] font-semibold text-[#E5C675] tabular-nums leading-tight mt-2">
                            ${currentPrizePot}
                          </p>
                          <p className="text-xs text-[#958570] group-hover:text-[#F5EDE0] tabular-nums mt-0.5 transition-colors">
                            Episode {episodePrize.currentEpisode}
                            {episodePrize.isEpisodeLocked && (
                              <span className="text-[#E3757E] font-medium"> &middot; Locked</span>
                            )}
                          </p>
                        </button>
                      </div>
                    </div>

                    {/* Sealed Castle Game Invitation Banner (only visible when enabled) */}
                    {isCastleGameEnabled && (
                      <div className="relative w-full px-4 py-3.5 rounded-xl bg-[#1A100E]/92 backdrop-blur-md border border-[#C9A44C]/35 hover:border-[#D8B45E]/65 shadow-[inset_0_1px_0_rgba(255,234,182,0.1),0_4px_12px_rgba(0,0,0,0.4),0_12px_28px_-8px_rgba(0,0,0,0.68)] overflow-hidden flex items-center justify-between gap-3 group transition-colors duration-300">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20 group-hover:opacity-28 transition-opacity duration-500"
                          style={{ backgroundImage: "url('/assets/castle_wax_letter.jpg')" }}
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#17090B]/92 via-[#17090B]/82 to-[#140B09]/92"
                        />
                        <button
                          type="button"
                          onClick={() => navigateToGame(true)}
                          className="relative z-10 text-left flex-1 min-w-0 flex items-center gap-3 cursor-pointer"
                        >
                          <TraitorsWaxSealBadge className="w-10 h-10 transition-transform duration-200 group-hover:-rotate-3" />
                          <div className="min-w-0">
                            <p className="text-xs font-brand tracking-[0.1em] text-[#E5C675] group-hover:text-[#F5E0A3] transition-colors">
                              The Castle Game
                            </p>
                            <p className="text-[11px] text-[#B8A68E] mt-0.5 leading-snug">
                              {user.role === 'admin'
                                ? 'Manage secret Faithful & Traitor roles from Admin or Host View'
                                : myCastleGameView?.inGame && myCastleGameView?.myRole
                                  ? myCastleGameView.hasRevealedMyRole
                                    ? 'Your secret role is assigned · Random Shields, Round Table & Turret'
                                    : 'Your sealed secret role letter is waiting for you'
                                  : 'Secret Faithful vs. Traitor roles · Random Shields, Round Table & Turret'}
                            </p>
                          </div>
                        </button>
                        <div className="relative z-10 flex items-center gap-2 shrink-0">
                          {user.role !== 'admin' &&
                            myCastleGameView?.isEnabled &&
                            myCastleGameView?.inGame &&
                            myCastleGameView?.myRole &&
                            !myCastleGameView.hasRevealedMyRole && (
                              <button
                                type="button"
                                onClick={() => setForceOpenRoleModal(true)}
                                className="px-3 py-1.5 rounded-lg manor-wax-seal text-[#F5EDE0] text-[11px] font-semibold uppercase tracking-wider cursor-pointer"
                              >
                                Open Seal
                              </button>
                            )}
                          <button
                            type="button"
                            onClick={() => navigateToGame(true)}
                            className="px-3.5 py-1.5 rounded-lg manor-gold-button text-[11px] font-semibold uppercase tracking-wider active:scale-[0.98] transition-transform cursor-pointer"
                          >
                            Play
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right: Grand Ornate Cast-Style Framed Hero Portrait with Gallery Light & Velvet Mat */}
                  <div className="order-1 lg:order-2 lg:col-span-7 flex flex-col items-center pt-5 pb-4">
                    <div className="group relative w-full">
                      {/* Overhead Antique Brass Gallery Picture Lamp */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none relative z-20 mx-auto flex flex-col items-center -mb-[4px]"
                      >
                        <div className="w-40 sm:w-56 h-2.5 rounded-t-full bg-gradient-to-b from-[#E8CA7A] via-[#AD8537] to-[#563C17] border border-[#C9A44C]/80 shadow-[0_6px_18px_rgba(0,0,0,0.9),0_0_20px_rgba(218,184,104,0.22)]" />
                        <div className="flex items-center justify-between w-28 sm:w-36 px-2">
                          <span className="w-1.5 h-3.5 bg-gradient-to-b from-[#9E7B3A] to-[#3E2B11] border-x border-[#C9A44C]/35" />
                          <span className="w-1.5 h-3.5 bg-gradient-to-b from-[#9E7B3A] to-[#3E2B11] border-x border-[#C9A44C]/35" />
                        </div>
                        {/* Warm Gallery Lamp Wash Across Carved Top Molding */}
                        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-72 sm:w-96 h-28 bg-[radial-gradient(ellipse_55%_100%_at_50%_0%,rgba(245,212,135,0.24)_0%,rgba(212,175,90,0.06)_55%,transparent_84%)] opacity-85 group-hover:opacity-100 transition-opacity duration-500" />
                      </div>

                      <div className="relative w-full manor-gilded-frame-hero group-hover:-translate-y-0.5">
                        {/* Recessed Rabbet Seam, Oxblood Velvet Gallery Mat & Inner Brass Fillet */}
                        <div className="w-full manor-frame-rabbet p-[1px]">
                          <div className="w-full manor-hero-mat">
                            <div className="w-full manor-hero-brass-slip">
                              <div className="relative w-full aspect-[3/2] overflow-hidden bg-[#0B0706]">
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#F2D58B]/70 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-300"
                                />
                                <img
                                  src="/assets/aistudio/images__30__56fcec15.jpeg"
                                  alt="The Traitors host and cloaked figures outside the castle"
                                  className="w-full h-full object-cover object-center block transition-[transform,filter] duration-700 ease-out group-hover:scale-[1.025] group-hover:brightness-[1.04]"
                                />
                                {/* Museum Gallery Vignette & Overhead Spotlight Wash */}
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 shadow-[inset_0_0_28px_rgba(0,0,0,0.8)] bg-[radial-gradient(ellipse_78%_52%_at_50%_0%,rgba(248,218,145,0.16)_0%,transparent_72%)] opacity-85 group-hover:opacity-100 transition-opacity duration-500"
                                />
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,rgba(255,244,214,0.06)_0%,transparent_34%,transparent_100%)] opacity-55 group-hover:opacity-95 transition-opacity duration-500"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Centered Engraved Brass Museum Plaque on Bottom Frame Rail */}
                      <div className="pointer-events-none absolute -bottom-2.5 left-1/2 -translate-x-1/2 z-20">
                        <div className="manor-hero-plaque px-4 sm:px-5 py-1 rounded-md flex items-center gap-2.5 whitespace-nowrap">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#4A3213] shadow-[inset_0_1px_1px_rgba(255,240,190,0.5)]" />
                          <span className="text-[9px] sm:text-[10px] font-brand tracking-[0.22em] text-[#1A1008]">
                            Big Coco&apos;s Manor &middot; Season 5
                          </span>
                          <span className="w-1.5 h-1.5 rounded-full bg-[#4A3213] shadow-[inset_0_1px_1px_rgba(255,240,190,0.5)]" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Manor Interior: Your Draft */}
            <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-7 sm:py-10">
              <LivingRoomDraftBoard
                user={user}
                houseguests={gameState.houseguests}
                allUsers={allUsers}
                onUpdateUser={handleUpdateUser}
                onAutoPick={() => handleAutoPickDraft()}
                isAutoPicking={isAutoPickingDraft}
                onSwapPlayer={handleSwapDraftPlayer}
                isSwappingPlayer={isSwappingDraftPlayer}
                isSwapEnabled={Boolean(gameState.isDraftSwapEnabled)}
                isDraftLocked={isUserLocked}
                isGlobalDraftLocked={isGlobalDraftLocked}
                onToggleGlobalDraftLock={
                  user.role === 'admin' ? handleToggleGlobalDraftLock : undefined
                }
                onInspectHouseguest={(hg) => setProfileModalHgId(hg.id)}
              />
            </section>

            {/* Full-Bleed Castle Portrait Hallway (Season 5 Cast) */}
            <section
              id="cast-wall"
              className="relative w-full border-t-2 border-[#5A4224] scroll-mt-16 overflow-hidden"
            >
              {/* Burgundy Damask & Oak Gallery Wall Backdrop */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-cover bg-top bg-fixed opacity-35"
                style={{ backgroundImage: "url('/assets/manor_gallery_wall.jpg')" }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(ellipse_75%_35%_at_50%_0%,rgba(232,188,108,0.09)_0%,transparent_70%)] bg-gradient-to-b from-[#170C0C]/82 via-[#120A09]/88 to-[#0E0908]"
              />

              <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 space-y-8">
                {/* Portrait Hall Header & Carved Brass Index Rail */}
                <div className="space-y-5">
                  <ManorArchDivider label="Gallery Wing" />
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <h3 className="text-3xl sm:text-4xl font-display font-bold text-[#F6EFE0] leading-tight">
                        The Portrait Hall
                      </h3>
                      <p className="text-xs sm:text-sm text-[#B8A68E] mt-1 tabular-nums">
                        {availableFemaleCount} female &middot; {availableMaleCount} male open
                        {(banishedCount > 0 || murderedCount > 0) &&
                          ` · ${banishedCount} banished · ${murderedCount} murdered`}
                      </p>
                    </div>

                    {/* Brass-Trimmed Search Input */}
                    <div className="relative w-full sm:w-64 shrink-0">
                      <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#BFA886] pointer-events-none"
                      />
                      <input
                        type="text"
                        value={castSearch}
                        onChange={(e) => setCastSearch(e.target.value)}
                        placeholder="Find a player..."
                        aria-label="Search cast"
                        className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#140D0A]/90 border border-white/[0.11] shadow-[inset_0_1px_3px_rgba(0,0,0,0.55)] text-xs text-[#F6EFE0] placeholder-[#94836E] focus:outline-none focus:border-[#D8B45E]/70 transition-colors"
                      />
                      {castSearch && (
                        <button
                          type="button"
                          onClick={() => setCastSearch('')}
                          aria-label="Clear cast search"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#BFA886] hover:text-[#F6EFE0]"
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Carved Oak & Antique Brass Filter Rail */}
                  <div className="manor-oak-bar rounded-xl border border-white/[0.1] p-1.5 flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1">
                    {(
                      [
                        { id: 'all', label: 'All', count: (gameState.houseguests || []).length },
                        {
                          id: 'available',
                          label: 'Open',
                          count: activeHouseguests.filter((h) => !getOwnerForMember(h.id)).length
                        },
                        {
                          id: 'female',
                          label: 'Female',
                          count: (gameState.houseguests || []).filter((h) => h.gender === 'female').length
                        },
                        {
                          id: 'male',
                          label: 'Male',
                          count: (gameState.houseguests || []).filter((h) => h.gender === 'male').length
                        },
                        { id: 'traitor', label: 'Traitors', count: traitorCount },
                        ...(recruitedTraitorCount > 0 || castFilter === 'recruited_traitor'
                          ? ([{ id: 'recruited_traitor', label: 'Recruited', count: recruitedTraitorCount }] as const)
                          : ([] as const)),
                        { id: 'faithful', label: 'Faithful', count: faithfulCount },
                        { id: 'banished', label: 'Banished', count: banishedCount },
                        { id: 'murdered', label: 'Murdered', count: murderedCount }
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCastFilter(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          castFilter === tab.id
                            ? 'manor-gold-button font-semibold'
                            : 'text-[#C9B9A2] hover:text-[#F6EFE0] hover:bg-white/[0.06]'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`text-[11px] tabular-nums ${
                            castFilter === tab.id ? 'text-[#2B1D0E]' : 'text-[#8F7D66]'
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {filteredCast.length === 0 ? (
                  <div className="py-16 text-center manor-leather-book rounded-xl space-y-2">
                    <p className="font-display text-xl text-[#F3EAD8]">No matching portraits</p>
                    <button
                      type="button"
                      onClick={() => {
                        setCastFilter('all');
                        setCastSearch('');
                      }}
                      className="text-xs font-brand text-[#D8B45E] hover:underline"
                    >
                      Show All Players
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5 items-stretch">
                    {filteredCast.map((hg) => {
                      const isMine = (user.draftedTeamIds || []).includes(hg.id);
                      const takenBy =
                        user.role !== 'admin'
                          ? getWinnerOwner(hg.id)
                          : getOwnerForMember(hg.id)?.username;
                      const isTakenByOther = !!takenBy && !isMine;
                      const banished = isBanishedHg(hg);
                      const murdered = isMurderedHg(hg);
                      const eliminated = banished || murdered;

                      return (
                        <button
                          key={hg.id}
                          type="button"
                          onClick={() => setProfileModalHgId(hg.id)}
                          className="group flex flex-col items-stretch h-full gap-1.5 text-left focus:outline-none hover:-translate-y-0.5 active:scale-[0.995] transition-transform duration-200 cursor-pointer"
                        >
                          {/* Clean Mounted Gallery Card Header Bar (Zero Photo Overlap) */}
                          <div
                            className={`manor-cast-header ${
                              isMine ? 'manor-cast-header-mine' : ''
                            } px-2 sm:px-2.5 py-1.5 flex items-center justify-between gap-1`}
                          >
                            <span
                              className={`inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded-[4px] text-[9px] font-brand shrink-0 ${
                                hg.gender === 'female'
                                  ? 'bg-[#7F1720]/90 border border-[#C24A55]/55 text-[#F3EAD8]'
                                  : 'bg-[#140E0A] border border-[#C9A44C]/55 text-[#E5C576]'
                              }`}
                            >
                              <span className="sm:hidden">{hg.gender === 'female' ? 'F' : 'M'}</span>
                              <span className="hidden sm:inline">{hg.gender === 'female' ? 'Female' : 'Male'}</span>
                            </span>

                            {isMine ? (
                              <span className="px-2 py-0.5 rounded-[4px] manor-gold-button text-[8px] sm:text-[9px] font-brand shrink-0">
                                Yours
                              </span>
                            ) : hg.status === 'winner' ? (
                              <span className="px-2 py-0.5 rounded-[4px] manor-gold-button text-[8px] sm:text-[9px] font-brand shrink-0">
                                Winner
                              </span>
                            ) : murdered ? (
                              <span className="text-[9px] font-semibold uppercase tracking-wider text-[#E3757E] shrink-0">
                                Murdered
                              </span>
                            ) : banished ? (
                              <span className="text-[9px] font-semibold uppercase tracking-wider text-[#E0BE6B] shrink-0">
                                Banished
                              </span>
                            ) : isTakenByOther ? (
                              <span className="text-[9px] font-medium text-[#A89680] truncate max-w-[90px]">
                                Claimed
                              </span>
                            ) : (
                              <span className="text-[9px] font-medium uppercase tracking-wider text-[#9AD1B0] shrink-0">
                                Open
                              </span>
                            )}
                          </div>

                          {/* Sculpted Walnut + Velvet Mat + Brushed Brass Portrait Frame */}
                          <div
                            className={`manor-cast-frame w-full ${
                              isMine
                                ? 'manor-cast-frame-mine ring-1 ring-[#D8B45E]/35'
                                : murdered
                                  ? 'manor-cast-frame-dim border-[#8F2A35]/45'
                                  : eliminated || isTakenByOther
                                    ? 'manor-cast-frame-dim'
                                    : ''
                            }`}
                          >
                            <div className="manor-frame-rabbet">
                              <div className="manor-cast-mat">
                                <div className="manor-cast-brass-slip">
                                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#0E0908]">
                                    <div
                                      aria-hidden="true"
                                      className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#F2D58B]/65 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                    />
                                    <img
                                      src={hg.imageUrl}
                                      alt={hg.name}
                                      referrerPolicy="no-referrer"
                                      className={`w-full h-full object-cover object-top group-hover:scale-[1.04] transition-[transform,filter] duration-500 ease-out ${
                                        eliminated || isTakenByOther
                                          ? 'grayscale sepia-[0.3] opacity-65 group-hover:opacity-80'
                                          : 'group-hover:brightness-[1.05]'
                                      }`}
                                    />

                                    {/* Museum Glass Reflection & Recessed Inner Vignette */}
                                    <div
                                      aria-hidden="true"
                                      className="pointer-events-none absolute inset-0 shadow-[inset_0_0_22px_rgba(0,0,0,0.78)] bg-[radial-gradient(ellipse_75%_48%_at_50%_0%,rgba(248,218,145,0.14)_0%,transparent_72%)]"
                                    />
                                    <div
                                      aria-hidden="true"
                                      className="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,rgba(255,244,214,0.06)_0%,transparent_34%,transparent_100%)] opacity-55 group-hover:opacity-95 transition-opacity duration-500"
                                    />

                                    {eliminated ? (
                                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 p-2 text-center">
                                        <span
                                          className={`-rotate-6 px-2.5 py-1 rounded-[4px] border text-[10px] font-brand flex flex-col items-center leading-tight shadow-xl ${
                                            banished
                                              ? 'bg-[#140E0A]/95 border-[#D8B45E] text-[#E6C77A]'
                                              : 'bg-[#7A141D]/95 border-[#D4535E] text-[#F3EAD8]'
                                          }`}
                                        >
                                          <span>{banished ? 'Banished' : 'Murdered'}</span>
                                          {hg.eliminatedEpisode && (
                                            <span className="text-[9px] text-[#F3EAD8] mt-0.5">
                                              Ep {hg.eliminatedEpisode}
                                            </span>
                                          )}
                                        </span>
                                      </div>
                                    ) : isTakenByOther ? (
                                      <div className="absolute bottom-2 inset-x-2 flex justify-center">
                                        <span className="px-2 py-0.5 rounded-[4px] bg-black/75 backdrop-blur-md border border-white/[0.14] text-[10px] font-medium text-[#F3EAD8] flex items-center gap-1 truncate max-w-full shadow-sm">
                                          <Lock size={10} className="text-[#E3757E] shrink-0" />
                                          <span className="truncate">{takenBy}</span>
                                        </span>
                                      </div>
                                    ) : hg.status === 'winner' ? (
                                      <div className="absolute inset-0 flex items-center justify-center bg-black/30 p-2 text-center">
                                        <span className="px-2.5 py-1 rounded-[4px] manor-gold-button text-[10px] font-brand">
                                          Winner
                                        </span>
                                      </div>
                                    ) : null}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Mounted Engraved Gallery Nameplate Plaque */}
                          <div className="relative w-full flex-1 flex flex-col justify-between manor-cast-plaque px-2.5 sm:px-3 py-2.5 text-center space-y-1.5">
                            <span aria-hidden="true" className="hidden sm:block absolute top-1.5 left-1.5 w-1 h-1 rounded-full manor-brass-rivet opacity-70" />
                            <span aria-hidden="true" className="hidden sm:block absolute top-1.5 right-1.5 w-1 h-1 rounded-full manor-brass-rivet opacity-70" />

                            <div className="space-y-0.5">
                              <p className="text-xs sm:text-sm font-semibold text-[#F6EFE0] leading-snug line-clamp-2 group-hover:text-[#F0D68D] transition-colors duration-200 tracking-[-0.01em]">
                                {hg.name}
                              </p>
                              <p className="text-[11px] text-[#A89680] leading-tight truncate group-hover:text-[#D2C1A9] transition-colors duration-200">
                                {hg.archetype}
                              </p>
                            </div>
                            {(hg.gameRole === 'traitor' || hg.gameRole === 'recruited_traitor' || hg.gameRole === 'faithful') && (
                              <div className="pt-0.5 flex justify-center">
                                {hg.gameRole === 'traitor' && (
                                  <span className="px-2 py-0.5 rounded bg-[#7F1720] border border-[#B63A45]/55 text-[#F6EFE0] text-[10px] font-semibold uppercase tracking-wider">
                                    Traitor
                                  </span>
                                )}
                                {hg.gameRole === 'recruited_traitor' && (
                                  <span className="px-2 py-0.5 rounded bg-[#66121A] border border-[#D8B45E]/70 text-[#F3DC99] text-[10px] font-semibold uppercase tracking-wider">
                                    Recruited
                                  </span>
                                )}
                                {hg.gameRole === 'faithful' && (
                                  <span className="px-2 py-0.5 rounded bg-[#183022] border border-[#47825F] text-[#A2DBB8] text-[10px] font-semibold uppercase tracking-wider">
                                    Faithful
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      <footer
        className={`relative z-10 border-t border-[#3E2D1A] bg-[#0B0706] py-7 px-4 text-center text-xs text-[#9E8E78] ${
          !(user.role === 'admin' && isAdminView) ? 'pb-24 sm:pb-28' : ''
        }`}
      >
        {THEME.appName} &middot; {THEME.appSubtitle}
      </footer>

      {/* Docked Bottom Menu Pill + Prize Vault Sheet */}
      {!(user.role === 'admin' && isAdminView) && (
        <>
          {isPrizeMenuOpen && (
            <div
              onClick={() => setIsPrizeMenuOpen(false)}
              className="fixed inset-0 z-40 bg-black/75 animate-in fade-in duration-150"
            />
          )}

          {isPrizeMenuOpen && (
            <div className="fixed bottom-20 sm:bottom-24 inset-x-0 z-50 px-3 sm:px-4 flex justify-center pointer-events-none">
              <div
                role="dialog"
                aria-label="Season Prize Fund Menu"
                className="pointer-events-auto w-full max-w-xl rounded-2xl manor-leather-book overflow-hidden flex flex-col max-h-[78dvh] animate-in fade-in slide-in-from-bottom-4 duration-200"
              >
                {/* Top Header */}
                <div className="p-5 sm:p-6 manor-oak-bar border-b border-white/[0.09] flex items-start justify-between gap-3 shrink-0">
                  <div className="space-y-1">
                    <p className="text-[10px] font-brand text-[#D8B45E]">
                      Season Prize Vault
                      {remainingToCap > 0
                        ? ` · Episode ${episodePrize.currentEpisode}`
                        : ' · Goal Reached'}
                    </p>

                    <div className="flex items-baseline gap-2.5">
                      <span className="text-4xl font-display font-bold text-[#F3EAD8] tabular-nums leading-none">
                        ${currentPrizePot}
                      </span>
                      <span className="text-xs sm:text-sm text-[#B5A38A] tabular-nums">
                        of ${prizePotTarget} goal
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {user.role === 'admin' && (
                      <button
                        type="button"
                        onClick={handleToggleEpisodeLock}
                        className={`px-3 py-1.5 rounded-[3px] text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 ${
                          episodePrize.isEpisodeLocked
                            ? 'manor-wax-seal text-[#F6EFE0] hover:brightness-115'
                            : 'manor-brass-plaque text-[#E4C26F] hover:border-[#D8B45E] hover:text-[#F6E2A8]'
                        }`}
                      >
                        {episodePrize.isEpisodeLocked ? <Unlock size={12} /> : <Lock size={12} />}
                        <span>{episodePrize.isEpisodeLocked ? 'Unlock Fund' : 'Lock Fund'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setIsPrizeMenuOpen(false)}
                      aria-label="Close prize fund menu"
                      className="w-8 h-8 rounded-[3px] manor-brass-plaque text-[#D8B45E] hover:text-[#F6EFE0] flex items-center justify-center transition-colors shrink-0"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>

                {/* Scrollable Body */}
                <div className="p-5 sm:p-6 space-y-6 overflow-y-auto custom-scrollbar">
                  {/* Brass Ledger Strip + Gold Ingot Progress */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 divide-x divide-[#44311C] border-y border-[#44311C] py-3">
                      <div className="pr-3">
                        <p className="text-[10px] font-brand text-[#B5A38A]">
                          Start
                        </p>
                        <p className="text-xl font-display font-bold text-[#F3EAD8] tabular-nums mt-0.5">
                          ${prizePotBase}
                        </p>
                      </div>
                      <div className="px-3">
                        <p className="text-[10px] font-brand text-[#B5A38A]">
                          Earned
                        </p>
                        <p
                          className={`text-xl font-display font-bold tabular-nums mt-0.5 ${
                            earnedTotal > 0 ? 'text-[#E6C77A]' : 'text-[#F3EAD8]'
                          }`}
                        >
                          +${earnedTotal}
                        </p>
                      </div>
                      <div className="pl-3">
                        <p className="text-[10px] font-brand text-[#B5A38A]">
                          Ep {episodePrize.currentEpisode} Bonus
                        </p>
                        <p className="text-xl font-display font-bold text-[#E6C77A] tabular-nums mt-0.5">
                          {remainingToCap > 0 ? `+$${currentEpisodeReward}` : 'Maxed'}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="h-2 w-full bg-[#120B09] border border-[#44311C] overflow-hidden flex">
                        <div
                          className="h-full bg-gradient-to-r from-[#8C6A29] to-[#B68E3B] transition-all duration-300"
                          style={{ width: `${baseBarPct}%` }}
                        />
                        {earnedBarPct > 0 && (
                          <div
                            className="h-full bg-gradient-to-r from-[#D8B45E] to-[#F3DC99] transition-all duration-300"
                            style={{ width: `${earnedBarPct}%` }}
                          />
                        )}
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-[#B5A38A] tabular-nums">
                        <span>$0</span>
                        <span>${prizePotBase} Start</span>
                        <span>${prizePotTarget} Goal</span>
                      </div>
                    </div>
                  </div>

                  {/* Episode Pick Section */}
                  {remainingToCap > 0 ? (
                    <div className="rounded-[3px] bg-[#120B09] border border-[#4A361F] p-4 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xl font-display font-bold text-[#F3EAD8] leading-tight">
                            {isTraitorSelectionEpisode
                              ? 'Episode 1 Traitor Pick'
                              : `Episode ${episodePrize.currentEpisode} Exit Pick`}
                          </p>
                          <p className="text-xs text-[#B5A38A] mt-1 leading-relaxed">
                            {isTraitorSelectionEpisode
                              ? `Pick who gets chosen as a Traitor in Episode 1. One right call adds +$${currentEpisodeReward} to the pot.`
                              : `Pick who gets banished or murdered in Episode ${episodePrize.currentEpisode}. One right call adds +$${currentEpisodeReward} to the pot.`}
                          </p>
                        </div>

                        {episodePrize.isEpisodeLocked && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[3px] manor-wax-seal text-[10px] font-semibold uppercase tracking-wider text-[#F6EFE0] shrink-0">
                            <Lock size={10} /> Locked
                          </span>
                        )}
                      </div>

                      {episodePrize.isEpisodeLocked && (
                        <div className="px-3.5 py-2.5 rounded-[3px] bg-[#8B111C]/20 border border-[#C94A55]/70 text-xs text-[#F3D7DA] flex items-center gap-2">
                          <Lock size={13} className="text-[#E3757E] shrink-0" />
                          <span>Season Prize Fund is locked by the host. Picks cannot be changed until unlocked.</span>
                        </div>
                      )}

                      {/* Selected Pick Preview */}
                      {selectedEpisodePickHg && (
                        <div className="flex items-center justify-between gap-3 p-2.5 rounded-[2px] manor-brass-plaque">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-10 h-10 p-[1.5px] bg-[#B9913F] rounded-[2px] shrink-0">
                              <img
                                src={selectedEpisodePickHg.imageUrl}
                                alt={selectedEpisodePickHg.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover object-top"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[9px] font-brand text-[#D8B45E]">
                                {myEpisodePick?.houseguestId === selectedEpisodePickHg.id
                                  ? 'Saved Pick'
                                  : 'Selected'}
                              </p>
                              <p className="text-sm font-display font-bold text-[#F3EAD8] truncate">
                                {selectedEpisodePickHg.name}
                              </p>
                            </div>
                          </div>

                          <span className="text-[11px] text-[#B5A38A] shrink-0">
                            {selectedEpisodePickHg.archetype}
                          </span>
                        </div>
                      )}

                      {/* Framed Cast Picker */}
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-[210px] overflow-y-auto pr-1 custom-scrollbar">
                        {activeHouseguests.map((hg) => {
                          const isSelected = episodePickHgId === hg.id;
                          return (
                            <button
                              key={hg.id}
                              type="button"
                              disabled={episodePrize.isEpisodeLocked || isSavingEpisodePick}
                              onClick={() => setEpisodePickHgId(hg.id)}
                              className={`group relative rounded-[2px] overflow-hidden border text-left transition-colors disabled:opacity-55 ${
                                isSelected
                                  ? 'border-[#E6C77A] bg-[#241A12]'
                                  : 'border-[#44311C] bg-[#160F0C] hover:border-[#C9A449]'
                              }`}
                            >
                              <div className="relative aspect-square w-full overflow-hidden bg-[#0E0908]">
                                <img
                                  src={hg.imageUrl}
                                  alt={hg.name}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                                />
                                {isSelected && (
                                  <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-[2px] manor-gold-button flex items-center justify-center">
                                    <CheckCircle2 size={12} />
                                  </span>
                                )}
                              </div>
                              <div className="px-2 py-1.5 space-y-0.5">
                                <p className="text-[11px] font-medium text-[#F3EAD8] truncate leading-tight">
                                  {hg.name}
                                </p>
                                {(hg.gameRole === 'traitor' || hg.gameRole === 'recruited_traitor' || hg.gameRole === 'faithful') && (
                                  <span
                                    className={`inline-block text-[8px] font-brand ${
                                      hg.gameRole === 'traitor'
                                        ? 'text-[#E3757E]'
                                        : hg.gameRole === 'recruited_traitor'
                                          ? 'text-[#E0BE6B]'
                                          : 'text-[#9AD1B0]'
                                    }`}
                                  >
                                    {hg.gameRole === 'traitor'
                                      ? 'Traitor'
                                      : hg.gameRole === 'recruited_traitor'
                                        ? 'Recruited'
                                        : 'Faithful'}
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-[#3B2A1A]">
                        <span className="text-[11px] text-[#B5A38A] tabular-nums">
                          {currentEpisodePicks.length}{' '}
                          {currentEpisodePicks.length === 1 ? 'member' : 'members'} picked for Ep{' '}
                          {episodePrize.currentEpisode}
                        </span>

                        <button
                          type="button"
                          disabled={
                            episodePrize.isEpisodeLocked ||
                            isSavingEpisodePick ||
                            !episodePickHgId ||
                            myEpisodePick?.houseguestId === episodePickHgId
                          }
                          onClick={handleSaveEpisodePick}
                          className="px-4 py-2 rounded-[2px] manor-gold-button font-brand text-[11px] disabled:opacity-40 transition-all shrink-0"
                        >
                          {episodePrize.isEpisodeLocked
                            ? 'Locked'
                            : isSavingEpisodePick
                              ? 'Saving...'
                              : myEpisodePick?.houseguestId === episodePickHgId
                                ? 'Pick Saved'
                                : myEpisodePick
                                  ? 'Update Pick'
                                  : 'Save Pick'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2 px-4 py-3 rounded-[2px] manor-brass-plaque text-[#E6C77A] text-xs font-brand">
                      <CheckCircle2 size={14} /> Season Goal Reached (${prizePotTarget})
                    </div>
                  )}

                  {/* Episode Results Ledger */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[10px] font-brand text-[#B5A38A]">
                      <span>Episode Results</span>
                      <span className="tabular-nums">{episodeHistory.length} settled</span>
                    </div>

                    {episodeHistory.length === 0 ? (
                      <div className="py-3 border-t border-[#3B2A1A] text-xs text-[#B5A38A]">
                        No episodes settled yet. Episode 1 settles once the Traitors are picked.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#342416] border-y border-[#342416]">
                        {[...episodeHistory].reverse().map((round) => (
                          <div
                            key={round.episode}
                            className="py-2.5 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-display font-bold text-sm text-[#F3EAD8]">
                                  Episode {round.episode}
                                </span>
                                <span className="text-[9px] font-brand text-[#B5A38A]">
                                  {round.roundType === 'traitor_selection' ? 'Traitors' : 'Out'}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#B5A38A] truncate mt-0.5">
                                {round.selectedNames.join(', ')}
                                {round.winnerUsernames.length > 0
                                  ? ` · Called by ${round.winnerUsernames.join(', ')}`
                                  : ' · No correct picks'}
                              </p>
                            </div>

                            <span
                              className={`text-xs font-semibold tabular-nums shrink-0 ${
                                round.earnedAmount > 0 ? 'text-[#E6C77A]' : 'text-[#94836E]'
                              }`}
                            >
                              {round.earnedAmount > 0 ? `+$${round.earnedAmount}` : '$0'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Floating Bottom Notched Manor Menu Pill */}
          {(() => {
            const prizeSubLabel =
              remainingToCap > 0
                ? episodePrize.isEpisodeLocked
                  ? 'Locked'
                  : myEpisodePick
                    ? myEpisodePick.houseguestName.split(' ')[0]
                    : `Pick Ep ${episodePrize.currentEpisode}`
                : 'Fund';

            const pillItems = [
              {
                key: 'hall',
                label: 'Hall',
                ariaLabel: 'Return to Great Hall',
                icon: Home,
                onClick: () => {
                  handleGoHome();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              },
              {
                key: 'draft',
                label: 'Draft',
                ariaLabel: 'Go to Your Draft',
                icon: Shield,
                onClick: () => scrollToManorSection('draft-board', 'draft')
              },
              {
                key: 'cast',
                label: 'Cast',
                ariaLabel: 'Go to Cast Wall',
                icon: Users,
                onClick: () => scrollToManorSection('cast-wall', 'cast')
              },
              {
                key: 'table',
                label: 'Table',
                ariaLabel: 'Open Round Table',
                icon: Compass,
                onClick: () => navigateToRoundTable(!isRoundTableView)
              },
              ...(!isPredictionsDisabled
                ? [
                    {
                      key: 'predict',
                      label: 'Predict',
                      ariaLabel: 'Open Predictions',
                      icon: Target,
                      onClick: () => navigateToPredictions(!isPredictionsView)
                    }
                  ]
                : []),
              {
                key: 'quiz',
                label: 'Quiz',
                ariaLabel: 'Open Role Quiz',
                icon: HelpCircle,
                onClick: () => navigateToQuiz(!isQuizView)
              },
              ...(isCastleGameEnabled
                ? [
                    {
                      key: 'game',
                      label: 'Game',
                      ariaLabel: 'Open Castle Game',
                      icon: Flame,
                      onClick: () => navigateToGame(!isGameView)
                    }
                  ]
                : []),
              {
                key: 'prize',
                label: `$${currentPrizePot}`,
                subLabel: prizeSubLabel,
                ariaLabel: 'Toggle Season Prize Fund menu',
                icon: Trophy,
                onClick: () => setIsPrizeMenuOpen((prev) => !prev)
              }
            ];

            const activeKey = isPrizeMenuOpen
              ? 'prize'
              : isRoundTableView
                ? 'table'
                : isPredictionsView && !isPredictionsDisabled
                  ? 'predict'
                  : isQuizView
                    ? 'quiz'
                    : isGameView && isCastleGameEnabled
                      ? 'game'
                      : activeHomeTab === 'draft'
                        ? 'draft'
                        : activeHomeTab === 'cast'
                          ? 'cast'
                          : 'hall';

            const activePillIndex = Math.max(
              0,
              pillItems.findIndex((item) => item.key === activeKey)
            );
            const trackFraction = ((activePillIndex + 0.5) / pillItems.length).toFixed(6);
            const notchX = `calc(var(--pill-px) + (100% - var(--pill-px) * 2) * ${trackFraction})`;

            const ActiveIcon = pillItems[activePillIndex].icon;

            return (
              <div className="fixed bottom-3 sm:bottom-4 inset-x-0 z-50 px-2 sm:px-4 pointer-events-none flex justify-center">
                <nav
                  aria-label="Manor navigation"
                  style={{ '--notch-x': notchX } as React.CSSProperties}
                  className="pointer-events-auto relative w-full max-w-[720px] h-[60px] sm:h-[64px] px-4 sm:px-6 [--pill-px:16px] sm:[--pill-px:24px] [--bridge-half:25px] sm:[--bridge-half:40px]"
                >
                  {/* 3-Piece Seamless Notched Silhouette Backdrop */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-stretch drop-shadow-[0_14px_28px_rgba(0,0,0,0.88)]"
                  >
                    <div
                      style={{ width: 'calc(var(--notch-x) - var(--bridge-half))' }}
                      className="h-full bg-gradient-to-b from-[#211813] to-[#140E0B] border-y border-l border-[#59462E] rounded-l-[14px] sm:rounded-l-[18px] shadow-[inset_0_1px_0_rgba(255,235,192,0.08)] transition-[width] duration-200 ease-out shrink-0"
                    />

                    {/* Mobile 50x60 U-Notch Bridge */}
                    <svg
                      viewBox="0 0 50 60"
                      className="sm:hidden w-[50px] h-[60px] shrink-0 overflow-visible z-[1]"
                    >
                      <path
                        d="M -1,1 L 2,1 C 5.5,1 7,3 7.5,7 A 17.5,17.5 0 0 0 42.5,7 C 43,3 44.5,1 48,1 L 51,1 L 51,59 L -1,59 Z"
                        fill="#1A130F"
                      />
                      <path
                        d="M 0,0.5 L 2,0.5 C 5.5,0.5 7,3 7.5,7 A 17.5,17.5 0 0 0 42.5,7 C 43,3 44.5,0.5 48,0.5 L 50,0.5"
                        fill="none"
                        stroke="#59462E"
                        strokeWidth="1"
                      />
                      <line x1="0" y1="59.5" x2="50" y2="59.5" stroke="#59462E" strokeWidth="1" />
                    </svg>

                    {/* Desktop/Tablet 80x64 U-Notch Bridge */}
                    <svg
                      viewBox="0 0 80 64"
                      className="hidden sm:block w-[80px] h-[64px] shrink-0 overflow-visible z-[1]"
                    >
                      <path
                        d="M -1,1 L 4,1 C 10,1 12.2,3.5 13,8 A 27,27 0 0 0 67,8 C 67.8,3.5 70,1 76,1 L 81,1 L 81,63 L -1,63 Z"
                        fill="#1A130F"
                      />
                      <path
                        d="M 0,0.5 L 4,0.5 C 10,0.5 12.2,3.5 13,8 A 27,27 0 0 0 67,8 C 67.8,3.5 70,0.5 76,0.5 L 80,0.5"
                        fill="none"
                        stroke="#59462E"
                        strokeWidth="1"
                      />
                      <line x1="0" y1="63.5" x2="80" y2="63.5" stroke="#59462E" strokeWidth="1" />
                    </svg>

                    <div className="flex-1 min-w-0 h-full bg-gradient-to-b from-[#211813] to-[#140E0B] border-y border-r border-[#59462E] rounded-r-[14px] sm:rounded-r-[18px] shadow-[inset_0_1px_0_rgba(255,235,192,0.08)]" />
                  </div>

                  {/* Floating Active Circular Medallion Seated Inside Notch */}
                  <div
                    aria-hidden="true"
                    style={{ left: 'var(--notch-x)' }}
                    className="pointer-events-none absolute top-[7px] sm:top-[8px] -translate-x-1/2 -translate-y-1/2 z-20 w-[32px] h-[32px] sm:w-[44px] sm:h-[44px] rounded-full bg-gradient-to-b from-[#FDF6E8] via-[#F2E3C8] to-[#DECAA6] border-[3px] border-[#B48E4B] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_18px_rgba(0,0,0,0.72)] flex items-center justify-center transition-[left] duration-200 ease-out"
                  >
                    <ActiveIcon
                      className="w-4 h-4 sm:w-5 sm:h-5 text-[#1B1512]"
                      strokeWidth={1.85}
                    />
                  </div>

                  {/* Dynamic Equal Navigation Slots */}
                  <div
                    style={{
                      gridTemplateColumns: `repeat(${pillItems.length}, minmax(0, 1fr))`
                    }}
                    className="relative z-10 grid h-full items-stretch"
                  >
                    {pillItems.map((item, idx) => {
                      const Icon = item.icon;
                      const isActive = idx === activePillIndex;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={item.onClick}
                          aria-label={item.ariaLabel}
                          aria-expanded={item.key === 'prize' ? isPrizeMenuOpen : undefined}
                          className="group h-full w-full flex flex-col items-center justify-end pb-1.5 sm:pb-2 focus:outline-none cursor-pointer select-none"
                        >
                          {isActive ? (
                            <span className="text-[9px] sm:text-[10px] font-semibold text-[#F3EAD8] leading-none tracking-tight whitespace-nowrap">
                              {item.key === 'prize' && item.subLabel ? (
                                <>
                                  <span className="sm:hidden">{item.label}</span>
                                  <span className="hidden sm:inline">
                                    {item.label} · {item.subLabel}
                                  </span>
                                </>
                              ) : (
                                item.label
                              )}
                            </span>
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-0.5 sm:gap-1 h-full pt-1">
                              <Icon
                                className="w-[15px] h-[15px] sm:w-[18px] sm:h-[18px] text-[#C8B9A6] group-hover:text-[#F3EAD8] transition-colors shrink-0"
                                strokeWidth={1.75}
                              />
                              <span className="text-[9px] sm:text-[10px] font-medium text-[#9E8E78] group-hover:text-[#EAE0D0] leading-none whitespace-nowrap">
                                {item.label}
                              </span>
                              {item.subLabel && (
                                <span className="text-[8px] sm:text-[9px] font-medium text-[#B8A58C] group-hover:text-[#F3EAD8] leading-none max-w-[46px] sm:max-w-[74px] truncate">
                                  {item.subLabel}
                                </span>
                              )}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </nav>
              </div>
            );
          })()}
        </>
      )}

      {profileModalHg && (
        <HouseguestProfileModal
          hg={profileModalHg}
          onClose={() => setProfileModalHgId(null)}
          isTeamMember={(user.draftedTeamIds || []).includes(profileModalHg.id)}
          onAction={handleDraftToggle}
          isDraftLocked={isDraftLockedForUser(user)}
          winnerPickTakenBy={getWinnerOwner(profileModalHg.id)}
          isAdmin={user.role === 'admin'}
          onUpdateHg={user.role === 'admin' ? handleUpdateHouseguest : undefined}
          currentEpisode={episodePrize.currentEpisode}
          hasUsedDraftSwap={Boolean(user.hasUsedDraftSwap || user.draftSwapRecord)}
          isSwapEnabled={Boolean(gameState.isDraftSwapEnabled)}
        />
      )}

      {showCastManager && user.role === 'admin' && (
        <AdminCastManager
          houseguests={gameState.houseguests}
          onUpdate={handleUpdateHouseguest}
          onDelete={handleDeleteHouseguest}
          onClose={() => setShowCastManager(false)}
          onLogout={handleLogout}
          currentEpisode={episodePrize.currentEpisode}
        />
      )}

      {confirmDialog && (
        <div
          onClick={() => !isConfirmRunning && setConfirmDialog(null)}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-xs p-4"
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[4px] manor-leather-book border border-[#6E5429] p-6 space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.9)]"
          >
            <div className="space-y-2">
              <h3
                id="confirm-dialog-title"
                className="font-display text-2xl font-bold text-[#F6EFE0]"
              >
                {confirmDialog.title}
              </h3>
              <p className="text-sm text-[#CFC0AA] leading-relaxed">
                {confirmDialog.message}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#3E2C1A]">
              <button
                type="button"
                disabled={isConfirmRunning}
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2.5 rounded-[3px] manor-brass-plaque text-xs font-semibold text-[#D6C6AE] hover:border-[#D8B45E] hover:text-[#F6EFE0] disabled:opacity-40 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isConfirmRunning}
                onClick={async () => {
                  setIsConfirmRunning(true);
                  try {
                    await confirmDialog.onConfirm();
                  } finally {
                    setIsConfirmRunning(false);
                    setConfirmDialog(null);
                  }
                }}
                className="px-4 py-2.5 rounded-[3px] bg-[#8B1A24] border border-[#C74652] text-[#F6EFE0] hover:bg-[#A1212C] text-xs font-bold uppercase tracking-wider disabled:opacity-40 transition-colors"
              >
                {isConfirmRunning ? 'Working...' : confirmDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {(() => {
        const roleModalKey = myCastleGameView
          ? `${myCastleGameView.id}:${myCastleGameView.myRole || ''}`
          : null;
        const shouldAutoShowRoleModal =
          !showTraitorsIntro &&
          !isGameView &&
          user.role !== 'admin' &&
          !user.isDemo &&
          !!myCastleGameView?.isEnabled &&
          !!myCastleGameView?.inGame &&
          !!myCastleGameView?.myRole &&
          !myCastleGameView.hasRevealedMyRole &&
          dismissedRoleModalKey !== roleModalKey;

        if (!myCastleGameView || (!shouldAutoShowRoleModal && !forceOpenRoleModal)) {
          return null;
        }
        return (
          <SecretRoleRevealModal
            user={user}
            game={myCastleGameView}
            onConfirmReveal={handleConfirmSecretRoleReveal}
            onEnterGame={() => {
              setForceOpenRoleModal(false);
              if (roleModalKey) setDismissedRoleModalKey(roleModalKey);
              navigateToGame(true);
            }}
            onClose={() => {
              setForceOpenRoleModal(false);
              if (roleModalKey) setDismissedRoleModalKey(roleModalKey);
            }}
          />
        );
      })()}

      {(() => {
        const invite = myCastleGameView?.pendingRecruitment;
        const isMyPendingInvite =
          !!invite && invite.status === 'pending' && invite.targetId === user.id;
        const shouldAutoShowInvite =
          !showTraitorsIntro &&
          !isGameView &&
          user.role !== 'admin' &&
          !user.isDemo &&
          !!myCastleGameView?.isEnabled &&
          isMyPendingInvite &&
          dismissedRecruitInviteId !== invite.id;

        if (!invite || (!shouldAutoShowInvite && !forceOpenRecruitModal)) {
          return null;
        }
        return (
          <TraitorInvitationModal
            user={user}
            invite={invite}
            onRespond={handleRespondTraitorInvite}
            onClose={() => {
              setForceOpenRecruitModal(false);
              setDismissedRecruitInviteId(invite.id);
            }}
          />
        );
      })()}

    </div>
    {traitorsIntroOverlay}
    </>
  );
};

export default App;
