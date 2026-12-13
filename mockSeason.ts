import { GameState, Houseguest, HistoryEntry, UserProfile, WeeklyPrediction } from './types';
import { INITIAL_HOUSEGUESTS } from './constants';

export const getMockSeasonState = (currentHouseguests: Houseguest[] = INITIAL_HOUSEGUESTS): GameState => {
    // Clone houseguests to modify status
    // Reset their stats first to ensure clean simulation
    let houseguests = JSON.parse(JSON.stringify(currentHouseguests)) as Houseguest[];
    houseguests = houseguests.map(h => ({
        ...h,
        status: 'active',
        hohWins: 0,
        vetoWins: 0
    }));

    const history: HistoryEntry[] = [];

    // ... (previous code)

    // Simulate 12 weeks of history
    const weeks = 12;
    let activeHGs = [...houseguests];

    for (let w = 1; w <= weeks; w++) {
        if (activeHGs.length < 3) break; // Safety break

        // 1. Pick HOH from active
        const hohIndex = Math.floor(Math.random() * activeHGs.length);
        const hoh = activeHGs[hohIndex];
        
        // 2. Pick 2 Nominees (not HOH)
        let availableForNom = activeHGs.filter(h => h.id !== hoh.id);
        
        if (availableForNom.length < 2) {
             // Not enough players for 2 nominees, skip or handle special case
             break;
        }

        const nom1Index = Math.floor(Math.random() * availableForNom.length);
        const nom1 = availableForNom[nom1Index];
        availableForNom = availableForNom.filter(h => h.id !== nom1.id);
        
        const nom2Index = Math.floor(Math.random() * availableForNom.length);
        const nom2 = availableForNom[nom2Index];

        // 3. Pick Veto Winner (HOH, Noms, or others)
        const vetoWinner = Math.random() > 0.5 ? hoh : (Math.random() > 0.5 ? nom1 : nom2);

        // 4. Evict one nominee
        const evicted = Math.random() > 0.5 ? nom1 : nom2;
        
        // Update HG stats
        const realHoh = houseguests.find(h => h.id === hoh.id);
        if (realHoh) realHoh.hohWins++;
        
        const realVeto = houseguests.find(h => h.id === vetoWinner.id);
        if (realVeto) realVeto.vetoWins++;

        const realEvicted = houseguests.find(h => h.id === evicted.id);
        if (realEvicted) {
            realEvicted.status = w >= 7 ? 'jury' : 'evicted'; // Jury starts week 7
        }

        // Remove evicted from active pool
        activeHGs = activeHGs.filter(h => h.id !== evicted.id);

        history.push({
            week: w,
            part: 1,
            weekType: 'standard',
            summary: `Week ${w}: ${hoh.name} won HOH. ${evicted.name} was evicted.`,
            hohId: hoh.id,
            hohName: hoh.name,
            nominee1Id: nom1.id,
            nominee1Name: nom1.name,
            nominee2Id: nom2.id,
            nominee2Name: nom2.name,
            vetoId: vetoWinner.id,
            vetoName: vetoWinner.name,
            evictedId: evicted.id,
            evictedName: evicted.name
        });
    }

    // --- FINALE SIMULATION (Week 13 & 14) ---
    // If we have players left, proceed to finale
    let winner: Houseguest | undefined;
    if (activeHGs.length > 0) {
        // Ensure we are at least at Week 13
        let currentSimWeek = history.length + 1;
        
        // Final 4 / Final 3 Logic
        // If more than 3, evict down to 3
        while (activeHGs.length > 3) {
            const hoh = activeHGs[0]; 
            const evicted = activeHGs[activeHGs.length - 1];
            
            const realEvicted = houseguests.find(h => h.id === evicted.id);
            if (realEvicted) realEvicted.status = 'jury';
            
            activeHGs = activeHGs.filter(h => h.id !== evicted.id);
            
            history.push({
                week: currentSimWeek, 
                part: 1,
                weekType: 'standard',
                summary: `Week ${currentSimWeek} (Special): ${hoh.name} won HOH. ${evicted.name} was evicted.`,
                hohId: hoh.id,
                hohName: hoh.name,
                evictedId: evicted.id,
                evictedName: evicted.name,
                // Fill required fields with HOH/Evicted to avoid undefined
                nominee1Id: evicted.id,
                nominee2Id: evicted.id,
                vetoId: hoh.id
            });
            currentSimWeek++;
        }

        // Final 3 -> Winner
        if (activeHGs.length === 3) {
            const final3 = activeHGs;
            winner = final3[0];
            const runnerUp = final3[1];
            const finalEvicted = final3[2];
            
            const realWinner = houseguests.find(h => h.id === winner.id);
            if (realWinner) realWinner.status = 'winner';
            
            const realRunnerUp = houseguests.find(h => h.id === runnerUp.id);
            // Runner up stays active
            
            const realFinalEvicted = houseguests.find(h => h.id === finalEvicted.id);
            if (realFinalEvicted) realFinalEvicted.status = 'jury';

            history.push({
                week: 14,
                part: 1,
                weekType: 'finale',
                summary: `Finale: ${winner.name} won the season!`,
                seasonWinnerId: winner.id,
                seasonWinnerName: winner.name,
                finalHohId: winner.id,
                finalHohName: winner.name,
                evictedId: finalEvicted.id,
                evictedName: finalEvicted.name,
                // Required fields
                hohId: winner.id,
                nominee1Id: finalEvicted.id,
                nominee2Id: runnerUp.id,
                vetoId: winner.id
            });
        }
    }

    return {
        seasonTitle: "Traitors USA Season 4",
        currentWeek: 14,
        currentPart: 1,
        weekType: 'finale',
        isSeasonStarted: true,
        houseguests,
        history,
        announcements: [],
        predictionWindows: {
            hohId: false,
            nominee1Id: false,
            nominee2Id: false,
            vetoId: false,
            evictedId: false,
            renomId: false
        },
        publishedEvents: ['winner'], // Mark winner as published
        weekResults: {
            seasonWinnerId: winner?.id
        }
    };
};

export const generateMockUserPredictions = (users: UserProfile[], mockState: GameState): UserProfile[] => {
    return users.map(user => {
        const predictions: Record<string, WeeklyPrediction> = { ...user.weeklyPredictions };
        const hgs = mockState.houseguests;
        
        // Helper to pick a random HG ID
        const randomHg = () => hgs[Math.floor(Math.random() * hgs.length)].id;
        
        mockState.history.forEach(week => {
            const weekKey = `w${week.week}-p${week.part}`;
            
            // 40% chance to be correct
            const getPick = (correctId: string | undefined) => {
                if (!correctId) return '';
                // If user is admin, maybe make them smarter? Nah random is fine.
                return Math.random() < 0.4 ? correctId : randomHg();
            };

            predictions[weekKey] = {
                week: week.week,
                part: week.part,
                submitted: true,
                hohId: getPick(week.hohId),
                nominee1Id: getPick(week.nominee1Id),
                nominee2Id: getPick(week.nominee2Id),
                vetoId: getPick(week.vetoId),
                evictedId: getPick(week.evictedId),
                renomId: getPick(week.renomId),
                // Finale stuff if applicable
                finalPart1Id: getPick(week.finalPart1Id),
                finalPart2Id: getPick(week.finalPart2Id),
                finalHohId: getPick(week.finalHohId),
                seasonWinnerId: getPick(week.seasonWinnerId),
            };
        });

        return {
            ...user,
            weeklyPredictions: predictions
        };
    });
};
