// src/controllers/authController.js
// Lógica de login, registro e logout

const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const supabase = require('../config/supabase')

// ─── Gerar JWT ──────────────────────────────────────────────────────────────
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )
}

// ─── REGISTRO ────────────────────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { name, email, password, role = 'cliente', phone } = req.body
    // Só permite admin ou cliente
    const validRoles = ['admin', 'cliente']
    if (!validRoles.includes(role)) {
      return res.status(400).json({ success: false, message: 'Role inválido' })
    }
    // Permite apenas 1 admin no sistema
if (role === 'admin') {
  const { data: existingAdmin } = await supabase
    .from('users')
    .select('id')
    .eq('role', 'admin')
    .single()

  if (existingAdmin) {
    return res.status(409).json({
      success: false,
      message: 'Já existe um administrador cadastrado no sistema.'
    })
  }
}

    // Verifica se email já existe
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single()

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'E-mail já cadastrado'
      })
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 12)

    // Cria usuário na tabela users
    const { data: newUser, error } = await supabase
  .from('users')
  .insert([{ name, email, password: hashedPassword, role, phone }])

    if (error) {
      console.error('Erro ao criar usuário:', error)
      return res.status(500).json({ success: false, message: 'Erro ao criar usuário' })
    }

    const token = generateToken(newUser)

    return res.status(201).json({
      success: true,
      message: 'Usuário criado com sucesso',
      data: { user: newUser, token }
    })
  } catch (error) {
    console.error('Erro no registro:', error)
    return res.status(500).json({ success: false, message: 'Erro interno no servidor' })
  }
}

// ─── LOGIN ───────────────────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body

    // Busca usuário com senha (campo password incluído explicitamente)
    const { data: user, error } = await supabase
      .from('users')
      .select('id, name, email, role, password, created_at')
      .eq('email', email)
      .single()

    if (error || !user) {
      return res.status(401).json({
        success: false,
        message: 'E-mail ou senha inválidos'
      })
    }

    // Compara senha
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'E-mail ou senha inválidos'
      })
    }

    // Remove senha da resposta
    const { password: _, ...userWithoutPassword } = user

    const token = generateToken(userWithoutPassword)

    return res.status(200).json({
      success: true,
      message: 'Login realizado com sucesso',
      data: { user: userWithoutPassword, token }
    })
  } catch (error) {
    console.error('Erro no login:', error)
    return res.status(500).json({ success: false, message: 'Erro interno no servidor' })
  }
}

// ─── PERFIL LOGADO ───────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: { user: req.user }
  })
}

// ─── ATUALIZAR PERFIL ────────────────────────────────────────────────────────
const updateProfile = async (req, res) => {
  try {
    const { name, email, phone } = req.body
    const userId = req.user.id

    const { data: updatedUser, error } = await supabase
      .from('users')
      .update({ name, email, phone })
      .eq('id', userId)
      .select('id, name, email, phone, role, created_at')
      .single()

    if (error) {
      return res.status(400).json({ success: false, message: error.message })
    }

    return res.status(200).json({
      success: true,
      message: 'Perfil atualizado com sucesso',
      data: { user: updatedUser }
    })
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error)
    return res.status(500).json({ success: false, message: 'Erro interno no servidor' })
  }
}

// ─── LOGOUT (stateless — apenas confirmação) ─────────────────────────────────
const logout = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Logout realizado com sucesso'
  })
}

module.exports = { register, login, getMe, updateProfile, logout }