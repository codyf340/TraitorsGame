import http from 'http';
http.get('http://localhost:3000/api/users', (res) => {
  console.log(`Status: ${res.statusCode}`);
});
