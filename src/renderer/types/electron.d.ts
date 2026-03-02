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
  // Page navigation handlers
  getActivePage: () => Promise<string | null>;
  setActivePage: (pageId: string) => Promise<void>;
}

// WindowElectronApi interface for type-safe IPC methods (used for contextBridge)
export interface WindowElectronApi {
  launchApp: (appPath: string) => Promise<void>;
  openUrl: (url: string) => Promise<void>;
  checkPathExists: (path: string) => Promise<boolean>;
  getConfig: () => Promise<AppConfig>;
  saveConfig: (config: AppConfig) => Promise<void>;
  verifyPassword: (password: string) => Promise<boolean>;
  // Page navigation handlers
  getActivePage: () => Promise<string | null>;
  setActivePage: (pageId: string) => Promise<void>;
}

// Page configuration for multi-page support
export interface PageConfig {
  id: string;
  name: string;
  apps: AppItem[];
}

// Application configuration structure
// Supports both legacy (apps array) and new (pages array) formats
export interface AppConfig {
  // New multi-page structure (preferred)
  pages?: PageConfig[];
  
  // Legacy single-page structure (deprecated, kept for backward compatibility)
  apps?: AppItem[];
  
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
