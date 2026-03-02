<template>
  <div class="icon-grid">
    <AppIcon
      v-for="(app, index) in apps"
      :key="app.id"
      :app="app"
      :edit-mode="editMode"
      :dragging="draggedIndex === index"
      :drag-over="dragOverIndex === index"
      draggable="false"
      @dragstart="(e: DragEvent) => handleDragStart(index, e)"
      @dragover.prevent="(e: DragEvent) => handleDragOver(index, e)"
      @dragenter="() => handleDragEnter(index)"
      @dragleave="handleDragLeave"
      @dragend="handleDragEnd"
      @drop="(e: DragEvent) => handleDrop(index, e)"
      @launch="$emit('launch', app)"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import AppIcon from './AppIcon.vue';

interface AppItem {
  id: string;
  name: string;
  path: string;
  icon?: string;
  type?: 'exe' | 'url' | 'shortcut';
}

interface Props {
  apps: AppItem[];
  title?: string;
  editMode?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  launch: [app: AppItem];
  swap: [fromIndex: number, toIndex: number];
}>();

const draggedIndex = ref<number | null>(null);
const dragOverIndex = ref<number | null>(null);

const handleDragStart = (index: number, event: DragEvent): void => {
  if (!props.editMode) return;
  draggedIndex.value = index;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
  }
};

const handleDragOver = (index: number, event: DragEvent): void => {
  if (!props.editMode) return;
  event.preventDefault();
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move';
  }
  dragOverIndex.value = index;
};

const handleDragEnter = (index: number): void => {
  if (!props.editMode || draggedIndex.value === null) return;
  dragOverIndex.value = index;
};

const handleDragLeave = (): void => {
  dragOverIndex.value = null;
};

const handleDragEnd = (): void => {
  draggedIndex.value = null;
  dragOverIndex.value = null;
};

const handleDrop = (index: number, event: DragEvent): void => {
  if (!props.editMode || draggedIndex.value === null) return;
  event.preventDefault();
  event.stopPropagation();
  
  if (draggedIndex.value !== index) {
    emit('swap', draggedIndex.value, index);
  }
  
  draggedIndex.value = null;
  dragOverIndex.value = null;
};
</script>

<style scoped>
.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 32px;
  max-width: 1000px;
  margin: 0 auto;
  padding: 32px;
}

@media (min-width: 1280px) {
  .icon-grid {
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  }
}

/* Drag-drop visual feedback */
.icon-grid.edit-mode .app-icon {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.icon-grid.edit-mode .app-icon.drag-over {
  box-shadow: 0 0 0 3px #409eff;
  transform: scale(1.05);
}
</style>
