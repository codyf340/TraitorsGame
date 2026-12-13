const http = require('http');

const updateWinnerPick = (userId, hgId) => {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/users',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data }));
    });
    req.on('error', reject);
    req.write(JSON.stringify({ id: userId, username: userId, winnerPickId: hgId }));
    req.end();
  });
};

Promise.all([
  updateWinnerPick('user3', 'hg-2'),
  updateWinnerPick('user4', 'hg-2')
]).then(console.log).catch(console.error);
