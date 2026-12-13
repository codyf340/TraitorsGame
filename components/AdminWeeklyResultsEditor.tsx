import React, { useState } from 'react';
import { GameState, Houseguest, UserProfile, HistoryEntry, WeeklyPrediction } from '../types';
import { SCORING } from '../constants';
import { Save, History, AlertTriangle, CheckCircle2, XCircle, Edit, Search } from 'lucide-react';
import { recalculateUserPoints } from '../pointsHelper';

interface Props {
    gameState: GameState;
    users: UserProfile[];
    onPatchState: (updates: Partial<GameState>) => void;
    onAwardPoints: (updates: Record<string, { amount: number, reason: string, week?: number }[]>) => void;
    onNotification: (message: string, type: 'success' | 'error') => void;
    onUpdateUser?: (userId: string, updates: Partial<UserProfile>) => void;
}

export const AdminWeeklyResultsEditor: React.FC<Props> = ({ gameState, users, onPatchState, onAwardPoints, onNotification, onUpdateUser }) => {
    const [selectedWeek, setSelectedWeek] = useState<number>(gameState.currentWeek);
    const [selectedPart, setSelectedPart] = useState<number>(gameState.currentPart);
    const [editingResults, setEditingResults] = useState<Partial<HistoryEntry> | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const houseguests = gameState.houseguests;

    const getWeekResults = (week: number, part: number): Partial<HistoryEntry> => {
        if (week === gameState.currentWeek) {
            const current: any = {
                week,
                part,
                ...gameState.weekResults
            };
            if (part === 2) {
                return {
                    ...current,
                    hohId: current.hoh2Id || current.hohId,
                    hoh2Id: current.hoh2Id || current.hohId,
                    vetoId: current.veto2Id || current.vetoId,
                    veto2Id: current.veto2Id || current.vetoId,
                    evictedId: current.evicted2Id || current.evictedId,
                    evicted2Id: current.evicted2Id || current.evictedId,
                    renomId: current.renom2Id || current.renomId,
                    renom2Id: current.renom2Id || current.renomId,
                    nominee1Id: current.nominee4Id || current.nominee1Id,
                    nominee2Id: current.nominee5Id || current.nominee2Id,
                    nominee4Id: current.nominee4Id || current.nominee1Id,
                    nominee5Id: current.nominee5Id || current.nominee2Id,
                };
            }
            return current;
        }
        const historical = (gameState.history || []).find(h => h.week === week && (h.part === part || (part === 1 && !h.part)));
        if (historical) {
            if (part === 2) {
                return {
                    ...historical,
                    week,
                    part: 2,
                    hohId: historical.hoh2Id || historical.hohId,
                    hoh2Id: historical.hoh2Id || historical.hohId,
                    vetoId: historical.veto2Id || historical.vetoId,
                    veto2Id: historical.veto2Id || historical.vetoId,
                    evictedId: historical.evicted2Id || historical.evictedId,
                    evicted2Id: historical.evicted2Id || historical.evictedId,
                    renomId: historical.renom2Id || historical.renomId,
                    renom2Id: historical.renom2Id || historical.renomId,
                    nominee1Id: historical.nominee4Id || historical.nominee1Id,
                    nominee2Id: historical.nominee5Id || historical.nominee2Id,
                    nominee4Id: historical.nominee4Id || historical.nominee1Id,
                    nominee5Id: historical.nominee5Id || historical.nominee2Id,
                };
            }
            return historical;
        }
        return { week, part };
    };

    const handleLoadResults = () => {
        const results = getWeekResults(selectedWeek, selectedPart);
        setEditingResults({ ...results });
    };

    const awardPoints = (eventKey: string, label: string, winnerId: string, isRemoval: boolean = false, week: number, part: number, accumulatedUpdates?: Record<string, { amount: number, reason: string, week?: number }[]>) => {
        if (!onAwardPoints || !users || !winnerId || eventKey === 'replacement' || eventKey === 'replacement2' || eventKey === 'vetoSaved' || eventKey === 'vetoSaved2') return;

        const updates = accumulatedUpdates || {};
        
        const getScoreKey = (key: string) => {
            if (key === 'finalPart1') return 'PREDICT_FINALE_PART_1';
            if (key === 'finalPart2') return 'PREDICT_FINALE_PART_2';
            if (key === 'finalHoh') return 'PREDICT_HOH';
            if (key === 'seasonWinner') return 'PREDICT_WINNER';
            if (key.startsWith('hoh')) return 'PREDICT_HOH';
            if (key.startsWith('veto')) return 'PREDICT_VETO';
            if (key.startsWith('nominee')) return 'PREDICT_NOMINEE';
            if (key === 'renom' || key === 'renom2') return 'PREDICT_RENOM';
            if (key === 'evicted' || key === 'evicted2') return 'PREDICT_EVICTION';
            return 'PREDICT_HOH';
        };

        const scoreKey = getScoreKey(eventKey);
        const scoring = { ...SCORING, ...gameState.scoring };
        const baseAmount = (scoring as any)[scoreKey] || 0;
        
        let allianceScoreKey: string | null = null;
        if (eventKey === 'finalPart1') allianceScoreKey = 'FINALE_PART_1_WIN';
        else if (eventKey === 'finalPart2') allianceScoreKey = 'FINALE_PART_2_WIN';
        else if (eventKey === 'finalHoh') allianceScoreKey = 'HOH_WIN';
        else if (eventKey === 'seasonWinner') allianceScoreKey = 'SEASON_WIN';
        else if (eventKey.startsWith('hoh')) allianceScoreKey = 'HOH_WIN';
        else if (eventKey.startsWith('veto')) allianceScoreKey = 'VETO_WIN';
        
        const allianceAmount = allianceScoreKey ? ((scoring as any)[allianceScoreKey] || 0) : 0;
        const winnerName = houseguests.find(h => h.id === winnerId)?.name || 'Houseguest';

        users.forEach((u: UserProfile) => {
            const predP1 = u.weeklyPredictions?.[`w${week}-p1`];
            const predP2 = u.weeklyPredictions?.[`w${week}-p2`];
            const isDeEvent = ['hoh2', 'veto2', 'evicted2', 'nominee4', 'nominee5', 'renom2', 'replacement2'].includes(eventKey);
            const primaryPred = isDeEvent ? (predP2 || predP1) : (part === 2 ? (predP2 || predP1) : (predP1 || predP2));
            const fallbackPred = isDeEvent ? predP1 : (part === 2 ? predP1 : predP2);
            const alliance = [...(u.draftedTeamIds || []), u.winnerPickId].filter(Boolean) as string[];
            
            let isCorrectPrediction = false;
            if (primaryPred || fallbackPred) {
                if (eventKey === 'finalPart1') isCorrectPrediction = primaryPred?.finalPart1Id === winnerId || fallbackPred?.finalPart1Id === winnerId;
                else if (eventKey === 'finalPart2') isCorrectPrediction = primaryPred?.finalPart2Id === winnerId || fallbackPred?.finalPart2Id === winnerId;
                else if (eventKey === 'finalHoh') isCorrectPrediction = primaryPred?.finalHohId === winnerId || fallbackPred?.finalHohId === winnerId;
                else if (eventKey === 'seasonWinner') isCorrectPrediction = primaryPred?.seasonWinnerId === winnerId || fallbackPred?.seasonWinnerId === winnerId;
                else if (eventKey === 'hoh') isCorrectPrediction = primaryPred?.hohId === winnerId || fallbackPred?.hohId === winnerId;
                else if (eventKey === 'hoh2') isCorrectPrediction = primaryPred?.hoh2Id === winnerId || primaryPred?.hohId === winnerId || fallbackPred?.hoh2Id === winnerId || fallbackPred?.hohId === winnerId;
                else if (eventKey === 'veto') isCorrectPrediction = primaryPred?.vetoId === winnerId || fallbackPred?.vetoId === winnerId;
                else if (eventKey === 'veto2') isCorrectPrediction = primaryPred?.veto2Id === winnerId || primaryPred?.vetoId === winnerId || fallbackPred?.veto2Id === winnerId || fallbackPred?.vetoId === winnerId;
                else if (eventKey === 'renom') isCorrectPrediction = primaryPred?.renomId === winnerId || fallbackPred?.renomId === winnerId;
                else if (eventKey === 'renom2') isCorrectPrediction = primaryPred?.renom2Id === winnerId || primaryPred?.renomId === winnerId || fallbackPred?.renom2Id === winnerId || fallbackPred?.renomId === winnerId;
                else if (eventKey === 'evicted') isCorrectPrediction = primaryPred?.evictedId === winnerId || fallbackPred?.evictedId === winnerId;
                else if (eventKey === 'evicted2') isCorrectPrediction = primaryPred?.evicted2Id === winnerId || primaryPred?.evictedId === winnerId || fallbackPred?.evicted2Id === winnerId || fallbackPred?.evictedId === winnerId;
                else if (eventKey === 'nominee4' || eventKey === 'nominee5') {
                    const deNoms = [
                        primaryPred?.nominee4Id, primaryPred?.nominee5Id,
                        primaryPred?.nominee1Id, primaryPred?.nominee2Id,
                        fallbackPred?.nominee4Id, fallbackPred?.nominee5Id
                    ].filter(Boolean);
                    isCorrectPrediction = deNoms.includes(winnerId);
                }
                else if (eventKey.startsWith('nominee')) {
                    const noms = [
                        primaryPred?.nominee1Id, primaryPred?.nominee2Id, (primaryPred as any)?.nominee3Id,
                        fallbackPred?.nominee1Id, fallbackPred?.nominee2Id
                    ].filter(Boolean);
                    isCorrectPrediction = noms.includes(winnerId);
                }
            }

            const userUpdates: { amount: number, reason: string, week?: number }[] = [];

            if (isCorrectPrediction && baseAmount > 0) {
                const isDoubleEvictionPick = ['hoh2', 'veto2', 'evicted2', 'nominee4', 'nominee5', 'renom2', 'replacement2'].includes(eventKey);
                const multiplier = isDoubleEvictionPick ? 2 : 1;
                const finalBaseAmount = baseAmount * multiplier;
                
                userUpdates.push({
                    amount: isRemoval ? -finalBaseAmount : finalBaseAmount,
                    reason: `${isRemoval ? 'Correction' : 'Correct'} Prediction: ${label}${multiplier === 2 ? ' (DOUBLE POINTS)' : ''} (Week ${week})`,
                    week
                });
            }

            if (alliance.includes(winnerId) && allianceAmount > 0) {
                const isOnSlop = u.slopPicks?.[week] === winnerId || u.slopPicks?.[String(week)] === winnerId;
                const isDoubleDown = (eventKey.startsWith('hoh') || eventKey.startsWith('veto')) &&
                    (u.doubleDownPicks?.[week] === winnerId || u.doubleDownPicks?.[String(week)] === winnerId);
                const multiplier = isDoubleDown ? 2 : (isOnSlop ? 3 : 1);
                const finalAmount = (isRemoval ? -allianceAmount : allianceAmount) * multiplier;

                userUpdates.push({
                    amount: finalAmount,
                    reason: isDoubleDown
                        ? `${isRemoval ? 'Correction' : 'Double Double X2 Boost'}: ${label} Win (${winnerName}) (Week ${week})`
                        : `${isRemoval ? 'Correction' : 'Alliance Bonus'}: ${label} Win (${winnerName}) ${isOnSlop ? '[SLOP 3x] ' : ''}(Week ${week})`,
                    week
                });
            }

            if (userUpdates.length > 0) {
                if (!updates[u.id]) updates[u.id] = [];
                updates[u.id].push(...userUpdates);
            }
        });

        if (!accumulatedUpdates && Object.keys(updates).length > 0) {
            onAwardPoints(updates);
        }
    };

    const handleResetWeekPoints = async () => {
        if (!onUpdateUser) {
            onNotification('Cannot reset points: Admin functionality restricted.', 'error');
            return;
        }

        if (confirm(`Are you sure you want to completely clear ALL points AND RESULTS for Week ${selectedWeek}? This cannot be undone.`)) {
            // 1. Revert houseguest stats
            const oldResults = getWeekResults(selectedWeek, selectedPart);
            let updatedHouseguests = [...gameState.houseguests];
            if (oldResults) {
                const fieldsToRevert = ['hohId', 'hoh2Id', 'vetoId', 'veto2Id', 'evictedId'];
                fieldsToRevert.forEach(key => {
                    const hgId = oldResults[key as keyof HistoryEntry];
                    if (hgId && typeof hgId === 'string') {
                        updatedHouseguests = updatedHouseguests.map(hg => {
                            if (hg.id === hgId) {
                                let newHg = { ...hg };
                                if (key.startsWith('hoh')) newHg.hohWins = Math.max(0, (newHg.hohWins || 0) - 1);
                                if (key.startsWith('veto')) newHg.vetoWins = Math.max(0, (newHg.vetoWins || 0) - 1);
                                if (key === 'evictedId') newHg.status = 'active';
                                return newHg;
                            }
                            return hg;
                        });
                    }
                });
            }

            // 2. Clear results from state, including publishedEvents for current week
            const patch: Partial<GameState> = { houseguests: updatedHouseguests };
            let nextHistory = gameState.history || [];
            let nextWeekResults = gameState.weekResults || {};
            let nextPublishedEvents = gameState.publishedEvents || [];

            if (selectedWeek === gameState.currentWeek && selectedPart === gameState.currentPart) {
                patch.weekResults = {};
                patch.publishedEvents = [];
                nextWeekResults = {};
                nextPublishedEvents = [];
            } else {
                patch.history = (gameState.history || []).filter(h => !(h.week === selectedWeek && h.part === selectedPart));
                nextHistory = patch.history;
            }
            onPatchState(patch);

            // 3. Complete recalculation for all users using the deterministic engine
            const nextGameState = {
                ...gameState,
                houseguests: updatedHouseguests,
                history: nextHistory,
                weekResults: nextWeekResults,
                publishedEvents: nextPublishedEvents
            };

            const recalculatedUsers = users.map(u => recalculateUserPoints(u, nextGameState, gameState.scoring || SCORING));

            const bulkUpdates = recalculatedUsers.map(u => ({
                id: u.id,
                lifetimePoints: u.lifetimePoints,
                pointsHistory: u.pointsHistory
            }));

            try {
                const res = await fetch('/api/users/bulk', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(bulkUpdates)
                });
                if (!res.ok) throw new Error("Server sync failed");
                onNotification(`Cleared all points and results for Week ${selectedWeek}.`, 'success');
            } catch (err) {
                console.error("Failed to sync points on wipe:", err);
                onNotification('Wiped results, but failed to sync user points. Please run Sync All Points.', 'error');
            }
            
            // 4. Clear the editor form
            setEditingResults({ week: selectedWeek, part: selectedPart });
        }
    };

    const handleRecalculateWeekPoints = async () => {
        if (!editingResults) {
            onNotification('Please load the week results first.', 'error');
            return;
        }

        if (!confirm(`Are you sure you want to recalculate and sync ALL system points for all users based on current history & form entries?`)) return;

        try {
            // Apply current editing form values to a hypothetical nextGameState
            let nextHistory = gameState.history || [];
            let nextWeekResults = gameState.weekResults || {};
            let nextPublishedEvents = gameState.publishedEvents || [];

            if (selectedWeek === gameState.currentWeek) {
                const { week, part, ...resultsOnly } = editingResults;
                const mergedResults: any = { ...(gameState.weekResults || {}), ...resultsOnly };
                if (selectedPart === 2) {
                    if (resultsOnly.hohId) mergedResults.hoh2Id = resultsOnly.hoh2Id || resultsOnly.hohId;
                    if (resultsOnly.vetoId) mergedResults.veto2Id = resultsOnly.veto2Id || resultsOnly.vetoId;
                    if (resultsOnly.evictedId) mergedResults.evicted2Id = resultsOnly.evicted2Id || resultsOnly.evictedId;
                    if (resultsOnly.renomId) mergedResults.renom2Id = resultsOnly.renom2Id || resultsOnly.renomId;
                    if (resultsOnly.nominee1Id) mergedResults.nominee4Id = resultsOnly.nominee4Id || resultsOnly.nominee1Id;
                    if (resultsOnly.nominee2Id) mergedResults.nominee5Id = resultsOnly.nominee5Id || resultsOnly.nominee2Id;
                }
                nextWeekResults = mergedResults as Partial<WeeklyPrediction>;

                // Automatically generate publishedEvents for the current week based on filled fields
                const nextPub: string[] = Array.from(new Set([...(gameState.publishedEvents || [])]));
                if (mergedResults.hohId && !nextPub.includes('hoh')) nextPub.push('hoh');
                if (mergedResults.hoh2Id && !nextPub.includes('hoh2')) nextPub.push('hoh2');
                if (mergedResults.nominee1Id && !nextPub.includes('nominee1')) nextPub.push('nominee1');
                if (mergedResults.nominee2Id && !nextPub.includes('nominee2')) nextPub.push('nominee2');
                if (mergedResults.nominee3Id && !nextPub.includes('nominee3')) nextPub.push('nominee3');
                if (mergedResults.vetoId && !nextPub.includes('veto')) nextPub.push('veto');
                if (mergedResults.veto2Id && !nextPub.includes('veto2')) nextPub.push('veto2');
                if (mergedResults.renomId && !nextPub.includes('renom')) nextPub.push('renom');
                if (mergedResults.vetoSavedId && !nextPub.includes('vetoSaved')) nextPub.push('vetoSaved');
                if (mergedResults.replacementId && !nextPub.includes('replacement')) nextPub.push('replacement');
                if (mergedResults.evictedId && !nextPub.includes('evicted')) nextPub.push('evicted');
                if (mergedResults.nominee4Id && !nextPub.includes('nominee4')) nextPub.push('nominee4');
                if (mergedResults.nominee5Id && !nextPub.includes('nominee5')) nextPub.push('nominee5');
                if (mergedResults.renom2Id && !nextPub.includes('renom2')) nextPub.push('renom2');
                if (mergedResults.vetoSaved2Id && !nextPub.includes('vetoSaved2')) nextPub.push('vetoSaved2');
                if (mergedResults.replacement2Id && !nextPub.includes('replacement2')) nextPub.push('replacement2');
                if (mergedResults.evicted2Id && !nextPub.includes('evicted2')) nextPub.push('evicted2');
                if (mergedResults.finalPart1Id && !nextPub.includes('finalPart1')) nextPub.push('finalPart1');
                if (mergedResults.finalPart2Id && !nextPub.includes('finalPart2')) nextPub.push('finalPart2');
                if (mergedResults.finalHohId && !nextPub.includes('finalHoh')) nextPub.push('finalHoh');
                if (mergedResults.seasonWinnerId && !nextPub.includes('seasonWinner')) nextPub.push('seasonWinner');
                nextPublishedEvents = nextPub;
            } else {
                const exists = (gameState.history || []).some(h => h.week === selectedWeek && h.part === selectedPart);
                if (exists) {
                    nextHistory = gameState.history.map(h => 
                        (h.week === selectedWeek && h.part === selectedPart) 
                        ? { ...h, ...editingResults } as HistoryEntry 
                        : h
                    );
                } else {
                    nextHistory = [...(gameState.history || []), { ...editingResults } as HistoryEntry];
                    nextHistory.sort((a, b) => a.week !== b.week ? a.week - b.week : a.part - b.part);
                }
            }

            const nextGameState = {
                ...gameState,
                history: nextHistory,
                weekResults: nextWeekResults,
                publishedEvents: nextPublishedEvents
            };

            const scoring = { ...SCORING, ...gameState.scoring };
            const recalculatedUsers = users.map(u => recalculateUserPoints(u, nextGameState, scoring));

            const bulkUpdates = recalculatedUsers.map(u => ({
                id: u.id,
                lifetimePoints: u.lifetimePoints,
                pointsHistory: u.pointsHistory
            }));

            const res = await fetch('/api/users/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bulkUpdates)
            });
            if (!res.ok) throw new Error("Sync failed");

            onNotification(`Successfully recalculated and synced all points from ground truth!`, 'success');
        } catch (error) {
            console.error('Recalculate failed:', error);
            onNotification('Failed to sync recalculated points.', 'error');
        }
    };

    const handleSave = async () => {
        if (!editingResults) return;
        setIsSaving(true);

        try {
            const oldResults = getWeekResults(selectedWeek, selectedPart);
            if (!oldResults) throw new Error('Could not find original results');

            const fieldsToCompare = [
                { key: 'hohId', label: 'Shield Winner' },
                { key: 'hoh2Id', label: 'Co-Shield Winner' },
                { key: 'nominee1Id', label: 'Suspect 1' },
                { key: 'nominee2Id', label: 'Suspect 2' },
                { key: 'nominee3Id', label: 'Suspect 3' },
                { key: 'vetoId', label: 'Save / Twist Winner' },
                { key: 'veto2Id', label: 'Save / Twist Winner 2' },
                { key: 'renomId', label: 'Save / Twist Used?' },
                { key: 'vetoSavedId', label: 'Saved Player' },
                { key: 'replacementId', label: 'New Target' },
                { key: 'evictedId', label: 'Eliminated' },
                { key: 'nominee4Id', label: 'Part 2 Suspect 1' },
                { key: 'nominee5Id', label: 'Part 2 Suspect 2' },
                { key: 'renom2Id', label: 'Part 2 Save Used?' },
                { key: 'vetoSaved2Id', label: 'Part 2 Saved Player' },
                { key: 'replacement2Id', label: 'Part 2 New Target' },
                { key: 'evicted2Id', label: '2nd Eliminated' },
                { key: 'finalPart1Id', label: 'Final Mission 1 Winner' },
                { key: 'finalPart2Id', label: 'Final Mission 2 Winner' },
                { key: 'finalHohId', label: 'Final Shield / Safe' },
                { key: 'seasonWinnerId', label: 'Season Winner' }
            ];

            // 1. Adjust houseguest stats/status based on values modified in form
            let updatedHouseguests = [...gameState.houseguests];
            const scoring = { ...SCORING, ...gameState.scoring };

            fieldsToCompare.forEach(({ key }) => {
                const oldVal = oldResults[key as keyof HistoryEntry];
                const newVal = editingResults[key as keyof HistoryEntry];

                if (oldVal !== newVal) {
                    updatedHouseguests = updatedHouseguests.map(hg => {
                        let newHg = { ...hg };
                        
                        // Handle old value (reversal)
                        if (oldVal && hg.id === oldVal) {
                            if (key.startsWith('hoh')) newHg.hohWins = Math.max(0, (newHg.hohWins || 0) - 1);
                            if (key.startsWith('veto')) newHg.vetoWins = Math.max(0, (newHg.vetoWins || 0) - 1);
                            if (key === 'evictedId' || key === 'evicted2Id') newHg.status = 'active';
                            if (key === 'seasonWinnerId') newHg.status = 'jury';
                        }
                        
                        // Handle new value (application)
                        if (newVal && hg.id === newVal) {
                            if (key.startsWith('hoh')) newHg.hohWins = (newHg.hohWins || 0) + 1;
                            if (key.startsWith('veto')) newHg.vetoWins = (newHg.vetoWins || 0) + 1;
                            if (key === 'evictedId' || key === 'evicted2Id') {
                                const activeHgs = gameState.houseguests.filter(h => h.status === 'active');
                                newHg.status = activeHgs.length <= 10 ? 'jury' : 'evicted';
                            }
                            if (key === 'seasonWinnerId') {
                                newHg.status = 'winner';
                            }
                        }
                        return newHg;
                    });
                }
            });

            // 2. Prepare Game State update patch
            const patch: Partial<GameState> = { houseguests: updatedHouseguests };
            let nextHistory = gameState.history || [];
            let nextWeekResults = gameState.weekResults || {};
            let nextPublishedEvents = gameState.publishedEvents || [];

            if (selectedWeek === gameState.currentWeek) {
                // Update current week results
                const { week, part, ...resultsOnly } = editingResults;
                const mergedResults: any = { ...(gameState.weekResults || {}), ...resultsOnly };
                if (selectedPart === 2) {
                    if (resultsOnly.hohId) mergedResults.hoh2Id = resultsOnly.hoh2Id || resultsOnly.hohId;
                    if (resultsOnly.vetoId) mergedResults.veto2Id = resultsOnly.veto2Id || resultsOnly.vetoId;
                    if (resultsOnly.evictedId) mergedResults.evicted2Id = resultsOnly.evicted2Id || resultsOnly.evictedId;
                    if (resultsOnly.renomId) mergedResults.renom2Id = resultsOnly.renom2Id || resultsOnly.renomId;
                    if (resultsOnly.nominee1Id) mergedResults.nominee4Id = resultsOnly.nominee4Id || resultsOnly.nominee1Id;
                    if (resultsOnly.nominee2Id) mergedResults.nominee5Id = resultsOnly.nominee5Id || resultsOnly.nominee2Id;
                }
                patch.weekResults = mergedResults as Partial<WeeklyPrediction>;
                nextWeekResults = mergedResults as Partial<WeeklyPrediction>;

                // Automatically generate publishedEvents for the current week based on filled fields
                const nextPub: string[] = Array.from(new Set([...(gameState.publishedEvents || [])]));
                if (mergedResults.hohId && !nextPub.includes('hoh')) nextPub.push('hoh');
                if (mergedResults.hoh2Id && !nextPub.includes('hoh2')) nextPub.push('hoh2');
                if (mergedResults.nominee1Id && !nextPub.includes('nominee1')) nextPub.push('nominee1');
                if (mergedResults.nominee2Id && !nextPub.includes('nominee2')) nextPub.push('nominee2');
                if (mergedResults.nominee3Id && !nextPub.includes('nominee3')) nextPub.push('nominee3');
                if (mergedResults.vetoId && !nextPub.includes('veto')) nextPub.push('veto');
                if (mergedResults.veto2Id && !nextPub.includes('veto2')) nextPub.push('veto2');
                if (mergedResults.renomId && !nextPub.includes('renom')) nextPub.push('renom');
                if (mergedResults.vetoSavedId && !nextPub.includes('vetoSaved')) nextPub.push('vetoSaved');
                if (mergedResults.replacementId && !nextPub.includes('replacement')) nextPub.push('replacement');
                if (mergedResults.evictedId && !nextPub.includes('evicted')) nextPub.push('evicted');
                if (mergedResults.nominee4Id && !nextPub.includes('nominee4')) nextPub.push('nominee4');
                if (mergedResults.nominee5Id && !nextPub.includes('nominee5')) nextPub.push('nominee5');
                if (mergedResults.renom2Id && !nextPub.includes('renom2')) nextPub.push('renom2');
                if (mergedResults.vetoSaved2Id && !nextPub.includes('vetoSaved2')) nextPub.push('vetoSaved2');
                if (mergedResults.replacement2Id && !nextPub.includes('replacement2')) nextPub.push('replacement2');
                if (mergedResults.evicted2Id && !nextPub.includes('evicted2')) nextPub.push('evicted2');
                if (mergedResults.finalPart1Id && !nextPub.includes('finalPart1')) nextPub.push('finalPart1');
                if (mergedResults.finalPart2Id && !nextPub.includes('finalPart2')) nextPub.push('finalPart2');
                if (mergedResults.finalHohId && !nextPub.includes('finalHoh')) nextPub.push('finalHoh');
                if (mergedResults.seasonWinnerId && !nextPub.includes('seasonWinner')) nextPub.push('seasonWinner');
                
                patch.publishedEvents = nextPub;
                nextPublishedEvents = nextPub;
            } else {
                // Update history
                const exists = (gameState.history || []).some(h => h.week === selectedWeek && h.part === selectedPart);
                if (exists) {
                    patch.history = gameState.history.map(h => 
                        (h.week === selectedWeek && h.part === selectedPart) 
                        ? { ...h, ...editingResults } as HistoryEntry 
                        : h
                    );
                } else {
                    patch.history = [...(gameState.history || []), { ...editingResults } as HistoryEntry];
                    patch.history.sort((a, b) => a.week !== b.week ? a.week - b.week : a.part - b.part);
                }
                nextHistory = patch.history;
            }

            onPatchState(patch);

            // 3. Complete recalculation for all users using the deterministic engine
            const nextGameState = {
                ...gameState,
                houseguests: updatedHouseguests,
                history: nextHistory,
                weekResults: nextWeekResults,
                publishedEvents: nextPublishedEvents
            };

            const recalculatedUsers = users.map(u => recalculateUserPoints(u, nextGameState, scoring));

            const bulkUpdates = recalculatedUsers.map(u => ({
                id: u.id,
                lifetimePoints: u.lifetimePoints,
                pointsHistory: u.pointsHistory
            }));

            const res = await fetch('/api/users/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bulkUpdates)
            });
            if (!res.ok) throw new Error("Server sync failed");

            onNotification('Weekly results updated and user points cleanly recalculated!', 'success');
            setEditingResults(null);
        } catch (error) {
            console.error('Failed to save results:', error);
            onNotification('Failed to update results.', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const renderField = (label: string, field: keyof HistoryEntry, isBoolean = false) => {
        if (!editingResults) return null;
        const value = editingResults[field] || '';

        return (
            <div className="space-y-1">
                <label className="text-[10px] font-black text-stone-500 uppercase tracking-widest">{label}</label>
                {isBoolean ? (
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setEditingResults({ ...editingResults, [field]: 'yes' })}
                            className={`flex-1 py-2 rounded border font-bold text-xs transition-all ${value === 'yes' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-stone-950/30 border-stone-800/50 text-stone-600'}`}
                        >
                            YES
                        </button>
                        <button 
                            onClick={() => setEditingResults({ ...editingResults, [field]: 'no' })}
                            className={`flex-1 py-2 rounded border font-bold text-xs transition-all ${value === 'no' ? 'bg-red-500/20 border-red-500 text-red-400' : 'bg-stone-950/30 border-stone-800/50 text-stone-600'}`}
                        >
                            NO
                        </button>
                    </div>
                ) : (
                    <select 
                        className="w-full bg-stone-950/30 border border-stone-800/50 text-stone-100 rounded p-2 text-xs outline-none focus:border-amber-400"
                        value={value as string}
                        onChange={(e) => setEditingResults({ ...editingResults, [field]: e.target.value })}
                    >
                        <option value="">Select...</option>
                        {(['finalPart1Id', 'finalPart2Id', 'finalHohId', 'seasonWinnerId'].includes(field as string)
                            ? houseguests.filter(hg => {
                                const s = (hg.status || '').toLowerCase().trim();
                                if (s === 'jury' || s === 'evicted') return false;
                                return s === 'active' || s === 'winner' || s === '';
                              })
                            : houseguests
                        ).map(hg => (
                            <option key={hg.id} value={hg.id}>{hg.name}</option>
                        ))}
                    </select>
                )}
            </div>
        );
    };

    return (
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-6 space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Edit className="text-amber-400" /> Weekly Results Editor
                </h2>
                <div className="flex gap-2 items-center">
                    <div className="flex items-center gap-2 bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
                        <span className="text-[10px] font-bold text-zinc-500 uppercase">Week</span>
                        <input 
                            type="number" 
                            className="w-12 bg-transparent text-white font-bold text-sm outline-none"
                            value={selectedWeek}
                            onChange={(e) => setSelectedWeek(parseInt(e.target.value))}
                        />
                    </div>
                    <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedPart(1);
                                const res = getWeekResults(selectedWeek, 1);
                                setEditingResults({ ...res });
                            }}
                            className={`px-2.5 py-1 text-xs font-bold rounded transition-all ${
                                selectedPart === 1 
                                    ? 'bg-amber-500 text-black shadow-sm' 
                                    : 'text-zinc-400 hover:text-white'
                            }`}
                        >
                            Part 1
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedPart(2);
                                const res = getWeekResults(selectedWeek, 2);
                                setEditingResults({ ...res });
                            }}
                            className={`px-2.5 py-1 text-xs font-bold rounded transition-all ${
                                selectedPart === 2 
                                    ? 'bg-amber-500 text-black shadow-sm' 
                                    : 'text-zinc-400 hover:text-white'
                            }`}
                        >
                            ⚡ Part 2
                        </button>
                    </div>
                    <button 
                        onClick={handleLoadResults}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold px-3"
                        title="Load Results"
                    >
                        <Search size={14} /> Load
                    </button>
                </div>
            </div>

            {editingResults ? (
                <div className="space-y-6 animate-in fade-in slide-in-from-top-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {renderField('Shield Winner', 'hohId')}
                        {gameState.weekType !== 'double_eviction' && renderField('Co-Shield Winner', 'hoh2Id')}
                        {renderField('Suspect 1', 'nominee1Id')}
                        {renderField('Suspect 2', 'nominee2Id')}
                        {renderField('Suspect 3', 'nominee3Id')}
                        {renderField('Save / Twist Winner', 'vetoId')}
                        {gameState.weekType !== 'double_eviction' && renderField('Save / Twist Winner 2', 'veto2Id')}
                        {renderField('Save / Twist Used?', 'renomId', true)}
                        {renderField('Saved Player', 'vetoSavedId')}
                        {renderField('New Target', 'replacementId')}
                        {renderField('Eliminated Player', 'evictedId')}
                        {gameState.weekType === 'double_eviction' && (
                            <>
                                <div className="col-span-1 md:col-span-2 lg:col-span-3 mt-4 pt-4 border-t border-zinc-800 text-center font-bold text-red-500 uppercase tracking-widest text-xs">
                                    Double Elimination (Part 2)
                                </div>
                                {renderField('Part 2 Shield Winner', 'hoh2Id')}
                                {renderField('Part 2 Suspect 1', 'nominee4Id')}
                                {renderField('Part 2 Suspect 2', 'nominee5Id')}
                                {renderField('Part 2 Save Winner', 'veto2Id')}
                                {renderField('Part 2 Save Used?', 'renom2Id', true)}
                                {renderField('Part 2 Saved Player', 'vetoSaved2Id')}
                                {renderField('Part 2 New Target', 'replacement2Id')}
                                {renderField('2nd Eliminated', 'evicted2Id')}
                            </>
                        )}
                        {gameState.weekType === 'finale' && (
                            <>
                                <div className="col-span-1 md:col-span-2 mt-4 pt-4 border-t border-zinc-800 text-center font-bold text-[#FFD166] uppercase tracking-widest text-xs">
                                    Finale Week
                                </div>
                                {renderField('Final Mission 1 Winner', 'finalPart1Id')}
                                {renderField('Final Mission 2 Winner', 'finalPart2Id')}
                                {renderField('Final Shield / Safe', 'finalHohId')}
                                {renderField('Season Winner', 'seasonWinnerId')}
                            </>
                        )}
                    </div>

                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-stone-500 uppercase tracking-widest">Summary</label>
                        <textarea 
                            className="w-full bg-stone-950/30 border border-stone-800/50 text-stone-100 rounded p-3 text-sm outline-none focus:border-amber-400 min-h-[100px]"
                            value={editingResults.summary || ''}
                            onChange={(e) => setEditingResults({ ...editingResults, summary: e.target.value })}
                            placeholder="Enter week summary..."
                        />
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-zinc-800">
                        <button 
                            onClick={handleSave}
                            disabled={isSaving}
                            className="flex-1 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                        >
                            {isSaving ? 'Saving...' : <><Save size={18} /> Save & Recalculate Points</>}
                        </button>
                        <button 
                            onClick={() => setEditingResults(null)}
                            className="px-6 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-bold transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                    
                    <div className="flex gap-3 pt-2">
                        <button 
                            onClick={handleResetWeekPoints}
                            className="flex-1 bg-red-900/40 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/30 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all text-sm"
                        >
                            <XCircle size={16} /> Clear Week {selectedWeek} Results & Points
                        </button>
                        <button 
                            onClick={handleRecalculateWeekPoints}
                            className="flex-1 bg-emerald-900/40 hover:bg-emerald-600 text-emerald-500 hover:text-white border border-emerald-500/30 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all text-sm"
                        >
                            <Save size={16} /> Re-add Week {selectedWeek} Points
                        </button>
                    </div>

                    <div className="bg-amber-950/20 border border-amber-500/30 p-4 rounded-xl flex gap-3">
                        <AlertTriangle className="text-amber-500 shrink-0" size={20} />
                        <p className="text-xs text-amber-200/70 leading-relaxed">
                            <span className="text-amber-400 font-bold">Warning:</span> Saving changes will automatically adjust points for all users who made predictions for this week. This process is irreversible.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-12 bg-zinc-950/50 rounded-xl border border-dashed border-zinc-800">
                    <History size={48} className="text-zinc-800 mb-4" />
                    <p className="text-zinc-500 text-sm">Select a week and part above to edit results.</p>
                </div>
            )}
        </div>
    );
};
