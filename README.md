<div align="center">
  <h1>TINTAGE — Nền Tảng Thương Mại Điện Tử Thời Trang C2C</h1>
  <p>
    <strong>Giao diện người dùng hiện đại cho sàn giao dịch thời trang tuyển chọn & đồ cổ điển (Vintage / Second-hand), tối ưu tốc độ tải trang, SEO đa tầng và trải nghiệm mua sắm thời gian thực.</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16.2-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/React-19.2-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Redux_Toolkit-2.12-764ABC?style=for-the-badge&logo=redux&logoColor=white" alt="Redux Toolkit" />
    <img src="https://img.shields.io/badge/Socket.io-4.8-010101?style=for-the-badge&logo=socketdotio&logoColor=white" alt="Socket.io" />
  </p>
</div>

---

## Tổng Quan Dự Án

**TINTAGE** là ứng dụng web thương mại điện tử mô hình C2C (Consumer-to-Consumer) cho phép người dùng vừa là người mua săn tìm các sản phẩm thời trang độc bản, vừa là người bán tự vận hành gian hàng cá nhân.

Ứng dụng được xây dựng trên kiến trúc **Next.js App Router** kết hợp **React 19**, chú trọng vào tính nhất quán dữ liệu giữa Client – Server, khả năng mở rộng giao diện trên mọi kích thước màn hình (`320px` đến `1380px+`) và bảo vệ luồng thanh toán nhiều lớp.

---

## Điểm Nhấn Kiến Trúc & Kỹ Thuật (Frontend Engineering)

### 1. Chiến Lược Render Lai (Hybrid Rendering) & Tối Ưu SEO

- **Server Components & Dynamic Metadata:** Tự động sinh thẻ meta (`generateMetadata`), Open Graph và dữ liệu có cấu trúc **JSON-LD (`Schema.org`)** cho từng trang Chi tiết sản phẩm, Gian hàng người bán (`/shop/[slug]`) và Trạng thái đơn hàng.
- **Caching & On-Demand Revalidation:** Kết hợp Incremental Static Regeneration (`next: { revalidate, tags }`) cho danh mục, sản phẩm nổi bật, gợi ý khám phá hàng ngày và hỗ trợ làm mới cache tức thì qua `REVALIDATE_SECRET_TOKEN`.
- **Tối ưu hiệu năng hiển thị:** Ứng dụng `content-visibility: auto`, danh sách ảo hóa (`react-virtuoso`), tải bất đồng bộ (`next/dynamic`) cho các thành phần nặng (Bản đồ, Thanh toán, Tab quản lý) và chuẩn hóa URL hình ảnh đa định dạng qua helper chuyên biệt.

### 2. HTTP Client Chịu Lỗi Cao & Xác Thực Đa Tầng

- **Tự động làm mới phiên (401 Request Queue):** Xây dựng wrapper `httpClient` trên nền `fetch` với hàng đợi `failedQueue` — khi nhiều request cùng gặp lỗi `401` tại một thời điểm, hệ thống chỉ gửi duy nhất một yêu cầu `/auth/refresh-token` và tự động thực thi lại toàn bộ request đang chờ sau khi có token mới.
- **Quản lý thời gian chờ & Hủy yêu cầu:** Tích hợp `AbortController` và timeout tùy chỉnh cho từng nhóm API (tìm kiếm, tính cước vận chuyển theo thời gian thực).
- **Đăng nhập đa phương thức:** Hỗ trợ xác thực truyền thống kết hợp **Google OAuth (`@react-oauth/google`)**, bảo vệ tuyến đường theo vai trò (`ProtectedRoute`) và đồng bộ trạng thái Giỏ hàng / Yêu thích xuyên suốt phiên làm việc qua Redux Toolkit.

### 3. Luồng Thanh Toán & Giữ Chỗ An Toàn (Checkout State Machine)

- **Phiên giao dịch có thời hạn:** Đồng bộ đồng hồ đếm ngược theo TTL từ server, tự động điều hướng và giải phóng trạng thái khi phiên hết hạn.
- **Khóa chống trùng đơn (Idempotency):** Sinh mã định danh duy nhất (`x-idempotency-key`) cho mỗi phiên đặt hàng nhằm ngăn chặn tạo trùng đơn khi người dùng thao tác nhiều lần hoặc mạng chập chờn.
- **Bản đồ & Định vị địa chỉ giao hàng:** Tích hợp **Leaflet (`react-leaflet`)** kết hợp Geocoding / Reverse Geocoding giúp người dùng chọn địa chỉ hành chính Việt Nam và ghim tọa độ trực quan.
- **Đa cổng thanh toán & Thử lại giao dịch:** Hỗ trợ thanh toán **Ví điện tử MoMo** và **COD**, tích hợp cơ chế polling đối soát trạng thái giao dịch và cho phép chuyển đổi phương thức thanh toán khi giao dịch trực tuyến thất bại.

