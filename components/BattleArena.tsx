import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, GameState, VirtualGame, SecretMission, GameLogEntry } from '../types';
import { AvatarDisplay } from './AvatarDisplay';
import { 
    Trophy, XCircle, ShieldCheck, UserMinus, AlertTriangle, Users, Play, Zap, 
    MessageSquare, Send, Coffee, Gift, Star, Shield, Plus, Key, Target, Check,
    Activity, LayoutGrid, List, Bell, Search, Info, Clock, MapPin, Heart, Flame,
    Award, BarChart3, Camera, Mic, Radio, Volume2, Share2, Download, ExternalLink,
    RefreshCw, Menu, X, MoreVertical, MoreHorizontal, Filter, SortAsc, SortDesc,
    Calendar, Mail, Phone, Globe, Lock, Unlock, LogOut, LogIn, UserPlus,
    UserCheck, UserX, Trash2, Edit, Save, Copy, Scissors, Clipboard, FileText,
    Folder, Image, Video, Music, Mic2, Headphones, Speaker, Monitor, Smartphone,
    Tablet, Laptop, Watch, HardDrive, Cpu, Database, Cloud, Wifi, Bluetooth,
    Battery, BatteryCharging, Sun, Moon, CloudRain, CloudLightning, Wind,
    Thermometer, Droplets, Hash, AtSign, Percent, DollarSign, Euro, PoundSterling,
    CreditCard, ShoppingCart, ShoppingBag, Truck, Package, Box, Archive, Map,
    Navigation, Compass, Flag, Pin, Paperclip, Link, Link2, Unlink, Code,
    Terminal, Command, Layers, Grid, Square, Circle, Triangle, Hexagon, Octagon,
    Smile, Frown, Meh, Laugh, Angry, Ghost, Skull, Rocket, Plane, Train, Bus,
    Bike, Car, Anchor, LifeBuoy, Umbrella, Utensils, Pizza, Beer, Wine,
    GlassWater, Cookie, Cake, Candy, IceCream, Apple, Banana, Cherry,
    Carrot, Egg, Fish, Bone, PawPrint, Dog,
    Cat, Bird, Bug, Flower, Leaf, Mountain, Waves, Sunrise, Sunset,
    Rainbow, Sparkles, Stars, Telescope, Microscope, FlaskConical,
    TestTube, Atom, Dna, Magnet, Lightbulb, Book, BookOpen, Bookmark,
    GraduationCap, School, Building, Warehouse, Factory, Church,
    Castle, Route, Medal,
    PieChart, LineChart, TrendingUp, TrendingDown, Ship, Crown, CheckSquare, Settings, Home, LayoutDashboard, Swords
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { VetoIcon } from './VetoIcon';
import HohReplacementPhase from './HohReplacementPhase';
import { HohIcon } from './HohIcon';
import { PacmanGame } from './PacmanGame';
import { Match3Game } from './Match3Game';
import { EndlessRunnerGame } from './EndlessRunnerGame';
import { WallJumpGame } from './WallJumpGame';
import { BalanceBeamGame } from './BalanceBeamGame';
import { PinballGame } from './PinballGame';
import { BBPinballGame } from './BBPinballGame';
import { MemoryTilesGame } from './MemoryTilesGame';
import { AmongUsGame } from './AmongUsGame';

import { LiveStatusBar } from './LiveStatusBar';
import CountdownTimer from './CountdownTimer';
import { MemoryWall } from './MemoryWall';
import { UpcomingEventsCarousel } from './UpcomingEventsCarousel';
import { ActivityLog } from './ActivityLog';
import { MyStats } from './MyStats';
import { HouseChatOverlay } from './HouseChatOverlay';
import { ReactionGame } from './games/ReactionGame';
import { TantrumGame } from './games/TantrumGame';
import { MathGame } from './games/MathGame';
import { HouseguestFeudGame } from './games/HouseguestFeudGame';
import { AnonymousVoteGame } from './games/AnonymousVoteGame';
import { FallingObjectsGame } from './games/FallingObjectsGame';
import { PandorasBoxGame } from './games/PandorasBoxGame';
import { DarkRoomGame } from './games/DarkRoomGame';
import { SpotDifferenceGame } from './games/SpotDifferenceGame';
import { WordScrambleGame } from './games/WordScrambleGame';
import { MemoryMatchGame } from './games/MemoryMatchGame';
import { DiceGame } from './games/DiceGame';
import { RollUpGame } from './games/RollUpGame';
import { EliminationGame } from './games/EliminationGame';

import { OtevGame } from './OtevGame';
import { HohBalanceGame } from './HohBalanceGame';
import { MadQuacksGame } from './games/MadQuacksGame';
import { PowerplayMazeGame } from './games/PowerplayMazeGame';
import { SlipAndSlideGame } from './games/SlipAndSlideGame';
import { CornholeGame } from './games/CornholeGame';

export { 
    ReactionGame, TantrumGame, MathGame, HouseguestFeudGame, 
    AnonymousVoteGame, FallingObjectsGame, PandorasBoxGame, 
    DarkRoomGame, SpotDifferenceGame, WordScrambleGame, 
    MemoryMatchGame, DiceGame, RollUpGame, EliminationGame,
    OtevGame, HohBalanceGame, MadQuacksGame, PowerplayMazeGame, SlipAndSlideGame, CornholeGame
};

interface Props {
    user: UserProfile;
    gameState: GameState;
    allUsers: UserProfile[];
    onPatchState: (updates: Partial<GameState> | ((prev: GameState) => Partial<GameState>)) => void;
    onAddPoints?: (userId: string, points: number, reason: string) => void;
    onClose: () => void;
    socket?: WebSocket | null;
}

export const getCompType = (week: number, isVeto: boolean, overrideType?: string) => {
    if (overrideType) return overrideType;
    return 'pending';
};

const getCompName = (type: string) => {
    switch (type) {
        case 'pending': return 'Host Selection Pending';
        case 'reaction': return 'Quick Draw';
        case 'memory': return 'Memory Match';
        case 'math': return 'Mental Math';
        case 'word': return 'Word Scramble';
        case 'dice': return 'Elimination Dice';
        case 'elimination': return 'Survival Elimination';
        case 'rollup': return 'Roll Up The Slop';
        case 'spot_difference': return 'Spot the Difference';
        case 'dark_room': return 'The Dark Room';
        case 'pandoras_box': return 'Pandora\'s Box';
        case 'falling_objects': return 'Falling Objects';
        case 'anonymous_vote': return 'Anonymous Vote';
        case 'houseguest_feud': return 'Houseguest Feud';
        case 'pacman': return 'Pac-Man Arena';
        case 'match3': return 'Match-3 Crush';
        case 'tantrum': return 'Tantrum Thrower';
        case 'bull_run': return 'Bull Run';
        case 'runner': return 'Bull Run';
        case 'wall_jump': return 'Wall Jump';
        case 'walljump': return 'Wall Jump';
        case 'balance_beam': return 'Balance Beam';
        case 'balance': return 'Balance Beam';
        case 'slip_slide': return 'Slip and Fall';
        case 'backyard_toss': return 'Backyard Toss';
        case 'memory_tiles': return 'Find Color Tiles';
        case 'powerplay_maze': return 'Powerplay Labyrinth';
        case 'steampunk_maze': return 'Clockwork Maze';
        case 'among_us': return 'Impostor Escape';
        case 'pinball': return 'Pinball';
        case 'bb_pinball': return 'BB Pinball';
        case 'otev': return 'OTEV the Forest Spirit';
        case 'hoh_balance': return 'Platform Balance';
        case 'mad_quacks': return 'Mad Quacks';
        default: return 'Competition';
    }
};

const getCompDescription = (type: string) => {
    switch (type) {
        case 'pending': return 'Waiting for the Host to select the competition type for this week.';
        case 'reaction': return 'Test your reaction time! Wait for the box to turn green, then click as fast as you can.';
        case 'memory': return 'Match all the pairs as fast as you can!';
        case 'math': return 'Solve 3 math problems as fast as you can. Wrong answers add a 5-second penalty!';
        case 'word': return 'Unscramble the Big Brother themed word as fast as you can!';
        case 'dice': return 'Roll two dice! The player with the highest combined score wins.';
        case 'elimination': return 'Click the moving target to survive. Miss and you are eliminated! The player who survives the most rounds wins.';
        case 'spot_difference': return 'Find the one emoji that is different between the two grids. Complete 3 rounds as fast as you can!';
        case 'dark_room': return 'The screen goes completely black. You have to use "sonar" taps to find the Veto symbol hidden in a digital maze.';
        case 'pandoras_box': return 'Open exactly 5 boxes! Some contain rewards (+ points) and some contain punishments (- points).';
        case 'falling_objects': return 'Objects start falling from the top of the screen. Tap the correct colored ones (+1) while avoiding traps (-3).';
        case 'anonymous_vote': return 'Anonymously vote for another player to become the Head of Household.';
        case 'houseguest_feud': return 'Guess the top answers on the board before you get 3 strikes or time runs out!';
        case 'pacman': return 'Navigate the maze, collect all pellets, and avoid the ghosts! Use arrow keys to move.';
        case 'match3': return 'Swap adjacent emojis to match 3 or more in a row or column. Clear as many as possible in 2 minutes!';
        case 'tantrum': return 'Throw a tantrum! Shake your mouse or finger wildly across the screen to fill the tantrum meter!';
        case 'bull_run': return 'Dodge obstacles and survive as long as possible! Swipe or use arrow keys to move.';
        case 'runner': return 'Dodge obstacles and survive as long as possible! Swipe or use arrow keys to move.';
        case 'wall_jump': return 'Tap to jump between walls and avoid spikes! Survive as long as possible.';
        case 'walljump': return 'Tap to jump between walls and avoid spikes! Survive as long as possible.';
        case 'balance_beam': return 'Keep your balance on a tilting beam using left and right keys! Survive as long as possible.';
        case 'balance': return 'Keep your balance on a tilting beam using left and right keys! Survive as long as possible.';
        case 'slip_slide': return 'Furious tapping to transfer liquid using the slip and slide!';
        case 'backyard_toss': return 'Test your accuracy in the classic backyard bean bag toss game.';
        case 'powerplay_maze': return 'Navigate a high-voltage 3D labyrinth before the power drains.';
        case 'memory_tiles': return 'Memorize the yellow tiles and click them when they hide. Complete 3 rounds to win!';
        case 'steampunk_maze': return 'Navigate a 3D steampunk labyrinth before the steam pressure drops.';
        case 'among_us': return 'Complete tasks while avoiding the impostor.';
        case 'pinball': return 'Keep the ball in play and hit targets for points!';
        case 'bb_pinball': return 'Launch the ball and land it in the high-scoring holes! You have 4 shots.';
        case 'otev': return 'Listen to OTEV\'s riddles and find the correct answer among the options. Don\'t be the last one!';
        case 'hoh_balance': return 'Stay on the platform as long as possible while dodging obstacles!';
        case 'mad_quacks': return 'Cross the dangerous desert road and toxic river to reach the docks. Get all 5 geese to safety!';
        default: return '';
    }
};

const formatScore = (score: number, type: string) => {
    if (type === 'dice') return Math.abs(score).toString();
    if (type === 'elimination') return `${Math.abs(score)} Rounds`;
    if (type === 'rollup' || type === 'pandoras_box' || type === 'falling_objects' || type === 'houseguest_feud' || type === 'pacman' || type === 'match3' || type === 'bull_run' || type === 'wall_jump' || type === 'balance_beam' || type === 'memory_tiles' || type === 'steampunk_maze' || type === 'among_us' || type === 'pinball' || type === 'bb_pinball' || type === 'mad_quacks' || type === 'powerplay_maze' || type === 'slip_slide' || type === 'backyard_toss') return `${-score} Points`;
    if (type === 'anonymous_vote') return 'Voted';
    if (type === 'otev' || type === 'hoh_balance') return `${-score} Points`;
    return `${(score / 1000).toFixed(2)}s`;
};

const getTwist = (week: number, activePlayersCount: number, overrideTwist?: string) => {
    if (overrideTwist) return overrideTwist;
    return 'pending';
};

const getTwistName = (twist: string) => {
    switch (twist) {
        case 'pending': return 'Host Selection Pending';
        case 'triple_nominees': return 'Triple Threat (3 Nominees)';
        case 'everyone_plays_veto': return 'Veto Bloodbath (Everyone Plays)';
        case 'double_eviction': return 'Double Eviction (2 Evicted)';
        case 'no_veto': return 'Fast Forward (No Veto)';
        case 'anonymous_hoh': return 'Anonymous HOH';
        case 'anonymous_veto': return 'Anonymous Veto Winner';
        case 'reset_noms': return 'Reset Nominations';
        case 'veto_comp_only_nominees': return 'Veto Comp: Nominees Only';
        case 'hoh_cannot_nominate': return 'HOH Cannot Nominate';
        case 'double_veto': return 'Double Veto';
        case 'instant_eviction': return 'Instant Eviction';
        case 'immunity_idol': return 'Power of Immunity';
        case 'hoh_must_nominate_former_hoh': return 'HOH Must Nominate Former HOH';
        case 'saboteur': return 'The Saboteur';
        case 'co_hoh': return 'Co-HOH (Two HOHs)';
        case 'standard': return '';
        default: return twist;
    }
};

const getEstimatedDay = (week: number, phase: string) => {
    if (week === 0) return 0;
    const baseDay = (week - 1) * 7;
    switch (phase) {
        case 'hoh_comp': return baseDay + 1;
        case 'nominations': return baseDay + 2;
        case 'veto_comp': return baseDay + 4;
        case 'veto_ceremony': return baseDay + 5;
        case 'eviction_voting': return baseDay + 6;
        case 'tie_break': return baseDay + 6;
        case 'evicted': return baseDay + 7;
        case 'jury_voting': return baseDay + 7;
        case 'finale': return baseDay + 7;
        default: return baseDay + 1;
    }
};

const BattleArenaBackground = () => (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Animated Orbs */}
        <motion.div 
            animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.1, 0.2, 0.1],
                x: [0, 50, 0],
                y: [0, -30, 0]
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px] will-change-transform" 
        />
        <motion.div 
            animate={{ 
                scale: [1, 1.3, 1],
                opacity: [0.1, 0.2, 0.1],
                x: [0, -40, 0],
                y: [0, 60, 0]
            }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-600/20 rounded-full blur-[120px] will-change-transform" 
        />
        <motion.div 
            animate={{ 
                scale: [1, 1.1, 1],
                opacity: [0.05, 0.1, 0.05],
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-purple-600/10 rounded-full blur-[100px] will-change-transform" 
        />

        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.05] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]" />
        
        {/* Scanline Effect */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] bg-[size:100%_2px,3px_100%]" />
        
        {/* Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]" />
    </div>
);

const BattleArena: React.FC<Props> = ({ user, gameState, allUsers, onPatchState, onAddPoints, onClose, socket }) => {
    const vg = gameState.virtualGame;
    const [showRatings, setShowRatings] = useState(false);
    const [showSecretMission, setShowSecretMission] = useState(false);
    const [showSidebar, setShowSidebar] = useState(false);
    const [wantsToSpectate, setWantsToSpectate] = useState(false);
    const [activeTab, setActiveTab] = useState<'arena' | 'chat' | 'house' | 'comps'>('arena');
    const [chatSubTab, setChatSubTab] = useState<string>('house');
    const [showMiniGames, setShowMiniGames] = useState(false);
    const [isMobile, setIsMobile] = useState(true);
    const [isEditingArenaTimer, setIsEditingArenaTimer] = useState(false);
    const arenaRef = useRef<HTMLDivElement>(null);

    const [countdownText, setCountdownText] = useState('02h 14m');
    const [arenaTarget, setArenaTarget] = useState<number | undefined>(gameState.arenaCountdownTarget);

    useEffect(() => {
        setArenaTarget(gameState.arenaCountdownTarget);
    }, [gameState.arenaCountdownTarget]);

    useEffect(() => {
        // Use arena-specific target if available, otherwise default to 2h 14m from now
        const target = arenaTarget || (Date.now() + 2 * 60 * 60 * 1000 + 14 * 60 * 1000);
        
        const interval = setInterval(() => {
            const now = Date.now();
            const diff = target - now;
            
            if (diff <= 0) {
                setCountdownText('00h 00m 00s');
                return;
            }
            
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);
            
            setCountdownText(
                `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`
            );
        }, 1000);
        
        return () => clearInterval(interval);
    }, [arenaTarget]);

    useEffect(() => {
        console.log("BattleArena mounted");
        return () => {
            console.log("BattleArena unmounted");
        };
    }, []);

    // Check for mobile device
    useEffect(() => {
        const checkMobile = () => {
            const width = window.innerWidth;
            const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            setIsMobile(width < 1024 || isMobileDevice);
        };
        
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Initialize if missing
    useEffect(() => {
        if (!vg) {
            const sortedUsers = [...allUsers].sort((a, b) => b.lifetimePoints - a.lifetimePoints);
            const activeUsers = sortedUsers.filter(u => u.role !== 'admin');
            
            if (activeUsers.length === 0) return;

            const currentActivePlayers = activeUsers.map(u => u.id);

            const newVg: VirtualGame = {
                week: 1,
                hohUserId: null,
                nomineeIds: [],
                vetoPlayers: [],
                vetoWinnerId: null,
                vetoUsedOnId: null,
                replacementNomineeId: null,
                finalNomineeIds: [],
                votes: {},
                evictedUserIds: [],
                phase: 'hoh_comp',
                previousHohUserId: null,
                activePlayers: currentActivePlayers,
                hohScores: {},
                vetoScores: {},
                juryVotes: {},
                chatMessages: [],
                allianceChatMessages: {},
                juryChatMessages: [],
                alliances: [],
                safeUserIds: [],
                saboteurId: null,
                sabotagedHohPlayerId: null,
                saboteurNomineeId: null
            };

            onPatchState(prev => ({ virtualGame: newVg }));
        }
    }, [vg, allUsers, onPatchState]);

    if (!vg) {
        return (
            <div className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-4">
                <div className="text-blue-500 text-xl font-mono animate-pulse tracking-[0.2em]">INITIALIZING_ARENA_PROTOCOL...</div>
            </div>
        );
    }

    const isHoh = user.id === vg.hohUserId;
    const isCoHoh = user.id === vg.coHohUserId;
    const isAdmin = user.role === 'admin';
    const hohUser = allUsers.find(u => u.id === vg.hohUserId);
    const evictedIds = vg.evictedUserIds || [];
    const activePlayers = allUsers.filter(u => {
        const isEligible = u.role !== 'admin' && !evictedIds.includes(u.id);
        const isInActiveList = (vg.activePlayers || []).includes(u.id);
        // If activePlayers list is empty, treat all eligible users as active (fallback for "all members are players")
        return isEligible && ((vg.activePlayers || []).length === 0 || isInActiveList);
    });
    const pendingPlayers = allUsers.filter(u => (vg.pendingPlayers || []).includes(u.id));
    const isPlayer = activePlayers.some(p => p.id === user.id);
    const isPending = pendingPlayers.some(p => p.id === user.id);
    const isSpectator = !isPlayer && !isAdmin;

    // Data for new Midnight Tech components
    const hoh = allUsers.find(u => u.id === vg.hohUserId);
    const nominees = allUsers.filter(u => vg.nomineeIds.includes(u.id));
    const vetoHolder = allUsers.find(u => u.id === vg.vetoWinnerId);
    
    const events = (vg.eventSchedule || [
        { id: '1', name: 'POV Ceremony', time: 'Tomorrow 8PM', icon: 'veto' as const },
        { id: '2', name: 'Live Eviction', time: 'Thursday 9PM', icon: 'eviction' as const },
        { id: '3', name: 'HOH Comp', time: 'Thursday 10PM', icon: 'hoh' as const },
    ]).map(e => ({
        ...e,
        active: (e.icon === 'veto' && vg.phase === 'veto_ceremony') ||
                (e.icon === 'eviction' && vg.phase === 'eviction_voting') ||
                (e.icon === 'hoh' && vg.phase === 'hoh_comp')
    }));

    const logs = (vg.gameLog || []).slice(-10).map((log: any) => ({
        id: log.id,
        type: log.type,
        message: log.message,
        time: log.timestamp ? new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'
    }));

    const chatMessages = (vg.chatMessages || []).slice(-20).map((m: any) => ({
        id: m.id,
        sender: { id: m.userId, username: m.username, avatar: m.avatar },
        text: m.content || m.text,
        time: m.timestamp ? new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : m.time
    }));

    const handleSendMessage = (text: string) => {
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({
                type: 'chat',
                text,
                userId: user.id,
                username: user.username,
                avatar: user.avatar,
                isPrivate: false
            }));
        }
    };

    const handleRequestToJoin = () => {
        if (isPlayer || isPending || isAdmin) return;
        onPatchState(prev => ({
            virtualGame: {
                ...prev.virtualGame!,
                pendingPlayers: [...(prev.virtualGame!.pendingPlayers || []), user.id]
            }
        }));
    };

    const handleApprovePlayer = (playerId: string) => {
        onPatchState(prev => ({
            virtualGame: {
                ...prev.virtualGame!,
                pendingPlayers: (prev.virtualGame!.pendingPlayers || []).filter(id => id !== playerId),
                activePlayers: [...(prev.virtualGame!.activePlayers || []), playerId]
            }
        }));
    };

    const handleRejectPlayer = (playerId: string) => {
        onPatchState(prev => ({
            virtualGame: {
                ...prev.virtualGame!,
                pendingPlayers: (prev.virtualGame!.pendingPlayers || []).filter(id => id !== playerId)
            }
        }));
    };

    const handleResetArena = () => {
        if (!window.confirm("Are you sure you want to reset the entire Battle Arena? This will clear all players, scores, and progress.")) return;
        
        onPatchState(prev => ({
            virtualGame: {
                week: 1,
                hohUserId: null,
                nomineeIds: [],
                vetoPlayers: [],
                vetoWinnerId: null,
                vetoUsedOnId: null,
                replacementNomineeId: null,
                finalNomineeIds: [],
                votes: {},
                evictedUserIds: [],
                phase: 'hoh_comp',
                activePlayers: [],
                pendingPlayers: [],
                hohScores: {},
                vetoScores: {},
                juryVotes: {},
                chatMessages: [],
                alliances: [],
                safeUserIds: [],
                hohCompType: 'pending',
                vetoCompType: 'pending'
            }
        }));
    };

    const twist = getTwist(vg.week, activePlayers.length, vg.twist);
    const twistName = getTwistName(twist);

    // Saboteur Assignment
    useEffect(() => {
        if (vg?.twist === 'saboteur' && !vg.saboteurId && activePlayers.length > 0) {
            const randomSaboteur = activePlayers[Math.floor(Math.random() * activePlayers.length)];
            onPatchState(prev => ({
                virtualGame: {
                    ...prev.virtualGame!,
                    saboteurId: randomSaboteur.id
                }
            }));
        }
    }, [vg?.twist, vg?.saboteurId, activePlayers.length, onPatchState]);

    const handleHohScore = (score: number, votedId?: string) => {
        onPatchState(prev => {
            const updates: any = {
                hohScores: {
                    ...prev.virtualGame!.hohScores,
                    [user.id]: score
                }
            };
            if (votedId) {
                updates.hohVotes = {
                    ...(prev.virtualGame!.hohVotes || {}),
                    [user.id]: votedId
                };
            }
            return {
                virtualGame: {
                    ...prev.virtualGame!,
                    ...updates
                }
            };
        });
    };

    const handleEndHohComp = () => {
        if (!isAdmin) return;
        
        let winnerId = activePlayers[0]?.id;
        let coWinnerId = activePlayers[1]?.id || null;
        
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
            coWinnerId = null;
        } else if (twist === 'co_hoh') {
            // Find top two scores
            const sortedPlayers = [...activePlayers]
                .filter(p => p.id !== vg.previousHohUserId || activePlayers.length <= 3)
                .sort((a, b) => {
                    const scoreA = vg.hohScores[a.id] ?? Infinity;
                    const scoreB = vg.hohScores[b.id] ?? Infinity;
                    return scoreA - scoreB;
                });
            
            winnerId = sortedPlayers[0]?.id;
            coWinnerId = sortedPlayers[1]?.id || null;
        } else {
            // Find lowest score (fastest reaction)
            let minScore = Infinity;
            
            for (const p of activePlayers) {
                // Cannot be HOH twice in a row (unless final 3)
                if (p.id === vg.previousHohUserId && activePlayers.length > 3) continue;

                const score = vg.hohScores[p.id];
                if (score !== undefined && score < minScore) {
                    minScore = score;
                    winnerId = p.id;
                }
            }

            // Fallback if no one played
            if (minScore === Infinity) {
                const eligible = activePlayers.filter(p => p.id !== vg.previousHohUserId || activePlayers.length <= 3);
                winnerId = eligible[Math.floor(Math.random() * eligible.length)]?.id;
            }
            coWinnerId = null;
        }

        const winner = allUsers.find(p => p.id === winnerId);
        const scoresLog = Object.entries(vg.hohScores || {})
            .map(([uid, score]) => {
                const p = allUsers.find(player => player.id === uid);
                return `${p?.username || uid}: ${formatScore(score, vg.hohCompType || 'trivia')}`;
            })
            .join(', ');

        const newLogEntry: GameLogEntry = {
            id: Math.random().toString(36).substring(2, 9),
            type: 'hoh',
            message: `${winner?.username || winnerId} won the HOH Competition! Scores: ${scoresLog}`,
            timestamp: Date.now()
        };

        onPatchState(prev => ({
            virtualGame: {
                ...prev.virtualGame!,
                hohUserId: winnerId,
                coHohUserId: coWinnerId,
                phase: 'nominations',
                gameLog: [...(prev.virtualGame!.gameLog || []), newLogEntry]
            }
        }));
    };

    const handleNominate = (nomineeIds: string[]) => {
        if (!isHoh && !isCoHoh && !isAdmin) return;
        
        let finalNoms = nomineeIds;
        
        if (twist === 'co_hoh') {
            finalNoms = [...vg.nomineeIds, ...nomineeIds];
            if (finalNoms.length < 2) {
                onPatchState(prev => ({
                    virtualGame: {
                        ...prev.virtualGame!,
                        nomineeIds: finalNoms,
                        finalNomineeIds: finalNoms
                    }
                }));
                return;
            }
        }

        if (twist === 'saboteur') {
            let sabNomineeId = vg.saboteurNomineeId;
            if (!sabNomineeId) {
                const eligible = activePlayers.filter(p => p.id !== vg.hohUserId && !finalNoms.includes(p.id) && !vg.safeUserIds?.includes(p.id));
                if (eligible.length > 0) {
                    sabNomineeId = eligible[Math.floor(Math.random() * eligible.length)].id;
                }
            }
            if (sabNomineeId && !finalNoms.includes(sabNomineeId)) {
                finalNoms = [...finalNoms, sabNomineeId];
            }
        }
        
        let vetoPlayers: string[] = [];
        if (twist === 'everyone_plays_veto') {
            vetoPlayers = activePlayers.map(p => p.id);
        } else {
            const eligibleVeto = activePlayers.filter(p => p.id !== vg.hohUserId && p.id !== vg.coHohUserId && !finalNoms.includes(p.id));
            const shuffled = [...eligibleVeto].sort(() => 0.5 - Math.random());
            const randomVetoPlayers = shuffled.slice(0, twist === 'co_hoh' ? 2 : 3).map(p => p.id);
            vetoPlayers = [vg.hohUserId!];
            if (vg.coHohUserId) vetoPlayers.push(vg.coHohUserId);
            vetoPlayers = [...vetoPlayers, ...finalNoms, ...randomVetoPlayers];
        }

        const nomineeNames = finalNoms.map(id => allUsers.find(u => u.id === id)?.username || id).join(' and ');
        const newLogEntry: GameLogEntry = {
            id: Math.random().toString(36).substring(2, 9),
            type: 'nomination',
            message: `${hohUser?.username || 'HOH'} has nominated ${nomineeNames} for eviction.`,
            timestamp: Date.now()
        };

        onPatchState(prev => ({
            virtualGame: {
                ...prev.virtualGame!,
                nomineeIds: finalNoms,
                finalNomineeIds: finalNoms,
                vetoPlayers,
                phase: twist === 'no_veto' ? 'eviction_voting' : 'veto_comp',
                gameLog: [...(prev.virtualGame!.gameLog || []), newLogEntry]
            }
        }));
    };

    const handleVetoScore = (score: number, votedId?: string) => {
        onPatchState(prev => {
            const updates: any = {
                vetoScores: {
                    ...prev.virtualGame!.vetoScores,
                    [user.id]: score
                }
            };
            if (votedId) {
                // We can reuse hohVotes for veto votes if needed, or add vetoVotes
                updates.hohVotes = {
                    ...(prev.virtualGame!.hohVotes || {}),
                    [user.id]: votedId
                };
            }
            return {
                virtualGame: {
                    ...prev.virtualGame!,
                    ...updates
                }
            };
        });
    };

    const handleEndVetoComp = () => {
        if (!isHoh && !isCoHoh && !isAdmin) return;
        
        let winnerId = vg.vetoPlayers[0];
        const compType = getCompType(vg.week, true, vg.vetoCompType);

        if (compType === 'anonymous_vote') {
            const voteCounts: Record<string, number> = {};
            if (vg.hohVotes) {
                Object.values(vg.hohVotes).forEach(votedId => {
                    voteCounts[votedId] = (voteCounts[votedId] || 0) + 1;
                });
            }
            
            let maxVotes = -1;
            
            for (const pid of vg.vetoPlayers) {
                const votes = voteCounts[pid] || 0;
                if (votes > maxVotes) {
                    maxVotes = votes;
                    winnerId = pid;
                }
            }

            if (maxVotes === -1) {
                winnerId = vg.vetoPlayers[Math.floor(Math.random() * vg.vetoPlayers.length)];
            }
        } else {
            // Find lowest score
            let minScore = Infinity;
            
            for (const pid of vg.vetoPlayers) {
                const score = vg.vetoScores[pid];
                if (score !== undefined && score < minScore) {
                    minScore = score;
                    winnerId = pid;
                }
            }

            // Fallback if no one played
            if (minScore === Infinity) {
                winnerId = vg.vetoPlayers[Math.floor(Math.random() * vg.vetoPlayers.length)];
            }
        }

        const winner = allUsers.find(p => p.id === winnerId);
        const scoresLog = Object.entries(vg.vetoScores || {})
            .map(([uid, score]) => {
                const p = allUsers.find(player => player.id === uid);
                return `${p?.username || uid}: ${formatScore(score, vg.vetoCompType || 'trivia')}`;
            })
            .join(', ');

        const newLogEntry: GameLogEntry = {
            id: Math.random().toString(36).substring(2, 9),
            type: 'veto',
            message: `${winner?.username || winnerId} won the Power of Veto! Scores: ${scoresLog}`,
            timestamp: Date.now()
        };

        onPatchState(prev => ({
            virtualGame: {
                ...prev.virtualGame!,
                vetoWinnerId: winnerId,
                phase: 'veto_ceremony',
                gameLog: [...(prev.virtualGame!.gameLog || []), newLogEntry]
            }
        }));
    };

    const handleVetoDecision = (useOnId: string | null, replacementId?: string) => {
        if (user.id !== vg.vetoWinnerId && !isAdmin) return;

        let finalNoms = [...vg.nomineeIds];
        if (useOnId && replacementId) {
            finalNoms = finalNoms.filter(id => id !== useOnId);
            finalNoms.push(replacementId);
        }

        const winner = allUsers.find(p => p.id === vg.vetoWinnerId);
        const saved = allUsers.find(p => p.id === useOnId);
        const replaced = allUsers.find(p => p.id === replacementId);
        
        let message = `${winner?.username || 'Veto Winner'} decided NOT to use the Power of Veto.`;
        if (useOnId) {
            message = `${winner?.username || 'Veto Winner'} used the Power of Veto on ${saved?.username || useOnId}. ${replaced?.username || replacementId} has been named the replacement nominee.`;
        }

        const newLogEntry: GameLogEntry = {
            id: Math.random().toString(36).substring(2, 9),
            type: 'veto',
            message,
            timestamp: Date.now()
        };

        onPatchState(prev => ({
            virtualGame: {
                ...prev.virtualGame!,
                vetoUsedOnId: useOnId,
                replacementNomineeId: replacementId || null,
                finalNomineeIds: useOnId && replacementId ? finalNoms : vg.nomineeIds,
                phase: useOnId ? 'hoh_replacement_nomination' : 'eviction_voting',
                gameLog: [...(prev.virtualGame!.gameLog || []), newLogEntry]
            }
        }));
    };

    const handleVote = (nomineeId: string) => {
        if ((isHoh || isCoHoh) && !isAdmin) return; // HOH only votes in a tie
        
        onPatchState(prev => ({
            virtualGame: {
                ...prev.virtualGame!,
                votes: {
                    ...prev.virtualGame!.votes,
                    [user.id]: nomineeId
                }
            }
        }));
    };

    const handlePlea = (plea: string) => {
        onPatchState(prev => ({
            virtualGame: {
                ...prev.virtualGame!,
                pleas: {
                    ...(prev.virtualGame!.pleas || {}),
                    [user.id]: plea
                }
            }
        }));
    };

    const handleJuryVote = (finalistId: string) => {
        const totalPlayers = vg.activePlayers?.length || 16;
        const preJurySize = Math.max(0, totalPlayers - 11);
        const juryIds = vg.evictedUserIds.slice(preJurySize);
        if (!juryIds.includes(user.id) && !isAdmin) return;
        
        onPatchState(prev => ({
            virtualGame: {
                ...prev.virtualGame!,
                juryVotes: {
                    ...(prev.virtualGame!.juryVotes || {}),
                    [user.id]: finalistId
                }
            }
        }));
    };

    const handleTallyJuryVotes = () => {
        if (!isAdmin) return;

        onPatchState(prev => ({
            virtualGame: {
                ...prev.virtualGame!,
                phase: 'finale'
            }
        }));
    };

    const handleTallyVotes = () => {
        if (!isHoh && !isCoHoh && !isAdmin) return;

        const isDouble = twist === 'double_eviction';
        const voteCounts: Record<string, number> = {};
        vg.finalNomineeIds.forEach(id => voteCounts[id] = 0);
        
        Object.values(vg.votes).forEach(votedId => {
            if (voteCounts[votedId] !== undefined) {
                voteCounts[votedId]++;
            }
        });

        const sortedVotes = Object.entries(voteCounts).sort((a, b) => b[1] - a[1]);
        
        let evictedSoFar: string[] = [];
        let tiedIds: string[] = [];
        let needsTieBreak = false;

        if (isDouble) {
            // Case 1: Tie for 1st (e.g. 3, 3, 3) -> HOH picks 2 from 3
            if (sortedVotes[0][1] === sortedVotes[1][1] && sortedVotes[1][1] === (sortedVotes[2]?.[1] || -1)) {
                needsTieBreak = true;
                const topVotes = sortedVotes[0][1];
                tiedIds = sortedVotes.filter(v => v[1] === topVotes).map(v => v[0]);
            }
            // Case 2: 1st is clear, tie for 2nd (e.g. 4, 2, 2) -> 1st is evicted, HOH picks 1 from tied 2nds
            else if (sortedVotes.length > 2 && sortedVotes[1][1] === sortedVotes[2][1]) {
                evictedSoFar = [sortedVotes[0][0]];
                needsTieBreak = true;
                const secondVotes = sortedVotes[1][1];
                tiedIds = sortedVotes.filter(v => v[1] === secondVotes).map(v => v[0]);
            }
            // No tie affecting eviction
            else {
                evictedSoFar = sortedVotes.slice(0, 2).map(v => v[0]);
            }
        } else {
            // Single eviction tie for 1st
            if (sortedVotes.length > 1 && sortedVotes[0][1] === sortedVotes[1][1]) {
                needsTieBreak = true;
                const topVotes = sortedVotes[0][1];
                tiedIds = sortedVotes.filter(v => v[1] === topVotes).map(v => v[0]);
            } else {
                evictedSoFar = [sortedVotes[0][0]];
            }
        }

        const evictedNames = evictedSoFar.map(id => allUsers.find(u => u.id === id)?.username || id).join(' and ');
        const newLogEntry: GameLogEntry = {
            id: Math.random().toString(36).substring(2, 9),
            type: 'eviction',
            message: `${evictedNames} ${evictedSoFar.length > 1 ? 'have' : 'has'} been evicted from the Big Brother house!`,
            timestamp: Date.now()
        };

        if (needsTieBreak) {
            const countNeeded = isDouble ? 2 - evictedSoFar.length : 1;
            onPatchState(prev => ({
                virtualGame: {
                    ...prev.virtualGame!,
                    phase: 'tie_break',
                    tiedNomineeIds: tiedIds,
                    tieBreakCount: countNeeded,
                    evictedUserIds: [...(prev.virtualGame!.evictedUserIds || []), ...evictedSoFar],
                    gameLog: [...(prev.virtualGame!.gameLog || []), newLogEntry]
                }
            }));
        } else {
            onPatchState(prev => ({
                virtualGame: {
                    ...prev.virtualGame!,
                    evictedUserIds: [...(prev.virtualGame!.evictedUserIds || []), ...evictedSoFar],
                    phase: 'evicted',
                    gameLog: [...(prev.virtualGame!.gameLog || []), newLogEntry]
                }
            }));
        }
    };

    const handleTieBreak = (evictedIds: string[]) => {
        if (!isHoh && !isCoHoh && !isAdmin) return;

        const evictedNames = evictedIds.map(id => allUsers.find(u => u.id === id)?.username || id).join(' and ');
        const newLogEntry: GameLogEntry = {
            id: Math.random().toString(36).substring(2, 9),
            type: 'eviction',
            message: `${evictedNames} ${evictedIds.length > 1 ? 'have' : 'has'} been evicted from the Big Brother house after a tie-break!`,
            timestamp: Date.now()
        };

        onPatchState(prev => ({
            virtualGame: {
                ...prev.virtualGame!,
                evictedUserIds: [...(prev.virtualGame!.evictedUserIds || []), ...evictedIds],
                phase: 'evicted',
                gameLog: [...(prev.virtualGame!.gameLog || []), newLogEntry]
            }
        }));
    };

    if (!isMobile && user.role !== 'admin') {
        return (
            <div className="fixed inset-0 z-[9999] bg-[#FFD166] flex items-center justify-center p-6 text-center">
                <div className="absolute inset-0 halftone-pattern opacity-10 pointer-events-none"></div>
                <motion.div 
                    initial={{ scale: 0.9, rotate: -3 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="max-w-md space-y-8 bg-white border-[8px] border-[#1a1a1a] p-10 shadow-[20px_20px_0_#1a1a1a] relative z-10"
                >
                    <div className="w-24 h-24 bg-[#E84855] border-[6px] border-[#1a1a1a] shadow-[8px_8px_0_#1a1a1a] flex items-center justify-center mx-auto transform -rotate-12">
                        <Smartphone size={56} className="text-white" strokeWidth={3} />
                    </div>
                    <div className="space-y-4">
                        <h2 className="text-4xl font-black text-[#1a1a1a] uppercase tracking-tighter leading-none italic" style={{ textShadow: "4px 4px 0 #00E5FF" }}>Mobile Only<br/>Experience</h2>
                        <p className="text-[#1a1a1a] font-bold uppercase text-sm leading-relaxed bg-[#06D6A0] p-4 border-4 border-[#1a1a1a] transform rotate-1">
                            The <span className="underline decoration-4">Battle Arena</span> is a high-intensity, mobile-optimized experience. Please switch to a mobile device!
                        </p>
                    </div>
                    <div className="pt-4">
                        <button 
                            onClick={onClose}
                            className="w-full bg-[#1a1a1a] text-white font-black uppercase tracking-widest py-4 border-4 border-[#1a1a1a] shadow-[8px_8px_0_#FF006E] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[6px_6px_0_#FF006E] transition-all"
                        >
                            Exit to Main App
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    if (isSpectator && vg.week <= 1 && !wantsToSpectate) {
        return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#00E5FF]">
                <div className="absolute inset-0 halftone-pattern opacity-10 pointer-events-none"></div>
                <motion.div 
                    initial={{ scale: 0.9, y: 30 }}
                    animate={{ scale: 1, y: 0 }}
                    className="bg-white border-[8px] border-[#1a1a1a] p-10 max-w-md w-full text-center shadow-[20px_20px_0_#1a1a1a] relative z-10"
                >
                    <div className="absolute -top-6 -left-6 bg-[#FFD166] border-4 border-[#1a1a1a] p-2 transform rotate-12 shadow-[4px_4px_0_#1a1a1a]">
                        <Activity className="text-[#1a1a1a]" size={32} strokeWidth={4} />
                    </div>
                    
                    <h2 className="text-4xl font-black text-[#1a1a1a] uppercase tracking-tighter mb-4 italic" style={{ textShadow: "4px 4px 0 #FF006E" }}>Battle Arena</h2>
                    <p className="text-[#1a1a1a] mb-10 text-xs font-black uppercase tracking-widest leading-loose bg-[#f2efe6] p-4 border-4 border-[#1a1a1a]">Join the Virtual Big Cocos game to compete in competitions, form alliances, and vote to evict.</p>
                    
                    {isPending ? (
                        <div className="w-full bg-[#06D6A0] border-[6px] border-[#1a1a1a] text-[#1a1a1a] font-black uppercase tracking-widest py-6 shadow-[8px_8px_0_#1a1a1a] transform -rotate-1">
                            Waiting for Approval...
                        </div>
                    ) : (
                        <motion.button 
                            whileHover={{ scale: 1.05, rotate: 1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleRequestToJoin}
                            className="w-full bg-[#FF006E] text-white font-black uppercase tracking-widest py-6 border-[6px] border-[#1a1a1a] shadow-[10px_10px_0_#1a1a1a] hover:bg-[#ff3389] transition-all text-xl"
                        >
                            Request to Join
                        </motion.button>
                    )}
                    
                    <div className="flex gap-4 mt-8">
                        <button 
                            onClick={() => setWantsToSpectate(true)}
                            className="flex-1 bg-[#FFD166] text-[#1a1a1a] border-4 border-[#1a1a1a] font-black uppercase tracking-widest py-3 shadow-[4px_4px_0_#1a1a1a] hover:translate-x-[2px] hover:translate-y-[2px] transition-all text-xs"
                        >
                            Spectate
                        </button>
                        <button 
                            onClick={onClose}
                            className="flex-1 bg-zinc-200 text-[#1a1a1a] border-4 border-[#1a1a1a] font-black uppercase tracking-widest py-3 shadow-[4px_4px_0_#1a1a1a] hover:translate-x-[2px] hover:translate-y-[2px] transition-all text-xs"
                        >
                            Exit
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[60] bg-[#f2efe6] flex flex-col overflow-hidden font-sans">
            {/* Dynamic Halftone Pattern */}
            <div className="absolute inset-0 pointer-events-none opacity-15 mix-blend-multiply" style={{ backgroundImage: "radial-gradient(circle, #1a1a1a 1.5px, transparent 1.5px)", backgroundSize: "16px 16px" }}></div>
            
            {/* HEADER / STATUS BAR */}
            <LiveStatusBar 
                phase={vg.phase}
                week={vg.week}
                competitionActive={vg.phase === 'hoh_comp' || vg.phase === 'veto_comp'}
                compName={vg.phase === 'hoh_comp' ? 'HOH Competition' : 'POV Competition'}
                progress={55} // Mock progress
                timeLeft={countdownText}
                onJoin={() => {
                    if (!isPlayer && !isAdmin) {
                        handleRequestToJoin();
                    } else {
                        setShowMiniGames(true);
                    }
                }}
                onExit={onClose}
                isPlayer={isPlayer || isAdmin}
                isPending={isPending}
                isAdmin={isAdmin}
                onTimerClick={() => setIsEditingArenaTimer(true)}
            />

            {/* TIMER EDIT MODAL */}
            {isEditingArenaTimer && isAdmin && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-[#FFD166] border-[6px] border-[#1a1a1a] p-8 max-w-md w-full shadow-[12px_12px_0_#1a1a1a] transform -rotate-1"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <Clock className="text-[#1a1a1a]" size={28} strokeWidth={4} />
                            <h3 className="text-2xl font-black text-[#1a1a1a] uppercase tracking-tighter">Set Arena Timer</h3>
                        </div>
                        <CountdownTimer 
                            targetDate={gameState.arenaCountdownTarget}
                            label={gameState.arenaCountdownLabel || 'ARENA COUNTDOWN'}
                            isAdmin={true}
                            onUpdate={(target, label) => {
                                onPatchState({ arenaCountdownTarget: target, arenaCountdownLabel: label });
                                setIsEditingArenaTimer(false);
                            }}
                        />
                        <button 
                            onClick={() => setIsEditingArenaTimer(false)}
                            className="mt-6 w-full bg-[#E84855] text-[#Fdfbf7] py-3 border-4 border-[#1a1a1a] font-black uppercase tracking-widest shadow-[4px_4px_0_#1a1a1a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#1a1a1a] transition-all"
                        >
                            Cancel
                        </button>
                    </motion.div>
                </div>
            )}

            {/* MAIN COMMAND CENTER SCROLL AREA */}
            <div className={`flex-1 ${activeTab === 'chat' ? 'overflow-hidden' : 'overflow-y-auto'} custom-scrollbar pb-24`}>
                {activeTab === 'chat' ? (
                    <BattleArenaChat 
                        vg={vg}
                        user={user}
                        activePlayers={activePlayers}
                        allUsers={allUsers}
                        onPatchState={onPatchState}
                        isSpectator={isSpectator}
                        forcedTab={chatSubTab}
                        onTabChange={setChatSubTab}
                        socket={socket}
                    />
                ) : activeTab === 'comps' ? (
                    <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
                        <section id="arena" className="space-y-6 relative z-10">
                            <div className="flex items-center justify-between">
                                <div className="inline-block bg-[#FFD166] border-[4px] border-[#1a1a1a] shadow-[6px_6px_0_#1a1a1a] p-2 transform -rotate-2">
                                    <h2 className="text-[#1a1a1a] text-sm md:text-base font-black uppercase tracking-[0.2em] flex items-center gap-3 m-0 leading-none">
                                        <div className="w-3 h-3 border-2 border-[#1a1a1a] bg-[#E84855] animate-ping relative">
                                            <div className="absolute inset-0 bg-[#E84855]"></div>
                                        </div>
                                        ACTIVE ARENA
                                    </h2>
                                </div>
                                {isAdmin && (
                                    <div className="flex gap-2 relative z-20">
                                        <select 
                                            className="bg-[#00E5FF] border-[4px] border-[#1a1a1a] text-[#1a1a1a] text-xs font-black uppercase tracking-wider px-3 py-2 shadow-[4px_4px_0_#1a1a1a] focus:outline-none focus:translate-y-[2px] focus:translate-x-[2px] focus:shadow-[2px_2px_0_#1a1a1a] transition-all cursor-pointer"
                                            value={vg.phase}
                                            onChange={(e) => onPatchState((prev: any) => ({ virtualGame: { ...prev.virtualGame, phase: e.target.value } }))}
                                        >
                                            <option value="hoh_comp">HOH Comp</option>
                                            <option value="nominations">Nominations</option>
                                            <option value="veto_comp">Veto Comp</option>
                                            <option value="veto_ceremony">Veto Ceremony</option>
                                            <option value="eviction_vote">Eviction Vote</option>
                                            <option value="tie_break">Tie Break</option>
                                            <option value="jury">Jury</option>
                                            <option value="winner">Winner</option>
                                        </select>
                                    </div>
                                )}
                            </div>

                            <div className="bg-[#f2efe6] border-[6px] border-[#1a1a1a] shadow-[12px_12px_0_#1a1a1a] p-4 sm:p-8 relative overflow-hidden group transform hover:-translate-y-1 transition-transform duration-300">
                                {/* Decorative geometric elements */}
                                <div className="absolute -right-8 -top-8 w-32 h-32 bg-[#00E5FF] border-[4px] border-[#1a1a1a] rounded-full group-hover:scale-110 group-hover:-rotate-12 transition-transform duration-700" />
                                <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-[#FFD166] border-[4px] border-[#1a1a1a] group-hover:scale-110 group-hover:rotate-12 transition-transform duration-700 -rotate-3" />
                                
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={vg.phase}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.3 }}
                                        className="relative z-10"
                                    >
                                        {/* Phase Specific UI */}
                                        <SaboteurDashboard 
                                            vg={vg} 
                                            activePlayers={activePlayers} 
                                            userId={user.id} 
                                            isAdmin={isAdmin}
                                            onPatchState={onPatchState} 
                                        />

                                        {vg.twistDescription && (
                                            <div className="mb-6 bg-[#00E5FF]/20 border-4 border-[#1a1a1a] p-4 shadow-[4px_4px_0_#1a1a1a] relative overflow-hidden">
                                                <div className="absolute top-0 right-0 p-1 bg-[#1a1a1a] text-[#Fdfbf7]">
                                                    <Zap size={14} className="animate-pulse" />
                                                </div>
                                                <h4 className="text-[10px] font-black uppercase tracking-widest text-[#1a1a1a] mb-1 opacity-60">Twist intel</h4>
                                                <p className="text-xs md:text-sm text-[#1a1a1a] font-bold italic">"{vg.twistDescription}"</p>
                                            </div>
                                        )}

                                        {vg.phase === 'hoh_comp' && (
                                            <HohCompPhase 
                                                vg={vg} 
                                                activePlayers={activePlayers} 
                                                userId={user.id} 
                                                isAdmin={isAdmin} 
                                                onPlay={handleHohScore} 
                                                onEnd={handleEndHohComp}
                                                gameState={gameState}
                                                onPatchState={onPatchState}
                                            />
                                        )}
                                        {vg.phase === 'nominations' && (
                                            <NominationsPhase 
                                                vg={vg} 
                                                activePlayers={activePlayers} 
                                                isHoh={isHoh || isCoHoh} 
                                                isAdmin={isAdmin} 
                                                onNominate={handleNominate}
                                                twist={vg.twist}
                                                user={user}
                                                onAddPoints={onAddPoints}
                                                onPatchState={onPatchState}
                                            />
                                        )}
                                        {vg.phase === 'veto_comp' && (
                                            <VetoCompPhase 
                                                vg={vg} 
                                                activePlayers={activePlayers} 
                                                userId={user.id} 
                                                isHoh={isHoh || isCoHoh} 
                                                isAdmin={isAdmin} 
                                                onPlay={handleVetoScore} 
                                                onEnd={handleEndVetoComp} 
                                            />
                                        )}
                                        {vg.phase === 'veto_ceremony' && (
                                            <VetoCeremonyPhase 
                                                vg={vg} 
                                                activePlayers={activePlayers} 
                                                userId={user.id} 
                                                isAdmin={isAdmin} 
                                                onDecide={handleVetoDecision}
                                                twist={vg.twist}
                                                onAddPoints={onAddPoints}
                                                onPatchState={onPatchState}
                                            />
                                        )}
                                        {vg.phase === 'eviction_voting' && (
                                            <EvictionVotingPhase 
                                                vg={vg} 
                                                activePlayers={activePlayers} 
                                                userId={user.id} 
                                                isHoh={isHoh || isCoHoh} 
                                                isAdmin={isAdmin} 
                                                onVote={handleVote} 
                                                onPlea={handlePlea} 
                                                onTally={handleTallyVotes}
                                                twist={vg.twist}
                                                onPatchState={onPatchState}
                                            />
                                        )}
                                        {vg.phase === 'tie_break' && (
                                            <TieBreakPhase 
                                                vg={vg} 
                                                activePlayers={activePlayers} 
                                                userId={user.id} 
                                                isHoh={isHoh || isCoHoh} 
                                                isAdmin={isAdmin} 
                                                onTieBreak={handleTieBreak} 
                                            />
                                        )}
                                        {vg.phase === 'jury_voting' && (
                                            <JuryVotingPhase 
                                                vg={vg} 
                                                activePlayers={activePlayers} 
                                                userId={user.id} 
                                                isAdmin={isAdmin} 
                                                onVote={handleJuryVote} 
                                                onTally={handleTallyJuryVotes} 
                                            />
                                        )}
                                        {vg.phase === 'finale' && (
                                            <FinalePhase 
                                                vg={vg} 
                                                activePlayers={activePlayers} 
                                                onReset={handleResetArena} 
                                                isAdmin={isAdmin} 
                                            />
                                        )}
                                        {vg.phase === 'evicted' && (
                                            <div className="text-center py-16 space-y-8 bg-[#E84855] border-[6px] border-[#1a1a1a] shadow-[8px_8px_0_#1a1a1a] relative overflow-hidden">
                                                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle, #1a1a1a 2px, transparent 2px)", backgroundSize: "16px 16px" }}></div>
                                                <div className="w-24 h-24 bg-[#1a1a1a] flex items-center justify-center mx-auto border-4 border-[#1a1a1a] transform -rotate-6 shadow-[6px_6px_0_#FFD166] relative z-10">
                                                    <Skull className="text-[#Fdfbf7]" size={56} />
                                                </div>
                                                <div className="relative z-10 bg-[#Fdfbf7] border-y-4 border-[#1a1a1a] py-6 transform rotate-2">
                                                    <h3 className="text-3xl md:text-5xl font-black text-[#1a1a1a] uppercase tracking-tighter" style={{ textShadow: "4px 4px 0 #00E5FF" }}>Eviction Complete</h3>
                                                    <p className="text-[#1a1a1a] font-black uppercase text-sm md:text-base mt-2 tracking-widest bg-[#FFD166] inline-block px-4 py-1 border-2 border-[#1a1a1a]">The house has spoken</p>
                                                </div>
                                                {isAdmin && (
                                                    <button 
                                                        onClick={() => onPatchState((prev: any) => ({ virtualGame: { ...prev.virtualGame, phase: 'hoh_comp' } }))}
                                                        className="relative z-10 bg-[#06D6A0] border-[4px] border-[#1a1a1a] text-[#1a1a1a] font-black uppercase tracking-widest px-8 py-4 shadow-[6px_6px_0_#1a1a1a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_#1a1a1a] transition-all transform -rotate-1 mt-6"
                                                    >
                                                        Start New Week
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                        {vg.phase === 'hoh_replacement_nomination' && (
                                            <HohReplacementPhase 
                                                vg={vg} 
                                                activePlayers={activePlayers} 
                                                userId={user.id} 
                                                isAdmin={isAdmin} 
                                                onDecide={handleVetoDecision}
                                                onPatchState={onPatchState}
                                            />
                                        )}
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        </section>
                    </div>
                ) : activeTab === 'house' ? (
                    <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
                        {/* 5. ACTIVE PLAYERS (HOUSE ROSTER) */}
                        <section className="space-y-6 relative z-10">
                            <div className="inline-block bg-[#00E5FF] border-[4px] border-[#1a1a1a] shadow-[6px_6px_0_#1a1a1a] p-2 transform rotate-1">
                                <h2 className="text-[#1a1a1a] text-sm md:text-base font-black uppercase tracking-[0.2em] flex items-center gap-3 m-0 leading-none">
                                    <Users size={20} className="text-[#1a1a1a] stroke-[3]" />
                                    HOUSE ROSTER
                                </h2>
                            </div>
                            <div className="bg-[#f2efe6] border-[6px] border-[#1a1a1a] p-6 shadow-[8px_8px_0_#1a1a1a] transform -rotate-1">
                                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-4">
                                    {activePlayers.map(player => (
                                        <div key={player.id} className="flex flex-col items-center gap-3 group relative transform transition-transform hover:-translate-y-2">
                                            <div className="relative">
                                                <div className="absolute inset-0 bg-[#FFD166] border-2 border-[#1a1a1a] transform rotate-6 translate-x-1 translate-y-1 shadow-[2px_2px_0_#1a1a1a]"></div>
                                                <AvatarDisplay user={player} className="w-16 h-16 rounded-none border-[3px] border-[#1a1a1a] relative z-10 object-cover grayscale group-hover:grayscale-0 transition-all" />
                                                {player.id === vg.hohUserId && (
                                                    <div className="absolute -top-3 -right-3 z-20 bg-[#06D6A0] text-[#1a1a1a] p-1.5 rounded-none border-[3px] border-[#1a1a1a] transform rotate-12 shadow-[2px_2px_0_#1a1a1a]">
                                                        <Crown size={16} strokeWidth={3} />
                                                    </div>
                                                )}
                                            </div>
                                            <span className="text-[10px] sm:text-xs text-[#Fdfbf7] bg-[#1a1a1a] px-2 py-1 font-black uppercase tracking-widest truncate w-full text-center border-2 border-[#1a1a1a] shadow-[2px_2px_0_#00E5FF] transform -rotate-2">{player.username}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>
                    </div>
                ) : (
                    <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
                        {/* 1. HOUSE STATUS (MEMORY WALL) */}
                        <MemoryWall 
                            hohUser={hohUser}
                            nominees={nominees}
                            vetoUser={vetoHolder}
                        />

                        {/* 2. UPCOMING EVENTS CAROUSEL */}
                        <UpcomingEventsCarousel events={events} />

                        {/* 4. PERSONAL PROGRESSION (MY STATS) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <MyStats 
                                hohWins={user.stats?.hohWins || 0}
                                povWins={user.stats?.povWins || 0}
                                nominations={user.stats?.nominations || 0}
                                votesCast={user.stats?.votesCast || 0}
                            />
                            
                            {/* ACTIVITY LOG PREVIEW */}
                            <div className="bg-[#E84855] border-[6px] border-[#1a1a1a] p-6 shadow-[8px_8px_0_#1a1a1a] transform rotate-1 hover:rotate-0 transition-all relative overflow-hidden">
                                <div className="absolute inset-0 opacity-15 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, #1a1a1a 1.5px, transparent 1.5px)", backgroundSize: "12px 12px" }}></div>
                                <div className="inline-block bg-[#Fdfbf7] border-4 border-[#1a1a1a] shadow-[4px_4px_0_#1a1a1a] px-3 py-1 mb-6 transform -rotate-2 relative z-10">
                                    <h2 className="text-[#1a1a1a] text-xs sm:text-sm font-black uppercase tracking-[0.2em] flex items-center gap-2 m-0 leading-none">
                                        <Activity size={18} className="text-[#1a1a1a] stroke-[3]" />
                                        RECENT MOVES
                                    </h2>
                                </div>
                                <div className="relative z-10 bg-[#f2efe6] border-[4px] border-[#1a1a1a] p-4 shadow-[inset_4px_4px_0_rgba(0,0,0,0.1)]">
                                    <ActivityLog logs={logs} />
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* HOUSE CHAT OVERLAY */}
            {activeTab !== 'chat' && (
                <HouseChatOverlay 
                    messages={chatMessages}
                    onSendMessage={handleSendMessage}
                    currentUser={user}
                />
            )}

            {/* BOTTOM NAVIGATION (MOBILE) */}
            <nav className="fixed bottom-0 left-0 right-0 h-16 bg-[#Fdfbf7] border-t-4 border-[#1a1a1a] shadow-[0_-4px_0_#1a1a1a] flex items-center justify-around px-2 pb-safe z-50">
                <button 
                    onClick={() => setActiveTab('arena')}
                    className={`flex flex-col items-center p-2 transition-transform border-[3px] border-transparent ${activeTab === 'arena' ? 'bg-[#FFD166] border-[#1a1a1a] shadow-[2px_2px_0_#1a1a1a] transform -translate-y-1 rotate-2' : 'hover:bg-[#e5e7eb] hover:border-[#1a1a1a]'}`}
                >
                    <LayoutDashboard size={20} className="text-[#1a1a1a] stroke-[3]" />
                    <span className="text-[10px] font-sans font-black uppercase tracking-widest text-[#1a1a1a] mt-1">Arena</span>
                </button>
                <button 
                    onClick={() => setActiveTab('comps')}
                    className={`flex flex-col items-center p-2 transition-transform border-[3px] border-transparent ${activeTab === 'comps' ? 'bg-[#00E5FF] border-[#1a1a1a] shadow-[2px_2px_0_#1a1a1a] transform -translate-y-1 -rotate-2' : 'hover:bg-[#e5e7eb] hover:border-[#1a1a1a]'}`}
                >
                    <Swords size={20} className="text-[#1a1a1a] stroke-[3]" />
                    <span className="text-[10px] font-sans font-black uppercase tracking-widest text-[#1a1a1a] mt-1">Comps</span>
                </button>
                <button 
                    onClick={() => setActiveTab('house')}
                    className={`flex flex-col items-center p-2 transition-transform border-[3px] border-transparent ${activeTab === 'house' ? 'bg-[#06D6A0] border-[#1a1a1a] shadow-[2px_2px_0_#1a1a1a] transform -translate-y-1 rotate-2' : 'hover:bg-[#e5e7eb] hover:border-[#1a1a1a]'}`}
                >
                    <Users size={20} className="text-[#1a1a1a] stroke-[3]" />
                    <span className="text-[10px] font-sans font-black uppercase tracking-widest text-[#1a1a1a] mt-1">House</span>
                </button>
                <button 
                    onClick={() => setActiveTab('chat')}
                    className={`flex flex-col items-center p-2 transition-transform border-[3px] border-transparent ${activeTab === 'chat' ? 'bg-[#E84855] border-[#1a1a1a] shadow-[2px_2px_0_#1a1a1a] transform -translate-y-1 -rotate-2 text-[#Fdfbf7]' : 'hover:bg-[#e5e7eb] hover:border-[#1a1a1a]'}`}
                >
                    <MessageSquare size={20} className={activeTab === 'chat' ? "text-[#Fdfbf7] stroke-[3]" : "text-[#1a1a1a] stroke-[3]"} />
                    <span className={`text-[10px] font-sans font-black uppercase tracking-widest mt-1 ${activeTab === 'chat' ? 'text-[#Fdfbf7]' : 'text-[#1a1a1a]'}`}>Chat</span>
                </button>
                {!isPlayer && !isPending && !isAdmin && (
                    <button 
                        onClick={handleRequestToJoin}
                        className="flex flex-col items-center p-2 transition-transform animate-pulse border-[3px] border-transparent hover:bg-[#e5e7eb] hover:border-[#1a1a1a]"
                    >
                        <UserPlus size={20} className="text-[#FFD166] stroke-[3] drop-shadow-[1px_1px_0_#1a1a1a]" />
                        <span className="text-[10px] font-sans font-black uppercase tracking-widest text-[#1a1a1a] mt-1">Join</span>
                    </button>
                )}
                <button className="flex flex-col items-center p-2 transition-transform border-[3px] border-transparent hover:bg-[#e5e7eb] hover:border-[#1a1a1a]">
                    <Trophy size={20} className="text-[#1a1a1a] stroke-[3]" />
                    <span className="text-[10px] font-sans font-black uppercase tracking-widest text-[#1a1a1a] mt-1">Ranks</span>
                </button>
            </nav>

            {/* MODALS & OVERLAYS */}
            {showSecretMission && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#1a1a1a]/80 backdrop-blur-sm">
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-[#00E5FF] border-[6px] border-[#1a1a1a] p-8 max-w-md w-full shadow-[12px_12px_0_#FFD166] transform rotate-1"
                    >
                        <div className="flex items-center gap-4 mb-6 relative">
                            <div className="absolute inset-0 bg-[#E84855] border-4 border-[#1a1a1a] transform -rotate-3 -z-10 translate-x-1 translate-y-1"></div>
                            <div className="bg-[#1a1a1a] p-3 border-2 border-[#1a1a1a] shadow-[4px_4px_0_#FFD166]">
                                <Zap className="text-[#00E5FF] fill-current" size={32} />
                            </div>
                            <div className="bg-[#Fdfbf7] p-2 border-4 border-[#1a1a1a] flex-1 transform -rotate-1 shadow-[4px_4px_0_#1a1a1a]">
                                <h3 className="text-[#1a1a1a] font-black uppercase tracking-widest text-xl m-0 leading-none">Secret Mission</h3>
                                <p className="text-[#E84855] text-[10px] font-black uppercase tracking-widest mt-1">Immediate Action Required</p>
                            </div>
                        </div>

                        <div className="bg-[#Fdfbf7] border-4 border-[#1a1a1a] p-6 mb-8 shadow-[inset_4px_4px_0_rgba(0,0,0,0.1)] relative">
                             <div className="absolute top-2 right-2 flex gap-1">
                                 <div className="w-2 h-2 rounded-full border border-[#1a1a1a] bg-[#E84855]"></div>
                                 <div className="w-2 h-2 rounded-full border border-[#1a1a1a] bg-[#FFD166]"></div>
                             </div>
                            <p className="text-[#1a1a1a] font-bold leading-relaxed text-lg uppercase tracking-wide">
                                {vg.secretMission?.description}
                            </p>
                        </div>

                        <div className="flex flex-col gap-3">
                            {isAdmin ? (
                                <div className="flex gap-3">
                                    <button 
                                        onClick={() => onPatchState((prev: any) => ({ virtualGame: { ...prev.virtualGame, secretMission: { ...prev.virtualGame.secretMission, completed: true } } }))}
                                        className="flex-1 bg-[#06D6A0] text-[#1a1a1a] font-black border-4 border-[#1a1a1a] uppercase tracking-widest py-3 shadow-[4px_4px_0_#1a1a1a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#1a1a1a] active:shadow-none active:translate-x-[4px] active:translate-y-[4px] transition-all transform rotate-1"
                                    >
                                        Verify Success
                                    </button>
                                    <button 
                                        onClick={() => setShowSecretMission(false)}
                                        className="bg-[#E84855] text-[#Fdfbf7] border-4 border-[#1a1a1a] font-black uppercase tracking-widest px-6 shadow-[4px_4px_0_#1a1a1a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#1a1a1a] active:shadow-none active:translate-x-[4px] active:translate-y-[4px] transition-all transform -rotate-1"
                                    >
                                        Close
                                    </button>
                                </div>
                            ) : (
                                <button 
                                    onClick={() => setShowSecretMission(false)}
                                    className="w-full bg-[#1a1a1a] text-[#Fdfbf7] font-black border-4 border-[#1a1a1a] uppercase tracking-widest py-3 hover:text-[#00E5FF] shadow-[6px_6px_0_#E84855] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_#E84855] active:shadow-none active:translate-x-[6px] active:translate-y-[6px] transition-all transform -rotate-1"
                                >
                                    Understood
                                </button>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

// Sub-components for phases

// Sub-components for phases
const SaboteurHouseguestCard = ({ 
    player, 
    isSelected, 
    isDisabled, 
    onClick,
    icon: Icon
}: { 
    player: UserProfile, 
    isSelected: boolean, 
    isDisabled: boolean, 
    onClick: () => void,
    icon: any
}) => (
    <motion.button
        whileHover={!isDisabled ? { scale: 1.05, rotate: isSelected ? 0 : 2 } : {}}
        whileTap={!isDisabled ? { scale: 0.95 } : {}}
        onClick={onClick}
        disabled={isDisabled}
        className={`relative group flex flex-col items-center p-3 rounded-2xl border-[4px] transition-all duration-300 ${
            isSelected 
                ? 'bg-[#FF006E] border-black shadow-[4px_4px_0_black]' 
                : 'bg-white border-black hover:bg-zinc-50 text-black hover:shadow-[4px_4px_0_black]'
        } ${isDisabled && !isSelected ? 'opacity-30 grayscale cursor-not-allowed' : ''}`}
    >
        <div className="relative w-16 h-16 mb-2">
            <AvatarDisplay 
                user={player} 
                className={`w-full h-full rounded-xl border-[3px] ${isSelected ? 'border-white' : 'border-black'}`}
            />
            {isSelected && (
                <div className="absolute -top-3 -right-3 bg-[#FFD166] text-black w-7 h-7 flex items-center justify-center rounded-full shadow-[2px_2px_0_black] border-[3px] border-black animate-bounce">
                    <Icon size={14} strokeWidth={4} />
                </div>
            )}
        </div>
        <span className={`text-[10px] font-black uppercase tracking-widest text-center truncate w-full ${isSelected ? 'text-white' : 'text-black'}`}>
            {player.username}
        </span>
    </motion.button>
);

const SaboteurDashboard = ({ 
    vg, 
    activePlayers, 
    userId, 
    isAdmin,
    onPatchState 
}: { 
    vg: VirtualGame, 
    activePlayers: UserProfile[], 
    userId: string, 
    isAdmin: boolean,
    onPatchState: any 
}) => {
    const isSaboteur = userId === vg.saboteurId;
    const saboteurUser = activePlayers.find(p => p.id === vg.saboteurId);
    
    if (!isSaboteur && !isAdmin) return null;

    const handleSabotageHoh = (targetId: string) => {
        onPatchState((prev: GameState) => ({
            virtualGame: {
                ...prev.virtualGame!,
                sabotagedHohPlayerId: targetId
            }
        }));
    };

    const handleSaboteurNominee = (targetId: string) => {
        onPatchState((prev: GameState) => ({
            virtualGame: {
                ...prev.virtualGame!,
                saboteurNomineeId: targetId
            }
        }));
    };

    return (
        <div className="space-y-6 relative z-10 w-full max-w-4xl mx-auto mb-12">
            <div className="bg-[#FF006E] border-[8px] border-black p-6 rounded-3xl shadow-[12px_12px_0_#1a1a1a] relative overflow-hidden transform rotate-1 mb-8">
                <div className="absolute inset-0 halftone-pattern opacity-20 pointer-events-none mix-blend-overlay"></div>
                <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-4">
                        <div className="bg-white p-3 rounded-2xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a]">
                            <Zap className="text-[#FF006E]" size={32} />
                        </div>
                        <div>
                            <h4 className="text-white font-black uppercase text-3xl tracking-tighter" style={{ textShadow: '2px 2px 0 black' }}>
                                {isAdmin && !isSaboteur ? 'Admin: Saboteur View' : 'Saboteur Dashboard'}
                            </h4>
                            <p className="text-[#FFD166] font-black uppercase text-xs tracking-widest italic" style={{ textShadow: '1px 1px 0 black' }}>
                                {isAdmin && !isSaboteur ? `Currently: ${saboteurUser?.username || 'Unknown'}` : 'Exercise your secret influence'}
                            </p>
                        </div>
                    </div>
                    <div className="hidden sm:block">
                        <div className="bg-white px-4 py-2 rounded-xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform -rotate-3">
                            <span className="text-[12px] font-black text-black uppercase tracking-widest leading-none">Secret Powers Active</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Sabotage HOH */}
                <div className="bg-white border-[6px] border-black rounded-3xl p-6 space-y-6 shadow-[8px_8px_0_#1a1a1a] transform -rotate-1 relative group hover:rotate-0 transition-transform">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Zap size={120} className="text-black" />
                    </div>
                    <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-3">
                            <div className="bg-[#FF006E] p-2 rounded-xl border-[4px] border-black shadow-[2px_2px_0_#1a1a1a]">
                                <XCircle size={20} className="text-white" />
                            </div>
                            <p className="text-xl text-black font-black uppercase tracking-tighter" style={{ textShadow: '1px 1px 0 #FFD166' }}>HOH Sabotage</p>
                        </div>
                        {vg.phase !== 'hoh_comp' && (
                            <span className="text-[10px] font-black text-white uppercase tracking-widest bg-black px-3 py-1 rounded-full border-2 border-transparent">Inactive</span>
                        )}
                    </div>
                    <p className="text-xs text-zinc-600 font-bold leading-relaxed relative z-10 bg-[#FFD166]/20 p-3 rounded-xl border-[2px] border-black border-dashed">
                        Select a houseguest to <span className="text-[#FF006E] font-black">secretly disable</span> their HOH challenge access.
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 relative z-10">
                        {activePlayers.map(p => (
                            <SaboteurHouseguestCard
                                key={p.id}
                                player={p}
                                isSelected={vg.sabotagedHohPlayerId === p.id}
                                isDisabled={vg.phase !== 'hoh_comp' || (!!vg.sabotagedHohPlayerId && vg.sabotagedHohPlayerId !== p.id)}
                                onClick={() => handleSabotageHoh(p.id)}
                                icon={XCircle}
                            />
                        ))}
                    </div>
                    {vg.sabotagedHohPlayerId && (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
                            animate={{ opacity: 1, scale: 1, rotate: -2 }}
                            className="bg-[#FF006E] border-[4px] border-black p-4 rounded-2xl flex items-center justify-center gap-3 shadow-[6px_6px_0_#1a1a1a]"
                        >
                            <Zap className="text-white animate-pulse" size={20} />
                            <span className="text-sm text-white font-black uppercase tracking-tighter" style={{ textShadow: '1px 1px 0 black' }}>Target Frozen: {activePlayers.find(p => p.id === vg.sabotagedHohPlayerId)?.username}</span>
                        </motion.div>
                    )}
                </div>

                {/* Saboteur Nominee */}
                <div className="bg-white border-[6px] border-black rounded-3xl p-6 space-y-6 shadow-[8px_8px_0_#1a1a1a] transform rotate-1 relative group hover:rotate-0 transition-transform">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Target size={120} className="text-black" />
                    </div>
                    <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-3">
                            <div className="bg-[#00E5FF] p-2 rounded-xl border-[4px] border-black shadow-[2px_2px_0_#1a1a1a]">
                                <Target size={20} className="text-black" />
                            </div>
                            <p className="text-xl text-black font-black uppercase tracking-tighter" style={{ textShadow: '1px 1px 0 #FF006E' }}>Phantom Nominee</p>
                        </div>
                        {vg.phase !== 'nominations' && (
                            <span className="text-[10px] font-black text-white uppercase tracking-widest bg-black px-3 py-1 rounded-full border-2 border-transparent">Inactive</span>
                        )}
                    </div>
                    <p className="text-xs text-zinc-600 font-bold leading-relaxed relative z-10 bg-[#00E5FF]/20 p-3 rounded-xl border-[2px] border-black border-dashed">
                        Secretly name one of the <span className="text-black font-black">House Nominees</span>. This stays hidden until the ceremony.
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 relative z-10">
                        {activePlayers.map(p => (
                            <SaboteurHouseguestCard
                                key={p.id}
                                player={p}
                                isSelected={vg.saboteurNomineeId === p.id}
                                isDisabled={vg.phase !== 'nominations' || (!!vg.saboteurNomineeId && vg.saboteurNomineeId !== p.id)}
                                onClick={() => handleSaboteurNominee(p.id)}
                                icon={Target}
                            />
                        ))}
                    </div>
                    {vg.saboteurNomineeId && (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
                            animate={{ opacity: 1, scale: 1, rotate: 2 }}
                            className="bg-[#00E5FF] border-[4px] border-black p-4 rounded-2xl flex items-center justify-center gap-3 shadow-[6px_6px_0_#1a1a1a]"
                        >
                            <Target className="text-black animate-spin-slow" size={20} />
                            <span className="text-sm text-black font-black uppercase tracking-tighter" style={{ textShadow: '1px 1px 0 white' }}>Target Set: {activePlayers.find(p => p.id === vg.saboteurNomineeId)?.username}</span>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
};

const HohCompPhase = ({ vg, activePlayers, userId, isAdmin, onPlay, onEnd, gameState, onPatchState }: any) => {
    const isEligible = (activePlayers.some((p: any) => p.id === userId) && (userId !== vg.previousHohUserId || activePlayers.length <= 3) && userId !== vg.sabotagedHohPlayerId) || isAdmin;
    const isSabotaged = userId === vg.sabotagedHohPlayerId;
    const hasPlayed = vg.hohScores[userId] !== undefined;
    const compType = getCompType(vg.week, false, vg.hohCompType);

    const handleTriggerElimination = () => {
        if (!onPatchState) return;
        onPatchState((prev: any) => ({
            eliminationCompUsed: true,
            virtualGame: {
                ...prev.virtualGame,
                hohCompType: 'elimination'
            }
        }));
    };

    return (
        <div className="space-y-8 bg-white p-8 rounded-3xl border-[8px] border-black shadow-[12px_12px_0_#1a1a1a] relative overflow-hidden">
            <div className="absolute inset-0 halftone-pattern opacity-[0.03] pointer-events-none"></div>

            <div className="text-center relative z-10">
                <h4 className="inline-block bg-[#00E5FF] text-black px-6 py-2 rounded-xl text-3xl font-black uppercase tracking-tighter border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform -rotate-1 mb-6 text-center" style={{ textShadow: '2px 2px 0 white' }}>
                    HOH Competition: <span className="text-[#FF006E] bg-white px-2 py-1 rounded-lg border-2 border-black ml-2 inline-block shadow-[2px_2px_0_#1a1a1a]">{getCompName(compType)}</span>
                </h4>
                
                {isEligible && !hasPlayed ? (
                    <div className="max-w-2xl mx-auto">
                        <div className="bg-[#FFD166] p-4 rounded-xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform rotate-1 mb-8 max-w-xl mx-auto">
                            <p className="text-black font-black uppercase tracking-widest text-sm">
                                {getCompDescription(compType)}
                            </p>
                        </div>
                        <div className="relative z-10">
                            {compType === 'reaction' && <ReactionGame onComplete={onPlay} />}
                            {compType === 'memory' && <MemoryMatchGame onComplete={onPlay} />}
                            {compType === 'math' && <MathGame onComplete={onPlay} />}
                            {compType === 'word' && <WordScrambleGame onComplete={onPlay} />}
                            {compType === 'dice' && <DiceGame onComplete={onPlay} />}
                            {compType === 'elimination' && <EliminationGame onComplete={onPlay} />}
                            {compType === 'rollup' && <RollUpGame onComplete={onPlay} />}
                            {compType === 'spot_difference' && <SpotDifferenceGame onComplete={onPlay} />}
                            {compType === 'dark_room' && <DarkRoomGame onComplete={onPlay} />}
                            {compType === 'pandoras_box' && <PandorasBoxGame onComplete={onPlay} />}
                            {compType === 'falling_objects' && <FallingObjectsGame onComplete={onPlay} />}
                            {compType === 'houseguest_feud' && <HouseguestFeudGame onComplete={onPlay} activePlayers={activePlayers} />}
                            {compType === 'pacman' && <PacmanGame onComplete={onPlay} />}
                            {compType === 'match3' && <Match3Game onComplete={onPlay} />}
                            {compType === 'tantrum' && <TantrumGame onComplete={onPlay} />}
                            {(compType === 'bull_run' || compType === 'runner') && <EndlessRunnerGame onComplete={(s) => onPlay(-s)} />}
                            {(compType === 'wall_jump' || compType === 'walljump') && <WallJumpGame onComplete={(s) => onPlay(-s)} />}
                            {(compType === 'balance_beam' || compType === 'balance') && <BalanceBeamGame onComplete={(s) => onPlay(-s)} />}
                            {compType === 'memory_tiles' && <MemoryTilesGame onComplete={onPlay} />}
                            {compType === 'among_us' && <AmongUsGame onComplete={onPlay} />}
                            {compType === 'pinball' && <PinballGame onComplete={onPlay} />}
                            {compType === 'bb_pinball' && <BBPinballGame onComplete={onPlay} />}
                            {compType === 'otev' && <OtevGame onComplete={onPlay} />}
                            {compType === 'hoh_balance' && <HohBalanceGame onComplete={(s) => onPlay(-s)} />}
                            {compType === 'mad_quacks' && <MadQuacksGame onComplete={(s) => onPlay(s)} />}
                            {compType === 'powerplay_maze' && <PowerplayMazeGame onComplete={(s) => onPlay(-s)} />}
                            {compType === 'slip_slide' && <SlipAndSlideGame onComplete={(s) => onPlay(-s)} />}
                            {compType === 'backyard_toss' && <CornholeGame onComplete={(s) => onPlay(-s)} />}
                            {compType === 'anonymous_vote' && <AnonymousVoteGame onComplete={onPlay} activePlayers={activePlayers} userId={userId} />}
                            {compType === 'pending' && (
                                <div className="text-center p-8 bg-zinc-100 rounded-2xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform -rotate-1">
                                    <h3 className="text-2xl font-black text-black uppercase tracking-widest mb-2">Waiting for Host</h3>
                                    <p className="text-zinc-600 font-bold uppercase tracking-wide">The host has not yet selected a competition type for this week.</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : isSabotaged ? (
                    <div className="max-w-md mx-auto bg-[#E84855] border-[8px] border-black p-8 rounded-3xl text-center shadow-[12px_12px_0_#1a1a1a] transform rotate-1 animate-in zoom-in duration-300">
                        <Zap className="text-white mx-auto mb-4 animate-bounce" size={64} style={{ filter: 'drop-shadow(4px 4px 0px rgba(0,0,0,1))' }} />
                        <h5 className="text-white font-black uppercase tracking-tighter text-3xl mb-4" style={{ textShadow: '2px 2px 0 black' }}>Sabotaged!</h5>
                        <div className="bg-white p-4 rounded-xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform -rotate-1">
                            <p className="text-black text-sm font-black uppercase tracking-widest leading-relaxed">The Saboteur has blocked you from competing in this week's HOH challenge.</p>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-wrap justify-center gap-6 relative z-10">
                        {activePlayers.map((p: any, index: number) => {
                            const score = vg.hohScores[p.id];
                            const isPrevHoh = p.id === vg.previousHohUserId && activePlayers.length > 3;
                            const rotateClass = index % 2 === 0 ? '-rotate-2' : 'rotate-2';
                            return (
                                <div key={p.id} className={`bg-white p-4 rounded-2xl border-[4px] border-black flex flex-col items-center w-32 relative shadow-[6px_6px_0_#1a1a1a] transform ${rotateClass} hover:rotate-0 transition-transform ${isPrevHoh ? 'opacity-40 grayscale' : ''}`}>
                                    {vg.safeUserIds?.includes(p.id) && (
                                        <div className="absolute -top-3 -right-3 bg-[#06D6A0] text-black text-[10px] font-black px-2 py-1 rounded-lg border-[3px] border-black shadow-[2px_2px_0_#1a1a1a] uppercase tracking-widest z-10 transform rotate-12">
                                            Safe
                                        </div>
                                    )}
                                    <AvatarDisplay user={p} className="w-16 h-16 rounded-full border-[4px] border-black mb-3 shadow-inner" />
                                    <span className="text-xs text-black font-black truncate w-full text-center uppercase tracking-widest leading-none mb-1">{p.username}</span>
                                    {isPrevHoh ? (
                                        <span className="bg-black text-white px-2 py-1 rounded-md text-[8px] mt-1 uppercase font-black tracking-widest">Ineligible</span>
                                    ) : score !== undefined ? (
                                        <span className="bg-[#8338EC] text-white px-2 py-1 rounded-md font-black text-xs border-2 border-transparent mt-1">{formatScore(score, compType)}</span>
                                    ) : (
                                        <span className="bg-zinc-200 text-black px-2 py-1 border-[2px] border-black rounded-md text-[10px] mt-1 uppercase font-black tracking-widest">Waiting</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Admin controls removed, please use Admin Dashboard */}
            {isAdmin && (
                <div className="text-center pt-8 mt-8 border-t-[6px] border-black border-dashed relative z-10">
                    <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onEnd}
                        disabled={compType === 'pending'}
                        className="bg-black hover:bg-zinc-900 disabled:bg-zinc-400 disabled:opacity-50 text-white font-black uppercase tracking-widest py-4 px-10 rounded-xl border-[4px] border-black shadow-[6px_6px_0_#00E5FF] hover:shadow-[4px_4px_0_#00E5FF] hover:translate-y-1 transition-all text-sm disabled:transform-none"
                    >
                        Crowing HOH
                    </motion.button>
                    <div className="mt-4">
                        <button onClick={() => {
                            window.dispatchEvent(new CustomEvent('navigate', { detail: 'admin-dashboard' }));
                        }} className="text-black font-black uppercase text-[10px] tracking-widest hover:underline decoration-[3px] decoration-[#FF006E]">
                            Go to Admin Dashboard
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const BoxSelection = ({ type, onSelect }: { type: 'hoh' | 'veto', onSelect: (points: number) => void }) => {
    const [selected, setSelected] = useState<number | null>(null);
    const [revealed, setRevealed] = useState(false);
    const [boxes, setBoxes] = useState<number[]>([]);

    useEffect(() => {
        const values = type === 'hoh' ? [20, 25, 30] : [5, 10, 15];
        setBoxes(values.sort(() => Math.random() - 0.5));
    }, [type]);

    const handleSelect = (index: number) => {
        if (revealed) return;
        setSelected(index);
        setRevealed(true);
        setTimeout(() => {
            onSelect(boxes[index]);
        }, 3000);
    };

    return (
        <div className="text-center space-y-8 bg-white p-8 rounded-3xl border-[8px] border-black shadow-[12px_12px_0_#1a1a1a] relative overflow-hidden max-w-2xl mx-auto my-8">
            <div className="absolute inset-0 halftone-pattern opacity-[0.03] pointer-events-none"></div>
            
            <div className="relative z-10">
                <div className="bg-[#FFD166] inline-block p-4 rounded-3xl border-[6px] border-black shadow-[6px_6px_0_#1a1a1a] mb-6 transform rotate-3">
                    <Gift className="text-black" size={48} />
                </div>
                
                <h4 className="text-black font-black uppercase text-3xl tracking-tighter mb-2" style={{ textShadow: '2px 2px 0 #FF006E' }}>
                    {type === 'hoh' ? 'HOH Bonus' : 'Veto Bonus'}
                </h4>
                <div className="bg-[#8338EC] text-white px-6 py-2 rounded-xl text-sm font-black uppercase tracking-widest border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform -rotate-1 mb-8 inline-block">
                    Pick a box to reveal your points!
                </div>

                <div className="flex justify-center gap-6 mb-8">
                    {boxes.map((points, i) => (
                        <motion.button
                            key={i}
                            whileHover={!revealed ? { scale: 1.1, rotate: i === 0 ? -5 : i === 1 ? 2 : 5 } : {}}
                            whileTap={!revealed ? { scale: 0.9 } : {}}
                            onClick={() => handleSelect(i)}
                            disabled={revealed}
                            className={`w-28 h-28 rounded-3xl border-[6px] border-black flex items-center justify-center text-3xl font-black transition-all relative overflow-hidden ${
                                revealed 
                                    ? selected === i 
                                        ? 'bg-[#06D6A0] text-black shadow-[8px_8px_0_#1a1a1a] translate-y-[-4px]' 
                                        : 'bg-zinc-200 text-zinc-400 opacity-50 grayscale'
                                    : 'bg-white text-transparent hover:bg-zinc-50 shadow-[6px_6px_0_#1a1a1a] cursor-pointer'
                            }`}
                        >
                            <div className="absolute inset-0 halftone-pattern opacity-10 pointer-events-none"></div>
                            <span className="relative z-10">
                                {revealed ? `+${points}` : '?'}
                            </span>
                        </motion.button>
                    ))}
                </div>

                {revealed && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.5, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="bg-[#00E5FF] border-[4px] border-black p-4 rounded-2xl inline-block shadow-[6px_6px_0_#1a1a1a] transform rotate-2 animate-bounce-slow"
                    >
                        <p className="text-black font-black uppercase tracking-tighter text-xl" style={{ textShadow: '1px 1px 0 white' }}>
                            You won {boxes[selected!]} points!
                        </p>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

const NominationsPhase = ({ vg, activePlayers, isHoh, isAdmin, onNominate, twist, user, onAddPoints, onPatchState }: any) => {
    const isTriple = twist === 'triple_nominees';
    const isCoHoh = twist === 'co_hoh';
    const [nom1, setNom1] = useState('');
    const [nom2, setNom2] = useState('');
    const [nom3, setNom3] = useState('');

    const eligible = activePlayers.filter((p: any) => p.id !== vg.hohUserId && p.id !== vg.coHohUserId && !vg.safeUserIds?.includes(p.id));

    const isCurrentHoh = user.id === vg.hohUserId || (isCoHoh && user.id === vg.coHohUserId);
    const hasClaimedBox = vg.claimedBoxUserIds?.includes(user.id);

    if (isCurrentHoh && !hasClaimedBox) {
        return (
            <BoxSelection 
                type="hoh" 
                onSelect={(points) => {
                    if (onAddPoints) onAddPoints(user.id, points, 'HOH Box Bonus');
                    if (onPatchState) {
                        onPatchState((prev: any) => ({
                            virtualGame: {
                                ...prev.virtualGame,
                                claimedBoxUserIds: [...(prev.virtualGame.claimedBoxUserIds || []), user.id]
                            }
                        }));
                    }
                }} 
            />
        );
    }

    if (isCoHoh) {
        const hoh1User = activePlayers.find((p: any) => p.id === vg.hohUserId);
        const hoh2User = activePlayers.find((p: any) => p.id === vg.coHohUserId);
        const isTurn1 = vg.nomineeIds.length === 0;
        const currentHohId = isTurn1 ? vg.hohUserId : vg.coHohUserId;
        const currentHohName = isTurn1 ? hoh1User?.username : hoh2User?.username;
        const canNominateNow = isAdmin || user.id === currentHohId;

        if (!canNominateNow) {
            return <div className="text-center bg-white p-6 border-[4px] border-black rounded-2xl shadow-[6px_6px_0_#1a1a1a] font-black uppercase tracking-widest text-black transform rotate-1">Waiting for {currentHohName} to nominate 1 player...</div>;
        }

        return (
            <div className="space-y-6 bg-white p-8 rounded-3xl border-[8px] border-black shadow-[12px_12px_0_#1a1a1a] relative overflow-hidden">
                <div className="absolute inset-0 halftone-pattern opacity-[0.03] pointer-events-none"></div>
                <h4 className="inline-block bg-[#E84855] text-white px-6 py-2 rounded-xl text-xl font-black uppercase tracking-tighter border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform -rotate-1 mb-6 mx-auto block w-fit text-center" style={{ textShadow: '2px 2px 0 black' }}>{currentHohName}, Select 1 Nominee</h4>
                <div className="flex justify-center relative z-10">
                    <select className="bg-[#FFD166] text-black p-4 rounded-xl border-[4px] border-black font-black uppercase tracking-widest shadow-[4px_4px_0_#1a1a1a] focus:outline-none focus:translate-y-[-2px] transition-transform appearance-none text-center cursor-pointer" value={nom1} onChange={e => setNom1(e.target.value)}>
                        <option value="">🎯 Select Nominee</option>
                        {activePlayers.filter((p: any) => p.id !== vg.hohUserId && p.id !== vg.coHohUserId).map((p: any) => (
                            <option key={p.id} value={p.id} disabled={vg.nomineeIds.includes(p.id) || vg.safeUserIds?.includes(p.id)}>
                                {p.username} {vg.safeUserIds?.includes(p.id) ? '(SAFE)' : ''}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="text-center pt-6 relative z-10">
                    <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={!nom1}
                        onClick={() => onNominate([nom1])}
                        className="bg-[#00E5FF] hover:bg-[#00c2d6] disabled:bg-zinc-400 disabled:opacity-50 text-black font-black uppercase tracking-widest py-4 px-10 rounded-xl border-[4px] border-black shadow-[6px_6px_0_#1a1a1a] transition-all text-xl disabled:transform-none"
                    >
                        Lock Nominee
                    </motion.button>
                </div>
            </div>
        );
    }

    if (!isHoh && !isAdmin) {
        return <div className="text-center bg-zinc-200 p-6 border-[4px] border-black rounded-2xl shadow-[6px_6px_0_#1a1a1a] font-black uppercase tracking-widest text-zinc-700 transform -rotate-1">Waiting for the Head of Household to nominate players...</div>;
    }

    const isSaboteurTwist = twist === 'saboteur';
    const canSubmit = isTriple ? (nom1 && nom2 && nom3) : isSaboteurTwist ? !!nom1 : (nom1 && nom2);

    return (
        <div className="space-y-8 bg-[#FFD166] p-8 rounded-3xl border-[8px] border-black shadow-[12px_12px_0_#1a1a1a] relative overflow-hidden">
            <div className="absolute inset-0 halftone-pattern opacity-[0.05] pointer-events-none"></div>
            
            <h4 className="inline-block bg-[#E84855] text-white px-6 py-2 rounded-xl text-2xl font-black uppercase tracking-tighter border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform rotate-1 mb-6 text-center mx-auto block w-fit" style={{ textShadow: '2px 2px 0 black' }}>Select {isTriple ? 'Three' : isSaboteurTwist ? 'One' : 'Two'} Nominee{isTriple || (!isSaboteurTwist) ? 's' : ''}</h4>
            
            <div className="flex flex-col md:flex-row gap-6 justify-center relative z-10">
                <select className="bg-white text-black p-4 rounded-xl border-[4px] border-black font-black uppercase tracking-widest shadow-[4px_4px_0_#1a1a1a] focus:outline-none focus:translate-y-[-2px] transition-transform appearance-none text-center cursor-pointer transform -rotate-1" value={nom1} onChange={e => setNom1(e.target.value)}>
                    <option value="">🎯 Select Nominee 1</option>
                    {activePlayers.filter((p: any) => p.id !== vg.hohUserId && p.id !== vg.coHohUserId).map((p: any) => (
                        <option key={p.id} value={p.id} disabled={p.id === nom2 || p.id === nom3 || vg.safeUserIds?.includes(p.id)}>
                            {p.username} {vg.safeUserIds?.includes(p.id) ? '(SAFE)' : ''}
                        </option>
                    ))}
                </select>
                {!isSaboteurTwist && (
                    <select className="bg-white text-black p-4 rounded-xl border-[4px] border-black font-black uppercase tracking-widest shadow-[4px_4px_0_#1a1a1a] focus:outline-none focus:translate-y-[-2px] transition-transform appearance-none text-center cursor-pointer transform rotate-1" value={nom2} onChange={e => setNom2(e.target.value)}>
                        <option value="">🎯 Select Nominee 2</option>
                        {activePlayers.filter((p: any) => p.id !== vg.hohUserId && p.id !== vg.coHohUserId).map((p: any) => (
                            <option key={p.id} value={p.id} disabled={p.id === nom1 || p.id === nom3 || vg.safeUserIds?.includes(p.id)}>
                                {p.username} {vg.safeUserIds?.includes(p.id) ? '(SAFE)' : ''}
                            </option>
                        ))}
                    </select>
                )}
                {isTriple && (
                    <select className="bg-white text-black p-4 rounded-xl border-[4px] border-black font-black uppercase tracking-widest shadow-[4px_4px_0_#1a1a1a] focus:outline-none focus:translate-y-[-2px] transition-transform appearance-none text-center cursor-pointer transform -rotate-2" value={nom3} onChange={e => setNom3(e.target.value)}>
                        <option value="">🎯 Select Nominee 3</option>
                        {activePlayers.filter((p: any) => p.id !== vg.hohUserId && p.id !== vg.coHohUserId).map((p: any) => (
                            <option key={p.id} value={p.id} disabled={p.id === nom1 || p.id === nom2 || vg.safeUserIds?.includes(p.id)}>
                                {p.username} {vg.safeUserIds?.includes(p.id) ? '(SAFE)' : ''}
                            </option>
                        ))}
                    </select>
                )}
            </div>
            <div className="text-center pt-8 mt-4 border-t-[6px] border-black border-dashed relative z-10">
                <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={!canSubmit}
                    onClick={() => onNominate(isTriple ? [nom1, nom2, nom3] : isSaboteurTwist ? [nom1] : [nom1, nom2])}
                    className="bg-black hover:bg-zinc-900 disabled:bg-zinc-400 disabled:opacity-50 text-white font-black uppercase tracking-widest py-4 px-12 rounded-xl border-[4px] border-black shadow-[6px_6px_0_#E84855] hover:shadow-[4px_4px_0_#E84855] transition-all text-xl disabled:transform-none"
                >
                    Lock Nominations
                </motion.button>
            </div>
        </div>
    );
};

const VetoCompPhase = ({ vg, activePlayers, userId, isHoh, isAdmin, onPlay, onEnd }: any) => {
    const isPlaying = vg.vetoPlayers.includes(userId) || isAdmin;
    const hasPlayed = vg.vetoScores[userId] !== undefined;
    const compType = getCompType(vg.week, true, vg.vetoCompType);

    return (
        <div className="space-y-8 bg-white p-8 rounded-3xl border-[8px] border-black shadow-[12px_12px_0_#1a1a1a] relative overflow-hidden">
            <div className="absolute inset-0 halftone-pattern opacity-[0.03] pointer-events-none"></div>

            <div className="text-center relative z-10">
                <h4 className="inline-block bg-[#00E5FF] text-black px-6 py-2 rounded-xl text-2xl font-black uppercase tracking-tighter border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform -rotate-1 mb-8">
                    Veto Competition: <span className="text-[#FF006E] bg-white px-2 py-1 rounded-lg border-2 border-black ml-2 inline-block shadow-[2px_2px_0_#1a1a1a]">{getCompName(compType)}</span>
                </h4>
                
                {isPlaying && !hasPlayed ? (
                    <div className="max-w-2xl mx-auto">
                        <div className="bg-[#FFD166] p-4 rounded-xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform rotate-1 mb-8 max-w-xl mx-auto">
                            <p className="text-black font-black uppercase tracking-widest text-sm">
                                {getCompDescription(compType)}
                            </p>
                        </div>
                        {compType === 'reaction' && <ReactionGame onComplete={onPlay} />}
                        {compType === 'memory' && <MemoryMatchGame onComplete={onPlay} />}
                        {compType === 'math' && <MathGame onComplete={onPlay} />}
                        {compType === 'word' && <WordScrambleGame onComplete={onPlay} />}
                        {compType === 'dice' && <DiceGame onComplete={onPlay} />}
                        {compType === 'elimination' && <EliminationGame onComplete={onPlay} />}
                        {compType === 'rollup' && <RollUpGame onComplete={onPlay} />}
                        {compType === 'spot_difference' && <SpotDifferenceGame onComplete={onPlay} />}
                        {compType === 'dark_room' && <DarkRoomGame onComplete={onPlay} />}
                        {compType === 'pandoras_box' && <PandorasBoxGame onComplete={onPlay} />}
                        {compType === 'falling_objects' && <FallingObjectsGame onComplete={onPlay} />}
                        {compType === 'houseguest_feud' && <HouseguestFeudGame onComplete={onPlay} activePlayers={activePlayers} />}
                        {compType === 'pacman' && <PacmanGame onComplete={onPlay} />}
                        {compType === 'match3' && <Match3Game onComplete={onPlay} />}
                        {compType === 'tantrum' && <TantrumGame onComplete={onPlay} />}
                        {(compType === 'bull_run' || compType === 'runner') && <EndlessRunnerGame onComplete={(s) => onPlay(-s)} />}
                        {(compType === 'wall_jump' || compType === 'walljump') && <WallJumpGame onComplete={(s) => onPlay(-s)} />}
                        {(compType === 'balance_beam' || compType === 'balance') && <BalanceBeamGame onComplete={(s) => onPlay(-s)} />}
                        {compType === 'memory_tiles' && <MemoryTilesGame onComplete={onPlay} />}
                        {compType === 'among_us' && <AmongUsGame onComplete={onPlay} />}
                        {compType === 'pinball' && <PinballGame onComplete={onPlay} />}
                        {compType === 'bb_pinball' && <BBPinballGame onComplete={onPlay} />}
                        {compType === 'otev' && <OtevGame onComplete={onPlay} />}
                        {compType === 'hoh_balance' && <HohBalanceGame onComplete={(s) => onPlay(-s)} />}
                        {compType === 'mad_quacks' && <MadQuacksGame onComplete={(s) => onPlay(s)} />}
                        {compType === 'powerplay_maze' && <PowerplayMazeGame onComplete={(s) => onPlay(-s)} />}
                        {compType === 'slip_slide' && <SlipAndSlideGame onComplete={(s) => onPlay(-s)} />}
                        {compType === 'backyard_toss' && <CornholeGame onComplete={(s) => onPlay(-s)} />}
                        {compType === 'anonymous_vote' && <AnonymousVoteGame onComplete={onPlay} activePlayers={activePlayers} userId={userId} />}
                        {compType === 'pending' && (
                            <div className="text-center p-8 bg-zinc-200 rounded-2xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform -rotate-1">
                                <h3 className="text-xl font-black text-black uppercase tracking-widest mb-2 border-b-4 border-black pb-2 inline-block">Waiting for Host</h3>
                                <p className="text-zinc-700 font-bold uppercase tracking-wide mt-2">The host has not yet selected a competition type for this week.</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-wrap justify-center gap-6">
                        {vg.vetoPlayers.map((id: string, index: number) => {
                            const p = activePlayers.find((p: any) => p.id === id);
                            const score = vg.vetoScores[id];
                            const rotateClass = index % 2 === 0 ? '-rotate-2' : 'rotate-2';
                            return (
                                <div key={id} className={`bg-white p-4 border-[4px] border-black flex flex-col items-center w-32 rounded-2xl shadow-[6px_6px_0_#1a1a1a] relative transform ${rotateClass} hover:rotate-0 transition-transform`}>
                                    {vg.safeUserIds?.includes(id) && (
                                        <div className="absolute -top-3 -right-3 bg-[#06D6A0] text-black text-xs font-black px-2 py-1 rounded-lg border-[3px] border-black shadow-[2px_2px_0_#1a1a1a] uppercase tracking-widest z-10 transform rotate-12">
                                            Safe
                                        </div>
                                    )}
                                    <AvatarDisplay user={p || {}} className="w-16 h-16 border-[4px] border-black mb-3 rounded-full shadow-inner" />
                                    <span className="text-xs text-black font-black truncate w-full text-center uppercase tracking-widest leading-none mb-1">{p?.username}</span>
                                    {score !== undefined ? (
                                        <span className="bg-black text-[#00E5FF] px-2 py-1 rounded-md font-black text-xs border-2 border-transparent mt-1">{formatScore(score, compType)}</span>
                                    ) : (
                                        <span className="bg-zinc-200 text-black px-2 py-1 border-[2px] border-black rounded-md text-[10px] mt-1 uppercase font-black tracking-widest">Waiting</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {(isHoh || isAdmin) && (
                <div className="text-center pt-8 mt-8 border-t-[6px] border-black border-dashed relative z-10">
                    <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onEnd} 
                        disabled={compType === 'pending'}
                        className="bg-black hover:bg-zinc-900 disabled:bg-zinc-400 disabled:opacity-50 text-white font-black uppercase tracking-widest py-4 px-8 rounded-xl border-[4px] border-black shadow-[6px_6px_0_#00E5FF] hover:shadow-[4px_4px_0_#00E5FF] hover:translate-y-1 transition-all text-sm disabled:transform-none"
                    >
                        End Competition & Crown Winner
                    </motion.button>
                </div>
            )}
        </div>
    );
};

const VetoCeremonyPhase = ({ vg, activePlayers, userId, isAdmin, onDecide, twist, onAddPoints, onPatchState }: any) => {
    const isWinner = userId === vg.vetoWinnerId;
    const winner = activePlayers.find((p: any) => p.id === vg.vetoWinnerId);
    const [useOn, setUseOn] = useState<string>('');

    const eligibleReplacements = activePlayers.filter((p: any) => {
        const isHohHoldingVeto = vg.vetoWinnerId === vg.hohUserId;
        if (isHohHoldingVeto) {
            return p.id !== vg.hohUserId && p.id !== vg.coHohUserId && !vg.nomineeIds.includes(p.id) && !vg.safeUserIds?.includes(p.id);
        } else {
            return p.id === vg.hohUserId;
        }
    });

    const hasClaimedBox = vg.claimedBoxUserIds?.includes(userId);

    if (isWinner && !hasClaimedBox) {
        return (
            <BoxSelection 
                type="veto" 
                onSelect={(points) => {
                    if (onAddPoints) onAddPoints(userId, points, 'Veto Box Bonus');
                    if (onPatchState) {
                        onPatchState((prev: any) => ({
                            virtualGame: {
                                ...prev.virtualGame,
                                claimedBoxUserIds: [...(prev.virtualGame.claimedBoxUserIds || []), userId]
                            }
                        }));
                    }
                }} 
            />
        );
    }

    return (
        <div className="space-y-6 text-center bg-white p-8 rounded-3xl border-[8px] border-black shadow-[12px_12px_0_#1a1a1a] relative overflow-hidden">
            <div className="absolute inset-0 halftone-pattern opacity-[0.03] pointer-events-none"></div>
            
            <div className="inline-block bg-[#00E5FF] p-4 rounded-full border-[6px] border-black shadow-[6px_6px_0_#1a1a1a] mb-6 transform -rotate-3">
                <VetoIcon size={64} className="text-black" />
            </div>
            
            <h4 className="text-black font-black uppercase text-2xl tracking-tighter" style={{ textShadow: '2px 2px 0 #FFD166' }}>
                <span className="bg-[#FF006E] text-white px-2 py-1 rounded-lg border-2 border-black inline-block transform rotate-1 mr-2 shadow-[2px_2px_0_#1a1a1a]">
                    {(twist === 'anonymous_veto' && !isWinner && !isAdmin) ? 'An Anonymous' : winner?.username}
                </span> 
                holds the Power of Veto
            </h4>
            
            <div className="bg-[#FFD166] p-4 rounded-2xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform rotate-1 my-8 max-w-xl mx-auto relative z-10">
                <p className="text-black font-bold uppercase tracking-widest text-sm mb-4">Current Nominees:</p>
                <div className="flex justify-center gap-6">
                    {vg.nomineeIds.map((id: string, index: number) => {
                        const p = activePlayers.find((p: any) => p.id === id);
                        const rotateClass = index % 2 === 0 ? '-rotate-3' : 'rotate-3';
                        return (
                            <div key={id} className={`bg-white border-[4px] border-black p-4 flex flex-col items-center w-36 rounded-2xl shadow-[4px_4px_0_#1a1a1a] transform ${rotateClass} hover:rotate-0 transition-transform`}>
                                <AvatarDisplay user={p || {}} className="w-16 h-16 border-[4px] border-black mb-2 rounded-full" />
                                <span className="text-sm text-black font-black truncate w-full uppercase">{p?.username}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {(isWinner || isAdmin) ? (
                <div className="max-w-md mx-auto bg-[#E84855] p-6 border-[6px] border-black space-y-6 rounded-3xl shadow-[8px_8px_0_#1a1a1a] transform -rotate-1 relative z-10">
                    <p className="text-lg text-white font-black uppercase tracking-widest" style={{ textShadow: '2px 2px 0 black' }}>Veto Decision</p>
                    <select className="w-full bg-white text-black p-4 border-[4px] border-black rounded-xl font-bold uppercase tracking-widest shadow-[4px_4px_0_#1a1a1a] focus:outline-none focus:translate-y-[-2px] transition-transform text-center appearance-none" value={useOn} onChange={e => setUseOn(e.target.value)}>
                        <option value="">🚫 Do not use the Veto</option>
                        {vg.nomineeIds.map((id: string) => {
                            const p = activePlayers.find((p: any) => p.id === id);
                            return <option key={id} value={id}>✨ Use on {p?.username}</option>;
                        })}
                    </select>

                    {useOn && (
                        <div className="pt-4 border-t-[4px] border-black border-dashed">
                            <p className="bg-black text-[#FFD166] inline-block px-3 py-1 rounded-lg text-xs uppercase tracking-widest font-black border-2 border-transparent transform rotate-1">Replacement Nominee will be selected by HOH</p>
                        </div>
                    )}

                    <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onDecide(useOn || null)}
                        className="w-full bg-[#00E5FF] hover:bg-[#00c2d6] disabled:bg-zinc-400 disabled:opacity-50 text-black font-black uppercase tracking-widest py-4 rounded-xl border-[4px] border-black shadow-[6px_6px_0_#1a1a1a] hover:shadow-[4px_4px_0_#1a1a1a] hover:translate-y-1 transition-all mt-4 text-xl"
                    >
                        Confirm Decision
                    </motion.button>
                </div>
            ) : (
                <div className="bg-zinc-200 inline-block px-6 py-3 border-[4px] border-black rounded-2xl font-black uppercase tracking-widest text-black mt-4 shadow-[4px_4px_0_#1a1a1a] transform rotate-1 relative z-10">
                    Waiting for the Veto Ceremony to conclude...
                </div>
            )}
        </div>
    );
};

const TieBreakPhase = ({ vg, activePlayers, userId, isHoh, isAdmin, onTieBreak }: any) => {
    const [selected, setSelected] = useState<string[]>([]);
    const countNeeded = vg.tieBreakCount || 1;
    const isCoHoh = userId === vg.coHohUserId;

    const handleConfirm = () => {
        if (selected.length === countNeeded) {
            onTieBreak(selected);
        }
    };

    const toggleSelect = (id: string) => {
        if (selected.includes(id)) {
            setSelected(selected.filter(i => i !== id));
        } else if (selected.length < countNeeded) {
            setSelected([...selected, id]);
        }
    };

    return (
        <div className="space-y-8 text-center bg-[#FF006E] p-8 rounded-3xl border-[8px] border-black shadow-[12px_12px_0_#1a1a1a] relative overflow-hidden">
             <div className="absolute inset-0 halftone-pattern opacity-20 pointer-events-none mix-blend-overlay"></div>
             
            <h4 className="inline-block bg-[#FFD166] text-black px-6 py-2 rounded-xl text-3xl font-black uppercase tracking-tighter border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform -rotate-2 mb-2 text-center" style={{ textShadow: '2px 2px 0 white' }}>
                Tie-Breaker!
            </h4>
            <div className="bg-white p-4 rounded-xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform rotate-1 mb-8 max-w-xl mx-auto z-10 relative">
                <p className="text-black font-bold text-sm uppercase tracking-wide">
                    The votes are tied.<br/>
                    {isHoh || isCoHoh || isAdmin ? <span className="font-black text-[#FF006E]">As HOH, you must cast the deciding vote.</span> : <span className="text-zinc-600">Waiting for the HOH to break the tie...</span>}
                </p>
            </div>

            <div className="flex flex-wrap justify-center gap-8 relative z-10">
                {vg.tiedNomineeIds?.map((id: string, index: number) => {
                    const p = activePlayers.find((p: any) => p.id === id);
                    const isSelected = selected.includes(id);
                    const rotateClass = index % 2 === 0 ? '-rotate-3' : 'rotate-3';
                    return (
                        <div key={id} className="flex flex-col items-center">
                            <button 
                                disabled={!(isHoh || isCoHoh || isAdmin)}
                                onClick={() => toggleSelect(id)}
                                className={`relative p-2 bg-white rounded-3xl border-[6px] border-black transition-transform ${isSelected ? `shadow-[8px_8px_0_#00E5FF] -translate-y-2 scale-110 ${rotateClass}` : `shadow-[6px_6px_0_#1a1a1a] hover:translate-y-[-2px] ${rotateClass} hover:rotate-0`} ${!(isHoh || isCoHoh || isAdmin) && 'opacity-90 grayscale-[20%]'}`}
                            >
                                <AvatarDisplay user={p || {}} className="w-24 h-24 rounded-full border-[4px] border-black shadow-inner" />
                                {isSelected && (
                                    <div className="absolute -top-4 -right-4 bg-[#00E5FF] text-black w-12 h-12 flex items-center justify-center rounded-full border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform rotate-12">
                                        <Check size={24} strokeWidth={4} />
                                    </div>
                                )}
                            </button>
                            <span className="mt-4 bg-black text-white px-4 py-1 rounded-full font-black uppercase tracking-widest text-sm border-2 border-transparent shadow-[2px_2px_0_white]">{p?.username}</span>
                        </div>
                    );
                })}
            </div>

            {(isHoh || isCoHoh || isAdmin) && (
                <div className="pt-8 mt-8 border-t-[6px] border-black border-dashed relative z-10">
                    <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={selected.length !== countNeeded}
                        onClick={handleConfirm}
                        className="bg-[#00E5FF] disabled:bg-zinc-400 disabled:opacity-50 text-black font-black uppercase tracking-widest py-4 px-12 rounded-xl border-[4px] border-black shadow-[6px_6px_0_#1a1a1a] hover:shadow-[4px_4px_0_#1a1a1a] hover:translate-y-1 transition-all text-xl disabled:transform-none"
                        style={{ textShadow: '2px 2px 0 white' }}
                    >
                        Confirm Eviction
                    </motion.button>
                </div>
            )}
        </div>
    );
};

const EvictionVotingPhase = ({ vg, activePlayers, userId, isHoh, isAdmin, onVote, onPlea, onTally, twist, onPatchState }: any) => {
    const [pleaText, setPleaText] = useState('');
    const [adminNom1, setAdminNom1] = useState('');
    const [adminNom2, setAdminNom2] = useState('');
    const [adminNom3, setAdminNom3] = useState('');
    const isCoHoh = userId === vg.coHohUserId;
    const isNominee = vg.finalNomineeIds.includes(userId);
    const canVote = activePlayers.some((p: any) => p.id === userId) && !isHoh && !isCoHoh && !isNominee;
    const hasVoted = vg.votes[userId] !== undefined;
    const hasPleaded = vg.pleas?.[userId] !== undefined;
    const isDouble = twist === 'double_eviction';
    const isTriple = twist === 'triple_nominees';

    const handleAdminUpdateNoms = () => {
        if (!isAdmin || !onPatchState) return;
        const newNoms = [adminNom1, adminNom2];
        if (isTriple && adminNom3) newNoms.push(adminNom3);
        
        const validNoms = newNoms.filter(n => n !== '');
        if (validNoms.length > 0) {
            onPatchState((prev: any) => ({
                virtualGame: {
                    ...prev.virtualGame,
                    finalNomineeIds: validNoms,
                    // Clear votes when nominees change
                    votes: {}
                }
            }));
            setAdminNom1('');
            setAdminNom2('');
            setAdminNom3('');
        }
    };

    return (
        <div className="space-y-8 text-center bg-white p-8 rounded-3xl border-[8px] border-black shadow-[12px_12px_0_#1a1a1a] relative overflow-hidden">
            <div className="absolute inset-0 halftone-pattern opacity-[0.03] pointer-events-none"></div>
            
            <h4 className="inline-block bg-[#E84855] text-white px-6 py-2 rounded-xl text-3xl font-black uppercase tracking-tighter border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform -rotate-1 mb-6 text-center" style={{ textShadow: '2px 2px 0 black' }}>
                Live Eviction Vote
            </h4>
            
            {isAdmin && (
                <div className="bg-[#FFD166] border-[4px] border-black p-4 rounded-2xl mb-8 text-left shadow-[4px_4px_0_#1a1a1a] transform rotate-1 relative z-10 max-w-2xl mx-auto">
                    <h5 className="text-black font-black uppercase text-sm mb-3 tracking-widest bg-white inline-block px-2 py-1 border-2 border-black rounded-lg transform -rotate-2">Admin: Change Nominees</h5>
                    <div className="flex flex-col md:flex-row gap-3 mb-4">
                        <select className="bg-white text-black font-bold p-3 rounded-xl border-[3px] border-black text-sm flex-1 focus:ring-0 focus:outline-none shadow-[2px_2px_0_#1a1a1a]" value={adminNom1} onChange={e => setAdminNom1(e.target.value)}>
                            <option value="">Select Nominee 1</option>
                            {activePlayers.map((p: any) => (
                                <option key={p.id} value={p.id} disabled={vg.safeUserIds?.includes(p.id)}>
                                    {p.username} {vg.safeUserIds?.includes(p.id) ? '(SAFE)' : ''}
                                </option>
                            ))}
                        </select>
                        <select className="bg-white text-black font-bold p-3 rounded-xl border-[3px] border-black text-sm flex-1 focus:ring-0 focus:outline-none shadow-[2px_2px_0_#1a1a1a]" value={adminNom2} onChange={e => setAdminNom2(e.target.value)}>
                            <option value="">Select Nominee 2</option>
                            {activePlayers.map((p: any) => (
                                <option key={p.id} value={p.id} disabled={vg.safeUserIds?.includes(p.id)}>
                                    {p.username} {vg.safeUserIds?.includes(p.id) ? '(SAFE)' : ''}
                                </option>
                            ))}
                        </select>
                        {isTriple && (
                            <select className="bg-white text-black font-bold p-3 rounded-xl border-[3px] border-black text-sm flex-1 focus:ring-0 focus:outline-none shadow-[2px_2px_0_#1a1a1a]" value={adminNom3} onChange={e => setAdminNom3(e.target.value)}>
                                <option value="">Select Nominee 3</option>
                                {activePlayers.map((p: any) => (
                                    <option key={p.id} value={p.id} disabled={vg.safeUserIds?.includes(p.id)}>
                                        {p.username} {vg.safeUserIds?.includes(p.id) ? '(SAFE)' : ''}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                    <motion.button 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleAdminUpdateNoms}
                        disabled={!adminNom1 || !adminNom2 || (isTriple && !adminNom3)}
                        className="bg-[#E84855] disabled:bg-zinc-400 disabled:opacity-50 text-white font-black uppercase tracking-widest py-3 px-4 rounded-xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transition-all text-sm w-full"
                    >
                        Update Nominees & Reset Votes
                    </motion.button>
                </div>
            )}

            <div className="bg-[#00E5FF] p-4 rounded-xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform -rotate-1 mb-8 max-w-xl mx-auto z-10 relative">
                <p className="text-black font-bold text-sm uppercase tracking-wide">
                    All active users vote to evict one of the nominees.<br/>
                    {isDouble && <span className="text-[#FF006E] font-black text-lg block mt-1 bg-white border-2 border-black rounded-lg px-2 py-1 transform rotate-1">The TWO nominees with the most votes will be evicted!</span>}
                </p>
            </div>
            
            <div className="flex flex-col md:flex-row justify-center gap-8 relative z-10">
                {vg.finalNomineeIds.map((id: string, index: number) => {
                    const p = activePlayers.find((p: any) => p.id === id);
                    const votes = Object.values(vg.votes).filter(v => v === id).length;
                    const plea = vg.pleas?.[id];
                    const rotateClass = index % 2 === 0 ? '-rotate-2' : 'rotate-2';
                    return (
                        <div key={id} className="flex flex-col items-center flex-1 max-w-[280px]">
                            <div className={`bg-white border-[6px] border-black p-4 rounded-2xl flex flex-col items-center w-full mb-4 shadow-[8px_8px_0_#1a1a1a] transform ${rotateClass} hover:rotate-0 transition-transform`}>
                                <AvatarDisplay user={p || {}} className="w-20 h-20 rounded-full mb-3 border-[4px] border-[#E84855] shadow-inner" />
                                <span className="text-lg text-black font-black uppercase tracking-tighter truncate w-full mb-1">{p?.username}</span>
                                {(isHoh || isAdmin) && (
                                    <span className="bg-black text-white px-3 py-1 rounded-full font-bold text-xs mt-2 border-2 border-transparent">{votes} Votes</span>
                                )}
                            </div>
                            
                            {plea && (
                                <div className="bg-[#FFD166] border-[4px] border-black p-4 rounded-2xl w-full mb-6 text-left relative shadow-[4px_4px_0_#1a1a1a] transform -rotate-1">
                                    <div className="absolute -top-3 left-4 bg-white px-3 py-0.5 text-xs font-black text-[#E84855] uppercase tracking-widest rounded-lg border-[3px] border-black shadow-[2px_2px_0_#1a1a1a] transform rotate-3">Plea</div>
                                    <p className="text-black text-sm font-bold leading-relaxed pt-2">"{plea}"</p>
                                </div>
                            )}

                            {canVote && !hasVoted && (
                                <motion.button 
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => onVote(id)}
                                    className="bg-[#E84855] hover:bg-[#d63d4a] text-white font-black uppercase tracking-widest py-3 px-6 rounded-xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transition-all text-sm w-full mt-auto"
                                    style={{ textShadow: '1px 1px 0 black' }}
                                >
                                    Vote to Evict
                                </motion.button>
                            )}
                        </div>
                    );
                })}
            </div>

            {isNominee && !hasPleaded && (
                <div className="max-w-md mx-auto bg-[#8338EC] p-6 rounded-3xl border-[6px] border-black mt-12 shadow-[8px_8px_0_#1a1a1a] transform rotate-1 relative z-10">
                    <h4 className="text-white font-black uppercase tracking-widest text-lg mb-4" style={{ textShadow: '2px 2px 0 black' }}>Submit Your Plea</h4>
                    <textarea 
                        value={pleaText}
                        onChange={(e) => setPleaText(e.target.value)}
                        placeholder="Tell the house why you should stay..."
                        className="w-full bg-white border-[4px] border-black rounded-xl p-4 text-black font-bold focus:outline-none focus:translate-y-[-2px] transition-transform resize-none mb-6 shadow-[4px_4px_0_#1a1a1a]"
                        rows={3}
                        maxLength={150}
                    />
                    <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onPlea(pleaText)}
                        disabled={!pleaText.trim()}
                        className="w-full bg-[#00E5FF] disabled:opacity-50 text-black font-black uppercase tracking-widest py-4 rounded-xl border-[4px] border-black shadow-[6px_6px_0_#1a1a1a] transition-all text-lg"
                    >
                        Submit Plea
                    </motion.button>
                </div>
            )}

            <div className="relative z-10 space-y-4">
                {hasVoted && <div className="bg-[#06D6A0] inline-block px-4 py-2 border-[3px] border-black rounded-xl font-black uppercase tracking-widest mt-4 shadow-[4px_4px_0_#1a1a1a] transform rotate-2">Your vote has been cast.</div>}
                {!canVote && !hasVoted && !isHoh && !isNominee && <div className="bg-zinc-200 inline-block px-4 py-2 border-[3px] border-black rounded-xl font-black uppercase tracking-widest text-black mt-4 shadow-[4px_4px_0_#1a1a1a] transform -rotate-1">You are not eligible to vote.</div>}
                {isHoh && !isAdmin && <div className="bg-[#FFD166] inline-block px-4 py-2 border-[3px] border-black rounded-xl font-black uppercase tracking-widest text-black mt-4 shadow-[4px_4px_0_#1a1a1a] transform rotate-1 text-sm">HOH only votes in the event of a tie.</div>}
            </div>

            {(isHoh || isAdmin) && (
                <div className="pt-12 mt-8 border-t-[6px] border-black border-dashed relative z-10">
                    <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onTally} 
                        className="bg-black hover:bg-zinc-900 text-white font-black uppercase tracking-widest py-4 px-12 rounded-xl border-[4px] border-black shadow-[6px_6px_0_#FF006E] hover:shadow-[4px_4px_0_#FF006E] hover:translate-y-1 transition-all text-xl"
                    >
                        Tally Votes & Evict
                    </motion.button>
                </div>
            )}
        </div>
    );
};

const BattleArenaChat = ({ vg, user, activePlayers, allUsers, onPatchState, isSpectator, forcedTab, onTabChange, socket }: any) => {
    const [message, setMessage] = useState('');
    const [activeTab, setActiveTab] = useState<'house' | 'jury' | 'diary' | string>('house'); // 'house', 'jury', 'diary', or allianceId
    const [selectedDiaryUserId, setSelectedDiaryUserId] = useState<string | null>(null);
    const [showCreateAlliance, setShowCreateAlliance] = useState(false);
    const [newAllianceName, setNewAllianceName] = useState('');
    const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

    useEffect(() => {
        if (forcedTab && forcedTab !== activeTab) {
            setActiveTab(forcedTab);
        }
    }, [forcedTab]);

    const handleTabChange = (tab: string) => {
        setActiveTab(tab);
        if (onTabChange) onTabChange(tab);
    };

    const messagesEndRef = React.useRef<HTMLDivElement>(null);

    const isAdmin = user.role === 'admin';
    const totalPlayers = vg.activePlayers?.length || 16;
    const preJurySize = Math.max(0, totalPlayers - 11);
    const juryIds = vg.evictedUserIds?.slice(preJurySize) || [];
    const isJury = juryIds.includes(user.id);
    const showJuryTab = isJury || isAdmin;

    const myAlliances = isAdmin 
        ? (vg.alliances || []) 
        : (vg.alliances || []).filter((a: any) => a.memberIds.includes(user.id));

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [vg.chatMessages, vg.allianceChatMessages, vg.juryChatMessages, vg.diaryChatMessages, activeTab, selectedDiaryUserId]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim() || isSpectator) return;

        const newMessage = {
            id: `msg-${Date.now()}-${Math.random().toString(36).substring(2)}`,
            userId: user.id,
            username: user.role === 'admin' ? 'Host' : user.username,
            avatar: user.avatar,
            content: message.trim(),
            timestamp: Date.now()
        };

        // If socket is available, send via WebSocket for true real-time
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({
                type: 'CHAT_MESSAGE',
                tab: activeTab,
                message: message.trim(),
                userId: user.id,
                username: user.role === 'admin' ? 'Host' : user.username,
                avatar: user.avatar,
                targetUserId: activeTab === 'diary' ? (isAdmin ? selectedDiaryUserId : user.id) : undefined
            }));
            
            // Optimistic update
            if (activeTab === 'house') {
                const logEntry: GameLogEntry = {
                    id: newMessage.id,
                    type: 'chat',
                    message: `${newMessage.username}: ${newMessage.content}`,
                    timestamp: newMessage.timestamp
                };
                onPatchState((prev: GameState) => ({
                    virtualGame: {
                        ...prev.virtualGame!,
                        chatMessages: [...(prev.virtualGame!.chatMessages || []), newMessage],
                        gameLog: [...(prev.virtualGame!.gameLog || []), logEntry]
                    }
                }));
            } else if (activeTab === 'jury') {
                onPatchState((prev: GameState) => ({
                    virtualGame: {
                        ...prev.virtualGame!,
                        juryChatMessages: [...(prev.virtualGame!.juryChatMessages || []), newMessage]
                    }
                }));
            } else if (activeTab === 'diary') {
                const targetUserId = isAdmin ? selectedDiaryUserId : user.id;
                if (targetUserId) {
                    onPatchState((prev: GameState) => {
                        const currentDiary = prev.virtualGame!.diaryChatMessages || {};
                        return {
                            virtualGame: {
                                ...prev.virtualGame!,
                                diaryChatMessages: {
                                    ...currentDiary,
                                    [targetUserId]: [...(currentDiary[targetUserId] || []), newMessage]
                                }
                            }
                        };
                    });
                }
            } else {
                onPatchState((prev: GameState) => {
                    const currentMessages = prev.virtualGame!.allianceChatMessages || {};
                    return {
                        virtualGame: {
                            ...prev.virtualGame!,
                            allianceChatMessages: {
                                ...currentMessages,
                                [activeTab]: [...(currentMessages[activeTab] || []), newMessage]
                            }
                        }
                    };
                });
            }
        } else {
            // Fallback to REST API if socket is not available
            if (activeTab === 'house') {
                const logEntry: GameLogEntry = {
                    id: newMessage.id,
                    type: 'chat',
                    message: `${newMessage.username}: ${newMessage.content}`,
                    timestamp: newMessage.timestamp
                };
                onPatchState((prev: GameState) => ({
                    virtualGame: {
                        ...prev.virtualGame!,
                        chatMessages: [...(prev.virtualGame!.chatMessages || []), newMessage],
                        gameLog: [...(prev.virtualGame!.gameLog || []), logEntry]
                    }
                }));
            } else if (activeTab === 'jury') {
                onPatchState((prev: GameState) => ({
                    virtualGame: {
                        ...prev.virtualGame!,
                        juryChatMessages: [...(prev.virtualGame!.juryChatMessages || []), newMessage]
                    }
                }));
            } else if (activeTab === 'diary') {
                const targetUserId = isAdmin ? selectedDiaryUserId : user.id;
                if (!targetUserId) return;
                onPatchState((prev: GameState) => {
                    const currentDiary = prev.virtualGame!.diaryChatMessages || {};
                    return {
                        virtualGame: {
                            ...prev.virtualGame!,
                            diaryChatMessages: {
                                ...currentDiary,
                                [targetUserId]: [...(currentDiary[targetUserId] || []), newMessage]
                            }
                        }
                    };
                });
            } else {
                onPatchState((prev: GameState) => {
                    const currentMessages = prev.virtualGame!.allianceChatMessages || {};
                    return {
                        virtualGame: {
                            ...prev.virtualGame!,
                            allianceChatMessages: {
                                ...currentMessages,
                                [activeTab]: [...(currentMessages[activeTab] || []), newMessage]
                            }
                        }
                    };
                });
            }
        }

        setMessage('');
    };

    const handleCreateAlliance = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newAllianceName.trim() || selectedMembers.length === 0) return;

        const newAlliance = {
            id: `alliance-${Date.now()}-${Math.random().toString(36).substring(2)}`,
            name: newAllianceName.trim(),
            memberIds: [user.id, ...selectedMembers],
            color: '#' + Math.floor(Math.random()*16777215).toString(16)
        };

        onPatchState((prev: GameState) => ({
            virtualGame: {
                ...prev.virtualGame!,
                alliances: [...(prev.virtualGame!.alliances || []), newAlliance]
            }
        }));

        setNewAllianceName('');
        setSelectedMembers([]);
        setShowCreateAlliance(false);
        setActiveTab(newAlliance.id);
    };

    const toggleMember = (id: string) => {
        setSelectedMembers(prev => 
            prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
        );
    };

    const currentMessages = activeTab === 'house' 
        ? (vg.chatMessages || []) 
        : activeTab === 'jury'
        ? (vg.juryChatMessages || [])
        : activeTab === 'diary'
        ? (vg.diaryChatMessages?.[isAdmin ? selectedDiaryUserId! : user.id] || [])
        : ((vg.allianceChatMessages || {})[activeTab] || []);

    return (
        <div className="h-full bg-indigo-900 border-[8px] border-black rounded-lg text-white font-sans flex flex-col relative overflow-hidden starburst-bg">
            <div className="absolute inset-0 halftone-pattern opacity-10 pointer-events-none mix-blend-overlay"></div>

            {/* Header */}
            <header className="p-2 md:p-3 flex items-center justify-between border-b-[4px] border-black bg-[#FFD166] relative z-10 shrink-0">
                <div className="flex items-center gap-2">
                    <div className="bg-white rounded-full p-1.5 border-[3px] border-black shadow-[2px_2px_0_#1a1a1a]">
                        <Star className="text-[#FF006E]" size={18} fill="currentColor" />
                    </div>
                    <div>
                        <h1 className="font-black text-xl leading-none text-black uppercase tracking-tighter" style={{ textShadow: '1px 1px 0 white' }}>VBC</h1>
                        <p className="text-[8px] text-black font-bold uppercase tracking-widest bg-white/50 px-1.5 rounded-full inline-block border-2 border-black mt-0.5">Live Feed</p>
                    </div>
                </div>
                <div className="text-right bg-white px-2 py-1 rounded-xl border-[3px] border-black shadow-[2px_2px_0_#1a1a1a]">
                    <p className="font-black text-xs text-black leading-tight">{user.username}</p>
                    <div className="flex items-center gap-2 justify-end">
                        <p className="text-[8px] font-bold text-zinc-600 uppercase tracking-tighter">Rank: {user.rank || 1}</p>
                        <p className="text-[8px] font-bold text-[#E84855] uppercase tracking-tighter">Day: {vg.day || 28}</p>
                    </div>
                </div>
            </header>

            {/* Chat Tabs */}
            <div className="p-3 border-b-[4px] border-black bg-[#E84855] flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0 relative z-10 w-full whitespace-nowrap">
                <button 
                    onClick={() => { handleTabChange('house'); setShowCreateAlliance(false); }}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 border-[3px] border-black ${activeTab === 'house' && !showCreateAlliance ? 'bg-[#FFD166] text-black shadow-[4px_4px_0_#1a1a1a] translate-y-[-2px]' : 'bg-white/90 text-zinc-600 hover:bg-white hover:text-black hover:translate-y-[-1px] shadow-[2px_2px_0_#1a1a1a]'}`}
                >
                    <MessageSquare size={16} />
                    House
                </button>
                <button 
                    onClick={() => { handleTabChange('diary'); setShowCreateAlliance(false); }}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 border-[3px] border-black ${activeTab === 'diary' && !showCreateAlliance ? 'bg-[#00E5FF] text-black shadow-[4px_4px_0_#1a1a1a] translate-y-[-2px]' : 'bg-white/90 text-zinc-600 hover:bg-white hover:text-black hover:translate-y-[-1px] shadow-[2px_2px_0_#1a1a1a]'}`}
                >
                    <Video size={16} />
                    Diary Room
                </button>
                {showJuryTab && (
                    <button 
                        onClick={() => { handleTabChange('jury'); setShowCreateAlliance(false); }}
                        className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 border-[3px] border-black ${activeTab === 'jury' && !showCreateAlliance ? 'bg-[#8338EC] text-white shadow-[4px_4px_0_#1a1a1a] translate-y-[-2px]' : 'bg-white/90 text-zinc-600 hover:bg-white hover:text-black hover:translate-y-[-1px] shadow-[2px_2px_0_#1a1a1a]'}`}
                    >
                        <MessageSquare size={16} />
                        Jury House
                    </button>
                )}
                <div className="w-1 h-8 bg-black/20 rounded-full mx-1 shrink-0"></div>
                {myAlliances.map((alliance: any) => (
                    <button 
                        key={alliance.id}
                        onClick={() => { handleTabChange(alliance.id); setShowCreateAlliance(false); }}
                        className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 border-[3px] border-black ${activeTab === alliance.id && !showCreateAlliance ? 'bg-[#FF006E] text-white shadow-[4px_4px_0_rgba(26,26,26,1)] translate-y-[-2px]' : 'bg-white/90 text-zinc-600 hover:bg-white hover:text-black hover:translate-y-[-1px] shadow-[2px_2px_0_#1a1a1a]'}`}
                    >
                        <Shield size={16} />
                        {alliance.name}
                    </button>
                ))}
                {!isSpectator && (
                    <button 
                        onClick={() => setShowCreateAlliance(true)}
                        className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 border-[3px] border-dashed border-black ${showCreateAlliance ? 'bg-[#06D6A0] text-black shadow-[4px_4px_0_#1a1a1a] translate-y-[-2px] border-solid' : 'bg-[#FFD166]/80 text-black hover:bg-[#FFD166] hover:translate-y-[-1px] shadow-[2px_2px_0_#1a1a1a]'}`}
                    >
                        <Plus size={16} strokeWidth={3} />
                        {myAlliances.length === 0 ? "Form Alliance" : "New Alliance"}
                    </button>
                )}
            </div>
            
            {showCreateAlliance ? (
                <div className="flex-1 overflow-y-auto p-6 relative z-10 bg-[#00E5FF]">
                    <div className="absolute inset-0 halftone-pattern opacity-10 pointer-events-none mix-blend-overlay"></div>
                    <div className="relative">
                        <div className="bg-white border-[6px] border-black p-6 rounded-2xl shadow-[8px_8px_0_#1a1a1a]">
                            <h4 className="text-black font-black uppercase tracking-tighter mb-6 text-xl flex items-center gap-3" style={{ textShadow: '2px 2px 0 #FFD166' }}>
                                <div className="bg-[#FF006E] p-2 rounded-xl border-4 border-black">
                                    <Shield className="text-white" size={24} />
                                </div>
                                Create Secret Alliance
                            </h4>
                            <form onSubmit={handleCreateAlliance} className="space-y-6">
                                <div>
                                    <label className="text-xs text-black font-black uppercase tracking-widest block mb-2 bg-[#FFD166] inline-block px-2 py-1 border-2 border-black rounded-lg transform -rotate-1">Alliance Name</label>
                                    <input 
                                        type="text" 
                                        value={newAllianceName}
                                        onChange={e => setNewAllianceName(e.target.value)}
                                        placeholder="e.g. The Brigade"
                                        className="w-full bg-white border-[4px] border-black rounded-xl p-4 text-black outline-none focus:border-[#8338EC] focus:ring-0 transition-transform focus:-translate-y-1 shadow-[4px_4px_0_#1a1a1a] font-bold text-lg"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-black font-black uppercase tracking-widest block mb-3 bg-[#06D6A0] inline-block px-2 py-1 border-2 border-black rounded-lg transform rotate-1">Select Members</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {activePlayers?.filter((p: any) => p.id !== user.id).map((p: any) => (
                                            <motion.div 
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                key={p.id}
                                                onClick={() => toggleMember(p.id)}
                                                className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer border-[3px] border-black transition-all ${selectedMembers.includes(p.id) ? 'bg-[#FFD166] shadow-[4px_4px_0_#1a1a1a] translate-y-[-2px]' : 'bg-white hover:bg-zinc-100 hover:translate-y-[-1px] shadow-[2px_2px_0_#1a1a1a]'}`}
                                            >
                                                <AvatarDisplay user={p} className="w-10 h-10 rounded-full border-2 border-black" />
                                                <span className="text-sm font-black text-black truncate">{p.username}</span>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                                <motion.button 
                                    whileHover={{ scale: 1.02, rotate: -1 }}
                                    whileTap={{ scale: 0.98 }}
                                    type="submit"
                                    disabled={!newAllianceName.trim() || selectedMembers.length === 0}
                                    className="w-full bg-[#E84855] disabled:opacity-50 text-white font-black uppercase tracking-widest py-4 rounded-xl border-[4px] border-black shadow-[6px_6px_0_#1a1a1a] hover:shadow-[4px_4px_0_#1a1a1a] hover:translate-y-1 transition-all mt-8 text-xl"
                                    style={{ textShadow: '2px 2px 0 black' }}
                                >
                                    Form Alliance
                                </motion.button>
                            </form>
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    <div className="flex-1 overflow-y-auto p-4 space-y-6 relative z-10 scroll-smooth bg-white">
                        <div className="absolute inset-0 halftone-pattern opacity-[0.03] pointer-events-none"></div>
                        {activeTab === 'diary' && isAdmin && !selectedDiaryUserId ? (
                            <div className="space-y-6 max-w-2xl mx-auto">
                                <h4 className="text-black font-black uppercase tracking-tighter text-xl mb-6 flex items-center gap-3">
                                    <div className="bg-[#00E5FF] p-2 rounded-xl border-4 border-black">
                                        <Video className="text-black" size={24} />
                                    </div>
                                    <span style={{ textShadow: '2px 2px 0 #FFD166' }}>Select a Player's Diary Room</span>
                                </h4>
                                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                                    {allUsers.filter((u: any) => u.role !== 'admin').map((p: any) => (
                                        <motion.button 
                                            whileHover={{ scale: 1.05, rotate: p.id.length % 2 === 0 ? 1 : -1 }}
                                            whileTap={{ scale: 0.95 }}
                                            key={p.id}
                                            onClick={() => setSelectedDiaryUserId(p.id)}
                                            className="flex flex-col items-center gap-3 p-4 bg-white border-[4px] border-black rounded-2xl hover:bg-[#FFD166] transition-all shadow-[6px_6px_0_#1a1a1a] hover:shadow-[4px_4px_0_#1a1a1a] hover:translate-y-1"
                                        >
                                            <AvatarDisplay user={p} className="w-16 h-16 rounded-full border-4 border-black" />
                                            <span className="text-sm text-black font-black truncate w-full text-center uppercase tracking-wide">{p.username}</span>
                                        </motion.button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <>
                                {activeTab === 'diary' && isAdmin && selectedDiaryUserId && (
                                    <button 
                                        onClick={() => setSelectedDiaryUserId(null)}
                                        className="text-xs text-black font-black uppercase tracking-widest mb-6 flex items-center gap-2 bg-[#FFD166] px-4 py-2 rounded-xl w-fit transition-all border-[3px] border-black shadow-[4px_4px_0_#1a1a1a] hover:translate-y-1 hover:shadow-[2px_2px_0_#1a1a1a]"
                                    >
                                        ← Back to Players
                                    </button>
                                )}
                                {currentMessages.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                                        <div className="bg-[#FF006E] p-6 rounded-3xl border-[6px] border-black shadow-[10px_10px_0_#1a1a1a] rotate-3">
                                            <MessageSquare size={64} className="text-white" />
                                        </div>
                                        <h3 className="text-2xl font-black uppercase tracking-tighter text-black" style={{ textShadow: '2px 2px 0 #FFD166' }}>No messages yet!</h3>
                                        <p className="text-zinc-600 font-bold max-w-sm">Be the first to speak your mind in the house.</p>
                                    </div>
                                ) : (
                                    <AnimatePresence initial={false}>
                                        {currentMessages.map((msg: any) => {
                                            const isMe = msg.userId === user.id;
                                            const sender = allUsers?.find((u: any) => u.id === msg.userId);
                                            const isSenderAdmin = sender?.role === 'admin' || msg.username === 'Admin' || msg.username === 'admin' || msg.userId === 'system';
                                            const displayName = isSenderAdmin ? 'Host' : msg.username;
                                            
                                            return (
                                                <motion.div 
                                                    key={msg.id} 
                                                    initial={{ opacity: 0, scale: 0.8, y: 20 }} 
                                                    animate={{ opacity: 1, scale: 1, y: 0 }} 
                                                    transition={{ duration: 0.3, type: 'spring', bounce: 0.5 }}
                                                    className={`flex gap-3 mb-4 ${isMe ? 'flex-row-reverse' : ''}`}
                                                >
                                                    <div className="relative shrink-0 pt-2">
                                                        <AvatarDisplay user={{ avatar: msg.avatar, username: msg.userName }} className={`w-10 h-10 rounded-full border-[3px] border-black shadow-[4px_4px_0_#1a1a1a] ${isSenderAdmin ? 'bg-[#FF006E]' : 'bg-[#FFD166]'}`} />
                                                    </div>
                                                    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[80%]`}>
                                                        <div className="flex items-baseline gap-2 mb-1 px-1">
                                                            <span className={`text-[10px] font-black uppercase tracking-wider bg-white border-2 border-black px-2 py-0.5 rounded-full ${isSenderAdmin ? 'text-[#FF006E]' : 'text-black'}`}>{displayName}</span>
                                                            {msg.timestamp && (
                                                                <span className="text-[10px] text-zinc-500 font-bold">
                                                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className={`p-3 rounded-2xl text-sm font-bold border-[3px] border-black shadow-[4px_4px_0_#1a1a1a] relative
                                                            ${isMe 
                                                                ? (activeTab === 'house' ? 'bg-[#FFD166] text-black' 
                                                                : activeTab === 'jury' ? 'bg-[#8338EC] text-white' 
                                                                : activeTab === 'diary' ? 'bg-[#00E5FF] text-black' 
                                                                : 'bg-[#FF006E] text-white') 
                                                                : (isSenderAdmin ? 'bg-black text-white' 
                                                                : 'bg-white text-black')} 
                                                            ${isMe ? 'rounded-tr-sm' : 'rounded-tl-sm'}`}
                                                        >
                                                            {msg.content}
                                                            {/* Comic speech bubble tail */}
                                                            <div className={`absolute top-0 w-4 h-4 ${isMe ? '-right-2 border-r-[3px] border-t-[3px]' : '-left-2 border-l-[3px] border-t-[3px]'} border-black ${isMe ? (activeTab === 'house' ? 'bg-[#FFD166]' : activeTab === 'jury' ? 'bg-[#8338EC]' : activeTab === 'diary' ? 'bg-[#00E5FF]' : 'bg-[#FF006E]') : (isSenderAdmin ? 'bg-black' : 'bg-white')} transform ${isMe ? 'rotate-45 translate-y-1' : '-rotate-45 translate-y-1'}`} style={{ clipPath: isMe ? 'polygon(100% 0, 0 0, 100% 100%)' : 'polygon(0 0, 100% 0, 0 100%)' }}></div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </AnimatePresence>
                                )}
                            </>
                        )}
                        <div ref={messagesEndRef} className="h-4" />
                    </div>

                    {!isSpectator && (activeTab !== 'diary' || !isAdmin || selectedDiaryUserId) ? (
                        <form onSubmit={handleSend} className="p-4 border-t-[6px] border-black bg-[#06D6A0] flex gap-3 shrink-0 relative z-10 w-full rounded-b-lg">
                            <div className="relative flex-1">
                                <input 
                                    type="text"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder={activeTab === 'house' ? "Message house..." : activeTab === 'jury' ? "Message jury..." : activeTab === 'diary' ? "Message host..." : "Message alliance..."}
                                    className="w-full bg-white text-black font-bold pl-4 pr-10 py-3 rounded-xl border-[4px] border-black focus:outline-none focus:translate-y-[-2px] transition-transform text-sm placeholder:text-zinc-400 shadow-[4px_4px_0_#1a1a1a]"
                                />
                            </div>
                            <motion.button 
                                whileHover={{ scale: 1.05, rotate: 5 }}
                                whileTap={{ scale: 0.95 }}
                                type="submit"
                                disabled={!message.trim()}
                                className={`
                                    ${activeTab === 'house' ? 'bg-[#FFD166]' : activeTab === 'jury' ? 'bg-[#8338EC]' : activeTab === 'diary' ? 'bg-[#00E5FF]' : 'bg-[#FF006E]'} 
                                    ${activeTab === 'jury' || activeTab === 'alliance' ? 'text-white' : 'text-black'}
                                    disabled:opacity-50 disabled:shadow-[4px_4px_0_rgba(26,26,26,0.5)] border-[4px] border-black p-2 rounded-xl shadow-[4px_4px_0_#1a1a1a] transition-all flex items-center justify-center w-14 h-14 shrink-0
                                `}
                            >
                                <Send size={24} className={message.trim() ? "translate-x-0.5 -translate-y-0.5 transition-transform" : ""} />
                            </motion.button>
                        </form>
                    ) : (
                        <div className="p-4 border-t-[6px] border-black bg-zinc-200 text-center text-black font-black uppercase tracking-widest shrink-0 relative z-10 rounded-b-lg">
                            {activeTab === 'diary' && isAdmin && !selectedDiaryUserId ? "Select a player to chat" : "Spectators cannot chat"}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

const JuryVotingPhase = ({ vg, activePlayers, allUsers, userId, isAdmin, onVote, onTally }: any) => {
    const totalPlayers = vg.activePlayers?.length || 16;
    const preJurySize = Math.max(0, totalPlayers - 11);
    const juryIds = vg.evictedUserIds.slice(preJurySize);
    const isJury = juryIds.includes(userId);
    const hasVoted = vg.juryVotes?.[userId] !== undefined;

    return (
        <div className="space-y-8 text-center bg-white p-8 rounded-3xl border-[8px] border-black shadow-[12px_12px_0_#1a1a1a] relative overflow-hidden">
            <div className="absolute inset-0 halftone-pattern opacity-[0.03] pointer-events-none"></div>
            
            <h4 className="inline-block bg-[#8338EC] text-white px-6 py-2 rounded-xl text-2xl font-black uppercase tracking-tighter border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform -rotate-2 mb-6 text-center">
                Jury Voting
            </h4>
            <div className="bg-[#FFD166] p-4 rounded-xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform rotate-1 mb-8 max-w-xl mx-auto">
                <p className="text-black font-bold text-sm uppercase tracking-wide">
                    The Final 2 are <span className="font-black text-[#E84855]">{activePlayers.map((p: any) => p.username).join(' and ')}</span>.<br/>
                    The Jury must now vote for the winner of Virtual Big Cocos!
                </p>
            </div>
            
            <div className="flex flex-wrap justify-center gap-8 relative z-10">
                {activePlayers.map((p: any, index: number) => {
                    const votes = Object.values(vg.juryVotes || {}).filter(v => v === p.id).length;
                    const rotateClass = index % 2 === 0 ? '-rotate-3' : 'rotate-3';
                    const bgColor = index % 2 === 0 ? 'bg-[#00E5FF]' : 'bg-[#FF006E]';
                    return (
                        <div key={p.id} className="flex flex-col items-center">
                            <div className={`bg-white border-[6px] border-black p-4 rounded-2xl flex flex-col items-center w-48 mb-4 shadow-[8px_8px_0_#1a1a1a] transform ${rotateClass} hover:rotate-0 transition-transform`}>
                                <AvatarDisplay user={p} className={`w-20 h-20 rounded-full mb-3 border-[4px] border-black ${bgColor}`} />
                                <span className="text-lg text-black font-black uppercase tracking-tighter truncate w-full">{p.username}</span>
                                {isAdmin && (
                                    <span className="bg-black text-white px-3 py-1 rounded-full font-bold text-xs mt-2 border-2 border-transparent">{votes} Votes</span>
                                )}
                            </div>
                            {isJury && !hasVoted && (
                                <motion.button 
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => onVote(p.id)}
                                    className="bg-[#06D6A0] hover:bg-[#05b586] text-black font-black uppercase tracking-widest py-3 px-6 rounded-xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transition-all text-xs w-full"
                                >
                                    Vote
                                </motion.button>
                            )}
                            {isJury && hasVoted && vg.juryVotes[userId] === p.id && (
                                <div className="bg-[#FFD166] border-[3px] border-black px-4 py-2 rounded-xl text-black text-xs font-black uppercase tracking-widest mt-2 shadow-[2px_2px_0_#1a1a1a] transform -rotate-6">Voted!</div>
                            )}
                        </div>
                    );
                })}
            </div>

            {isAdmin && (
                <div className="mt-8 pt-8 border-t-[6px] border-black border-dashed relative z-10">
                    <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onTally}
                        className="bg-[#E84855] hover:bg-[#d63d4a] text-white font-black uppercase tracking-widest py-4 px-10 rounded-xl border-[4px] border-black shadow-[6px_6px_0_#1a1a1a] hover:shadow-[4px_4px_0_#1a1a1a] hover:translate-y-1 transition-all text-lg"
                        style={{ textShadow: '2px 2px 0 black' }}
                    >
                        Reveal Winner
                    </motion.button>
                </div>
            )}
        </div>
    );
};

const FinalePhase = ({ vg, activePlayers, allUsers }: any) => {
    const voteCounts: Record<string, number> = {};
    activePlayers.forEach((p: any) => voteCounts[p.id] = 0);
    
    Object.values(vg.juryVotes || {}).forEach((votedId: any) => {
        if (voteCounts[votedId] !== undefined) {
            voteCounts[votedId]++;
        }
    });

    const sortedFinalists = [...activePlayers].sort((a, b) => {
        const diff = voteCounts[b.id] - voteCounts[a.id];
        if (diff !== 0) return diff;
        return Math.random() - 0.5;
    });
    const winner = sortedFinalists[0];
    const runnerUp = sortedFinalists[1];

    return (
        <div className="space-y-8 text-center animate-in fade-in zoom-in duration-700 bg-[#FFD166] p-8 rounded-3xl border-[8px] border-black shadow-[12px_12px_0_#1a1a1a] relative overflow-hidden">
            <div className="absolute inset-0 halftone-pattern opacity-10 pointer-events-none mix-blend-overlay"></div>
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-[#FF006E] rounded-full mix-blend-multiply opacity-50 blur-2xl"></div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-[#00E5FF] rounded-full mix-blend-multiply opacity-50 blur-2xl"></div>
            
            <div className="relative z-10 w-fit mx-auto mb-6 transform -rotate-6">
                <div className="bg-white border-[6px] border-black p-4 rounded-full shadow-[8px_8px_0_#1a1a1a]">
                    <Trophy className="text-[#FFD166]" size={64} style={{ filter: 'drop-shadow(2px 2px 0px #1a1a1a)' }} />
                </div>
            </div>
            
            <div className="relative z-10 space-y-4 mb-12">
                <h2 className="text-4xl md:text-6xl font-black text-black uppercase tracking-tighter" style={{ textShadow: '4px 4px 0 #FF006E, -2px -2px 0 white' }}>
                    {winner?.username}<br/>Wins!
                </h2>
                <div className="inline-block bg-white border-[4px] border-black px-6 py-2 rounded-xl shadow-[4px_4px_0_#1a1a1a] transform rotate-2">
                    <p className="text-xl font-bold text-black uppercase tracking-widest">
                        Vote: <span className="text-[#FF006E] font-black">{voteCounts[winner?.id || '']}</span> - <span className="text-zinc-500">{voteCounts[runnerUp?.id || '']}</span>
                    </p>
                </div>
            </div>
            
            <div className="flex flex-wrap justify-center items-end gap-12 relative z-10 mt-8">
                <div className="flex flex-col items-center">
                    <div className="bg-white border-[6px] border-black p-6 rounded-3xl flex flex-col items-center w-64 shadow-[12px_12px_0_#FF006E] transform -rotate-3 hover:rotate-0 transition-transform relative">
                        <div className="absolute -top-6 -right-6 bg-[#00E5FF] w-16 h-16 rounded-full border-[4px] border-black flex items-center justify-center shadow-[4px_4px_0_#1a1a1a] z-20">
                            <Star className="text-white fill-white animate-spin-slow" size={32} />
                        </div>
                        <AvatarDisplay user={winner || {}} className="w-32 h-32 rounded-full mb-4 border-[6px] border-[#FFD166] shadow-[4px_4px_0_#1a1a1a]" />
                        <span className="text-2xl text-black font-black uppercase tracking-tighter truncate w-full mb-1">{winner?.username}</span>
                        <span className="bg-black text-[#FFD166] px-4 py-1 rounded-full font-bold uppercase tracking-widest text-sm border-2 border-transparent">Winner</span>
                    </div>
                </div>
                {runnerUp && (
                    <div className="flex flex-col items-center">
                        <div className="bg-zinc-100 border-[4px] border-black p-4 rounded-2xl flex flex-col items-center w-48 shadow-[8px_8px_0_#1a1a1a] transform rotate-3 hover:rotate-0 transition-transform">
                            <AvatarDisplay user={runnerUp} className="w-20 h-20 rounded-full mb-3 border-[4px] border-zinc-400 shadow-[2px_2px_0_#1a1a1a]" />
                            <span className="text-lg text-black font-black uppercase tracking-tighter truncate w-full mb-1">{runnerUp.username}</span>
                            <span className="bg-zinc-800 text-white px-3 py-1 rounded-full font-bold uppercase tracking-widest text-xs">Runner-Up</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const HouseguestRatingsModal = ({ vg, user, houseguests, onPatchState, onClose }: any) => {
    const currentWeek = vg.week;
    const myRatings = vg.ratings?.[currentWeek]?.[user.id] || {};
    const [ratings, setRatings] = useState<Record<string, number>>(myRatings);

    const handleRate = (hgId: string, rating: number) => {
        setRatings(prev => ({ ...prev, [hgId]: rating }));
    };

    const handleSave = () => {
        onPatchState((prev: any) => {
            const currentRatings = prev.virtualGame.ratings || {};
            const weekRatings = currentRatings[currentWeek] || {};
            
            return {
                virtualGame: {
                    ...prev.virtualGame,
                    ratings: {
                        ...currentRatings,
                        [currentWeek]: {
                            ...weekRatings,
                            [user.id]: ratings
                        }
                    }
                }
            };
        });
        onClose();
    };

    // Filter to only active houseguests
    const activeHouseguests = houseguests.filter((hg: any) => hg.status === 'active');

    // Calculate average ratings for the current week
    const weekRatings = vg.ratings?.[currentWeek] || {};
    const averages: Record<string, number> = {};
    
    activeHouseguests.forEach((hg: any) => {
        let total = 0;
        let count = 0;
        Object.values(weekRatings).forEach((userRatings: any) => {
            if (userRatings[hg.id] !== undefined) {
                total += userRatings[hg.id];
                count++;
            }
        });
        averages[hg.id] = count > 0 ? total / count : 0;
    });

    // Sort houseguests by average rating (descending)
    const sortedHouseguests = [...activeHouseguests].sort((a, b) => (averages[b.id] || 0) - (averages[a.id] || 0));

    return (
        <div className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-4 select-none overflow-y-auto backdrop-blur-md animate-in fade-in">
            <div className="w-full max-w-2xl bg-white border-[8px] border-black rounded-[40px] overflow-hidden shadow-[16px_16px_0_#1a1a1a] relative flex flex-col max-h-[90vh] transform rotate-1">
                <div className="absolute inset-0 halftone-pattern opacity-[0.03] pointer-events-none"></div>
                
                <div className="bg-[#FF006E] p-6 border-b-[6px] border-black flex justify-between items-center sticky top-0 z-10 shrink-0 relative overflow-hidden">
                    <div className="absolute inset-0 halftone-pattern opacity-10 pointer-events-none mix-blend-overlay"></div>
                    <h3 className="font-black text-2xl text-white uppercase tracking-tighter flex items-center gap-3 relative z-10" style={{ textShadow: '2px 2px 0 black' }}>
                        <div className="bg-white p-2 rounded-xl border-[3px] border-black shadow-[3px_3px_0_#1a1a1a]">
                            <Star className="text-[#FF006E]" size={24} />
                        </div>
                        Rate Houseguests
                    </h3>
                    <motion.button 
                        whileHover={{ scale: 1.1, rotate: 90 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={onClose} 
                        className="bg-white text-black p-2 rounded-xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transition-all relative z-10"
                    >
                        <XCircle size={24} />
                    </motion.button>
                </div>

                <div className="p-6 md:p-8 overflow-y-auto flex-1 space-y-8 relative z-10">
                    <div className="bg-[#FFD166] p-4 rounded-2xl border-[4px] border-black shadow-[4px_4px_0_#1a1a1a] transform -rotate-1 text-center">
                        <p className="text-black text-xs font-black uppercase tracking-widest leading-relaxed">
                            Rate the remaining houseguests from 1 to 5 stars for {currentWeek === 0 ? 'Pre-Season' : `Week ${currentWeek}`}.
                        </p>
                    </div>

                    <div className="space-y-6">
                        {sortedHouseguests.map((hg: any, idx: number) => {
                            const currentRating = ratings[hg.id] || 0;
                            const avg = averages[hg.id] || 0;
                            const rotateClass = idx % 2 === 0 ? 'rotate-1' : '-rotate-1';
                            
                            return (
                                <div key={hg.id} className={`bg-white p-5 rounded-3xl border-[4px] border-black flex flex-col sm:flex-row items-center justify-between gap-6 shadow-[6px_6px_0_#1a1a1a] transition-all hover:translate-y-[-4px] hover:shadow-[10px_10px_0_#1a1a1a] transform ${rotateClass}`}>
                                    <div className="flex items-center gap-5 w-full sm:w-auto">
                                        <div className="relative">
                                            <img src={hg.imageUrl} className="w-16 h-16 rounded-full object-cover border-[4px] border-black shadow-[3px_3px_0_#1a1a1a]" referrerPolicy="no-referrer" />
                                            {avg > 4 && (
                                                <div className="absolute -top-2 -right-2 bg-[#06D6A0] p-1 rounded-full border-[2px] border-black shadow-[2px_2px_0_#1a1a1a]">
                                                    <Star size={10} fill="black" className="text-black" />
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <div className="text-black font-black uppercase text-xl tracking-tighter leading-none mb-1">{hg.name}</div>
                                            <div className="flex items-center gap-1 bg-black text-[#FFD166] px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest w-fit border-2 border-transparent">
                                                Avg: {avg > 0 ? avg.toFixed(1) : '—'} <Star size={10} className="fill-[#FFD166]" />
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 bg-zinc-100 p-3 rounded-2xl border-[3px] border-black shadow-inner">
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <motion.button
                                                key={star}
                                                whileHover={{ scale: 1.2, rotate: 15 }}
                                                whileTap={{ scale: 0.8 }}
                                                onClick={() => handleRate(hg.id, star)}
                                                className={`p-1 transition-colors ${currentRating >= star ? 'text-[#FFD166]' : 'text-zinc-300 hover:text-[#FFD166]/50'}`}
                                            >
                                                <Star 
                                                    size={28} 
                                                    fill={currentRating >= star ? "currentColor" : "none"} 
                                                    strokeWidth={3}
                                                    className={currentRating >= star ? "drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]" : ""} 
                                                />
                                            </motion.button>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                        {sortedHouseguests.length === 0 && (
                            <div className="text-center text-zinc-400 py-12 font-black uppercase tracking-widest border-[4px] border-black border-dashed rounded-3xl">
                                No active houseguests to rate.
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white p-6 border-t-[6px] border-black shrink-0 relative overflow-hidden">
                    <div className="absolute inset-0 halftone-pattern opacity-[0.05] pointer-events-none"></div>
                    <motion.button 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleSave}
                        className="w-full bg-[#8338EC] hover:bg-[#7024db] text-white font-black uppercase tracking-widest py-5 rounded-2xl border-[4px] border-black shadow-[8px_8px_0_#1a1a1a] transition-all text-lg relative z-10"
                        style={{ textShadow: '2px 2px 0 black' }}
                    >
                        Save Ratings
                    </motion.button>
                </div>
            </div>
        </div>
    );
};

export default BattleArena;
