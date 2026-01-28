import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { initDatabase } from './database/db.js';
import { tweetRoutes } from './routes/tweets.js';
import { configRoutes } from './routes/config.js';
import { startScheduler } from './services/scheduler.js';
import { fetchTweetsForHandles } from './services/tweetFetcher.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(join(__dirname, '../frontend/dist')));

// Initialize database
await initDatabase();

// Routes
app.use('/api/tweets', tweetRoutes);
app.use('/api/config', configRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, '../frontend/dist/index.html'));
});

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Database initialized`);
  
  // Initial fetch on startup
  try {
    await fetchTweetsForHandles();
    console.log('✅ Initial tweet fetch completed');
  } catch (error) {
    console.error('⚠️  Initial fetch error:', error.message);
  }
  
  // Start scheduler
  startScheduler();
  console.log('⏰ Scheduler started');
});
