<!-- src/components/Sidebar.vue -->
<!-- Sidebar principal — exibe navegação baseada no role do usuário -->

<template>
  <aside class="sidebar" :class="{ collapsed: isCollapsed }">
    <!-- Logo -->
    <div class="sidebar-logo">
      <div class="logo-mark">✂</div>
      <Transition name="fade-slide">
        <div v-if="!isCollapsed" class="logo-text">
          Barber<span class="logo-gold">Flow</span>
        </div>
      </Transition>
    </div>

   <!-- Navegação -->
<nav class="sidebar-nav">
  <!-- Links do Admin -->
  <template v-if="authStore.isAdmin">
    <p v-if="!isCollapsed" class="nav-section-label">Principal</p>
    <RouterLink to="/dashboard" class="nav-item" active-class="active">
      <span class="nav-icon">▦</span>
      <Transition name="fade-slide">
        <span v-if="!isCollapsed" class="nav-label">Dashboard</span>
      </Transition>
    </RouterLink>
    <RouterLink to="/appointments" class="nav-item" active-class="active">
      <span class="nav-icon">📅</span>
      <Transition name="fade-slide">
        <span v-if="!isCollapsed" class="nav-label">Agendamentos</span>
      </Transition>
    </RouterLink>
    <RouterLink to="/blocked-slots" class="nav-item" active-class="active">
      <span class="nav-icon">🔒</span>
      <Transition name="fade-slide">
        <span v-if="!isCollapsed" class="nav-label">Bloqueios</span>
      </Transition>
    </RouterLink>

    <p v-if="!isCollapsed" class="nav-section-label">Gerenciar</p>
    <RouterLink to="/services" class="nav-item" active-class="active">
      <span class="nav-icon">✂</span>
      <Transition name="fade-slide">
        <span v-if="!isCollapsed" class="nav-label">Serviços</span>
      </Transition>
    </RouterLink>
    <RouterLink to="/users" class="nav-item" active-class="active">
      <span class="nav-icon">👥</span>
      <Transition name="fade-slide">
        <span v-if="!isCollapsed" class="nav-label">Clientes</span>
      </Transition>
    </RouterLink>
  </template>

      <!-- Links do Cliente -->
      <template v-else>
        <p v-if="!isCollapsed" class="nav-section-label">Minha Conta</p>
        <RouterLink to="/appointments" class="nav-item" active-class="active">
          <span class="nav-icon">📅</span>
          <Transition name="fade-slide">
            <span v-if="!isCollapsed" class="nav-label">Meus Agendamentos</span>
          </Transition>
        </RouterLink>
      </template>

      <!-- Perfil (todos) -->
      <p v-if="!isCollapsed" class="nav-section-label">Conta</p>
      <RouterLink to="/profile" class="nav-item" active-class="active">
        <span class="nav-icon">👤</span>
        <Transition name="fade-slide">
          <span v-if="!isCollapsed" class="nav-label">Meu Perfil</span>
        </Transition>
      </RouterLink>
    </nav>

    <!-- Rodapé: usuário + logout -->
    <div class="sidebar-footer">
      <div class="sidebar-user" v-if="!isCollapsed">
        <div class="user-avatar">{{ initials }}</div>
        <div class="user-info">
          <p class="user-name">{{ authStore.userName }}</p>
          <p class="user-role">{{ authStore.isAdmin ? 'Administrador' : 'Cliente' }}</p>
        </div>
      </div>
      <button class="logout-btn" @click="handleLogout" :title="isCollapsed ? 'Sair' : ''">
        <span class="nav-icon">⏻</span>
        <Transition name="fade-slide">
          <span v-if="!isCollapsed">Sair</span>
        </Transition>
      </button>
    </div>

    <!-- Botão de colapsar -->
    <button class="collapse-btn" @click="isCollapsed = !isCollapsed">
      <span :style="{ transform: isCollapsed ? 'rotate(180deg)' : 'rotate(0deg)', display: 'inline-block', transition: 'transform 0.3s' }">‹</span>
    </button>
  </aside>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()
const router = useRouter()
const isCollapsed = ref(false)

const initials = computed(() => {
  const name = authStore.userName || ''
  return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
})

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}

// Expõe o estado de colapso para o layout pai
defineExpose({ isCollapsed })
</script>

<style scoped>
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  width: var(--sidebar-width);
  background: var(--color-bg-secondary);
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  z-index: 100;
  transition: width var(--transition-slow);
  overflow: hidden;
}

.sidebar.collapsed {
  width: 64px;
}

/* ── Logo ── */
.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px 16px;
  border-bottom: 1px solid var(--color-border);
  min-height: var(--navbar-height);
  overflow: hidden;
}

.logo-mark {
  font-size: 1.5rem;
  color: var(--color-gold);
  min-width: 32px;
  text-align: center;
  flex-shrink: 0;
}

.logo-text {
  font-size: 1.25rem;
  font-weight: 800;
  white-space: nowrap;
  letter-spacing: -0.02em;
}

.logo-gold { color: var(--color-gold); }

/* ── Nav ── */
.sidebar-nav {
  flex: 1;
  padding: 16px 8px;
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-section-label {
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-text-subtle);
  padding: 12px 10px 4px;
  white-space: nowrap;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 10px;
  border-radius: var(--border-radius-sm);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: 500;
  text-decoration: none;
  transition: all var(--transition);
  white-space: nowrap;
  overflow: hidden;
}

.nav-item:hover {
  background: var(--color-bg-elevated);
  color: var(--color-text);
}

.nav-item.active {
  background: var(--color-gold-muted);
  color: var(--color-gold);
  border: 1px solid rgba(201, 168, 76, 0.2);
}

.nav-icon {
  font-size: 1rem;
  min-width: 24px;
  text-align: center;
  flex-shrink: 0;
}

.nav-label { flex: 1; }

/* ── Footer ── */
.sidebar-footer {
  padding: 12px 8px;
  border-top: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: hidden;
}

.sidebar-user {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: var(--border-radius-sm);
  background: var(--color-bg-elevated);
  overflow: hidden;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--color-gold-muted);
  border: 1px solid var(--color-gold-dark);
  color: var(--color-gold);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: 700;
  flex-shrink: 0;
}

.user-info { overflow: hidden; }

.user-name {
  font-size: var(--font-size-xs);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-role {
  font-size: 0.65rem;
  color: var(--color-gold);
  white-space: nowrap;
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 10px;
  border-radius: var(--border-radius-sm);
  background: transparent;
  border: none;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition);
  white-space: nowrap;
  width: 100%;
  text-align: left;
  font-family: var(--font-family);
}

.logout-btn:hover {
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

/* ── Botão colapsar ── */
.collapse-btn {
  position: absolute;
  top: 50%;
  right: -12px;
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border-light);
  color: var(--color-text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  transition: all var(--transition);
  z-index: 10;
}

.collapse-btn:hover {
  background: var(--color-gold-muted);
  color: var(--color-gold);
  border-color: var(--color-gold-dark);
}

/* ── Animação ── */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}
.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-8px);
}

/* ── Mobile: sidebar vira overlay ── */
@media (max-width: 1024px) {
  .sidebar {
    transform: translateX(-100%);
    width: var(--sidebar-width) !important;
  }
  .sidebar.mobile-open {
    transform: translateX(0);
    box-shadow: var(--shadow-lg);
  }
  .collapse-btn { display: none; }
}
</style>