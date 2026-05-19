// src/router/index.js
// Vue Router — rotas privadas, guard de autenticação, redirect por role

import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

// ─── ROTAS ────────────────────────────────────────────────────────────────────
// Lazy loading em todas as views para melhor performance
const routes = [
  // ── Pública ──────────────────────────────────────────────────────────────
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true, title: 'Login — BarberFlow' }
  },

  // ── Admin ─────────────────────────────────────────────────────────────────
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { requiresAuth: true, role: 'admin', title: 'Dashboard — BarberFlow' }
  },
  {
    path: '/services',
    name: 'Services',
    component: () => import('@/views/ServicesView.vue'),
    meta: { requiresAuth: true, role: 'admin', title: 'Serviços — BarberFlow' }
  },
  {
    path: '/users',
    name: 'Users',
    component: () => import('@/views/UsersView.vue'),
    meta: { requiresAuth: true, role: 'admin', title: 'Clientes — BarberFlow' }
  },
  {
    path: '/blocked-slots',
    name: 'BlockedSlots',
    component: () => import('@/views/BlockedSlotsView.vue'),
    meta: { requiresAuth: true, role: 'admin', title: 'Bloqueios — BarberFlow' }
  },

  // ── Compartilhada (admin + cliente) ───────────────────────────────────────
  {
    path: '/appointments',
    name: 'Appointments',
    component: () => import('@/views/AppointmentsView.vue'),
    meta: { requiresAuth: true, title: 'Agendamentos — BarberFlow' }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/ProfileView.vue'),
    meta: { requiresAuth: true, title: 'Perfil — BarberFlow' }
  },

  // ── Redirect raiz ─────────────────────────────────────────────────────────
  {
    path: '/',
    redirect: () => {
      // Será tratado pelo guard abaixo
      return '/login'
    }
  },

  // ── 404 ───────────────────────────────────────────────────────────────────
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '404 — BarberFlow' }
  }
]

// ─── CRIAÇÃO DO ROUTER ────────────────────────────────────────────────────────
const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

// ─── NAVIGATION GUARD GLOBAL ──────────────────────────────────────────────────
router.beforeEach(async (to, from, next) => {
  // Atualiza o título da aba
  document.title = to.meta.title || 'BarberFlow'

  const authStore = useAuthStore()

  // ── Rota pública (login) ──────────────────────────────────────────────────
  if (to.meta.public) {
    // Já autenticado → redireciona para a home do seu role
    if (authStore.isAuthenticated) {
      return next(authStore.isAdmin ? '/dashboard' : '/appointments')
    }
    return next()
  }

  // ── Rota protegida ────────────────────────────────────────────────────────
  if (to.meta.requiresAuth) {
    // Não autenticado → login
    if (!authStore.isAuthenticated) {
      return next({ name: 'Login', query: { redirect: to.fullPath } })
    }

    // Rota exige role específico
    if (to.meta.role && authStore.userRole !== to.meta.role) {
      // Admin tentando acessar rota de cliente (não existe; mas por segurança)
      // Cliente tentando acessar rota de admin → redireciona para seus agendamentos
      const fallback = authStore.isAdmin ? '/dashboard' : '/appointments'
      return next(fallback)
    }

    return next()
  }

  next()
})

export default router
