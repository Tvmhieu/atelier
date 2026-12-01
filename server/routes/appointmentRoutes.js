const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getAppointments,
  updateAppointment,
  deleteAppointment
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', createAppointment);
router.get('/', protect, authorize('staff', 'admin'), getAppointments);
router.put('/:id', protect, authorize('staff', 'admin'), updateAppointment);
router.delete('/:id', protect, authorize('admin'), deleteAppointment);

module.exports = router;
