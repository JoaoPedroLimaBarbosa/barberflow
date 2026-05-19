// src/controllers/appointmentsController.js
// CRUD de agendamentos — admin vê todos, cliente vê apenas os seus

const supabase = require('../config/supabase')

// ─── LISTAR AGENDAMENTOS ──────────────────────────────────────────────────────
const getAppointments = async (req, res) => {
  try {
    const { role, id: userId } = req.user

    let query = supabase
      .from('appointments')
      .select(`
        *,
        users:user_id ( id, name, email ),
        services:service_id ( id, name, price, duration )
      `)
      .order('appointment_date', { ascending: true })
      .order('appointment_time', { ascending: true })

    // Cliente só vê os seus
    if (role === 'cliente') {
      query = query.eq('user_id', userId)
    }

    // Filtro opcional por status
    if (req.query.status) {
      query = query.eq('status', req.query.status)
    }

    // Filtro opcional por data
    if (req.query.date) {
      query = query.eq('appointment_date', req.query.date)
    }

    const { data, error } = await query

    if (error) throw error

    return res.status(200).json({
      success: true,
      data: { appointments: data, total: data.length }
    })
  } catch (error) {
    console.error('Erro ao buscar agendamentos:', error)
    return res.status(500).json({ success: false, message: 'Erro ao buscar agendamentos' })
  }
}

// ─── BUSCAR AGENDAMENTO POR ID ────────────────────────────────────────────────
const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params
    const { role, id: userId } = req.user

    const { data, error } = await supabase
      .from('appointments')
      .select(`
        *,
        users:user_id ( id, name, email ),
        services:service_id ( id, name, price, duration )
      `)
      .eq('id', id)
      .single()

    if (error || !data) {
      return res.status(404).json({ success: false, message: 'Agendamento não encontrado' })
    }

    // Cliente não pode ver agendamento de outro usuário
    if (role === 'cliente' && data.user_id !== userId) {
      return res.status(403).json({ success: false, message: 'Acesso negado' })
    }

    return res.status(200).json({ success: true, data: { appointment: data } })
  } catch (error) {
    console.error('Erro ao buscar agendamento:', error)
    return res.status(500).json({ success: false, message: 'Erro interno no servidor' })
  }
}

// ─── CRIAR AGENDAMENTO ────────────────────────────────────────────────────────
const createAppointment = async (req, res) => {
  try {
    const { role, id: userId } = req.user
    let { user_id, service_id, appointment_date, appointment_time, status = 'pendente' } = req.body

    // Cliente só pode criar para si mesmo
    if (role === 'cliente') {
      user_id = userId
    }

    // Verifica conflito de horário
    const { data: conflict } = await supabase
      .from('appointments')
      .select('id')
      .eq('appointment_date', appointment_date)
      .eq('appointment_time', appointment_time)
      .neq('status', 'cancelado')
      .single()

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: 'Horário já reservado. Escolha outro horário.'
      })
    }
    // Verifica se o horário ou dia está bloqueado
    const { data: blocked } = await supabase
      .from('blocked_slots')
      .select('id')
      .eq('block_date', appointment_date)
      .or(`block_time.is.null,block_time.eq.${appointment_time}`)
      .single()

if (blocked) {
return res.status(409).json({
  success: false,
  message: 'Este horário não está disponível. Escolha outro.'
})
}

    // Valida status
    const validStatus = ['pendente', 'confirmado', 'cancelado']
    if (!validStatus.includes(status)) {
      return res.status(400).json({ success: false, message: 'Status inválido' })
    }

    const { data, error } = await supabase
      .from('appointments')
      .insert([{ user_id, service_id, appointment_date, appointment_time, status }])
      .select(`
        *,
        users:user_id ( id, name, email ),
        services:service_id ( id, name, price, duration )
      `)
      .single()

    if (error) throw error

    return res.status(201).json({
      success: true,
      message: 'Agendamento criado com sucesso',
      data: { appointment: data }
    })
  } catch (error) {
    console.error('Erro ao criar agendamento:', error)
    return res.status(500).json({ success: false, message: 'Erro ao criar agendamento' })
  }
}

// ─── ATUALIZAR AGENDAMENTO ────────────────────────────────────────────────────
const updateAppointment = async (req, res) => {
  try {
    const { id } = req.params
    const { role, id: userId } = req.user
    const { service_id, appointment_date, appointment_time, status } = req.body

    // Busca o agendamento
    const { data: existing, error: findError } = await supabase
      .from('appointments')
      .select('*')
      .eq('id', id)
      .single()

    if (findError || !existing) {
      return res.status(404).json({ success: false, message: 'Agendamento não encontrado' })
    }

    // Cliente só pode editar os seus
    if (role === 'cliente' && existing.user_id !== userId) {
      return res.status(403).json({ success: false, message: 'Acesso negado' })
    }

    // Cliente só pode cancelar, não alterar data/serviço
    const updateData = {}
    if (status) updateData.status = status
    if (role === 'admin') {
      if (service_id) updateData.service_id = service_id
      if (appointment_date) updateData.appointment_date = appointment_date
      if (appointment_time) updateData.appointment_time = appointment_time
    }

    const { data, error } = await supabase
      .from('appointments')
      .update(updateData)
      .eq('id', id)
      .select(`
        *,
        users:user_id ( id, name, email ),
        services:service_id ( id, name, price, duration )
      `)
      .single()

    if (error) throw error

    return res.status(200).json({
      success: true,
      message: 'Agendamento atualizado com sucesso',
      data: { appointment: data }
    })
  } catch (error) {
    console.error('Erro ao atualizar agendamento:', error)
    return res.status(500).json({ success: false, message: 'Erro ao atualizar agendamento' })
  }
}

// ─── EXCLUIR / CANCELAR AGENDAMENTO ──────────────────────────────────────────
const deleteAppointment = async (req, res) => {
  try {
    const { id } = req.params
    const { role, id: userId } = req.user

    const { data: existing } = await supabase
      .from('appointments')
      .select('*')
      .eq('id', id)
      .single()

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Agendamento não encontrado' })
    }

    // Cliente só pode cancelar os seus
    if (role === 'cliente' && existing.user_id !== userId) {
      return res.status(403).json({ success: false, message: 'Acesso negado' })
    }

    // Admin deleta; cliente cancela (soft)
    if (role === 'admin') {
      const { error } = await supabase.from('appointments').delete().eq('id', id)
      if (error) throw error
      return res.status(200).json({ success: true, message: 'Agendamento excluído com sucesso' })
    } else {
      const { error } = await supabase
        .from('appointments')
        .update({ status: 'cancelado' })
        .eq('id', id)
      if (error) throw error
      return res.status(200).json({ success: true, message: 'Agendamento cancelado com sucesso' })
    }
  } catch (error) {
    console.error('Erro ao excluir agendamento:', error)
    return res.status(500).json({ success: false, message: 'Erro ao excluir agendamento' })
  }
}

module.exports = {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment
}