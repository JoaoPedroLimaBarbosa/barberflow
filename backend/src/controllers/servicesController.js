// src/controllers/servicesController.js
// CRUD completo de serviços (admin)

const supabase = require('../config/supabase')

// ─── LISTAR TODOS OS SERVIÇOS ─────────────────────────────────────────────────
const getServices = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    return res.status(200).json({
      success: true,
      data: { services: data, total: data.length }
    })
  } catch (error) {
    console.error('Erro ao buscar serviços:', error)
    return res.status(500).json({ success: false, message: 'Erro ao buscar serviços' })
  }
}

// ─── BUSCAR SERVIÇO POR ID ────────────────────────────────────────────────────
const getServiceById = async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('id', id)
      .single()

    if (error || !data) {
      return res.status(404).json({ success: false, message: 'Serviço não encontrado' })
    }

    return res.status(200).json({ success: true, data: { service: data } })
  } catch (error) {
    console.error('Erro ao buscar serviço:', error)
    return res.status(500).json({ success: false, message: 'Erro interno no servidor' })
  }
}

// ─── CRIAR SERVIÇO ────────────────────────────────────────────────────────────
const createService = async (req, res) => {
  try {
    const { name, price, duration, description } = req.body

    const { data, error } = await supabase
      .from('services')
      .insert([{ name, price: parseFloat(price), duration: parseInt(duration), description }])
      .select()
      .single()

    if (error) throw error

    return res.status(201).json({
      success: true,
      message: 'Serviço criado com sucesso',
      data: { service: data }
    })
  } catch (error) {
    console.error('Erro ao criar serviço:', error)
    return res.status(500).json({ success: false, message: 'Erro ao criar serviço' })
  }
}

// ─── ATUALIZAR SERVIÇO ────────────────────────────────────────────────────────
const updateService = async (req, res) => {
  try {
    const { id } = req.params
    const { name, price, duration, description } = req.body

    // Verifica se existe
    const { data: existing } = await supabase.from('services').select('id').eq('id', id).single()
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Serviço não encontrado' })
    }

    const { data, error } = await supabase
      .from('services')
      .update({ name, price: parseFloat(price), duration: parseInt(duration), description })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    return res.status(200).json({
      success: true,
      message: 'Serviço atualizado com sucesso',
      data: { service: data }
    })
  } catch (error) {
    console.error('Erro ao atualizar serviço:', error)
    return res.status(500).json({ success: false, message: 'Erro ao atualizar serviço' })
  }
}

// ─── EXCLUIR SERVIÇO ──────────────────────────────────────────────────────────
const deleteService = async (req, res) => {
  try {
    const { id } = req.params

    // Verifica se existe
    const { data: existing } = await supabase.from('services').select('id').eq('id', id).single()
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Serviço não encontrado' })
    }

    // Verifica se há agendamentos vinculados
    const { data: appointments } = await supabase
      .from('appointments')
      .select('id')
      .eq('service_id', id)
      .limit(1)

    if (appointments && appointments.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Não é possível excluir: serviço possui agendamentos vinculados'
      })
    }

    const { error } = await supabase.from('services').delete().eq('id', id)
    if (error) throw error

    return res.status(200).json({
      success: true,
      message: 'Serviço excluído com sucesso'
    })
  } catch (error) {
    console.error('Erro ao excluir serviço:', error)
    return res.status(500).json({ success: false, message: 'Erro ao excluir serviço' })
  }
}

module.exports = { getServices, getServiceById, createService, updateService, deleteService }