# Twitter Feed Display System with QR Code Support

A production-ready application that fetches live tweets from configurable Twitter accounts and displays them one-by-one in full-screen on a secondary monitor, with QR codes linking to each tweet.

## 🎯 Features

- **Live Tweet Fetching**: Fetches tweets from configurable Twitter handles
- **Deduplication**: Ensures no tweet is ever repeated, even after restart
- **Automatic Refresh**: Fetches new tweets every hour automatically
- **QR Code Display**: Large, scannable QR codes for each tweet
- **Full-Screen Display**: Automatically detects and uses secondary monitor
- **Smooth Animations**: Fade and slide transitions between tweets
- **Manual Controls**: Keyboard shortcuts and UI controls for navigation
- **Mock Mode**: Works without Twitter API credentials for testing

## 🏗️ Architecture

```
twitter-feed-display-system/
├── backend/              # Express.js API server
│   ├── database/        # SQLite database setup
│   ├── routes/          # API routes
│   └── services/        # Business logic (fetching, scheduling)
├── frontend/            # React + Vite application
│   ├── src/
│   │   ├── components/  # React components
│   │   └── hooks/       # Custom React hooks
├── database/            # SQLite database files
├── scripts/             # Utility scripts
└── config.json          # Configuration file
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Twitter API credentials (optional - mock mode available)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd twitter-feed-display-system
   ```

2. **Install dependencies**
   ```bash
   npm run setup
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your Twitter Bearer Token (optional):
   ```env
   TWITTER_BEARER_TOKEN=your_token_here
   ```

4. **Configure Twitter handles**
   ```bash
   cp config.example.json config.json
   ```
   Edit `config.json` and add your desired Twitter handles:
   ```json
   {
     "twitterHandles": ["elonmusk", "verge", "techcrunch"]
   }
   ```

5. **Start the application**
   ```bash
   npm run dev
   ```
   This starts both backend (port 3001) and frontend (port 5173).

6. **Access the application**
   - Open `http://localhost:5173` in your browser
   - Press `F` to enter fullscreen mode
   - Use arrow keys or spacebar to navigate tweets

## 📖 Configuration

### Environment Variables (.env)

```env
# Twitter API (Optional)
TWITTER_BEARER_TOKEN=your_bearer_token

# Server
PORT=3001
FRONTEND_PORT=5173

# Display
TWEET_DISPLAY_DURATION=10000  # milliseconds
REFRESH_INTERVAL_HOURS=1

# Database
DB_PATH=./database/tweets.db
```

### Configuration File (config.json)

```json
{
  "twitterHandles": ["handle1", "handle2"],
  "displaySettings": {
    "tweetDuration": 10000,
    "transitionDuration": 500,
    "fontSize": "large",
    "theme": "dark"
  },
  "refreshInterval": {
    "hours": 1,
    "minutes": 0
  },
  "monitor": {
    "useSecondary": true,
    "monitorIndex": 1
  }
}
```

## 🔑 Twitter API Setup

### Getting Twitter API Credentials

1. Go to [Twitter Developer Portal](https://developer.twitter.com/)
2. Create a new project and app
3. Generate Bearer Token
4. Add to `.env` file

### API Limitations

- **Free Tier**: 1 request per 15 minutes per account
- **Solution**: System automatically falls back to mock mode if API is unavailable

## 🎮 Usage

### Keyboard Shortcuts

- `→` or `Space` - Next tweet
- `P` - Pause/Resume rotation
- `R` - Manually refresh tweets
- `F` - Toggle fullscreen

### Manual Controls

The control panel (top-left) provides:
- Pause/Resume button
- Next button
- Refresh button
- Statistics display
- Monitor selection (if multiple monitors detected)

## 🗄️ Database

The application uses SQLite to store:
- **tweets**: All fetched tweets
- **displayed_tweets**: Tracks which tweets have been shown
- **config**: Application configuration

Database file: `database/tweets.db`

## 🔄 How It Works

1. **Tweet Fetching**: 
   - Fetches tweets from configured handles via Twitter API v2
   - Falls back to mock tweets if API unavailable
   - Stores all tweets in SQLite database

2. **Deduplication**:
   - Tracks displayed tweet IDs in `displayed_tweets` table
   - Only shows tweets that haven't been displayed
   - Persists across restarts

3. **Display**:
   - Shows one tweet at a time in full-screen
   - Generates QR code for tweet URL
   - Auto-advances after configured duration

4. **Scheduler**:
   - Runs in background using node-cron
   - Fetches new tweets at configured interval
   - Only adds new tweets to queue

## 🧪 Testing

### Mock Mode

The application works without Twitter API credentials:
- Generates realistic mock tweets
- Perfect for demos and testing
- No rate limits

### Test with Multiple Handles

1. Add 5-10 handles to `config.json`
2. Run `npm run dev`
3. Check that tweets from all handles appear
4. Verify deduplication works

## 🐛 Troubleshooting

### No tweets appearing
- Check that handles are configured in `config.json`
- Verify database is initialized (`database/tweets.db` exists)
- Check browser console for errors

### QR codes not scanning
- Ensure QR code is large enough (minimum 300x300px)
- Check that tweet URLs are valid
- Try increasing QR code size in code

### Monitor detection not working
- Browser limitations: Full monitor detection requires Electron
- Current version uses window.screen API (limited)
- For production multi-monitor support, use Electron version

### API rate limits
- System automatically falls back to mock mode
- Consider upgrading Twitter API tier
- Reduce number of handles or refresh frequency

## 📦 Production Build

```bash
# Build frontend
cd frontend
npm run build

# Start production server
cd ../backend
npm start
```

## 🔧 Development

### Project Structure

- `backend/`: Express.js API server
- `frontend/`: React + Vite frontend
- `database/`: SQLite database files
- `scripts/`: Utility scripts

### Adding Features

1. Backend routes: `backend/routes/`
2. Frontend components: `frontend/src/components/`
3. Services: `backend/services/`

## 📝 API Endpoints

- `GET /api/health` - Health check
- `GET /api/tweets/next` - Get next tweet to display
- `POST /api/tweets/:tweetId/mark-displayed` - Mark tweet as displayed
- `GET /api/tweets/stats` - Get statistics
- `POST /api/tweets/refresh` - Manually refresh tweets
- `GET /api/config` - Get configuration
- `PUT /api/config` - Update configuration

## 🎨 Customization

### Styling
- Modify `frontend/src/components/TweetDisplay.css`
- Uses Tailwind CSS for utility classes

### Display Duration
- Change `tweetDuration` in `config.json`
- Or set `TWEET_DISPLAY_DURATION` in `.env`

### Refresh Interval
- Modify `refreshInterval` in `config.json`
- Format: `{ "hours": 1, "minutes": 0 }`

## 📄 License

MIT

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

**Note**: For full multi-monitor support in production, consider using the Electron version which provides better monitor detection and window positioning capabilities.
