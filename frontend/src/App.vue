
<!-- Componente raiz — inicializa a sessão e renderiza o layout correto -->

<template>
  <!-- Tela de carregamento inicial (verifica token) -->
  <div v-if="initializing" class="app-init">
    <div class="app-init-content">
      <div class="app-init-logo">
        <span class="logo-icon">✂️</span>
        <span class="logo-text">Barber<span class="logo-gold">Flow</span></span>
      </div>
      <div class="spinner spinner-lg" />
      <p class="app-init-msg">Carregando...</p>
    </div>
  </div>

  <!-- App principal -->
  <RouterView v-else />
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()
const initializing = ref(true)

// Ao iniciar, verifica se o token salvo ainda é válido
onMounted(async () => {
  await authStore.checkAuth()
  initializing.value = false
})
</script>

<style scoped>
/* ─── Tela de splash / loading inicial ── */
.app-init {
  min-height: 100vh;
  background: var(--color-bg);
  display: flex;
  align-items: center;
  justify-content: center;
}

.app-init-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  animation: fadeIn 0.4s ease;
}

.app-init-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.logo-icon { font-size: 2.4rem; }

.logo-text {
  color: var(--color-text);
}

.logo-gold {
  color: var(--color-gold);
}

.app-init-msg {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  letter-spacing: 0.04em;
}
</style>
