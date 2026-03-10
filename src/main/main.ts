import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';
import { migrateConfig } from './config-migration';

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
  
  // Open DevTools in development
  if (!app.isPackaged) {
    mainWindow.webContents.openDevTools();
  }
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

  // Get config handler with migration support
  ipcMain.handle('get-config', async (): Promise<any> => {
    try {
      const userDataPath = app.getPath('userData');
      const configPath = path.join(userDataPath, 'config.json');
      
      // Check if config exists, if not copy default
      try {
        await fs.access(configPath);
      } catch {
        // Config doesn't exist, copy default
        const defaultConfigPath = path.join(__dirname, '../../src/config/config.json');
        try {
          const defaultConfig = await fs.readFile(defaultConfigPath, 'utf-8');
          await fs.mkdir(userDataPath, { recursive: true });
          await fs.writeFile(configPath, defaultConfig, 'utf-8');
        } catch (copyError) {
          // Ignore copy errors, will use fallback
        }
      }
      
      const data = await fs.readFile(configPath, 'utf-8');
      const config = JSON.parse(data);
      
      // Migrate to multi-page structure if needed
      const migrated = migrateConfig(config);
      return migrated;
    } catch (error) {
      // Return defaults with test apps if config doesn't exist
      return {
        pages: [{
          id: `page_${Date.now()}`,
          name: '首页',
          apps: [
            { id: 'app_1', name: 'Chrome', path: 'https://www.google.com', type: 'url', description: 'Google 浏览器' },
            { id: 'app_2', name: 'GitHub', path: 'https://github.com', type: 'url', description: '代码托管' },
            { id: 'app_3', name: 'Stack Overflow', path: 'https://stackoverflow.com', type: 'url', description: '开发者社区' }
          ]
        }],
        title: '企业应用启动器',
        copyright: '© 2026 ShineCan'
      };
    }
  });

  /**
   * Configuration file location:
   * - Windows: %APPDATA%/shinecanshortcut/config.json
   * - Linux: ~/.config/shinecanshortcut/config.json
   * 
   * Users can backup/restore by copying this file.
   * The file is stored in Electron's userData directory for cross-platform compatibility.
   * 
   * Atomic write pattern: config.json.tmp -> config.json (prevents corruption on crash)
   * Accepts multi-page config structure with pages array
   */

  // Save config handler with atomic write pattern
  ipcMain.handle('save-config', async (_event, config: any): Promise<void> => {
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

  // Set password handler
  // Allows setting initial password or changing existing password
  ipcMain.handle('set-password', async (_event, newPassword: string): Promise<boolean> => {
    try {
      const userDataPath = app.getPath('userData');
      const configPath = path.join(userDataPath, 'config.json');
      const tmpPath = configPath + '.tmp';

      // Read current config
      let config: Record<string, unknown>;
      try {
        const data = await fs.readFile(configPath, 'utf-8');
        config = JSON.parse(data);
      } catch {
        // Config doesn't exist, create with defaults
        config = {
          apps: [],
          title: '企业应用启动器',
          copyright: '© 2026 ShineCan'
        };
      }

      // Hash password using SHA256
      const passwordHash = crypto.createHash('sha256').update(newPassword).digest('hex');

      // Add passwordHash field to config
      config.passwordHash = passwordHash;

      // Write to temporary file first
      await fs.writeFile(tmpPath, JSON.stringify(config, null, 2), 'utf-8');
      // Atomic rename
      await fs.rename(tmpPath, configPath);

      return true;
    } catch (error) {
      console.error('Failed to set password:', error);
      return false;
    }
  });

  /**
   * Get active page ID handler
   * Returns the currently active page ID from the config
   * Note: Active page state is stored in renderer (volatile), this is for persistence
   */
  ipcMain.handle('get-active-page', async (): Promise<string | null> => {
    try {
      const userDataPath = app.getPath('userData');
      const configPath = path.join(userDataPath, 'config.json');
      const data = await fs.readFile(configPath, 'utf-8');
      const config = JSON.parse(data);
      
      // Return activePageId if stored, null otherwise
      return config.activePageId || null;
    } catch {
      // Return null if config doesn't exist
      return null;
    }
  });

  /**
   * Set active page ID handler
   * Stores the currently active page ID in the config
   */
  ipcMain.handle('set-active-page', async (_event, pageId: string): Promise<void> => {
    try {
      const userDataPath = app.getPath('userData');
      const configPath = path.join(userDataPath, 'config.json');
      const tmpPath = configPath + '.tmp';

      // Read current config
      let config: Record<string, unknown>;
      try {
        const data = await fs.readFile(configPath, 'utf-8');
        config = JSON.parse(data);
      } catch {
        // Config doesn't exist, create with defaults
        config = {
          pages: [{ id: pageId, name: 'Home', apps: [] }],
          title: '企业应用启动器',
          copyright: '© 2026 ShineCan'
        };
      }

      // Set active page ID
      config.activePageId = pageId;

      // Write to temporary file first
      await fs.writeFile(tmpPath, JSON.stringify(config, null, 2), 'utf-8');
      // Atomic rename
      await fs.rename(tmpPath, configPath);
    } catch (error) {
      throw new Error(`Failed to set active page: ${(error as Error).message}`);
    }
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
