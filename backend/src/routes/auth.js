// src/routes/auth.js
const express = require('express')
const router = express.Router()
const { body } = require('express-validator')
const { register, login, getMe, updateProfile, logout } = require('../controllers/authController')
const { authenticate } = require('../middleware/auth')

// Validações
const registerValidation = [
  body('name').trim().notEmpty().withMessage('Nome é obrigatório'),
  body('email').isEmail().withMessage('E-mail inválido'),
  body('password').isLength({ min: 6 }).withMessage('Senha deve ter no mínimo 6 caracteres')
]

const loginValidation = [
  body('email').isEmail().withMessage('E-mail inválido'),
  body('password').notEmpty().withMessage('Senha é obrigatória')
]

// Rotas públicas
router.post('/register', registerValidation, register)
router.post('/login', loginValidation, login)

// Rotas protegidas
router.post('/logout', authenticate, logout)
router.get('/me', authenticate, getMe)
router.put('/profile', authenticate, updateProfile)

module.exports = router