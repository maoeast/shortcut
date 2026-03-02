<template>
  <transition name="toast">
    <div v-if="visible" class="toast-container" :class="positionClass">
      <div class="toast-content">
        <span class="toast-message">{{ message }}</span>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  message: string;
  visible: boolean;
  position?: 'bottom-center' | 'top-center' | 'bottom-right' | 'top-right';
  duration?: number;
}

const props = withDefaults(defineProps<Props>(), {
  position: 'bottom-center',
  duration: 2500
});

const emit = defineEmits<{
  'update:visible': [value: boolean];
}>();

// Compute position class
const positionClass = computed(() => {
  switch (props.position) {
    case 'top-center':
      return 'toast-top-center';
    case 'bottom-right':
      return 'toast-bottom-right';
    case 'top-right':
      return 'toast-top-right';
    default:
      return 'toast-bottom-center';
  }
});
</script>

<style scoped>
.toast-container {
  position: fixed;
  z-index: 9999;
  pointer-events: none;
}

.toast-top-center {
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
}

.toast-bottom-center {
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
}

.toast-top-right {
  top: 24px;
  right: 24px;
}

.toast-bottom-right {
  bottom: 24px;
  right: 24px;
}

.toast-content {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background-color: rgba(51, 51, 51, 0.95);
  color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
  max-width: 400px;
  pointer-events: auto;
}

.toast-message {
  color: #ffffff;
}

/* Toast transitions */
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(20px);
}

.toast-enter-to {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

.toast-leave-from {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(20px);
}

/* For non-centered positions */
.toast-top-right .toast-enter-from,
.toast-top-right .toast-leave-to,
.toast-bottom-right .toast-enter-from,
.toast-bottom-right .toast-leave-to {
  transform: translateY(20px);
}
</style>
