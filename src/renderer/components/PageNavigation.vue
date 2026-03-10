<template>
  <div class="page-navigation">
    <div class="page-nav-controls">
      <button
        class="nav-btn"
        @click="goToPreviousPage"
        :disabled="currentPageIndex <= 0"
        title="Previous page"
      >
        ‹
      </button>
      
      <div class="page-indicator">
        <span class="page-text">Page {{ currentPageIndex + 1 }} of {{ totalPages }}</span>
      </div>
      
      <button
        class="nav-btn"
        @click="goToNextPage"
        :disabled="currentPageIndex >= totalPages - 1"
        title="Next page"
      >
        ›
      </button>
    </div>
    
    <div class="page-actions">
      <!-- Add Page button - only visible in edit mode -->
      <button
        v-if="editMode"
        class="btn-add-page"
        @click="handleAddPage"
        :disabled="!editMode"
      >
        <span class="icon">+</span>
        <span class="label">Add Page</span>
      </button>
      
      <!-- Delete Page button - only visible in edit mode, disabled if page has apps -->
      <button
        v-if="editMode"
        class="btn-delete-page"
        @click="handleDeletePage"
        :disabled="!editMode || currentPageHasApps || totalPages <= 1"
        :title="deleteButtonTitle"
      >
        <span class="icon">−</span>
        <span class="label">Delete Page</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { PageConfig } from '../types/electron';

interface Props {
  pages: PageConfig[];
  currentPageIndex: number;
  editMode: boolean;
}

interface Emits {
  'add-page': [];
  'delete-page': [];
  'go-to-page': [pageIndex: number];
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const totalPages = computed(() => props.pages.length);

const currentPageHasApps = computed(() => {
  const currentPage = props.pages[props.currentPageIndex];
  return currentPage && currentPage.apps && currentPage.apps.length > 0;
});

const deleteButtonTitle = computed(() => {
  if (props.totalPages <= 1) {
    return 'Cannot delete the last page';
  }
  if (currentPageHasApps.value) {
    return 'Cannot delete a page with apps';
  }
  return 'Delete this page';
});

const goToPreviousPage = (): void => {
  if (props.currentPageIndex > 0) {
    emit('go-to-page', props.currentPageIndex - 1);
  }
};

const goToNextPage = (): void => {
  if (props.currentPageIndex < props.totalPages - 1) {
    emit('go-to-page', props.currentPageIndex + 1);
  }
};

const handleAddPage = (): void => {
  if (props.editMode) {
    emit('add-page');
  }
};

const handleDeletePage = (): void => {
  if (props.editMode && !currentPageHasApps.value && props.totalPages > 1) {
    emit('delete-page');
  }
};
</script>

<style scoped>
.page-navigation {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  background-color: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
  border-top: 1px solid #e0e0e0;
}

.page-nav-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.nav-btn {
  width: 36px;
  height: 36px;
  border: 1px solid #d0d0d0;
  border-radius: 6px;
  background-color: #ffffff;
  color: #333333;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-btn:hover:not(:disabled) {
  background-color: #409eff;
  border-color: #409eff;
  color: #ffffff;
}

.nav-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.page-indicator {
  display: flex;
  align-items: center;
}

.page-text {
  font-size: 14px;
  font-weight: 500;
  color: #555555;
}

.page-actions {
  display: flex;
  gap: 8px;
}

.btn-add-page,
.btn-delete-page {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border: 1px solid #d0d0d0;
  border-radius: 6px;
  background-color: #ffffff;
  color: #333333;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-add-page:hover:not(:disabled) {
  background-color: #4CAF50;
  border-color: #4CAF50;
  color: #ffffff;
}

.btn-delete-page:hover:not(:disabled) {
  background-color: #f44336;
  border-color: #f44336;
  color: #ffffff;
}

.btn-add-page:disabled,
.btn-delete-page:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: #f0f0f0;
}

.icon {
  font-size: 16px;
  font-weight: bold;
  line-height: 1;
}

.label {
  font-weight: 500;
}
</style>
