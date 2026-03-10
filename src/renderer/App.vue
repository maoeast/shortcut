<template>
  <div class="app-container">
    <header class="app-header">
      <h1>{{ title }}</h1>
      <EditModeToggle v-model:edit-mode="editMode" />
    </header>
    <main class="main-content">
      <PageNavigation
        :pages="pages"
        :current-page-index="currentPageIndex"
        :edit-mode="editMode"
        @add-page="handleAddPage"
        @delete-page="handleDeletePage"
        @go-to-page="handleGoToPage"
      />
      <IconGrid 
        :apps="currentPageApps" 
        :edit-mode="editMode"
        @launch="handleLaunchApp"
        @swap="handleSwapApps"
        @delete="handleDeleteIcon"
        @add-icon="handleAddIcon"
        @edit-icon="handleEditIcon"
      />
    </main>
    <footer class="app-footer">
      {{ copyright }}
    </footer>
    <Toast 
      :message="toastMessage" 
      :visible="showToast" 
      @update:visible="showToast = $event"
    />
    <IconEditDialog
      :visible="showIconDialog"
      :edit-data="editingApp"
      @update:visible="showIconDialog = $event"
      @save="handleSaveIcon"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import IconGrid from './components/IconGrid.vue';
import EditModeToggle from './components/EditModeToggle.vue';
import PageNavigation from './components/PageNavigation.vue';
import Toast from './components/Toast.vue';
import IconEditDialog from './components/IconEditDialog.vue';
import { useUndoRedo, type UndoOperation } from './composables/useUndoRedo';
import type { AppConfig, PageConfig, AppItem } from './types/electron';

const title = ref<string>('企业应用启动器');
const copyright = ref<string>('© 2026 ShineCanShortcut. All rights reserved.');
const pages = ref<PageConfig[]>([]);
const currentPageIndex = ref<number>(0);
const editMode = ref<boolean>(false);

// Undo/Redo state management
const undoRedo = useUndoRedo();
const toastMessage = ref<string>('');
const showToast = ref<boolean>(false);

// Icon dialog state
const showIconDialog = ref<boolean>(false);
const editingApp = ref<AppItem | null>(null);

// Show toast notification
const showNotification = (message: string): void => {
  toastMessage.value = message;
  showToast.value = true;
  // Auto-dismiss after 2.5 seconds
  setTimeout(() => {
    showToast.value = false;
  }, 2500);
};

// Computed property to get apps from current page
const currentPageApps = computed<AppItem[]>(() => {
  const currentPage = pages.value[currentPageIndex.value];
  return currentPage ? currentPage.apps || [] : [];
});

