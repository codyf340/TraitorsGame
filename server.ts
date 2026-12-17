import express from "express";
import compression from "compression";
// import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import http from "http";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { OAuth2Client } from 'google-auth-library';
import { SimState, SimPlayer } from "./types";
import { recalculateUserPoints } from "./pointsHelper";
import { SCORING } from "./constants";

import { MOCK_USERS, INITIAL_GAME_STATE } from "./constants";
import {
  applyCastleGameAction,
  ensureCastleGame,
  sanitizeCastleGameForUser,
  syncMembersAndAssignRoles
} from "./utils/castleGameEngine";

// Data Persistence
const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'storage.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
}

// Mutable Server State
let users = [...MOCK_USERS];
// Deep copy to prevent reference mutation
let gameState = JSON.parse(JSON.stringify(INITIAL_GAME_STATE));
let feedPosts: any[] = [];
let waitlistData: any[] = [];
let serverNotifications: any[] = [];

function ensureMockUsers() {
    const mockUsernames = MOCK_USERS.map(u => u.username.toLowerCase());
    for (const mockUser of MOCK_USERS) {
        if (!users.some(u => u.username.toLowerCase() === mockUser.username.toLowerCase())) {
            users.push({ ...mockUser });
            console.log(`Injected missing mock user: ${mockUser.username}`);
        }
    }
}

function ensureSeason5Migration(): boolean {
    const hgs = gameState.houseguests || [];
    const hasLegacyT4Cast = hgs.length > 0 && hgs.every((h: any) => typeof h.id === 'string' && h.id.startsWith('t4-'));
    const isSeason4Title = gameState.seasonTitle === 'Traitors USA Season 4';

    if (isSeason4Title) {
        gameState.seasonTitle = INITIAL_GAME_STATE.seasonTitle;
    }

    if (hasLegacyT4Cast) {
        gameState.houseguests = JSON.parse(JSON.stringify(INITIAL_GAME_STATE.houseguests));
        const validIds = new Set(gameState.houseguests.map((h: any) => h.id));
        users = users.map((u: any) => {
            const nextDrafted = Array.isArray(u.draftedTeamIds)
                ? u.draftedTeamIds.filter((id: string) => validIds.has(id))
                : [];
            const changed = Array.isArray(u.draftedTeamIds) && nextDrafted.length !== u.draftedTeamIds.length;
            return {
                ...u,
                draftedTeamIds: nextDrafted,
                winnerPickId: u.winnerPickId && validIds.has(u.winnerPickId) ? u.winnerPickId : null,
                ...(changed ? { isDraftLocked: false } : {})
            };
        });
        console.log('Migrated legacy Season 4 cast to Traitors USA Season 5 cast.');
    }

    let castPhotosUpdated = false;
    if (Array.isArray(gameState.houseguests) && gameState.houseguests.length > 0) {
        const defaultPhotoById = new Map(
            INITIAL_GAME_STATE.houseguests.map((h) => [h.id, h.imageUrl])
        );
        gameState.houseguests = gameState.houseguests.map((h: any) => {
            const defaultPhoto = defaultPhotoById.get(h.id);
            const needsPhotoUpgrade =
                !!defaultPhoto &&
                (!h.imageUrl ||
                    typeof h.imageUrl !== 'string' ||
                    h.imageUrl.includes('api.dicebear.com'));
            if (needsPhotoUpgrade) {
                castPhotosUpdated = true;
                return { ...h, imageUrl: defaultPhoto };
            }
            return h;
        });
    }

    let prizeUpdated = false;
    if (typeof gameState.prizePotBase !== 'number') {
        gameState.prizePotBase = 50;
        prizeUpdated = true;
    }
    if (typeof gameState.prizePotTarget !== 'number') {
        gameState.prizePotTarget = 100;
        prizeUpdated = true;
    }
    if (!gameState.episodePrize || typeof gameState.episodePrize !== 'object') {
        const legacy = gameState.weeklyPrize;
        if (legacy && typeof legacy === 'object') {
            gameState.episodePrize = {
                currentEpisode: typeof legacy.currentWeek === 'number' && legacy.currentWeek >= 1 ? legacy.currentWeek : 1,
                episodeReward: typeof legacy.weeklyReward === 'number' && legacy.weeklyReward >= 1 ? legacy.weeklyReward : 5,
                isEpisodeLocked: !!legacy.isWeekLocked,
                picks: legacy.picks && typeof legacy.picks === 'object' ? legacy.picks : {},
                history: Array.isArray(legacy.history)
                    ? legacy.history.map((r: any) => ({
                        episode: r.episode ?? r.week ?? 1,
                        roundType: (r.episode ?? r.week ?? 1) === 1 ? 'traitor_selection' : 'elimination',
                        rewardAmount: Number(r.rewardAmount) || 5,
                        earnedAmount: Number(r.earnedAmount) || 0,
                        selectedIds: Array.isArray(r.selectedIds) ? r.selectedIds : (Array.isArray(r.eliminatedIds) ? r.eliminatedIds : []),
                        selectedNames: Array.isArray(r.selectedNames) ? r.selectedNames : (Array.isArray(r.eliminatedNames) ? r.eliminatedNames : []),
                        winnerUserIds: Array.isArray(r.winnerUserIds) ? r.winnerUserIds : [],
                        winnerUsernames: Array.isArray(r.winnerUsernames) ? r.winnerUsernames : [],
                        settledAt: Number(r.settledAt) || Date.now()
                    }))
                    : []
            };
        } else {
            gameState.episodePrize = {
                currentEpisode: 1,
                episodeReward: 5,
                isEpisodeLocked: false,
                picks: {},
                history: []
            };
        }
        prizeUpdated = true;
    } else {
        if (typeof gameState.episodePrize.currentEpisode !== 'number' || gameState.episodePrize.currentEpisode < 1) {
            gameState.episodePrize.currentEpisode = 1;
            prizeUpdated = true;
        }
        if (typeof gameState.episodePrize.episodeReward !== 'number' || gameState.episodePrize.episodeReward < 1) {
            gameState.episodePrize.episodeReward = 5;
            prizeUpdated = true;
        }
        if (typeof gameState.episodePrize.isEpisodeLocked !== 'boolean') {
            gameState.episodePrize.isEpisodeLocked = false;
            prizeUpdated = true;
        }
        if (!gameState.episodePrize.picks || typeof gameState.episodePrize.picks !== 'object') {
            gameState.episodePrize.picks = {};
            prizeUpdated = true;
        }
        if (!Array.isArray(gameState.episodePrize.history)) {
            gameState.episodePrize.history = [];
            prizeUpdated = true;
        }
    }
    if ('prizePotBoosts' in gameState) {
        delete gameState.prizePotBoosts;
        prizeUpdated = true;
    }
    if ('weeklyPrize' in gameState) {
        delete gameState.weeklyPrize;
        prizeUpdated = true;
    }

    let featureToggleUpdated = false;
    if (typeof gameState.isPredictionsDisabled !== 'boolean') {
        gameState.isPredictionsDisabled = true;
        featureToggleUpdated = true;
    }
    if (typeof gameState.isDraftSwapEnabled !== 'boolean') {
        gameState.isDraftSwapEnabled = false;
        featureToggleUpdated = true;
    }
    if (!gameState.castleDefaultPausedApplied) {
        const ensuredCastle = ensureCastleGame(gameState.castleGame);
        ensuredCastle.isEnabled = false;
        gameState.castleGame = ensuredCastle;
        gameState.castleDefaultPausedApplied = true;
        featureToggleUpdated = true;
    }

    return hasLegacyT4Cast || isSeason4Title || castPhotosUpdated || prizeUpdated || featureToggleUpdated;
}


// MongoDB Schemas
const UserSchema = new mongoose.Schema({}, { strict: false });
const GameStateSchema = new mongoose.Schema({}, { strict: false });
const FeedPostSchema = new mongoose.Schema({}, { strict: false });
const HouseguestSchema = new mongoose.Schema({}, { strict: false });
const NotificationSchema = new mongoose.Schema({}, { strict: false });
const BugReportSchema = new mongoose.Schema({
    userId: String,
    username: String,
    description: String,
    timestamp: Number,
    status: { type: String, default: 'open' }
});
const WaitlistSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    timestamp: { type: Number, default: Date.now }
});

const UserModel = mongoose.model('User', UserSchema);
const GameStateModel = mongoose.model('GameState', GameStateSchema);
const FeedPostModel = mongoose.model('FeedPost', FeedPostSchema);
const HouseguestModel = mongoose.model('Houseguest', HouseguestSchema);
const NotificationModel = mongoose.model('Notification', NotificationSchema);
const BugReportModel = mongoose.model('BugReport', BugReportSchema);
const WaitlistModel = mongoose.model('Waitlist', WaitlistSchema);

// Database Connection
let isMongoConnected = false;
let isDataLoaded = false;

async function connectDB() {
    if (process.env.MONGODB_URI) {
        try {
            await mongoose.connect(process.env.MONGODB_URI);
            isMongoConnected = true;
            console.log("Connected to MongoDB");
            await loadData();
        } catch (error) {
            console.error("MongoDB connection error:", error);
        }
    } else {
        console.warn("WARNING: No MONGODB_URI provided. Data will be stored locally and LOST on restart/redeploy.");
        console.log("To persist data, set MONGODB_URI environment variable.");
        loadDataFromFile();
    }
}

function loadDataFromFile() {
    if (fs.existsSync(DATA_FILE)) {
        try {
            const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
            if (data.users && Array.isArray(data.users) && data.users.length > 0) {
                users = data.users.map((u: any) => ({
                    ...u,
                    id: u.id || u._id || `user-${Math.random().toString(36).substr(2, 9)}`
                }));
            } else {
                // Fallback to MOCK_USERS if no users found in file
                users = [...MOCK_USERS];
            }
            if (data.gameState) gameState = data.gameState;
            if (data.feedPosts) feedPosts = data.feedPosts;
            if (data.waitlistData) waitlistData = data.waitlistData;
            if (data.serverNotifications) serverNotifications = data.serverNotifications;
            ensureMockUsers();
            const migrated = ensureSeason5Migration();
            console.log("Loaded data from storage.json");
            isDataLoaded = true;
            if (migrated) {
                fs.writeFileSync(DATA_FILE, JSON.stringify({ users, gameState, feedPosts, waitlistData, serverNotifications }, null, 2));
            }
        } catch (error) {
            console.error("Failed to load data from storage.json:", error);
            users = [...MOCK_USERS];
            isDataLoaded = true; // Even if failed, we consider it loaded (as empty/default) for file mode
        }
    } else {
        users = [...MOCK_USERS];
        isDataLoaded = true;
    }
}

