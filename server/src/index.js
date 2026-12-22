import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { User } from './models/index.js';
const { MONGODB_URI, JWT_SECRET, CLIENT_ORIGIN, PORT = 4000 } = process.env;
try {
  if (!MONGODB_URI) throw new Error('MONGODB_URI is required.');
  const app = createApp({ jwtSecret: JWT_SECRET, clientOrigin: CLIENT_ORIGIN });
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  await User.init();
  const server = app.listen(PORT, () => console.log('DeployTrack listening on port ' + PORT));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
    server.close(async () => { await mongoose.disconnect(); process.exit(0); });
  });
} catch (e) { console.error('Startup failed:', e.message); process.exit(1); }
