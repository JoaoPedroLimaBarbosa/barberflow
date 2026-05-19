<!-- src/views/BlockedSlotsView.vue -->
<!-- Gerenciamento de bloqueios de horários e dias — exclusivo admin -->

<template>
  <AppLayout>
    <div class="blocked-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Bloqueio de Horários</h1>
          <p class="page-subtitle">Bloqueie dias de folga, feriados ou horários específicos</p>
        </div>
        <button class="btn btn-primary" @click="openModal()">+ Novo Bloqueio</button>
      </div>

      <!-- Calendário do mês -->
      <div class="card calendar-card" style="margin-bottom: 24px;">
        <div class="calendar-header">
          <button class="btn btn-ghost btn-icon" @click="prevMonth">‹</button>
          <h3 class="calendar-title">{{ monthLabel }}</h3>
          <button class="btn btn-ghost btn-icon" @click="nextMonth">›</button>
          <button class="btn btn-ghost btn-sm" @click="goToday">Hoje</button>
        </div>

        <div class="month-grid">
          <div class="month-day-label" v-for="d in ['Seg','Ter','Qua','Qui','Sex','Sáb','Dom']" :key="d">{{ d }}</div>
          <div
            v-for="day in monthDays"
            :key="day.key"
            class="month-day"
            :class="{
              empty: !day.date,
              today: day.isToday,
              blocked: day.isFullBlocked,
              'has-partial': day.hasPartial,
              past: day.isPast
            }"
            @click="day.date && !day.isPast && selectDay(day.date)"
          >
            <span v-if="day.date" class="day-num">{{ day.number }}</span>
            <span v-if="day.isFullBlocked" class="day-tag blocked-tag">Bloqueado</span>
            <span v-else-if="day.hasPartial" class="day-tag partial-tag">{{ day.partialCount }} horário(s)</span>
          </div>
        </div>
      </div>

      <!-- Lista de bloqueios -->
      <div class="card">
        <div class="card-header" style="margin-bottom: 16px;">
          <h3 class="card-title">
            {{ selectedDate ? `Bloqueios em ${formatDate(selectedDate)}` : 'Todos os bloqueios' }}
          </h3>
          <button v-if="selectedDate" class="btn btn-ghost btn-sm" @click="selectedDate = ''; loadBlocked()">
            ✕ Limpar filtro
          </button>
        </div>

        <div v-if="loading" class="skeleton" style="height: 200px;" />

        <div v-else-if="blockedSlots.length === 0" class="empty-state">
          <div class="empty-state-icon">🔓</div>
          <p class="empty-state-title">Nenhum bloqueio cadastrado</p>
          <p class="empty-state-desc">Clique em "+ Novo Bloqueio" para bloquear um dia ou horário</p>
        </div>

        <div v-else class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Horário</th>
                <th>Tipo</th>
                <th>Motivo</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="slot in blockedSlots" :key="slot.id">
                <td>{{ formatDate(slot.block_date) }}</td>
                <td>{{ slot.block_time ? slot.block_time.slice(0,5) : '—' }}</td>
                <td>
                  <span class="badge" :class="slot.block_time ? 'badge-pendente' : 'badge-cancelado'">
                    {{ slot.block_time ? '⏰ Horário' : '📅 Dia inteiro' }}
                  </span>
                </td>
                <td>{{ slot.reason || '—' }}</td>
                <td>
                  <button class="btn btn-icon btn-sm delete-btn" @click="confirmDelete(slot)" title="Remover bloqueio">
                    🗑️
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ── Modal Novo Bloqueio ── -->
      <Transition name="modal">
        <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
          <div class="modal-box">
            <div class="modal-header">
              <h2 class="modal-title">Novo Bloqueio</h2>
              <button class="btn btn-ghost btn-icon" @click="closeModal">✕</button>
            </div>

            <div class="modal-body">
              <form @submit.prevent="handleSubmit" class="block-form">
                <!-- Tipo de bloqueio -->
                <div class="form-group">
                  <label class="form-label">Tipo de bloqueio</label>
                  <div class="type-tabs">
                    <button
                      type="button"
                      class="type-tab"
                      :class="{ active: blockType === 'day' }"
                      @click="blockType = 'day'; form.block_time = ''"
                    >
                      📅 Dia inteiro
                    </button>
                    <button
                      type="button"
                      class="type-tab"
                      :class="{ active: blockType === 'time' }"
                      @click="blockType = 'time'"
                    >
                      ⏰ Horário específico
                    </button>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">Data *</label>
                  <input
                    v-model="form.block_date"
                    type="date"
                    class="form-input"
                    :class="{ error: errors.block_date }"
                    :min="today"
                  />
                  <span v-if="errors.block_date" class="form-error-msg">{{ errors.block_date }}</span>
                </div>

                <div v-if="blockType === 'time'" class="form-group">
                  <label class="form-label">Horário *</label>
                  <select v-model="form.block_time" class="form-select" :class="{ error: errors.block_time }">
                    <option value="">Selecione o horário</option>
                    <option v-for="t in timeSlots" :key="t" :value="t">{{ t }}</option>
                  </select>
                  <span v-if="errors.block_time" class="form-error-msg">{{ errors.block_time }}</span>
                </div>

                <div class="form-group">
                  <label class="form-label">Motivo</label>
                  <input
                    v-model="form.reason"
                    type="text"
                    class="form-input"
                    placeholder="Ex: Feriado, Folga, Manutenção..."
                  />
                </div>
              </form>
            </div>

            <div class="modal-footer">
              <button class="btn btn-secondary" @click="closeModal">Cancelar</button>
              <button class="btn btn-primary" @click="handleSubmit" :disabled="saving">
                <span v-if="saving" class="spinner" />
                <span v-else>Bloquear</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Modal confirmar remoção -->
      <Transition name="modal">
        <div v-if="showDeleteModal" class="modal-overlay" @click.self="showDeleteModal = false">
          <div class="modal-box" style="max-width: 400px;">
            <div class="modal-header">
              <h2 class="modal-title">Remover bloqueio</h2>
              <button class="btn btn-ghost btn-icon" @click="showDeleteModal = false">✕</button>
            </div>
            <div class="modal-body">
              <p style="color: var(--color-text-muted); font-size: var(--font-size-sm);">
                Deseja remover o bloqueio de
                <strong style="color: var(--color-text);">
                  {{ formatDate(deletingSlot?.block_date) }}
                  {{ deletingSlot?.block_time ? 'às ' + deletingSlot.block_time.slice(0,5) : '(dia inteiro)' }}
                </strong>?
              </p>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" @click="showDeleteModal = false">Cancelar</button>
              <button class="btn btn-danger" @click="handleDelete" :disabled="saving">
                <span v-if="saving" class="spinner" />
                <span v-else>Remover</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import AppLayout from '@/components/AppLayout.vue'
