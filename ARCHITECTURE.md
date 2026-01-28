# System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ TweetDisplay │  │ControlPanel  │  │MonitorDetect│     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│         │                  │                   │            │
│         └──────────────────┼───────────────────┘            │
│                            │                                │
│                    HTTP/REST API                            │
└────────────────────────────┼────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                   Backend (Express.js)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │Tweet Routes  │  │Config Routes │  │Health Check  │     │
│  └──────┬───────┘  └──────┬───────┘  └──────────────┘     │
│         │                 │                                 │
│         └────────┬────────┘                                 │
│                  │                                          │
│  ┌───────────────┼──────────────────────────────────────┐  │
│  │              Services Layer                           │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────┐  │  │
│  │  │TweetFetcher  │  │  Scheduler   │  │  Config  │  │  │
│  │  └──────┬───────┘  └──────┬───────┘  └────┬─────┘  │  │
│  └─────────┼─────────────────┼───────────────┼────────┘  │
│            │                 │                │            │
└────────────┼─────────────────┼────────────────┼────────────┘
             │                 │                │
             ▼                 ▼                ▼
┌─────────────────────────────────────────────────────────────┐
│                    Data Layer                                │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              SQLite Database                          │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────┐  │   │
│  │  │   tweets     │  │displayed_    │  │  config  │  │   │
│  │  │              │  │  tweets      │  │          │  │   │
│  │  └──────────────┘  └──────────────┘  └──────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│              External Services                               │
│  ┌──────────────┐              ┌──────────────┐           │
│  │ Twitter API  │              │  Mock Mode   │           │
│  │     v2       │              │  (Fallback) │           │
│  └──────────────┘              └──────────────┘           │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### Tweet Fetching Flow

```
1. Scheduler triggers (hourly)
   │
   ▼
2. TweetFetcher.getTweetsForHandles()
   │
   ├─→ Check API credentials
   │   │
   │   ├─→ Has credentials? ──→ Fetch from Twitter API v2
   │   │                         │
   │   └─→ No credentials? ────→ Generate Mock Tweets
   │
   ▼
3. Process each tweet
   │
   ├─→ Check if tweet exists in DB
   │   │
   │   ├─→ Exists? ──→ Skip
   │   │
   │   └─→ New? ────→ Insert into tweets table
   │
   ▼
4. Return new tweet count
```

### Display Flow

```
1. Frontend requests next tweet
   │
   ▼
2. GET /api/tweets/next
   │
   ▼
3. Query: Get first unseen tweet
   │
   ├─→ SELECT from tweets
   │   LEFT JOIN displayed_tweets
   │   WHERE displayed_tweets.tweet_id IS NULL
   │   ORDER BY timestamp DESC
   │   LIMIT 1
   │
   ▼
4. Return tweet to frontend
   │
   ▼
5. Frontend displays tweet
   │
   ├─→ Show tweet text
   ├─→ Show author & timestamp
   ├─→ Generate QR code
   └─→ Auto-advance after duration
   │
   ▼
6. Mark tweet as displayed
   │
   ├─→ POST /api/tweets/:id/mark-displayed
   │
   ▼
7. Insert into displayed_tweets table
```

## Component Architecture

### Backend Services

**TweetFetcher Service**
- `fetchTweetsFromAPI()` - Twitter API v2 integration
- `processTweets()` - Store new tweets
- `getNextTweet()` - Get unseen tweet
- `markTweetAsDisplayed()` - Track displayed tweets
- `hasTwitterCredentials()` - Check API availability

**Scheduler Service**
- `startScheduler()` - Initialize cron job
- `triggerRefresh()` - Manual refresh
- `stopScheduler()` - Stop scheduler

**Config Service**
- `getConfig()` - Load configuration
- `updateConfig()` - Save configuration
- `loadConfig()` - Read from file
- `saveConfig()` - Write to file

### Frontend Components

**TweetDisplay**
- Renders tweet content
- Generates QR codes
- Handles animations
- Formats tweet text

**ControlPanel**
- Manual controls
- Statistics display
- Monitor selection
- Keyboard shortcuts

**useMonitorDetection Hook**
- Detects available monitors
- Manages monitor selection
- Provides monitor info

## Database Schema

```sql
-- Tweets table
CREATE TABLE tweets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tweet_id TEXT UNIQUE NOT NULL,
  text TEXT NOT NULL,
  author_handle TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  tweet_url TEXT NOT NULL,
  media TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Displayed tweets tracking
CREATE TABLE displayed_tweets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tweet_id TEXT UNIQUE NOT NULL,
  displayed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tweet_id) REFERENCES tweets(tweet_id)
);

-- Configuration
CREATE TABLE config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Indexes for performance
CREATE INDEX idx_tweet_id ON tweets(tweet_id);
CREATE INDEX idx_displayed_tweet_id ON displayed_tweets(tweet_id);
CREATE INDEX idx_displayed_at ON displayed_tweets(displayed_at);
```

## API Endpoints

### Tweet Endpoints
- `GET /api/tweets/next` - Get next unseen tweet
- `POST /api/tweets/:id/mark-displayed` - Mark as displayed
- `GET /api/tweets/stats` - Get statistics
- `GET /api/tweets/all` - Get all tweets (debug)
- `POST /api/tweets/refresh` - Manual refresh

### Config Endpoints
- `GET /api/config` - Get configuration
- `PUT /api/config` - Update configuration
- `POST /api/config/handles` - Update handles

### System
- `GET /api/health` - Health check

## Security Considerations

1. **API Keys**: Stored in environment variables
2. **Input Validation**: Handle validation on backend
3. **SQL Injection**: Parameterized queries
4. **CORS**: Configured for development
5. **Error Handling**: Graceful fallbacks

## Scalability

- **Database**: SQLite suitable for single-instance deployment
- **Caching**: Config caching in memory
- **Rate Limiting**: Built-in Twitter API rate limit handling
- **Horizontal Scaling**: Can be adapted for PostgreSQL/MySQL

## Deployment Architecture

### Development
```
Frontend (Vite Dev Server) ──→ Backend (Express) ──→ SQLite
     Port 5173                      Port 3001
```

### Production
```
Frontend (Built Static) ──→ Backend (Express) ──→ SQLite
   Served by Express          Port 3001
```

### Electron (Optional)
```
Electron App ──→ Backend (Express) ──→ SQLite
  (Bundled)        (Spawned Process)
```

## Performance Optimizations

1. **Database Indexing**: Fast queries on tweet_id
2. **Efficient Queries**: Only fetch unseen tweets
3. **Lazy Loading**: Load tweets on demand
4. **Config Caching**: Reduce file I/O
5. **Connection Pooling**: SQLite connection reuse

---

This architecture supports:
- ✅ Clean separation of concerns
- ✅ Modular and maintainable code
- ✅ Easy testing and debugging
- ✅ Scalable design
- ✅ Production-ready structure