// Helper for delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function loadData() {
    if (isMongoConnected) {
        try {
            console.log("Attempting to load data from MongoDB...");
            
            // 1. Load Users
            let dbUsers: any[] = [];
            try {
                dbUsers = await UserModel.find({}).lean();
                if (dbUsers.length > 0) {
                    console.log(`Found ${dbUsers.length} users in MongoDB.`);
                } else {
                    console.log("No users found in MongoDB collection (collection is empty).");
                }
            } catch (err) {
                console.error("Error fetching Users from MongoDB:", err);
            }

            if (dbUsers && dbUsers.length > 0) {
                users = dbUsers.map(u => {
                    const { _id, __v, ...rest } = u as any;
                    return { id: rest.id || rest._id?.toString(), ...rest };
                }) as any;
            } else {
                console.log("Initializing with MOCK_USERS.");
                users = [...MOCK_USERS];
            }

            // 2. Load GameState
            let allGameStates: any[] = [];
            try {
                allGameStates = await GameStateModel.find({}).lean();
                if (allGameStates.length > 0) {
                    console.log(`Found ${allGameStates.length} GameState documents in MongoDB.`);
                } else {
                    console.log("No GameState documents found in MongoDB.");
                }
            } catch (err) {
                console.error("Error fetching GameState from MongoDB:", err);
            }

            console.log(`DEBUG: Found ${allGameStates.length} GameState documents in DB.`);
            
            let dbGameState;
            
            if (allGameStates.length > 0) {
                // Prefer 'global_state' if it exists
                dbGameState = allGameStates.find((gs: any) => gs.id === 'global_state');
                
                if (!dbGameState) {
                    // Otherwise take the first one available
                    console.log("DEBUG: No 'global_state' doc found. Using first available document.");
                    dbGameState = allGameStates[0];
                }
            }

            if (dbGameState) {
                console.log("Found GameState in MongoDB.");
                const { _id, __v, ...rest } = dbGameState as any;
                const { houseguests, ...gameStateData } = rest as any;
                
                // Merge into current state
                gameState = { ...gameState, ...gameStateData };
                
                // Ensure ID is set for future saves
                if (gameState.id !== 'global_state') {
                    console.log("DEBUG: Marking loaded state as 'global_state' for future persistence.");
                    gameState.id = 'global_state';
                }

                console.log("Loaded GameState Prediction Windows:", JSON.stringify(gameState.predictionWindows));
                console.log("Loaded GameState isSeasonStarted:", gameState.isSeasonStarted);
            } else {
                // Safety Check: If we found Users but no GameState, this is suspicious.
                // However, for a fresh install, this is possible.
                // We will log a warning but proceed with initialization.
                if (users.length > MOCK_USERS.length) {
                     console.warn("WARNING: Users exist but GameState is missing! This might indicate data loss or a partial load.");
                }

                console.log("No GameState found in MongoDB after retries. Using INITIAL_GAME_STATE.");
                // Ensure we save this initial state as global_state on first save
                gameState.id = 'global_state';
            }

            // 3. Load Houseguests
            const dbHouseguests = await HouseguestModel.find({}).lean();
            console.log(`Found ${dbHouseguests.length} houseguests in MongoDB.`);
            
            // If we have houseguests in DB, use them. 
            // If DB is empty but we have a game state, it means houseguests were deleted.
            // If both are empty, we keep the INITIAL_HOUSEGUESTS from constants.
            if (dbHouseguests.length > 0) {
                gameState.houseguests = dbHouseguests.map(h => {
                    const { _id, __v, ...rest } = h as any;
                    return { id: rest.id || rest._id?.toString(), ...rest };
                }) as any;
            } else if (dbGameState) {
                gameState.houseguests = [];
            }

            // 4. Load Feed Posts
            const dbFeedPosts = await FeedPostModel.find({}).lean();
            if (dbFeedPosts.length > 0) {
                console.log(`Found ${dbFeedPosts.length} feed posts in MongoDB.`);
                feedPosts = dbFeedPosts.map(p => {
                    const { _id, __v, ...rest } = p as any;
                    return { id: rest.id || rest._id?.toString(), ...rest };
                }) as any;
            }

            // 5. Load Notifications
            try {
                const dbNotifs = await NotificationModel.find({}).lean();
                if (dbNotifs.length > 0) {
                    console.log(`Found ${dbNotifs.length} notifications in MongoDB.`);
                    serverNotifications = dbNotifs.map(n => {
                        const { _id, __v, ...rest } = n as any;
                        return { id: rest.id || rest._id?.toString(), ...rest };
                    }) as any;
                }
            } catch (err) {
                console.error("Error loading notifications from MongoDB:", err);
            }

            ensureMockUsers();
            const migrated = ensureSeason5Migration();
            console.log("Data loading complete.");
            isDataLoaded = true;
            if (migrated) {
                await saveData('all');
            }
        } catch (error) {
            console.error("CRITICAL ERROR: Failed to load data from MongoDB:", error);
            // Do NOT fallback to MOCK_USERS here to avoid overwriting DB on next save
            // If DB connection exists but query fails, we should probably halt or retry, 
            // but for now we keep the empty state or whatever was there to prevent destructive saves.
            isDataLoaded = false; // Prevent saving if load failed
        }
    } else {
        loadDataFromFile();
    }
}

async function saveData(type: 'users' | 'gamestate' | 'feed' | 'notifications' | 'all' = 'all') {
    if (isMongoConnected) {
        if (!isDataLoaded) {
            console.warn("Skipping save to MongoDB because data has not been loaded yet.");
            return;
        }

        try {
            // Safety Check: Do not save if we have 0 users but are connected to Mongo
            // unless we are sure we want to (e.g. initial setup). 
            // But usually we should have at least the admin.
            if (users.length === 0 && type !== 'users') {
                console.warn("Skipping save to MongoDB because users array is empty.");
                // We might still want to save gamestate if explicitly requested, but usually users come first.
            }

            // Save Users
            if (type === 'users' || type === 'all') {
                const userOps = users.map(user => ({
                    updateOne: {
                        filter: { id: user.id },
                        update: { $set: user },
                        upsert: true
                    }
                }));
                if (userOps.length > 0) {
                    await UserModel.bulkWrite(userOps);
                }
            }
            
            // Save GameState
            if (type === 'gamestate' || type === 'all') {
                const { houseguests, ...gameStateWithoutHouseguests } = gameState;
                // Remove _id if it exists to prevent immutable field error
                // @ts-ignore
                delete gameStateWithoutHouseguests._id;
                
                // Ensure we save with the global ID
                const stateToSave = { ...gameStateWithoutHouseguests, id: 'global_state' };
                
                // Use findOneAndUpdate with upsert to ensure we always update the single document
                await GameStateModel.findOneAndUpdate({ id: 'global_state' }, { $set: stateToSave }, { upsert: true, returnDocument: 'after' });
                console.log("Saved GameState to MongoDB:", JSON.stringify(stateToSave.predictionWindows));
                console.log("Saved GameState isSeasonStarted:", stateToSave.isSeasonStarted);

                // Synchronize houseguests collection with gameState.houseguests
                const currentHgIds = (gameState.houseguests || []).map(h => h.id);
                
                // Delete houseguests not in the current list
                await HouseguestModel.deleteMany({ id: { $nin: currentHgIds } });
                
                // Update or insert current houseguests
                if (gameState.houseguests && gameState.houseguests.length > 0) {
                    const hgOps = gameState.houseguests.map(hg => ({
                        updateOne: {
                            filter: { id: hg.id },
                            update: { $set: hg },
                            upsert: true
                        }
                    }));
                    await HouseguestModel.bulkWrite(hgOps);
                }
            }

            // Save Feed
            if (type === 'feed' || type === 'all') {
                const currentPostIds = feedPosts.map(p => p.id);
                
                // Delete posts not in the current list
                await FeedPostModel.deleteMany({ id: { $nin: currentPostIds } });

                if (feedPosts.length > 0) {
                    const feedOps = feedPosts.map(post => ({
                        updateOne: {
                            filter: { id: post.id },
                            update: { $set: post },
                            upsert: true
                        }
                    }));
                    await FeedPostModel.bulkWrite(feedOps);
                }
            }

            // Save Notifications
            if (type === 'notifications' || type === 'all') {
                const currentNotifIds = serverNotifications.map(n => n.id);
                await NotificationModel.deleteMany({ id: { $nin: currentNotifIds } });

                if (serverNotifications.length > 0) {
                    const notifOps = serverNotifications.map(n => ({
                        updateOne: {
                            filter: { id: n.id },
                            update: { $set: n },
                            upsert: true
                        }
                    }));
                    await NotificationModel.bulkWrite(notifOps);
                }
            }
        } catch (error) {
            console.error("Failed to save data to MongoDB:", error);
        }
    } else {
        try {
            await fs.promises.writeFile(DATA_FILE, JSON.stringify({ users, gameState, feedPosts, waitlistData, serverNotifications }, null, 2));
        } catch (error) {
            console.error("Failed to save data to storage.json:", error);
        }
    }
}

// Game Types
interface Player {
    id: string;
    username: string;
    avatar?: string;
    socket: WebSocket;
    roomId?: string;
    score: number;
    choice?: 'physical' | 'mental' | 'social';
}

// Simulation State
let simState: SimState = {
    status: 'lobby',
    players: [],
    nomineeIds: [],
    round: 1,
    chat: [],
    alliances: []
};

function addSystemMessage(content: string) {
    simState.chat.push({
        id: Math.random().toString(36).substring(7),
        senderId: 'system',
        senderUsername: 'SYSTEM',
        content,
        timestamp: Date.now(),
        type: 'system'
    });
    if (simState.chat.length > 100) simState.chat.shift();
}

const SIM_TRIVIA_QUESTIONS = [
    { q: "Where is The Traitors USA filmed?", a: "Ardross Castle" },
    { q: "How many players can each pool member draft?", a: "2" },
    { q: "What protects a Faithful from being murdered at night?", a: "Shield" },
    { q: "What is the name of the host of The Traitors USA?", a: "Alan Cumming" },
    { q: "Where do players vote to banish someone?", a: "Round Table" },
    { q: "How many female players can you draft in this pool?", a: "1" },
    { q: "How many male players can you draft in this pool?", a: "1" },
    { q: "Where do the Traitors meet secretly at night?", a: "The Turret" }
];

function startCompetition(type: 'hoh' | 'veto') {
    const hohTypes: ('clicker' | 'trivia' | 'memory')[] = ['clicker', 'trivia', 'memory'];
    const vetoTypes: ('reaction' | 'math' | 'trivia')[] = ['reaction', 'math', 'trivia'];
    
    const selectedType = type === 'hoh' 
        ? hohTypes[Math.floor(Math.random() * hohTypes.length)]
        : vetoTypes[Math.floor(Math.random() * vetoTypes.length)];
        
    simState.compType = selectedType;
    
    if (selectedType === 'trivia') {
        simState.compData = SIM_TRIVIA_QUESTIONS[Math.floor(Math.random() * SIM_TRIVIA_QUESTIONS.length)];
    } else if (selectedType === 'math') {
        const a = Math.floor(Math.random() * 50);
        const b = Math.floor(Math.random() * 50);
        simState.compData = { q: `${a} + ${b} = ?`, a: (a + b).toString() };
    } else if (selectedType === 'memory') {
        const icons = ['🍎', '🍌', '🍒', '🍇', '🍋', '🍉'];
        const sequence = icons.sort(() => Math.random() - 0.5).slice(0, 4);
        simState.compData = { sequence };
    } else {
        simState.compData = null;
    }
}

let simTimer: NodeJS.Timeout | null = null;

function broadcastSim() {
    const payload = JSON.stringify({ type: 'SIM_UPDATE', state: simState });
    simState.players.forEach(p => {
        const player = players[p.id];
        if (player) player.socket.send(payload);
    });
}

function startSimTimer(seconds: number, onComplete: () => void) {
    if (simTimer) clearInterval(simTimer);
    simState.timer = seconds;
    broadcastSim();

    simTimer = setInterval(() => {
        if (simState.timer && simState.timer > 0) {
            simState.timer -= 1;
            broadcastSim();
        } else {
            if (simTimer) clearInterval(simTimer);
            simState.timer = undefined;
            onComplete();
        }
    }, 1000);
}