import { blockedSlotsService } from '@/services/api'

const toast = useToast()
const blockedSlots = ref([])
const loading = ref(true)
const saving = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const deletingSlot = ref(null)
const selectedDate = ref('')
const blockType = ref('day')
const errors = reactive({})
const today = new Date().toISOString().split('T')[0]

const form = reactive({ block_date: '', block_time: '', reason: '' })

// ── Calendário mensal ─────────────────────────────────────────────
const currentMonth = ref(new Date())

const monthLabel = computed(() =>
  currentMonth.value.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
)

const monthDays = computed(() => {
  const year  = currentMonth.value.getFullYear()
  const month = currentMonth.value.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay  = new Date(year, month + 1, 0)
  const todayStr = new Date().toISOString().split('T')[0]

  // Offset para começar na segunda-feira
  let startOffset = firstDay.getDay() - 1
  if (startOffset < 0) startOffset = 6

  const days = []

  // Dias vazios antes do início
  for (let i = 0; i < startOffset; i++) {
    days.push({ key: `empty-${i}`, date: null })
  }

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d)
    const dateStr = date.toISOString().split('T')[0]
    const dayBlocks = blockedSlots.value.filter(s => s.block_date === dateStr)
    const isFullBlocked = dayBlocks.some(s => !s.block_time)
    const partialBlocks = dayBlocks.filter(s => s.block_time)

    days.push({
      key: dateStr,
      date: dateStr,
      number: d,
      isToday: dateStr === todayStr,
      isPast: dateStr < todayStr,
      isFullBlocked,
      hasPartial: !isFullBlocked && partialBlocks.length > 0,
      partialCount: partialBlocks.length
    })
  }

  return days
})

const prevMonth = () => {
  const d = new Date(currentMonth.value)
  d.setMonth(d.getMonth() - 1)
  currentMonth.value = d
}
const nextMonth = () => {
  const d = new Date(currentMonth.value)
  d.setMonth(d.getMonth() + 1)
  currentMonth.value = d
}
const goToday = () => { currentMonth.value = new Date(); selectedDate.value = ''; loadBlocked() }

const selectDay = (date) => {
  selectedDate.value = selectedDate.value === date ? '' : date
  loadBlocked()
}

