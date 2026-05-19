<!-- src/components/AppLayout.vue -->
<!-- Layout base para todas as páginas autenticadas -->
<!-- Envolve: Sidebar + Navbar + slot de conteúdo -->

<template>
  <div class="app-layout">
    <!-- Overlay mobile -->
    <div
      v-if="sidebarMobileOpen"
      class="sidebar-overlay"
      @click="sidebarMobileOpen = false"
    />

    <!-- Sidebar -->
    <Sidebar
      ref="sidebarRef"
      :class="{ 'mobile-open': sidebarMobileOpen }"
    />

    <!-- Conteúdo principal -->
    <div
      class="app-content"
      :style="{ marginLeft: sidebarWidth }"
    >
      <!-- Navbar -->
      <Navbar @toggle-sidebar="toggleMobileSidebar" />

      <!-- Página (slot) -->
      <main class="page-wrapper">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Sidebar from './Sidebar.vue'
import Navbar from './Navbar.vue'

const sidebarRef = ref(null)
const sidebarMobileOpen = ref(false)
const isMobile = ref(window.innerWidth <= 1024)

// Largura dinâmica da sidebar (colapsa/expande no desktop)
const sidebarWidth = computed(() => {
  if (isMobile.value) return '0px'
  return sidebarRef.value?.isCollapsed ? '64px' : 'var(--sidebar-width)'
})

const toggleMobileSidebar = () => {
  sidebarMobileOpen.value = !sidebarMobileOpen.value
}

const handleResize = () => {
  isMobile.value = window.innerWidth <= 1024
  if (!isMobile.value) sidebarMobileOpen.value = false
}

onMounted(() => window.addEventListener('resize', handleResize))
onUnmounted(() => window.removeEventListener('resize', handleResize))
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background: var(--color-bg);
}

.app-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  transition: margin-left var(--transition-slow);
  overflow: hidden;
}

.page-wrapper {
  flex: 1;
  overflow-y: auto;
  padding: 28px 32px;
}

/* Overlay escuro quando sidebar abre no mobile */
.sidebar-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 99;
  backdrop-filter: blur(2px);
}

@media (max-width: 1024px) {
  .page-wrapper {
    padding: 20px 16px;
  }
}
</style>