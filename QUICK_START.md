# Quick Start Guide

Get up and running in 5 minutes!

## 1. Install Dependencies

```bash
npm run setup
```

## 2. Configure (Optional)

```bash
# Copy config file
cp config.example.json config.json

# Edit config.json with your Twitter handles
# Or leave default handles for demo
```

## 3. Start Application

```bash
npm run dev
```

## 4. Open Browser

Navigate to: `http://localhost:5173`

## 5. Use the App

- **Press F**: Enter fullscreen
- **Press → or Space**: Next tweet
- **Press P**: Pause/Resume
- **Press R**: Refresh tweets

## That's It! 🎉

The app works in **mock mode** by default (no Twitter API needed).

### To Use Real Twitter API (Optional)

1. Get Bearer Token from [Twitter Developer Portal](https://developer.twitter.com/)
2. Add to `.env` file:
   ```
   TWITTER_BEARER_TOKEN=your_token_here
   ```
3. Restart the app

## Troubleshooting

**Port in use?** Change ports in `.env`

**No tweets?** Check `config.json` has handles

**Database error?** Run `npm run init-db`

---

For detailed setup, see [SETUP_GUIDE.md](./SETUP_GUIDE.md)
