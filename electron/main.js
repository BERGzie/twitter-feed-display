/**
 * Electron Main Process
 * Use this for production deployment with full multi-monitor support
 * 
 * To use: npm install electron --save-dev
 * Then run: electron electron/main.js
 */

const { app, BrowserWindow, screen } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow = null;
let backendProcess = null;

// Start backend server
function startBackend() {
  const backendPath = path.join(__dirname, '../backend/server.js');
  backendProcess = spawn('node', [backendPath], {
    cwd: path.join(__dirname, '..'),
    stdio: 'inherit',
  });

  backendProcess.on('error', (err) => {
    console.error('Backend process error:', err);
  });
}

// Create main window
function createWindow() {
  const displays = screen.getAllDisplays();
  const secondaryDisplay = displays.find(display => display.bounds.x !== 0 || display.bounds.y !== 0) || displays[0];

  mainWindow = new BrowserWindow({
    width: secondaryDisplay.bounds.width,
    height: secondaryDisplay.bounds.height,
    x: secondaryDisplay.bounds.x,
    y: secondaryDisplay.bounds.y,
    fullscreen: true,
    frame: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // Load frontend
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../frontend/dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Handle display changes
  screen.on('display-added', () => {
    const displays = screen.getAllDisplays();
    const secondaryDisplay = displays.find(display => display.bounds.x !== 0 || display.bounds.y !== 0);
    if (secondaryDisplay && mainWindow) {
      mainWindow.setBounds(secondaryDisplay.bounds);
    }
  });
}

app.whenReady().then(() => {
  startBackend();
  
  // Wait a bit for backend to start
  setTimeout(() => {
    createWindow();
  }, 2000);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (backendProcess) {
    backendProcess.kill();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (backendProcess) {
    backendProcess.kill();
  }
});
