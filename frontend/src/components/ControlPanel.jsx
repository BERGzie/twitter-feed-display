import './ControlPanel.css';

const ControlPanel = ({
  isPaused,
  onPause,
  onNext,
  onRefresh,
  stats,
  monitors,
  selectedMonitor,
  onMonitorChange,
}) => {
  return (
    <div className="control-panel">
      <div className="control-section">
        <h3>Controls</h3>
        <div className="control-buttons">
          <button onClick={onPause} className={isPaused ? 'active' : ''}>
            {isPaused ? '▶ Resume' : '⏸ Pause'}
          </button>
          <button onClick={onNext}>⏭ Next</button>
          <button onClick={onRefresh}>🔄 Refresh</button>
        </div>
      </div>

      <div className="control-section">
        <h3>Statistics</h3>
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-label">Total:</span>
            <span className="stat-value">{stats.total}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Displayed:</span>
            <span className="stat-value">{stats.displayed}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Remaining:</span>
            <span className="stat-value">{stats.undisplayed}</span>
          </div>
        </div>
      </div>

      {monitors.length > 1 && (
        <div className="control-section">
          <h3>Monitor</h3>
          <select
            value={selectedMonitor}
            onChange={(e) => onMonitorChange(parseInt(e.target.value))}
            className="monitor-select"
          >
            {monitors.map((monitor, index) => (
              <option key={index} value={index}>
                Monitor {index + 1} ({monitor.width}x{monitor.height})
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="control-section">
        <h3>Keyboard Shortcuts</h3>
        <div className="shortcuts">
          <div className="shortcut-item">
            <kbd>→</kbd> or <kbd>Space</kbd> - Next tweet
          </div>
          <div className="shortcut-item">
            <kbd>P</kbd> - Pause/Resume
          </div>
          <div className="shortcut-item">
            <kbd>R</kbd> - Refresh tweets
          </div>
          <div className="shortcut-item">
            <kbd>F</kbd> - Fullscreen
          </div>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
