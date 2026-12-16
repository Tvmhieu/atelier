import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export const PolicyPage = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div>
        <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block mb-1">
          CHÍNH SÁCH DỊCH VỤ
        </span>
        <h1 className="font-editorial-serif text-3xl sm:text-4xl uppercase tracking-tight text-on-surface">
          Chính Sách Vận Chuyển, Đổi Trả & Bảo Hành
        </h1>
      </div>

      <div className="bg-surface-container-lowest border border-surface-container rounded p-6 sm:p-8 space-y-6 text-body-md text-on-surface leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-headline-sm text-headline-sm text-secondary font-semibold">1. Chính Sách Giao Hàng & Biểu Phí</h2>
          <p>• <strong>Miễn phí vận chuyển:</strong> Toàn quốc cho tất cả các đơn hàng có giá trị thanh toán từ 2.000.000₫ trở lên.</p>
          <p>• <strong>Đơn hàng dưới 2.000.000₫:</strong> Áp dụng mức phí vận chuyển cố định 35.000₫ trên toàn quốc.</p>
          <p>• <strong>Thời gian giao hàng tiêu chuẩn:</strong> 1-2 ngày đối với khu vực TP.HCM & Hà Nội; 2-4 ngày đối với các tỉnh thành khác.</p>
        </section>

        <section className="space-y-2 pt-4 border-t border-surface-container">
          <h2 className="font-headline-sm text-headline-sm text-secondary font-semibold">2. Quy Định Đổi Trả & May Đo Lại Trong 7 Ngày</h2>
          <p>• Quý khách được quyền đổi size, đổi màu hoặc đổi mẫu trong vòng 07 ngày kể từ khi nhận hàng.</p>
          <p>• Sản phẩm phải còn nguyên tem mác thương hiệu Atelier, không có dấu hiệu đã qua giặt tẩy hoặc chỉnh sửa.</p>
          <p>• Đội ngũ chuyên viên may đo hỗ trợ chỉnh sửa phom miễn phí tại hệ thống Boutique Atelier.</p>
        </section>

        <section className="space-y-2 pt-4 border-t border-surface-container">
          <h2 className="font-headline-sm text-headline-sm text-secondary font-semibold">3. Cam Kết Bảo Mật Thông Tin</h2>
          <p>• Toàn bộ thông tin số đo may đo, địa chỉ và lịch sử giao dịch được bảo mật nghiêm ngặt và không bao giờ chia sẻ cho bên thứ ba.</p>
        </section>
      </div>
    </div>
  );
};

