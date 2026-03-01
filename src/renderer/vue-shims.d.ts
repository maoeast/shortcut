declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

interface AppItem {
  id: string;
  name: string;
  path: string;
  icon: string;
  type: 'exe' | 'url' | 'shortcut';
}

interface AppConfig {
  apps: AppItem[];
  title: string;
  copyright: string;
  passwordHash?: string;
}

interface ElectronAPI {
  launchApp: (appPath: string) => Promise<void>;
  openUrl: (url: string) => Promise<void>;
  checkPathExists: (path: string) => Promise<boolean>;
  getConfig: () => Promise<AppConfig>;
  saveConfig: (config: AppConfig) => Promise<void>;
  verifyPassword: (password: string) => Promise<boolean>;
  setPassword: (password: string) => Promise<boolean>;
  showPasswordDialog: () => Promise<string | null>;
}

interface Window {
  electronAPI?: ElectronAPI;
}
