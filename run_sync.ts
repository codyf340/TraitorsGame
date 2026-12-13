import fetch from 'node-fetch';
import { SCORING } from './constants';
import { recalculateUserPoints } from './pointsHelper';
import fs from 'fs';
import path from 'path';

async function run() {
    const DATA_FILE = path.join(process.cwd(), 'data', 'storage.json');
    if (!fs.existsSync(DATA_FILE)) {
        console.log('No database found.');
        return;
    }
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    let anyChanges = false;
    data.users = data.users.map((u: any) => {
        const oldPoints = u.lifetimePoints;
        const recalculated = recalculateUserPoints(u, data.gameState, data.gameState.scoring || SCORING);
        const newTotal = recalculated.pointsHistory?.reduce((sum, e) => sum + e.amount, 0) || 0;
        recalculated.lifetimePoints = newTotal;
        
        if (oldPoints !== newTotal) {
           console.log(`Fixing user ${u.username}: ${oldPoints} -> ${newTotal}`);
           anyChanges = true;
        }
        return recalculated;
    });

    if (anyChanges) {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
        console.log('Saved recalculated points!');
        
        // Let's also hit the live API if needed, or if we rely on file watch?
        // Let's print out what we found
    } else {
        console.log('No point discrepancies found.');
        // Try showing the first user's double down picks and points history
        const user = data.users.find((u: any) => u.doubleDownPicks && Object.keys(u.doubleDownPicks).length > 0);
        if (user) {
            console.log('User with double down picks:', user.username);
            console.log('Picks:', user.doubleDownPicks);
            console.log('Points History Double Down:', user.pointsHistory.filter(e => e.reason.includes('Double Down')));
        } else {
            console.log('No user has any double down picks!');
        }
    }
}
run();
