// src/main.js
// Ponto de entrada da aplicação BarberFlow

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import Toast, { POSITION } from 'vue-toastification'

import App from './App.vue'
import router from './router'

// Estilos globais
import './assets/styles/main.css'
import 'vue-toastification/dist/index.css'

// ─── Configuração do Pinia ────────────────────────────────────────────────────
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate) // persistência automática no localStorage

// ─── Configuração do Toast ────────────────────────────────────────────────────
const toastOptions = {
  position: POSITION.TOP_RIGHT,
  timeout: 3500,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  hideProgressBar: false,
  transition: 'Vue-Toastification__fade',
  maxToasts: 5
}

// ─── Criação e montagem do app ────────────────────────────────────────────────
const app = createApp(App)

app.use(pinia)
app.use(router)
app.use(Toast, toastOptions)

app.mount('#app')
