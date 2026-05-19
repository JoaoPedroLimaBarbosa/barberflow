// src/services/api.js
// Instância Axios centralizada para toda a aplicação
// Injeta o token JWT automaticamente em cada requisição

import axios from 'axios'
import { useToast } from 'vue-toastification'

// ─── URL base da API ──────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// ─── INTERCEPTOR DE REQUISIÇÃO ────────────────────────────────────────────────
// Injeta o token JWT salvo no localStorage antes de cada chamada
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('barberflow_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ─── INTERCEPTOR DE RESPOSTA ──────────────────────────────────────────────────
// Trata erros globais e redireciona para login quando o token expira
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const toast = useToast()
    const status = error.response?.status
    const message = error.response?.data?.message || 'Erro ao comunicar com o servidor'

    if (status === 401) {
      // Token expirado ou inválido — limpa sessão e redireciona
      localStorage.removeItem('barberflow_token')
      localStorage.removeItem('barberflow_user')
      toast.error('Sessão expirada. Faça login novamente.')
      // Redireciona via window para não depender do router aqui
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    } else if (status === 403) {
      toast.error('Você não tem permissão para realizar esta ação.')
    } else if (status === 404) {
      toast.error('Recurso não encontrado.')
    } else if (status === 409) {
      toast.warning(message)
    } else if (status === 422) {
      toast.warning('Verifique os dados preenchidos.')
    } else if (status >= 500) {
      toast.error('Erro interno no servidor. Tente novamente.')
    }

    return Promise.reject(error)
  }
)

// ─── SERVIÇOS DE AUTH ─────────────────────────────────────────────────────────
export const authService = {
  login:    (data)  => api.post('/auth/login', data),
  register: (data)  => api.post('/auth/register', data),
  logout:   ()      => api.post('/auth/logout'),
  getMe:    ()      => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data)
}

// ─── SERVIÇOS DE SERVIÇOS (barbearia) ────────────────────────────────────────
export const servicesService = {
  getAll:   ()          => api.get('/services'),
  getById:  (id)        => api.get(`/services/${id}`),
  create:   (data)      => api.post('/services', data),
  update:   (id, data)  => api.put(`/services/${id}`, data),
  remove:   (id)        => api.delete(`/services/${id}`)
}

// ─── SERVIÇOS DE AGENDAMENTOS ─────────────────────────────────────────────────
export const appointmentsService = {
  getAll:   (params)    => api.get('/appointments', { params }),
  getById:  (id)        => api.get(`/appointments/${id}`),
  create:   (data)      => api.post('/appointments', data),
  update:   (id, data)  => api.put(`/appointments/${id}`, data),
  remove:   (id)        => api.delete(`/appointments/${id}`)
}

// ─── SERVIÇOS DO DASHBOARD ────────────────────────────────────────────────────
export const dashboardService = {
  getStats: () => api.get('/dashboard/stats')
}

// ─── SERVIÇOS DE USUÁRIOS ─────────────────────────────────────────────────────
export const usersService = {
  getAll:   (params)    => api.get('/users', { params }),
  getById:  (id)        => api.get(`/users/${id}`),
  update:   (id, data)  => api.put(`/users/${id}`, data),
  remove:   (id)        => api.delete(`/users/${id}`)
}


// ─── SERVIÇOS DE BLOQUEIOS ────────────────────────────────────────────────────
export const blockedSlotsService = {
  getAll:  (params) => api.get('/blocked-slots', { params }),
  create:  (data)   => api.post('/blocked-slots', data),
  remove:  (id)     => api.delete(`/blocked-slots/${id}`)
}


export default api
