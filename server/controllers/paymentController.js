const crypto = require('crypto');
const Order = require('../models/Order');
const { deductOrderStock } = require('../utils/orderInventory');

async function finalizePrepaidOrder(order, notePrefix, actorName) {
  const previousStatus = order.orderStatus;
  order.paymentStatus = 'paid';

  // Sau khi thanh toán trước thành công -> chuyển sang đang chờ đóng gói ('packaging')
  if (['pending', 'confirmed'].includes(previousStatus)) {
    order.orderStatus = 'packaging';
    await deductOrderStock(order, actorName);
  }

  order.statusHistory.push({
    status: order.orderStatus,
    note: `${notePrefix} — Đơn chuyển sang chờ đóng gói`,
    changedBy: actorName,
    changedAt: new Date()
  });

  await order.save();
}

function formatVnpDate(date) {
  // Múi giờ GMT+7 (Việt Nam), định dạng YYYYMMDDHHmmss
  const vnTime = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return (
    vnTime.getUTCFullYear() +
    pad(vnTime.getUTCMonth() + 1) +
    pad(vnTime.getUTCDate()) +
    pad(vnTime.getUTCHours()) +
    pad(vnTime.getUTCMinutes()) +
    pad(vnTime.getUTCSeconds())
  );
}

function sortAndEncodeParams(obj) {
  const sortedKeys = Object.keys(obj).sort();
  const pairs = [];
  for (const key of sortedKeys) {
    const val = obj[key];
    if (val !== undefined && val !== null && val !== '') {
      pairs.push(
        `${encodeURIComponent(key)}=${encodeURIComponent(String(val)).replace(/%20/g, '+')}`
      );
    }
  }
  return pairs.join('&');
}

function signVnpayData(signData, secretKey) {
  return crypto
    .createHmac('sha512', secretKey)
    .update(Buffer.from(signData, 'utf-8'))
    .digest('hex');
}

