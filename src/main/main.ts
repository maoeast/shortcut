import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 800,
    minHeight: 600,
    title: '企业应用启动器',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
}

// Validate path to prevent directory traversal attacks
function validatePath(inputPath: string): void {
  if (inputPath.includes('..')) {
    throw new Error('Invalid path: directory traversal not allowed');
  }
  if (path.isAbsolute(inputPath)) {
    throw new Error('Invalid path: must be relative path');
  }
}

// Validate URL protocol
function validateUrl(url: string): void {
  try {
    const parsedUrl = new URL(url);
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw new Error('Invalid URL protocol: only http and https allowed');
    }
  } catch {
    throw new Error('Invalid URL format');
  }
}

// Setup IPC handlers
function setupIpcHandlers(): void {
  // Launch application handler
  ipcMain.handle('launch-app', async (_event, appPath: string): Promise<void> => {
    try {
      validatePath(appPath);
      const result = await shell.openPath(appPath);
      if (result) {
        throw new Error(`Failed to launch app: ${result}`);
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('Invalid path')) {
        throw error;
      }
      throw new Error(`Failed to launch application: ${(error as Error).message}`);
    }
  });

  // Open URL handler
  ipcMain.handle('open-url', async (_event, url: string): Promise<void> => {
    try {
      validateUrl(url);
      await shell.openExternal(url);
    } catch (error) {
      throw new Error(`Failed to open URL: ${(error as Error).message}`);
    }
  });

  // Check path existence handler
  ipcMain.handle('check-path', async (_event, checkPath: string): Promise<boolean> => {
    try {
      await fs.access(checkPath);
      return true;
    } catch {
      return false;
    }
  });

  // Get config handler
  ipcMain.handle('get-config', async (): Promise<Record<string, unknown>> => {
    try {
      const userDataPath = app.getPath('userData');
      const configPath = path.join(userDataPath, 'config.json');
      const data = await fs.readFile(configPath, 'utf-8');
      return JSON.parse(data);
    } catch {
      // Return defaults if config doesn't exist
      return {
        apps: [],
        title: '企业应用启动器',
        copyright: '© 2026 ShineCan'
      };
    }
  });

  // Save config handler with atomic write pattern
  ipcMain.handle('save-config', async (_event, config: Record<string, unknown>): Promise<void> => {
    try {
      const userDataPath = app.getPath('userData');
      const configPath = path.join(userDataPath, 'config.json');
      const tmpPath = configPath + '.tmp';
      
      // Write to temporary file first
      await fs.writeFile(tmpPath, JSON.stringify(config, null, 2), 'utf-8');
      // Atomic rename
      await fs.rename(tmpPath, configPath);
    } catch (error) {
      throw new Error(`Failed to save config: ${(error as Error).message}`);
    }
  });

  // Password verification handler
  ipcMain.handle('verify-password', async (_event, inputPassword: string): Promise<boolean> => {
    try {
      const userDataPath = app.getPath('userData');
      const configPath = path.join(userDataPath, 'config.json');
      const data = await fs.readFile(configPath, 'utf-8');
      const config = JSON.parse(data);
      
      if (!config.passwordHash) {
        // No password set, allow access
        return true;
      }
      
      const inputHash = crypto.createHash('sha256').update(inputPassword).digest('hex');
      return inputHash === config.passwordHash;
    } catch {
      return false;
    }
  });

  // Show password dialog handler
  // Note: Actual password input is handled in renderer with custom modal
  // This handler just signals the renderer to show the password input
  ipcMain.handle('show-password-dialog', async (): Promise<string> => {
    // Return a signal for renderer to show custom password modal
    // The actual password input happens in the Vue component
    return '__SHOW_PASSWORD_INPUT__';
  });
    
    if (result.response === 0) {
      // User clicked OK, renderer should show password input
      // Return a special value to indicate user agreed to enter password
      // Actually, we need a different approach - let's use dialog.showMessageBox 
      // just for confirmation and have password entered in renderer
      
      // For MVP: use plain dialog.showMessageBox without text input
      // User experience: click OK, then enter password in custom UI
      return '__SHOW_PASSWORD_INPUT__';
    }
    return null;
  });
}

app.whenReady().then(() => {
  setupIpcHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
