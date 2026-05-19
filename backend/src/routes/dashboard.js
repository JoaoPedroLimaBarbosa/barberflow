// src/routes/dashboard.js
const express = require('express')
const router = express.Router()
const { getDashboardStats } = require('../controllers/dashboardController')
const { authenticate } = require('../middleware/auth')
const { authorize } = require('../middleware/authorize')

// Apenas admin acessa o dashboard
router.get('/stats', authenticate, authorize('admin'), getDashboardStats)

module.exports = router