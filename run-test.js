import fs from 'fs';
const code = fs.readFileSync('firebase.ts', 'utf-8');
fs.writeFileSync('firebase.ts', code.replace(/import\.meta\.env/g, 'process.env'));
