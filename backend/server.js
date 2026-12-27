import 'dotenv/config';
import http from 'http';
import app from './src/app.js';
import connectDB from './src/config/db.js';
import User from './src/models/User.js';
import { initSocket } from './src/socket/chatSocket.js';

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  // Socket.IO shares the Express server, so one port serves both
  const server = http.createServer(app);
  initSocket(server);
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});