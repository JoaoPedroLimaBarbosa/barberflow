<!-- src/views/AppointmentsView.vue -->
<!-- Agendamentos — admin vê todos, cliente vê os seus -->

<template>
  <AppLayout>
    <div class="appointments-page">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Agendamentos</h1>
          <p class="page-subtitle">
            {{ authStore.isAdmin ? 'Gerencie todos os agendamentos' : 'Seus agendamentos na barbearia' }}
          </p>
        </div>
        <button class="btn btn-primary" @click="openModal()">+ Novo Agendamento</button>
      </div>

      <!-- Filtros -->
      <div class="filters-bar">
        <div class="filter-tabs">
          <button
            v-for="f in filters"
            :key="f.value"
            class="filter-tab"
            :class="{ active: activeFilter === f.value }"
            @click="activeFilter = f.value; loadAppointments()"
          >
            {{ f.label }}
            <span v-if="f.value === activeFilter" class="filter-count">{{ appointments.length }}</span>
          </button>
        </div>

        <div class="filter-date">
          <input
            v-model="filterDate"
            type="date"
            class="form-input"
            style="width: auto;"
            @change="loadAppointments()"
          />
          <button v-if="filterDate" class="btn btn-ghost btn-sm" @click="filterDate = ''; loadAppointments()">
            ✕ Limpar
          </button>
        </div>
      </div>

      <!-- Calendário semanal -->
      <div class="card calendar-card" style="margin-bottom: 24px;">
        <div class="calendar-header">
          <button class="btn btn-ghost btn-icon" @click="prevWeek">‹</button>
          <h3 class="calendar-title">{{ weekLabel }}</h3>
          <button class="btn btn-ghost btn-icon" @click="nextWeek">›</button>
          <button class="btn btn-ghost btn-sm" @click="goToday">Hoje</button>
        </div>

        <div class="calendar-grid">
          <div
            v-for="day in weekDays"
            :key="day.date"
            class="calendar-day"
            :class="{
              today: day.isToday,
              selected: day.date === selectedDate,
              'has-appointments': day.count > 0
            }"
            @click="selectDay(day.date)"
          >
            <span class="day-name">{{ day.name }}</span>
            <span class="day-number">{{ day.number }}</span>
            <span v-if="day.count > 0" class="day-badge">{{ day.count }}</span>
          </div>
        </div>
      </div>

      <!-- Tabela de agendamentos -->
      <div class="card">
        <div v-if="loading" class="skeleton" style="height: 300px;" />

        <div v-else-if="appointments.length === 0" class="empty-state">
          <div class="empty-state-icon">📅</div>
          <p class="empty-state-title">Nenhum agendamento</p>
          <p class="empty-state-desc">
            {{ activeFilter !== 'all' ? 'Nenhum agendamento com este status' : 'Clique em "Novo Agendamento" para começar' }}
          </p>
          <button class="btn btn-primary" @click="openModal()">+ Novo Agendamento</button>
        </div>

        <div v-else class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Serviço</th>
                <th>Data</th>
                <th>Horário</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="apt in appointments" :key="apt.id">
                <td>
                  <div class="client-info">
                    <div class="client-avatar">{{ getInitials(apt.users?.name) }}</div>
                    <div>
                      <p class="client-name">{{ apt.users?.name }}</p>
                      <p class="client-email">{{ apt.users?.email }}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <p class="service-name-td">{{ apt.services?.name }}</p>
                  <p class="service-price">R$ {{ Number(apt.services?.price || 0).toFixed(2) }}</p>
                </td>
                <td>{{ formatDate(apt.appointment_date) }}</td>
                <td>{{ apt.appointment_time }}</td>
                <td>
                  <span class="badge" :class="`badge-${apt.status}`">{{ apt.status }}</span>
                </td>
                <td>
                  <div class="row-actions">
                    <button class="btn btn-ghost btn-icon btn-sm" @click="openModal(apt)" title="Editar">✏️</button>
                    <button class="btn btn-icon btn-sm delete-btn" @click="confirmDelete(apt)" title="Cancelar/Excluir">🗑️</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ── Modal Criar/Editar ── -->
      <Transition name="modal">
        <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
          <div class="modal-box">
            <div class="modal-header">
              <h2 class="modal-title">{{ editingApt ? 'Editar Agendamento' : 'Novo Agendamento' }}</h2>
              <button class="btn btn-ghost btn-icon" @click="closeModal">✕</button>
            </div>

            <div class="modal-body">
              <form @submit.prevent="handleSubmit" class="apt-form">
                <!-- Admin pode escolher cliente -->
                <div v-if="authStore.isAdmin" class="form-group">
                  <label class="form-label">Cliente *</label>
                  <select v-model="form.user_id" class="form-select" :class="{ error: errors.user_id }">
                    <option value="">Selecione o cliente</option>
                    <option v-for="u in clients" :key="u.id" :value="u.id">{{ u.name }}</option>
                  </select>
                  <span v-if="errors.user_id" class="form-error-msg">{{ errors.user_id }}</span>
                </div>

                <div class="form-group">
                  <label class="form-label">Serviço *</label>
                  <select v-model="form.service_id" class="form-select" :class="{ error: errors.service_id }">
                    <option value="">Selecione o serviço</option>
                    <option v-for="s in services" :key="s.id" :value="s.id">
                      {{ s.name }} — R$ {{ Number(s.price).toFixed(2) }} ({{ s.duration }}min)
                    </option>
                  </select>
                  <span v-if="errors.service_id" class="form-error-msg">{{ errors.service_id }}</span>
                </div>

                <div class="form-row">
                  <div class="form-group">
                    <label class="form-label">Data *</label>
                    <input
                      v-model="form.appointment_date"
                      type="date"
                      class="form-input"
                      :class="{ error: errors.appointment_date }"
                      :min="today"
                    />
                    <span v-if="errors.appointment_date" class="form-error-msg">{{ errors.appointment_date }}</span>
                  </div>

                  <select v-model="form.appointment_time" class="form-select" :class="{ error: errors.appointment_time }">
                    <option value="">Selecione</option>
                    <option v-for="t in timeSlots" :key="t" :value="t">{{ t }}</option>
                </select>
                 <span v-if="errors.appointment_time" class="form-error-msg">{{ errors.appointment_time }}</span>
               <span v-if="form.appointment_date && timeSlots.length === 0" class="form-error-msg">
                   Sem horários disponíveis nesta data
                </span>
                </div>

                <div v-if="authStore.isAdmin || editingApt" class="form-group">
                  <label class="form-label">Status</label>
                  <select v-model="form.status" class="form-select">
                    <option value="pendente">Pendente</option>
                    <option value="confirmado">Confirmado</option>
                    <option value="cancelado">Cancelado</option>
                  </select>
                </div>
              </form>
            </div>

            <div class="modal-footer">
              <button class="btn btn-secondary" @click="closeModal">Cancelar</button>
              <button class="btn btn-primary" @click="handleSubmit" :disabled="saving">
                <span v-if="saving" class="spinner" />
                <span v-else>{{ editingApt ? 'Salvar' : 'Agendar' }}</span>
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
              <h2 class="modal-title">{{ authStore.isAdmin ? 'Excluir agendamento' : 'Cancelar agendamento' }}</h2>
              <button class="btn btn-ghost btn-icon" @click="showDeleteModal = false">✕</button>
            </div>
            <div class="modal-body">
              <p style="color: var(--color-text-muted); font-size: var(--font-size-sm);">
                {{ authStore.isAdmin
                  ? 'Tem certeza que deseja excluir este agendamento?'
                  : 'Tem certeza que deseja cancelar este agendamento?' }}
              </p>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" @click="showDeleteModal = false">Voltar</button>
              <button class="btn btn-danger" @click="handleDelete" :disabled="saving">
                <span v-if="saving" class="spinner" />
                <span v-else>{{ authStore.isAdmin ? 'Excluir' : 'Cancelar agendamento' }}</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useToast } from 'vue-toastification'
