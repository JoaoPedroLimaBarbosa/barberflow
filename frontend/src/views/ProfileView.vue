<!-- src/views/ProfileView.vue -->
<template>
  <AppLayout>
    <div class="profile-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Meu Perfil</h1>
          <p class="page-subtitle">Gerencie suas informações pessoais</p>
        </div>
      </div>

      <div class="profile-grid">
        <!-- Card do perfil -->
        <div class="card profile-card">
          <div class="profile-avatar-wrap">
            <div class="profile-avatar">{{ initials }}</div>
            <div class="profile-badge" :class="authStore.isAdmin ? 'admin' : 'cliente'">
              {{ authStore.isAdmin ? '⚡ Admin' : '👤 Cliente' }}
            </div>
          </div>
          <h2 class="profile-name">{{ authStore.userName }}</h2>
          <p class="profile-email">{{ authStore.userEmail }}</p>
          <div class="divider" />
          <div class="profile-info-list">
            <div class="profile-info-item">
              <span class="info-label">Membro desde</span>
              <span class="info-value">{{ joinDate }}</span>
            </div>
            <div class="profile-info-item">
              <span class="info-label">Perfil</span>
              <span class="info-value">{{ authStore.isAdmin ? 'Administrador' : 'Cliente' }}</span>
            </div>
          </div>
        </div>

        <!-- Formulário de edição -->
        <div class="card edit-card">
          <h3 class="card-section-title">Editar informações</h3>
          <div class="divider" />

          <form @submit.prevent="handleSave" class="profile-form">
            <div class="form-group">
              <label class="form-label">Nome completo</label>
              <input
                v-model="form.name"
                type="text"
                class="form-input"
                :class="{ error: errors.name }"
                placeholder="Seu nome completo"
              />
              <span v-if="errors.name" class="form-error-msg">{{ errors.name }}</span>
            </div>

            <div class="form-group">
              <label class="form-label">E-mail</label>
              <input
                v-model="form.email"
                type="email"
                class="form-input"
                :class="{ error: errors.email }"
                placeholder="seu@email.com"
              />
              <span v-if="errors.email" class="form-error-msg">{{ errors.email }}</span>
            </div>



        <div class="form-group">
          <label class="form-label">Telefone</label>
          <input
            v-model="form.phone"
            type="tel"
            class="form-input"
            placeholder="(85) 99999-9999"
         />
        </div>
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="resetForm">
                Cancelar
              </button>
              <button type="submit" class="btn btn-primary" :disabled="authStore.loading">
                <span v-if="authStore.loading" class="spinner" />
                <span v-else>Salvar alterações</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import AppLayout from '@/components/AppLayout.vue'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()
const errors = reactive({})

const form = reactive({ name: '', email: '', phone: '' })

const initials = computed(() => {
  return (authStore.userName || '').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
})

const joinDate = computed(() => {
  const d = authStore.user?.created_at
  if (!d) return '—'
  return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
})

const resetForm = () => {
  form.name = authStore.userName
  form.email = authStore.userEmail
  form.phone = authStore.user?.phone || ''
  Object.keys(errors).forEach(k => delete errors[k])
}

const validate = () => {
  Object.keys(errors).forEach(k => delete errors[k])
  if (!form.name.trim()) errors.name = 'Nome obrigatório'
  if (!form.email) errors.email = 'E-mail obrigatório'
  else if (!/\S+@\S+\.\S+/.test(form.email)) errors.email = 'E-mail inválido'
  return Object.keys(errors).length === 0
}

const handleSave = async () => {
  if (!validate()) return
  await authStore.updateProfile({ name: form.name, email: form.email, phone: form.phone })
}

onMounted(resetForm)
</script>

<style scoped>
.profile-page { animation: fadeIn 0.3s ease; }

.profile-grid {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 24px;
  align-items: start;
}

/* ── Card esquerdo ── */
.profile-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
}

.profile-avatar-wrap { position: relative; }

.profile-avatar {
  width: 80px; height: 80px;
  border-radius: 50%;
  background: var(--color-gold-muted);
  border: 2px solid var(--color-gold-dark);
  color: var(--color-gold);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.5rem;
  font-weight: 700;
}

.profile-badge {
  position: absolute;
  bottom: -4px; right: -4px;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 0.6rem;
  font-weight: 600;
}
.profile-badge.admin   { background: var(--color-gold-muted); color: var(--color-gold); border: 1px solid var(--color-gold-dark); }
.profile-badge.cliente { background: var(--color-info-bg); color: var(--color-info); border: 1px solid rgba(59,130,246,0.3); }

.profile-name  { font-size: var(--font-size-xl); font-weight: 700; }
.profile-email { font-size: var(--font-size-sm); color: var(--color-text-muted); }

.profile-info-list { width: 100%; display: flex; flex-direction: column; gap: 12px; }
.profile-info-item { display: flex; justify-content: space-between; align-items: center; }
.info-label { font-size: var(--font-size-xs); color: var(--color-text-muted); }
.info-value { font-size: var(--font-size-sm); font-weight: 500; }

/* ── Formulário ── */
.card-section-title { font-size: var(--font-size-base); font-weight: 600; }
.profile-form { display: flex; flex-direction: column; gap: 20px; margin-top: 20px; }
.form-actions { display: flex; gap: 12px; justify-content: flex-end; padding-top: 8px; }

@media (max-width: 768px) {
  .profile-grid { grid-template-columns: 1fr; }
}
</style>