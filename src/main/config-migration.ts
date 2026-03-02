// Config migration utility for multi-page support
// Migrates legacy single-page configs to multi-page structure

import type { AppConfig, PageConfig, AppItem } from '../renderer/types/electron';

/**
 * Generate a unique page ID
 * Uses timestamp + random string for uniqueness
 */
function generatePageId(): string {
  return `page_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Generate default page name based on existing pages
 */
function generateDefaultPageName(existingPages: number): string {
  if (existingPages === 0) {
    return 'Home';
  }
  return `Page ${existingPages + 1}`;
}

/**
 * Migrate legacy single-page config to multi-page structure
 * 
 * @param config - AppConfig that may have legacy apps array
 * @returns Migrated AppConfig with pages structure
 */
export function migrateConfig(config: AppConfig): AppConfig {
  // If already has pages structure, no migration needed
  if (config.pages && config.pages.length > 0) {
    return config;
  }
  
  // If has legacy apps array, migrate it
  if (config.apps && Array.isArray(config.apps)) {
    const newPage: PageConfig = {
      id: generatePageId(),
      name: generateDefaultPageName(0),
      apps: config.apps
    };
    
    // Return migrated config with pages structure
    const migrated: AppConfig = {
      pages: [newPage],
      title: config.title,
      copyright: config.copyright
    };
    
    // Preserve password hash if exists
    if (config.passwordHash) {
      migrated.passwordHash = config.passwordHash;
    }
    
    return migrated;
  }
  
  // If no apps or pages, create empty default structure
  const defaultPage: PageConfig = {
    id: generatePageId(),
    name: 'Home',
    apps: []
  };
  
  return {
    pages: [defaultPage],
    title: config.title || '企业应用启动器',
    copyright: config.copyright || '© 2026 ShineCan'
  };
}

/**
 * Get apps from config (handles both legacy and new structure)
 * 
 * @param config - AppConfig
 * @returns Array of apps (from first page for legacy compatibility)
 */
export function getAppsFromConfig(config: AppConfig): AppItem[] {
  if (config.pages && config.pages.length > 0) {
    return config.pages[0].apps || [];
  }
  return config.apps || [];
}

/**
 * Set apps in config (handles both legacy and new structure)
 * 
 * @param config - AppConfig to modify
 * @param apps - New apps array
 * @returns Modified AppConfig
 */
export function setAppsInConfig(config: AppConfig, apps: AppItem[]): AppConfig {
  if (config.pages && config.pages.length > 0) {
    config.pages[0].apps = apps;
  } else {
    config.apps = apps;
  }
  return config;
}

/**
 * Validate page configuration
 */
export function validatePage(page: PageConfig): boolean {
  return (
    typeof page.id === 'string' &&
    typeof page.name === 'string' &&
    Array.isArray(page.apps)
  );
}

/**
 * Validate AppConfig structure
 */
export function validateConfig(config: AppConfig): boolean {
  // Check required fields
  if (!config.title || typeof config.title !== 'string') {
    return false;
  }
  
  if (!config.copyright || typeof config.copyright !== 'string') {
    return false;
  }
  
  // Validate pages if present
  if (config.pages) {
    if (!Array.isArray(config.pages) || config.pages.length === 0) {
      return false;
    }
    return config.pages.every(validatePage);
  }
  
  // Validate legacy apps if present
  if (config.apps) {
    if (!Array.isArray(config.apps)) {
      return false;
    }
  }
  
  return true;
}
