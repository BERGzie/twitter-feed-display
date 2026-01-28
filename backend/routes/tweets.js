import express from 'express';
import { getNextTweet, markTweetAsDisplayed, getUndisplayedCount } from '../services/tweetFetcher.js';
import { query } from '../database/db.js';
import { triggerRefresh } from '../services/scheduler.js';

const router = express.Router();

/**
 * GET /api/tweets/next
 * Get next tweet to display
 */
router.get('/next', async (req, res) => {
  try {
    const tweet = await getNextTweet();
    
    if (!tweet) {
      return res.status(404).json({ 
        message: 'No more tweets available',
        suggestion: 'Try refreshing to fetch new tweets'
      });
    }
    
    res.json(tweet);
  } catch (error) {
    console.error('Error getting next tweet:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/tweets/:tweetId/mark-displayed
 * Mark a tweet as displayed
 */
router.post('/:tweetId/mark-displayed', async (req, res) => {
  try {
    const { tweetId } = req.params;
    await markTweetAsDisplayed(tweetId);
    res.json({ success: true, tweetId });
  } catch (error) {
    console.error('Error marking tweet as displayed:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/tweets/stats
 * Get statistics about tweets
 */
router.get('/stats', async (req, res) => {
  try {
    const totalTweets = await query('SELECT COUNT(*) as count FROM tweets');
    const displayedTweets = await query('SELECT COUNT(*) as count FROM displayed_tweets');
    const undisplayedCount = await getUndisplayedCount();
    
    res.json({
      total: totalTweets[0]?.count || 0,
      displayed: displayedTweets[0]?.count || 0,
      undisplayed: undisplayedCount,
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/tweets/all
 * Get all tweets (for debugging)
 */
router.get('/all', async (req, res) => {
  try {
    const tweets = await query(`
      SELECT t.*, 
             CASE WHEN dt.tweet_id IS NOT NULL THEN 1 ELSE 0 END as displayed
      FROM tweets t
      LEFT JOIN displayed_tweets dt ON t.tweet_id = dt.tweet_id
      ORDER BY t.timestamp DESC
      LIMIT 100
    `);
    
    res.json(tweets);
  } catch (error) {
    console.error('Error getting all tweets:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/tweets/refresh
 * Manually trigger tweet refresh
 */
router.post('/refresh', async (req, res) => {
  try {
    const result = await triggerRefresh();
    res.json({ 
      success: true, 
      fetched: result.fetched,
      new: result.new 
    });
  } catch (error) {
    console.error('Error refreshing tweets:', error);
    res.status(500).json({ error: error.message });
  }
});

export { router as tweetRoutes };
