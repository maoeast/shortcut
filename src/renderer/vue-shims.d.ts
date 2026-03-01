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
}

interface ElectronAPI {
  getConfig: () => Promise<AppConfig>;
  launchApp: (app: AppItem) => void;
}

interface Window {
  electronAPI?: ElectronAPI;
}