// Generate unique page ID using timestamp + random string
const generatePageId = (): string => {
  return `page_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
};

// Generate default page name based on existing pages
const generateDefaultPageName = (): string => {
  const existingPages = pages.value.length;
  if (existingPages === 0) {
    return 'Home';
  }
  return `Page ${existingPages + 1}`;
};

const loadConfig = async (): Promise<void> => {
  try {
    if (window.electronAPI && window.electronAPI.getConfig) {
      const config = await window.electronAPI.getConfig();
      if (config) {
        title.value = config.title || title.value;
        copyright.value = config.copyright || copyright.value;
        
        // Handle both legacy (apps) and new (pages) structures
        if (config.pages && config.pages.length > 0) {
          pages.value = config.pages as PageConfig[];
        } else if (config.apps && Array.isArray(config.apps)) {
          // Migrate legacy config to pages structure
          pages.value = [{
            id: generatePageId(),
            name: 'Home',
            apps: config.apps as AppItem[]
          }];
        } else {
          // Create default empty structure
          pages.value = [{
            id: generatePageId(),
            name: 'Home',
            apps: []
          }];
        }
        
        // Load active page index if stored
        const activePageId = await window.electronAPI.getActivePage();
        if (activePageId) {
          const index = pages.value.findIndex(p => p.id === activePageId);
          if (index >= 0) {
            currentPageIndex.value = index;
          }
        }
      }
    }
  } catch (error) {
    console.error('Failed to load config:', error);
    // Use default values on error
    pages.value = [{
      id: generatePageId(),
      name: 'Home',
      apps: []
    }];
  }
};

// Config save wrapper for Phase 3 edit operations
const saveConfigWrapper = async (): Promise<void> => {
  try {
    if (!editMode.value) {
      throw new Error('Must be in edit mode with verified password');
    }
    
    if (!window.electronAPI) {
      throw new Error('electronAPI not available');
    }
    
    const configToSave: AppConfig = {
      pages: pages.value,
      title: title.value,
      copyright: copyright.value
    };
    
    await window.electronAPI.saveConfig(configToSave);
    
    // Persist active page ID
    const currentPage = pages.value[currentPageIndex.value];
    if (currentPage) {
      await window.electronAPI.setActivePage(currentPage.id);
    }
    
    console.log('Config saved successfully');
  } catch (error) {
    console.error('Failed to save config:', error);
    alert('保存失败：' + (error as Error).message);
  }
};

// Handle add page operation
const handleAddPage = async (): Promise<void> => {
  if (!editMode.value) {
    return;
  }
  
  const newPage: PageConfig = {
    id: generatePageId(),
    name: generateDefaultPageName(),
    apps: []
  };
  
  pages.value.push(newPage);
  currentPageIndex.value = pages.value.length - 1;
  
  // Persist the change
  await saveConfigWrapper();
  
  console.log('Added new page:', newPage.name);
};

// Handle delete page operation
const handleDeletePage = async (): Promise<void> => {
  if (!editMode.value) {
    return;
  }
  
  // Prevent deleting the last page
  if (pages.value.length <= 1) {
    alert('Cannot delete the last page');
    return;
  }
  
  const currentPage = pages.value[currentPageIndex.value];
  
  // Prevent deleting a page with apps
  if (currentPage && currentPage.apps && currentPage.apps.length > 0) {
    alert('Cannot delete a page with apps. Please move or delete all apps first.');
    return;
  }
  
  // Store the index before deletion
  const deletedIndex = currentPageIndex.value;
  
  // Remove the page
  pages.value.splice(currentPageIndex.value, 1);
  
  // Adjust current page index
  if (currentPageIndex.value >= pages.value.length) {
    currentPageIndex.value = pages.value.length - 1;
  }
  
  // Persist the change
  await saveConfigWrapper();
  
  console.log('Deleted page at index:', deletedIndex);
};

// Handle go to page navigation
const handleGoToPage = async (pageIndex: number): Promise<void> => {
  if (pageIndex >= 0 && pageIndex < pages.value.length) {
    currentPageIndex.value = pageIndex;
    // Persist the active page
    if (window.electronAPI) {
      const currentPage = pages.value[pageIndex];
      if (currentPage) {
        await window.electronAPI.setActivePage(currentPage.id);
      }
    }
  }
};

// Handle swap apps operation (drag-drop reordering)
const handleSwapApps = async (fromIndex: number, toIndex: number): Promise<void> => {
  if (!editMode.value) {
    return;
  }
  
  const currentPage = pages.value[currentPageIndex.value];
  if (!currentPage || !currentPage.apps) {
    return;
  }
  
  // Store operation data for undo
  const operation: UndoOperation = {
    type: 'move',
    timestamp: Date.now(),
    data: {
      fromIndex,
      toIndex
    }
  };
  
  // Swap the apps in the array
  const temp = currentPage.apps[fromIndex];
  currentPage.apps[fromIndex] = currentPage.apps[toIndex];
  currentPage.apps[toIndex] = temp;
  
  // Push to undo stack
  undoRedo.push(operation);
  
  // Persist the change
  await saveConfigWrapper();
  
  console.log(`Swapped apps from ${fromIndex} to ${toIndex}`);
};

// Handle delete icon operation
const handleDeleteIcon = async (appId: string): Promise<void> => {
  if (!editMode.value) {
    return;
  }
  
  const currentPage = pages.value[currentPageIndex.value];
  if (!currentPage || !currentPage.apps) {
    return;
  }
  
  // Find and store the app for undo
  const index = currentPage.apps.findIndex(app => app.id === appId);
  if (index < 0) {
    return;
  }
  
  const deletedApp = currentPage.apps[index];
  
  // Store operation data for undo
  const operation: UndoOperation = {
    type: 'delete',
    timestamp: Date.now(),
    data: {
      deletedItem: { ...deletedApp },
      deletedAtIndex: index
    }
  };
  
  // Remove the app
  currentPage.apps.splice(index, 1);
  
  // Push to undo stack
  undoRedo.push(operation);
  
  // Persist the change
  await saveConfigWrapper();
  
  console.log(`Deleted app with id: ${appId}`);
};

// Handle add icon - show dialog to add new icon
const handleAddIcon = (): void => {
  console.log('handleAddIcon called, editMode:', editMode.value);
  
  if (!editMode.value) {
    console.warn('Not in edit mode');
    alert('请先点击"编辑模式"按钮进入编辑模式');
    return;
  }
  
  // Check max 8 icons per page
  const currentPage = pages.value[currentPageIndex.value];
  if (currentPage && currentPage.apps && currentPage.apps.length >= 8) {
    alert('每页最多 8 个应用。请创建新页面或删除现有应用。');
    return;
  }
  
  editingApp.value = null;
  showIconDialog.value = true;
  console.log('Showing icon dialog');
};

// Handle edit icon - show dialog with existing icon data
const handleEditIcon = (app: AppItem): void => {
  if (!editMode.value) {
    return;
  }
  editingApp.value = app;
  showIconDialog.value = true;
};

// Handle save icon - add or update icon
const handleSaveIcon = async (app: AppItem): Promise<void> => {
  if (!editMode.value) {
    return;
  }
  
  const currentPage = pages.value[currentPageIndex.value];
  if (!currentPage || !currentPage.apps) {
    return;
  }
  
  if (editingApp.value && editingApp.value.id) {
    // Update existing icon
    const index = currentPage.apps.findIndex(a => a.id === app.id);
    if (index >= 0) {
      currentPage.apps[index] = app;
      showNotification('应用已更新');
    }
  } else {
    // Add new icon
    currentPage.apps.push(app);
    showNotification('应用已添加');
  }
  
  // Persist the change
  await saveConfigWrapper();
};

// Handle launching an app
const handleLaunchApp = async (app: AppItem): Promise<void> => {
  try {
    if (!window.electronAPI) {
      console.error('electronAPI not available');
      return;
    }
    
    if (app.type === 'url' || app.path.startsWith('http://') || app.path.startsWith('https://')) {
      // Open URL in default browser
      const url = app.type === 'url' ? app.path : app.path;
      await window.electronAPI.openUrl(url);
      console.log('Opened URL:', url);
    } else {
      // Launch executable
      await window.electronAPI.launchApp(app.path);
      console.log('Launched app:', app.name);
    }
  } catch (error) {
    console.error('Failed to launch app:', error);
    alert('启动失败：' + (error as Error).message);
  }
};

// Execute undo operation
const executeUndo = async (): Promise<void> => {
  if (!editMode.value) {
    return;
  }
  
  const operation = undoRedo.undo();
  if (!operation) {
    return;
  }
  
  const currentPage = pages.value[currentPageIndex.value];
  if (!currentPage || !currentPage.apps) {
    return;
  }
  
  if (operation.type === 'move') {
    // Reverse the move
    const { fromIndex, toIndex } = operation.data;
    if (fromIndex !== undefined && toIndex !== undefined) {
      const temp = currentPage.apps[fromIndex];
      currentPage.apps[fromIndex] = currentPage.apps[toIndex];
      currentPage.apps[toIndex] = temp;
      showNotification('Undid move');
    }
  } else if (operation.type === 'delete') {
    // Restore the deleted item
    const { deletedItem, deletedAtIndex } = operation.data;
    if (deletedItem && deletedAtIndex !== undefined) {
      currentPage.apps.splice(deletedAtIndex, 0, deletedItem);
      showNotification('Undid delete');
    }
  }
  
  // Persist the change
  await saveConfigWrapper();
};

// Execute redo operation
const executeRedo = async (): Promise<void> => {
  if (!editMode.value) {
    return;
  }
  
  const operation = undoRedo.redo();
  if (!operation) {
    return;
  }
  
  const currentPage = pages.value[currentPageIndex.value];
  if (!currentPage || !currentPage.apps) {
    return;
  }
  
  if (operation.type === 'move') {
    // Re-apply the move
    const { fromIndex, toIndex } = operation.data;
    if (fromIndex !== undefined && toIndex !== undefined) {
      const temp = currentPage.apps[fromIndex];
      currentPage.apps[fromIndex] = currentPage.apps[toIndex];
      currentPage.apps[toIndex] = temp;
      showNotification('Redid move');
    }
  } else if (operation.type === 'delete') {
    // Re-delete the item
    const { deletedItem, deletedAtIndex } = operation.data;
    if (deletedItem && deletedAtIndex !== undefined) {
      // Find the item and remove it
      const index = currentPage.apps.findIndex(app => app.id === deletedItem.id);
      if (index >= 0) {
        currentPage.apps.splice(index, 1);
        showNotification('Redid delete');
      }
    }
  }
  
  // Persist the change
  await saveConfigWrapper();
};

// Keyboard event handler for undo/redo shortcuts
const handleKeyboardEvent = (event: KeyboardEvent): void => {
  if (!editMode.value) {
    return;
  }
  
  // Check for Ctrl+Z (undo)
  if (event.ctrlKey && event.key === 'z' && !event.shiftKey) {
    event.preventDefault();
    if (undoRedo.canUndo()) {
      executeUndo();
    }
  }
  
  // Check for Ctrl+Y (redo)
  if (event.ctrlKey && event.key === 'y') {
    event.preventDefault();
    if (undoRedo.canRedo()) {
      executeRedo();
    }
  }
};

onMounted(() => {
  loadConfig();
  
  // Add keyboard listener for undo/redo shortcuts
  window.addEventListener('keydown', handleKeyboardEvent);
});

// Clear undo stack when edit mode is exited
watch(editMode, (newMode) => {
  if (!newMode) {
    undoRedo.clear();
    console.log('Edit mode exited - undo stack cleared');
  }
});
</script>

<style>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 1px solid #e0e0e0;
  background-color: #ffffff;
}

.app-header h1 {
  margin: 0;
  font-size: 24px;
  color: #333333;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 32px;
  background-color: #f5f5f5;
}

.app-footer {
  padding: 16px;
  text-align: center;
  border-top: 1px solid #e0e0e0;
  background-color: #ffffff;
  color: #999999;
  font-size: 12px;
}
</style>
