import fs from 'fs';
let content = fs.readFileSync('pointsHelper.ts', 'utf-8');
content = content.replace(/Double Down Boost/g, 'Double Double X2 Boost');
fs.writeFileSync('pointsHelper.ts', content);
