import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import TweetDisplay from './components/TweetDisplay';
import ControlPanel from './components/ControlPanel';
import { useMonitorDetection } from './hooks/useMonitorDetection';
import './App.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

function App() {
  const [currentTweet, setCurrentTweet] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [stats, setStats] = useState({ total: 0, displayed: 0, undisplayed: 0 });
  const [error, setError] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { monitors, selectedMonitor, setSelectedMonitor } = useMonitorDetection();

  // Fetch next tweet
  const fetchNextTweet = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE}/tweets/next`);
      setCurrentTweet(response.data);
      setError(null);
    } catch (err) {
      if (err.response?.status === 404) {
        setError('No more tweets available. Try refreshing.');
      } else {
        setError(err.message);
      }
    }
  }, []);

  // Mark tweet as displayed and get next
  const markAndNext = useCallback(async () => {
    if (!currentTweet) return;

    try {
      await axios.post(`${API_BASE}/tweets/${currentTweet.tweet_id}/mark-displayed`);
      await fetchNextTweet();
    } catch (err) {
      console.error('Error marking tweet:', err);
    }
  }, [currentTweet, fetchNextTweet]);

  // Load stats
  const loadStats = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE}/tweets/stats`);
      setStats(response.data);
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchNextTweet();
    loadStats();
  }, [fetchNextTweet, loadStats]);

  // Auto-advance timer
  useEffect(() => {
    if (isPaused || !currentTweet) return;

    const duration = 10000; // 10 seconds default
    const timer = setTimeout(() => {
      markAndNext();
    }, duration);

    return () => clearTimeout(timer);
  }, [currentTweet, isPaused, markAndNext]);

  // Refresh stats periodically
  useEffect(() => {
    const interval = setInterval(loadStats, 30000); // Every 30 seconds
    return () => clearInterval(interval);
  }, [loadStats]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        markAndNext();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setIsPaused(!isPaused);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRefresh();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isPaused, markAndNext]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      });
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      });
    }
  };

  const handleRefresh = async () => {
    try {
      await axios.post(`${API_BASE}/tweets/refresh`);
      await fetchNextTweet();
      await loadStats();
    } catch (err) {
      console.error('Error refreshing:', err);
    }
  };

  return (
    <div className="app-container">
      {!isFullscreen && (
        <ControlPanel
          isPaused={isPaused}
          onPause={() => setIsPaused(!isPaused)}
          onNext={markAndNext}
          onRefresh={handleRefresh}
          stats={stats}
          monitors={monitors}
          selectedMonitor={selectedMonitor}
          onMonitorChange={setSelectedMonitor}
        />
      )}
      
      <TweetDisplay
        tweet={currentTweet}
        error={error}
        isPaused={isPaused}
        monitors={monitors}
        selectedMonitor={selectedMonitor}
      />
    </div>
  );
}

export default App;
