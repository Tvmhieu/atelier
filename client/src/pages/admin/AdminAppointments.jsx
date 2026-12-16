import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [statusUpdate, setStatusUpdate] = useState('');
  const [staffNoteUpdate, setStaffNoteUpdate] = useState('');
  const [assignedStaffUpdate, setAssignedStaffUpdate] = useState('');
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const statusMap = {
    pending: { label: 'Chờ liên hệ', color: 'bg-amber-100 text-amber-800 border-amber-200' },
    confirmed: { label: 'Đã xác nhận', color: 'bg-blue-100 text-blue-800 border-blue-200' },
    visited: { label: 'Đã tiếp đón tại cửa hàng', color: 'bg-purple-100 text-purple-800 border-purple-200' },
    completed: { label: 'Hoàn thành', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    cancelled: { label: 'Đã hủy', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  };

  const serviceTypeLabels = {
    bespoke_suit: 'May đo Suit / Tuxedo Cao Cấp',
    silk_dress: 'May đo Váy / Đầm Dạ Hội Lụa',
    alteration: 'Chỉnh Sửa Phom Dáng Hoàn Hảo',
    fitting_consult: 'Tư Vấn Phong Cách & Thử Mẫu',
    other: 'Yêu cầu May đo khác',
  };

  const getOverdueInfo = (appt) => {
    if (!appt?.preferredDate || !['pending', 'confirmed'].includes(appt.status)) {
      return { isOverdue: false, isToday: false, overdueDays: 0 };
    }
    const prefStr = typeof appt.preferredDate === 'string'
      ? appt.preferredDate.slice(0, 10)
      : new Date(appt.preferredDate).toISOString().slice(0, 10);
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (prefStr < todayStr) {
      const diffDays = Math.max(1, Math.round((new Date(todayStr) - new Date(prefStr)) / 86400000));
      return { isOverdue: true, isToday: false, overdueDays: diffDays };
    }
    return { isOverdue: false, isToday: prefStr === todayStr, overdueDays: 0 };
  };

  const overdueCount = appointments.filter((a) => getOverdueInfo(a).isOverdue).length;

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const url = filterStatus === 'all' 
        ? '/appointments' 
        : `/appointments?status=${filterStatus}`;
      const data = await api.get(url);
      if (data.success) {
        setAppointments(data.data || []);
      }
    } catch (err) {
      console.error('Lỗi khi tải lịch hẹn may đo:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [filterStatus]);

  const handleOpenDetail = (appt) => {
    setSelectedAppointment(appt);
    setStatusUpdate(appt.status);
    setStaffNoteUpdate(appt.staffNote || '');
    setAssignedStaffUpdate(appt.assignedStaff || '');
    setIsModalOpen(true);
    setMessage({ type: '', text: '' });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selectedAppointment) return;

    try {
      setUpdating(true);
      const data = await api.put(`/appointments/${selectedAppointment._id}`, {
        status: statusUpdate,
        staffNote: staffNoteUpdate,
        assignedStaff: assignedStaffUpdate,
      });
      if (data.success) {
        setMessage({ type: 'success', text: 'Cập nhật lịch hẹn thành công!' });
        fetchAppointments();
        setTimeout(() => {
          setIsModalOpen(false);
        }, 1200);
      } else {
        setMessage({ type: 'error', text: data.message || 'Cập nhật thất bại' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Lỗi kết nối máy chủ' });
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa lịch hẹn này?')) return;
    try {
      const data = await api.delete(`/appointments/${id}`);
      if (data.success) {
        fetchAppointments();
      }
    } catch (err) {
      alert(err.message || 'Lỗi khi xóa lịch hẹn');
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Tiêu đề trang */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-surface-container">
        <div>
          <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block mb-1">
            DỊCH VỤ THƯỢNG KHÁCH
          </span>
          <h1 className="font-editorial-serif text-3xl text-on-surface uppercase tracking-tight">
            Quản Lý Lịch Hẹn May Đo
          </h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Theo dõi, phân công chuyên viên và cập nhật tiến độ tiếp đón khách hàng tại cửa hàng.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchAppointments}
            className="flex items-center gap-2 px-4 py-2 bg-surface-container hover:bg-surface-container-high rounded text-body-sm font-medium transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">refresh</span>
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Các tab lọc trạng thái */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'all', label: 'Tất cả lịch hẹn' },
          { key: 'pending', label: 'Chờ liên hệ' },
          { key: 'confirmed', label: 'Đã xác nhận' },
          { key: 'visited', label: 'Đã tiếp đón tại cửa hàng' },
          { key: 'completed', label: 'Hoàn thành' },
          { key: 'cancelled', label: 'Đã hủy' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterStatus(tab.key)}
            className={`px-4 py-2 rounded text-body-sm font-medium transition-colors ${
              filterStatus === tab.key
                ? 'bg-primary text-on-primary font-bold shadow-sm'
                : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Biểu ngữ cảnh báo quá hẹn */}
      {overdueCount > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-rose-50 border border-rose-300 text-rose-800 shadow-sm">
          <span className="material-symbols-outlined text-[22px] text-rose-600">warning</span>
          <div className="text-body-sm">
            <strong className="font-semibold">Cảnh báo quá hẹn:</strong> Hiện có{' '}
            <strong className="font-bold underline">{overdueCount} lịch hẹn</strong> đã qua ngày dự kiến nhưng vẫn chưa được tiếp đón / hoàn tất.
          </div>
        </div>
      )}

      {/* Danh sách / Bảng */}
      <div className="bg-surface-container-lowest border border-surface-container rounded-lg overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-20 text-center text-outline">
            <span className="material-symbols-outlined text-4xl animate-spin">progress_activity</span>
            <p className="mt-2 text-body-sm">Đang tải danh sách lịch hẹn may đo...</p>
          </div>
        ) : appointments.length === 0 ? (
          <div className="py-20 text-center text-outline">
            <span className="material-symbols-outlined text-5xl">event_busy</span>
            <p className="mt-2 text-body-md font-medium text-on-surface">Không tìm thấy lịch hẹn nào</p>
            <p className="text-body-sm text-on-surface-variant">Thử chọn bộ lọc trạng thái khác</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-body-sm">
              <thead>
                <tr className="bg-surface-container-low border-b border-surface-container font-label-caps uppercase text-[11px] text-outline tracking-wider">
                  <th className="py-3.5 px-4">Mã hẹn</th>
                  <th className="py-3.5 px-4">Khách hàng</th>
                  <th className="py-3.5 px-4">Dịch vụ may đo</th>
                  <th className="py-3.5 px-4">Cửa hàng tiếp đón</th>
                  <th className="py-3.5 px-4">Thời gian hẹn</th>
                  <th className="py-3.5 px-4">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {appointments.map((appt) => {
                  const statusInfo = statusMap[appt.status] || { label: appt.status, color: 'bg-gray-100 text-gray-800' };
                  const { isOverdue, isToday, overdueDays } = getOverdueInfo(appt);
                  return (
                    <tr
                      key={appt._id}
                      className={`transition-colors ${
                        isOverdue
                          ? 'bg-rose-50/75 hover:bg-rose-100/75 border-l-4 border-l-rose-600'
                          : isToday
                          ? 'bg-amber-50/50 hover:bg-amber-100/50 border-l-4 border-l-amber-500'
                          : 'hover:bg-surface-container/50'
                      }`}
                    >
                      <td className="py-4 px-4 font-mono font-bold text-on-surface">
                        {appt.appointmentCode}
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-on-surface">{appt.customerName}</div>
                        <div className="text-body-xs text-on-surface-variant flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">call</span>
                          <span>{appt.phone}</span>
                        </div>
                        {appt.email && (
                          <div className="text-body-xs text-outline">{appt.email}</div>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-medium text-on-surface">
                          {serviceTypeLabels[appt.serviceType] || appt.serviceType}
                        </span>
                        {appt.serviceName && (
                          <div className="text-body-xs text-outline-variant">{appt.serviceName}</div>
                        )}
                      </td>
                      <td className="py-4 px-4 text-on-surface">
                        <div className="flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[16px] text-secondary">store</span>
                          <span>{appt.storeBranch || 'Chưa chọn'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className={`font-medium flex items-center gap-1.5 flex-wrap ${isOverdue ? 'text-rose-700 font-bold' : 'text-on-surface'}`}>
                          <span>
                            {typeof appt.preferredDate === 'string' ? appt.preferredDate.slice(0, 10) : new Date(appt.preferredDate).toLocaleDateString('vi-VN')}
                          </span>
                          {isOverdue && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-label-caps uppercase font-bold tracking-wider">
                              <span className="material-symbols-outlined text-[12px]">warning</span>
                              Quá hạn {overdueDays} ngày
                            </span>
                          )}
                          {isToday && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded bg-amber-500 text-white text-[10px] font-label-caps uppercase font-bold tracking-wider">
                              Hôm nay
                            </span>
                          )}
                        </div>
                        <div className="text-body-xs text-outline">{appt.preferredTime || 'Trong giờ làm việc'}</div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-semibold border ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenDetail(appt)}
                          className="px-3 py-1.5 bg-surface-container hover:bg-surface-container-high text-on-surface rounded text-body-xs font-semibold transition-colors"
                        >
                          Chi tiết & Xử lý
                        </button>
                        <button
                          onClick={() => handleDelete(appt._id)}
                          className="p-1.5 text-outline hover:text-rose-600 rounded hover:bg-rose-50 transition-colors"
                          title="Xóa lịch hẹn"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Hộp thoại chi tiết & xử lý */}
      {isModalOpen && selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-container-lowest border border-surface-container rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-6">
            <div className="flex items-start justify-between pb-4 border-b border-surface-container">
              <div>
                <span className="text-[12px] font-label-caps text-secondary uppercase font-bold tracking-wider">
                  MÃ HẸN: {selectedAppointment.appointmentCode}
                </span>
                <h2 className="font-editorial-serif text-2xl text-on-surface uppercase">
                  Chi Tiết Lịch Hẹn May Đo
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-outline hover:text-on-surface rounded-full hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[22px]">close</span>
              </button>
            </div>

            {/* Khung thông tin khách hàng */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-surface-container-low p-4 rounded-lg">
              <div>
                <p className="text-[11px] font-label-caps uppercase text-outline">Khách hàng</p>
                <p className="font-bold text-on-surface text-body-md">{selectedAppointment.customerName}</p>
                <p className="text-body-sm text-on-surface-variant">SĐT: {selectedAppointment.phone}</p>
                {selectedAppointment.email && <p className="text-body-sm text-on-surface-variant">Email: {selectedAppointment.email}</p>}
              </div>
              <div>
                <p className="text-[11px] font-label-caps uppercase text-outline">Dịch vụ & Địa điểm</p>
                <p className="font-semibold text-on-surface">
                  {serviceTypeLabels[selectedAppointment.serviceType] || selectedAppointment.serviceType}
                </p>
                <p className="text-body-sm text-on-surface-variant">Cửa hàng: {selectedAppointment.storeBranch}</p>
                <p className="text-body-sm text-secondary font-medium">
                  Hẹn lúc: {selectedAppointment.preferredTime} •{' '}
                  {typeof selectedAppointment.preferredDate === 'string'
                    ? selectedAppointment.preferredDate.slice(0, 10)
                    : new Date(selectedAppointment.preferredDate).toLocaleDateString('vi-VN')}
                </p>
              </div>
            </div>

            {/* Ghi chú của khách hàng */}
            {selectedAppointment.notes && (
              <div className="bg-surface-container-low/60 p-4 rounded-lg border border-surface-container">
                <p className="text-[11px] font-label-caps uppercase text-outline mb-1">Ghi chú từ khách hàng:</p>
                <p className="text-body-sm text-on-surface italic">"{selectedAppointment.notes}"</p>
              </div>
            )}

            {/* Biểu mẫu cập nhật */}
            <form onSubmit={handleUpdate} className="space-y-4 pt-2">
              <h3 className="font-headline-sm text-headline-sm uppercase text-secondary font-semibold">
                Cập Nhật Tiến Độ & Xử Lý
              </h3>

              {message.text && (
                <div
                  className={`p-3 rounded text-body-sm ${
                    message.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {message.text}
                </div>
              )}

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1.5">
                  Trạng thái xử lý:
                </label>
                <select
                  value={statusUpdate}
                  onChange={(e) => setStatusUpdate(e.target.value)}
                  className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="pending">Chờ liên hệ</option>
                  <option value="confirmed">Đã xác nhận</option>
                  <option value="visited">Đã tiếp đón tại cửa hàng</option>
                  <option value="completed">Hoàn thành</option>
                  <option value="cancelled">Đã hủy</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1.5">
                  Chuyên viên phụ trách / Thợ may đón tiếp:
                </label>
                <input
                  type="text"
                  value={assignedStaffUpdate}
                  onChange={(e) => setAssignedStaffUpdate(e.target.value)}
                  placeholder="Ví dụ: Master Tailor Nguyễn Văn A"
                  className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1.5">
                  Ghi chú nội bộ chuyên viên:
                </label>
                <textarea
                  rows={3}
                  value={staffNoteUpdate}
                  onChange={(e) => setStaffNoteUpdate(e.target.value)}
                  placeholder="Ghi chú số đo đặc biệt, vải khách yêu cầu, hoặc kết quả tiếp đón..."
                  className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface rounded text-body-sm font-medium transition-colors"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-6 py-2 bg-primary text-on-primary rounded text-body-sm font-bold shadow hover:bg-primary/90 transition-all disabled:opacity-50"
                >
                  {updating ? 'Đang lưu...' : 'Lưu Thay Đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAppointments;
