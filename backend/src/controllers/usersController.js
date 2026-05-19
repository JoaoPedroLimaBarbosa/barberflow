// src/controllers/usersController.js
// Gerenciamento de usuários — exclusivo para admin

const supabase = require('../config/supabase')
const bcrypt = require('bcryptjs')

// ─── LISTAR USUÁRIOS ──────────────────────────────────────────────────────────
const getUsers = async (req, res) => {
  try {
    const { role } = req.query

    let query = supabase
      .from('users')
      .select('id, name, email, role, created_at')
      .order('created_at', { ascending: false })

    if (role) query = query.eq('role', role)

    const { data, error } = await query
    if (error) throw error

    return res.status(200).json({
      success: true,
      data: { users: data, total: data.length }
    })
  } catch (error) {
    console.error('Erro ao buscar usuários:', error)
    return res.status(500).json({ success: false, message: 'Erro ao buscar usuários' })
  }
}

// ─── BUSCAR USUÁRIO POR ID ────────────────────────────────────────────────────
const getUserById = async (req, res) => {
  try {
    const { id } = req.params
    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, role, created_at')
      .eq('id', id)
      .single()

    if (error || !data) {
      return res.status(404).json({ success: false, message: 'Usuário não encontrado' })
    }

    return res.status(200).json({ success: true, data: { user: data } })
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Erro interno no servidor' })
  }
}

// ─── ATUALIZAR USUÁRIO (admin) ────────────────────────────────────────────────
const updateUser = async (req, res) => {
  try {
    const { id } = req.params
    const { name, email, role, password } = req.body

    const updateData = {}
    if (name) updateData.name = name
    if (email) updateData.email = email
    if (role) updateData.role = role
    if (password) updateData.password = await bcrypt.hash(password, 12)

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', id)
      .select('id, name, email, role, created_at')
      .single()

    if (error) throw error

    return res.status(200).json({
      success: true,
      message: 'Usuário atualizado com sucesso',
      data: { user: data }
    })
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error)
    return res.status(500).json({ success: false, message: 'Erro ao atualizar usuário' })
  }
}

// ─── EXCLUIR USUÁRIO (admin) ──────────────────────────────────────────────────
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params

    // Não pode deletar a si mesmo
    if (id === req.user.id) {
      return res.status(400).json({ success: false, message: 'Você não pode excluir sua própria conta' })
    }

    const { error } = await supabase.from('users').delete().eq('id', id)
    if (error) throw error

    return res.status(200).json({ success: true, message: 'Usuário excluído com sucesso' })
  } catch (error) {
    console.error('Erro ao excluir usuário:', error)
    return res.status(500).json({ success: false, message: 'Erro ao excluir usuário' })
  }
}

module.exports = { getUsers, getUserById, updateUser, deleteUser }