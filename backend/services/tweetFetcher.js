import axios from 'axios';
import dotenv from 'dotenv';
import { run, query, get } from '../database/db.js';
import { getConfig } from './configService.js';
import { generateMockTweets } from './mockTweets.js';

dotenv.config();

const TWITTER_API_BASE = 'https://api.twitter.com/2';
const BEARER_TOKEN = process.env.TWITTER_BEARER_TOKEN;

/**
 * Check if Twitter API credentials are available
 */
export const hasTwitterCredentials = () => {
  return !!BEARER_TOKEN;
};

/**
 * Fetch tweets from Twitter API v2
 */
const fetchTweetsFromAPI = async (handle) => {
  if (!BEARER_TOKEN) {
    throw new Error('Twitter Bearer Token not configured');
  }

  try {
    // Get user ID from handle
    const userResponse = await axios.get(
      `${TWITTER_API_BASE}/users/by/username/${handle}`,
      {
        headers: {
          Authorization: `Bearer ${BEARER_TOKEN}`,
        },
      }
    );

    const userId = userResponse.data.data.id;

    // Fetch recent tweets
    const tweetsResponse = await axios.get(
      `${TWITTER_API_BASE}/users/${userId}/tweets`,
      {
        headers: {
          Authorization: `Bearer ${BEARER_TOKEN}`,
        },
        params: {
          max_results: 10,
          'tweet.fields': 'created_at,author_id,public_metrics',
          expansions: 'author_id',
        },
      }
    );

    return tweetsResponse.data.data || [];
  } catch (error) {
    console.error(`Error fetching tweets for ${handle}:`, error.message);
    if (error.response) {
      console.error('API Response:', error.response.status, error.response.data);
    }
    throw error;
  }
};

/**
 * Process and store tweets
 */
const processTweets = async (tweets, handle) => {
  const newTweets = [];
  
  for (const tweet of tweets) {
    const tweetId = tweet.id;
    
    // Check if tweet already exists
    const existing = await get('SELECT * FROM tweets WHERE tweet_id = ?', [tweetId]);
    
    if (!existing) {
      const tweetData = {
        tweet_id: tweetId,
        text: tweet.text,
        author_handle: handle,
        timestamp: tweet.created_at || new Date().toISOString(),
        tweet_url: `https://twitter.com/${handle}/status/${tweetId}`,
        media: tweet.attachments ? JSON.stringify(tweet.attachments) : null,
      };
      
      await run(
        `INSERT INTO tweets (tweet_id, text, author_handle, timestamp, tweet_url, media)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          tweetData.tweet_id,
          tweetData.text,
          tweetData.author_handle,
          tweetData.timestamp,
          tweetData.tweet_url,
          tweetData.media,
        ]
      );
      
      newTweets.push(tweetData);
    }
  }
  
  return newTweets;
};

/**
 * Fetch tweets for all configured handles
 */
export const fetchTweetsForHandles = async () => {
  const config = await getConfig();
  const handles = config.twitterHandles || [];
  
  if (handles.length === 0) {
    console.log('⚠️  No Twitter handles configured');
    return { fetched: 0, new: 0 };
  }
  
  let totalFetched = 0;
  let totalNew = 0;
  
  const useAPI = hasTwitterCredentials();
  
  if (!useAPI) {
    console.log('📝 Using mock mode (no Twitter API credentials)');
  }
  
  for (const handle of handles) {
    try {
      let tweets = [];
      
      if (useAPI) {
        console.log(`🔍 Fetching tweets for @${handle}...`);
        tweets = await fetchTweetsFromAPI(handle);
      } else {
        // Use mock tweets
        console.log(`🎭 Generating mock tweets for @${handle}...`);
        tweets = generateMockTweets(handle, 3);
      }
      
      totalFetched += tweets.length;
      
      const newTweets = await processTweets(tweets, handle);
      totalNew += newTweets.length;
      
      if (newTweets.length > 0) {
        console.log(`✅ Added ${newTweets.length} new tweets from @${handle}`);
      }
      
      // Rate limiting for free API (1 request per 15 minutes)
      if (useAPI && handles.length > 1) {
        await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
      }
    } catch (error) {
      console.error(`❌ Error processing @${handle}:`, error.message);
      
      // Fallback to mock on API error
      if (useAPI) {
        console.log(`🎭 Falling back to mock tweets for @${handle}`);
        const mockTweets = generateMockTweets(handle, 3);
        const newTweets = await processTweets(mockTweets, handle);
        totalNew += newTweets.length;
      }
    }
  }
  
  console.log(`📊 Fetch complete: ${totalFetched} fetched, ${totalNew} new`);
  return { fetched: totalFetched, new: totalNew };
};

/**
 * Get next tweet to display (not yet displayed)
 */
export const getNextTweet = async () => {
  const result = await query(`
    SELECT t.* 
    FROM tweets t
    LEFT JOIN displayed_tweets dt ON t.tweet_id = dt.tweet_id
    WHERE dt.tweet_id IS NULL
    ORDER BY t.timestamp DESC
    LIMIT 1
  `);
  
  return result.length > 0 ? result[0] : null;
};

/**
 * Mark tweet as displayed
 */
export const markTweetAsDisplayed = async (tweetId) => {
  await run(
    'INSERT OR IGNORE INTO displayed_tweets (tweet_id) VALUES (?)',
    [tweetId]
  );
};

/**
 * Get all undisplayed tweets count
 */
export const getUndisplayedCount = async () => {
  const result = await get(`
    SELECT COUNT(*) as count
    FROM tweets t
    LEFT JOIN displayed_tweets dt ON t.tweet_id = dt.tweet_id
    WHERE dt.tweet_id IS NULL
  `);
  
  return result?.count || 0;
};
