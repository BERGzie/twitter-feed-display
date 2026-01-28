/**
 * Generate mock tweets for testing/demo purposes
 * Used when Twitter API is not available or rate limited
 */

const MOCK_TWEETS_TEMPLATES = {
  default: [
    {
      text: "Just shipped a major update! 🚀 Excited to see what you think. #TechUpdate",
      timestamp: () => new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
    },
    {
      text: "The future of technology is here. Can't wait to share more details soon! 💡",
      timestamp: () => new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
    },
    {
      text: "Working on something exciting. Stay tuned! 🔥",
      timestamp: () => new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
    },
    {
      text: "Great discussion at the conference today. Innovation never stops! 🎯",
      timestamp: () => new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
    },
    {
      text: "New features coming soon. Your feedback drives our roadmap! 📈",
      timestamp: () => new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
    },
  ],
  elonmusk: [
    {
      text: "Mars is looking good today 🚀",
      timestamp: () => new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
    },
    {
      text: "Working on something revolutionary. More details soon.",
      timestamp: () => new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
    },
  ],
  verge: [
    {
      text: "Breaking: New tech announcement shakes the industry. Full story on our site.",
      timestamp: () => new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
    },
    {
      text: "Review: The latest gadget changes everything we thought we knew.",
      timestamp: () => new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
    },
  ],
  techcrunch: [
    {
      text: "Startup raises $50M Series B funding round. Here's what's next.",
      timestamp: () => new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
    },
    {
      text: "Exclusive: Inside the company that's disrupting the industry.",
      timestamp: () => new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
    },
  ],
};

/**
 * Generate mock tweets for a handle
 */
export const generateMockTweets = (handle, count = 3) => {
  const handleLower = handle.toLowerCase();
  const templates = MOCK_TWEETS_TEMPLATES[handleLower] || MOCK_TWEETS_TEMPLATES.default;
  
  const tweets = [];
  const usedIndices = new Set();
  
  for (let i = 0; i < count; i++) {
    let index;
    do {
      index = Math.floor(Math.random() * templates.length);
    } while (usedIndices.has(index) && usedIndices.size < templates.length);
    
    usedIndices.add(index);
    const template = templates[index];
    
    const tweetId = `mock_${handle}_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = typeof template.timestamp === 'function' 
      ? template.timestamp() 
      : new Date().toISOString();
    
    tweets.push({
      id: tweetId,
      text: template.text,
      created_at: timestamp,
      author_id: handle,
    });
  }
  
  return tweets;
};