function advanceSim() {
    const activePlayers = simState.players.filter(p => p.status === 'active');
    
    if (activePlayers.length <= 1 && simState.status !== 'lobby') {
        simState.status = 'results';
        simState.winnerId = activePlayers[0]?.id;
        broadcastSim();
        return;
    }

    if (simState.status === 'hoh_comp') {
        // Find winner of HOH comp
        let winnerId = simState.hohId;
        
        if (!winnerId) {
            const activePlayers = simState.players.filter(p => p.status === 'active');
            if (simState.compType === 'clicker') {
                const winner = activePlayers.reduce((prev, current) => (prev.votes > current.votes) ? prev : current);
                winnerId = winner.id;
            } else {
                winnerId = activePlayers[Math.floor(Math.random() * activePlayers.length)].id;
            }
        }

        simState.hohId = winnerId;
        const hoh = simState.players.find(p => p.id === winnerId);
        addSystemMessage(`${hoh?.username} is the new Head of Household!`);
        simState.players.forEach(p => {
            p.isHoh = p.id === winnerId;
            p.votes = 0; // Reset for next stage
        });
        simState.status = 'nominations';
        startSimTimer(30, () => {
            // Auto nominate if HOH didn't
            if (simState.nomineeIds.length < 2) {
                const activePlayers = simState.players.filter(p => p.status === 'active');
                const eligible = activePlayers.filter(p => p.id !== simState.hohId);
                simState.nomineeIds = eligible.slice(0, 2).map(p => p.id);
                simState.players.forEach(p => {
                    if (simState.nomineeIds.includes(p.id)) p.isNominated = true;
                });
            }
            const noms = simState.players.filter(p => simState.nomineeIds.includes(p.id)).map(p => p.username).join(' and ');
            addSystemMessage(`The nominations are locked: ${noms}.`);
            advanceSim();
        });
    } else if (simState.status === 'final_hoh_p1') {
        if (!simState.finalHohP1WinnerId) {
            const active = simState.players.filter(p => p.status === 'active');
            if (simState.compType === 'clicker') {
                const winner = active.reduce((prev, current) => (prev.votes > current.votes) ? prev : current);
                simState.finalHohP1WinnerId = winner.id;
            } else {
                simState.finalHohP1WinnerId = active[Math.floor(Math.random() * active.length)].id;
            }
        }
        simState.players.forEach(p => p.votes = 0);
        simState.status = 'final_hoh_p2';
        startCompetition('hoh');
        startSimTimer(15, () => advanceSim());
    } else if (simState.status === 'final_hoh_p2') {
        if (!simState.finalHohP2WinnerId) {
            const active = simState.players.filter(p => p.status === 'active');
            const eligible = active.filter(p => p.id !== simState.finalHohP1WinnerId);
            if (simState.compType === 'clicker') {
                const winner = eligible.reduce((prev, current) => (prev.votes > current.votes) ? prev : current);
                simState.finalHohP2WinnerId = winner.id;
            } else {
                simState.finalHohP2WinnerId = eligible[Math.floor(Math.random() * eligible.length)].id;
            }
        }
        simState.players.forEach(p => p.votes = 0);
        simState.status = 'final_hoh_p3';
        startCompetition('hoh');
        startSimTimer(15, () => advanceSim());
    } else if (simState.status === 'final_hoh_p3') {
        if (!simState.finalHohP3WinnerId) {
            const finalists = simState.players.filter(p => p.id === simState.finalHohP1WinnerId || p.id === simState.finalHohP2WinnerId);
            if (simState.compType === 'clicker') {
                const winner = finalists.reduce((prev, current) => (prev.votes > current.votes) ? prev : current);
                simState.finalHohP3WinnerId = winner.id;
            } else {
                simState.finalHohP3WinnerId = finalists[Math.floor(Math.random() * finalists.length)].id;
            }
        }
        simState.hohId = simState.finalHohP3WinnerId;
        simState.status = 'final_eviction';
        startSimTimer(30, () => advanceSim());
    } else if (simState.status === 'final_eviction') {
        if (!simState.evictedId) {
            const active = simState.players.filter(p => p.status === 'active');
            const eligible = active.filter(p => p.id !== simState.hohId);
            const evictedId = eligible[Math.floor(Math.random() * eligible.length)].id;
            simState.evictedId = evictedId;
            simState.players.forEach(p => {
                if (p.id === evictedId) p.status = 'evicted';
            });
        }
        simState.status = 'jury_vote';
        simState.juryVotes = {};
        startSimTimer(30, () => advanceSim());
    } else if (simState.status === 'jury_vote') {
        const finalists = simState.players.filter(p => p.status === 'active');
        const votes = simState.juryVotes || {};
        const counts: Record<string, number> = {};
        finalists.forEach(f => counts[f.id] = 0);
        Object.values(votes).forEach(v => {
            if (counts[v] !== undefined) counts[v]++;
        });
        
        // If no votes, pick random
        if (Object.keys(votes).length === 0) {
            simState.winnerId = finalists[Math.floor(Math.random() * finalists.length)].id;
        } else {
            const winner = finalists.reduce((prev, curr) => (counts[curr.id] > counts[prev.id]) ? curr : prev);
            simState.winnerId = winner.id;
        }
        simState.status = 'results';
    } else if (simState.status === 'nominations') {
        simState.status = 'veto_comp';
        startCompetition('veto');
        startSimTimer(15, () => advanceSim());
    } else if (simState.status === 'veto_comp') {
        // Veto winner is handled by VETO_CLICK
        // If no one clicked, skip ceremony
        if (!simState.vetoId) {
            simState.status = 'eviction';
            startSimTimer(30, () => advanceSim());
        } else {
            simState.status = 'veto_ceremony';
            startSimTimer(20, () => advanceSim());
        }
    } else if (simState.status === 'veto_ceremony') {
        simState.status = 'eviction';
        startSimTimer(30, () => advanceSim());
    } else if (simState.status === 'eviction') {
        // Resolve Eviction
        const nom1 = activePlayers.find(p => p.id === simState.nomineeIds[0]);
        const nom2 = activePlayers.find(p => p.id === simState.nomineeIds[1]);
        
        if (nom1 && nom2) {
            const evictedId = nom1.votes >= nom2.votes ? nom1.id : nom2.id;
            const evicted = simState.players.find(p => p.id === evictedId);
            simState.evictedId = evictedId;
            addSystemMessage(`By a vote of ${Math.max(nom1.votes, nom2.votes)} to ${Math.min(nom1.votes, nom2.votes)}, ${evicted?.username} has been banished from the castle.`);
            simState.players.forEach(p => {
                if (p.id === evictedId) p.status = 'evicted';
                p.isHoh = false;
                p.isNominated = false;
                p.isVetoHolder = false;
                p.votes = 0;
            });
            simState.nomineeIds = [];
            simState.hohId = undefined;
            simState.vetoId = undefined;
            simState.status = 'results';
            simState.round += 1;
            broadcastSim();
            
            // Wait 5 seconds then start next round or end
            setTimeout(() => {
                const remaining = simState.players.filter(p => p.status === 'active');
                if (remaining.length <= 1) {
                    simState.status = 'results';
                    simState.winnerId = remaining[0]?.id;
                    broadcastSim();
                } else if (remaining.length === 3) {
                    simState.status = 'final_hoh_p1';
                    simState.finalHohP1WinnerId = undefined;
                    simState.finalHohP2WinnerId = undefined;
                    simState.finalHohP3WinnerId = undefined;
                    simState.juryVotes = {};
                    simState.players.forEach(p => p.votes = 0);
                    startCompetition('hoh');
                    simState.evictedId = undefined;
                    startSimTimer(15, () => advanceSim());
                } else {
                    simState.status = 'hoh_comp';
                    startCompetition('hoh');
                    simState.evictedId = undefined;
                    startSimTimer(15, () => advanceSim());
                }
            }, 5000);
        }
    }
    broadcastSim();
}

interface Room {
    id: string;
    players: Player[];
    round: number;
    status: 'waiting' | 'playing' | 'finished';
    timer?: NodeJS.Timeout;
}

const rooms: Record<string, Room> = {};
const players: Record<string, Player> = {};
const queues: Record<string, Player[]> = {
    'pressure_cooker': [],
    'rps_duel': [],
    'memory_wall': [],
    'quick_draw': [],
    'trivia': []
};

// Trivia Questions
const TRIVIA_QUESTIONS = [
    { q: "Who hosts The Traitors USA?", a: "Alan Cumming", options: ["Alan Cumming", "Claudia Winkleman", "Karine Vanasse", "Jeff Probst"] },
    { q: "What Scottish castle hosts The Traitors USA?", a: "Ardross Castle", options: ["Ardross Castle", "Edinburgh Castle", "Balmoral Castle", "Stirling Castle"] },
    { q: "What item protects a player from being murdered?", a: "A Shield", options: ["A Shield", "A Dagger", "A Chalice", "A Cloak"] },
    { q: "Where do all players vote to banish a suspected Traitor?", a: "The Round Table", options: ["The Round Table", "The Breakfast Room", "The Armory", "The Library"] },
    { q: "What are the two types of players you draft in this pool?", a: "1 Female and 1 Male", options: ["1 Female and 1 Male", "2 Females", "2 Males", "4 Players"] }
];

