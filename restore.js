import { execSync } from 'child_process';
try {
  execSync('git checkout components/AdminDashboard.tsx');
  console.log('Restored AdminDashboard.tsx');
} catch (e) {
  console.error(e);
}
