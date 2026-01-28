import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_PATH = process.env.DB_PATH || join(__dirname, '../../database/tweets.db');
const DB_DIR = dirname(DB_PATH);

// Ensure database directory exists
if (!existsSync(DB_DIR)) {
  mkdirSync(DB_DIR, { recursive: true });
}

let db = null;

export const getDatabase = () => {
  if (!db) {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('❌ Database connection error:', err);
      } else {
        console.log('📦 Connected to SQLite database');
      }
    });
  }
  return db;
};

export const initDatabase = async () => {
  const database = getDatabase();
  
  const run = promisify(database.run.bind(database));
  const all = promisify(database.all.bind(database));
  
  // Create tables
  await run(`
    CREATE TABLE IF NOT EXISTS tweets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tweet_id TEXT UNIQUE NOT NULL,
      text TEXT NOT NULL,
      author_handle TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      tweet_url TEXT NOT NULL,
      media TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  await run(`
    CREATE TABLE IF NOT EXISTS displayed_tweets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tweet_id TEXT UNIQUE NOT NULL,
      displayed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tweet_id) REFERENCES tweets(tweet_id)
    )
  `);
  
  await run(`
    CREATE TABLE IF NOT EXISTS config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);
  
  // Create indexes for performance
  await run(`CREATE INDEX IF NOT EXISTS idx_tweet_id ON tweets(tweet_id)`);
  await run(`CREATE INDEX IF NOT EXISTS idx_displayed_tweet_id ON displayed_tweets(tweet_id)`);
  await run(`CREATE INDEX IF NOT EXISTS idx_displayed_at ON displayed_tweets(displayed_at)`);
  
  console.log('✅ Database tables initialized');
  
  return { run, all };
};

export const query = async (sql, params = []) => {
  const database = getDatabase();
  const all = promisify(database.all.bind(database));
  return await all(sql, params);
};

export const run = async (sql, params = []) => {
  const database = getDatabase();
  const runQuery = promisify(database.run.bind(database));
  return await runQuery(sql, params);
};

export const get = async (sql, params = []) => {
  const database = getDatabase();
  const getQuery = promisify(database.get.bind(database));
  return await getQuery(sql, params);
};
