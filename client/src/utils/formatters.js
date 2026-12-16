// Định dạng tiền tệ Việt Nam Đồng
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '0₫';
  return Number(amount).toLocaleString('vi-VN') + '₫';
};

// Định dạng ngày giờ
export const formatDate = (dateString, includeTime = true) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  if (!includeTime) {
    return `${day}/${month}/${year}`;
  }

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${hours}:${minutes} ${day}/${month}/${year}`;
};

// Ánh xạ trạng thái đơn hàng theo phong cách Stitch
export const getOrderStatusInfo = (status) => {
  switch (status) {
    case 'pending':
      return {
        label: 'Chờ xác nhận',
        bgClass: 'bg-surface-container text-on-surface',
        icon: 'pending'
      };
    case 'confirmed':
      return {
        label: 'Đã xác nhận',
        bgClass: 'bg-surface-container-high text-on-surface font-semibold',
        icon: 'check_circle'
      };
    case 'packaging':
      return {
        label: 'Đang đóng gói',
        bgClass: 'bg-secondary-fixed text-on-secondary-fixed font-semibold',
        icon: 'inventory_2'
      };
    case 'shipping':
      return {
        label: 'Đang giao hàng',
        bgClass: 'bg-secondary text-on-secondary font-semibold',
        icon: 'local_shipping'
      };
    case 'completed':
      return {
        label: 'Hoàn tất',
        bgClass: 'bg-surface-container-highest text-on-surface font-semibold',
        icon: 'done_all'
      };
    case 'cancelled':
      return {
        label: 'Đã hủy',
        bgClass: 'bg-error-container text-on-error-container font-semibold',
        icon: 'cancel'
      };
    default:
      return {
        label: status || 'Chờ xử lý',
        bgClass: 'bg-surface-container text-on-surface',
        icon: 'info'
      };
  }
};

// Thông tin trạng thái thanh toán
export const getPaymentStatusInfo = (status) => {
  switch (status) {
    case 'paid':
      return { label: 'Đã thanh toán', class: 'text-secondary font-semibold' };
    case 'failed':
      return { label: 'Thất bại', class: 'text-error font-semibold' };
    case 'pending':
    default:
      return { label: 'Chờ thanh toán', class: 'text-on-surface-variant' };
  }
};

// Hiển thị phương thức thanh toán
export const getPaymentMethodLabel = (method) => {
  switch (method) {
    case 'vnpay':
      return 'VNPay QR';
    case 'bank_transfer':
      return 'Chuyển Khoản Ngân Hàng';
    case 'cod':
    default:
      return 'Thanh Toán Khi Nhận Hàng (COD)';
  }
};
