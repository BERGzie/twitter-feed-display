/**
 * Reset database script
 * WARNING: This will delete all tweets and displayed history
 */
import { run } from '../backend/database/db.js';
import { initDatabase } from '../backend/database/db.js';
import { existsSync, unlinkSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_PATH = process.env.DB_PATH || join(__dirname, '../database/tweets.db');

console.log('⚠️  WARNING: This will delete all data!');
console.log('Resetting database...');

try {
  // Delete database file
  if (existsSync(DB_PATH)) {
    unlinkSync(DB_PATH);
    console.log('Deleted existing database file');
  }
  
  // Reinitialize
  await initDatabase();
  console.log('✅ Database reset successfully!');
} catch (error) {
  console.error('❌ Error resetting database:', error);
  process.exit(1);
}

process.exit(0);
