// Test Socket.io connection
const io = require('socket.io-client');

console.log(' Testing Socket.io connection...');

const socket = io('http://localhost:3000', {
  path: '/api/socket',
  addTrailingSlash: false,
});

socket.on('connect', () => {
  console.log('✅ Connected to Socket.io server!');
  console.log('Socket ID:', socket.id);
  
  // Test join
  socket.emit('join', { usn: 'TEST001', name: 'Test User' });
  console.log(' Sent join event');
  
  setTimeout(() => {
    console.log(' Socket.io is working!');
    socket.disconnect();
    process.exit(0);
  }, 2000);
});

socket.on('connect_error', (error) => {
  console.error('❌ Connection error:', error.message);
  process.exit(1);
});

socket.on('disconnect', () => {
  console.log('👋 Disconnected');
});

setTimeout(() => {
  console.error('⏱️  Connection timeout');
  process.exit(1);
}, 10000);
