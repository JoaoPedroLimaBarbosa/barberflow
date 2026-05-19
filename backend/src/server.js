// src/server.js
// Ponto de entrada da API BarberFlow

require('dotenv').config()
const express = require('express')
const cors = require('cors')
const morgan = require('morgan')

const authRoutes = require('./routes/auth')
const servicesRoutes = require('./routes/services')
const appointmentsRoutes = require('./routes/appointments')
const dashboardRoutes = require('./routes/dashboard')
const usersRoutes = require('./routes/users')
const { errorHandler } = require('./middleware/errorHandler')

const app = express()
const PORT = process.env.PORT || 3001

// ─── MIDDLEWARES GLOBAIS ──────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Log de requisições em desenvolvimento
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'))
}

// ─── ROTAS ────────────────────────────────────────────────────────────────────
const blockedSlotsRoutes = require('./routes/blockedSlots')

app.use('/api/auth', authRoutes)
app.use('/api/services', servicesRoutes)
app.use('/api/appointments', appointmentsRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/users', usersRoutes)
app.use('/api/blocked-slots', blockedSlotsRoutes)

// ─── HEALTH CHECK ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: '✅ BarberFlow API está online',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  })
})

// ─── ROTA NÃO ENCONTRADA ──────────────────────────────────────────────────────
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Rota ${req.originalUrl} não encontrada`
  })
})

// ─── HANDLER GLOBAL DE ERROS ──────────────────────────────────────────────────
app.use(errorHandler)

// ─── INICIA SERVIDOR ──────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('')
  console.log('🪒  BarberFlow API')
  console.log(`🚀 Rodando em: http://localhost:${PORT}`)
  console.log(`🌍 Ambiente: ${process.env.NODE_ENV || 'development'}`)
  console.log(`📡 Health: http://localhost:${PORT}/api/health`)
  console.log('')
})

module.exports = app