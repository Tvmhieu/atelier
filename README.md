# ATELIER • HAUTE MODERN EDITORIAL FASHION PLATFORM
> Website thương mại điện tử may đo cao cấp Full-Stack (React.js + Node.js/Express + MongoDB Atlas) được xây dựng dựa trên hệ thống thiết kế Google Stitch.

---

## 1. TỔNG QUAN DỰ ÁN & BẢO TOÀN THIẾT KẾ GOOGLE STITCH

Dự án này chuyển đổi trọn vẹn bản thiết kế và tài nguyên từ Google Stitch (`DESIGN.md`, `code.html`) thành một nền tảng thương mại điện tử hoàn chỉnh:
- **Ngôn ngữ thẩm mỹ:** *Haute Modern Editorial* — tôn vinh khoảng trắng kiến trúc, các góc vuông dứt khoát (`border-radius: 0px` / sắc nét), tông màu đen obsidian (`#111111`), vàng đồng champagne (`#725B38` / `#C5A880`), nền canvas trắng ngà ấm (`#FBF8FC` / `#FBFBF9`), đường kẻ chỉ phân cách mảnh (`#E4E1E6`).
- **Typography:** Bodoni Moda (tiêu đề display & hero lookbook), Montserrat & Plus Jakarta Sans (nội dung, metadata, nhãn caps giãn chữ `0.12em`), Material Symbols Outlined icons.
- **Tỷ lệ hiển thị:** Tỷ lệ khung hình sản phẩm chuẩn 4:5, swatches ô vuông 20px, thẻ chỉ số KPI mật độ cao, bố cục lookbook bất đối xứng (7 cột ảnh / 5 cột dẫn truyện).
- **Phạm vi triển khai:** Bao gồm cả **Khu vực Khách hàng (Storefront)** và **Khu vực Quản trị Vận hành (Admin Back-Office)** khớp 100% với giao diện đã export từ Google Stitch.

---

## 2. CÔNG NGHỆ BẮT BUỘC ĐÃ SỬ DỤNG

- **Frontend:**
  - React.js 18 & Vite
  - JavaScript (ES Modules)
  - React Router DOM v6
  - Axios (Tự động đính kèm JWT Token, Guest Session ID và xử lý lỗi tập trung)
  - Tailwind CSS (Được cấu hình đầy đủ tokens màu sắc và typography theo Stitch)
  - Google Material Symbols Outlined Icon System
- **Backend:**
  - Node.js & Express.js REST API
  - Mongoose ODM kết nối MongoDB
  - Xác thực bảo mật JWT (JSON Web Tokens)
  - Mã hóa mật khẩu an toàn với `bcryptjs`
  - CORS, Morgan Logging, Centralized Error Handler
- **Database:**
  - MongoDB Atlas (Sẵn sàng kết nối qua biến môi trường `MONGODB_URI`)
  - 10 Collections tiêu chuẩn: `users`, `products`, `categories`, `carts`, `orders`, `coupons`, `reviews`, `inventoryLogs`, `banners`, `returns`

---

## 3. CẤU TRÚC THƯ MỤC DỰ ÁN

