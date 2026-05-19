// src/middleware/auth.js
// Valida o JWT em todas as rotas protegidas

const jwt = require('jsonwebtoken')
const supabase = require('../config/supabase')

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Token de autenticação não fornecido'
      })
    }

    const token = authHeader.split(' ')[1]

    // Verifica e decodifica o token JWT
    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Token inválido ou expirado'
      })
    }

    // Busca o usuário atualizado no banco
    const { data: user, error } = await supabase
      .from('users')
      .select('id, name, email, role, created_at')
      .eq('id', decoded.id)
      .single()

    if (error || !user) {
      return res.status(401).json({
        success: false,
        message: 'Usuário não encontrado'
      })
    }

    // Injeta usuário no request para uso nos controllers
    req.user = user
    next()
  } catch (error) {
    console.error('Erro no middleware de autenticação:', error)
    return res.status(500).json({
      success: false,
      message: 'Erro interno no servidor'
    })
  }
}

module.exports = { authenticate }