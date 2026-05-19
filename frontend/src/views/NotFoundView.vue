<!-- src/views/NotFoundView.vue -->
<template>
  <div class="not-found">
    <div class="not-found-content">
      <div class="not-found-code">404</div>
      <h1 class="not-found-title">Página não encontrada</h1>
      <p class="not-found-desc">A página que você procura não existe ou foi movida.</p>
      <RouterLink
        :to="authStore.isAdmin ? '/dashboard' : authStore.isAuthenticated ? '/appointments' : '/login'"
        class="btn btn-primary"
      >
        ← Voltar ao início
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/authStore'
const authStore = useAuthStore()
</script>

<style scoped>
.not-found {
  min-height: 100vh;
  background: var(--color-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.not-found-content {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  animation: slideUp 0.3s ease;
}
.not-found-code {
  font-size: 8rem;
  font-weight: 800;
  color: var(--color-gold);
  line-height: 1;
  opacity: 0.6;
}
.not-found-title {
  font-size: var(--font-size-2xl);
}
.not-found-desc {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  max-width: 320px;
}
</style>
