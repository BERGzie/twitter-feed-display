import { useState, useEffect } from 'react';

/**
 * Hook to detect available monitors
 * Note: Browser APIs don't provide direct monitor detection
 * This is a simplified version that works with window.screen
 * For full multi-monitor support, Electron would be needed
 */
export const useMonitorDetection = () => {
  const [monitors, setMonitors] = useState([]);
  const [selectedMonitor, setSelectedMonitor] = useState(0);

  useEffect(() => {
    // Browser limitation: We can only detect the primary screen
    // In a real Electron app, we'd use screen.getAllDisplays()
    const primaryMonitor = {
      width: window.screen.width,
      height: window.screen.height,
      x: window.screen.availLeft || 0,
      y: window.screen.availTop || 0,
    };

    // For demo purposes, we'll simulate multiple monitors
    // In production with Electron, use: const { screen } = require('electron');
    // const displays = screen.getAllDisplays();
    const simulatedMonitors = [
      primaryMonitor,
      // Simulated secondary monitor (would be real in Electron)
      {
        width: 1920,
        height: 1080,
        x: primaryMonitor.width,
        y: 0,
      },
    ];

    setMonitors(simulatedMonitors);

    // Try to detect if we're on a secondary monitor
    // (This is a heuristic - not perfect)
    if (window.screenX > primaryMonitor.width / 2) {
      setSelectedMonitor(1);
    }
  }, []);

  return {
    monitors,
    selectedMonitor,
    setSelectedMonitor,
  };
};
