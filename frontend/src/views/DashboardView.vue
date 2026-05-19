<!-- src/views/DashboardView.vue -->
<!-- Painel administrativo — cards de métricas, gráfico e próximos agendamentos -->

<template>
  <AppLayout>
    <div class="dashboard">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Dashboard</h1>
          <p class="page-subtitle">Visão geral da barbearia — {{ today }}</p>
        </div>
        <RouterLink to="/appointments" class="btn btn-primary">
          + Novo Agendamento
        </RouterLink>
      </div>

      <!-- ── Cards de Métricas ── -->
      <div class="grid-4" style="margin-bottom: 28px;">
        <!-- Skeleton loading -->
        <template v-if="loading">
          <div v-for="i in 4" :key="i" class="metric-card skeleton" style="height: 110px;" />
        </template>

        <template v-else>
          <div class="metric-card">
            <div class="metric-icon" style="background: var(--color-gold-muted); color: var(--color-gold);">📅</div>
            <div class="metric-info">
              <p class="metric-value">{{ stats.totalAppointments }}</p>
              <p class="metric-label">Total de Agendamentos</p>
            </div>
          </div>

          <div class="metric-card">
            <div class="metric-icon" style="background: var(--color-success-bg); color: var(--color-success);">✂</div>
            <div class="metric-info">
              <p class="metric-value">{{ stats.totalServices }}</p>
              <p class="metric-label">Serviços Ativos</p>
            </div>
          </div>

          <div class="metric-card">
            <div class="metric-icon" style="background: var(--color-info-bg); color: var(--color-info);">👥</div>
            <div class="metric-info">
              <p class="metric-value">{{ stats.totalClients }}</p>
              <p class="metric-label">Clientes Cadastrados</p>
            </div>
          </div>

          <div class="metric-card">
            <div class="metric-icon" style="background: var(--color-warning-bg); color: var(--color-warning);">⏳</div>
            <div class="metric-info">
              <p class="metric-value">{{ stats.statusCount?.pendente || 0 }}</p>
              <p class="metric-label">Pendentes de Confirmação</p>
            </div>
          </div>
        </template>
      </div>

      <!-- ── Linha 2: Gráfico + Status ── -->
      <div class="dash-row" style="margin-bottom: 28px;">

        <!-- Gráfico de barras (7 dias) -->
        <div class="card dash-chart-card">
          <div class="card-header">
            <h3 class="card-title">Agendamentos — Últimos 7 dias</h3>
          </div>

          <div v-if="loading" class="skeleton" style="height: 180px; margin-top: 16px;" />

          <div v-else class="chart-wrapper">
            <div class="chart-bars">
              <div
                v-for="day in chartData"
                :key="day.date"
                class="bar-col"
              >
                <div class="bar-value">{{ day.count }}</div>
                <div
                  class="bar"
                  :style="{
                    height: maxChart > 0 ? `${(day.count / maxChart) * 140}px` : '4px'
                  }"
                />
                <div class="bar-label">{{ day.label }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Status dos agendamentos -->
        <div class="card dash-status-card">
          <div class="card-header">
            <h3 class="card-title">Status dos Agendamentos</h3>
          </div>

          <div v-if="loading" class="skeleton" style="height: 160px; margin-top: 16px;" />

          <div v-else class="status-list">
            <div class="status-item">
              <div class="status-dot confirmed" />
              <div class="status-info">
                <span class="status-name">Confirmados</span>
                <span class="status-count confirmed-text">{{ stats.statusCount?.confirmado || 0 }}</span>
              </div>
              <div class="status-bar-wrap">
                <div
                  class="status-bar-fill confirmed-bg"
                  :style="{ width: statusPct('confirmado') + '%' }"
                />
              </div>
            </div>

            <div class="status-item">
              <div class="status-dot pending" />
              <div class="status-info">
                <span class="status-name">Pendentes</span>
                <span class="status-count pending-text">{{ stats.statusCount?.pendente || 0 }}</span>
              </div>
              <div class="status-bar-wrap">
                <div
                  class="status-bar-fill pending-bg"
                  :style="{ width: statusPct('pendente') + '%' }"
                />
              </div>
            </div>

            <div class="status-item">
              <div class="status-dot cancelled" />
              <div class="status-info">
                <span class="status-name">Cancelados</span>
                <span class="status-count cancelled-text">{{ stats.statusCount?.cancelado || 0 }}</span>
              </div>
              <div class="status-bar-wrap">
                <div
                  class="status-bar-fill cancelled-bg"
                  :style="{ width: statusPct('cancelado') + '%' }"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Linha 3: Próximos agendamentos + Top serviços ── -->
      <div class="dash-row">
        <!-- Próximos agendamentos -->
        <div class="card" style="flex: 2;">
          <div class="card-header">
            <h3 class="card-title">Próximos Agendamentos</h3>
            <RouterLink to="/appointments" class="btn btn-ghost btn-sm">Ver todos</RouterLink>
          </div>

          <div v-if="loading" class="skeleton" style="height: 200px; margin-top: 16px;" />

          <div v-else-if="upcoming.length === 0" class="empty-state" style="padding: 32px;">
            <div class="empty-state-icon">📅</div>
            <p class="empty-state-title">Nenhum agendamento</p>
            <p class="empty-state-desc">Não há agendamentos futuros no momento</p>
          </div>

          <div v-else class="upcoming-list">
            <div
              v-for="apt in upcoming"
              :key="apt.id"
              class="upcoming-item"
            >
              <div class="upcoming-date">
                <span class="apt-day">{{ formatDay(apt.appointment_date) }}</span>
                <span class="apt-month">{{ formatMonth(apt.appointment_date) }}</span>
              </div>
              <div class="upcoming-info">
                <p class="apt-service">{{ apt.services?.name }}</p>
                <p class="apt-client">{{ apt.users?.name }} · {{ apt.appointment_time }}</p>
              </div>
              <span class="badge" :class="`badge-${apt.status}`">{{ apt.status }}</span>
            </div>
          </div>
        </div>

        <!-- Top serviços -->
        <div class="card" style="flex: 1;">
          <div class="card-header">
            <h3 class="card-title">Serviços Populares</h3>
          </div>

          <div v-if="loading" class="skeleton" style="height: 200px; margin-top: 16px;" />

          <div v-else-if="topServices.length === 0" class="empty-state" style="padding: 32px;">
            <div class="empty-state-icon">✂</div>
            <p class="empty-state-title">Sem dados</p>
          </div>

          <div v-else class="top-services">
            <div
              v-for="(svc, i) in topServices"
              :key="svc.name"
              class="top-service-item"
            >
              <span class="top-rank">{{ i + 1 }}</span>
              <span class="top-name">{{ svc.name }}</span>
              <span class="top-count">{{ svc.count }}x</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppLayout from '@/components/AppLayout.vue'
import { dashboardService } from '@/services/api'

const loading = ref(true)
const stats = ref({ totalAppointments: 0, totalServices: 0, totalClients: 0, statusCount: {} })
const upcoming = ref([])
const topServices = ref([])
const chartData = ref([])

const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })

