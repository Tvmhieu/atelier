const express = require('express');
const router = express.Router();
const {
  createVnpayPaymentUrl,
  verifyVnpayReturn,
  vnpayIpn
} = require('../controllers/paymentController');
const { optionalAuth } = require('../middleware/auth');

router.post('/vnpay/create', optionalAuth, createVnpayPaymentUrl);
router.get('/vnpay/verify', verifyVnpayReturn);
router.get('/vnpay/ipn', vnpayIpn);

module.exports = router;
