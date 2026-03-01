import { createApp } from 'vue';
import App from './App.vue';

const app = createApp(App);
app.mount('#app');

// TypeScript type declaration for mount element
declare global {
  interface HTMLElementTagNameMap {
    '#app': HTMLElement;
  }
}
