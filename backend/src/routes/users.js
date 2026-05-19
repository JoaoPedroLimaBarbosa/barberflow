// src/routes/users.js
const express = require('express')
const router = express.Router()
const { getUsers, getUserById, updateUser, deleteUser } = require('../controllers/usersController')
const { authenticate } = require('../middleware/auth')
const { authorize } = require('../middleware/authorize')

// Apenas admin gerencia usuários
router.get('/', authenticate, authorize('admin'), getUsers)
router.get('/:id', authenticate, authorize('admin'), getUserById)
router.put('/:id', authenticate, authorize('admin'), updateUser)
router.delete('/:id', authenticate, authorize('admin'), deleteUser)

module.exports = router