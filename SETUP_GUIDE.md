# Setup Guide - Twitter Feed Display System

## Step-by-Step Installation

### 1. Prerequisites Check

Ensure you have:
- ✅ Node.js 18 or higher (`node --version`)
- ✅ npm 9 or higher (`npm --version`)
- ✅ Git (optional, for version control)

### 2. Project Setup

```bash
# Navigate to project directory
cd twitter-feed-display-system

# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

**Or use the setup script:**
```bash
npm run setup
```

### 3. Environment Configuration

```bash
# Copy example environment file
cp .env.example .env

# Edit .env file (optional - works without Twitter API)
# Add your Twitter Bearer Token if you have one
```

### 4. Application Configuration

```bash
# Copy example config file
cp config.example.json config.json

# Edit config.json with your Twitter handles
# Example:
{
  "twitterHandles": ["elonmusk", "verge", "techcrunch"]
}
```

### 5. Database Initialization

The database will be created automatically on first run, but you can initialize it manually:

```bash
node scripts/init-db.js
```

### 6. Start the Application

**Development Mode (recommended for first run):**
```bash
npm run dev
```

This starts:
- Backend server on `http://localhost:3001`
- Frontend dev server on `http://localhost:5173`

**Production Mode:**
```bash
# Build frontend first
cd frontend
npm run build
cd ..

# Start backend
cd backend
npm start
```

### 7. Access the Application

1. Open browser: `http://localhost:5173`
2. Press `F` for fullscreen
3. Use arrow keys or spacebar to navigate

## Twitter API Setup (Optional)

### Getting API Credentials

1. Visit [Twitter Developer Portal](https://developer.twitter.com/)
2. Sign in with your Twitter account
3. Create a new Project
4. Create a new App within the project
5. Go to "Keys and Tokens"
6. Generate "Bearer Token"
7. Copy token to `.env` file:
   ```
   TWITTER_BEARER_TOKEN=your_token_here
   ```

### API Limitations

- **Free Tier**: 1 request per 15 minutes per account
- **Solution**: System uses mock mode when API unavailable

## Troubleshooting

### Port Already in Use

If port 3001 or 5173 is in use:

1. Change ports in `.env`:
   ```
   PORT=3002
   FRONTEND_PORT=5174
   ```

2. Update `frontend/vite.config.js` proxy target

### Database Errors

```bash
# Reset database (WARNING: deletes all data)
node scripts/reset-db.js
```

### Module Not Found Errors

```bash
# Reinstall dependencies
rm -rf node_modules backend/node_modules frontend/node_modules
npm run setup
```

### Twitter API Errors

- Check Bearer Token is correct
- Verify API access level
- System will automatically use mock mode

### Monitor Detection Issues

- Browser version has limited monitor detection
- For full support, use Electron version (see below)

## Electron Setup (Optional - Better Monitor Support)

For production deployment with full multi-monitor support:

```bash
# Install Electron
npm install electron --save-dev

# Run Electron version
electron electron/main.js
```

## Verification Checklist

After setup, verify:

- [ ] Backend server starts without errors
- [ ] Frontend loads in browser
- [ ] Database file created (`database/tweets.db`)
- [ ] Tweets appear (mock or real)
- [ ] QR codes display correctly
- [ ] Keyboard shortcuts work
- [ ] Control panel visible
- [ ] Statistics update

## Next Steps

1. **Configure Handles**: Add your Twitter handles to `config.json`
2. **Customize Display**: Adjust `tweetDuration` and other settings
3. **Test QR Codes**: Scan QR codes to verify they work
4. **Set Up Scheduler**: Verify hourly refresh works
5. **Deploy**: Follow production build instructions

## Getting Help

- Check `README.md` for detailed documentation
- Review error messages in console
- Check database for stored tweets
- Verify configuration files are valid JSON

## Common Issues

### No Tweets Appearing
- Check `config.json` has handles
- Verify database initialized
- Check browser console for errors
- Try manual refresh (R key)

### QR Codes Not Scanning
- Ensure QR code is fully visible
- Check tweet URLs are valid
- Try increasing QR code size

### Scheduler Not Working
- Check cron expression in logs
- Verify refresh interval in config
- Check backend logs for errors

---

**Ready to go!** Start with `npm run dev` and open `http://localhost:5173`
