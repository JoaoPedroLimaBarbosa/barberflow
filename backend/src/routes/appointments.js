// src/routes/appointments.js
const express = require('express')
const router = express.Router()
const { body } = require('express-validator')
const {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment
} = require('../controllers/appointmentsController')
const { authenticate } = require('../middleware/auth')

// Validação de agendamento
const appointmentValidation = [
  body('service_id').notEmpty().withMessage('Serviço é obrigatório'),
  body('appointment_date').isDate().withMessage('Data inválida (YYYY-MM-DD)'),
  body('appointment_time').matches(/^\d{2}:\d{2}$/).withMessage('Horário inválido (HH:MM)')
]

// Todas as rotas exigem autenticação
// Admin vê todos; cliente vê apenas os seus (lógica no controller)
router.get('/', authenticate, getAppointments)
router.get('/:id', authenticate, getAppointmentById)
router.post('/', authenticate, appointmentValidation, createAppointment)
router.put('/:id', authenticate, updateAppointment)
router.delete('/:id', authenticate, deleteAppointment)

module.exports = router