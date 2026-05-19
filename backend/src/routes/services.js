// src/routes/services.js
const express = require('express')
const router = express.Router()
const { body } = require('express-validator')
const {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService
} = require('../controllers/servicesController')
const { authenticate } = require('../middleware/auth')
const { authorize } = require('../middleware/authorize')

// Validação de serviço
const serviceValidation = [
  body('name').trim().notEmpty().withMessage('Nome do serviço é obrigatório'),
  body('price').isFloat({ min: 0 }).withMessage('Preço deve ser um número positivo'),
  body('duration').isInt({ min: 1 }).withMessage('Duração deve ser um número inteiro positivo (minutos)')
]

// Listagem pública (clientes também precisam ver)
router.get('/', authenticate, getServices)
router.get('/:id', authenticate, getServiceById)

// Somente admin pode criar, editar e excluir
router.post('/', authenticate, authorize('admin'), serviceValidation, createService)
router.put('/:id', authenticate, authorize('admin'), serviceValidation, updateService)
router.delete('/:id', authenticate, authorize('admin'), deleteService)

module.exports = router