```text
e:/cd1/
├── client/                               # Ứng dụng Frontend React + Vite
│   ├── public/                           # Tài nguyên tĩnh
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/                   # Navbar, Footer, CartDrawer...
│   │   │   ├── storefront/               # ProductCard...
│   │   │   └── admin/                    # AdminLayout (Sidebar & Header chuẩn Stitch)
│   │   ├── context/
│   │   │   ├── AuthContext.jsx           # Quản lý tài khoản, phiên đăng nhập, phân quyền
│   │   │   └── CartContext.jsx           # Quản lý giỏ hàng, áp mã giảm giá, tính tiền
│   │   ├── pages/
│   │   │   ├── storefront/               # Trang chủ, Danh mục, Chi tiết SP, Giỏ hàng, Checkout...
│   │   │   └── admin/                    # Dashboard, Sản phẩm SKU, Đơn hàng, Kho, Voucher...
│   │   ├── services/
│   │   │   └── api.js                    # Axios instance cấu hình interceptor & proxy
│   │   ├── utils/
│   │   │   └── formatters.js             # Định dạng tiền tệ VNĐ, ngày tháng, trạng thái
│   │   ├── App.jsx                       # Cấu hình Routing đầy đủ
│   │   ├── index.css                     # CSS tokens, phong cách may đo & icons
│   │   └── main.jsx
│   ├── index.html                        # Google Fonts & Material Symbols
│   ├── tailwind.config.js                # Toàn bộ design tokens từ Stitch
│   ├── vite.config.js                    # Cấu hình proxy /api -> http://localhost:5000
│   └── package.json
│
├── server/                               # Ứng dụng Backend Express & MongoDB
│   ├── config/
│   │   └── db.js                         # Kết nối MongoDB Atlas, kiểm tra trạng thái an toàn
│   ├── controllers/                      # Nghiệp vụ backend (10 controllers)
│   ├── middleware/                       # auth.js (JWT & Role check), errorHandler.js
│   ├── models/                           # 10 Mongoose Schemas (User, Product, Order...)
│   ├── routes/                           # 11 REST API endpoints
│   ├── seed/
│   │   └── seed.js                       # Dữ liệu khởi tạo mẫu khớp thiết kế Stitch
│   ├── server.js                         # File khởi động chính của Express Server
│   ├── .env.example                      # Mẫu biến môi trường cho backend
│   └── package.json
│
├── stitch_full_stack_fashion_e_commerce_platform/ # Bản export gốc từ Google Stitch
│   ├── DESIGN.md                         # Đặc tả thiết kế Haute Modern Editorial
│   └── code.html                         # Giao diện mẫu dashboard từ Stitch
│
├── .env.example                          # Mẫu cấu hình toàn dự án
├── package.json                          # Điều phối lệnh chạy đồng thời
└── README.md
```

---

## 4. TÀI KHOẢN MẪU ĐỂ TRẢI NGHIỆM

Sau khi kết nối database và chạy script `npm run seed`, hệ thống có sẵn các tài khoản sau:

| Vai trò | Email đăng nhập | Mật khẩu | Mô tả quyền hạn |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@atelier.vn` | `admin123456` | Toàn quyền quản trị kho, sản phẩm, đơn hàng, phân quyền nhân viên |
| **Nhân Viên Kho** | `staff@atelier.vn` | `staff123456` | Quyền duyệt đơn, xuất nhập kho, kiểm tra biến thể SKU |
| **Khách Hàng VIP** | `linh.tran@gmail.com` | `customer123456` | Đã có sẵn địa chỉ nhận hàng, lịch sử đơn hàng và wishlist |

---

## 5. HƯỚNG DẪN CÀI ĐẶT & KHỞI CHẠY DỰ ÁN

### Bước 1: Chuẩn bị biến môi trường
Tạo file `server/.env` dựa trên `server/.env.example` và điền chuỗi kết nối MongoDB Atlas của bạn:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/atelier_fashion?retryWrites=true&w=majority
JWT_SECRET=atelier_luxury_fashion_jwt_secret_dev_key_2026
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173
```

*(Nếu dùng MongoDB trên máy cục bộ: `MONGODB_URI=mongodb://127.0.0.1:27017/atelier_fashion`)*

### Bước 2: Cài đặt Dependencies (nếu chưa cài)
```bash
# Cài đặt cho server
cd server
npm install

# Cài đặt cho client
cd ../client
npm install
```

### Bước 3: Nạp dữ liệu mẫu vào MongoDB (Khớp thiết kế Stitch)
```bash
cd server
npm run seed
```
> Lệnh này sẽ tạo các danh mục may đo, sản phẩm với đầy đủ biến thể SKU (`BLZ-BLK-S`, `BLZ-BLK-M`, `BLZ-SND-M`, `PNT-WHT-L`), đơn hàng `#ORD-9821`, banner lookbook và voucher giảm giá `ATELIER10`, `VIPWELCOME`.

### Bước 4: Khởi chạy Backend Server
```bash
cd server
npm run dev
```
> Server sẽ khởi động tại `http://localhost:5000`. Kiểm tra API health tại `http://localhost:5000/api/health`.

### Bước 5: Khởi chạy Frontend React
Mở một cửa sổ dòng lệnh thứ hai:
```bash
cd client
npm run dev
```

> Ứng dụng web sẽ mở tại `http://localhost:5173`.

---

## 6. DANH SÁCH CHỨC NĂNG ĐÃ TRIỂN KHAI

