const express = require('express')
const { list, create, update, remove, graduates } = require('../controllers/studentController')
const { resetStudentPin } = require('../controllers/authController')
const { studentAbsenceCount } = require('../controllers/attendanceController')
const { transfer } = require('../controllers/studentTransferController')
const { authenticate, requireRole } = require('../middleware/auth')
const asyncHandler = require('../middleware/asyncHandler')

const router = express.Router()

router.get('/', authenticate, asyncHandler(list))
router.get('/graduates', authenticate, asyncHandler(graduates))
router.post('/', authenticate, requireRole('admin', 'teacher'), asyncHandler(create))
router.patch('/:id', authenticate, requireRole('admin', 'teacher'), asyncHandler(update))
router.post('/:id/reset-pin', authenticate, requireRole('admin', 'teacher'), asyncHandler(resetStudentPin))
router.delete('/:id', authenticate, requireRole('admin', 'teacher'), asyncHandler(remove))
router.get('/:id/absences', authenticate, asyncHandler(studentAbsenceCount))
router.post('/:id/transfer', authenticate, requireRole('admin'), asyncHandler(transfer))

module.exports = router
