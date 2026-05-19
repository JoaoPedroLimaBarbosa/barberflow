<!-- src/views/UsersView.vue -->
<!-- Listagem de clientes — exclusivo para admin -->

<template>
  <AppLayout>
    <div class="users-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Clientes</h1>
          <p class="page-subtitle">Todos os clientes cadastrados na plataforma</p>
        </div>
        <div class="header-stats">
          <div class="stat-pill">
            <span class="stat-num">{{ users.length }}</span>
            <span class="stat-label">clientes</span>
          </div>
        </div>
      </div>

      <!-- Busca -->
      <div class="search-bar">
        <span class="search-icon">🔍</span>
        <input
          v-model="search"
          type="text"
          class="form-input search-input"
          placeholder="Buscar por nome ou e-mail..."
        />
      </div>

      <!-- Tabela -->
      <div class="card">
        <div v-if="loading" class="skeleton" style="height: 300px;" />

        <div v-else-if="filteredUsers.length === 0" class="empty-state">
          <div class="empty-state-icon">👥</div>
          <p class="empty-state-title">Nenhum cliente encontrado</p>
          <p class="empty-state-desc">{{ search ? 'Tente outro termo de busca' : 'Nenhum cliente cadastrado ainda' }}</p>
        </div>

        <div v-else class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>E-mail</th>
                <th>Perfil</th>
                <th>Cadastrado em</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in filteredUsers" :key="user.id">
                <td>
                  <div class="user-info">
                    <div class="user-avatar">{{ getInitials(user.name) }}</div>
                    <span class="user-name">{{ user.name }}</span>
                  </div>
                </td>
                <td>{{ user.email }}</td>
                <td>
                  <span class="badge" :class="user.role === 'admin' ? 'badge-confirmado' : 'badge-pendente'">
                    {{ user.role === 'admin' ? '⚡ Admin' : '👤 Cliente' }}
                  </span>
                </td>
                <td>{{ formatDate(user.created_at) }}</td>
                <td>
                  <button
                    class="btn btn-icon btn-sm delete-btn"
                    @click="confirmDelete(user)"
                    :disabled="user.id === authStore.user?.id"
                    title="Excluir usuário"
                  >🗑️</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Modal confirmar exclusão -->
      <Transition name="modal">
        <div v-if="showDeleteModal" class="modal-overlay" @click.self="showDeleteModal = false">
          <div class="modal-box" style="max-width: 400px;">
            <div class="modal-header">
              <h2 class="modal-title">Excluir cliente</h2>
              <button class="btn btn-ghost btn-icon" @click="showDeleteModal = false">✕</button>
            </div>
            <div class="modal-body">
              <p style="color: var(--color-text-muted); font-size: var(--font-size-sm);">
                Tem certeza que deseja excluir o cliente
                <strong style="color: var(--color-text);">{{ deletingUser?.name }}</strong>?
                Todos os agendamentos vinculados também serão removidos.
              </p>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" @click="showDeleteModal = false">Cancelar</button>
              <button class="btn btn-danger" @click="handleDelete" :disabled="saving">
                <span v-if="saving" class="spinner" />
                <span v-else>Excluir</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import AppLayout from '@/components/AppLayout.vue'
import { usersService } from '@/services/api'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()
const toast = useToast()
const users = ref([])
const loading = ref(true)
const saving = ref(false)
const search = ref('')
const showDeleteModal = ref(false)
const deletingUser = ref(null)

const filteredUsers = computed(() => {
  if (!search.value) return users.value
  const s = search.value.toLowerCase()
  return users.value.filter(u =>
    u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s)
  )
})

const loadUsers = async () => {
  loading.value = true
  try {
    const res = await usersService.getAll()
    users.value = res.data.data.users
  } catch {
    toast.error('Erro ao carregar clientes')
  } finally {
    loading.value = false
  }
}

const confirmDelete = (user) => { deletingUser.value = user; showDeleteModal.value = true }

const handleDelete = async () => {
  saving.value = true
  try {
    await usersService.remove(deletingUser.value.id)
    toast.success('Cliente excluído com sucesso!')
    showDeleteModal.value = false
    await loadUsers()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Erro ao excluir cliente')
  } finally {
    saving.value = false
  }
}

const getInitials = (name = '') => name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
const formatDate = (d) => new Date(d).toLocaleDateString('pt-BR')

onMounted(loadUsers)
</script>

<style scoped>
.users-page { animation: fadeIn 0.3s ease; }

.header-stats { display: flex; gap: 12px; }
.stat-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: var(--color-gold-muted);
  border: 1px solid var(--color-gold-dark);
  border-radius: 20px;
}
.stat-num { font-size: var(--font-size-lg); font-weight: 700; color: var(--color-gold); }
.stat-label { font-size: var(--font-size-xs); color: var(--color-text-muted); }

.search-bar {
  position: relative;
  margin-bottom: 20px;
}
.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1rem;
}
.search-input { padding-left: 38px; }

.user-info { display: flex; align-items: center; gap: 10px; }
.user-avatar {
  width: 32px; height: 32px;
  border-radius: 50%;
  background: var(--color-gold-muted);
  color: var(--color-gold);
  display: flex; align-items: center; justify-content: center;
  font-size: 0.65rem;
  font-weight: 700;
  flex-shrink: 0;
}
.user-name { font-size: var(--font-size-sm); font-weight: 500; }
.delete-btn { color: var(--color-text-muted); }
.delete-btn:hover:not(:disabled) { background: var(--color-danger-bg); color: var(--color-danger); }
.delete-btn:disabled { opacity: 0.3; cursor: not-allowed; }

.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>