const maxChart = computed(() => Math.max(...chartData.value.map(d => d.count), 1))

const totalStatus = computed(() => {
  const s = stats.value.statusCount || {}
  return (s.confirmado || 0) + (s.pendente || 0) + (s.cancelado || 0)
})

const statusPct = (key) => {
  const total = totalStatus.value
  if (!total) return 0
  return Math.round(((stats.value.statusCount?.[key] || 0) / total) * 100)
}

const formatDay = (date) => new Date(date + 'T00:00').getDate()
const formatMonth = (date) => new Date(date + 'T00:00').toLocaleDateString('pt-BR', { month: 'short' })

onMounted(async () => {
  try {
    const res = await dashboardService.getStats()
    const data = res.data.data
    stats.value = data.stats
    upcoming.value = data.upcomingAppointments || []
    topServices.value = data.topServices || []
    chartData.value = data.chartData || []
  } catch (e) {
    console.error('Erro ao carregar dashboard:', e)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.dashboard { animation: fadeIn 0.3s ease; }

/* ── Cards métricas ── */
.metric-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius);
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: border-color var(--transition), transform var(--transition);
}
.metric-card:hover {
  border-color: var(--color-gold-dark);
  transform: translateY(-2px);
}
.metric-icon {
  width: 48px; height: 48px;
  border-radius: var(--border-radius-sm);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.4rem;
  flex-shrink: 0;
}
.metric-value {
  font-size: 1.8rem;
  font-weight: 800;
  line-height: 1;
  color: var(--color-text);
}
.metric-label {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  margin-top: 4px;
}

/* ── Linha 2 ── */
.dash-row {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}
.dash-chart-card { flex: 2; }
.dash-status-card { flex: 1; }

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}
.card-title {
  font-size: var(--font-size-base);
  font-weight: 600;
}