### 4. Hệ Sinh Thái Người Bán (Seller Hub) & Chat Thời Gian Thực

- **Nhắn tin thời gian thực (`socket.io-client`):** Trao đổi trực tiếp giữa người mua và người bán kèm thẻ ngữ cảnh sản phẩm / mã đơn hàng, đếm tin nhắn chưa đọc theo thời gian thực.
- **Tải ảnh trực tiếp có chữ ký (Direct Signed Upload):** Lấy chữ ký bảo mật từ Backend và đẩy thẳng hình ảnh sản phẩm lên Cloudinary, giảm tải băng thông cho máy chủ ứng dụng.
- **Quản lý vận hành toàn diện:** Theo dõi đơn bán/đơn mua theo từng trạng thái, đối soát doanh thu dự kiến, cập nhật nhanh tồn kho/giá bán và quy trình đổi mật khẩu xác thực OTP 4 bước.

---

## Công Nghệ Sử Dụng

| Nhóm công nghệ        | Thư viện / Công cụ                                            | Mục đích sử dụng                                             |
| :-------------------- | :------------------------------------------------------------ | :----------------------------------------------------------- |
| **Core Framework**    | Next.js `16.2.12`, React `19.2.4`, TypeScript `5`             | App Router, Server/Client Components, Type Safety            |
| **Styling & UI**      | Tailwind CSS `v4`, Shadcn UI, Base UI, Radix UI, Lucide React | Hệ thống thiết kế tùy biến `@theme`, Responsive đa điểm ngắt |
| **State Management**  | Redux Toolkit `2.12`, React Redux `9.3`                       | Quản lý tập trung Auth, Cart, Wishlist và Chat               |
| **Form & Validation** | React Hook Form `7.84`, Zod `3.25`                            | Kiểm soát biểu mẫu và ràng buộc dữ liệu đầu vào              |
| **Real-time & Media** | Socket.io Client `4.8`, Embla Carousel, Lightbox              | Nhắn tin trực tuyến, trình chiếu & phóng to ảnh sản phẩm     |
| **Maps & Utilities**  | Leaflet `1.9`, React Virtuoso `4.18`, Lodash                  | Bản đồ chọn địa chỉ, danh sách ảo hóa hiệu năng cao          |

---

## Cấu Trúc Thư Mục

```text
tintage-client/
├── app/
│   ├── (main)/                 # Nhóm trang chính (Trang chủ, Tìm kiếm, Gian hàng /shop/[slug],...)
│   ├── checkout/               # Luồng thanh toán, bản đồ địa chỉ, vận chuyển & tổng quan đơn
│   ├── components/             # Các component tái sử dụng (ProductCard, Header, Auth, Skeleton,...)
│   ├── config/                 # Cấu hình menu, bộ lọc tìm kiếm, hằng số hệ thống
│   ├── helper/                 # Các hàm tiện ích (formatPrice, getSafeImageUrl, metadata,...)
│   ├── hooks/                  # Custom hooks nghiệp vụ (useCart, useCheckout, useProductHeart,...)
│   ├── interfaces/             # Định nghĩa kiểu dữ liệu TypeScript cho toàn bộ domain
│   ├── messages/               # Giao diện nhắn tin thời gian thực Buyer <-> Seller
│   ├── products/               # Trang chi tiết sản phẩm & gợi ý liên quan
│   ├── redux/                  # Store, AppInitializer và các slices (auth, cart, chat, heartList)
│   ├── services/               # Tầng giao tiếp API phân tách theo từng module nghiệp vụ
│   ├── thank-you/              # Trang xác nhận kết quả thanh toán & đối soát trạng thái
│   └── user/                   # Trung tâm quản lý tài khoản, đơn mua, đơn bán & đăng sản phẩm
├── components/ui/              # Thư viện UI nguyên tử (Button, Dialog, Sheet, Tabs, Toast,...)
├── lib/
│   ├── httpClient.ts           # Fetch wrapper tích hợp Interceptor 401/403 & Timeout
│   └── utils.ts                # Tiện ích gộp class Tailwind (cn)
└── public/                     # Tài nguyên tĩnh & ảnh mặc định
```
