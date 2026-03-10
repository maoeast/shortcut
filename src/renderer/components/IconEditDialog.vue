<template>
  <div class="dialog-overlay" v-if="visible" @click.self="handleCancel">
    <div class="dialog-content">
      <div class="dialog-header">
        <h3>{{ isEditing ? '编辑应用' : '添加应用' }}</h3>
        <button class="close-btn" @click="handleCancel">&times;</button>
      </div>
      
      <form @submit.prevent="handleSubmit" class="dialog-form">
        <div class="form-group">
          <label for="app-name">名称 *</label>
          <input
            id="app-name"
            v-model="formData.name"
            type="text"
            placeholder="应用名称"
            required
          />
          <span class="error-text" v-if="errors.name">{{ errors.name }}</span>
        </div>
        
        <div class="form-group">
          <label for="app-path">路径 *</label>
          <div class="path-input-group">
            <input
              id="app-path"
              v-model="formData.path"
              type="text"
              placeholder="可执行文件路径或网址"
              required
            />
            <button type="button" class="browse-btn" @click="handleBrowse">浏览</button>
          </div>
          <span class="error-text" v-if="errors.path">{{ errors.path }}</span>
        </div>
        
        <div class="form-group">
          <label for="app-type">类型</label>
          <select id="app-type" v-model="formData.type">
            <option value="exe">可执行文件 (.exe)</option>
            <option value="url">网址 (http/https)</option>
            <option value="shortcut">快捷方式 (.lnk)</option>
          </select>
        </div>
        
        <div class="form-group">
          <label for="app-icon">图标</label>
          <div class="icon-input-group">
            <div class="icon-preview" @click="handleIconBrowse">
              <img v-if="formData.icon" :src="formData.icon" alt="图标预览" />
              <span v-else class="icon-placeholder">点击选择图标</span>
            </div>
            <input
              id="app-icon"
              type="file"
              accept="image/*"
              @change="handleIconChange"
              style="display: none"
              ref="iconFileInput"
            />
            <button type="button" class="clear-icon-btn" v-if="formData.icon" @click="formData.icon = ''">清除</button>
          </div>
        </div>
        
        <div class="form-group">
          <label for="app-description">描述</label>
          <textarea
            id="app-description"
            v-model="formData.description"
            placeholder="可选描述"
            rows="2"
          ></textarea>
        </div>
        
        <div class="dialog-actions">
          <button type="button" class="btn-cancel" @click="handleCancel">取消</button>
          <button type="submit" class="btn-confirm" :disabled="!isValid">{{ isEditing ? '保存' : '添加' }}</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue';

interface AppItem {
  id?: string;
  name: string;
  path: string;
  type?: 'exe' | 'url' | 'shortcut';
  icon?: string;
  description?: string;
}

interface Props {
  visible: boolean;
  editData?: AppItem | null;
}

interface Emits {
  'update:visible': [value: boolean];
  'save': [app: AppItem];
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const formData = reactive<AppItem>({
  name: '',
  path: '',
  type: 'exe',
  icon: '',
  description: ''
});

const errors = reactive({
  name: '',
  path: ''
});

const iconFileInput = ref<HTMLInputElement | null>(null);

// Determine if we're editing or adding
const isEditing = computed(() => !!props.editData?.id);

// Form validation
const isValid = computed(() => {
  return formData.name.trim() !== '' && formData.path.trim() !== '' && !errors.name && !errors.path;
});

// Watch for dialog visibility to reset form
watch(() => props.visible, (newVal) => {
  if (newVal) {
    if (props.editData) {
      // Editing mode - populate form with existing data
      formData.name = props.editData.name || '';
      formData.path = props.editData.path || '';
      formData.type = props.editData.type || 'exe';
      formData.icon = props.editData.icon || '';
      formData.description = props.editData.description || '';
    } else {
      // Adding mode - reset form
      formData.name = '';
      formData.path = '';
      formData.type = 'exe';
      formData.icon = '';
      formData.description = '';
    }
    errors.name = '';
    errors.path = '';
  }
});

// Validate name
watch(() => formData.name, (newVal) => {
  if (!newVal.trim()) {
    errors.name = '名称不能为空';
  } else {
    errors.name = '';
  }
});

// Validate path
watch(() => formData.path, async (newVal) => {
  if (!newVal.trim()) {
    errors.path = '路径不能为空';
    return;
  }
  
  if (formData.type === 'url') {
    // URL validation
    try {
      const url = new URL(newVal);
      if (!['http:', 'https:'].includes(url.protocol)) {
        errors.path = '仅支持 http 或 https 网址';
      } else {
        errors.path = '';
      }
    } catch {
      errors.path = '请输入有效的网址';
    }
  } else {
    // Path validation - check if file exists via IPC
    if (window.electronAPI?.checkPathExists) {
      try {
        const exists = await window.electronAPI.checkPathExists(newVal);
        if (!exists) {
          errors.path = '文件不存在';
        } else {
          errors.path = '';
        }
      } catch {
        errors.path = '';
      }
    } else {
      errors.path = '';
    }
  }
});

const handleCancel = (): void => {
  emit('update:visible', false);
};

const handleSubmit = (): void => {
  if (!isValid.value) return;
  
  const appData: AppItem = {
    id: props.editData?.id || `app_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    name: formData.name.trim(),
    path: formData.path.trim(),
    type: formData.type,
    icon: formData.icon || undefined,
    description: formData.description || undefined
  };
  
  emit('save', appData);
  emit('update:visible', false);
};

const handleBrowse = (): void => {
  // For now, show a prompt for manual path entry
  // Phase 4 will implement actual file dialog via IPC
  const path = prompt('请输入可执行文件路径:');
  if (path) {
    formData.path = path;
  }
};

const handleIconBrowse = (): void => {
  iconFileInput.value?.click();
};

const handleIconChange = (event: Event): void => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = (e) => {
    formData.icon = e.target?.result as string;
  };
  reader.readAsDataURL(file);
};
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog-content {
  background: white;
  border-radius: 8px;
  width: 480px;
  max-width: 90vw;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
}

.dialog-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  padding: 0;
  line-height: 1;
}

.close-btn:hover {
  color: #333;
}

.dialog-form {
  padding: 20px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #409eff;
}

.path-input-group {
  display: flex;
  gap: 8px;
}

.path-input-group input {
  flex: 1;
}

.browse-btn {
  padding: 10px 16px;
  background: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.browse-btn:hover {
  background: #e8e8e8;
}

.error-text {
  display: block;
  color: #f56c6c;
  font-size: 12px;
  margin-top: 4px;
}

.icon-input-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-preview {
  width: 64px;
  height: 64px;
  border: 2px dashed #ddd;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  overflow: hidden;
}

.icon-preview:hover {
  border-color: #409eff;
}

.icon-preview img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.icon-placeholder {
  font-size: 10px;
  color: #999;
  text-align: center;
  padding: 4px;
}

.clear-icon-btn {
  padding: 6px 12px;
  background: #f56c6c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.clear-icon-btn:hover {
  background: #f78989;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.btn-cancel {
  padding: 10px 20px;
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.btn-cancel:hover {
  background: #f5f5f5;
}

.btn-confirm {
  padding: 10px 20px;
  background: #409eff;
  border: none;
  border-radius: 4px;
  color: white;
  cursor: pointer;
  font-size: 14px;
}

.btn-confirm:hover:not(:disabled) {
  background: #66b1ff;
}

.btn-confirm:disabled {
  background: #a0cfff;
  cursor: not-allowed;
}
</style>
