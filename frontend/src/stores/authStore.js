// src/stores/authStore.js
// Store global de autenticação — Pinia + persistedstate
// Gerencia: token JWT, dados do usuário, role, login, logout

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import { authService } from '@/services/api'

export const useAuthStore = defineStore(
  'auth',
  () => {
    // ─── STATE ─────────────────────────────────────────────────────────────────
    const user  = ref(null)   // objeto do usuário logado
    const token = ref(null)   // JWT string
    const loading = ref(false)

    const toast = useToast()

    // ─── GETTERS ───────────────────────────────────────────────────────────────
    const isAuthenticated = computed(() => !!token.value && !!user.value)
    const isAdmin         = computed(() => user.value?.role === 'admin')
    const isCliente       = computed(() => user.value?.role === 'cliente')
    const userRole        = computed(() => user.value?.role || null)
    const userName        = computed(() => user.value?.name || '')
    const userEmail       = computed(() => user.value?.email || '')

    // ─── AÇÕES ─────────────────────────────────────────────────────────────────

    /**
     * Login com e-mail e senha
     * Salva token e usuário no store (persistedstate cuida do localStorage)
     */
    const login = async (email, password) => {
      loading.value = true
      try {
        const response = await authService.login({ email, password })
        const { user: userData, token: jwt } = response.data.data

        user.value  = userData
        token.value = jwt

        // Salva token separado para o interceptor do Axios
        localStorage.setItem('barberflow_token', jwt)

        toast.success(`Bem-vindo de volta, ${userData.name.split(' ')[0]}! 🪒`)

        // Retorna o role para o router redirecionar corretamente
        return { success: true, role: userData.role }
      } catch (error) {
        const message = error.response?.data?.message || 'Falha ao realizar login'
        toast.error(message)
        return { success: false, error: message }
      } finally {
        loading.value = false
      }
    }

    /**
     * Registro de novo usuário
     */
    const register = async (name, email, password, role = 'cliente', phone = '') => {
      loading.value = true
      try {
        const response = await authService.register({ name, email, password, role, phone })
        const { user: userData, token: jwt } = response.data.data

        user.value  = userData
        token.value = jwt
        localStorage.setItem('barberflow_token', jwt)

        toast.success('Conta criada com sucesso! 🎉')
        return { success: true, role: userData.role }
      } catch (error) {
        const message = error.response?.data?.message || 'Falha ao criar conta'
        toast.error(message)
        return { success: false, error: message }
      } finally {
        loading.value = false
      }
    }

    /**
     * Logout — limpa todo o estado e localStorage
     */
    const logout = async () => {
      try {
        await authService.logout()
      } catch {
        // Mesmo que a API falhe, limpa localmente
      } finally {
        user.value  = null
        token.value = null
        localStorage.removeItem('barberflow_token')
        localStorage.removeItem('barberflow_user')
        toast.info('Até logo! Sessão encerrada.')
      }
    }

    /**
     * Atualiza os dados do perfil do usuário logado
     */
    const updateProfile = async (data) => {
      loading.value = true
      try {
        const response = await authService.updateProfile(data)
        user.value = response.data.data.user
        toast.success('Perfil atualizado com sucesso!')
        return { success: true }
      } catch (error) {
        const message = error.response?.data?.message || 'Erro ao atualizar perfil'
        toast.error(message)
        return { success: false, error: message }
      } finally {
        loading.value = false
      }
    }

    /**
     * Verifica se o token ainda é válido ao iniciar o app
     * Chamado no App.vue (onMounted)
     */
    const checkAuth = async () => {
      // Se não tem token, nada a fazer
      if (!token.value) return

      // Garante que o token está no localStorage para o interceptor
      localStorage.setItem('barberflow_token', token.value)

      try {
        const response = await authService.getMe()
        user.value = response.data.data.user
      } catch {
        // Token inválido — limpa tudo
        user.value  = null
        token.value = null
        localStorage.removeItem('barberflow_token')
      }
    }

    return {
      // State
      user,
      token,
      loading,
      // Getters
      isAuthenticated,
      isAdmin,
      isCliente,
      userRole,
      userName,
      userEmail,
      // Actions
      login,
      register,
      logout,
      updateProfile,
      checkAuth
    }
  },
  {
    // Persistência automática via @pinia/plugin-persistedstate
    persist: {
      key: 'barberflow_auth',
      storage: localStorage,
      // Persiste apenas token e user (loading não precisa)
      pick: ['user', 'token']
    }
  }
)
