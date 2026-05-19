// src/routes/blockedSlots.js
const express = require('express')
const router = express.Router()
const { getBlockedSlots, createBlockedSlot, deleteBlockedSlot } = require('../controllers/blockedSlotsController')
const { authenticate } = require('../middleware/auth')
const { authorize } = require('../middleware/authorize')

// Listar bloqueios — todos autenticados podem ver (para bloquear horários no agendamento)
router.get('/', authenticate, getBlockedSlots)

// Criar e remover — apenas admin
router.post('/', authenticate, authorize('admin'), createBlockedSlot)
router.delete('/:id', authenticate, authorize('admin'), deleteBlockedSlot)

module.exports = router