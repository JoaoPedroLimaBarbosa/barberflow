// src/middleware/authorize.js
// Restringe acesso por perfil (admin | cliente)

const authorize = (...roles) => {
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Usuário não autenticado'
        })
      }
  
      if (!roles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: `Acesso negado. Requer perfil: ${roles.join(' ou ')}`
        })
      }
  
      next()
    }
  }
  
  module.exports = { authorize }