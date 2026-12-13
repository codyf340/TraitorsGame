const http = require('http');
http.get('http://127.0.0.1:3000', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log('HTTP Status:', res.statusCode));
}).on('error', err => console.log('HTTP Error:', err.message));