// ── Horários ──────────────────────────────────────────────────────
const timeSlots = computed(() => {
  const slots = []
  for (let h = 8; h <= 19; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`)
    if (h < 19) slots.push(`${String(h).padStart(2, '0')}:30`)
  }
  return slots
})

// ── Carregar bloqueios ────────────────────────────────────────────
const loadBlocked = async () => {
  loading.value = true
  try {
    const params = {}
    if (selectedDate.value) params.date = selectedDate.value
    else {
      const y = currentMonth.value.getFullYear()
      const m = String(currentMonth.value.getMonth() + 1).padStart(2, '0')
      params.month = `${y}-${m}`
    }
    const res = await blockedSlotsService.getAll(params)
    blockedSlots.value = res.data.data.blockedSlots
  } catch {
    toast.error('Erro ao carregar bloqueios')
  } finally {
    loading.value = false
  }
}

// ── Modal ─────────────────────────────────────────────────────────
const openModal = () => {
  Object.keys(errors).forEach(k => delete errors[k])
  form.block_date = selectedDate.value || ''
  form.block_time = ''
  form.reason = ''
  blockType.value = 'day'
  showModal.value = true
}
const closeModal = () => { showModal.value = false }

// ── Validação ─────────────────────────────────────────────────────
const validate = () => {
  Object.keys(errors).forEach(k => delete errors[k])
  if (!form.block_date) errors.block_date = 'Data obrigatória'
  if (blockType.value === 'time' && !form.block_time) errors.block_time = 'Horário obrigatório'
  return Object.keys(errors).length === 0
}

// ── Criar bloqueio ────────────────────────────────────────────────
const handleSubmit = async () => {
  if (!validate()) return
  saving.value = true
  try {
    await blockedSlotsService.create({
      block_date: form.block_date,
      block_time: blockType.value === 'time' ? form.block_time : null,
      reason: form.reason
    })
    toast.success('Bloqueio criado com sucesso!')
    closeModal()
    await loadBlocked()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Erro ao criar bloqueio')
  } finally {
    saving.value = false
  }
}

// ── Remover bloqueio ──────────────────────────────────────────────
const confirmDelete = (slot) => { deletingSlot.value = slot; showDeleteModal.value = true }

const handleDelete = async () => {
  saving.value = true
  try {
    await blockedSlotsService.remove(deletingSlot.value.id)
    toast.success('Bloqueio removido!')
    showDeleteModal.value = false
    await loadBlocked()
  } catch {
    toast.error('Erro ao remover bloqueio')
  } finally {
    saving.value = false
  }
}

const formatDate = (d) => d ? new Date(d + 'T00:00').toLocaleDateString('pt-BR') : '—'

onMounted(loadBlocked)
</script>

<style scoped>
.blocked-page { animation: fadeIn 0.3s ease; }

/* ── Calendário mensal ── */
.calendar-card { padding: 20px; }
.calendar-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}
.calendar-title { flex: 1; text-align: center; font-size: var(--font-size-base); font-weight: 600; text-transform: capitalize; }

.month-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
}
.month-day-label {
  text-align: center;
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  font-weight: 600;
  padding: 4px;
  text-transform: uppercase;
}
.month-day {
  min-height: 64px;
  border-radius: var(--border-radius-sm);
  border: 1px solid var(--color-border);
  padding: 6px;
  cursor: pointer;
  transition: all var(--transition);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.month-day.empty { border: none; cursor: default; background: transparent; }
.month-day:not(.empty):not(.past):hover { border-color: var(--color-gold-dark); background: var(--color-gold-muted); }
.month-day.today { border-color: var(--color-gold); }
.month-day.blocked { background: var(--color-danger-bg); border-color: var(--color-danger); }
.month-day.has-partial { background: var(--color-warning-bg); border-color: var(--color-warning); }
.month-day.past { opacity: 0.35; cursor: not-allowed; }

.day-num { font-size: var(--font-size-sm); font-weight: 600; }
.day-tag { font-size: 0.55rem; font-weight: 600; padding: 2px 4px; border-radius: 4px; text-align: center; }
.blocked-tag { background: var(--color-danger); color: white; }
.partial-tag { background: var(--color-warning); color: #0a0a0a; }

/* ── Tipo bloqueio tabs ── */
.type-tabs { display: flex; gap: 8px; }
.type-tab {
  flex: 1;
  padding: 10px;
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
.type-tab.active {
  background: var(--color-gold-muted);
  border-color: var(--color-gold-dark);
  color: var(--color-gold);
}

.block-form { display: flex; flex-direction: column; gap: 18px; }
.delete-btn { color: var(--color-text-muted); }
.delete-btn:hover { background: var(--color-danger-bg); color: var(--color-danger); }

.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }

@media (max-width: 640px) {
  .month-day { min-height: 44px; }
  .day-tag { display: none; }
}
</style>