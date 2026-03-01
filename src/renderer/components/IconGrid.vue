<template>
  <div class="icon-grid">
    <AppIcon
      v-for="app in apps"
      :key="app.id"
      :app="app"
      @launch="$emit('launch', app)"
    />
  </div>
</template>

<script setup lang="ts">
import AppIcon from './AppIcon.vue';

interface AppItem {
  id: string;
  name: string;
  path: string;
  icon?: string;
  type?: 'exe' | 'url' | 'shortcut';
}

defineProps<{
  apps: AppItem[];
  title?: string;
}>();

defineEmits<{
  launch: [app: AppItem];
}>();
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
</style>
