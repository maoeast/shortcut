<template>
  <div class="icon-grid">
    <div 
      v-for="app in apps" 
      :key="app.id" 
      class="icon-item"
      @click="launchApp(app)"
      role="button"
      tabindex="0"
      @keyup.enter="launchApp(app)"
      @keyup.space="launchApp(app)"
    >
      <div class="icon-wrapper">
        <img :src="app.icon" :alt="app.name" class="icon-image" />
      </div>
      <span class="icon-label">{{ app.name }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
interface AppItem {
  id: string;
  name: string;
  path: string;
  icon: string;
  type: 'exe' | 'url' | 'shortcut';
}

defineProps<{
  apps: AppItem[];
}>();

const emit = defineEmits<{
  launch: [app: AppItem];
}>();

const launchApp = (app: AppItem): void => {
  if (window.electronAPI && window.electronAPI.launchApp) {
    window.electronAPI.launchApp(app);
  }
  emit('launch', app);
};
</script>

<style scoped>
.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 24px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px;
}

.icon-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  cursor: pointer;
  border-radius: 8px;
  transition: background-color 0.2s ease;
}

.icon-item:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.icon-item:focus {
  outline: 2px solid #409eff;
  outline-offset: 2px;
}

.icon-wrapper {
  width: 96px;
  height: 96px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}

.icon-image {
  width: 96px;
  height: 96px;
  object-fit: contain;
}

.icon-label {
  font-size: 14px;
  color: #333333;
  text-align: center;
  word-break: break-word;
  max-width: 96px;
  line-height: 1.4;
}

/* Responsive adjustments */
@media (min-width: 1920px) {
  .icon-grid {
    grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
    gap: 32px;
  }
  
  .icon-wrapper,
  .icon-image {
    width: 112px;
    height: 112px;
  }
  
  .icon-label {
    font-size: 15px;
    max-width: 112px;
  }
}

@media (max-width: 1280px) {
  .icon-grid {
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
    gap: 16px;
  }
  
  .icon-wrapper,
  .icon-image {
    width: 80px;
    height: 80px;
  }
  
  .icon-label {
    font-size: 12px;
    max-width: 80px;
  }
}

@media (max-width: 768px) {
  .icon-grid {
    grid-template-columns: repeat(auto-fill, minmax(72px, 1fr));
    gap: 12px;
    padding: 8px;
  }
  
  .icon-item {
    padding: 8px;
  }
  
  .icon-wrapper,
  .icon-image {
    width: 72px;
    height: 72px;
  }
  
  .icon-label {
    font-size: 11px;
    max-width: 72px;
  }
}
</style>
