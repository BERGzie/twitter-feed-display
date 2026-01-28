import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QRCode from 'qrcode.react';
import './TweetDisplay.css';

const TweetDisplay = ({ tweet, error, isPaused, monitors, selectedMonitor }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    // Position window on selected monitor if available
    if (selectedMonitor && containerRef.current) {
      // Note: Browser security prevents programmatic window positioning
      // This would require Electron for full control
      // For now, we'll use CSS to position on the correct monitor
      const monitor = monitors[selectedMonitor];
      if (monitor) {
        // In a browser, we can't directly position windows
        // This is a placeholder for Electron implementation
        console.log('Target monitor:', monitor);
      }
    }
  }, [selectedMonitor, monitors]);

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatTweetText = (text) => {
    if (!text) return '';
    
    // Split by newlines and preserve them
    return text.split('\n').map((line, index) => (
      <span key={index}>
        {line.split(' ').map((word, wordIndex) => {
          // Check if word is a URL
          const urlPattern = /(https?:\/\/[^\s]+)/g;
          if (urlPattern.test(word)) {
            return (
              <a
                key={wordIndex}
                href={word}
                target="_blank"
                rel="noopener noreferrer"
                className="tweet-link"
              >
                {word}
              </a>
            );
          }
          // Check if word is a hashtag
          if (word.startsWith('#')) {
            return (
              <span key={wordIndex} className="tweet-hashtag">
                {word}
              </span>
            );
          }
          // Check if word is a mention
          if (word.startsWith('@')) {
            return (
              <span key={wordIndex} className="tweet-mention">
                {word}
              </span>
            );
          }
          return word + ' ';
        })}
        {index < text.split('\n').length - 1 && <br />}
      </span>
    ));
  };

  return (
    <div ref={containerRef} className="tweet-display-container">
      <AnimatePresence mode="wait">
        {error ? (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="tweet-error"
          >
            <h2>⚠️ {error}</h2>
            <p>Press R to refresh or check your configuration.</p>
          </motion.div>
        ) : tweet ? (
          <motion.div
            key={tweet.tweet_id}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.5 }}
            className="tweet-card"
          >
            <div className="tweet-content">
              <div className="tweet-header">
                <div className="tweet-author">
                  <span className="author-handle">@{tweet.author_handle}</span>
                  <span className="tweet-timestamp">{formatDate(tweet.timestamp)}</span>
                </div>
              </div>
              
              <div className="tweet-text">
                {formatTweetText(tweet.text)}
              </div>
            </div>

            <div className="tweet-qr">
              <div className="qr-container">
                <QRCode
                  value={tweet.tweet_url}
                  size={300}
                  level="H"
                  includeMargin={true}
                  renderAs="svg"
                />
                <p className="qr-label">Scan to view on Twitter</p>
              </div>
            </div>

            {isPaused && (
              <div className="pause-indicator">
                ⏸️ PAUSED
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="tweet-loading"
          >
            <div className="loading-spinner"></div>
            <p>Loading tweets...</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TweetDisplay;