import AppLayout from '@/components/AppLayout.vue'
import { appointmentsService, servicesService, usersService } from '@/services/api'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()
const toast = useToast()

const appointments = ref([])
const services = ref([])
const clients = ref([])
const loading = ref(true)
const saving = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const editingApt = ref(null)
const deletingApt = ref(null)
const errors = reactive({})
const activeFilter = ref('all')
const filterDate = ref('')
const selectedDate = ref('')

// ── Form (declarado antes do watch) ──────────────────────────────
const form = reactive({
  user_id: '', service_id: '', appointment_date: '', appointment_time: '', status: 'pendente'
})

// ── Horários ocupados ─────────────────────────────────────────────
const today = new Date().toISOString().split('T')[0]
const occupiedTimes = ref([])

const loadOccupiedTimes = async () => {
  if (!form.appointment_date) return
  try {
    const res = await appointmentsService.getAll({ date: form.appointment_date })
    occupiedTimes.value = res.data.data.appointments
      .filter(a => a.status !== 'cancelado')
      .map(a => a.appointment_time.slice(0, 5))
  } catch {}
}

watch(() => form.appointment_date, () => {
  form.appointment_time = ''
  loadOccupiedTimes()
})

// ── Calendário ────────────────────────────────────────────────────
const currentWeekStart = ref(getMonday(new Date()))