/* ── Gráfico ── */
.chart-wrapper { padding-top: 16px; }
.chart-bars {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  height: 180px;
}
.bar-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  height: 100%;
  justify-content: flex-end;
}
.bar-value {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  font-weight: 500;
}
.bar {
  width: 100%;
  background: linear-gradient(to top, var(--color-gold-dark), var(--color-gold));
  border-radius: 4px 4px 0 0;
  min-height: 4px;
  transition: height 0.5s ease;
}
.bar-label {
  font-size: 0.6rem;
  color: var(--color-text-subtle);
  text-align: center;
  white-space: nowrap;
}

/* ── Status ── */
.status-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-top: 16px;
}
.status-item {
  display: flex;
  align-items: center;
  gap: 10px;
}
.status-dot {
  width: 10px; height: 10px;
  border-radius: 50%; flex-shrink: 0;
}
.status-dot.confirmed { background: var(--color-success); }
.status-dot.pending   { background: var(--color-warning); }
.status-dot.cancelled { background: var(--color-danger); }
.status-info {
  display: flex;
  justify-content: space-between;
  width: 110px;
  flex-shrink: 0;
}
.status-name { font-size: var(--font-size-xs); color: var(--color-text-muted); }
.status-count { font-size: var(--font-size-xs); font-weight: 600; }
.confirmed-text { color: var(--color-success); }
.pending-text   { color: var(--color-warning); }
.cancelled-text { color: var(--color-danger); }
.status-bar-wrap {
  flex: 1;
  height: 6px;
  background: var(--color-bg-elevated);
  border-radius: 3px;
  overflow: hidden;
}
.status-bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.6s ease;
}
.confirmed-bg { background: var(--color-success); }
.pending-bg   { background: var(--color-warning); }
.cancelled-bg { background: var(--color-danger); }

/* ── Próximos agendamentos ── */
.upcoming-list {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin-top: 12px;
}
.upcoming-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 0;
  border-bottom: 1px solid var(--color-border);
  transition: background var(--transition);
}
.upcoming-item:last-child { border-bottom: none; }
.upcoming-date {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 36px;
  background: var(--color-gold-muted);
  border-radius: var(--border-radius-sm);
  padding: 6px 8px;
}
.apt-day { font-size: 1rem; font-weight: 700; color: var(--color-gold); line-height: 1; }
.apt-month { font-size: 0.6rem; color: var(--color-gold-dark); text-transform: uppercase; }
.upcoming-info { flex: 1; }
.apt-service { font-size: var(--font-size-sm); font-weight: 600; }
.apt-client  { font-size: var(--font-size-xs); color: var(--color-text-muted); margin-top: 2px; }

/* ── Top serviços ── */
.top-services {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin-top: 12px;
}
.top-service-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--color-border);
}
.top-service-item:last-child { border-bottom: none; }
.top-rank {
  width: 24px; height: 24px;
  border-radius: 50%;
  background: var(--color-gold-muted);
  color: var(--color-gold);
  display: flex; align-items: center; justify-content: center;
  font-size: var(--font-size-xs);
  font-weight: 700;
  flex-shrink: 0;
}
.top-name { flex: 1; font-size: var(--font-size-sm); }
.top-count { font-size: var(--font-size-xs); color: var(--color-text-muted); font-weight: 500; }

@media (max-width: 1024px) {
  .dash-row { flex-direction: column; }
  .dash-chart-card, .dash-status-card { flex: none; width: 100%; }
}
</style>