### A. Khu Vực Khách Hàng (Storefront)
1. **Trang Chủ (Home):**
   - Banner Lookbook Hero dạng điện ảnh khổ lớn với tiêu đề Bodoni Moda.
   - Lưới danh mục may đo: Áo Blazer, Váy Lụa, Quần May Đo, Sơ Mi Poplin, Phụ Kiện.
   - Mục sản phẩm mới BST Thu Đông 2024.
   - Khối dẫn truyện bất đối xứng (Asymmetric Editorial Lookbook: 7 cột ảnh / 5 cột truyện) theo đúng `DESIGN.md`.
   - Top thiết kế biểu tượng bán chạy nhất.
   - Biểu mẫu Atelier Concierge và đăng ký thử đồ VIP tại nhà.
2. **Danh Sách Sản Phẩm (Catalog):**
   - Bộ lọc Faceted bên sườn: Danh mục, Giới tính, Bảng mẫu màu (swatches ô vuông 20px), Kích cỡ (XS-XL), Tình trạng tồn kho, Khoảng giá.
   - Thanh tìm kiếm sản phẩm thông minh.
   - Sắp xếp đa dạng (Mới nhất, Bán chạy, Giá tăng/giảm dần).
   - Thẻ sản phẩm chuẩn tỷ lệ 4:5 với hiệu ứng phóng to ảnh, đổi ảnh khi hover, hiển thị mã màu và nút thêm nhanh.
3. **Chi Tiết Sản Phẩm (Product Detail):**
   - Thư viện hình ảnh có chọn ảnh nhỏ (thumbnails).
   - Chọn màu sắc và kích cỡ linh hoạt; cập nhật **tồn kho theo thời gian thực** (vd: "Còn hàng (42 chiếc)", "Sắp hết (Chỉ còn 2 chiếc)", "Tạm hết hàng").
   - Nút "Thêm Vào Giỏ Hàng" và "Mua Ngay".
   - Popup Bảng Hướng Dẫn Đo Size chuẩn may đo.
   - Các tab nội dung: Chất liệu dệt, Cắt may, Bảo quản & Giao hàng.
   - Khu vực đánh giá thực tế của khách hàng kèm form viết đánh giá.
   - Gợi ý sản phẩm phối đồ liên quan.
4. **Giỏ Hàng & Thanh Toán (Cart & Checkout):**
   - Giỏ hàng trượt nhanh bên phải (Slide-out CartDrawer) và trang Giỏ hàng chi tiết (`/cart`).
   - Thanh tiến độ Miễn phí vận chuyển cho đơn từ 2.000.000₫.
   - Nhập và xác thực mã voucher giảm giá (`ATELIER10`, `VIPWELCOME`).
   - Trang thanh toán một bước (`/checkout`) với tự động điền địa chỉ, chọn hình thức thanh toán: COD, VNPay QR, Chuyển khoản ngân hàng.
   - Xác nhận đơn hàng thành công kèm hóa đơn chi tiết (`/order-success/:orderNumber`).
5. **Tài Khoản & Theo Dõi Đơn (Account):**
   - Đăng nhập / Đăng ký phân quyền người dùng.
   - Quản lý sổ địa chỉ giao hàng (Thêm, Xóa, Đặt mặc định).
   - Quản lý lịch sử đơn hàng, xem tiến trình lịch sử xử lý (Timeline).
   - Tự hủy đơn hàng khi đơn còn ở trạng thái `pending`.
6. **Trang Nội Dung & Chính Sách:**
   - Chính sách giao hàng & đổi trả 7 ngày (`/policy`).
   - Showroom, hệ thống Boutique & form liên hệ đặt hẹn (`/contact`).
   - Trang 404 phong cách Haute Couture.

---

