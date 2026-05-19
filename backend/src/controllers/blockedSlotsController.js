// src/controllers/blockedSlotsController.js
// Gerenciamento de horários e dias bloqueados (admin)

const supabase = require('../config/supabase')

// ─── LISTAR BLOQUEIOS ─────────────────────────────────────────────────────────
const getBlockedSlots = async (req, res) => {
  try {
    const { date, month } = req.query

    let query = supabase
      .from('blocked_slots')
      .select('*')
      .order('block_date', { ascending: true })

    if (date) query = query.eq('block_date', date)

    // Filtro por mês (formato: YYYY-MM)
    if (month) {
      const start = `${month}-01`
      const end   = `${month}-31`
      query = query.gte('block_date', start).lte('block_date', end)
    }

    const { data, error } = await query
    if (error) throw error

    return res.status(200).json({
      success: true,
      data: { blockedSlots: data, total: data.length }
    })
  } catch (error) {
    console.error('Erro ao buscar bloqueios:', error)
    return res.status(500).json({ success: false, message: 'Erro ao buscar bloqueios' })
  }
}

// ─── CRIAR BLOQUEIO ───────────────────────────────────────────────────────────
const createBlockedSlot = async (req, res) => {
  try {
    const { block_date, block_time, reason } = req.body

    // Verifica se já existe bloqueio para esse dia/horário
    let checkQuery = supabase
      .from('blocked_slots')
      .select('id')
      .eq('block_date', block_date)

    if (block_time) {
      checkQuery = checkQuery.eq('block_time', block_time)
    } else {
      checkQuery = checkQuery.is('block_time', null)
    }

    const { data: existing } = await checkQuery.single()
    if (existing) {
      return res.status(409).json({
        success: false,
        message: block_time
          ? 'Este horário já está bloqueado'
          : 'Este dia já está bloqueado por completo'
      })
    }

    const { data, error } = await supabase
      .from('blocked_slots')
      .insert([{ block_date, block_time: block_time || null, reason }])
      .select()
      .single()

    if (error) throw error

    return res.status(201).json({
      success: true,
      message: block_time ? 'Horário bloqueado com sucesso' : 'Dia bloqueado com sucesso',
      data: { blockedSlot: data }
    })
  } catch (error) {
    console.error('Erro ao criar bloqueio:', error)
    return res.status(500).json({ success: false, message: 'Erro ao criar bloqueio' })
  }
}

// ─── REMOVER BLOQUEIO ─────────────────────────────────────────────────────────
const deleteBlockedSlot = async (req, res) => {
  try {
    const { id } = req.params

    const { data: existing } = await supabase
      .from('blocked_slots')
      .select('id')
      .eq('id', id)
      .single()

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Bloqueio não encontrado' })
    }

    const { error } = await supabase.from('blocked_slots').delete().eq('id', id)
    if (error) throw error

    return res.status(200).json({ success: true, message: 'Bloqueio removido com sucesso' })
  } catch (error) {
    console.error('Erro ao remover bloqueio:', error)
    return res.status(500).json({ success: false, message: 'Erro ao remover bloqueio' })
  }
}

module.exports = { getBlockedSlots, createBlockedSlot, deleteBlockedSlot }