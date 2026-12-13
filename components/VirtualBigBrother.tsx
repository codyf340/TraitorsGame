
import React, { useState, useEffect, useRef } from 'react';
import { SimState, UserProfile, SimPlayer, Houseguest } from '../types';
import { 
    Users, ShieldCheck, XCircle, Timer, 
    MessageSquare, Zap, Trophy, UserMinus, AlertTriangle,
    CheckCircle2, Play, Send, Lock
} from 'lucide-react';
import { VetoIcon } from './VetoIcon';
import { HohIcon } from './HohIcon';
import { AvatarDisplay } from './AvatarDisplay';

interface Props {
    user: UserProfile;
    houseguests: Houseguest[];
    ws: WebSocket | null;
    onClose: () => void;
}

const TRIVIA_QUESTIONS = [
  { q: "Who won BB10?", a: "Dan", options: ["Dan", "Memphis", "Jerry", "Keesha"] },
  { q: "What does POV stand for?", a: "Power of Veto", options: ["Power of Veto", "Point of View", "Person of Value", "Power of Vote"] },
  { q: "Who is the host?", a: "Julie Chen Moonves", options: ["Julie Chen Moonves", "Arisa Cox", "Jeff Probst", "Phil Keoghan"] },
  { q: "What is the name of the robot?", a: "Zingbot", options: ["Zingbot", "Otev", "Clown Shoe", "Mr. Pectacular"] },
  { q: "Which season had the 'Twin Twist'?", a: "BB17", options: ["BB17", "BB5", "BB12", "BB20"] },
];

const setupCompetition = (state: SimState, isHoh: boolean) => {
    const comps = isHoh ? ['clicker', 'trivia', 'math', 'memory', 'scramble', 'luck'] : ['reaction', 'trivia', 'math', 'memory', 'scramble', 'luck'];
    const type = comps[Math.floor(Math.random() * comps.length)] as any;
    state.compType = type;
    
    if (type === 'trivia') {
        const q = TRIVIA_QUESTIONS[Math.floor(Math.random() * TRIVIA_QUESTIONS.length)];
        state.compData = { q: q.q, a: q.a, options: q.options };
    } else if (type === 'math') {
        const a = Math.floor(Math.random() * 20) + 5;
        const b = Math.floor(Math.random() * 10) + 1;
        const op = Math.random() > 0.5 ? '+' : '-';
        state.compData = { q: `${a} ${op} ${b}`, a: op === '+' ? a + b : a - b };
    } else if (type === 'memory') {
        const icons = ['🍎', '🍌', '🍒', '🍇', '🍋', '🍉'];
        const seq = Array.from({length: 4}, () => icons[Math.floor(Math.random() * icons.length)]);
        state.compData = { sequence: seq };
    } else if (type === 'scramble') {
        const words = ['ALLIANCE', 'BACKDOOR', 'SHOWMANCE', 'FLOATER', 'EVICTION', 'BLINDSIDE', 'HOUSEGUEST'];
        const word = words[Math.floor(Math.random() * words.length)];
        const scrambled = word.split('').sort(() => 0.5 - Math.random()).join('');
        state.compData = { word, scrambled };
    } else if (type === 'luck') {
        state.compData = { correctBox: Math.floor(Math.random() * 3) };
    } else {
        state.compData = null;
    }
};

const setupTwist = (state: SimState) => {
    // 20% chance of a twist
    if (Math.random() < 0.2) {
        const twists = ['safety_suite', 'americas_nominee'];
        state.twist = twists[Math.random() > 0.5 ? 0 : 1];
        
        if (state.twist === 'safety_suite') {
            const activePlayers = state.players.filter(p => p.status === 'active');
            const safePlayer = activePlayers[Math.floor(Math.random() * activePlayers.length)];
            state.safeId = safePlayer.id;
            state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `TWIST! ${safePlayer.username} has won the Safety Suite and cannot be nominated this week!`, timestamp: Date.now(), type: 'system' });
        } else if (state.twist === 'americas_nominee') {
            state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `TWIST! America will name a 3rd nominee this week!`, timestamp: Date.now(), type: 'system' });
        }
    } else {
        state.twist = undefined;
        state.safeId = undefined;
    }
};

