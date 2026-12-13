const fs = require('fs');
let code = fs.readFileSync('index.tsx', 'utf8');
code = code.replace(
  'console.error("App Crash:", error, errorInfo);',
  'console.error("App Crash:", error, errorInfo); fetch("/api/bugs", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({ description: "CRASH: " + error.message + " | " + errorInfo.componentStack }) }).catch(e => console.log(e));'
);
fs.writeFileSync('index.tsx', code);
