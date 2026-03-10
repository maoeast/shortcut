<template>
  <div class="icon-grid" @dblclick="handleGridDoubleClick">
    <AppIcon
      v-for="(app, index) in apps"
      :key="app.id"
      :app="app"
      :edit-mode="editMode"
      :dragging="draggedIndex === index"
      :drag-over="dragOverIndex === index"
      @dblclick.stop="handleIconDoubleClick(app)"
      @dragstart="onDragStart"
      @dragenter="onDragEnter"
      @dragleave="handleDragLeave"
      @dragend="handleDragEnd"
      @drop="onDrop"
      @launch="$emit('launch', app)"
      @delete="$emit('delete', app.id)"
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
  delete: [appId: string];
  'edit-icon': [app: AppItem];
  'add-icon': [];
}>();

const draggedIndex = ref<number | null>(null);
const dragOverIndex = ref<number | null>(null);

const getIndexFromEvent = (event: Event): number | null => {
  const target = event.target as HTMLElement;
  const iconElement = target.closest('.app-icon');
  if (iconElement && iconElement.parentElement) {
    const children = Array.from(iconElement.parentElement.children);
    return children.indexOf(iconElement);
  }
  return null;
};

const onDragStart = (event: Event): void => {
  if (!props.editMode) return;
  const index = getIndexFromEvent(event);
  if (index !== null) {
    draggedIndex.value = index;
  }
  const dragEvent = event as DragEvent;
  if (dragEvent.dataTransfer) {
    dragEvent.dataTransfer.effectAllowed = 'move';
  }
};

const onDragEnter = (event: Event): void => {
  if (!props.editMode || draggedIndex.value === null) return;
  const index = getIndexFromEvent(event);
  if (index !== null) {
    dragOverIndex.value = index;
  }
};

const handleDragLeave = (): void => {
  dragOverIndex.value = null;
};

const handleDragEnd = (): void => {
  draggedIndex.value = null;
  dragOverIndex.value = null;
};

const onDrop = (event: Event): void => {
  if (!props.editMode || draggedIndex.value === null) return;
  event.preventDefault();
  event.stopPropagation();
  
  const dropIndex = getIndexFromEvent(event);
  if (dropIndex !== null && draggedIndex.value !== dropIndex) {
    emit('swap', draggedIndex.value, dropIndex);
  }
  
  draggedIndex.value = null;
  dragOverIndex.value = null;
};

const handleIconDoubleClick = (app: AppItem): void => {
  if (!props.editMode) return;
  emit('edit-icon', app);
};

const handleGridDoubleClick = (event: MouseEvent): void => {
  if (!props.editMode) return;
  const target = event.target as HTMLElement;
  if (target === event.currentTarget) {
    emit('add-icon');
  }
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

.icon-grid.edit-mode .app-icon {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.icon-grid.edit-mode .app-icon.drag-over {
  box-shadow: 0 0 0 3px #409eff;
  transform: scale(1.05);
}
</style>
