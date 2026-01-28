/**
 * Electron Preload Script
 * Provides safe API for renderer process
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getDisplays: () => ipcRenderer.invoke('get-displays'),
  setWindowBounds: (bounds) => ipcRenderer.invoke('set-window-bounds', bounds),
});
