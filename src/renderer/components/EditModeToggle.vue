<template>
  <div class="edit-mode-toggle">
    <button
      v-if="!editMode"
      @click="enableEditMode"
      class="toggle-button edit-mode-btn"
      type="button"
    >
      编辑模式
    </button>
    <button
      v-else
      @click="disableEditMode"
      class="toggle-button exit-edit-btn"
      type="button"
    >
      完成编辑
    </button>

    <!-- Password Dialog Modal -->
    <div v-if="showPasswordModal" class="modal-overlay" @click="cancelPassword">
      <div class="modal-content" @click.stop>
        <h3 class="modal-title">密码验证</h3>
        <p class="modal-message">请输入密码以启用编辑模式</p>
        <input
          ref="passwordInput"
          v-model="password"
          type="password"
          class="password-input"
          placeholder="请输入密码"
          @keyup.enter="submitPassword"
          autofocus
        />
        <div class="modal-actions">
          <button @click="cancelPassword" class="btn-cancel" type="button">取消</button>
          <button @click="submitPassword" class="btn-confirm" type="button">确认</button>
        </div>
        <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits, ref, nextTick } from 'vue';

interface Props {
  editMode: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'update:edit-mode': [newValue: boolean];
}>();

const showPasswordModal = ref(false);
const password = ref('');
const errorMessage = ref('');
const passwordInput = ref<HTMLInputElement | null>(null);

const enableEditMode = async (): Promise<void> => {
  showPasswordModal.value = true;
  errorMessage.value = '';
  password.value = '';
  
  // Focus the input after modal shows
  await nextTick();
  passwordInput.value?.focus();
};

const disableEditMode = (): void => {
  emit('update:edit-mode', false);
};

const cancelPassword = (): void => {
  showPasswordModal.value = false;
  password.value = '';
  errorMessage.value = '';
};

const submitPassword = async (): Promise<void> => {
  if (!password.value) {
    errorMessage.value = '请输入密码';
    return;
  }
  
  try {
    // Call IPC to verify password
    const verified = window.electronAPI && await window.electronAPI.verifyPassword(password.value);
    
    if (verified) {
      showPasswordModal.value = false;
      emit('update:edit-mode', true);
    } else {
      errorMessage.value = '密码错误，请重试';
      password.value = '';
    }
  } catch (error) {
    console.error('Failed to verify password:', error);
    errorMessage.value = '密码验证失败，请重试';
  }
};
</script>

<style scoped>
.edit-mode-toggle {
  display: flex;
  align-items: center;
}

.toggle-button {
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.edit-mode-btn {
  background-color: #409eff;
  color: #ffffff;
}

.edit-mode-btn:hover {
  background-color: #66b1ff;
}

.exit-edit-btn {
  background-color: #67c23a;
  color: #ffffff;
}

.exit-edit-btn:hover {
  background-color: #85ce61;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal-content {
  background: #ffffff;
  border-radius: 8px;
  padding: 24px;
  min-width: 320px;
  max-width: 400px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.modal-title {
  margin: 0 0 12px 0;
  font-size: 18px;
  color: #333333;
  text-align: center;
}

.modal-message {
  margin: 0 0 16px 0;
  font-size: 14px;
  color: #666666;
  text-align: center;
}

.password-input {
  width: 100%;
  padding: 10px 12px;
  font-size: 14px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  outline: none;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.password-input:focus {
  border-color: #409eff;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
}

.btn-cancel,
.btn-confirm {
  padding: 8px 16px;
  font-size: 14px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel {
  background-color: #f5f5f5;
  color: #666666;
}

.btn-cancel:hover {
  background-color: #e0e0e0;
}

.btn-confirm {
  background-color: #409eff;
  color: #ffffff;
}

.btn-confirm:hover {
  background-color: #66b1ff;
}

.error-message {
  margin: 12px 0 0 0;
  font-size: 12px;
  color: #f56c6c;
  text-align: center;
}
</style>
