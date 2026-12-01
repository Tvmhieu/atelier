const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentCode: {
      type: String,
      unique: true
    },
    customerName: {
      type: String,
      required: [true, 'Vui lòng nhập họ và tên khách hàng'],
      trim: true
    },
    phone: {
      type: String,
      required: [true, 'Vui lòng nhập số điện thoại'],
      trim: true
    },
    email: {
      type: String,
      trim: true,
      default: ''
    },
    serviceType: {
      type: String,
      default: 'bespoke_suit'
    },
    serviceName: {
      type: String,
      default: 'May Đo Suit & Tuxedo Bespoke'
    },
    storeBranch: {
      type: String,
      default: 'Chi nhánh Đồng Khởi - TP. Hồ Chí Minh'
    },
    preferredDate: {
      type: Date,
      required: [true, 'Vui lòng chọn ngày mong muốn hẹn thử']
    },
    preferredTime: {
      type: String,
      default: '14:00 - 16:00'
    },
    notes: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'visited', 'completed', 'cancelled'],
      default: 'pending'
    },
    staffNote: {
      type: String,
      default: ''
    },
    assignedStaff: {
      type: String,
      default: 'Chuyên viên May Đo Atelier'
    }
  },
  {
    timestamps: true
  }
);

appointmentSchema.pre('save', async function (next) {
  if (!this.appointmentCode) {
    const count = await this.constructor.countDocuments();
    const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
    this.appointmentCode = `HEN-${dateStr}-${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Appointment', appointmentSchema);