function getMonday(d) {
  const date = new Date(d)
  const day = date.getDay()
  const diff = date.getDate() - day + (day === 0 ? -6 : 1)
  date.setDate(diff)
  date.setHours(0, 0, 0, 0)
  return date
}

const weekDays = computed(() => {
  const days = []
  const today = new Date().toISOString().split('T')[0]
  for (let i = 0; i < 7; i++) {
    const d = new Date(currentWeekStart.value)
    d.setDate(d.getDate() + i)
    const dateStr = d.toISOString().split('T')[0]
    const count = appointments.value.filter(a => a.appointment_date === dateStr).length
    days.push({
      date: dateStr,
      name: d.toLocaleDateString('pt-BR', { weekday: 'short' }),
      number: d.getDate(),
      isToday: dateStr === today,
      count
    })
  }
  return days
})

const weekLabel = computed(() => {
  const start = new Date(currentWeekStart.value)
  const end = new Date(currentWeekStart.value)
  end.setDate(end.getDate() + 6)
  return `${start.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} – ${end.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}`
})

const prevWeek = () => { const d = new Date(currentWeekStart.value); d.setDate(d.getDate() - 7); currentWeekStart.value = d }
const nextWeek = () => { const d = new Date(currentWeekStart.value); d.setDate(d.getDate() + 7); currentWeekStart.value = d }
const goToday  = () => { currentWeekStart.value = getMonday(new Date()); selectedDate.value = '' }

const selectDay = (date) => {
  selectedDate.value = selectedDate.value === date ? '' : date
  filterDate.value = selectedDate.value
  loadAppointments()
}

// ── Filtros ───────────────────────────────────────────────────────
const filters = [
  { label: 'Todos', value: 'all' },
  { label: 'Confirmados', value: 'confirmado' },
  { label: 'Pendentes', value: 'pendente' },
  { label: 'Cancelados', value: 'cancelado' }
]

