<template>
  <div 
    class="app-icon" 
    :class="{ 'edit-mode': editMode, 'dragging': dragging, 'drag-over': dragOver }"
    @click="handleLaunch" 
    role="button" 
    tabindex="0" 
    @keyup.enter="handleLaunch" 
    @keyup.space="handleLaunch"
    draggable="false"
  >
    <!-- Grip indicator - visible only in edit mode -->
    <div v-if="editMode" class="grip-indicator">
      <span class="grip-dot"></span>
      <span class="grip-dot"></span>
      <span class="grip-dot"></span>
    </div>
    
    <img :src="app.icon" :alt="app.name" class="icon-img" draggable="false" />
    <span class="app-name">{{ app.name }}</span>
    <span v-if="!exists" class="error-tooltip">
      应用不存在 / Application not found
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { AppItem, IElectronAPI } from '../types/electron';

const props = defineProps<{
  app: AppItem;
  editMode?: boolean;
  dragging?: boolean;
  dragOver?: boolean;
}>();

const exists = ref<boolean>(true);

const handleLaunch = async (): Promise<void> => {
  // Don't launch in edit mode
  if (props.editMode) {
    return;
  }
  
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

/* Edit mode styles */
.app-icon.edit-mode {
  cursor: grab;
}

.app-icon.edit-mode:active {
  cursor: grabbing;
}

.app-icon.dragging {
  opacity: 0.5;
}

/* Drag-over highlight */
.app-icon.drag-over {
  box-shadow: 0 0 0 3px #409eff;
  transform: scale(1.05);
  background-color: rgba(64, 158, 255, 0.1);
}

/* Grip indicator */
.grip-indicator {
  position: absolute;
  top: 4px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 3px;
  padding: 4px 8px;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 4px;
  opacity: 0;
  transition: opacity 0.2s ease;
  pointer-events: none;
}

.app-icon.edit-mode:hover .grip-indicator {
  opacity: 1;
}

.grip-dot {
  width: 4px;
  height: 4px;
  background-color: #ffffff;
  border-radius: 50%;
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