const VirtualBigBrother: React.FC<Props> = ({ user, houseguests, ws, onClose }) => {
    const [simState, setSimState] = useState<SimState | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [localVote, setLocalVote] = useState<string | null>(null);
    const [compAnswer, setCompAnswer] = useState('');
    const [memorySequence, setMemorySequence] = useState<string[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [chatTab, setChatTab] = useState<'public' | 'diary'>('public');
    const [mainTab, setMainTab] = useState<'house' | 'alliances' | 'profile'>('house');
    const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
    const [newAllianceName, setNewAllianceName] = useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);
    const localTimerRef = useRef<NodeJS.Timeout | null>(null);

    // Local Simulation Initialization
    useEffect(() => {
        if (ws) return;
        
        const initialPlayers: SimPlayer[] = [
            { id: user.id, username: user.username, avatar: user.avatar, status: 'active' as const, isHoh: false, isNominated: false, isVetoHolder: false, votes: 0 },
            ...houseguests.slice(0, 15).map(hg => ({
                id: hg.id,
                username: hg.name,
                avatar: hg.imageUrl,
                status: 'active' as const,
                isHoh: false,
                isNominated: false,
                isVetoHolder: false,
                votes: 0
            }))
        ];

        // Create random alliances
        const shuffled = [...initialPlayers].sort(() => Math.random() - 0.5);
        const alliances = [
            {
                id: 'a1',
                name: 'The Power Alliance',
                memberIds: shuffled.slice(0, 4).map(p => p.id),
                color: 'amber'
            },
            {
                id: 'a2',
                name: 'The Underdogs',
                memberIds: shuffled.slice(4, 8).map(p => p.id),
                color: 'purple'
            }
        ];

        setSimState({
            status: 'lobby',
            players: initialPlayers,
            nomineeIds: [],
            round: 1,
            chat: [{ id: '1', senderId: 'system', senderUsername: 'SYSTEM', content: 'Welcome to Local Simulation Mode (Solo)! Two alliances have formed: The Power Alliance and The Underdogs.', timestamp: Date.now(), type: 'system' }],
            alliances: alliances
        });

        return () => {
            if (localTimerRef.current) clearInterval(localTimerRef.current);
        };
    }, [ws, user]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [simState?.chat]);

    useEffect(() => {
        setCompAnswer('');
        setMemorySequence([]);
    }, [simState?.status, simState?.compType]);

    useEffect(() => {
        if (!ws) return;

        const handleMessage = (event: MessageEvent) => {
            const data = JSON.parse(event.data);
            
            if (data.type === 'SIM_UPDATE') {
                setSimState(data.state);
                // Reset local state on stage change
                if (simState?.status !== data.state.status) {
                    setLocalVote(null);
                }
            }

            if (data.type === 'SIM_ERROR') {
                setError(data.message);
                setTimeout(() => setError(null), 3000);
            }
        };

        ws.addEventListener('message', handleMessage);
        
        // Join the simulation
        ws.send(JSON.stringify({ 
            type: 'JOIN_SIM', 
            user: {
                id: user.id,
                username: user.username,
                avatar: user.avatar
            }
        }));

        return () => {
            ws.removeEventListener('message', handleMessage);
            ws.send(JSON.stringify({ type: 'LEAVE_SIM' }));
        };
    }, [ws, user.id]);

    const startLocalTimer = (seconds: number, onComplete: () => void) => {
        if (localTimerRef.current) clearInterval(localTimerRef.current);
        let timeLeft = seconds;
        
        setSimState(prev => prev ? { ...prev, timer: timeLeft } : null);

        localTimerRef.current = setInterval(() => {
            timeLeft -= 1;
            if (timeLeft <= 0) {
                if (localTimerRef.current) clearInterval(localTimerRef.current);
                setSimState(prev => prev ? { ...prev, timer: undefined } : null);
                onComplete();
            } else {
                setSimState(prev => prev ? { ...prev, timer: timeLeft } : null);
            }
        }, 1000);
    };

    const handleAction = (actionType: string, payload: any = {}) => {
        if (ws) {
            ws.send(JSON.stringify({
                type: 'SIM_ACTION',
                action: actionType,
                ...payload
            }));
        } else {
            handleLocalAction(actionType, payload);
        }
    };

    const handleLocalAction = (actionType: string, payload: any) => {
        if (!simState) return;
        const newState = { ...simState };

        if (actionType === 'START_GAME') {
            newState.status = 'hoh_comp';
            setupCompetition(newState, true);
            setupTwist(newState);
            newState.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: 'The game has begun! Click to win HOH!', timestamp: Date.now(), type: 'system' });
            startLocalTimer(10, () => advanceLocalSim(newState));
        }

        if (actionType === 'HOH_CLICK') {
            const p = newState.players.find(pl => pl.id === user.id);
            if (p) p.votes = (p.votes || 0) + 1;
        }

        if (actionType === 'VETO_CLICK') {
            const p = newState.players.find(pl => pl.id === user.id);
            if (p) p.votes = (p.votes || 0) + 1;
        }

        if (actionType === 'COMP_ANSWER') {
            const p = newState.players.find(pl => pl.id === user.id);
            if (p) {
                if (newState.compType === 'trivia' || newState.compType === 'math') {
                    if (payload.answer.toString().toLowerCase() === newState.compData?.a.toString().toLowerCase()) {
                        p.votes = 100; // High score for correct answer
                    } else {
                        p.votes = 0;
                    }
                } else if (newState.compType === 'scramble') {
                    if (payload.answer.toString().toUpperCase() === newState.compData?.word) {
                        p.votes = 100;
                    } else {
                        p.votes = 0;
                    }
                }
            }
        }

        if (actionType === 'MEMORY_ANSWER') {
            const p = newState.players.find(pl => pl.id === user.id);
            if (p) {
                const correctSeq = newState.compData?.sequence.join('');
                const userSeq = payload.sequence.join('');
                if (correctSeq === userSeq) {
                    p.votes = 100;
                } else {
                    p.votes = 0;
                }
            }
        }

        if (actionType === 'LUCK_CLICK') {
            const p = newState.players.find(pl => pl.id === user.id);
            if (p) {
                if (payload.boxIndex === newState.compData?.correctBox) {
                    p.votes = 100;
                } else {
                    p.votes = 0;
                }
            }
        }

        if (actionType === 'TOGGLE_NOMINEE') {
            if (payload.targetId === newState.safeId) {
                setError("This player is safe for the week!");
                return;
            }
            if (newState.nomineeIds.includes(payload.targetId)) {
                newState.nomineeIds = newState.nomineeIds.filter(id => id !== payload.targetId);
            } else if (newState.nomineeIds.length < (newState.twist === 'americas_nominee' ? 3 : 2)) {
                newState.nomineeIds.push(payload.targetId);
            }
            newState.players.forEach(p => p.isNominated = newState.nomineeIds.includes(p.id));
        }

        if (actionType === 'CONFIRM_NOMINATIONS') {
            advanceLocalSim(newState);
        }

        if (actionType === 'USE_VETO') {
            // User uses veto on targetId
            const targetId = payload.targetId;
            newState.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `${user.username} used the Veto on ${newState.players.find(p => p.id === targetId)?.username}!`, timestamp: Date.now(), type: 'system' });
            
            // Remove from nominees
            newState.nomineeIds = newState.nomineeIds.filter(id => id !== targetId);
            const target = newState.players.find(p => p.id === targetId);
            if (target) target.isNominated = false;

            // HOH needs to rename if user is HOH, otherwise bot HOH renames immediately
            if (newState.hohId === user.id) {
                // User is HOH, let them choose replacement (simplified: just auto-advance to a "renom" state or prompt? For now, let's just pick a random replacement for simplicity in this version, or prompt)
                // To keep it simple for now: Auto-pick replacement if user is HOH (or add a Renom state later)
                // Let's just pick a random eligible player for now to keep flow moving
                const eligible = newState.players.filter(p => p.status === 'active' && !p.isHoh && !p.isNominated && p.id !== targetId && p.id !== newState.vetoId && p.id !== newState.safeId);
                if (eligible.length > 0) {
                    const replacement = eligible[Math.floor(Math.random() * eligible.length)];
                    newState.nomineeIds.push(replacement.id);
                    replacement.isNominated = true;
                    newState.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `${replacement.username} was named as the replacement nominee.`, timestamp: Date.now(), type: 'system' });
                }
            } else {
                // Bot HOH picks replacement
                const eligible = newState.players.filter(p => p.status === 'active' && !p.isHoh && !p.isNominated && p.id !== targetId && p.id !== newState.vetoId && p.id !== newState.safeId);
                if (eligible.length > 0) {
                    const replacement = eligible[Math.floor(Math.random() * eligible.length)];
                    newState.nomineeIds.push(replacement.id);
                    replacement.isNominated = true;
                    newState.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `The HOH named ${replacement.username} as the replacement nominee.`, timestamp: Date.now(), type: 'system' });
                }
            }
            
            newState.status = 'eviction';
            startLocalTimer(15, () => advanceLocalSim(newState));
        }

        if (actionType === 'DONT_USE_VETO') {
            newState.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `${user.username} decided not to use the Veto.`, timestamp: Date.now(), type: 'system' });
            newState.status = 'eviction';
            startLocalTimer(15, () => advanceLocalSim(newState));
        }

        if (actionType === 'CAST_VOTE') {
            // User cast vote
            // In local sim, we just record it and wait for timer or auto-advance if all voted?
            // For simplicity, just wait for timer.
        }

        if (actionType === 'RESET_GAME') {
            // Re-shuffle alliances
            const shuffled = [...newState.players].sort(() => Math.random() - 0.5);
            const newAlliances = [
                {
                    id: 'a1',
                    name: 'The Power Alliance',
                    memberIds: shuffled.slice(0, 4).map(p => p.id),
                    color: 'amber'
                },
                {
                    id: 'a2',
                    name: 'The Underdogs',
                    memberIds: shuffled.slice(4, 8).map(p => p.id),
                    color: 'purple'
                }
            ];

            newState.status = 'lobby';
            newState.players.forEach(p => {
                p.status = 'active';
                p.isHoh = false;
                p.isNominated = false;
                p.isVetoHolder = false;
                p.votes = 0;
            });
            newState.nomineeIds = [];
            newState.round = 1;
            newState.chat = [{ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: 'New game started! Alliances have been reshuffled.', timestamp: Date.now(), type: 'system' }];
            newState.alliances = newAlliances;
        }

        setSimState(newState);
    };

    const advanceLocalSim = (state: SimState) => {
        const activePlayers = state.players.filter(p => p.status === 'active');
        
        if (state.status === 'hoh_comp') {
            // Calculate HOH winner (User score is in votes, Bots generate random)
            let maxScore = -1;
            let winnerId = '';
            
            state.players.forEach(p => {
                if (p.status !== 'active') return;
                // If user, use their clicks (votes). If bot, random score 0-50
                const score = p.id === user.id ? (p.votes || 0) : Math.floor(Math.random() * 50);
                if (score > maxScore) {
                    maxScore = score;
                    winnerId = p.id;
                }
                p.votes = 0; // Reset for next use
            });

            state.hohId = winnerId;
            state.players.forEach(p => p.isHoh = p.id === winnerId);
            
            const hohName = state.players.find(p => p.id === winnerId)?.username;
            state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `${hohName} won HOH with a score of ${maxScore}!`, timestamp: Date.now(), type: 'system' });

            state.status = 'nominations';
            
            // If HOH is bot, auto-nominate
            if (winnerId !== user.id) {
                // Bot Logic: Nominate non-alliance members
                const hohAlliance = state.alliances.find(a => a.memberIds.includes(winnerId));
                let eligible = state.players.filter(p => p.status === 'active' && p.id !== winnerId);
                
                if (hohAlliance) {
                    const nonAlliance = eligible.filter(p => !hohAlliance.memberIds.includes(p.id));
                    if (nonAlliance.length >= 2) eligible = nonAlliance;
                }
                
                // Shuffle and pick 2 (or 3 if America's Nominee)
                eligible.sort(() => Math.random() - 0.5);
                state.nomineeIds = [];
                for (const p of eligible) {
                    if (p.id !== state.safeId) {
                        state.nomineeIds.push(p.id);
                        if (state.nomineeIds.length === (state.twist === 'americas_nominee' ? 3 : 2)) break;
                    }
                }
                state.players.forEach(p => p.isNominated = state.nomineeIds.includes(p.id));
                
                if (state.twist === 'americas_nominee') {
                    state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `${hohName} has nominated ${state.players.find(p => p.id === state.nomineeIds[0])?.username} and ${state.players.find(p => p.id === state.nomineeIds[1])?.username}. America nominated ${state.players.find(p => p.id === state.nomineeIds[2])?.username}.`, timestamp: Date.now(), type: 'system' });
                } else {
                    state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `${hohName} has nominated ${state.players.find(p => p.id === state.nomineeIds[0])?.username} and ${state.players.find(p => p.id === state.nomineeIds[1])?.username} for eviction.`, timestamp: Date.now(), type: 'system' });
                }
                
                // Proceed to Veto
                state.status = 'veto_comp';
                setupCompetition(state, false);
                state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `Veto Competition starting!`, timestamp: Date.now(), type: 'system' });
                startLocalTimer(10, () => advanceLocalSim(state));
            } else {
                state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `You are HOH! Please nominate 2 houseguests.`, timestamp: Date.now(), type: 'system' });
            }

        } else if (state.status === 'nominations') {
            // User just finished nominating
            state.status = 'veto_comp';
            setupCompetition(state, false);
            state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `Nominations locked. Veto Competition starting!`, timestamp: Date.now(), type: 'system' });
            startLocalTimer(10, () => advanceLocalSim(state));

        } else if (state.status === 'veto_comp') {
            // Calculate Veto Winner
            let maxScore = -1;
            let winnerId = '';
            
            state.players.forEach(p => {
                if (p.status !== 'active') return;
                // Only HOH and Nominees and maybe randoms play? For simplicity all active play
                const score = p.id === user.id ? (p.votes || 0) : Math.floor(Math.random() * 50);
                if (score > maxScore) {
                    maxScore = score;
                    winnerId = p.id;
                }
                p.votes = 0;
            });

            state.vetoId = winnerId;
            state.players.forEach(p => p.isVetoHolder = p.id === winnerId);
            
            const vetoName = state.players.find(p => p.id === winnerId)?.username;
            state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `${vetoName} won the Power of Veto!`, timestamp: Date.now(), type: 'system' });

            state.status = 'veto_ceremony';
            
            // If Bot has Veto, decide usage
            if (winnerId !== user.id) {
                // Bot Logic: Use if self nominated or alliance member nominated
                const vetoAlliance = state.alliances.find(a => a.memberIds.includes(winnerId));
                let targetId = null;

                if (state.nomineeIds.includes(winnerId)) {
                    targetId = winnerId; // Save self
                } else if (vetoAlliance) {
                    const allyNominee = state.nomineeIds.find(id => vetoAlliance.memberIds.includes(id));
                    if (allyNominee) targetId = allyNominee;
                }

                if (targetId) {
                    // Use Veto
                    state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `${vetoName} used the Veto on ${state.players.find(p => p.id === targetId)?.username}.`, timestamp: Date.now(), type: 'system' });
                    state.nomineeIds = state.nomineeIds.filter(id => id !== targetId);
                    const target = state.players.find(p => p.id === targetId);
                    if (target) target.isNominated = false;

                    // HOH Renames (Bot or User)
                    if (state.hohId === user.id) {
                        // User HOH must rename - simplified: auto-pick random for now to keep flow
                        const eligible = state.players.filter(p => p.status === 'active' && !p.isHoh && !p.isNominated && p.id !== targetId && p.id !== winnerId && p.id !== state.safeId);
                        if (eligible.length > 0) {
                            const replacement = eligible[Math.floor(Math.random() * eligible.length)];
                            state.nomineeIds.push(replacement.id);
                            replacement.isNominated = true;
                            state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `You (Auto) named ${replacement.username} as replacement.`, timestamp: Date.now(), type: 'system' });
                        }
                    } else {
                        // Bot HOH Renames
                        const eligible = state.players.filter(p => p.status === 'active' && !p.isHoh && !p.isNominated && p.id !== targetId && p.id !== winnerId && p.id !== state.safeId);
                        if (eligible.length > 0) {
                            const replacement = eligible[Math.floor(Math.random() * eligible.length)];
                            state.nomineeIds.push(replacement.id);
                            replacement.isNominated = true;
                            state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `HOH named ${replacement.username} as replacement.`, timestamp: Date.now(), type: 'system' });
                        }
                    }
                } else {
                    state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `${vetoName} decided not to use the Veto.`, timestamp: Date.now(), type: 'system' });
                }
                
                state.status = 'eviction';
                state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `Eviction Vote starting!`, timestamp: Date.now(), type: 'system' });
                startLocalTimer(15, () => advanceLocalSim(state));
            } else {
                state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `You hold the Veto! Choose to use it or not.`, timestamp: Date.now(), type: 'system' });
            }

        } else if (state.status === 'eviction') {
            // Tally Votes
            const nom1 = state.players.find(p => p.id === state.nomineeIds[0]);
            const nom2 = state.players.find(p => p.id === state.nomineeIds[1]);
            const nom3 = state.nomineeIds.length > 2 ? state.players.find(p => p.id === state.nomineeIds[2]) : null;
            
            let votes1 = 0;
            let votes2 = 0;
            let votes3 = 0;

            // Bot Votes
            state.players.forEach(p => {
                if (p.status !== 'active' || p.isHoh || state.nomineeIds.includes(p.id)) return; // HOH and Noms don't vote
                
                if (p.id === user.id) {
                    if (localVote === nom1?.id) votes1++;
                    if (localVote === nom2?.id) votes2++;
                    if (localVote === nom3?.id) votes3++;
                    return;
                }

                // Bot Logic
                // Vote out non-ally or random
                const pAlliance = state.alliances.find(a => a.memberIds.includes(p.id));
                let voteForId = '';

                if (pAlliance) {
                    if (pAlliance.memberIds.includes(nom1!.id) && !pAlliance.memberIds.includes(nom2!.id)) voteForId = nom2!.id;
                    else if (!pAlliance.memberIds.includes(nom1!.id) && pAlliance.memberIds.includes(nom2!.id)) voteForId = nom1!.id;
                }
                
                if (!voteForId) {
                    const options = [nom1!.id, nom2!.id];
                    if (nom3) options.push(nom3.id);
                    voteForId = options[Math.floor(Math.random() * options.length)];
                }

                if (voteForId === nom1?.id) votes1++;
                else if (voteForId === nom2?.id) votes2++;
                else if (voteForId === nom3?.id) votes3++;
            });

            if (nom3) {
                state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `Vote Count: ${nom1?.username}: ${votes1}, ${nom2?.username}: ${votes2}, ${nom3?.username}: ${votes3}`, timestamp: Date.now(), type: 'system' });
            } else {
                state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `Vote Count: ${nom1?.username}: ${votes1}, ${nom2?.username}: ${votes2}`, timestamp: Date.now(), type: 'system' });
            }

            let evictedId = '';
            if (votes1 > votes2 && votes1 > votes3) evictedId = nom1!.id;
            else if (votes2 > votes1 && votes2 > votes3) evictedId = nom2!.id;
            else if (nom3 && votes3 > votes1 && votes3 > votes2) evictedId = nom3.id;
            else {
                // Tie breaker
                if (state.hohId === user.id) {
                    // User breaks tie (Simplified: random for now or prompt? Random for flow)
                    const options = [];
                    if (votes1 === Math.max(votes1, votes2, votes3)) options.push(nom1!.id);
                    if (votes2 === Math.max(votes1, votes2, votes3)) options.push(nom2!.id);
                    if (nom3 && votes3 === Math.max(votes1, votes2, votes3)) options.push(nom3.id);
                    evictedId = options[Math.floor(Math.random() * options.length)];
                    state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `Tie! You broke the tie and evicted ${state.players.find(p => p.id === evictedId)?.username}.`, timestamp: Date.now(), type: 'system' });
                } else {
                    // Bot HOH breaks tie
                    const options = [];
                    if (votes1 === Math.max(votes1, votes2, votes3)) options.push(nom1!.id);
                    if (votes2 === Math.max(votes1, votes2, votes3)) options.push(nom2!.id);
                    if (nom3 && votes3 === Math.max(votes1, votes2, votes3)) options.push(nom3.id);
                    evictedId = options[Math.floor(Math.random() * options.length)];
                    state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `Tie! HOH broke the tie and evicted ${state.players.find(p => p.id === evictedId)?.username}.`, timestamp: Date.now(), type: 'system' });
                }
            }

            state.evictedId = evictedId;
            state.players.forEach(p => {
                if (p.id === evictedId) p.status = 'evicted';
                p.isHoh = false;
                p.isNominated = false;
                p.isVetoHolder = false;
                p.votes = 0;
            });
            state.nomineeIds = [];

            // Check Game Over
            const remaining = state.players.filter(p => p.status === 'active');
            if (remaining.length <= 2) {
                state.status = 'results';
                state.winnerId = remaining[0].id; // Simplified: Just pick one for now or go to Jury?
                // Let's just end it here for this iteration
                state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `Game Over! ${remaining[0].username} wins!`, timestamp: Date.now(), type: 'system' });
            } else {
                // Next Round
                state.round += 1;
                state.status = 'hoh_comp';
                setupCompetition(state, true);
                setupTwist(state);
                state.chat.push({ id: Date.now().toString() + '-' + Math.random().toString(36).substring(2), senderId: 'system', senderUsername: 'SYSTEM', content: `Round ${state.round} starting! HOH Competition begins.`, timestamp: Date.now(), type: 'system' });
                startLocalTimer(10, () => advanceLocalSim(state));
            }
        }
        
        setSimState({ ...state });
    };

    const sendChat = (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim()) return;
        handleAction('SIM_CHAT', { 
            content: chatInput, 
            chatType: chatTab === 'diary' ? 'diary' : 'public' 
        });
        setChatInput('');
    };

    if (!simState) {
        return (
            <div className="flex flex-col items-center justify-center h-[85vh] text-bb-muted bg-bb-bg rounded-2xl border-4 border-bb-border shadow-[8px_8px_0_#1a1a1a]">
                <Zap className="animate-pulse mb-4 text-bb-accent" size={48} />
                <p className="font-brand uppercase tracking-widest">Connecting to House...</p>
            </div>
        );
    }

    const me = simState.players.find(p => p.id === user.id);
    const isActive = me?.status === 'active';
    const isHoh = me?.isHoh;
    const isVetoHolder = me?.isVetoHolder;
    const isNominated = me?.isNominated;

    const isEligibleForComp = () => {
        if (!isActive) return false;
        if (simState.status === 'hoh_comp') return true;
        if (simState.status === 'veto_comp') return true;
        if (simState.status === 'final_hoh_p1') return true;
        if (simState.status === 'final_hoh_p2') return user.id !== simState.finalHohP1WinnerId;
        if (simState.status === 'final_hoh_p3') return user.id === simState.finalHohP1WinnerId || user.id === simState.finalHohP2WinnerId;
        return false;
    };

    const renderCompUI = (color: string) => {
        const colorClasses = {
            yellow: {
                bg: 'bg-bb-yellow/10',
                border: 'border-bb-yellow/30',
                text: 'text-bb-yellow',
                btn: 'bg-bb-yellow hover:bg-bb-yellow/80 text-black',
                input: 'focus:border-bb-yellow',
                btnBorder: 'border-bb-yellow'
            },
            green: {
                bg: 'bg-bb-accent/10',
                border: 'border-bb-accent/30',
                text: 'text-bb-accent',
                btn: 'bg-bb-accent hover:bg-bb-accent/80 text-white',
                input: 'focus:border-bb-accent',
                btnBorder: 'border-bb-accent'
            }
        }[color as 'yellow' | 'green'] || {
            bg: 'bg-bb-muted/10',
            border: 'border-bb-muted/30',
            text: 'text-bb-muted',
            btn: 'bg-bb-muted hover:bg-bb-muted/80 text-white',
            input: 'focus:border-bb-muted',
            btnBorder: 'border-bb-muted'
        };

        return (
            <div className="space-y-6">
                {simState.compType === 'clicker' && (
                    <>
                        <p className="text-sm text-bb-muted">Click the button as many times as possible before the timer runs out!</p>
                        <button 
                            onClick={() => handleAction('HOH_CLICK')}
                            className={`mt-8 w-32 h-32 md:w-48 md:h-48 rounded-full ${colorClasses.btn} font-black text-xl md:text-2xl uppercase tracking-tighter shadow-2xl transition-all active:scale-95 border-4 md:border-8 ${colorClasses.btnBorder}`}
                        >
                            CLICK!
                        </button>
                    </>
                )}

                {simState.compType === 'trivia' && (
                    <div className="space-y-4">
                        <p className="text-lg text-white font-bold">{simState.compData?.q}</p>
                        <div className="flex flex-col gap-2 max-w-xs mx-auto">
                            <input 
                                type="text" 
                                value={compAnswer}
                                onChange={(e) => setCompAnswer(e.target.value)}
                                placeholder="Your answer..."
                                className={`bg-bb-card border border-bb-border rounded-xl px-4 py-3 text-white text-center outline-none ${colorClasses.input}`}
                            />
                            <button 
                                onClick={() => handleAction('COMP_ANSWER', { answer: compAnswer })}
                                className={`${colorClasses.btn} font-black uppercase py-3 rounded-xl transition-all`}
                            >
                                Submit
                            </button>
                        </div>
                    </div>
                )}

                {simState.compType === 'memory' && (
                    <div className="space-y-6">
                        <p className="text-sm text-bb-muted">Repeat the sequence correctly!</p>
                        <div className="flex justify-center gap-4 text-4xl">
                            {simState.compData?.sequence.map((icon: string, i: number) => (
                                <div key={i} className="w-16 h-16 flex items-center justify-center bg-bb-card rounded-xl border border-bb-border">
                                    {icon}
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-col gap-4">
                            <div className="flex justify-center gap-2 h-12">
                                {memorySequence.map((icon, i) => (
                                    <span key={i} className="text-2xl">{icon}</span>
                                ))}
                            </div>
                            <div className="flex justify-center gap-2">
                                {['🍎', '🍌', '🍒', '🍇', '🍋', '🍉'].map(icon => (
                                    <button 
                                        key={icon}
                                        onClick={() => setMemorySequence(prev => [...prev, icon].slice(-4))}
                                        className="w-12 h-12 bg-bb-card hover:bg-bb-card/80 rounded-lg text-2xl flex items-center justify-center border border-bb-border"
                                    >
                                        {icon}
                                    </button>
                                ))}
                            </div>
                            <button 
                                onClick={() => handleAction('MEMORY_ANSWER', { sequence: memorySequence })}
                                className={`${colorClasses.btn} font-black uppercase py-3 rounded-xl transition-all max-w-xs mx-auto w-full`}
                            >
                                Submit Sequence
                            </button>
                        </div>
                    </div>
                )}

                {simState.compType === 'reaction' && (
                    <>
                        <p className="text-sm text-bb-muted">A random signal will appear. Be the first to click it to win!</p>
                        <div className="mt-8 flex justify-center">
                            <button 
                                onClick={() => handleAction('VETO_CLICK')}
                                className={`w-32 h-32 md:w-48 md:h-48 rounded-full ${colorClasses.btn} font-black text-xl md:text-2xl uppercase tracking-tighter shadow-2xl transition-all active:scale-95 border-4 md:border-8 ${colorClasses.btnBorder} flex items-center justify-center`}
                            >
                                <VetoIcon size={48} className="drop-shadow-lg" />
                            </button>
                        </div>
                    </>
                )}

                {simState.compType === 'math' && (
                    <div className="space-y-4">
                        <p className="text-sm text-bb-muted">Solve the equation as fast as possible!</p>
                        <p className="text-3xl text-white font-brand">{simState.compData?.q}</p>
                        <div className="flex flex-col gap-2 max-w-xs mx-auto">
                            <input 
                                type="number" 
                                value={compAnswer}
                                onChange={(e) => setCompAnswer(e.target.value)}
                                placeholder="Answer..."
                                className={`bg-bb-card border border-bb-border rounded-xl px-4 py-3 text-white text-center outline-none ${colorClasses.input}`}
                            />
                            <button 
                                onClick={() => handleAction('COMP_ANSWER', { answer: compAnswer })}
                                className={`${colorClasses.btn} font-black uppercase py-3 rounded-xl transition-all`}
                            >
                                Submit
                            </button>
                        </div>
                    </div>
                )}

                {simState.compType === 'scramble' && (
                    <div className="space-y-4">
                        <p className="text-sm text-bb-muted">Unscramble the word!</p>
                        <p className="text-3xl text-white font-brand tracking-widest">{simState.compData?.scrambled}</p>
                        <div className="flex flex-col gap-2 max-w-xs mx-auto">
                            <input 
                                type="text" 
                                value={compAnswer}
                                onChange={(e) => setCompAnswer(e.target.value)}
                                placeholder="Your answer..."
                                className={`bg-bb-card border border-bb-border rounded-xl px-4 py-3 text-white text-center outline-none uppercase ${colorClasses.input}`}
                            />
                            <button 
                                onClick={() => handleAction('COMP_ANSWER', { answer: compAnswer })}
                                className={`${colorClasses.btn} font-black uppercase py-3 rounded-xl transition-all`}
                            >
                                Submit
                            </button>
                        </div>
                    </div>
                )}

                {simState.compType === 'luck' && (
                    <div className="space-y-4">
                        <p className="text-sm text-bb-muted">Pick the correct box to win!</p>
                        <div className="flex justify-center gap-4 mt-8">
                            {[0, 1, 2].map((i) => (
                                <button 
                                    key={i}
                                    onClick={() => handleAction('LUCK_CLICK', { boxIndex: i })}
                                    className={`w-24 h-24 md:w-32 md:h-32 rounded-xl bg-bb-card ${colorClasses.btn} font-black text-4xl shadow-2xl transition-all active:scale-95 border-4 ${colorClasses.btnBorder} flex items-center justify-center`}
                                >
                                    ?
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="flex flex-col h-[85vh] bg-bb-bg overflow-hidden w-full rounded-2xl border-4 border-bb-border shadow-[8px_8px_0_#1a1a1a]">
            {/* Header */}
            <div className="bg-bb-card p-3 border-b border-bb-border flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3">
                    <div className="bg-bb-accent/20 p-1.5 rounded-lg">
                        <Users className="text-bb-accent" size={18} />
                    </div>
                    <div>
                        <h3 className="text-white font-brand text-lg uppercase tracking-wider leading-none">Big Brother: Powerplay</h3>
                        <p className="text-[9px] text-bb-muted font-bold uppercase tracking-widest mt-1">
                            {simState.status.replace('_', ' ')} • Round {simState.round}
                        </p>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    {simState.timer && (
                        <div className="flex items-center gap-2 bg-bb-muted px-2.5 py-1 rounded-full border border-bb-border">
                            <Timer size={12} className="text-bb-yellow" />
                            <span className="text-[10px] font-mono text-white">{simState.timer}s</span>
                        </div>
                    )}
                    <button onClick={onClose} className="p-1.5 text-bb-muted hover:text-white transition-colors">
                        <XCircle size={20} />
                    </button>
                </div>
            </div>

            {/* Error Toast */}
            {error && (
                <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-bb-red text-white px-4 py-1.5 rounded-full shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
                    <AlertTriangle size={14} />
                    <span className="text-[10px] font-bold uppercase">{error}</span>
                </div>
            )}

            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                {/* Left: Memory Wall (Players) */}
                <div className="w-full lg:w-56 border-b lg:border-b-0 lg:border-r border-bb-border bg-bb-card/30 overflow-x-auto lg:overflow-y-auto p-3 flex lg:flex-col gap-2 shrink-0">
                    <h4 className="hidden lg:block text-[9px] font-black text-bb-muted uppercase tracking-widest mb-2">Memory Wall</h4>
                    {simState.players.map(p => (
                        <div 
                            key={p.id} 
                            className={`flex items-center gap-2 p-1.5 rounded-lg border transition-all shrink-0 lg:shrink-1 min-w-[120px] lg:min-w-0 ${
                                p.status === 'evicted' ? 'opacity-40 grayscale bg-bb-bg border-bb-border' : 
                                p.id === user.id ? 'bg-bb-accent/10 border-bb-accent/30 ring-1 ring-bb-accent/20' : 'bg-bb-card/40 border-bb-border/50'
                            }`}
                        >
                            <div className="relative shrink-0">
                                <AvatarDisplay user={p} className="w-8 h-8 rounded-md" />
                                {p.isHoh && (
                                    <div className="absolute -top-1 -right-1 bg-bb-card/80 p-0.5 rounded-full border border-bb-border shadow-sm">
                                        <HohIcon size={8} />
                                    </div>
                                )}
                                {p.isVetoHolder && (
                                    <div className="absolute -bottom-1 -right-1 bg-bb-card/80 p-0.5 rounded-full border border-bb-border shadow-sm">
                                        <VetoIcon size={10} />
                                    </div>
                                )}
                                {p.isNominated && (
                                    <div className="absolute inset-0 border border-bb-red rounded-md animate-pulse"></div>
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[10px] font-bold text-white truncate leading-tight">{p.username}</p>
                                <p className={`text-[8px] font-bold uppercase ${p.status === 'evicted' ? 'text-bb-red' : p.isNominated ? 'text-bb-red/80' : 'text-bb-muted'}`}>
                                    {p.status === 'evicted' ? 'Evicted' : p.isNominated ? 'Nominated' : 'Active'}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Middle: Game Action Area */}
                <div className="flex-1 flex flex-col bg-bb-bg/50 relative overflow-y-auto border-r border-bb-border">
                    {/* Main Tabs */}
                    <div className="flex border-b border-bb-border shrink-0 bg-bb-card/30">
                        {['house', 'alliances', 'profile'].map((tab) => (
                            <button 
                                key={tab}
                                onClick={() => setMainTab(tab as any)}
                                className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 ${
                                    mainTab === tab ? 'text-bb-accent border-bb-accent bg-bb-accent/5' : 'text-bb-muted border-transparent hover:text-white'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-bb-accent rounded-full blur-[100px]"></div>
                    </div>

                    <div className="relative z-10 p-4 lg:p-6 flex-1 flex flex-col">
                        {mainTab === 'house' && (
                            <>
                                {simState.status === 'lobby' && (
                            <div className="text-center space-y-6">
                                <div className="bg-bb-card p-6 md:p-8 rounded-3xl border border-bb-border shadow-xl">
                                    <Users className="mx-auto text-bb-accent mb-4 w-12 h-12 md:w-16 md:h-16" />
                                    <h2 className="text-2xl md:text-3xl font-brand text-white uppercase mb-2">The Living Room</h2>
                                    <p className="text-sm text-bb-muted mb-8">Waiting for houseguests to arrive. At least 3 players needed to start.</p>
                                    
                                    <div className="flex justify-center gap-4">
                                        <div className="px-6 py-3 bg-bb-muted rounded-xl border border-bb-border">
                                            <span className="text-2xl font-brand text-white">{simState.players.length}</span>
                                            <span className="text-[10px] block text-bb-muted font-bold uppercase">Players</span>
                                        </div>
                                    </div>

                                    {simState.players.length >= 1 && (
                                        <button 
                                            onClick={() => handleAction('START_GAME')}
                                            className="mt-8 w-full py-4 bg-bb-accent hover:bg-bb-accent/80 text-white rounded-xl font-black uppercase tracking-widest transition-all shadow-lg shadow-bb-accent/20 flex items-center justify-center gap-2"
                                        >
                                            <Play size={20} fill="currentColor" /> Start Simulation
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {simState.status === 'hoh_comp' && (
                            <div className="text-center space-y-8">
                                <div className="bg-bb-card/80 p-6 md:p-8 rounded-3xl border border-bb-border">
                                    <HohIcon className="mx-auto mb-4 animate-bounce w-12 h-12 md:w-16 md:h-16" />
                                    <h2 className="text-2xl md:text-3xl font-brand text-white uppercase mb-2">HOH Competition</h2>
                                    
                                    {isEligibleForComp() ? renderCompUI('yellow') : (
                                        <div className="mt-8 p-6 bg-bb-card rounded-xl border border-bb-border">
                                            <p className="text-bb-muted font-bold uppercase tracking-widest">You are watching from the sidelines...</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {simState.status === 'final_hoh_p1' && (
                            <div className="text-center space-y-8">
                                <div className="bg-bb-card/80 p-6 md:p-8 rounded-3xl border border-bb-border">
                                    <HohIcon className="mx-auto mb-4 animate-bounce w-12 h-12 md:w-16 md:h-16" />
                                    <h2 className="text-2xl md:text-3xl font-brand text-white uppercase mb-2">Final HOH: Part 1</h2>
                                    <p className="text-sm text-bb-muted mb-4">All 3 houseguests compete. Winner advances to Part 3!</p>
                                    
                                    {isEligibleForComp() ? renderCompUI('yellow') : (
                                        <div className="mt-8 p-6 bg-bb-card rounded-xl border border-bb-border">
                                            <p className="text-bb-muted font-bold uppercase tracking-widest">You are watching from the sidelines...</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {simState.status === 'final_hoh_p2' && (
                            <div className="text-center space-y-8">
                                <div className="bg-bb-card/80 p-6 md:p-8 rounded-3xl border border-bb-border">
                                    <HohIcon className="mx-auto mb-4 animate-bounce w-12 h-12 md:w-16 md:h-16" />
                                    <h2 className="text-2xl md:text-3xl font-brand text-white uppercase mb-2">Final HOH: Part 2</h2>
                                    <p className="text-sm text-bb-muted mb-4">Losers of Part 1 compete. Winner advances to Part 3!</p>
                                    
                                    {isEligibleForComp() ? renderCompUI('yellow') : (
                                        <div className="mt-8 p-6 bg-bb-card rounded-xl border border-bb-border">
                                            <p className="text-bb-muted font-bold uppercase tracking-widest">
                                                {user.id === simState.finalHohP1WinnerId ? "You won Part 1! You are waiting for Part 3." : "You are watching from the sidelines..."}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {simState.status === 'final_hoh_p3' && (
                            <div className="text-center space-y-8">
                                <div className="bg-bb-card/80 p-6 md:p-8 rounded-3xl border border-bb-border">
                                    <HohIcon className="mx-auto mb-4 animate-bounce w-12 h-12 md:w-16 md:h-16" />
                                    <h2 className="text-2xl md:text-3xl font-brand text-white uppercase mb-2">Final HOH: Part 3</h2>
                                    <p className="text-sm text-bb-muted mb-4">Winner of Part 1 vs Winner of Part 2!</p>
                                    
                                    {isEligibleForComp() ? renderCompUI('yellow') : (
                                        <div className="mt-8 p-6 bg-bb-card rounded-xl border border-bb-border">
                                            <p className="text-bb-muted font-bold uppercase tracking-widest">
                                                {user.id !== simState.finalHohP1WinnerId && user.id !== simState.finalHohP2WinnerId ? "You lost Part 2. You are watching the finale." : "You are watching from the sidelines..."}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {simState.status === 'final_eviction' && (
                            <div className="text-center space-y-8">
                                <div className="bg-bb-red/10 p-6 md:p-8 rounded-3xl border border-bb-red/30">
                                    <UserMinus className="mx-auto text-bb-red mb-4 w-12 h-12 md:w-16 md:h-16" />
                                    <h2 className="text-2xl md:text-3xl font-brand text-white uppercase mb-2">Final Eviction</h2>
                                    
                                    {isHoh ? (
                                        <div className="space-y-6 mt-8">
                                            <p className="text-bb-muted">You are the Final HOH. You must evict one person and take the other to the Final 2!</p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {simState.players.filter(p => p.status === 'active' && p.id !== user.id).map(p => (
                                                    <button 
                                                        key={p.id}
                                                        onClick={() => handleAction('FINAL_EVICTION', { targetId: p.id })}
                                                        className="p-6 bg-bb-card border border-bb-border hover:border-bb-red rounded-2xl transition-all flex flex-col items-center gap-3"
                                                    >
                                                        <AvatarDisplay user={p} className="w-20 h-20 rounded-xl" />
                                                        <span className="font-black uppercase tracking-widest text-sm text-white">Evict {p.username}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mt-8">
                                            <p className="text-bb-muted">Waiting for the Final HOH to make their decision...</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {simState.status === 'jury_vote' && (
                            <div className="text-center space-y-8">
                                <div className="bg-bb-accent/10 p-6 md:p-8 rounded-3xl border border-bb-accent/30">
                                    <Trophy className="mx-auto text-bb-accent mb-4 w-12 h-12 md:w-16 md:h-16" />
                                    <h2 className="text-2xl md:text-3xl font-brand text-white uppercase mb-2">Jury Deliberation</h2>
                                    
                                    {me?.status === 'evicted' ? (
                                        <div className="space-y-6 mt-8">
                                            <p className="text-bb-muted">As a member of the Jury, cast your vote for the winner of Big Brother!</p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {simState.players.filter(p => p.status === 'active').map(p => {
                                                    const hasVoted = simState.juryVotes?.[user.id] === p.id;
                                                    return (
                                                        <button 
                                                            key={p.id}
                                                            onClick={() => handleAction('CAST_JURY_VOTE', { targetId: p.id })}
                                                            className={`p-6 border rounded-2xl transition-all flex flex-col items-center gap-3 ${
                                                                hasVoted ? 'bg-bb-accent border-bb-accent/40 text-white' : 'bg-bb-card border-bb-border text-bb-muted hover:border-bb-accent'
                                                            }`}
                                                        >
                                                            <AvatarDisplay user={p} className="w-20 h-20 rounded-xl" />
                                                            <span className="font-black uppercase tracking-widest text-sm">Vote for {p.username}</span>
                                                            {hasVoted && <CheckCircle2 size={20} />}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mt-8">
                                            <p className="text-bb-muted">The Jury is voting for the winner...</p>
                                            <div className="mt-8 flex justify-center gap-8">
                                                {simState.players.filter(p => p.status === 'active').map(p => (
                                                    <div key={p.id} className="text-center">
                                                        <AvatarDisplay user={p} className="w-24 h-24 rounded-2xl border-2 border-bb-border mb-2" />
                                                        <p className="text-white font-bold uppercase text-xs">{p.username}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {simState.status === 'nominations' && (
                            <div className="text-center space-y-8">
                                <div className="bg-bb-red/10 p-6 md:p-8 rounded-3xl border border-bb-red/30">
                                    <UserMinus className="mx-auto text-bb-red mb-4 w-12 h-12 md:w-16 md:h-16" />
                                    <h2 className="text-2xl md:text-3xl font-brand text-white uppercase mb-2">Nominations</h2>
                                    
                                    {isHoh ? (
                                        <div className="space-y-4 mt-8">
                                            <p className="text-sm text-bb-muted mb-4">You are the HOH. Select {simState.twist === 'americas_nominee' ? '3' : '2'} houseguests to put on the block.</p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {simState.players.filter(p => p.id !== user.id && p.status === 'active' && p.id !== simState.safeId).map(p => {
                                                    const isSelected = simState.nomineeIds.includes(p.id);
                                                    return (
                                                        <button 
                                                            key={p.id}
                                                            onClick={() => handleAction('TOGGLE_NOMINEE', { targetId: p.id })}
                                                            className={`p-4 rounded-xl border transition-all flex items-center gap-3 ${
                                                                isSelected ? 'bg-bb-red border-bb-red/40 text-white' : 'bg-bb-card border-bb-border text-bb-muted hover:border-bb-red'
                                                            }`}
                                                        >
                                                            <AvatarDisplay user={p} className="w-8 h-8 rounded-lg" />
                                                            <span className="font-bold text-sm truncate">{p.username}</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            {simState.nomineeIds.length === (simState.twist === 'americas_nominee' ? 3 : 2) && (
                                                <button 
                                                    onClick={() => handleAction('CONFIRM_NOMINATIONS')}
                                                    className="w-full py-4 bg-bb-red hover:bg-bb-red/80 text-white rounded-xl font-black uppercase tracking-widest transition-all mt-4"
                                                >
                                                    Lock Nominations
                                                </button>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="mt-8">
                                            <p className="text-bb-muted">Waiting for the HOH to make their nominations...</p>
                                            <div className="mt-6 flex justify-center gap-4">
                                                {simState.nomineeIds.map(id => {
                                                    const p = simState.players.find(pl => pl.id === id);
                                                    return (
                                                        <div key={id} className="bg-bb-red/20 border border-bb-red/50 p-4 rounded-xl animate-pulse">
                                                            <AvatarDisplay user={p || {}} className="w-16 h-16 rounded-lg mx-auto mb-2" />
                                                            <p className="text-white font-bold text-xs uppercase">{p?.username}</p>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {simState.status === 'veto_comp' && (
                            <div className="text-center space-y-8">
                                <div className="bg-bb-accent/10 p-6 md:p-8 rounded-3xl border border-bb-accent/30">
                                    <VetoIcon size={64} className="mx-auto mb-4 animate-pulse drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
                                    <h2 className="text-2xl md:text-3xl font-brand text-white uppercase mb-2">Veto Competition</h2>
                                    
                                    {isEligibleForComp() ? renderCompUI('green') : (
                                        <div className="mt-8 p-6 bg-bb-card rounded-xl border border-bb-border">
                                            <p className="text-bb-muted font-bold uppercase tracking-widest">You are watching from the sidelines...</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {simState.status === 'veto_ceremony' && (
                            <div className="text-center space-y-8">
                                <div className="bg-bb-accent/10 p-8 rounded-3xl border border-bb-accent/30">
                                    <VetoIcon size={80} className="mx-auto mb-4 drop-shadow-[0_0_20px_rgba(16,185,129,0.5)]" />
                                    <h2 className="text-3xl font-brand text-white uppercase mb-2">Veto Ceremony</h2>
                                    
                                    {isVetoHolder ? (
                                        <div className="space-y-6 mt-8">
                                            <p className="text-bb-muted">You hold the Power of Veto. Will you use it to save a nominee?</p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {simState.nomineeIds.map(id => {
                                                    const p = simState.players.find(pl => pl.id === id);
                                                    return (
                                                        <button 
                                                            key={id}
                                                            onClick={() => handleAction('USE_VETO', { targetId: id })}
                                                            className="p-4 bg-bb-accent hover:bg-bb-accent/80 text-white rounded-xl font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-3"
                                                        >
                                                            Use on {p?.username}
                                                        </button>
                                                    );
                                                })}
                                                <button 
                                                    onClick={() => handleAction('DONT_USE_VETO')}
                                                    className="p-4 bg-bb-card hover:bg-bb-card/80 text-bb-muted rounded-xl font-bold uppercase tracking-widest transition-all"
                                                >
                                                    Do Not Use Veto
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mt-8">
                                            <p className="text-bb-muted">Waiting for the Veto holder to decide...</p>
                                            <div className="mt-6 flex justify-center gap-4">
                                                {simState.nomineeIds.map(id => {
                                                    const p = simState.players.find(pl => pl.id === id);
                                                    return (
                                                        <div key={id} className="bg-bb-red/20 border border-bb-red/50 p-4 rounded-xl">
                                                            <AvatarDisplay user={p || {}} className="w-16 h-16 rounded-lg mx-auto mb-2" />
                                                            <p className="text-white font-bold text-xs uppercase">{p?.username}</p>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {simState.status === 'eviction' && (
                            <div className="text-center space-y-8">
                                <div className="bg-bb-red/10 p-6 md:p-8 rounded-3xl border border-bb-red/30">
                                    <UserMinus className="mx-auto text-bb-red mb-4 w-12 h-12 md:w-16 md:h-16" />
                                    <h2 className="text-2xl md:text-3xl font-brand text-white uppercase mb-2">Eviction Night</h2>
                                    
                                    {isActive && !isHoh && !isNominated ? (
                                        <div className="space-y-6 mt-8">
                                            <p className="text-sm text-bb-muted">Cast your vote to evict one of the nominees.</p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {simState.nomineeIds.map(id => {
                                                    const p = simState.players.find(pl => pl.id === id);
                                                    const isSelected = localVote === id;
                                                    return (
                                                        <button 
                                                            key={id}
                                                            onClick={() => {
                                                                setLocalVote(id);
                                                                handleAction('CAST_VOTE', { targetId: id });
                                                            }}
                                                            className={`p-4 md:p-6 rounded-2xl border transition-all flex flex-col items-center gap-3 ${
                                                                isSelected ? 'bg-bb-red border-bb-red/40 text-white shadow-lg shadow-bb-red/50' : 'bg-bb-card border-bb-border text-bb-muted hover:border-bb-red'
                                                            }`}
                                                        >
                                                            <AvatarDisplay user={p || {}} className="w-16 h-16 md:w-20 md:h-20 rounded-xl" />
                                                            <span className="font-black uppercase tracking-widest text-xs md:text-sm">Evict {p?.username}</span>
                                                            {isSelected && <CheckCircle2 className="text-white w-5 h-5 md:w-6 md:h-6" />}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mt-8">
                                            <p className="text-bb-muted">
                                                {isHoh ? "As HOH, you only vote in the event of a tie." : 
                                                 isNominated ? "You are on the block. Good luck." : 
                                                 "Waiting for houseguests to cast their votes..."}
                                            </p>
                                            <div className="mt-8 grid grid-cols-2 gap-4 opacity-50">
                                                {simState.nomineeIds.map(id => {
                                                    const p = simState.players.find(pl => pl.id === id);
                                                    return (
                                                        <div key={id} className="bg-bb-card border border-bb-border p-4 rounded-xl">
                                                            <AvatarDisplay user={p || {}} className="w-12 h-12 rounded-lg mx-auto mb-2" />
                                                            <p className="text-white font-bold text-xs uppercase">{p?.username}</p>
                                                            <div className="mt-2 h-1 bg-bb-bg rounded-full overflow-hidden">
                                                                <div className="h-full bg-bb-red" style={{ width: `${(p?.votes || 0) * 20}%` }}></div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {simState.status === 'results' && (
                            <div className="text-center space-y-6 flex-1 flex flex-col justify-center">
                                <div className="bg-bb-accent/10 p-6 rounded-3xl border border-bb-accent/30">
                                    {simState.winnerId ? (
                                        <>
                                            <Trophy className="mx-auto text-bb-yellow mb-4 animate-bounce" size={64} />
                                            <h2 className="text-3xl font-brand text-white uppercase mb-2">We Have a Winner!</h2>
                                            <div className="mt-6">
                                                <AvatarDisplay 
                                                    user={simState.players.find(p => p.id === simState.winnerId) || {}} 
                                                    className="w-24 h-24 rounded-2xl mx-auto border-4 border-bb-yellow shadow-2xl mb-4" 
                                                />
                                                <p className="text-xl font-brand text-white uppercase">
                                                    {simState.players.find(p => p.id === simState.winnerId)?.username}
                                                </p>
                                                <p className="text-bb-muted font-bold uppercase tracking-widest mt-1 text-[10px]">The Last Houseguest Standing</p>
                                            </div>

                                            {simState.juryVotes && Object.keys(simState.juryVotes).length > 0 && (
                                                <div className="mt-6 border-t border-bb-border pt-6">
                                                    <h3 className="text-xs font-brand text-white uppercase mb-3">The Jury's Verdict</h3>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                        {simState.players.filter(p => p.status === 'evicted' && simState.juryVotes?.[p.id]).map(juror => {
                                                            const votedForId = simState.juryVotes?.[juror.id];
                                                            const votedFor = simState.players.find(p => p.id === votedForId);
                                                            return (
                                                                <div key={juror.id} className="flex items-center gap-2 bg-bb-card/50 p-2 rounded-lg border border-bb-border">
                                                                    <AvatarDisplay user={juror} className="w-8 h-8 rounded-md" />
                                                                    <div className="text-left">
                                                                        <p className="text-bb-muted text-[8px] uppercase font-bold">{juror.username} voted for</p>
                                                                        <p className="text-white text-[10px] font-bold uppercase">{votedFor?.username}</p>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            <UserMinus className="mx-auto text-bb-red mb-4" size={48} />
                                            <h2 className="text-2xl font-brand text-white uppercase mb-2">Eviction Result</h2>
                                            <div className="mt-6">
                                                <AvatarDisplay 
                                                    user={simState.players.find(p => p.id === simState.evictedId) || {}} 
                                                    className="w-24 h-24 rounded-2xl mx-auto border-4 border-bb-red grayscale mb-4" 
                                                />
                                                <p className="text-xl font-brand text-white uppercase">
                                                    {simState.players.find(p => p.id === simState.evictedId)?.username}
                                                </p>
                                                <p className="text-bb-red font-bold uppercase tracking-widest mt-1 text-[10px]">Has Been Evicted</p>
                                            </div>
                                        </>
                                    )}
                                    
                                    <button 
                                        onClick={() => handleAction('RESET_GAME')}
                                        className="mt-8 px-6 py-2.5 bg-bb-card hover:bg-bb-card/80 text-white rounded-xl font-black uppercase tracking-widest transition-all text-xs"
                                    >
                                        Return to Lobby
                                    </button>
                                </div>
                            </div>
                        )}
                            </>
                        )}

                        {mainTab === 'alliances' && (
                            <div className="space-y-6">
                                <div className="bg-bb-card/50 p-6 rounded-2xl border border-bb-border">
                                    <h2 className="text-xl font-brand text-white uppercase mb-4">Form an Alliance</h2>
                                    <div className="flex gap-2">
                                        <input 
                                            type="text"
                                            value={newAllianceName}
                                            onChange={(e) => setNewAllianceName(e.target.value)}
                                            placeholder="Alliance Name..."
                                            className="flex-1 bg-bb-bg border border-bb-border rounded-xl px-4 py-2 text-sm text-white outline-none focus:border-bb-accent"
                                        />
                                        <button 
                                            onClick={() => {
                                                if (!newAllianceName.trim()) return;
                                                handleAction('CREATE_ALLIANCE', { name: newAllianceName });
                                                setNewAllianceName('');
                                            }}
                                            className="px-6 py-2 bg-bb-accent hover:bg-bb-accent/80 text-white rounded-xl font-bold uppercase text-xs transition-all"
                                        >
                                            Create
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {simState.alliances.map(alliance => (
                                        <div key={alliance.id} className="bg-bb-card/50 p-4 rounded-2xl border border-bb-border border-l-4" style={{ borderLeftColor: alliance.color }}>
                                            <h3 className="text-white font-bold uppercase text-sm mb-3">{alliance.name}</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {alliance.memberIds.map(id => {
                                                    const p = simState.players.find(pl => pl.id === id);
                                                    return (
                                                        <div key={id} className="flex items-center gap-1.5 bg-bb-card px-2 py-1 rounded-md border border-bb-border">
                                                            <AvatarDisplay user={p || {}} className="w-4 h-4 rounded-sm" />
                                                            <span className="text-[10px] text-white font-bold">{p?.username}</span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                    {simState.alliances.length === 0 && (
                                        <div className="col-span-full text-center py-12 text-bb-muted italic">
                                            No alliances have been formed yet.
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {mainTab === 'profile' && (
                            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                                <div className="bg-bb-card/50 p-8 rounded-3xl border border-bb-border max-w-sm w-full">
                                    <AvatarDisplay user={user} className="w-24 h-24 rounded-2xl mx-auto border-4 border-bb-accent shadow-xl mb-4" />
                                    <h2 className="text-2xl font-brand text-white uppercase">{user.username}</h2>
                                    <p className="text-xs text-bb-muted font-bold uppercase tracking-widest mt-1">Houseguest Profile</p>
                                    
                                    <div className="mt-8 grid grid-cols-2 gap-4">
                                        <div className="bg-bb-card border border-bb-border p-3 rounded-xl">
                                            <p className="text-[10px] text-bb-muted font-bold uppercase mb-1">Status</p>
                                            <p className="text-sm text-white font-black uppercase">{me?.status}</p>
                                        </div>
                                        <div className="bg-bb-card border border-bb-border p-3 rounded-xl">
                                            <p className="text-[10px] text-bb-muted font-bold uppercase mb-1">Role</p>
                                            <p className="text-sm text-white font-black uppercase">{me?.isHoh ? 'HOH' : me?.isNominated ? 'Nominee' : 'HG'}</p>
                                        </div>
                                    </div>

                                    <div className="mt-6 p-4 bg-bb-accent/5 border border-bb-accent/20 rounded-2xl text-left">
                                        <p className="text-[10px] text-bb-accent font-bold uppercase mb-2">My Alliances</p>
                                        <div className="space-y-2">
                                            {simState.alliances.filter(a => a.memberIds.includes(user.id)).map(a => (
                                                <div key={a.id} className="text-xs text-white font-bold flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: a.color }}></div>
                                                    {a.name}
                                                </div>
                                            ))}
                                            {simState.alliances.filter(a => a.memberIds.includes(user.id)).length === 0 && (
                                                <p className="text-[10px] text-bb-muted italic">No alliances yet.</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Chat Area */}
                <div className="w-full lg:w-80 h-48 lg:h-auto flex flex-col bg-bb-card/40 shrink-0 border-t lg:border-t-0 border-bb-border">
                    {/* Chat Tabs */}
                    <div className="flex border-b border-bb-border shrink-0">
                        <button 
                            onClick={() => setChatTab('public')}
                            className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 ${
                                chatTab === 'public' ? 'text-bb-accent border-bb-accent bg-bb-accent/5' : 'text-bb-muted border-transparent hover:text-white'
                            }`}
                        >
                            Public Chat
                        </button>
                        <button 
                            onClick={() => setChatTab('diary')}
                            className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 flex items-center justify-center gap-2 ${
                                chatTab === 'diary' ? 'text-bb-accent border-bb-accent bg-bb-accent/5' : 'text-bb-muted border-transparent hover:text-white'
                            }`}
                        >
                            <Lock size={10} /> Diary Room
                        </button>
                    </div>

                    {/* Chat Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-hide">
                        {simState.chat.filter(msg => {
                            if (chatTab === 'diary') return msg.type === 'diary' && (msg.senderId === user.id || msg.targetId === user.id);
                            return msg.type !== 'diary';
                        }).map(msg => (
                            <div key={msg.id} className={`flex flex-col ${msg.senderId === user.id ? 'items-end' : 'items-start'}`}>
                                {msg.type === 'system' ? (
                                    <div className="w-full text-center py-2">
                                        <p className="text-[9px] text-bb-muted font-bold uppercase tracking-widest bg-bb-card/50 py-1 px-3 rounded-full inline-block">
                                            {msg.content}
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex items-center gap-1.5 mb-1">
                                            <span className={`text-[9px] font-black uppercase tracking-tighter ${msg.senderId === user.id ? 'text-bb-accent' : 'text-bb-muted'}`}>
                                                {msg.senderUsername}
                                            </span>
                                            <span className="text-[8px] text-bb-muted/60 font-mono">
                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <div className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs ${
                                            msg.senderId === user.id 
                                                ? 'bg-bb-accent text-white rounded-tr-none shadow-md shadow-bb-accent/20' 
                                                : 'bg-bb-card text-white rounded-tl-none border border-bb-border'
                                        }`}>
                                            {msg.content}
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                        <div ref={chatEndRef} />
                    </div>

                    {/* Chat Input */}
                    <form onSubmit={sendChat} className="p-3 border-t border-bb-border bg-bb-card/50 shrink-0">
                        <div className="relative">
                            <input 
                                type="text"
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                placeholder={chatTab === 'diary' ? "Write a confessional..." : "Say something to the house..."}
                                className="w-full bg-bb-bg border border-bb-border rounded-xl pl-4 pr-10 py-2.5 text-xs text-white outline-none focus:border-bb-accent/50 transition-all placeholder:text-bb-muted"
                            />
                            <button 
                                type="submit"
                                className="absolute right-1.5 top-1.5 p-1.5 text-bb-accent hover:text-bb-accent/80 transition-colors"
                            >
                                <Send size={16} />
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default VirtualBigBrother;
