<template>
  <div class="app-container">
    <header class="app-header">
      <h1>{{ title }}</h1>
      <EditModeToggle v-model:edit-mode="editMode" />
    </header>
    <main class="main-content">
      <IconGrid :apps="apps" />
    </main>
    <footer class="app-footer">
      {{ copyright }}
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import IconGrid from './components/IconGrid.vue';
import EditModeToggle from './components/EditModeToggle.vue';

interface AppItem {
  id: string;
  name: string;
  path: string;
  icon: string;
  type: 'exe' | 'url' | 'shortcut';
}

const title = ref<string>('企业应用启动器');
const copyright = ref<string>('© 2026 ShineCanShortcut. All rights reserved.');
const apps = ref<AppItem[]>([]);
const editMode = ref<boolean>(false);

const loadConfig = async (): Promise<void> => {
  try {
    if (window.electronAPI && window.electronAPI.getConfig) {
      const config = await window.electronAPI.getConfig();
      if (config) {
        title.value = config.title || title.value;
        copyright.value = config.copyright || copyright.value;
        apps.value = config.apps || [];
      }
    }
  } catch (error) {
    console.error('Failed to load config:', error);
    // Use default values on error
  }
};

onMounted(() => {
  loadConfig();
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
