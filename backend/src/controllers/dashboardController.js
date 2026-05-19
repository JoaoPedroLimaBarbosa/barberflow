// src/controllers/dashboardController.js
// Métricas e resumo para o painel administrativo

const supabase = require('../config/supabase')

const getDashboardStats = async (req, res) => {
  try {
    // Total de agendamentos
    const { count: totalAppointments } = await supabase
      .from('appointments')
      .select('*', { count: 'exact', head: true })

    // Total de serviços
    const { count: totalServices } = await supabase
      .from('services')
      .select('*', { count: 'exact', head: true })

    // Total de clientes
    const { count: totalClients } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'cliente')

    // Agendamentos por status
    const { data: statusData } = await supabase
      .from('appointments')
      .select('status')

    const statusCount = { pendente: 0, confirmado: 0, cancelado: 0 }
    statusData?.forEach(a => {
      if (statusCount[a.status] !== undefined) statusCount[a.status]++
    })

    // Próximos agendamentos (hoje em diante, não cancelados)
    const today = new Date().toISOString().split('T')[0]
    const { data: upcomingAppointments } = await supabase
      .from('appointments')
      .select(`
        *,
        users:user_id ( name, email ),
        services:service_id ( name, price )
      `)
      .gte('appointment_date', today)
      .neq('status', 'cancelado')
      .order('appointment_date', { ascending: true })
      .order('appointment_time', { ascending: true })
      .limit(5)

    // Serviços mais agendados
    const { data: allAppointments } = await supabase
      .from('appointments')
      .select('service_id, services:service_id(name)')

    const serviceCount = {}
    allAppointments?.forEach(a => {
      const key = a.service_id
      const name = a.services?.name || 'Desconhecido'
      if (!serviceCount[key]) serviceCount[key] = { name, count: 0 }
      serviceCount[key].count++
    })

    const topServices = Object.values(serviceCount)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    // Agendamentos dos últimos 7 dias (para gráfico)
    const chartData = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      const { count } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .eq('appointment_date', dateStr)

      chartData.push({
        date: dateStr,
        label: d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }),
        count: count || 0
      })
    }

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          totalAppointments: totalAppointments || 0,
          totalServices: totalServices || 0,
          totalClients: totalClients || 0,
          statusCount
        },
        upcomingAppointments: upcomingAppointments || [],
        topServices,
        chartData
      }
    })
  } catch (error) {
    console.error('Erro ao buscar dados do dashboard:', error)
    return res.status(500).json({ success: false, message: 'Erro ao carregar dashboard' })
  }
}

module.exports = { getDashboardStats }