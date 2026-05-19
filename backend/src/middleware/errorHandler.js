// src/middleware/errorHandler.js
// Captura erros não tratados e retorna resposta padronizada

const errorHandler = (err, req, res, next) => {
    console.error('❌ Erro capturado:', err.stack || err.message)
  
    // Erro de validação do express-validator
    if (err.type === 'validation') {
      return res.status(422).json({
        success: false,
        message: 'Dados inválidos',
        errors: err.errors
      })
    }
  
    // Erro do Supabase
    if (err.code && err.details) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Erro no banco de dados',
        code: err.code
      })
    }
  
    // Erro genérico
    const statusCode = err.statusCode || 500
    res.status(statusCode).json({
      success: false,
      message: err.message || 'Erro interno no servidor'
    })
  }
  
  module.exports = { errorHandler }