// ── Horários disponíveis ──────────────────────────────────────────
const timeSlots = computed(() => {
  const slots = []
  for (let h = 8; h <= 19; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`)
    if (h < 19) slots.push(`${String(h).padStart(2, '0')}:30`)
  }
  return slots.filter(t => !occupiedTimes.value.includes(t))
})

// ── Carregar dados ────────────────────────────────────────────────
const loadAppointments = async () => {
  loading.value = true
  try {
    const params = {}
    if (activeFilter.value !== 'all') params.status = activeFilter.value
    if (filterDate.value) params.date = filterDate.value
    const res = await appointmentsService.getAll(params)
    appointments.value = res.data.data.appointments
  } catch (e) {
    toast.error('Erro ao carregar agendamentos')
  } finally {
    loading.value = false
  }
}

const loadServices = async () => {
  try {
    const res = await servicesService.getAll()
    services.value = res.data.data.services
  } catch {}
}

const loadClients = async () => {
  if (!authStore.isAdmin) return
  try {
    const res = await usersService.getAll({ role: 'cliente' })
    clients.value = res.data.data.users
  } catch {}
}

// ── Modal ─────────────────────────────────────────────────────────
const openModal = (apt = null) => {
  editingApt.value = apt
  Object.keys(errors).forEach(k => delete errors[k])
  if (apt) {
    form.user_id = apt.user_id
    form.service_id = apt.service_id
    form.appointment_date = apt.appointment_date
    form.appointment_time = apt.appointment_time.slice(0, 5)
    form.status = apt.status
  } else {
    form.user_id = ''
    form.service_id = ''
    form.appointment_date = filterDate.value || ''
    form.appointment_time = ''
    form.status = 'pendente'
  }
  showModal.value = true
}

const closeModal = () => { showModal.value = false; editingApt.value = null }

// ── Validação ─────────────────────────────────────────────────────
const validate = () => {
  Object.keys(errors).forEach(k => delete errors[k])
  if (authStore.isAdmin && !form.user_id) errors.user_id = 'Selecione o cliente'
  if (!form.service_id) errors.service_id = 'Selecione o serviço'
  if (!form.appointment_date) errors.appointment_date = 'Data obrigatória'
  if (!form.appointment_time) errors.appointment_time = 'Horário obrigatório'
  return Object.keys(errors).length === 0
}

// ── Criar/Editar ──────────────────────────────────────────────────
const handleSubmit = async () => {
  if (!validate()) return
  saving.value = true
  try {
    const data = { ...form }
    if (editingApt.value) {
      await appointmentsService.update(editingApt.value.id, data)
      toast.success('Agendamento atualizado!')
    } else {
      await appointmentsService.create(data)
      toast.success('Agendamento criado!')
    }
    closeModal()
    await loadAppointments()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Erro ao salvar agendamento')
  } finally {
    saving.value = false
  }
}

// ── Excluir/Cancelar ──────────────────────────────────────────────
const confirmDelete = (apt) => { deletingApt.value = apt; showDeleteModal.value = true }

const handleDelete = async () => {
  saving.value = true
  try {
    await appointmentsService.remove(deletingApt.value.id)
    toast.success(authStore.isAdmin ? 'Agendamento excluído!' : 'Agendamento cancelado!')
    showDeleteModal.value = false
    await loadAppointments()
  } catch (e) {
    toast.error('Erro ao processar solicitação')
  } finally {
    saving.value = false
  }
}

// ── Helpers ───────────────────────────────────────────────────────
const getInitials = (name = '') => name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
const formatDate = (date) => new Date(date + 'T00:00').toLocaleDateString('pt-BR')

onMounted(async () => {
  await Promise.all([loadAppointments(), loadServices(), loadClients()])
})
</script>

<style scoped>
.appointments-page { animation: fadeIn 0.3s ease; }

/* ── Filtros ── */
.filters-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  gap: 16px;
  flex-wrap: wrap;
}
.filter-tabs { display: flex; gap: 4px; }
.filter-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: var(--border-radius-sm);
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: 500;
  cursor: pointer;
  font-family: var(--font-family);
  transition: all var(--transition);
}
.filter-tab.active {
  background: var(--color-gold-muted);
  border-color: var(--color-gold-dark);
  color: var(--color-gold);
}
.filter-count {
  background: var(--color-gold);
  color: #0a0a0a;
  border-radius: 10px;
  padding: 0 6px;
  font-size: 0.65rem;
  font-weight: 700;
}
.filter-date { display: flex; align-items: center; gap: 8px; }

/* ── Calendário ── */
.calendar-card { padding: 20px; }
.calendar-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}
.calendar-title {
  flex: 1;
  font-size: var(--font-size-base);
  font-weight: 600;
  text-align: center;
}
.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
}
.calendar-day {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 4px;
  border-radius: var(--border-radius-sm);
  border: 1px solid var(--color-border);
  cursor: pointer;
  transition: all var(--transition);
  position: relative;
}
.calendar-day:hover { border-color: var(--color-gold-dark); background: var(--color-gold-muted); }
.calendar-day.today { border-color: var(--color-gold); background: var(--color-gold-muted); }
.calendar-day.selected { background: var(--color-gold); border-color: var(--color-gold); }
.calendar-day.selected .day-name,
.calendar-day.selected .day-number { color: #0a0a0a; }
.calendar-day.has-appointments { border-color: var(--color-gold-dark); }
.day-name { font-size: 0.65rem; color: var(--color-text-muted); text-transform: capitalize; }
.day-number { font-size: var(--font-size-base); font-weight: 700; }
.day-badge {
  position: absolute;
  top: 4px; right: 4px;
  width: 16px; height: 16px;
  background: var(--color-gold);
  color: #0a0a0a;
  border-radius: 50%;
  font-size: 0.6rem;
  font-weight: 700;
  display: flex; align-items: center; justify-content: center;
}

/* ── Tabela ── */
.client-info { display: flex; align-items: center; gap: 10px; }
.client-avatar {
  width: 32px; height: 32px;
  border-radius: 50%;
  background: var(--color-gold-muted);
  color: var(--color-gold);
  display: flex; align-items: center; justify-content: center;
  font-size: 0.65rem;
  font-weight: 700;
  flex-shrink: 0;
}
.client-name { font-size: var(--font-size-sm); font-weight: 500; }
.client-email { font-size: var(--font-size-xs); color: var(--color-text-muted); }
.service-name-td { font-size: var(--font-size-sm); font-weight: 500; }
.service-price { font-size: var(--font-size-xs); color: var(--color-gold); }
.row-actions { display: flex; gap: 4px; }
.delete-btn { color: var(--color-text-muted); }
.delete-btn:hover { background: var(--color-danger-bg); color: var(--color-danger); }

.apt-form { display: flex; flex-direction: column; gap: 18px; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }

@media (max-width: 640px) {
  .calendar-grid { grid-template-columns: repeat(7, 1fr); gap: 4px; }
  .day-name { display: none; }
  .filters-bar { flex-direction: column; align-items: flex-start; }
}
</style>