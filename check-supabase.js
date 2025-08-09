// Simple test to check Supabase MCP connectivity
const https = require('https');

const supabaseUrl = 'https://bznxsazeyyjrrceaxmjo.supabase.co';
console.log(`Testing connection to: ${supabaseUrl}`);

const options = {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json'
  }
};

const req = https.request(`${supabaseUrl}/rest/v1/?apikey=DUMMY`, options, (res) => {
  console.log(`Status code: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('Response headers:', JSON.stringify(res.headers, null, 2));
    if (data) {
      try {
        console.log('Response:', JSON.parse(data));
      } catch (e) {
        console.log('Raw response:', data);
      }
    }
    
    if (res.statusCode === 200 || res.statusCode === 401) {
      console.log('✅ Supabase server is reachable!');
      console.log('📝 Note: A 401 error is expected here since we used a dummy API key.');
      console.log('    This just confirms the server exists and is responding.');
    } else {
      console.log('❌ Unable to connect to Supabase server properly.');
    }
  });
});

req.on('error', (error) => {
  console.error('Error connecting to Supabase:', error.message);
});

req.end(); 