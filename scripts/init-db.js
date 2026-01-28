/**
 * Initialize database script
 * Run this to set up the database manually
 */
import { initDatabase } from '../backend/database/db.js';

console.log('Initializing database...');
await initDatabase();
console.log('✅ Database initialized successfully!');
process.exit(0);
