import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  launchApp: (appPath: string) => ipcRenderer.invoke('launch-app', appPath),
  openUrl: (url: string) => ipcRenderer.invoke('open-url', url),
  checkPathExists: (path: string) => ipcRenderer.invoke('check-path', path),
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config: object) => ipcRenderer.invoke('save-config', config),
  verifyPassword: (password: string) => ipcRenderer.invoke('verify-password', password),
  setPassword: (password: string) => ipcRenderer.invoke('set-password', password),
  showPasswordDialog: () => ipcRenderer.invoke('show-password-dialog'),
  getActivePage: () => ipcRenderer.invoke('get-active-page'),
  setActivePage: (pageId: string) => ipcRenderer.invoke('set-active-page')
});
