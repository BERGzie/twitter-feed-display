import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { run, get } from '../database/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const CONFIG_PATH = join(__dirname, '../../config.json');
const DEFAULT_CONFIG = {
  twitterHandles: ['elonmusk', 'verge', 'techcrunch'],
  displaySettings: {
    tweetDuration: 10000,
    transitionDuration: 500,
    fontSize: 'large',
    theme: 'dark',
  },
  refreshInterval: {
    hours: 1,
    minutes: 0,
  },
  monitor: {
    useSecondary: true,
    monitorIndex: 1,
  },
};

/**
 * Load config from file
 */
export const loadConfig = () => {
  if (existsSync(CONFIG_PATH)) {
    try {
      const content = readFileSync(CONFIG_PATH, 'utf-8');
      return { ...DEFAULT_CONFIG, ...JSON.parse(content) };
    } catch (error) {
      console.error('Error loading config:', error);
      return DEFAULT_CONFIG;
    }
  }
  return DEFAULT_CONFIG;
};

/**
 * Save config to file
 */
export const saveConfig = (config) => {
  try {
    writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error saving config:', error);
    return false;
  }
};

/**
 * Get config (from file or database)
 */
export const getConfig = async () => {
  // Try database first
  try {
    const dbConfig = await get('SELECT value FROM config WHERE key = ?', ['main']);
    if (dbConfig) {
      return JSON.parse(dbConfig.value);
    }
  } catch (error) {
    // Fallback to file
  }
  
  return loadConfig();
};

/**
 * Update config
 */
export const updateConfig = async (newConfig) => {
  const currentConfig = await getConfig();
  const updatedConfig = { ...currentConfig, ...newConfig };
  
  // Save to both file and database
  saveConfig(updatedConfig);
  
  try {
    await run(
      'INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)',
      ['main', JSON.stringify(updatedConfig)]
    );
  } catch (error) {
    console.error('Error saving config to database:', error);
  }
  
  return updatedConfig;
};