### B. Khu Vực Quản Trị Vận Hành (Admin Back-Office)
Tái tạo chính xác 100% giao diện đã export từ Google Stitch:
1. **Sidebar Cố Định & Top Header:** Bảng điều khiển màu tối/sáng với logo Atelier, badge ADMIN, tra cứu mã SKU toàn hệ thống, thông báo, menu tài khoản Super Admin.
2. **Dashboard Tổng Quan (`/admin`):**
   - 4 Thẻ KPI: Doanh thu tháng kèm biểu đồ sóng SVG (+14.8%), Đơn hàng cần xử lý (38 đơn chia theo Chờ duyệt / Đóng gói / Vận chuyển), Tồn kho tổng (4.820 chiếc), Tỷ lệ đổi trả (1.2%).
   - Ma trận tồn kho SKU may đo (Deep Data Table) hiển thị ảnh, SKU con, mã vạch barcode, giá vốn, giá bán, tỷ suất lợi nhuận, tồn thực và tồn khả dụng.
   - Hàng đợi đơn hàng thời gian thực (Recent Orders Queue) có nút in phiếu đóng gói.
   - Thông báo bưu tá lấy hàng ca chiều (Bàn giao lô 8 đơn).
   - Cơ cấu tỷ trọng doanh thu & Top 5 sản phẩm bán chạy nhất trong tuần.
3. **Quản Lý Sản Phẩm & SKU (`/admin/products`):** Xem, thêm, sửa, ẩn/hiển thị, xóa sản phẩm mẹ và cấu hình động danh sách biến thể SKU (Màu × Size × Tồn kho).
4. **Quản Lý Danh Mục & Thuộc Tính (`/admin/categories`):** Quản lý các bộ sưu tập may đo, xem số lượng sản phẩm trực thuộc.
5. **Quản Lý Đơn Hàng (`/admin/orders`):** Cập nhật trạng thái đơn hàng (`pending` → `confirmed` → `packaging` → `shipping` → `completed` → `cancelled`), cập nhật mã vận đơn và đơn vị vận chuyển.
6. **Quản Lý Kho Hàng (`/admin/inventory`):**
   - Tra cứu ma trận tồn kho toàn bộ SKU.
   - Modal nghiệp vụ Nhập kho (+), Xuất kho (-), Điều chỉnh tồn kho trực tiếp có ghi chú chứng từ.
   - Tab Lịch sử biến động kho (Audit Inventory Logs).
7. **Quản Lý Khách Hàng & Phân Quyền (`/admin/customers`):** Danh sách thành viên, phân quyền vai trò (Customer / Staff / Admin) và khóa/mở tài khoản.
8. **Quản Lý Banner Lookbook (`/admin/banners`):** Quản lý ảnh bìa, vị trí, huy hiệu và liên kết nút bấm trang chủ.
9. **Quản Lý Voucher Khuyến Mãi (`/admin/coupons`):** Tạo và quản lý mã giảm giá phần trăm hoặc số tiền cố định, thời hạn và số lượt dùng.
10. **Quản Lý Đổi Trả (`/admin/returns`):** Xử lý yêu cầu đổi trả size, duyệt hoàn tiền và lưu biên bản phản hồi.
11. **Báo Cáo & Thống Kê Doanh Thu (`/admin/reports`):** Thống kê doanh thu thuần, giá trị trung bình đơn hàng, vòng quay hàng tồn kho, in báo cáo.

---

## 7. CƠ CHẾ NGHIỆP VỤ AN TOÀN

1. **Bảo toàn tồn kho:**
   - Khi khách đặt hàng, hệ thống giữ chỗ (`reservedStock`) cho biến thể SKU tương ứng và ghi log hành động `order_hold`.
   - Khi Admin chuyển đơn sang `packaging` (Đóng gói) hoặc `shipping`, hệ thống chính thức trừ tồn kho thực (`stock`) và hoàn trả giữ chỗ.
   - Nếu đơn hàng bị hủy (`cancelled`), hệ thống tự động hoàn lại giữ chỗ hoặc tồn kho, chống trừ kho nhiều lần hoặc thất thoát hàng.
2. **Xác thực giá và khuyến mãi ở Backend:**
   - Backend tính toán lại giá từng món hàng dựa trên cơ sở dữ liệu thực tế của biến thể, không tin tưởng giá gửi lên từ trình duyệt.
   - Mã voucher được kiểm tra đầy đủ: ngày hiệu lực, giá trị đơn tối thiểu và số lượt sử dụng tối đa.
3. **Bảo mật:**
   - Mật khẩu mã hóa bằng bcrypt 10 rounds.
   - API riêng tư được bảo vệ bằng JWT middleware.
   - Phân quyền nghiêm ngặt giữa khách hàng và quản trị viên/nhân viên.
