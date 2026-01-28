import express from 'express';
import { getConfig, updateConfig } from '../services/configService.js';
import { startScheduler } from '../services/scheduler.js';

const router = express.Router();

/**
 * GET /api/config
 * Get current configuration
 */
router.get('/', async (req, res) => {
  try {
    const config = await getConfig();
    res.json(config);
  } catch (error) {
    console.error('Error getting config:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/config
 * Update configuration
 */
router.put('/', async (req, res) => {
  try {
    const newConfig = req.body;
    const updatedConfig = await updateConfig(newConfig);
    
    // Restart scheduler with new interval
    await startScheduler();
    
    res.json(updatedConfig);
  } catch (error) {
    console.error('Error updating config:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/config/handles
 * Add or update Twitter handles
 */
router.post('/handles', async (req, res) => {
  try {
    const { handles } = req.body;
    
    if (!Array.isArray(handles)) {
      return res.status(400).json({ error: 'handles must be an array' });
    }
    
    const config = await getConfig();
    config.twitterHandles = handles;
    const updatedConfig = await updateConfig(config);
    
    res.json(updatedConfig);
  } catch (error) {
    console.error('Error updating handles:', error);
    res.status(500).json({ error: error.message });
  }
});

export { router as configRoutes };
