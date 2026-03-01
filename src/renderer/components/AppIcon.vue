<template>
  <div class="app-icon" @click="handleLaunch" role="button" tabindex="0" @keyup.enter="handleLaunch" @keyup.space="handleLaunch">
    <img :src="app.icon" :alt="app.name" class="icon-img" />
    <span class="app-name">{{ app.name }}</span>
    <span v-if="!exists" class="error-tooltip">
      应用不存在 / Application not found
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { AppItem, IElectronAPI } from '../types/electron';

const props = defineProps<{
  app: AppItem;
}>();

const exists = ref<boolean>(true);

const handleLaunch = async (): Promise<void> => {
  const electronAPI = (window as Window & { electronAPI?: IElectronAPI }).electronAPI;
  
  if (!electronAPI) {
    alert('Electron API not available');
    return;
  }

  try {
    if (props.app.type === 'url') {
      await electronAPI.openUrl(props.app.path);
    } else {
      // Check if path exists first
      const pathExists = await electronAPI.checkPathExists(props.app.path);
      if (!pathExists) {
        exists.value = false;
        return;
      }
      await electronAPI.launchApp(props.app.path);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    alert(`无法启动应用 / Failed to launch: ${errorMessage}`);
  }
};
</script>

<style scoped>
.app-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  padding: 16px;
  border-radius: 8px;
  position: relative;
  transition: background-color 0.2s ease;
}

.app-icon:hover {
  background-color: #f5f5f5;
}

.icon-img {
  width: 96px;
  height: 96px;
  object-fit: contain;
  margin-bottom: 12px;
}

.app-name {
  font-size: 14px;
  color: #666;
  text-align: center;
  word-break: break-word;
  max-width: 120px;
}

.error-tooltip {
  position: absolute;
  top: -30px;
  left: 50%;
  transform: translateX(-50%);
  background-color: #f44336;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.2s ease, visibility 0.2s ease;
}

.app-icon:not(.exists):hover .error-tooltip,
.error-tooltip {
  opacity: 1;
  visibility: visible;
}
</style>
