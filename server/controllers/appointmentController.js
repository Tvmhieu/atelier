const Appointment = require('../models/Appointment');

// @desc    Tạo lịch hẹn may đo mới (Khách hàng từ website)
// @route   POST /api/appointments — Tạo lịch hẹn may đo mới
// @access  Công khai
const createAppointment = async (req, res, next) => {
  try {
    const {
      customerName,
      phone,
      email,
      serviceType,
      serviceName,
      storeBranch,
      preferredDate,
      preferredTime,
      notes
    } = req.body;

    if (!customerName || !phone || !preferredDate) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp đầy đủ họ tên, số điện thoại và ngày hẹn mong muốn.'
      });
    }

    const appointment = await Appointment.create({
      customerName,
      phone,
      email,
      serviceType: serviceType || 'bespoke_suit',
      serviceName: serviceName || 'May Đo Suit & Tuxedo Bespoke',
      storeBranch: storeBranch || 'Chi nhánh Đồng Khởi - TP. Hồ Chí Minh',
      preferredDate: new Date(preferredDate),
      preferredTime: preferredTime || '14:00 - 16:00',
      notes: notes || '',
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Đặt lịch hẹn may đo thành công! Chuyên viên Atelier sẽ liên hệ xác nhận trong ít phút.',
      data: appointment,
      appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy danh sách lịch hẹn may đo
// @route   GET /api/appointments — Lấy danh sách lịch hẹn
// @access  Nội bộ (Nhân viên / Quản trị)
const getAppointments = async (req, res, next) => {
  try {
    const { status, search, storeBranch } = req.query;
    const query = {};

    if (status) query.status = status;
    if (storeBranch) query.storeBranch = new RegExp(storeBranch, 'i');

    if (search) {
      const q = search.trim();
      query.$or = [
        { appointmentCode: new RegExp(q, 'i') },
        { customerName: new RegExp(q, 'i') },
        { phone: new RegExp(q, 'i') }
      ];
    }

    const appointments = await Appointment.find(query).sort({ preferredDate: 1, createdAt: -1 });

    const totalCount = await Appointment.countDocuments();
    const pendingCount = await Appointment.countDocuments({ status: 'pending' });
    const confirmedCount = await Appointment.countDocuments({ status: 'confirmed' });
    const visitedCount = await Appointment.countDocuments({ status: 'visited' });
    const completedCount = await Appointment.countDocuments({ status: 'completed' });

    res.json({
      success: true,
      count: appointments.length,
      stats: {
        total: totalCount,
        pending: pendingCount,
        confirmed: confirmedCount,
        visited: visitedCount,
        completed: completedCount
      },
      data: appointments,
      appointments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cập nhật trạng thái và ghi chú lịch hẹn
// @route   PUT /api/appointments/:id — Cập nhật lịch hẹn
// @access  Nội bộ (Nhân viên / Quản trị)
const updateAppointment = async (req, res, next) => {
  try {
    const { status, staffNote, assignedStaff, storeBranch, preferredDate, preferredTime } = req.body;

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lịch hẹn này.'
      });
    }

    if (status) appointment.status = status;
    if (staffNote !== undefined) appointment.staffNote = staffNote;
    if (assignedStaff) appointment.assignedStaff = assignedStaff;
    if (storeBranch) appointment.storeBranch = storeBranch;
    if (preferredDate) appointment.preferredDate = new Date(preferredDate);
    if (preferredTime) appointment.preferredTime = preferredTime;

    await appointment.save();

    res.json({
      success: true,
      message: 'Cập nhật lịch hẹn thành công!',
      data: appointment,
      appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Xóa lịch hẹn
// @route   DELETE /api/appointments/:id — Xóa lịch hẹn
// @access  Nội bộ (Quản trị)
const deleteAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lịch hẹn cần xóa.'
      });
    }

    res.json({
      success: true,
      message: 'Đã xóa lịch hẹn thành công.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAppointment,
  getAppointments,
  updateAppointment,
  deleteAppointment
};
