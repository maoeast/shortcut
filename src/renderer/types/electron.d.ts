// Electron API interface for IPC communication
export interface IElectronAPI {
  launchApp: (appPath: string) => Promise<void>;
  openUrl: (url: string) => Promise<void>;
  checkPathExists: (path: string) => Promise<boolean>;
  getConfig: () => Promise<AppConfig>;
  saveConfig: (config: AppConfig) => Promise<void>;
  verifyPassword: (password: string) => Promise<boolean>;
  setPassword: (password: string) => Promise<boolean>;
  showPasswordDialog: () => Promise<string | null>;
}

// WindowElectronApi interface for type-safe IPC methods (used for contextBridge)
export interface WindowElectronApi {
  launchApp: (appPath: string) => Promise<void>;
  openUrl: (url: string) => Promise<void>;
  checkPathExists: (path: string) => Promise<boolean>;
  getConfig: () => Promise<AppConfig>;
  saveConfig: (config: AppConfig) => Promise<void>;
  verifyPassword: (password: string) => Promise<boolean>;
}

// Application configuration structure
export interface AppConfig {
  apps: AppItem[];
  title: string;
  copyright: string;
  passwordHash?: string;
}

// Individual app item in configuration
export interface AppItem {
  id: string;
  name: string;
  path: string;
  icon?: string;
  url?: string;
  description?: string;
  type?: 'exe' | 'url' | 'shortcut';
}

// Extend Window interface to include electronAPI
declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}

// Ensure this file is treated as a module
export {};
