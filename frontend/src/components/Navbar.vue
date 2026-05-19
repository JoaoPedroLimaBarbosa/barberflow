<!-- src/components/Navbar.vue -->
<!-- Barra superior: título da página, menu mobile, info do usuário -->

<template>
  <header class="navbar">
    <!-- Botão hamburguer (mobile) -->
    <button class="hamburger" @click="$emit('toggle-sidebar')">
      <span /><span /><span />
    </button>

    <!-- Título da página atual -->
    <div class="navbar-title">
      <h1 class="page-heading">{{ currentPageTitle }}</h1>
      <p class="page-breadcrumb">
        BarberFlow › {{ currentPageTitle }}
      </p>
    </div>

    <!-- Lado direito -->
    <div class="navbar-right">
      <!-- Badge de role -->
      <span class="role-badge" :class="authStore.isAdmin ? 'admin' : 'cliente'">
        {{ authStore.isAdmin ? '⚡ Admin' : '👤 Cliente' }}
      </span>

      <!-- Avatar com dropdown -->
      <div class="avatar-wrapper" @click="dropdownOpen = !dropdownOpen" ref="avatarRef">
        <div class="navbar-avatar">{{ initials }}</div>
        <span class="avatar-chevron" :class="{ open: dropdownOpen }">▾</span>
      </div>

      <!-- Dropdown -->
      <Transition name="dropdown">
        <div v-if="dropdownOpen" class="dropdown-menu" v-click-outside="closeDropdown">
          <div class="dropdown-header">
            <p class="dropdown-name">{{ authStore.userName }}</p>
            <p class="dropdown-email">{{ authStore.userEmail }}</p>
          </div>
          <div class="dropdown-divider" />
          <RouterLink to="/profile" class="dropdown-item" @click="dropdownOpen = false">
            👤 Meu Perfil
          </RouterLink>
          <button class="dropdown-item danger" @click="handleLogout">
            ⏻ Sair
          </button>
        </div>
      </Transition>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

defineEmits(['toggle-sidebar'])

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()
const dropdownOpen = ref(false)
const avatarRef = ref(null)

// Título dinâmico por rota
const pageTitles = {
  '/dashboard':    'Dashboard',
  '/appointments': 'Agendamentos',
  '/services':     'Serviços',
  '/users':        'Clientes',
  '/profile':      'Meu Perfil'
}

const currentPageTitle = computed(() => pageTitles[route.path] || 'BarberFlow')

const initials = computed(() => {
  const name = authStore.userName || ''
  return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
})

const closeDropdown = () => { dropdownOpen.value = false }

const handleLogout = async () => {
  dropdownOpen.value = false
  await authStore.logout()
  router.push('/login')
}

// Fecha dropdown ao clicar fora
const handleClickOutside = (e) => {
  if (avatarRef.value && !avatarRef.value.contains(e.target)) {
    dropdownOpen.value = false
  }
}
onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>

<style scoped>
.navbar {
  height: var(--navbar-height);
  background: var(--color-bg-secondary);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  padding: 0 24px;
  gap: 16px;
  position: sticky;
  top: 0;
  z-index: 50;
}

/* ── Hamburguer ── */
.hamburger {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
}
.hamburger span {
  display: block;
  width: 22px;
  height: 2px;
  background: var(--color-text-muted);
  border-radius: 2px;
  transition: background var(--transition);
}
.hamburger:hover span { background: var(--color-gold); }

/* ── Título ── */
.navbar-title { flex: 1; }

.page-heading {
  font-size: var(--font-size-lg);
  font-weight: 700;
  line-height: 1.2;
}

.page-breadcrumb {
  font-size: var(--font-size-xs);
  color: var(--color-text-subtle);
}

/* ── Lado direito ── */
.navbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
  position: relative;
}

.role-badge {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: var(--font-size-xs);
  font-weight: 600;
}
.role-badge.admin {
  background: var(--color-gold-muted);
  color: var(--color-gold);
  border: 1px solid rgba(201,168,76,0.2);
}
.role-badge.cliente {
  background: var(--color-info-bg);
  color: var(--color-info);
  border: 1px solid rgba(59,130,246,0.2);
}

/* ── Avatar ── */
.avatar-wrapper {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: var(--border-radius-sm);
  transition: background var(--transition);
}
.avatar-wrapper:hover { background: var(--color-bg-elevated); }

.navbar-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--color-gold-muted);
  border: 1.5px solid var(--color-gold-dark);
  color: var(--color-gold);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: 700;
}

.avatar-chevron {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  transition: transform var(--transition);
}
.avatar-chevron.open { transform: rotate(180deg); }

/* ── Dropdown ── */
.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 220px;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border-light);
  border-radius: var(--border-radius);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  z-index: 200;
}

.dropdown-header {
  padding: 14px 16px;
  border-bottom: 1px solid var(--color-border);
}

.dropdown-name {
  font-size: var(--font-size-sm);
  font-weight: 600;
}

.dropdown-email {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-divider {
  height: 1px;
  background: var(--color-border);
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
  background: none;
  border: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
  font-family: var(--font-family);
  text-decoration: none;
  transition: all var(--transition);
}
.dropdown-item:hover {
  background: var(--color-bg-elevated);
  color: var(--color-text);
}
.dropdown-item.danger:hover {
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

/* ── Animação dropdown ── */
.dropdown-enter-active, .dropdown-leave-active {
  transition: opacity 0.15s, transform 0.15s;
}
.dropdown-enter-from, .dropdown-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* ── Mobile ── */
@media (max-width: 1024px) {
  .hamburger { display: flex; }
  .role-badge { display: none; }
}
</style>