import { UserProfile, GameState, HistoryEntry, PointHistoryEntry } from './types';

export const isProgrammaticEntry = (entry: PointHistoryEntry): boolean => {
    const reason = (entry.reason || "").toLowerCase();
    
    // Custom predictions used to be awarded as "Correct Prediction: [Title]".
    // We want to preserve them as manual entries. Standard programmatic predictions
    // always include "(week " in their reason.
    if (reason.includes("correct prediction") && !reason.includes("(week ")) {
        return false;
    }

    return (
        reason.includes("prediction:") ||
        reason.includes("correct pick:") ||
        reason.includes("alliance bonus") ||
        reason.includes("team bonus:") ||
        reason.includes("survival bonus") ||
        reason.includes("reset correction") ||
        reason.includes("correction: alliance") ||
        reason.includes("correction prediction") ||
        reason.includes("correct prediction") ||
        reason.includes("alliance survival bonus") ||
        reason.includes("team survival bonus") ||
        reason.includes("alliance winner pick bonus") ||
        reason.includes("double down") ||
        reason.includes("double double")
    );
};

export const recalculateUserPoints = (
    u: UserProfile,
    gameState: GameState,
    scoring: any
): UserProfile => {
    // 1. Keep only manual/custom adjustments
    const manualEntries = (u.pointsHistory || []).filter(entry => !isProgrammaticEntry(entry));
    
    // 2. Clear any duplicate/redundant manual entries if needed, but keeping them pristine is safer
    const newProgrammaticEntries: PointHistoryEntry[] = [];
    const deletedIds = u.deletedPointEntryIds || [];
    const originalPush = newProgrammaticEntries.push;
    newProgrammaticEntries.push = function(this: PointHistoryEntry[], ...entries: PointHistoryEntry[]): number {
        const filtered = entries.map(entry => {
            // Strip any trailing Math.random() numeric suffix
            let cleanedId = entry.id;
            const lastDashIndex = cleanedId.lastIndexOf('-');
            if (lastDashIndex !== -1) {
                const suffix = cleanedId.substring(lastDashIndex + 1);
                if (!isNaN(Number(suffix)) || suffix.length < 5) {
                    cleanedId = cleanedId.substring(0, lastDashIndex);
                }
            }

            // Provide a stable timestamp based on the entry's week of action (or current week)
            const entryWeek = entry.week !== undefined ? entry.week : gameState.currentWeek;
            const stableTime = 1782820800000 + (entryWeek * 86400000);

            return {
                ...entry,
                id: cleanedId,
                timestamp: stableTime
            };
        }).filter(entry => !deletedIds.includes(entry.id) && !deletedIds.includes(`reason:${entry.reason}`));
        return originalPush.apply(this, filtered);
    };
    const houseguests = gameState.houseguests || [];
    const history = gameState.history || [];
    
    const getName = (id: string | null) => {
        if (!id) return 'Contestant';
        return houseguests.find(h => h.id === id)?.name || 'Contestant';
    };

    // User's pool pair: strictly their 1 Female + 1 Male drafted players
    const alliance = Array.from(new Set((u.draftedTeamIds || []).filter(Boolean))).slice(0, 2);

    // --- A. Process Historical Results ---
    history.forEach((h: HistoryEntry) => {
        const week = h.week;
        const part = h.part || 1;
        const weekKey = `w${week}-p${part}`;
        const predP1 = u.weeklyPredictions?.[`w${week}-p1`];
        const predP2 = u.weeklyPredictions?.[`w${week}-p2`];
        const pred = u.weeklyPredictions?.[weekKey] || (part === 2 ? (predP2 || predP1) : (predP1 || predP2));
        const doubleDownHgId = u.doubleDownPicks?.[week] || u.doubleDownPicks?.[String(week)];
        const weekSlopHgId = u.slopPicks?.[week] || u.slopPicks?.[String(week)];
        
        // 1. Predictions
        if (pred || predP1 || predP2) {
            // HOH
            const hohWinner = h.hohId;
            const userHohPick = pred?.hohId || (part === 1 ? predP1?.hohId : predP2?.hohId);
            if (hohWinner && userHohPick === hohWinner) {
                newProgrammaticEntries.push({
                    id: `ph-auto-hoh-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: scoring.PREDICT_HOH || 0,
                    reason: `Correct Prediction: HOH (Week ${week})`,
                    week
                });
            }
            // Co-HOH / DE HOH (2x for Double Eviction)
            const deHohWinner = h.hoh2Id || (part === 2 ? h.hohId : '');
            const userDeHohPick = pred?.hoh2Id || predP2?.hoh2Id || predP2?.hohId || predP1?.hoh2Id;
            if (deHohWinner && userDeHohPick === deHohWinner) {
                const deMultiplier = (h.weekType === "double_eviction" || h.evicted2Id || h.nominee4Id || part === 2) ? 2 : 1;
                newProgrammaticEntries.push({
                    id: `ph-auto-hoh2-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: (scoring.PREDICT_HOH || 0) * deMultiplier,
                    reason: deMultiplier > 1 
                        ? `Correct Prediction: DE Head of Household (2x Points) (Week ${week})` 
                        : `Correct Prediction: Co-HOH (Week ${week})`,
                    week
                });
            }
            // Veto
            const vetoWinner = h.vetoId;
            const userVetoPick = pred?.vetoId || (part === 1 ? predP1?.vetoId : predP2?.vetoId);
            if (vetoWinner && userVetoPick === vetoWinner) {
                newProgrammaticEntries.push({
                    id: `ph-auto-veto-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: scoring.PREDICT_VETO || 0,
                    reason: `Correct Prediction: Veto Winner (Week ${week})`,
                    week
                });
            }
            // DE Veto (2x for Double Eviction)
            const deVetoWinner = h.veto2Id || (part === 2 ? h.vetoId : '');
            const userDeVetoPick = pred?.veto2Id || predP2?.veto2Id || predP2?.vetoId || predP1?.veto2Id;
            if (deVetoWinner && userDeVetoPick === deVetoWinner) {
                const deMultiplier = (h.weekType === "double_eviction" || h.evicted2Id || h.nominee4Id || part === 2) ? 2 : 1;
                newProgrammaticEntries.push({
                    id: `ph-auto-veto2-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: (scoring.PREDICT_VETO || 0) * deMultiplier,
                    reason: deMultiplier > 1 
                        ? `Correct Prediction: DE Power of Veto (2x Points) (Week ${week})` 
                        : `Correct Prediction: Veto Winner 2 (Week ${week})`,
                    week
                });
            }
            // Nominees
            const predNominees = [
                pred?.nominee1Id, pred?.nominee2Id, (pred as any)?.nominee3Id,
                predP1?.nominee1Id, predP1?.nominee2Id
            ].filter(Boolean);
            if (h.nominee1Id && predNominees.includes(h.nominee1Id)) {
                newProgrammaticEntries.push({
                    id: `ph-auto-nom1-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: scoring.PREDICT_NOMINEE || 0,
                    reason: `Correct Prediction: Nominee 1 (Week ${week})`,
                    week
                });
            }
            if (h.nominee2Id && predNominees.includes(h.nominee2Id)) {
                newProgrammaticEntries.push({
                    id: `ph-auto-nom2-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: scoring.PREDICT_NOMINEE || 0,
                    reason: `Correct Prediction: Nominee 2 (Week ${week})`,
                    week
                });
            }
            if (h.nominee3Id && predNominees.includes(h.nominee3Id)) {
                newProgrammaticEntries.push({
                    id: `ph-auto-nom3-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: scoring.PREDICT_NOMINEE || 0,
                    reason: `Correct Prediction: Nominee 3 (Week ${week})`,
                    week
                });
            }
            // DE Nominees
            const predNomineesDE = [
                pred?.nominee4Id, pred?.nominee5Id,
                predP2?.nominee4Id, predP2?.nominee5Id, predP2?.nominee1Id, predP2?.nominee2Id,
                predP1?.nominee4Id, predP1?.nominee5Id
            ].filter(Boolean);
            const deNom1 = h.nominee4Id || (part === 2 ? h.nominee1Id : '');
            const deNom2 = h.nominee5Id || (part === 2 ? h.nominee2Id : '');
            if (deNom1 && predNomineesDE.includes(deNom1)) {
                newProgrammaticEntries.push({
                    id: `ph-auto-nom4-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: (scoring.PREDICT_NOMINEE || 0) * 2,
                    reason: `Correct Prediction: DE Nominee 1 (2x Points) (Week ${week})`,
                    week
                });
            }
            if (deNom2 && predNomineesDE.includes(deNom2)) {
                newProgrammaticEntries.push({
                    id: `ph-auto-nom5-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: (scoring.PREDICT_NOMINEE || 0) * 2,
                    reason: `Correct Prediction: DE Nominee 2 (2x Points) (Week ${week})`,
                    week
                });
            }
            // POV Used? (renom)
            const userRenomPick = pred?.renomId || predP1?.renomId;
            if (h.renomId && userRenomPick === h.renomId) {
                newProgrammaticEntries.push({
                    id: `ph-auto-renom-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: scoring.PREDICT_RENOM || 0,
                    reason: `Correct Prediction: POV Used? (Week ${week})`,
                    week
                });
            }
            // Eviction
            const userEvictPick = pred?.evictedId || predP1?.evictedId;
            if (h.evictedId && userEvictPick === h.evictedId) {
                newProgrammaticEntries.push({
                    id: `ph-auto-evict-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: scoring.PREDICT_EVICTION || 0,
                    reason: `Correct Prediction: Evicted (Week ${week})`,
                    week
                });
            }

            // 2nd Eviction (DE)
            const deEvictedWinner = h.evicted2Id || (part === 2 ? h.evictedId : '');
            const userDeEvictPick = pred?.evicted2Id || predP2?.evicted2Id || predP2?.evictedId || predP1?.evicted2Id;
            if (deEvictedWinner && userDeEvictPick === deEvictedWinner) {
                newProgrammaticEntries.push({
                    id: `ph-auto-evict2-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: (scoring.PREDICT_EVICTION || 0) * 2,
                    reason: `Correct Prediction: 2nd Evicted (2x Points) (Week ${week})`,
                    week
                });
            }

            // DE POV Used? (renom2)
            const deRenomWinner = h.renom2Id || (part === 2 ? h.renomId : '');
            const userDeRenomPick = pred?.renom2Id || predP2?.renom2Id || predP2?.renomId || predP1?.renom2Id;
            if (deRenomWinner && userDeRenomPick === deRenomWinner) {
                newProgrammaticEntries.push({
                    id: `ph-auto-renom2-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: (scoring.PREDICT_RENOM || 0) * 2,
                    reason: `Correct Prediction: DE POV Used? (2x Points) (Week ${week})`,
                    week
                });
            }
            // Finale Specifics
            if (h.finalPart1Id && pred.finalPart1Id === h.finalPart1Id) {
                newProgrammaticEntries.push({
                    id: `ph-auto-finalPart1-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: scoring.PREDICT_FINALE_PART_1 || 0,
                    reason: `Correct Prediction: Finale Part 1 Winner (Week ${week})`,
                    week
                });
            }
            if (h.finalPart2Id && pred.finalPart2Id === h.finalPart2Id) {
                newProgrammaticEntries.push({
                    id: `ph-auto-finalPart2-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: scoring.PREDICT_FINALE_PART_2 || 0,
                    reason: `Correct Prediction: Finale Part 2 Winner (Week ${week})`,
                    week
                });
            }
            if (h.finalHohId && pred.finalHohId === h.finalHohId) {
                newProgrammaticEntries.push({
                    id: `ph-auto-finalHoh-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: scoring.PREDICT_FINAL_HOH || 0,
                    reason: `Correct Prediction: Final HOH Winner (Week ${week})`,
                    week
                });
            }
            if (h.seasonWinnerId && pred.seasonWinnerId === h.seasonWinnerId) {
                newProgrammaticEntries.push({
                    id: `ph-auto-seasonWinner-${week}-${part}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: scoring.PREDICT_SEASON_WINNER || 0,
                    reason: `Correct Prediction: Season Winner (Week ${week})`,
                    week
                });
            }
        }

        // 2. Alliance Bonuses
        if (h.hohId && alliance.includes(h.hohId)) {
            const isDoubleDown = doubleDownHgId && doubleDownHgId === h.hohId;
            const isOnSlop = weekSlopHgId && weekSlopHgId === h.hohId;
            const multiplier = isDoubleDown ? 2 : (isOnSlop ? 3 : 1);
            newProgrammaticEntries.push({
                id: `ph-auto-all-hoh-${week}-${part}-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: (scoring.HOH_WIN || 0) * multiplier,
                reason: isDoubleDown 
                    ? `Double Double X2 Boost: HOH Win (${getName(h.hohId)}) (Week ${week})`
                    : (isOnSlop 
                        ? `Alliance Bonus: HOH Win (${getName(h.hohId)}) [SLOP 3x] (Week ${week})`
                        : `Alliance Bonus: HOH Win (${getName(h.hohId)}) (Week ${week})`),
                week
            });
        }
        if (h.hoh2Id && alliance.includes(h.hoh2Id)) {
            const isDoubleDown = doubleDownHgId && doubleDownHgId === h.hoh2Id;
            const isOnSlop = weekSlopHgId && weekSlopHgId === h.hoh2Id;
            const multiplier = isDoubleDown ? 2 : (isOnSlop ? 3 : 1);
            newProgrammaticEntries.push({
                id: `ph-auto-all-hoh2-${week}-${part}-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: (scoring.HOH_WIN || 0) * multiplier,
                reason: isDoubleDown 
                    ? `Double Double X2 Boost: Co-HOH Win (${getName(h.hoh2Id)}) (Week ${week})`
                    : (isOnSlop 
                        ? `Alliance Bonus: Co-HOH Win (${getName(h.hoh2Id)}) [SLOP 3x] (Week ${week})`
                        : `Alliance Bonus: Co-HOH Win (${getName(h.hoh2Id)}) (Week ${week})`),
                week
            });
        }
        if (h.vetoId && alliance.includes(h.vetoId)) {
            const isDoubleDown = doubleDownHgId && doubleDownHgId === h.vetoId;
            const isOnSlop = weekSlopHgId && weekSlopHgId === h.vetoId;
            const multiplier = isDoubleDown ? 2 : (isOnSlop ? 3 : 1);
            newProgrammaticEntries.push({
                id: `ph-auto-all-veto-${week}-${part}-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: (scoring.VETO_WIN || 0) * multiplier,
                reason: isDoubleDown 
                    ? `Double Double X2 Boost: Veto Winner Win (${getName(h.vetoId)}) (Week ${week})`
                    : (isOnSlop 
                        ? `Alliance Bonus: Veto Winner Win (${getName(h.vetoId)}) [SLOP 3x] (Week ${week})`
                        : `Alliance Bonus: Veto Winner Win (${getName(h.vetoId)}) (Week ${week})`),
                week
            });
        }
        if (h.veto2Id && alliance.includes(h.veto2Id)) {
            const isDoubleDown = doubleDownHgId && doubleDownHgId === h.veto2Id;
            const isOnSlop = weekSlopHgId && weekSlopHgId === h.veto2Id;
            const multiplier = isDoubleDown ? 2 : (isOnSlop ? 3 : 1);
            newProgrammaticEntries.push({
                id: `ph-auto-all-veto2-${week}-${part}-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: (scoring.VETO_WIN || 0) * multiplier,
                reason: isDoubleDown 
                    ? `Double Double X2 Boost: Veto Winner 2 Win (${getName(h.veto2Id)}) (Week ${week})`
                    : (isOnSlop 
                        ? `Alliance Bonus: Veto Winner 2 Win (${getName(h.veto2Id)}) [SLOP 3x] (Week ${week})`
                        : `Alliance Bonus: Veto Winner 2 Win (${getName(h.veto2Id)}) (Week ${week})`),
                week
            });
        }
        // Finale Alliance Bonuses
        if (h.finalPart1Id && alliance.includes(h.finalPart1Id)) {
            newProgrammaticEntries.push({
                id: `ph-auto-all-finalPart1-${week}-${part}-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.FINALE_PART_1_WIN || 0,
                reason: `Alliance Bonus: Finale Part 1 Winner Win (${getName(h.finalPart1Id)}) (Week ${week})`,
                week
            });
        }
        if (h.finalPart2Id && alliance.includes(h.finalPart2Id)) {
            newProgrammaticEntries.push({
                id: `ph-auto-all-finalPart2-${week}-${part}-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.FINALE_PART_2_WIN || 0,
                reason: `Alliance Bonus: Finale Part 2 Winner Win (${getName(h.finalPart2Id)}) (Week ${week})`,
                week
            });
        }
        if (h.finalHohId && alliance.includes(h.finalHohId)) {
            newProgrammaticEntries.push({
                id: `ph-auto-all-finalHoh-${week}-${part}-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.FINAL_HOH_WIN || 0,
                reason: `Alliance Bonus: Final HOH Winner Win (${getName(h.finalHohId)}) (Week ${week})`,
                week
            });
        }
        if (h.seasonWinnerId && alliance.includes(h.seasonWinnerId)) {
            newProgrammaticEntries.push({
                id: `ph-auto-all-seasonWinner-${week}-${part}-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.WINNER || 0,
                reason: `Alliance Bonus: Season Winner Win (${getName(h.seasonWinnerId)}) (Week ${week})`,
                week
            });
        }
    });

    // --- B. Process Current Week (Published Events of Active Week) ---
    const pub = gameState.publishedEvents || [];
    const currentResults = gameState.weekResults || {};
    const currWeek = gameState.currentWeek;
    const predP1 = u.weeklyPredictions?.[`w${currWeek}-p1`];
    const predP2 = u.weeklyPredictions?.[`w${currWeek}-p2`];
    const currentPred = (gameState.predictionOverridePart === 2 || gameState.currentPart === 2)
        ? (predP2 || predP1)
        : (predP1 || predP2);

    if (currentPred || predP1 || predP2) {
        // HOH
        const userHoh = currentPred?.hohId || predP1?.hohId;
        if (pub.includes('hoh') && currentResults.hohId && userHoh === currentResults.hohId) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-hoh-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.PREDICT_HOH || 0,
                reason: `Correct Prediction: HOH (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        // Co-HOH / DE HOH (2x for Double Eviction)
        const userDeHoh = currentPred?.hoh2Id || predP2?.hoh2Id || predP2?.hohId || predP1?.hoh2Id;
        if (pub.includes('hoh2') && currentResults.hoh2Id && userDeHoh === currentResults.hoh2Id) {
            const deMultiplier = gameState.weekType === 'double_eviction' ? 2 : 1;
            newProgrammaticEntries.push({
                id: `ph-auto-curr-hoh2-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: (scoring.PREDICT_HOH || 0) * deMultiplier,
                reason: deMultiplier > 1
                    ? `Correct Prediction: DE Head of Household (2x Points) (Week ${gameState.currentWeek})`
                    : `Correct Prediction: Co-HOH (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        // Veto
        const userVeto = currentPred?.vetoId || predP1?.vetoId;
        if (pub.includes('veto') && currentResults.vetoId && userVeto === currentResults.vetoId) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-veto-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.PREDICT_VETO || 0,
                reason: `Correct Prediction: Veto Winner (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        // DE Veto (2x for Double Eviction)
        const userDeVeto = currentPred?.veto2Id || predP2?.veto2Id || predP2?.vetoId || predP1?.veto2Id;
        if (pub.includes('veto2') && currentResults.veto2Id && userDeVeto === currentResults.veto2Id) {
            const deMultiplier = gameState.weekType === 'double_eviction' ? 2 : 1;
            newProgrammaticEntries.push({
                id: `ph-auto-curr-veto2-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: (scoring.PREDICT_VETO || 0) * deMultiplier,
                reason: deMultiplier > 1
                    ? `Correct Prediction: DE Power of Veto (2x Points) (Week ${gameState.currentWeek})`
                    : `Correct Prediction: Veto Winner 2 (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        // Nominees
        const predNominees = [
            currentPred?.nominee1Id, currentPred?.nominee2Id, (currentPred as any)?.nominee3Id,
            predP1?.nominee1Id, predP1?.nominee2Id
        ].filter(Boolean);
        if (pub.includes('nominee1') && currentResults.nominee1Id && predNominees.includes(currentResults.nominee1Id)) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-nom1-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.PREDICT_NOMINEE || 0,
                reason: `Correct Prediction: Nominee 1 (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        if (pub.includes('nominee2') && currentResults.nominee2Id && predNominees.includes(currentResults.nominee2Id)) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-nom2-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.PREDICT_NOMINEE || 0,
                reason: `Correct Prediction: Nominee 2 (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        if (pub.includes('nominee3') && currentResults.nominee3Id && predNominees.includes(currentResults.nominee3Id)) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-nom3-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.PREDICT_NOMINEE || 0,
                reason: `Correct Prediction: Nominee 3 (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        // DE Nominees
        const currentPredNomineesDE = [
            currentPred?.nominee4Id, currentPred?.nominee5Id,
            predP2?.nominee4Id, predP2?.nominee5Id, predP2?.nominee1Id, predP2?.nominee2Id,
            predP1?.nominee4Id, predP1?.nominee5Id
        ].filter(Boolean);
        if (pub.includes('nominee4') && currentResults.nominee4Id && currentPredNomineesDE.includes(currentResults.nominee4Id)) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-nom4-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: (scoring.PREDICT_NOMINEE || 0) * 2,
                reason: `Correct Prediction: DE Nominee 1 (2x Points) (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        if (pub.includes('nominee5') && currentResults.nominee5Id && currentPredNomineesDE.includes(currentResults.nominee5Id)) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-nom5-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: (scoring.PREDICT_NOMINEE || 0) * 2,
                reason: `Correct Prediction: DE Nominee 2 (2x Points) (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        // POV Used? (renom)
        const userRenom = currentPred?.renomId || predP1?.renomId;
        if (pub.includes('renom') && currentResults.renomId && userRenom === currentResults.renomId) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-renom-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.PREDICT_RENOM || 0,
                reason: `Correct Prediction: POV Used? (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        // Eviction
        const userEvict = currentPred?.evictedId || predP1?.evictedId;
        if (pub.includes('evicted') && currentResults.evictedId && userEvict === currentResults.evictedId) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-evict-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.PREDICT_EVICTION || 0,
                reason: `Correct Prediction: Evicted (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        // 2nd Eviction (DE)
        const userDeEvict = currentPred?.evicted2Id || predP2?.evicted2Id || predP2?.evictedId || predP1?.evicted2Id;
        if (pub.includes('evicted2') && currentResults.evicted2Id && userDeEvict === currentResults.evicted2Id) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-evict2-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: (scoring.PREDICT_EVICTION || 0) * 2,
                reason: `Correct Prediction: 2nd Evicted (2x Points) (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        // POV Used DE? (renom2)
        const userDeRenom = currentPred?.renom2Id || predP2?.renom2Id || predP2?.renomId || predP1?.renom2Id;
        if (pub.includes('renom2') && currentResults.renom2Id && userDeRenom === currentResults.renom2Id) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-renom2-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: (scoring.PREDICT_RENOM || 0) * 2,
                reason: `Correct Prediction: DE POV Used? (2x Points) (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        // Finale specifics
        if (pub.includes('finalPart1') && currentResults.finalPart1Id && currentPred.finalPart1Id === currentResults.finalPart1Id) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-finalPart1-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.PREDICT_FINALE_PART_1 || 0,
                reason: `Correct Prediction: Finale Part 1 Winner (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        if (pub.includes('finalPart2') && currentResults.finalPart2Id && currentPred.finalPart2Id === currentResults.finalPart2Id) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-finalPart2-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.PREDICT_FINALE_PART_2 || 0,
                reason: `Correct Prediction: Finale Part 2 Winner (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        if (pub.includes('finalHoh') && currentResults.finalHohId && currentPred.finalHohId === currentResults.finalHohId) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-finalHoh-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.PREDICT_FINAL_HOH || 0,
                reason: `Correct Prediction: Final HOH Winner (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
        if (pub.includes('seasonWinner') && currentResults.seasonWinnerId && currentPred.seasonWinnerId === currentResults.seasonWinnerId) {
            newProgrammaticEntries.push({
                id: `ph-auto-curr-seasonWinner-${u.id}-${Math.random()}`,
                timestamp: Date.now(),
                amount: scoring.PREDICT_SEASON_WINNER || 0,
                reason: `Correct Prediction: Season Winner (Week ${gameState.currentWeek})`,
                week: gameState.currentWeek
            });
        }
    }

    // Alliance bonuses for current week
    const currentDoubleDownHgId = u.doubleDownPicks?.[gameState.currentWeek] || u.doubleDownPicks?.[String(gameState.currentWeek)];
    const currentSlopHgId = u.slopPicks?.[gameState.currentWeek] || u.slopPicks?.[String(gameState.currentWeek)];

    if (pub.includes('hoh') && currentResults.hohId && alliance.includes(currentResults.hohId)) {
        const isDoubleDown = currentDoubleDownHgId && currentDoubleDownHgId === currentResults.hohId;
        const isOnSlop = currentSlopHgId && currentSlopHgId === currentResults.hohId;
        const multiplier = isDoubleDown ? 2 : (isOnSlop ? 3 : 1);
        newProgrammaticEntries.push({
            id: `ph-auto-curr-all-hoh-${u.id}-${Math.random()}`,
            timestamp: Date.now(),
            amount: (scoring.HOH_WIN || 0) * multiplier,
            reason: isDoubleDown 
                ? `Double Double X2 Boost: HOH Win (${getName(currentResults.hohId)}) (Week ${gameState.currentWeek})`
                : (isOnSlop 
                    ? `Alliance Bonus: HOH Win (${getName(currentResults.hohId)}) [SLOP 3x] (Week ${gameState.currentWeek})`
                    : `Alliance Bonus: HOH Win (${getName(currentResults.hohId)}) (Week ${gameState.currentWeek})`),
            week: gameState.currentWeek
        });
    }
    if (pub.includes('hoh2') && currentResults.hoh2Id && alliance.includes(currentResults.hoh2Id)) {
        const isDoubleDown = currentDoubleDownHgId && currentDoubleDownHgId === currentResults.hoh2Id;
        const isOnSlop = currentSlopHgId && currentSlopHgId === currentResults.hoh2Id;
        const multiplier = isDoubleDown ? 2 : (isOnSlop ? 3 : 1);
        newProgrammaticEntries.push({
            id: `ph-auto-curr-all-hoh2-${u.id}-${Math.random()}`,
            timestamp: Date.now(),
            amount: (scoring.HOH_WIN || 0) * multiplier,
            reason: isDoubleDown 
                ? `Double Double X2 Boost: Co-HOH Win (${getName(currentResults.hoh2Id)}) (Week ${gameState.currentWeek})`
                : (isOnSlop 
                    ? `Alliance Bonus: Co-HOH Win (${getName(currentResults.hoh2Id)}) [SLOP 3x] (Week ${gameState.currentWeek})`
                    : `Alliance Bonus: Co-HOH Win (${getName(currentResults.hoh2Id)}) (Week ${gameState.currentWeek})`),
            week: gameState.currentWeek
        });
    }
    if (pub.includes('veto') && currentResults.vetoId && alliance.includes(currentResults.vetoId)) {
        const isDoubleDown = currentDoubleDownHgId && currentDoubleDownHgId === currentResults.vetoId;
        const isOnSlop = currentSlopHgId && currentSlopHgId === currentResults.vetoId;
        const multiplier = isDoubleDown ? 2 : (isOnSlop ? 3 : 1);
        newProgrammaticEntries.push({
            id: `ph-auto-curr-all-veto-${u.id}-${Math.random()}`,
            timestamp: Date.now(),
            amount: (scoring.VETO_WIN || 0) * multiplier,
            reason: isDoubleDown 
                ? `Double Double X2 Boost: Veto Winner Win (${getName(currentResults.vetoId)}) (Week ${gameState.currentWeek})`
                : (isOnSlop 
                    ? `Alliance Bonus: Veto Winner Win (${getName(currentResults.vetoId)}) [SLOP 3x] (Week ${gameState.currentWeek})`
                    : `Alliance Bonus: Veto Winner Win (${getName(currentResults.vetoId)}) (Week ${gameState.currentWeek})`),
            week: gameState.currentWeek
        });
    }
    if (pub.includes('veto2') && currentResults.veto2Id && alliance.includes(currentResults.veto2Id)) {
        const isDoubleDown = currentDoubleDownHgId && currentDoubleDownHgId === currentResults.veto2Id;
        const isOnSlop = currentSlopHgId && currentSlopHgId === currentResults.veto2Id;
        const multiplier = isDoubleDown ? 2 : (isOnSlop ? 3 : 1);
        newProgrammaticEntries.push({
            id: `ph-auto-curr-all-veto2-${u.id}-${Math.random()}`,
            timestamp: Date.now(),
            amount: (scoring.VETO_WIN || 0) * multiplier,
            reason: isDoubleDown 
                ? `Double Double X2 Boost: Veto Winner 2 Win (${getName(currentResults.veto2Id)}) (Week ${gameState.currentWeek})`
                : (isOnSlop 
                    ? `Alliance Bonus: Veto Winner 2 Win (${getName(currentResults.veto2Id)}) [SLOP 3x] (Week ${gameState.currentWeek})`
                    : `Alliance Bonus: Veto Winner 2 Win (${getName(currentResults.veto2Id)}) (Week ${gameState.currentWeek})`),
            week: gameState.currentWeek
        });
    }
    // Finale current week alliance bonuses
    if (pub.includes('finalPart1') && currentResults.finalPart1Id && alliance.includes(currentResults.finalPart1Id)) {
        newProgrammaticEntries.push({
            id: `ph-auto-curr-all-finalPart1-${u.id}-${Math.random()}`,
            timestamp: Date.now(),
            amount: scoring.FINALE_PART_1_WIN || 0,
            reason: `Alliance Bonus: Finale Part 1 Winner Win (${getName(currentResults.finalPart1Id)}) (Week ${gameState.currentWeek})`,
            week: gameState.currentWeek
        });
    }
    if (pub.includes('finalPart2') && currentResults.finalPart2Id && alliance.includes(currentResults.finalPart2Id)) {
        newProgrammaticEntries.push({
            id: `ph-auto-curr-all-finalPart2-${u.id}-${Math.random()}`,
            timestamp: Date.now(),
            amount: scoring.FINALE_PART_2_WIN || 0,
            reason: `Alliance Bonus: Finale Part 2 Winner Win (${getName(currentResults.finalPart2Id)}) (Week ${gameState.currentWeek})`,
            week: gameState.currentWeek
        });
    }
    if (pub.includes('finalHoh') && currentResults.finalHohId && alliance.includes(currentResults.finalHohId)) {
        newProgrammaticEntries.push({
            id: `ph-auto-curr-all-finalHoh-${u.id}-${Math.random()}`,
            timestamp: Date.now(),
            amount: scoring.FINAL_HOH_WIN || 0,
            reason: `Alliance Bonus: Final HOH Winner Win (${getName(currentResults.finalHohId)}) (Week ${gameState.currentWeek})`,
            week: gameState.currentWeek
        });
    }
    if (pub.includes('seasonWinner') && currentResults.seasonWinnerId && alliance.includes(currentResults.seasonWinnerId)) {
        newProgrammaticEntries.push({
            id: `ph-auto-curr-all-seasonWinner-${u.id}-${Math.random()}`,
            timestamp: Date.now(),
            amount: scoring.WINNER || 0,
            reason: `Alliance Bonus: Season Winner Win (${getName(currentResults.seasonWinnerId)}) (Week ${gameState.currentWeek})`,
            week: gameState.currentWeek
        });
    }

    // --- C. Recalculate Survival Points ---
    const surviveAmount = scoring.SURVIVE_WEEK !== undefined ? scoring.SURVIVE_WEEK : 0;
    if (surviveAmount > 0) {
        const completedWeeks = Array.from(new Set(history.map(h => h.week))).sort((a, b) => a - b);
        completedWeeks.forEach(w => {
            const survivorsInW = alliance.filter(memberId => {
                const wasEvictedInWOrEarlier = history.some(h => h.evictedId === memberId && h.week <= w);
                return !wasEvictedInWOrEarlier;
            });
            if (survivorsInW.length > 0) {
                newProgrammaticEntries.push({
                    id: `ph-auto-survival-${w}-${u.id}-${Math.random()}`,
                    timestamp: Date.now(),
                    amount: surviveAmount * survivorsInW.length,
                    reason: `Alliance Survival Bonus: ${survivorsInW.length} members survived Week ${w}`,
                    week: w
                });
            }
        });
    }

    // --- D. Recalculate Custom Predictions ---
    // Custom predictions are manually awarded when resolved, so they persist in the manual entries.

    const combinedHistory = [...newProgrammaticEntries, ...manualEntries];
    const totalPoints = combinedHistory.reduce((sum, item) => sum + item.amount, 0);

    return {
        ...u,
        lifetimePoints: Math.max(0, totalPoints),
        pointsHistory: combinedHistory
    };
};