export const ContactPage = () => {
  const [storeSettings, setStoreSettings] = useState(null);
  const [loadingSettings, setLoadingSettings] = useState(true);

  // Trạng thái biểu mẫu đặt lịch hẹn
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceType, setServiceType] = useState('bespoke_suit');
  const [storeBranch, setStoreBranch] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('10:00 - 12:00');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [successInfo, setSuccessInfo] = useState(null);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    fetch('/api/settings/store')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setStoreSettings(data.data);
          const activeBranches = data.data.branches?.filter((b) => b.isActive !== false) || [];
          if (activeBranches.length > 0) {
            setStoreBranch(activeBranches[0].name);
          }
        }
      })
      .catch((err) => console.error('Lỗi khi tải thông tin cửa hàng:', err))
      .finally(() => setLoadingSettings(false));
  }, []);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setErrorText('');

    if (!customerName.trim() || !phone.trim() || !preferredDate) {
      setErrorText('Vui lòng điền họ tên, số điện thoại và ngày hẹn mong muốn!');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          email,
          serviceType,
          storeBranch,
          preferredDate,
          preferredTime,
          notes,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSuccessInfo(data.data);
        // Đặt lại biểu mẫu
        setNotes('');
      } else {
        setErrorText(data.message || 'Đặt lịch hẹn không thành công. Vui lòng thử lại!');
      }
    } catch (err) {
      setErrorText('Lỗi kết nối máy chủ. Vui lòng thử lại sau ít phút.');
    } finally {
      setSubmitting(false);
    }
  };

  const branches = storeSettings?.branches?.filter((b) => b.isActive !== false) || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div>
        <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block mb-1">
          DỊCH VỤ THƯỢNG KHÁCH
        </span>
        <h1 className="font-editorial-serif text-3xl sm:text-4xl uppercase tracking-tight text-on-surface">
          Hệ Thống Cửa Hàng & Đặt Hẹn May Đo
        </h1>
        <p className="text-body-sm text-on-surface-variant mt-2 max-w-2xl">
          Trải nghiệm dịch vụ tư vấn may đo Haute Couture độc bản cùng các nghệ nhân hàng đầu tại hệ thống cửa hàng Atelier trên toàn quốc.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Cột địa chỉ cửa hàng (5 cột) */}
        <div className="lg:col-span-5 bg-surface-container-lowest border border-surface-container rounded-xl p-6 space-y-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-surface-container pb-3">
            <span className="material-symbols-outlined text-secondary text-[22px]">store</span>
            <h2 className="font-headline-sm text-headline-sm uppercase text-secondary font-semibold">
              Hệ Thống Cửa Hàng
            </h2>
          </div>

          {loadingSettings ? (
            <div className="py-8 text-center text-outline text-body-sm">
              Đang tải danh sách cửa hàng...
            </div>
          ) : branches.length > 0 ? (
            <div className="space-y-6">
              {branches.map((b, i) => (
                <div key={i} className="space-y-1 pb-4 border-b border-surface-container last:border-0 last:pb-0">
                  <div className="flex items-center gap-2">
                    <strong className="block text-body-md text-on-surface">{b.name}</strong>
                    {b.isFlagship && (
                      <span className="px-2 py-0.5 bg-primary text-on-primary text-[10px] font-label-caps uppercase rounded">
                        Flagship
                      </span>
                    )}
                  </div>
                  <p className="text-body-sm text-on-surface-variant">{b.address}</p>
                  {b.phone && (
                    <p className="text-secondary font-label-numeric text-body-sm flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">call</span>
                      <span>Hotline: {b.phone}</span>
                    </p>
                  )}
                  <p className="text-[12px] text-outline flex items-center gap-1">
                    <span className="material-symbols-outlined text-[15px]">schedule</span>
                    <span>Giờ mở cửa: {b.openingHours || '09:30 - 21:30'}</span>
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4 text-body-sm text-on-surface">
              <div>
                <strong className="block text-body-md text-on-surface">Cửa Hàng Đồng Khởi - TP. Hồ Chí Minh</strong>
                <p className="text-on-surface-variant">68 Đồng Khởi, Phường Bến Nghé, Quận 1, TP.HCM</p>
                <p className="text-secondary font-label-numeric">Hotline: 0901 234 567</p>
              </div>
              <div className="pt-3 border-t border-surface-container">
                <strong className="block text-body-md text-on-surface">Cửa Hàng Tràng Tiền - Hà Nội</strong>
                <p className="text-on-surface-variant">22 Tràng Tiền, Quận Hoàn Kiếm, Hà Nội</p>
                <p className="text-secondary font-label-numeric">Hotline: 0908 777 999</p>
              </div>
            </div>
          )}

          {storeSettings?.hotline && (
            <div className="p-4 bg-surface-container-low rounded-lg space-y-1">
              <p className="text-[11px] font-label-caps uppercase text-outline">Tổng đài chăm sóc khách hàng</p>
              <p className="text-headline-sm font-semibold text-secondary">{storeSettings.hotline}</p>
              {storeSettings.email && (
                <p className="text-body-xs text-on-surface-variant">Email: {storeSettings.email}</p>
              )}
            </div>
          )}
        </div>

        {/* Cột biểu mẫu đặt lịch hẹn may đo (7 cột) */}
        <div className="lg:col-span-7 bg-surface-container-lowest border border-surface-container rounded-xl p-6 shadow-sm space-y-6">
          <div className="border-b border-surface-container pb-3">
            <h2 className="font-headline-sm text-headline-sm uppercase text-secondary font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">calendar_month</span>
              <span>Đặt Lịch Hẹn May Đo Riêng</span>
            </h2>
            <p className="text-body-xs text-outline mt-1">
              Quý khách vui lòng để lại thông tin, chuyên viên may đo riêng của Atelier sẽ liên hệ xác nhận lịch hẹn trong 15 phút.
            </p>
          </div>

          {successInfo ? (
            <div className="p-6 bg-secondary-fixed/30 border border-secondary text-on-surface rounded-xl space-y-3 animate-fade-in">
              <div className="flex items-center gap-2 text-secondary font-bold text-headline-sm">
                <span className="material-symbols-outlined text-2xl">verified</span>
                <span>Đặt Lịch Hẹn Thành Công!</span>
              </div>
              <p className="text-body-sm leading-relaxed">
                Cảm ơn quý khách <strong>{successInfo.customerName}</strong>. Lịch hẹn may đo của quý khách đã được ghi nhận trên hệ thống Atelier.
              </p>
              <div className="bg-surface-container-lowest p-3 rounded-lg border border-surface-container text-body-xs space-y-1">
                <p><strong>Mã lịch hẹn:</strong> <span className="font-mono font-bold text-secondary">{successInfo.appointmentCode}</span></p>
                <p><strong>Thời gian:</strong> {successInfo.preferredTime} ngày {successInfo.preferredDate}</p>
                <p><strong>Cửa hàng tiếp đón:</strong> {successInfo.storeBranch}</p>
              </div>
              <button
                onClick={() => setSuccessInfo(null)}
                className="btn-atelier-secondary text-xs px-4 py-2 mt-2"
              >
                Đặt thêm lịch hẹn khác
              </button>
            </div>
          ) : (
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              {errorText && (
                <div className="p-3 bg-rose-50 text-rose-800 border border-rose-200 rounded text-body-sm">
                  {errorText}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                    Họ và tên quý khách *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    placeholder="Ví dụ: Trần Khánh Linh"
                    className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                    Số điện thoại liên hệ *
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    placeholder="0912 345 678"
                    className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                    Địa chỉ Email (Tùy chọn)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="khachhang@atelier.vn"
                    className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                    Dịch vụ may đo mong muốn
                  </label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="bespoke_suit">May đo Suit / Tuxedo Nam & Nữ</option>
                    <option value="silk_dress">May đo Váy / Đầm Dạ Hội Lụa</option>
                    <option value="alteration">Chỉnh sửa phom dáng trang phục</option>
                    <option value="fitting_consult">Tư vấn chọn mẫu & Thử trang phục</option>
                    <option value="other">Yêu cầu may đo theo thiết kế riêng</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1">
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                    Chọn cửa hàng đón tiếp *
                  </label>
                  <select
                    value={storeBranch}
                    onChange={(e) => setStoreBranch(e.target.value)}
                    className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {branches.length > 0 ? (
                      branches.map((b, idx) => (
                        <option key={idx} value={b.name}>{b.name}</option>
                      ))
                    ) : (
                      <>
                        <option value="Cửa Hàng Đồng Khởi - TP. Hồ Chí Minh">Cửa Hàng Đồng Khởi - TP.HCM</option>
                        <option value="Cửa Hàng Tràng Tiền - Hà Nội">Cửa Hàng Tràng Tiền - Hà Nội</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="sm:col-span-1">
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                    Ngày hẹn dự kiến *
                  </label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="sm:col-span-1">
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                    Khung giờ
                  </label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="09:30 - 11:30">09:30 - 11:30 Sáng</option>
                    <option value="14:00 - 16:30">14:00 - 16:30 Chiều</option>
                    <option value="17:00 - 19:30">17:00 - 19:30 Tối</option>
                    <option value="19:30 - 21:00">19:30 - 21:00 Tối</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Ghi chú hoặc yêu cầu đặc biệt
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="Ví dụ: Cần chuẩn bị mẫu vải lụa tơ tằm, đo kích thước dự tiệc cưới..."
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full btn-atelier-primary text-xs py-3 font-bold tracking-wider disabled:opacity-50"
              >
                {submitting ? 'Đang gửi thông tin hẹn...' : 'Xác Nhận Đặt Lịch Hẹn May Đo'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const NotFoundPage = () => {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-6">
      <span className="font-editorial-serif text-8xl font-bold text-secondary tracking-widest block">
        404
      </span>
      <h1 className="font-headline-lg text-headline-lg text-on-surface uppercase">
        Không Tìm Thấy Trang Yêu Cầu
      </h1>
      <p className="text-body-md text-on-surface-variant">
        Trang quý khách đang tìm kiếm có thể đã được chuyển dời hoặc không còn tồn tại trong bộ sưu tập.
      </p>
      <Link to="/" className="btn-atelier-primary inline-flex px-8 py-3.5">
        Quay Về Trang Chủ
      </Link>
    </div>
  );
};