async function startServer() {
  await connectDB();
  const app = express();
  app.use(compression());
  const PORT = 3000;
  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
      const pathname = new URL(request.url || '/', 'http://localhost').pathname;
      if (pathname === '/__vite_hmr') {
          return;
      }
      wss.handleUpgrade(request, socket, head, (ws) => {
          wss.emit('connection', ws, request);
      });
  });

  function getPublicGameState() {
      const { castleGame: _hiddenCastleGame, ...publicState } = gameState as any;
      return publicState;
  }

  function broadcastGameState() {
      const payload = JSON.stringify({ type: 'GAME_STATE_UPDATE', gameState: getPublicGameState() });
      wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
              client.send(payload);
          }
      });
  }

  function broadcastCastleGameUpdate() {
      const payload = JSON.stringify({
          type: 'CASTLE_GAME_UPDATE',
          updatedAt: gameState.castleGame?.updatedAt || Date.now()
      });
      wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
              client.send(payload);
          }
      });
  }

  // WebSocket Logic
  wss.on('connection', (ws) => {
      let sessionPlayerId = Math.random().toString(36).substring(7);
      
      ws.on('message', async (message) => {
          const data = JSON.parse(message.toString());
          
          if (data.type === 'CHAT_MESSAGE') {
              const { tab, message: msg } = data;
              if (!gameState.virtualGame) return;
              
              const newMessage = {
                  id: `msg-${Date.now()}-${Math.random().toString(36).substring(2)}`,
                  userId: data.userId,
                  username: data.username,
                  avatar: data.avatar,
                  content: msg.trim(),
                  timestamp: Date.now()
              };

              if (tab === 'house') {
                  gameState.virtualGame.chatMessages = [...(gameState.virtualGame.chatMessages || []), newMessage];
              } else if (tab === 'jury') {
                  gameState.virtualGame.juryChatMessages = [...(gameState.virtualGame.juryChatMessages || []), newMessage];
              } else if (tab === 'diary') {
                  const targetUserId = data.targetUserId || data.userId;
                  const currentDiary = gameState.virtualGame.diaryChatMessages || {};
                  gameState.virtualGame.diaryChatMessages = {
                      ...currentDiary,
                      [targetUserId]: [...(currentDiary[targetUserId] || []), newMessage]
                  };
              } else {
                  // Alliance chat
                  const currentMessages = gameState.virtualGame.allianceChatMessages || {};
                  gameState.virtualGame.allianceChatMessages = {
                      ...currentMessages,
                      [tab]: [...(currentMessages[tab] || []), newMessage]
                  };
              }
              
              await saveData('gamestate');
              broadcastGameState();
          }

          if (data.type === 'JOIN_SIM') {
              // Update session ID to match user ID for simulation consistency
              const oldId = sessionPlayerId;
              sessionPlayerId = data.user.id;
              
              // Move player in global map if they already joined queue
              if (players[oldId]) {
                  players[sessionPlayerId] = { ...players[oldId], id: sessionPlayerId };
                  delete players[oldId];
              }

              const player: Player = {
                  id: sessionPlayerId,
                  username: data.user.username,
                  avatar: data.user.avatar,
                  socket: ws,
                  score: 0
              };
              players[sessionPlayerId] = player;
              
              if (!simState.players.find(p => p.id === sessionPlayerId)) {
                  const simPlayer: SimPlayer = {
                      id: sessionPlayerId,
                      username: data.user.username,
                      avatar: data.user.avatar,
                      status: 'active',
                      isHoh: false,
                      isNominated: false,
                      isVetoHolder: false,
                      votes: 0
                  };
                  simState.players.push(simPlayer);
                  addSystemMessage(`${data.user.username} has joined the house!`);
              }
              broadcastSim();
          }

          if (data.type === 'LEAVE_SIM') {
              // We don't remove from simState.players to allow reconnection
              // but we could mark them as inactive if we wanted
          }

          if (data.type === 'SIM_ACTION') {
              const player = simState.players.find(p => p.id === sessionPlayerId);
              if (!player) return;

              if (data.action === 'START_GAME' && simState.status === 'lobby') {
                  if (simState.players.length >= 1) {
                      simState.status = 'hoh_comp';
                      startCompetition('hoh');
                      simState.round = 1;
                      addSystemMessage(`The game has begun! Round 1 HOH Competition is starting.`);
                      startSimTimer(15, () => advanceSim());
                  }
              }

              if (data.action === 'SIM_CHAT') {
                  simState.chat.push({
                      id: Math.random().toString(36).substring(7),
                      senderId: sessionPlayerId,
                      senderUsername: player.username,
                      content: data.content,
                      timestamp: Date.now(),
                      type: data.chatType || 'public',
                      targetId: data.targetId
                  });
                  if (simState.chat.length > 100) simState.chat.shift();
                  broadcastSim();
              }

              if (data.action === 'CREATE_ALLIANCE') {
                  const alliance = {
                      id: Math.random().toString(36).substring(7),
                      name: data.name,
                      memberIds: [sessionPlayerId, ...(data.memberIds || [])],
                      color: data.color || 'amber'
                  };
                  simState.alliances.push(alliance);
                  addSystemMessage(`${player.username} has formed a new alliance: ${alliance.name}!`);
                  broadcastSim();
              }

              if (data.action === 'COMP_ANSWER') {
                  const isCorrect = data.answer === simState.compData?.a;
                  if (isCorrect) {
                      if (simState.status === 'hoh_comp') {
                          simState.hohId = sessionPlayerId;
                          if (simTimer) clearInterval(simTimer);
                          advanceSim();
                      } else if (simState.status === 'veto_comp') {
                          simState.vetoId = sessionPlayerId;
                          simState.players.forEach(p => p.isVetoHolder = p.id === sessionPlayerId);
                          if (simTimer) clearInterval(simTimer);
                          advanceSim();
                      } else if (simState.status === 'final_hoh_p1') {
                          simState.finalHohP1WinnerId = sessionPlayerId;
                          if (simTimer) clearInterval(simTimer);
                          advanceSim();
                      } else if (simState.status === 'final_hoh_p2') {
                          // Only losers of P1 can win P2
                          if (sessionPlayerId !== simState.finalHohP1WinnerId) {
                              simState.finalHohP2WinnerId = sessionPlayerId;
                              if (simTimer) clearInterval(simTimer);
                              advanceSim();
                          }
                      } else if (simState.status === 'final_hoh_p3') {
                          // Only winners of P1 and P2 can win P3
                          if (sessionPlayerId === simState.finalHohP1WinnerId || sessionPlayerId === simState.finalHohP2WinnerId) {
                              simState.finalHohP3WinnerId = sessionPlayerId;
                              if (simTimer) clearInterval(simTimer);
                              advanceSim();
                          }
                      }
                  }
              }

              if (data.action === 'MEMORY_ANSWER') {
                  // For memory, we check if they got the sequence right
                  const isCorrect = JSON.stringify(data.sequence) === JSON.stringify(simState.compData?.sequence);
                  if (isCorrect) {
                      if (simState.status === 'hoh_comp') {
                          simState.hohId = sessionPlayerId;
                          if (simTimer) clearInterval(simTimer);
                          advanceSim();
                      } else if (simState.status === 'final_hoh_p1') {
                          simState.finalHohP1WinnerId = sessionPlayerId;
                          if (simTimer) clearInterval(simTimer);
                          advanceSim();
                      } else if (simState.status === 'final_hoh_p2') {
                          if (sessionPlayerId !== simState.finalHohP1WinnerId) {
                              simState.finalHohP2WinnerId = sessionPlayerId;
                              if (simTimer) clearInterval(simTimer);
                              advanceSim();
                          }
                      } else if (simState.status === 'final_hoh_p3') {
                          if (sessionPlayerId === simState.finalHohP1WinnerId || sessionPlayerId === simState.finalHohP2WinnerId) {
                              simState.finalHohP3WinnerId = sessionPlayerId;
                              if (simTimer) clearInterval(simTimer);
                              advanceSim();
                          }
                      }
                  }
              }

              if (data.action === 'HOH_CLICK') {
                  if (simState.status === 'hoh_comp') {
                      player.votes += 1;
                      broadcastSim();
                  } else if (simState.status === 'final_hoh_p1') {
                      player.votes += 1;
                      broadcastSim();
                  } else if (simState.status === 'final_hoh_p2') {
                      if (sessionPlayerId !== simState.finalHohP1WinnerId) {
                          player.votes += 1;
                          broadcastSim();
                      }
                  } else if (simState.status === 'final_hoh_p3') {
                      if (sessionPlayerId === simState.finalHohP1WinnerId || sessionPlayerId === simState.finalHohP2WinnerId) {
                          player.votes += 1;
                          broadcastSim();
                      }
                  }
              }

              if (data.action === 'FINAL_EVICTION' && simState.status === 'final_eviction') {
                  if (simState.hohId === sessionPlayerId) {
                      simState.evictedId = data.targetId;
                      simState.players.forEach(p => {
                          if (p.id === data.targetId) p.status = 'evicted';
                      });
                      if (simTimer) clearInterval(simTimer);
                      advanceSim();
                  }
              }

              if (data.action === 'CAST_JURY_VOTE' && simState.status === 'jury_vote') {
                  // Only evicted players vote
                  const juror = simState.players.find(p => p.id === sessionPlayerId);
                  if (juror && juror.status === 'evicted') {
                      if (!simState.juryVotes) simState.juryVotes = {};
                      simState.juryVotes[sessionPlayerId] = data.targetId;
                      broadcastSim();
                      
                      // If all jurors voted, advance
                      const totalJurors = simState.players.filter(p => p.status === 'evicted').length;
                      if (Object.keys(simState.juryVotes).length === totalJurors) {
                          if (simTimer) clearInterval(simTimer);
                          advanceSim();
                      }
                  }
              }

              if (data.action === 'TOGGLE_NOMINEE' && simState.status === 'nominations') {
                  if (simState.hohId === sessionPlayerId) {
                      if (simState.nomineeIds.includes(data.targetId)) {
                          simState.nomineeIds = simState.nomineeIds.filter(id => id !== data.targetId);
                      } else if (simState.nomineeIds.length < 2) {
                          simState.nomineeIds.push(data.targetId);
                      }
                      simState.players.forEach(p => p.isNominated = simState.nomineeIds.includes(p.id));
                      broadcastSim();
                  }
              }

              if (data.action === 'CONFIRM_NOMINATIONS' && simState.status === 'nominations') {
                  if (simState.hohId === sessionPlayerId && simState.nomineeIds.length === 2) {
                      if (simTimer) clearInterval(simTimer);
                      advanceSim();
                  }
              }

              if (data.action === 'VETO_CLICK' && simState.status === 'veto_comp') {
                  simState.vetoId = sessionPlayerId;
                  simState.players.forEach(p => p.isVetoHolder = p.id === sessionPlayerId);
                  if (simTimer) clearInterval(simTimer);
                  advanceSim();
              }

              if (data.action === 'USE_VETO' && simState.status === 'veto_ceremony') {
                  if (simState.vetoId === sessionPlayerId) {
                      // Remove from nominees
                      simState.nomineeIds = simState.nomineeIds.filter(id => id !== data.targetId);
                      simState.players.forEach(p => p.isNominated = simState.nomineeIds.includes(p.id));
                      
                      // Add replacement nominee (random active non-hoh non-nominee)
                      const eligible = simState.players.filter(p => 
                          p.status === 'active' && 
                          p.id !== simState.hohId && 
                          !simState.nomineeIds.includes(p.id)
                      );
                      if (eligible.length > 0) {
                          const replacement = eligible[Math.floor(Math.random() * eligible.length)];
                          simState.nomineeIds.push(replacement.id);
                          replacement.isNominated = true;
                      }
                      
                      if (simTimer) clearInterval(simTimer);
                      advanceSim();
                  }
              }

              if (data.action === 'DONT_USE_VETO' && simState.status === 'veto_ceremony') {
                  if (simState.vetoId === sessionPlayerId) {
                      if (simTimer) clearInterval(simTimer);
                      advanceSim();
                  }
              }

              if (data.action === 'CAST_VOTE' && simState.status === 'eviction') {
                  // Only non-hoh non-nominees vote
                  if (sessionPlayerId !== simState.hohId && !simState.nomineeIds.includes(sessionPlayerId)) {
                      // We need to track who voted to prevent double voting
                      // For simplicity, we'll just increment the target's votes
                      // In a real app, we'd store a map of voterId -> targetId
                      const target = simState.players.find(p => p.id === data.targetId);
                      if (target) {
                          target.votes += 1;
                          broadcastSim();
                      }
                  }
              }

              if (data.action === 'RESET_GAME' && simState.status === 'results') {
                  simState = {
                      status: 'lobby',
                      players: simState.players.map(p => ({
                          ...p,
                          status: 'active',
                          isHoh: false,
                          isNominated: false,
                          isVetoHolder: false,
                          votes: 0
                      })),
                      nomineeIds: [],
                      round: 1,
                      chat: [],
                      alliances: []
                  };
                  broadcastSim();
              }
          }

          if (data.type === 'JOIN_QUEUE') {
              const gameType = data.gameType || 'pressure_cooker';
              
              const player: Player = {
                  id: sessionPlayerId,
                  username: data.username,
                  socket: ws,
                  score: 0
              };
              players[sessionPlayerId] = player;
              
              // Check specific queue
              const currentQueue = queues[gameType];
              
              if (currentQueue.length > 0) {
                  const opponent = currentQueue.shift()!;
                  // Create Room
                  const roomId = `room-${Date.now()}-${Math.random().toString(36).substring(2)}`;
                  const room: Room = {
                      id: roomId,
                      players: [opponent, player],
                      round: 1,
                      status: 'playing'
                  };
                  rooms[roomId] = room;
                  
                  opponent.roomId = roomId;
                  player.roomId = roomId;
                  
                  // Game Specific Init
                  let extraData = {};
                  if (gameType === 'memory_wall') {
                      // Generate 16 cards (8 pairs)
                      const icons = ['🍎', '🍌', '🍇', '🍉', '🍒', '🍓', '🥝', '🍍'];
                      const deck = [...icons, ...icons]
                          .sort(() => Math.random() - 0.5)
                          .map((icon, idx) => ({ id: idx, icon }));
                      extraData = { deck };
                  } else if (gameType === 'trivia') {
                      extraData = { question: TRIVIA_QUESTIONS[0] };
                  }
                  
                  // Notify both
                  const payload = {
                      type: 'GAME_START',
                      roomId,
                      gameType,
                      opponent: { username: player.username },
                      round: 1,
                      ...extraData
                  };
                  opponent.socket.send(JSON.stringify(payload));
                  
                  payload.opponent = { username: opponent.username };
                  player.socket.send(JSON.stringify(payload));

                  // Quick Draw Start Delay
                  if (gameType === 'quick_draw') {
                      setTimeout(() => {
                          const signalPayload = { type: 'QUICK_DRAW_SIGNAL', timestamp: Date.now() };
                          room.players.forEach(p => p.socket.send(JSON.stringify(signalPayload)));
                      }, 3000 + Math.random() * 2000);
                  }

              } else {
                  currentQueue.push(player);
                  ws.send(JSON.stringify({ type: 'QUEUE_JOINED', gameType }));
              }
          }
          
          // Pressure Cooker Logic
          if (data.type === 'PLAYER_ELIMINATED') {
              const player = players[sessionPlayerId];
              if (!player || !player.roomId) return;
              
              const room = rooms[player.roomId];
              if (!room) return;
              
              // The OTHER player wins
              const winner = room.players.find(p => p.id !== sessionPlayerId);
              
              if (winner) {
                  const endPayload = { type: 'GAME_OVER', winnerId: winner.id };
                  player.socket.send(JSON.stringify(endPayload));
                  winner.socket.send(JSON.stringify(endPayload));
              }
              
              delete rooms[room.id];
          }

          // RPS Duel Logic
          if (data.type === 'MAKE_CHOICE') {
              const player = players[sessionPlayerId];
              if (!player || !player.roomId) return;
              
              const room = rooms[player.roomId];
              if (!room) return;
              
              player.choice = data.choice;
              
              // Check if both made choice
              const p1 = room.players[0];
              const p2 = room.players[1];
              
              if (p1.choice && p2.choice) {
                  // Resolve Round
                  let winnerId: string | null = null;
                  
                  if (p1.choice === p2.choice) {
                      winnerId = 'tie';
                  } else if (
                      (p1.choice === 'physical' && p2.choice === 'social') ||
                      (p1.choice === 'social' && p2.choice === 'mental') ||
                      (p1.choice === 'mental' && p2.choice === 'physical')
                  ) {
                      winnerId = p1.id;
                      p1.score += 1;
                  } else {
                      winnerId = p2.id;
                      p2.score += 1;
                  }
                  
                  // Send Result
                  const resultPayload = {
                      type: 'ROUND_RESULT',
                      winnerId,
                      p1Choice: p1.choice,
                      p2Choice: p2.choice,
                      p1Score: p1.score,
                      p2Score: p2.score,
                      round: room.round
                  };
                  
                  p1.socket.send(JSON.stringify(resultPayload));
                  p2.socket.send(JSON.stringify(resultPayload));
                  
                  // Reset choices
                  p1.choice = undefined;
                  p2.choice = undefined;
                  
                  // Check Game Over (First to 3)
                  if (p1.score >= 3 || p2.score >= 3) {
                      const gameWinner = p1.score >= 3 ? p1.id : p2.id;
                      const endPayload = { type: 'GAME_OVER', winnerId: gameWinner };
                      p1.socket.send(JSON.stringify(endPayload));
                      p2.socket.send(JSON.stringify(endPayload));
                      delete rooms[room.id];
                  } else {
                      room.round += 1;
                  }
              }
          }

          // Memory Wall Logic
          if (data.type === 'MEMORY_MATCH') {
              const player = players[sessionPlayerId];
              if (!player || !player.roomId) return;
              const room = rooms[player.roomId];
              if (!room) return;

              player.score += 1;
              
              // Notify opponent of match (optional, but good for sync)
              // For simplicity, we trust client to track their own board state
              // But we need to track score
              
              if (player.score >= 8) { // 8 pairs to win
                  const endPayload = { type: 'GAME_OVER', winnerId: player.id };
                  room.players.forEach(p => p.socket.send(JSON.stringify(endPayload)));
                  delete rooms[room.id];
              }
          }

          // Quick Draw Logic
          if (data.type === 'QUICK_DRAW_CLICK') {
              const player = players[sessionPlayerId];
              if (!player || !player.roomId) return;
              const room = rooms[player.roomId];
              if (!room) return;

              // First click wins round
              // We need to ignore subsequent clicks for the same round
              // Simple way: check if we already processed a winner for this round?
              // Or just send result immediately and increment round
              
              // To prevent race conditions properly we'd store round state
              // For this demo, we assume the first message processed is the winner
              
              player.score += 1;
              const resultPayload = {
                  type: 'ROUND_RESULT',
                  winnerId: player.id,
                  p1Score: room.players[0].score,
                  p2Score: room.players[1].score,
                  round: room.round
              };
              
              room.players.forEach(p => p.socket.send(JSON.stringify(resultPayload)));

              if (player.score >= 3) {
                   const endPayload = { type: 'GAME_OVER', winnerId: player.id };
                   room.players.forEach(p => p.socket.send(JSON.stringify(endPayload)));
                   delete rooms[room.id];
              } else {
                  room.round += 1;
                  // Start next round delay
                   setTimeout(() => {
                      const signalPayload = { type: 'QUICK_DRAW_SIGNAL', timestamp: Date.now() };
                      if (rooms[room.id]) { // Check if room still exists
                          room.players.forEach(p => p.socket.send(JSON.stringify(signalPayload)));
                      }
                  }, 3000 + Math.random() * 2000);
              }
          }

          // Trivia Logic
          if (data.type === 'TRIVIA_ANSWER') {
              const player = players[sessionPlayerId];
              if (!player || !player.roomId) return;
              const room = rooms[player.roomId];
              if (!room) return;

              const currentQ = TRIVIA_QUESTIONS[room.round - 1];
              if (data.answer === currentQ.a) {
                  player.score += 1;
                  const resultPayload = {
                      type: 'ROUND_RESULT',
                      winnerId: player.id,
                      p1Score: room.players[0].score,
                      p2Score: room.players[1].score,
                      round: room.round,
                      correctAnswer: currentQ.a
                  };
                  room.players.forEach(p => p.socket.send(JSON.stringify(resultPayload)));

                  if (player.score >= 3) { // First to 3
                       const endPayload = { type: 'GAME_OVER', winnerId: player.id };
                       room.players.forEach(p => p.socket.send(JSON.stringify(endPayload)));
                       delete rooms[room.id];
                  } else {
                      room.round += 1;
                      if (room.round <= TRIVIA_QUESTIONS.length) {
                          const nextQ = TRIVIA_QUESTIONS[room.round - 1];
                          const qPayload = { type: 'TRIVIA_QUESTION', question: nextQ };
                           setTimeout(() => {
                               if (rooms[room.id]) {
                                   room.players.forEach(p => p.socket.send(JSON.stringify(qPayload)));
                               }
                           }, 2000);
                      } else {
                          // Out of questions, tie or highest score
                          // Just end game
                           const winner = room.players.reduce((prev, current) => (prev.score > current.score) ? prev : current);
                           const endPayload = { type: 'GAME_OVER', winnerId: winner.id };
                           room.players.forEach(p => p.socket.send(JSON.stringify(endPayload)));
                           delete rooms[room.id];
                      }
                  }
              }
          }

      });
      
      ws.on('close', () => {
          const player = players[sessionPlayerId];
          if (player) {
              // Remove from queues
              for (const key in queues) {
                  const qIdx = queues[key].findIndex(p => p.id === sessionPlayerId);
                  if (qIdx > -1) queues[key].splice(qIdx, 1);
              }
              
              // Handle active game disconnect
              if (player.roomId && rooms[player.roomId]) {
                  const room = rooms[player.roomId];
                  const opponent = room.players.find(p => p.id !== sessionPlayerId);
                  if (opponent) {
                      opponent.socket.send(JSON.stringify({ type: 'OPPONENT_LEFT' }));
                  }
                  delete rooms[player.roomId];
              }
              delete players[sessionPlayerId];
          }
      });
  });

  const broadcast = (data: any) => {
    const message = JSON.stringify(data);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  };

  // API routes FIRST
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));
  
  // Cache-Control middleware for all API routes to prevent browser caching issues on refresh/navigation
  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    next();
  });
  
  app.get("/api/health", (req, res) => {
    res.json({ 
        status: "ok", 
        mongoConnected: isMongoConnected,
        env: process.env.NODE_ENV,
        hasMongoUri: !!process.env.MONGODB_URI
    });
  });

  app.get("/api/users", (req, res) => {
    res.json(users);
  });

  function validateDraftPicks(targetUser: any, poolUsers: any[], houseguestsList: any[]): string | null {
    const rawIds: string[] = Array.isArray(targetUser?.draftedTeamIds)
      ? targetUser.draftedTeamIds.filter((id: any) => typeof id === 'string' && id.trim() !== '')
      : [];

    const uniqueIds = Array.from(new Set(rawIds));
    if (uniqueIds.length !== rawIds.length) {
      return "You cannot pick the same contestant twice.";
    }
    if (uniqueIds.length > 2) {
      return "You can only draft 2 contestants total.";
    }

    let femaleCount = 0;
    let maleCount = 0;
    const isExemptUser = targetUser?.role === 'admin' || targetUser?.isDemo === true;

    const isClaimedByOther = (hgId: string) =>
      poolUsers.some(
        (u: any) =>
          u.id !== targetUser.id &&
          u.role !== 'admin' &&
          !u.isDemo &&
          !u.isBanned &&
          Array.isArray(u.draftedTeamIds) &&
          u.draftedTeamIds.includes(hgId)
      );

    for (const id of uniqueIds) {
      const hg = houseguestsList.find((h: any) => h.id === id);
      if (!hg && houseguestsList.length > 0) {
        return "Selected contestant was not found in the cast.";
      }
      if (hg) {
        if (hg.gender === 'female') {
          femaleCount++;
        } else if (hg.gender === 'male') {
          maleCount++;
        } else {
          return "Selected contestant has an invalid gender category.";
        }
      }

      if (!isExemptUser && isClaimedByOther(id)) {
        const owner = poolUsers.find(
          (u: any) =>
            u.id !== targetUser.id &&
            u.role !== 'admin' &&
            !u.isDemo &&
            !u.isBanned &&
            Array.isArray(u.draftedTeamIds) &&
            u.draftedTeamIds.includes(id)
        );
        const name = hg ? hg.name : id;
        return `${name} has already been picked by ${owner?.username || 'another member'}.`;
      }
    }

    const availableFemales = houseguestsList.filter(
      (h: any) =>
        h.gender === 'female' &&
        (h.status === 'active' || uniqueIds.includes(h.id)) &&
        (isExemptUser || !isClaimedByOther(h.id))
    );
    const availableMales = houseguestsList.filter(
      (h: any) =>
        h.gender === 'male' &&
        (h.status === 'active' || uniqueIds.includes(h.id)) &&
        (isExemptUser || !isClaimedByOther(h.id))
    );

    const noMalesLeft = availableMales.length === 0;
    const noFemalesLeft = availableFemales.length === 0;

    if (femaleCount > 1 && !noMalesLeft) {
      return "You can only pick 1 female contestant while male players are still open.";
    }
    if (maleCount > 1 && !noFemalesLeft) {
      return "You can only pick 1 male contestant while female players are still open.";
    }

    if (targetUser?.isDraftLocked && !isExemptUser) {
      const totalAvailable = availableFemales.length + availableMales.length;
      const requiredTotal = Math.min(2, totalAvailable);
      if (noMalesLeft || noFemalesLeft) {
        if (uniqueIds.length < requiredTotal) {
          return `Please pick ${requiredTotal} ${noMalesLeft ? 'female' : 'male'} contestant${requiredTotal === 1 ? '' : 's'} before locking your picks.`;
        }
      } else if (femaleCount !== 1 || maleCount !== 1) {
        return "Please pick 1 female and 1 male contestant before locking your picks.";
      }
    }

    return null;
  }

  app.post("/api/users", async (req, res) => {
    try {
        const user = req.body;
        
        const index = users.findIndex(u => u.id === user.id);
        
        // Enforce unique usernames for new registrations
        if (index === -1) {
            const usernameExists = users.some(u => u.username.toLowerCase() === user.username.toLowerCase());
            if (usernameExists) {
                return res.status(400).json({ error: "Username already exists. Please choose another one." });
            }
        }

        if (index === -1 && gameState.isRegistrationDisabled && !user.isDemo) {
            return res.status(403).json({ error: "New registrations are currently disabled." });
        }

        // Check if password needs hashing (if it's not already a bcrypt hash)
        if (user.password && !user.password.match(/^\$2[ayb]\$.{56}$/)) {
            user.password = await bcrypt.hash(user.password, 10);
        }

        const mergedUser = index > -1 ? { ...users[index], ...user } : { ...user };
        if (user.draftedTeamIds !== undefined || user.isDraftLocked !== undefined) {
            const existingUser = index > -1 ? users[index] : null;
            if (
                existingUser &&
                existingUser.role !== 'admin' &&
                !existingUser.isDemo &&
                existingUser.isDraftLocked &&
                user.isDraftLocked !== false &&
                user.draftedTeamIds !== undefined &&
                JSON.stringify(existingUser.draftedTeamIds || []) !== JSON.stringify(mergedUser.draftedTeamIds || [])
            ) {
                return res.status(400).json({ error: "Your draft picks are locked. Use the player swap option when enabled by the host." });
            }
            const draftError = validateDraftPicks(mergedUser, users, gameState.houseguests || []);
            if (draftError) {
                return res.status(400).json({ error: draftError });
            }
        }
        
        if (index > -1) {
        // MERGE existing user data with updates to prevent data loss
        users[index] = mergedUser;
        } else {
        users.push(mergedUser);
        }
        await saveData('users');
        const syncedCastle = syncMembersAndAssignRoles(gameState.castleGame, users);
        if (syncedCastle.changed) {
            gameState.castleGame = syncedCastle.state;
            await saveData('gamestate');
            broadcastCastleGameUpdate();
        }
        broadcast({ type: 'user_updated', user: users[index] || mergedUser });
        res.json(users[index] || mergedUser);
    } catch (error) {
        console.error("Error saving user:", error);
        res.status(500).json({ error: "Failed to save user" });
    }
  });

  function pickRandomItem<T>(items: T[]): T | undefined {
    if (!items || items.length === 0) return undefined;
    return items[Math.floor(Math.random() * items.length)];
  }

  function shuffleItems<T>(items: T[]): T[] {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function computeAutoDraftPicksForUser(targetUser: any, poolUsers: any[], houseguestsList: any[]): { draftedTeamIds?: string[]; error?: string } {
    const isExemptUser = targetUser?.role === 'admin' || targetUser?.isDemo === true;

    const isClaimedByOther = (hgId: string) =>
      poolUsers.some(
        (u: any) =>
          u.id !== targetUser.id &&
          u.role !== 'admin' &&
          !u.isDemo &&
          !u.isBanned &&
          Array.isArray(u.draftedTeamIds) &&
          u.draftedTeamIds.includes(hgId)
      );

    const eligiblePool = (houseguestsList || []).filter(
      (h: any) =>
        h.status === 'active' &&
        (h.gender === 'female' || h.gender === 'male') &&
        (isExemptUser || !isClaimedByOther(h.id))
    );

    const eligibleFemales = eligiblePool.filter((h: any) => h.gender === 'female');
    const eligibleMales = eligiblePool.filter((h: any) => h.gender === 'male');

    if (eligiblePool.length === 0) {
      return { error: "No open active contestants are left to auto-pick." };
    }

    const rawExisting: string[] = Array.isArray(targetUser?.draftedTeamIds)
      ? Array.from(new Set(targetUser.draftedTeamIds.filter((id: any) => typeof id === 'string' && id.trim() !== '')))
      : [];

    const validExisting = rawExisting.filter((id) =>
      eligiblePool.some((h: any) => h.id === id)
    );

    let nextIds: string[] = [];

    if (validExisting.length === 1) {
      // Preserve their single existing valid pick and auto-fill the remaining slot per rules
      const firstId = validExisting[0];
      const firstHg = eligiblePool.find((h: any) => h.id === firstId);
      if (firstHg?.gender === 'female') {
        const malePick = pickRandomItem(eligibleMales);
        if (malePick) {
          nextIds = [firstId, malePick.id];
        } else {
          const fallbackFemale = pickRandomItem(eligibleFemales.filter((h: any) => h.id !== firstId));
          nextIds = fallbackFemale ? [firstId, fallbackFemale.id] : [firstId];
        }
      } else {
        const femalePick = pickRandomItem(eligibleFemales);
        if (femalePick) {
          nextIds = [femalePick.id, firstId];
        } else {
          const fallbackMale = pickRandomItem(eligibleMales.filter((h: any) => h.id !== firstId));
          nextIds = fallbackMale ? [firstId, fallbackMale.id] : [firstId];
        }
      }
    } else {
      // Fresh auto-pick (0 picks) or re-roll (2 picks while unlocked)
      const isReroll = validExisting.length >= 2;
      if (eligibleFemales.length > 0 && eligibleMales.length > 0) {
        const otherFemales = isReroll
          ? eligibleFemales.filter((h: any) => !validExisting.includes(h.id))
          : [];
        const otherMales = isReroll
          ? eligibleMales.filter((h: any) => !validExisting.includes(h.id))
          : [];

        const femalePool = otherFemales.length > 0 ? otherFemales : eligibleFemales;
        const malePool = otherMales.length > 0 ? otherMales : eligibleMales;
        const fPick = pickRandomItem(femalePool);
        const mPick = pickRandomItem(malePool);
        nextIds = [fPick?.id, mPick?.id].filter((id): id is string => Boolean(id));
      } else if (eligibleFemales.length > 0) {
        const pool = isReroll && eligibleFemales.length > 2
          ? shuffleItems(eligibleFemales.filter((h: any) => !validExisting.includes(h.id)))
          : shuffleItems(eligibleFemales);
        nextIds = pool.slice(0, Math.min(2, eligibleFemales.length)).map((h: any) => h.id);
      } else if (eligibleMales.length > 0) {
        const pool = isReroll && eligibleMales.length > 2
          ? shuffleItems(eligibleMales.filter((h: any) => !validExisting.includes(h.id)))
          : shuffleItems(eligibleMales);
        nextIds = pool.slice(0, Math.min(2, eligibleMales.length)).map((h: any) => h.id);
      }
    }

    if (nextIds.length === 0) {
      return { error: "No open active contestants are left to auto-pick." };
    }

    return { draftedTeamIds: nextIds };
  }

  app.post("/api/draft/autopick", async (req, res) => {
    try {
      const { userId, actorUserId } = req.body || {};
      const targetId = String(userId || "").trim();
      const actorId = String(actorUserId || targetId).trim();

      const targetIndex = users.findIndex((u) => u.id === targetId);
      if (targetIndex === -1) {
        return res.status(404).json({ error: "Member not found." });
      }
      const targetUser = users[targetIndex];
      const actor = users.find((u) => u.id === actorId) || targetUser;

      if (actorId !== targetId && actor?.role !== 'admin') {
        return res.status(403).json({ error: "Only the host can auto-pick for another member." });
      }

      const isGlobalDraftLocked =
        Array.isArray(gameState.lockedPages) && gameState.lockedPages.includes('drafting');

      if (targetUser.role !== 'admin') {
        if (targetUser.isDraftLocked) {
          return res.status(400).json({ error: "Your draft picks are locked." });
        }
        if (isGlobalDraftLocked && !targetUser.isDraftExplicitlyUnlocked && actor?.role !== 'admin') {
          return res.status(400).json({ error: "Drafting is currently locked by the host." });
        }
      }

      const houseguestsList = gameState.houseguests || [];
      const computed = computeAutoDraftPicksForUser(targetUser, users, houseguestsList);
      if (computed.error || !computed.draftedTeamIds) {
        return res.status(400).json({ error: computed.error || "Could not auto-pick contestants." });
      }

      const candidateUser = {
        ...targetUser,
        draftedTeamIds: computed.draftedTeamIds,
        winnerPickId: null
      };

      const validationError = validateDraftPicks(candidateUser, users, houseguestsList);
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      users[targetIndex] = candidateUser;
      await saveData('users');
      broadcast({ type: 'user_updated', user: candidateUser });
      res.json(candidateUser);
    } catch (error) {
      console.error("Auto-pick draft error:", error);
      res.status(500).json({ error: "Failed to auto-pick draft." });
    }
  });

  app.post("/api/draft/swap", async (req, res) => {
    try {
      const { userId, fromId, toId, actorUserId } = req.body || {};
      const targetId = String(userId || "").trim();
      const outgoingId = String(fromId || "").trim();
      const incomingId = String(toId || "").trim();
      const actorId = String(actorUserId || targetId).trim();

      if (!targetId || !outgoingId || !incomingId) {
        return res.status(400).json({ error: "Select a player on your team and an active replacement." });
      }
      if (outgoingId === incomingId) {
        return res.status(400).json({ error: "Select a different player to swap in." });
      }

      const targetIndex = users.findIndex((u) => u.id === targetId);
      if (targetIndex === -1) {
        return res.status(404).json({ error: "Member not found." });
      }
      const targetUser = users[targetIndex];
      const actor = users.find((u) => u.id === actorId) || targetUser;

      if (actorId !== targetId && actor?.role !== 'admin') {
        return res.status(403).json({ error: "Only the member or host can perform this swap." });
      }

      if (!gameState.isDraftSwapEnabled) {
        return res.status(400).json({ error: "Player swaps are currently disabled by the host." });
      }

      const { ep } = ensureEpisodePrizeState();
      const currentEpisode = Number(ep.currentEpisode || 1);

      if (targetUser.hasUsedDraftSwap || targetUser.draftSwapRecord) {
        return res.status(400).json({ error: "You have already used your 1 player swap for the season." });
      }

      const currentIds: string[] = Array.isArray(targetUser.draftedTeamIds)
        ? targetUser.draftedTeamIds.filter((id: any) => typeof id === 'string' && id.trim() !== '')
        : [];

      if (!currentIds.includes(outgoingId)) {
        return res.status(400).json({ error: "Selected player to swap out is not on your team." });
      }
      if (currentIds.includes(incomingId)) {
        return res.status(400).json({ error: "That player is already on your team." });
      }

      const houseguestsList = Array.isArray(gameState.houseguests) ? gameState.houseguests : [];
      const fromHg = houseguestsList.find((h: any) => h.id === outgoingId);
      const toHg = houseguestsList.find((h: any) => h.id === incomingId);

      if (!toHg) {
        return res.status(404).json({ error: "Replacement player not found in the cast." });
      }
      if (toHg.status !== 'active') {
        return res.status(400).json({ error: `${toHg.name} is eliminated and not available to swap.` });
      }

      const nextIds = currentIds.map((id) => (id === outgoingId ? incomingId : id));
      const candidateUser = {
        ...targetUser,
        draftedTeamIds: nextIds,
        winnerPickId: null,
        hasUsedDraftSwap: true,
        draftSwapRecord: {
          fromId: outgoingId,
          toId: incomingId,
          fromName: fromHg?.name || outgoingId,
          toName: toHg.name,
          episode: currentEpisode,
          swappedAt: Date.now()
        }
      };

      const validationError = validateDraftPicks(candidateUser, users, houseguestsList);
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      users[targetIndex] = candidateUser;
      await saveData('users');
      broadcast({ type: 'user_updated', user: candidateUser });
      res.json(candidateUser);
    } catch (error) {
      console.error("Swap draft player error:", error);
      res.status(500).json({ error: "Failed to swap player." });
    }
  });

  app.post("/api/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
        if (!user) {
            return res.status(401).json({ error: "Invalid username or password" });
        }

        // Support plain text fallback for mock users until they are saved/hashed
        let isMatch = false;
        if (user.password && user.password.match(/^\$2[ayb]\$.{56}$/)) {
            isMatch = await bcrypt.compare(password, user.password);
        } else {
            isMatch = (password === user.password);
        }
        
        if (!isMatch) {
            return res.status(401).json({ error: "Invalid username or password" });
        }

        res.json(user);
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ error: "Login failed" });
    }
  });

  const oauth2Client = new OAuth2Client(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      `${process.env.APP_URL}/api/auth/google/callback`
  );

  app.get('/api/auth/google', (req, res) => {
      const authUrl = oauth2Client.generateAuthUrl({
          access_type: 'offline',
          scope: ['profile', 'email']
      });
      res.json({ url: authUrl });
  });

  app.get('/api/auth/google/callback', async (req, res) => {
      try {
          const { code } = req.query;
          const { tokens } = await oauth2Client.getToken(code as string);
          oauth2Client.setCredentials(tokens);
          const ticket = await oauth2Client.verifyIdToken({
              idToken: tokens.id_token as string,
              audience: process.env.GOOGLE_CLIENT_ID
          });
          const payload = ticket.getPayload();
          if (!payload || !payload.email) throw new Error("No email in payload");

          let user = users.find(u => u.username === payload.email);
          if (!user) {
              user = {
                  id: `user-${Date.now()}-${Math.random().toString(36).substring(2)}`,
                  username: payload.email,
                  password: '',
                  role: 'user',
                  avatar: payload.picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${payload.email}`,
                  lifetimePoints: 0,
                  draftedTeamIds: [],
                  winnerPickId: null,
                  isDraftLocked: false,
                  joinedDate: new Date().toISOString().split('T')[0],
                  weeklyPredictions: {},
                  recoveryKey: 'N/A',
                  inventory: [],
              };
              users.push(user);
              await saveData('users');
          }
          
          res.send(`
              <html>
                <body>
                  <script>
                    if (window.opener) {
                      window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', user: ${JSON.stringify(user)} }, '*');
                      window.close();
                    } else {
                      window.location.href = '/';
                    }
                  </script>
                  <p>Authentication successful. This window should close automatically.</p>
                </body>
              </html>
          `);
      } catch (error) {
          console.error("OAuth callback error:", error);
          res.status(500).send("Authentication failed");
      }
  });

  app.post("/api/bugs", async (req, res) => { fs.appendFileSync("client_errors.log", JSON.stringify(req.body) + "\n"); 
      if (!isMongoConnected) {
          return res.status(503).json({ error: "Database not connected" });
      }
      try {
          const { userId, username, description } = req.body;
          const bugReport = new BugReportModel({
              userId,
              username,
              description,
              timestamp: Date.now(),
              status: 'open'
          });
          await bugReport.save();
          res.json({ success: true });
      } catch (error) {
          console.error("Bug report error:", error);
          res.status(500).json({ error: "Failed to submit bug report" });
      }
  });

  app.get("/api/bugs", async (req, res) => {
      try {
          const bugs = await BugReportModel.find({}).sort({ timestamp: -1 });
          res.json(bugs);
      } catch (error) {
          console.error("Bug report error:", error);
          res.status(500).json({ error: "Failed to fetch bug reports" });
      }
  });

  app.post("/api/waitlist", async (req, res) => {
      try {
          const { email } = req.body;
          if (isMongoConnected) {
              // Try to find if it exists, if not create
              await WaitlistModel.updateOne(
                  { email: email.toLowerCase() },
                  { $setOnInsert: { timestamp: Date.now() } },
                  { upsert: true }
              );
          } else {
              if (!waitlistData.find(w => w.email.toLowerCase() === email.toLowerCase())) {
                  waitlistData.push({ email: email.toLowerCase(), timestamp: Date.now() });
              }
          }
          res.json({ success: true });
      } catch (error) {
          console.error("Waitlist error:", error);
          res.status(500).json({ error: "Failed to join waitlist" });
      }
  });

  app.get("/api/waitlist", async (req, res) => {
      try {
          if (isMongoConnected) {
              const entries = await WaitlistModel.find({}).sort({ timestamp: -1 }).lean();
              res.json(entries);
          } else {
              res.json(waitlistData.sort((a, b) => b.timestamp - a.timestamp));
          }
      } catch (error) {
          console.error("Waitlist error:", error);
          res.status(500).json({ error: "Failed to fetch waitlist" });
      }
  });

  app.get("/api/gamestate", (req, res) => {
    // If data hasn't loaded yet, return 503 Service Unavailable
    // This prevents clients from seeing/caching the default state
    if (!isDataLoaded && isMongoConnected) {
        return res.status(503).json({ error: "Server is still loading data..." });
    }
    res.json(getPublicGameState());
  });

  app.post("/api/gamestate", async (req, res) => {
    // Prevent saving if data isn't loaded to avoid overwriting DB with stale/default state
    if (!isDataLoaded && isMongoConnected) {
        return res.status(503).json({ error: "Server is still loading data..." });
    }

    try {
        const preservedCastleGame = gameState.castleGame;
        const { castleGame: _ignoredCastleGame, ...safeBody } = req.body || {};

        // If reset flag is present, overwrite the entire state (except ID)
        if (safeBody.reset) {
            const { reset, ...newState } = safeBody;
            gameState = newState;
            console.log("GameState FULL RESET performed.");
        } else {
            // Merge game state to prevent data loss (e.g., losing houseguests if not sent)
            // Deep merge virtualGame if it exists in req.body
            if (safeBody.virtualGame && gameState.virtualGame) {
                gameState.virtualGame = { ...gameState.virtualGame, ...safeBody.virtualGame };
                const { virtualGame, ...rest } = safeBody;
                gameState = { ...gameState, ...rest };
            } else {
                gameState = { ...gameState, ...safeBody };
            }
        }

        if (preservedCastleGame) {
            gameState.castleGame = preservedCastleGame;
        }
        
        // Ensure ID is preserved
        gameState.id = 'global_state';
        
        await saveData('gamestate');
        broadcastGameState();
        res.json(getPublicGameState());
    } catch (error) {
        console.error("Error saving game state:", error);
        res.status(500).json({ error: "Failed to save game state" });
    }
  });

  function ensureEpisodePrizeState() {
    const base = typeof gameState.prizePotBase === 'number' ? gameState.prizePotBase : 50;
    const target = typeof gameState.prizePotTarget === 'number' ? gameState.prizePotTarget : 100;
    if (!gameState.episodePrize || typeof gameState.episodePrize !== 'object') {
      gameState.episodePrize = {
        currentEpisode: 1,
        episodeReward: 5,
        isEpisodeLocked: false,
        picks: {},
        history: []
      };
    }
    if (!gameState.episodePrize.picks || typeof gameState.episodePrize.picks !== 'object') {
      gameState.episodePrize.picks = {};
    }
    if (!Array.isArray(gameState.episodePrize.history)) {
      gameState.episodePrize.history = [];
    }
    if (typeof gameState.episodePrize.currentEpisode !== 'number' || gameState.episodePrize.currentEpisode < 1) {
      gameState.episodePrize.currentEpisode = 1;
    }
    if (typeof gameState.episodePrize.episodeReward !== 'number' || gameState.episodePrize.episodeReward < 1) {
      gameState.episodePrize.episodeReward = 5;
    }
    if (typeof gameState.episodePrize.isEpisodeLocked !== 'boolean') {
      gameState.episodePrize.isEpisodeLocked = false;
    }
    gameState.prizePotBase = base;
    gameState.prizePotTarget = target;
    return { base, target, ep: gameState.episodePrize };
  }

  app.post("/api/prizepot/pick", async (req, res) => {
    if (!isDataLoaded && isMongoConnected) {
      return res.status(503).json({ error: "Server is still loading data..." });
    }

    try {
      const { userId, username, houseguestId } = req.body || {};
      const { base, target, ep } = ensureEpisodePrizeState();

      const earnedTotal = ep.history.reduce((sum: number, r: any) => sum + (Number(r.earnedAmount) || 0), 0);
      if (base + earnedTotal >= target) {
        return res.status(400).json({ error: `The $${target} season goal has already been reached.` });
      }

      if (ep.isEpisodeLocked) {
        return res.status(400).json({ error: `Episode ${ep.currentEpisode} picks are locked.` });
      }

      const matchedUser = users.find((u: any) => u.id === userId);
      if (matchedUser?.isBanned) {
        return res.status(403).json({ error: "Account is not allowed to participate." });
      }

      const resolvedUsername = String(matchedUser?.username || username || "").trim();
      if (!userId || !resolvedUsername) {
        return res.status(400).json({ error: "Valid member details are required." });
      }

      const hg = (gameState.houseguests || []).find((h: any) => h.id === houseguestId);
      if (!hg) {
        return res.status(400).json({ error: "Please choose a cast member." });
      }
      if (hg.status !== 'active') {
        return res.status(400).json({ error: `${hg.name} is no longer in the game.` });
      }

      const epKey = String(ep.currentEpisode);
      const currentEpPicks = ep.picks[epKey] || {};
      currentEpPicks[String(userId)] = {
        userId: String(userId),
        username: resolvedUsername,
        houseguestId: hg.id,
        houseguestName: hg.name,
        submittedAt: Date.now()
      };
      ep.picks[epKey] = currentEpPicks;

      await saveData('gamestate');
      broadcastGameState();
      res.json({ success: true, gameState });
    } catch (error) {
      console.error("Error saving episode prize pick:", error);
      res.status(500).json({ error: "Failed to save episode pick." });
    }
  });

  app.post("/api/prizepot/toggle-lock", async (req, res) => {
    if (!isDataLoaded && isMongoConnected) {
      return res.status(503).json({ error: "Server is still loading data..." });
    }

    try {
      const { ep } = ensureEpisodePrizeState();
      const nextLocked = typeof req.body?.isEpisodeLocked === 'boolean' ? req.body.isEpisodeLocked : !ep.isEpisodeLocked;
      ep.isEpisodeLocked = nextLocked;
      await saveData('gamestate');
      broadcastGameState();
      res.json({ success: true, gameState });
    } catch (error) {
      console.error("Error toggling episode lock:", error);
      res.status(500).json({ error: "Failed to update episode lock." });
    }
  });

  app.post("/api/prizepot/reward", async (req, res) => {
    if (!isDataLoaded && isMongoConnected) {
      return res.status(503).json({ error: "Server is still loading data..." });
    }

    try {
      const { ep } = ensureEpisodePrizeState();
      const parsedReward = Math.floor(Number(req.body?.episodeReward));
      if (!Number.isFinite(parsedReward) || parsedReward < 1 || parsedReward > 50) {
        return res.status(400).json({ error: "Episode reward must be between $1 and $50." });
      }
      ep.episodeReward = parsedReward;
      await saveData('gamestate');
      broadcastGameState();
      res.json({ success: true, gameState });
    } catch (error) {
      console.error("Error updating episode reward:", error);
      res.status(500).json({ error: "Failed to update episode reward." });
    }
  });

  app.post("/api/prizepot/settle", async (req, res) => {
    if (!isDataLoaded && isMongoConnected) {
      return res.status(503).json({ error: "Server is still loading data..." });
    }

    try {
      const { base, target, ep } = ensureEpisodePrizeState();
      const rawIds = Array.isArray(req.body?.selectedIds)
        ? req.body.selectedIds
        : (Array.isArray(req.body?.eliminatedIds) ? req.body.eliminatedIds : []);
      const selectedIds = Array.from(new Set(rawIds.map((id: any) => String(id)))).filter(Boolean);

      const episode = ep.currentEpisode;
      const roundType = episode === 1 ? 'traitor_selection' : 'elimination';

      if (selectedIds.length === 0) {
        return res.status(400).json({
          error: roundType === 'traitor_selection'
            ? "Select at least one player chosen as a Traitor in Episode 1."
            : `Select at least one player who was banished or murdered in Episode ${episode}.`
        });
      }

      const houseguests = Array.isArray(gameState.houseguests) ? gameState.houseguests : [];
      const selectedNames = selectedIds
        .map((id) => houseguests.find((h: any) => h.id === id)?.name)
        .filter(Boolean);

      if (selectedNames.length === 0) {
        return res.status(400).json({ error: "Invalid cast selection." });
      }

      const currentEarned = ep.history.reduce((sum: number, r: any) => sum + (Number(r.earnedAmount) || 0), 0);
      const remaining = Math.max(0, target - (base + currentEarned));
      const requestedReward = Math.floor(Number(req.body?.episodeReward ?? ep.episodeReward ?? 5));
      const rewardAmount = remaining > 0 ? Math.max(1, Math.min(remaining, Number.isFinite(requestedReward) ? requestedReward : 5)) : 0;

      const epKey = String(episode);
      const epPicksObj = ep.picks[epKey] || {};
      const epPicks = Object.values(epPicksObj) as any[];
      const selectedSet = new Set(selectedIds);
      const winners = epPicks.filter((p) => selectedSet.has(p.houseguestId));

      const earnedAmount = winners.length > 0 && remaining > 0 ? rewardAmount : 0;

      const roundResult = {
        episode,
        roundType,
        rewardAmount,
        earnedAmount,
        selectedIds,
        selectedNames,
        winnerUserIds: winners.map((w) => w.userId),
        winnerUsernames: winners.map((w) => w.username),
        settledAt: Date.now()
      };

      ep.history = [...ep.history, roundResult];
      ep.currentEpisode = episode + 1;
      ep.isEpisodeLocked = false;

      if (roundType === 'traitor_selection' && Array.isArray(gameState.houseguests)) {
        gameState.houseguests = gameState.houseguests.map((h: any) => ({
          ...h,
          gameRole: selectedSet.has(h.id)
            ? 'traitor'
            : h.gameRole === 'traitor' || h.gameRole === 'recruited_traitor'
              ? h.gameRole
              : 'faithful'
        }));
      } else if (roundType === 'elimination' && Array.isArray(gameState.houseguests)) {
        gameState.houseguests = gameState.houseguests.map((h: any) =>
          selectedSet.has(h.id) && !h.eliminatedEpisode
            ? { ...h, eliminatedEpisode: episode }
            : h
        );
      }

      await saveData('gamestate');
      broadcastGameState();
      res.json({ success: true, result: roundResult, gameState });
    } catch (error) {
      console.error("Error settling episode prize:", error);
      res.status(500).json({ error: "Failed to settle episode." });
    }
  });

  app.post("/api/prizepot/reset", async (req, res) => {
    if (!isDataLoaded && isMongoConnected) {
      return res.status(503).json({ error: "Server is still loading data..." });
    }

    try {
      gameState.prizePotBase = 50;
      gameState.prizePotTarget = 100;
      gameState.episodePrize = {
        currentEpisode: 1,
        episodeReward: 5,
        isEpisodeLocked: false,
        picks: {},
        history: []
      };
      await saveData('gamestate');
      broadcastGameState();
      res.json({ success: true, gameState: getPublicGameState() });
    } catch (error) {
      console.error("Error resetting prize pot:", error);
      res.status(500).json({ error: "Failed to reset prize fund." });
    }
  });

  app.post("/api/prizepot/episode", async (req, res) => {
    if (!isDataLoaded && isMongoConnected) {
      return res.status(503).json({ error: "Server is still loading data..." });
    }
    try {
      const { ep } = ensureEpisodePrizeState();
      const requested = Math.floor(Number(req.body?.currentEpisode));
      if (!Number.isFinite(requested) || requested < 1 || requested > 20) {
        return res.status(400).json({ error: "Episode must be between 1 and 20." });
      }
      ep.currentEpisode = requested;
      await saveData('gamestate');
      broadcastGameState();
      res.json({ success: true, currentEpisode: ep.currentEpisode, gameState: getPublicGameState() });
    } catch (error) {
      console.error("Error setting episode:", error);
      res.status(500).json({ error: "Failed to update episode." });
    }
  });

  // Interactive Secret-Role Castle Game (Faithful vs. Traitor)
  app.get("/api/castle-game", async (req, res) => {
    if (!isDataLoaded && isMongoConnected) {
      return res.status(503).json({ error: "Server is still loading data..." });
    }
    const userId = String(req.query.userId || "").trim();
    const synced = syncMembersAndAssignRoles(gameState.castleGame, users);
    gameState.castleGame = synced.state;
    if (synced.changed) {
      await saveData('gamestate');
    }
    const viewer = users.find((u) => u.id === userId);
    const isAdmin = viewer?.role === 'admin';
    res.json(sanitizeCastleGameForUser(gameState.castleGame, userId, isAdmin));
  });

  app.post("/api/castle-game/action", async (req, res) => {
    if (!isDataLoaded && isMongoConnected) {
      return res.status(503).json({ error: "Server is still loading data..." });
    }
    try {
      const { userId, action, payload } = req.body || {};
      const actor = users.find((u) => u.id === userId);
      if (!actor) {
        return res.status(401).json({ error: "Please sign in to play." });
      }
      const isAdmin = actor.role === 'admin';
      const synced = syncMembersAndAssignRoles(gameState.castleGame, users);
      const result = applyCastleGameAction(synced.state, String(action || ""), actor, payload || {}, users);
      if (result.error) {
        return res.status(400).json({
          error: result.error,
          view: sanitizeCastleGameForUser(result.state, actor.id, isAdmin)
        });
      }
      gameState.castleGame = result.state;
      await saveData('gamestate');
      broadcastCastleGameUpdate();
      res.json(sanitizeCastleGameForUser(gameState.castleGame, actor.id, isAdmin));
    } catch (error) {
      console.error("Castle Game action error:", error);
      res.status(500).json({ error: "Failed to update game." });
    }
  });

  app.get("/api/feed", (req, res) => {
    res.json(feedPosts);
  });

  app.post("/api/feed", async (req, res) => {
    try {
        feedPosts = req.body;
        await saveData('feed');
        res.json(feedPosts);
    } catch (error) {
        console.error("Error saving feed:", error);
        res.status(500).json({ error: "Failed to save feed" });
    }
  });

  app.get("/api/notifications", (req, res) => {
    const { userId } = req.query;
    const filtered = serverNotifications.filter(n => {
      const msgLower = (n.message || '').toLowerCase();
      const titleLower = (n.title || '').toLowerCase();
      if (
        msgLower.includes('published!') ||
        msgLower.includes('point entry deleted') ||
        msgLower.includes('point entry updated') ||
        msgLower.includes('point entry deletion') ||
        msgLower.includes('points adjustment') ||
        msgLower.includes('advanced to week') ||
        msgLower.includes('points awarded to') ||
        titleLower.includes('point entry deletion')
      ) {
        return false;
      }
      if (n.userId && userId && n.userId !== userId) {
        return false;
      }
      if (n.targetUserId && userId && n.targetUserId !== userId) {
        return false;
      }
      return true;
    });
    res.json(filtered);
  });

  app.post("/api/notifications", async (req, res) => {
    try {
        const notif = req.body;
        const msgLower = (notif.message || '').toLowerCase();
        const titleLower = (notif.title || '').toLowerCase();
        if (
          msgLower.includes('published!') ||
          msgLower.includes('point entry deleted') ||
          msgLower.includes('point entry updated') ||
          msgLower.includes('point entry deletion') ||
          msgLower.includes('points adjustment') ||
          msgLower.includes('advanced to week') ||
          msgLower.includes('points awarded to') ||
          titleLower.includes('point entry deletion')
        ) {
          return res.json({ skipped: true });
        }
        serverNotifications.unshift(notif);
        await saveData('notifications');
        broadcast({ type: 'notifications_updated', notifications: serverNotifications });
        res.json(serverNotifications);
    } catch (error) {
        console.error("Error saving notification:", error);
        res.status(500).json({ error: "Failed to save notification" });
    }
  });

  app.put("/api/notifications/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.query;
        if (userId) {
            const userIndex = users.findIndex(u => u.id === userId);
            if (userIndex > -1) {
                const user = users[userIndex];
                const readNotificationIds = user.readNotificationIds || [];
                if (!readNotificationIds.includes(id)) {
                    user.readNotificationIds = [...readNotificationIds, id];
                }
                await saveData('users');
                broadcast({ type: 'user_updated', user });
                return res.json({ success: true, user });
            }
        }
        serverNotifications = serverNotifications.map(n => n.id === id ? { ...n, read: true } : n);
        await saveData('notifications');
        broadcast({ type: 'notifications_updated', notifications: serverNotifications });
        res.json(serverNotifications);
    } catch (error) {
        console.error("Error updating notification:", error);
        res.status(500).json({ error: "Failed to update notification" });
    }
  });

  app.put("/api/notifications", async (req, res) => {
    try {
        const { userId } = req.query;
        if (userId) {
            const userIndex = users.findIndex(u => u.id === userId);
            if (userIndex > -1) {
                const user = users[userIndex];
                const readNotificationIds = user.readNotificationIds || [];
                const allNotifIds = serverNotifications.map(n => n.id);
                user.readNotificationIds = Array.from(new Set([...readNotificationIds, ...allNotifIds]));
                await saveData('users');
                broadcast({ type: 'user_updated', user });
                return res.json({ success: true, user });
            }
        }
        serverNotifications = serverNotifications.map(n => ({ ...n, read: true }));
        await saveData('notifications');
        broadcast({ type: 'notifications_updated', notifications: serverNotifications });
        res.json(serverNotifications);
    } catch (error) {
        console.error("Error updating notifications:", error);
        res.status(500).json({ error: "Failed to update notifications" });
    }
  });

  app.delete("/api/notifications/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.query;
        if (userId) {
            const userIndex = users.findIndex(u => u.id === userId);
            if (userIndex > -1) {
                const user = users[userIndex];
                const clearedNotificationIds = user.clearedNotificationIds || [];
                if (!clearedNotificationIds.includes(id)) {
                    user.clearedNotificationIds = [...clearedNotificationIds, id];
                }
                await saveData('users');
                broadcast({ type: 'user_updated', user });
                return res.json({ success: true, user });
            }
        }
        serverNotifications = serverNotifications.filter(n => n.id !== id);
        await saveData('notifications');
        broadcast({ type: 'notifications_updated', notifications: serverNotifications });
        res.json(serverNotifications);
    } catch (error) {
        console.error("Error deleting notification:", error);
        res.status(500).json({ error: "Failed to delete notification" });
    }
  });

  app.delete("/api/notifications", async (req, res) => {
    try {
        const { userId } = req.query;
        if (userId) {
            const userIndex = users.findIndex(u => u.id === userId);
            if (userIndex > -1) {
                const user = users[userIndex];
                const clearedNotificationIds = user.clearedNotificationIds || [];
                const allNotifIds = serverNotifications.map(n => n.id);
                user.clearedNotificationIds = Array.from(new Set([...clearedNotificationIds, ...allNotifIds]));
                await saveData('users');
                broadcast({ type: 'user_updated', user });
                return res.json({ success: true, user });
            }
        }
        serverNotifications = [];
        await saveData('notifications');
        broadcast({ type: 'notifications_updated', notifications: serverNotifications });
        res.json(serverNotifications);
    } catch (error) {
        console.error("Error clearing notifications:", error);
        res.status(500).json({ error: "Failed to clear notifications" });
    }
  });



  // Vite middleware for development
  app.post('/api/users/reset', async (req, res) => {
    try {
        console.log("Resetting all users...");
        users = users.map(u => ({
            ...u,
            lifetimePoints: 0,
            pointsHistory: [],
            draftedTeamIds: [],
            winnerPickId: null,
            isDraftLocked: false,
            hasUsedDraftSwap: false,
            draftSwapRecord: undefined,
            weeklyPredictions: {},
            inventory: [],
            vaultAttempts: 0,
            lastVaultAttempt: undefined,
            openedVaultBoxIds: [],
            vaultLockoutUntil: undefined
        }));
        await saveData('users');
        res.json({ success: true, message: "All users reset." });
    } catch (error) {
        console.error("Error resetting users:", error);
        res.status(500).json({ error: "Failed to reset users" });
    }
  });

  app.post("/api/users/bulk", async (req, res) => {
    try {
        const updates = req.body; // Array of users
        if (!Array.isArray(updates)) {
            return res.status(400).json({ error: "Body must be an array of users" });
        }

        const nextUsers = [...users];

        for (const updatedUser of updates) {
            if (updatedUser.password && !updatedUser.password.match(/^\$2[ayb]\$.{56}$/)) {
                updatedUser.password = await bcrypt.hash(updatedUser.password, 10);
            }
            const index = nextUsers.findIndex(u => u.id === updatedUser.id);
            const mergedUser = index > -1 ? { ...nextUsers[index], ...updatedUser } : { ...updatedUser };

            if (updatedUser.draftedTeamIds !== undefined || updatedUser.isDraftLocked !== undefined) {
                const draftError = validateDraftPicks(mergedUser, nextUsers, gameState.houseguests || []);
                if (draftError) {
                    return res.status(400).json({ error: draftError });
                }
            }

            if (index > -1) {
                nextUsers[index] = mergedUser;
            } else {
                nextUsers.push(mergedUser);
            }
        }

        users = nextUsers;
        await saveData('users');
        const syncedCastle = syncMembersAndAssignRoles(gameState.castleGame, users);
        if (syncedCastle.changed) {
            gameState.castleGame = syncedCastle.state;
            await saveData('gamestate');
            broadcastCastleGameUpdate();
        }
        broadcast({ type: 'users_updated', users });
        res.json({ success: true, count: updates.length });
    } catch (error) {
        console.error("Error bulk updating users:", error);
        res.status(500).json({ error: "Failed to bulk update users" });
    }
  });

  app.delete("/api/users/:userId", async (req, res) => {
    try {
        const { userId } = req.params;
        const initialCount = users.length;
        users = users.filter(u => u.id !== userId);
        
        if (users.length < initialCount) {
            if (isMongoConnected) {
                await UserModel.deleteOne({ id: userId });
            }
            await saveData('users');
            const syncedCastle = syncMembersAndAssignRoles(gameState.castleGame, users);
            if (syncedCastle.changed) {
                gameState.castleGame = syncedCastle.state;
                await saveData('gamestate');
                broadcastCastleGameUpdate();
            }
            res.json({ success: true, message: `User ${userId} deleted.` });
        } else {
            res.status(404).json({ error: "User not found" });
        }
    } catch (error) {
        console.error("Error deleting user:", error);
        res.status(500).json({ error: "Failed to delete user" });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: {
          server,
          path: "/__vite_hmr",
        },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
      // Serve static files in production with caching headers to reduce bandwidth
      const distPath = path.join(process.cwd(), 'dist');
      app.use(express.static(distPath, { maxAge: '7d', etag: true }));
      app.get('*all', (req, res) => {
        const indexPath = path.join(distPath, 'index.html');
        if (fs.existsSync(indexPath)) {
            res.sendFile(indexPath);
        } else {
            res.status(404).send(`
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Frontend Build Missing | Traitors USA Pool</title>
                    <style>
                        body {
                            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                            background-color: #0f172a;
                            color: #f1f5f9;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            min-height: 100vh;
                            margin: 0;
                            padding: 20px;
                            box-sizing: border-box;
                        }
                        .card {
                            background-color: #1e293b;
                            border: 2px solid rgba(226, 232, 240, 0.1);
                            border-radius: 16px;
                            padding: 40px;
                            max-width: 600px;
                            width: 100%;
                            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 8px 10px -6px rgba(0, 0, 0, 0.3);
                        }
                        h3 {
                            color: #cbd5e1;
                            margin-top: 24px;
                            margin-bottom: 8px;
                            font-size: 18px;
                        }
                        h1 {
                            color: #f59e0b;
                            margin-top: 0;
                            font-size: 24px;
                            display: flex;
                            align-items: center;
                            gap: 10px;
                        }
                        p {
                            line-height: 1.6;
                            color: #cbd5e1;
                            font-size: 16px;
                        }
                        ol {
                            padding-left: 20px;
                            color: #cbd5e1;
                            line-height: 1.8;
                        }
                        code {
                            background-color: #0f172a;
                            padding: 4px 8px;
                            border-radius: 4px;
                            font-family: "Courier New", Courier, monospace;
                            color: #38bdf8;
                            font-size: 14px;
                            font-weight: bold;
                        }
                        .info-box {
                            background-color: rgba(3, 105, 161, 0.2);
                            border-left: 4px solid #38bdf8;
                            padding: 15px;
                            border-radius: 0 8px 8px 0;
                            margin-top: 20px;
                        }
                        .info-box p {
                            margin: 0;
                            font-size: 14px;
                            color: #7dd3fc;
                        }
                    </style>
                </head>
                <body>
                    <div class="card">
                        <h1>⚠️ Frontend Build Missing (dist/index.html Not Found)</h1>
                        <p>Your full-stack server is running, but the static frontend files have not been built yet.</p>
                        <p>This usually happens under <strong>Render</strong> when the build command isn't configured to run Vite, or if the server was started before compiling the frontend.</p>
                        
                        <h3>🛠️ How to fix in your Render Dashboard:</h3>
                        <ol>
                            <li>Log in to your <strong>Render Dashboard</strong>.</li>
                            <li>Select your <strong>Traitors USA Pool Web Service</strong>.</li>
                            <li>Go to <strong>Settings</strong> in the left sidebar.</li>
                            <li>Scroll down to the <strong>Build Command</strong> field and change it to:
                                <br/><br/>
                                <code>npm install && npm run build</code>
                            </li>
                            <li>Scroll to the <strong>Start Command</strong> field and verify it is set to:
                                <br/><br/>
                                <code>npm start</code>
                            </li>
                            <li>Click <strong>Save Changes</strong>.</li>
                            <li>Trigger a manual deploy: click the blue <strong>Manual Deploy</strong> button at the top right and select <strong>Clear Cache & Deploy</strong>.</li>
                        </ol>

                        <div class="info-box">
                            <p><strong>Note:</strong> Vite compiles your frontend into the <code>dist</code> folder. Running <code>npm run build</code> will execute <code>vite build</code> and generate the required files automatically!</p>
                        </div>
                    </div>
                </body>
                </html>
            `);
        }
      });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
