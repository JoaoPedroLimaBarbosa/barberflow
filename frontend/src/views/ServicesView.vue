<!-- src/views/ServicesView.vue -->
<!-- CRUD completo de serviços — exclusivo para admin -->

<template>
  <AppLayout>
    <div class="services-page">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Serviços</h1>
          <p class="page-subtitle">Gerencie os serviços oferecidos pela barbearia</p>
        </div>
        <button class="btn btn-primary" @click="openModal()">
          + Novo Serviço
        </button>
      </div>

      <!-- Grid de cards -->
      <div v-if="loading" class="grid-3">
        <div v-for="i in 6" :key="i" class="skeleton" style="height: 180px;" />
      </div>

      <div v-else-if="services.length === 0" class="empty-state">
        <div class="empty-state-icon">✂</div>
        <p class="empty-state-title">Nenhum serviço cadastrado</p>
        <p class="empty-state-desc">Clique em "Novo Serviço" para começar</p>
        <button class="btn btn-primary" @click="openModal()">+ Novo Serviço</button>
      </div>

      <div v-else class="grid-3">
        <div
          v-for="service in services"
          :key="service.id"
          class="service-card card"
        >
          <div class="service-card-header">
            <div class="service-icon">✂</div>
            <div class="service-actions">
              <button class="btn btn-ghost btn-icon" @click="openModal(service)" title="Editar">✏️</button>
              <button class="btn btn-icon delete-btn" @click="confirmDelete(service)" title="Excluir">🗑️</button>
            </div>
          </div>

          <h3 class="service-name">{{ service.name }}</h3>
          <p class="service-desc">{{ service.description || 'Sem descrição' }}</p>

          <div class="service-footer">
            <div class="service-meta">
              <span class="meta-item">
                <span class="meta-icon">💰</span>
                R$ {{ Number(service.price).toFixed(2) }}
              </span>
              <span class="meta-item">
                <span class="meta-icon">⏱</span>
                {{ service.duration }} min
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Modal Criar/Editar ── -->
      <Transition name="modal">
        <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
          <div class="modal-box">
            <div class="modal-header">
              <h2 class="modal-title">{{ editingService ? 'Editar Serviço' : 'Novo Serviço' }}</h2>
              <button class="btn btn-ghost btn-icon" @click="closeModal">✕</button>
            </div>

            <div class="modal-body">
              <form @submit.prevent="handleSubmit" class="service-form">
                <div class="form-group">
                  <label class="form-label">Nome do serviço *</label>
                  <input
                    v-model="form.name"
                    type="text"
                    class="form-input"
                    :class="{ error: errors.name }"
                    placeholder="Ex: Corte Masculino"
                  />
                  <span v-if="errors.name" class="form-error-msg">{{ errors.name }}</span>
                </div>

                <div class="form-row">
                  <div class="form-group">
                    <label class="form-label">Preço (R$) *</label>
                    <input
                      v-model="form.price"
                      type="number"
                      step="0.01"
                      min="0"
                      class="form-input"
                      :class="{ error: errors.price }"
                      placeholder="35.00"
                    />
                    <span v-if="errors.price" class="form-error-msg">{{ errors.price }}</span>
                  </div>

                  <div class="form-group">
                    <label class="form-label">Duração (min) *</label>
                    <input
                      v-model="form.duration"
                      type="number"
                      min="1"
                      class="form-input"
                      :class="{ error: errors.duration }"
                      placeholder="30"
                    />
                    <span v-if="errors.duration" class="form-error-msg">{{ errors.duration }}</span>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">Descrição</label>
                  <textarea
                    v-model="form.description"
                    class="form-textarea"
                    placeholder="Descreva o serviço..."
                    rows="3"
                  />
                </div>
              </form>
            </div>

            <div class="modal-footer">
              <button class="btn btn-secondary" @click="closeModal">Cancelar</button>
              <button class="btn btn-primary" @click="handleSubmit" :disabled="saving">
                <span v-if="saving" class="spinner" />
                <span v-else>{{ editingService ? 'Salvar alterações' : 'Criar serviço' }}</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- ── Modal Confirmar Exclusão ── -->
      <Transition name="modal">
        <div v-if="showDeleteModal" class="modal-overlay" @click.self="showDeleteModal = false">
          <div class="modal-box" style="max-width: 400px;">
            <div class="modal-header">
              <h2 class="modal-title">Confirmar exclusão</h2>
              <button class="btn btn-ghost btn-icon" @click="showDeleteModal = false">✕</button>
            </div>
            <div class="modal-body">
              <p style="color: var(--color-text-muted); font-size: var(--font-size-sm);">
                Tem certeza que deseja excluir o serviço
                <strong style="color: var(--color-text);">{{ deletingService?.name }}</strong>?
                Esta ação não pode ser desfeita.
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
import { ref, reactive, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import AppLayout from '@/components/AppLayout.vue'
import { servicesService } from '@/services/api'

const toast = useToast()
const services = ref([])
const loading = ref(true)
const saving = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const editingService = ref(null)
const deletingService = ref(null)
const errors = reactive({})

const form = reactive({ name: '', price: '', duration: '', description: '' })

// ── Carrega serviços ──
const loadServices = async () => {
  loading.value = true
  try {
    const res = await servicesService.getAll()
    services.value = res.data.data.services
  } catch (e) {
    toast.error('Erro ao carregar serviços')
  } finally {
    loading.value = false
  }
}

// ── Abre modal ──
const openModal = (service = null) => {
  editingService.value = service
  Object.keys(errors).forEach(k => delete errors[k])
  if (service) {
    form.name = service.name
    form.price = service.price
    form.duration = service.duration
    form.description = service.description || ''
  } else {
    form.name = ''
    form.price = ''
    form.duration = ''
    form.description = ''
  }
  showModal.value = true
}

const closeModal = () => { showModal.value = false; editingService.value = null }

// ── Validação ──
const validate = () => {
  Object.keys(errors).forEach(k => delete errors[k])
  if (!form.name.trim()) errors.name = 'Nome obrigatório'
  if (!form.price || form.price <= 0) errors.price = 'Preço inválido'
  if (!form.duration || form.duration <= 0) errors.duration = 'Duração inválida'
  return Object.keys(errors).length === 0
}

// ── Criar ou editar ──
const handleSubmit = async () => {
  if (!validate()) return
  saving.value = true
  try {
    const data = {
      name: form.name,
      price: parseFloat(form.price),
      duration: parseInt(form.duration),
      description: form.description
    }
    if (editingService.value) {
      await servicesService.update(editingService.value.id, data)
      toast.success('Serviço atualizado com sucesso!')
    } else {
      await servicesService.create(data)
      toast.success('Serviço criado com sucesso!')
    }
    closeModal()
    await loadServices()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Erro ao salvar serviço')
  } finally {
    saving.value = false
  }
}

// ── Confirmar exclusão ──
const confirmDelete = (service) => {
  deletingService.value = service
  showDeleteModal.value = true
}

// ── Excluir ──
const handleDelete = async () => {
  saving.value = true
  try {
    await servicesService.remove(deletingService.value.id)
    toast.success('Serviço excluído com sucesso!')
    showDeleteModal.value = false
    await loadServices()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Erro ao excluir serviço')
  } finally {
    saving.value = false
  }
}

onMounted(loadServices)
</script>

<style scoped>
.services-page { animation: fadeIn 0.3s ease; }

.service-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: border-color var(--transition), transform var(--transition);
}
.service-card:hover {
  border-color: var(--color-gold-dark);
  transform: translateY(-2px);
}

.service-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.service-icon {
  width: 40px; height: 40px;
  background: var(--color-gold-muted);
  border-radius: var(--border-radius-sm);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.2rem;
  color: var(--color-gold);
}

.service-actions { display: flex; gap: 4px; }

.delete-btn { color: var(--color-text-muted); }
.delete-btn:hover { background: var(--color-danger-bg); color: var(--color-danger); }

.service-name {
  font-size: var(--font-size-base);
  font-weight: 600;
}

.service-desc {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
  flex: 1;
  line-height: 1.5;
}

.service-footer { margin-top: auto; padding-top: 12px; border-top: 1px solid var(--color-border); }

.service-meta { display: flex; gap: 16px; }

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-gold);
}

.meta-icon { font-size: 0.9rem; }

.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.service-form { display: flex; flex-direction: column; gap: 18px; }

/* Modal animação */
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>