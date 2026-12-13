import { execSync } from 'child_process';
console.log(execSync('git log -p -1 App.tsx').toString());
