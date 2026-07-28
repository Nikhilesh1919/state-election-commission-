const http = require('http');

const url = 'http://localhost:5000/api/employees?districtId=1&departmentId=1&officeId=3&excludeElectionId=2';

http.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('Status Code:', res.statusCode);
    console.log('Headers:', res.headers);
    console.log('Body:', data);
  });
}).on('error', (err) => {
  console.error('Error fetching:', err.message);
});