// @desc    Tạo URL thanh toán VNPay Sandbox cho đơn hàng
// @route   POST /api/payments/vnpay/create — Tạo URL thanh toán VNPay
// @access  Công khai (tùy chọn đăng nhập)
const createVnpayPaymentUrl = async (req, res, next) => {
  try {
    const { orderId, orderNumber } = req.body;
    const tmnCode = process.env.VNP_TMN_CODE;
    const secretKey = process.env.VNP_HASH_SECRET;
    const vnpUrl = process.env.VNP_URL || 'https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html';
    const returnUrl = process.env.VNP_RETURN_URL || 'http://localhost:5173/payment/vnpay-return';

    if (!tmnCode || !secretKey) {
      console.error('⚠️ [VNPay] Thiếu cấu hình VNP_TMN_CODE hoặc VNP_HASH_SECRET.');
      return res.status(500).json({
        success: false,
        message: 'Cổng thanh toán VNPay tạm thời chưa sẵn sàng.'
      });
    }

    let order = null;
    if (orderId) {
      order = await Order.findById(orderId);
    } else if (orderNumber) {
      const formatted = orderNumber.startsWith('#') ? orderNumber : `#${orderNumber}`;
      order = await Order.findOne({ orderNumber: formatted });
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng để thanh toán.' });
    }
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Đơn hàng này đã được thanh toán.' });
    }

    const now = new Date();
    const createDate = formatVnpDate(now);
    const expireDate = formatVnpDate(new Date(now.getTime() + 15 * 60 * 1000));
    const txnRef = `${order._id}_${Date.now().toString().slice(-6)}`;

    let ipAddr =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      '127.0.0.1';
    if (ipAddr === '::1' || ipAddr.startsWith('::ffff:')) {
      ipAddr = '127.0.0.1';
    }

    const vnpParams = {
      vnp_Version: '2.1.0',
      vnp_Command: 'pay',
      vnp_TmnCode: tmnCode,
      vnp_Locale: 'vn',
      vnp_CurrCode: 'VND',
      vnp_TxnRef: txnRef,
      vnp_OrderInfo: `Thanh toan don hang ${order.orderNumber.replace('#', '')}`,
      vnp_OrderType: 'fashion',
      vnp_Amount: Math.round(order.totalAmount * 100),
      vnp_ReturnUrl: returnUrl,
      vnp_IpAddr: ipAddr,
      vnp_CreateDate: createDate,
      vnp_ExpireDate: expireDate
    };

    const signData = sortAndEncodeParams(vnpParams);
    const secureHash = signVnpayData(signData, secretKey);
    const paymentUrl = `${vnpUrl}?${signData}&vnp_SecureHash=${secureHash}`;

    res.json({
      success: true,
      paymentUrl,
      txnRef
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Xác thực chữ ký khi VNPay redirect về vnp_ReturnUrl & cập nhật đơn hàng
// @route   GET /api/payments/vnpay/verify — Xác thực kết quả trả về từ VNPay
// @access  Công khai
const verifyVnpayReturn = async (req, res, next) => {
  try {
    const secretKey = process.env.VNP_HASH_SECRET;
    if (!secretKey) {
      console.error('⚠️ [VNPay] Thiếu cấu hình VNP_HASH_SECRET khi xác thực callback.');
      return res.status(500).json({ success: false, message: 'Không thể xác thực giao dịch VNPay vào lúc này.' });
    }

    const vnpParams = { ...req.query };
    const secureHash = vnpParams.vnp_SecureHash;
    delete vnpParams.vnp_SecureHash;
    delete vnpParams.vnp_SecureHashType;

    const signData = sortAndEncodeParams(vnpParams);
    const expectedHash = signVnpayData(signData, secretKey);

    if (!secureHash || secureHash.toLowerCase() !== expectedHash.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: 'Chữ ký xác thực VNPay không hợp lệ (Checksum mismatch).'
      });
    }

    const orderId = String(vnpParams.vnp_TxnRef || '').split('_')[0];
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng tương ứng.' });
    }

    const responseCode = vnpParams.vnp_ResponseCode;
    const transactionStatus = vnpParams.vnp_TransactionStatus;
    const transactionNo = vnpParams.vnp_TransactionNo || '';

    if (responseCode === '00' && transactionStatus === '00') {
      if (order.paymentStatus !== 'paid') {
        await finalizePrepaidOrder(
          order,
          `Thanh toán thành công qua VNPay Sandbox (Mã GD: ${transactionNo})`,
          'VNPay Gateway'
        );
      }

      return res.json({
        success: true,
        message: 'Thanh toán VNPay thành công. Đơn hàng đã chuyển sang trạng thái Đang đóng gói.',
        transactionNo,
        order
      });
    }

    if (order.paymentStatus === 'pending') {
      order.paymentStatus = 'failed';
      order.statusHistory.push({
        status: order.orderStatus,
        note: `Giao dịch VNPay chưa hoàn tất (Mã lỗi: ${responseCode})`,
        changedBy: 'VNPay Gateway',
        changedAt: new Date()
      });
      await order.save();
    }

    return res.json({
      success: false,
      code: responseCode,
      message: `Giao dịch VNPay thất bại hoặc đã bị hủy (Mã: ${responseCode}).`,
      order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    IPN Webhook cho VNPay khi chạy trên domain public
// @route   GET /api/payments/vnpay/ipn — Webhook IPN của VNPay
// @access  Công khai
const vnpayIpn = async (req, res) => {
  try {
    const secretKey = process.env.VNP_HASH_SECRET;
    const vnpParams = { ...req.query };
    const secureHash = vnpParams.vnp_SecureHash;
    delete vnpParams.vnp_SecureHash;
    delete vnpParams.vnp_SecureHashType;

    const signData = sortAndEncodeParams(vnpParams);
    const expectedHash = signVnpayData(signData, secretKey || '');

    if (!secureHash || secureHash.toLowerCase() !== expectedHash.toLowerCase()) {
      return res.status(200).json({ RspCode: '97', Message: 'Checksum failed' });
    }

    const orderId = String(vnpParams.vnp_TxnRef || '').split('_')[0];
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(200).json({ RspCode: '01', Message: 'Order not found' });
    }

    const amount = Number(vnpParams.vnp_Amount || 0) / 100;
    if (amount !== order.totalAmount) {
      return res.status(200).json({ RspCode: '04', Message: 'Invalid amount' });
    }

    if (order.paymentStatus === 'paid') {
      return res.status(200).json({ RspCode: '02', Message: 'Order already confirmed' });
    }

    if (vnpParams.vnp_ResponseCode === '00') {
      await finalizePrepaidOrder(
        order,
        `Xác nhận IPN từ VNPay (Mã GD: ${vnpParams.vnp_TransactionNo || ''})`,
        'VNPay IPN'
      );
    }

    return res.status(200).json({ RspCode: '00', Message: 'Confirm Success' });
  } catch (error) {
    return res.status(200).json({ RspCode: '99', Message: 'Unknown error' });
  }
};

module.exports = {
  createVnpayPaymentUrl,
  verifyVnpayReturn,
  vnpayIpn
};
