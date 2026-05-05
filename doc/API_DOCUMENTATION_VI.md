# Tài liệu API eBot Platform

> **Phiên bản**: 1.9.0
> **Cập nhật**: 2026-01-12
> **Trạng thái**: Sẵn sàng Production
> **Đối tượng**: Nhà phát triển bên thứ 3

---

## Mục lục

1. [Giới thiệu](#1-giới-thiệu)
2. [Bắt đầu nhanh](#2-bắt-đầu-nhanh)
3. [Xác thực](#3-xác-thực)
   - [Phương thức xác thực](#31-phương-thức-xác-thực)
   - [Các header bắt buộc](#32-các-header-bắt-buộc)
   - [Ví dụ xác thực](#33-ví-dụ-xác-thực)
   - [Lỗi xác thực](#34-lỗi-xác-thực)
   - [Phân quyền theo khách sạn (Multi-tenant)](#35-phân-quyền-theo-khách-sạn-multi-tenant-authorization)
4. [Chuẩn Request & Response](#4-chuẩn-request--response)
5. [Xử lý lỗi](#5-xử-lý-lỗi)
6. [Phân trang & Lọc dữ liệu](#6-phân-trang--lọc-dữ-liệu)
7. [Tham chiếu API](#7-tham-chiếu-api)
   - [API Khách sạn](#71-api-khách-sạn-hotels)
   - [API Đặt phòng](#72-api-đặt-phòng-bookings)
   - [API Khách hàng](#73-api-khách-hàng-customers)
   - [API Phòng](#74-api-phòng-rooms)
   - [API Loại phòng](#75-api-loại-phòng-room-types)
   - [API Dịch vụ](#76-api-dịch-vụ-services)
   - [API Câu hỏi thường gặp](#77-api-câu-hỏi-thường-gặp-faqs)
   - [API Quản lý OA Channel (Admin)](#78-api-quản-lý-oa-channel-admin)
   - [API Quản lý PMS (Admin)](#79-api-quản-lý-pms-admin)
8. [Webhooks & Events](#8-webhooks--events)
9. [Giới hạn tốc độ](#9-giới-hạn-tốc-độ-rate-limiting)
10. [SDK & Ví dụ code](#10-sdk--ví-dụ-code)
11. [Lịch sử thay đổi](#11-lịch-sử-thay-đổi)

---

## 1. Giới thiệu

### 1.1. Về eBot Platform API

eBot Platform API cung cấp quyền truy cập lập trình vào dữ liệu quản lý khách sạn bao gồm: khách sạn, đặt phòng, khách hàng, phòng và dịch vụ. API RESTful này cho phép các ứng dụng bên thứ 3 tích hợp với hệ sinh thái eBot.

### 1.2. Tính năng chính

| Tính năng | Mô tả |
|-----------|-------|
| Thiết kế RESTful | Sử dụng các phương thức HTTP chuẩn (GET, POST, PUT, PATCH, DELETE) |
| Định dạng JSON | Tất cả request và response đều sử dụng JSON |
| API có phiên bản | Phiên bản API qua đường dẫn URL (`/api/v1/`) |
| Phân trang | Hỗ trợ phân trang sẵn cho các endpoint danh sách |
| Lọc dữ liệu | Tham số query để lọc kết quả |
| Idempotency | Hỗ trợ request idempotent |
| **Multi-tenant** | Phân quyền theo khách sạn - mỗi user chỉ truy cập được hotels được phân |

### 1.3. Thông tin cơ bản

| Thuộc tính | Giá trị |
|------------|---------|
| **URL gốc** | `https://api.ebot.vn/api/v1` |
| **Giao thức** | HTTPS (TLS 1.2+) |
| **Content-Type** | `application/json` |
| **Mã hóa ký tự** | UTF-8 |
| **Múi giờ** | UTC |
| **Định dạng Ngày/Giờ** | ISO 8601 (`YYYY-MM-DDTHH:mm:ss.sssZ`) |
| **Định dạng Ngày** | ISO 8601 (`YYYY-MM-DD`) |

### 1.4. Các môi trường

| Môi trường | URL gốc | Mục đích |
|------------|---------|----------|
| Production | `https://api.ebot.vn/api/v1` | Dữ liệu thực |
| Staging | `https://staging-api.ebot.vn/api/v1` | Kiểm thử |
| Sandbox | `https://sandbox-api.ebot.vn/api/v1` | Phát triển |

---

## 2. Bắt đầu nhanh

### 2.1. Hướng dẫn nhanh

**Bước 1**: Lấy thông tin xác thực API từ cổng quản trị eBot.

**Bước 2**: Thực hiện lệnh gọi API đầu tiên:

```bash
curl -X GET "https://api.ebot.vn/api/v1/hotels" \
  -H "Authorization: Bearer API_KEY_CUA_BAN" \
  -H "Content-Type: application/json"
```

**Bước 3**: Phân tích response JSON.

### 2.2. Yêu cầu

- API key hợp lệ (lấy từ quản trị eBot)
- Thư viện HTTP client hỗ trợ HTTPS
- Bộ phân tích JSON

---

## 3. Xác thực

### 3.1. Phương thức xác thực

API sử dụng xác thực **Bearer Token**. Đính kèm API key của bạn trong header `Authorization` của mỗi request.

### 3.2. Các header bắt buộc

| Header | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `Authorization` | string | **Có** | Bearer token. Định dạng: `Bearer {API_KEY}` |
| `Content-Type` | string | **Có** | Phải là `application/json` |
| `Accept` | string | Không | Nên là `application/json` |
| `X-Request-Id` | string | Không | ID request duy nhất cho idempotency và tracing. Định dạng UUID v4. |
| `X-Hotel-Id` | integer | Không | Context khách sạn cho tài khoản đa khách sạn |

### 3.3. Ví dụ xác thực

```bash
curl -X GET "https://api.ebot.vn/api/v1/hotels" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -H "X-Request-Id: 550e8400-e29b-41d4-a716-446655440000"
```

### 3.4. Lỗi xác thực

| HTTP Status | Mã lỗi | Mô tả |
|-------------|--------|-------|
| 401 | `UNAUTHORIZED` | Thiếu hoặc sai header Authorization |
| 401 | `TOKEN_EXPIRED` | API key đã hết hạn |
| 403 | `FORBIDDEN` | Token hợp lệ nhưng không đủ quyền |

**Ví dụ Response lỗi:**

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "API key không hợp lệ hoặc bị thiếu"
  },
  "meta": {
    "timestamp": "2024-12-30T10:00:00.000Z",
    "request_id": "550e8400-e29b-41d4-a716-446655440000"
  }
}
```

### 3.5. Phân quyền theo khách sạn (Multi-tenant Authorization)

API hỗ trợ hệ thống đa khách sạn (multi-tenant) với phân quyền dựa trên danh sách khách sạn mà người dùng được phép truy cập.

#### 3.5.1. Cấu trúc JWT Token

JWT token chứa thông tin phân quyền:

```json
{
  "userId": "user_123",
  "email": "user@example.com",
  "role": "hotel_manager",
  "hotelIds": ["1", "2", "5"]
}
```

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `userId` | string | ID người dùng |
| `email` | string | Email người dùng |
| `role` | string | Vai trò: `super_admin`, `hotel_admin`, `hotel_manager`, `staff`, `viewer` |
| `hotelIds` | string[] | Danh sách ID khách sạn được phép truy cập |

#### 3.5.2. Các vai trò (Roles)

| Vai trò | Mô tả | Quyền truy cập |
|---------|-------|----------------|
| `super_admin` | Quản trị viên hệ thống | Truy cập **TẤT CẢ** khách sạn, không bị giới hạn |
| `hotel_admin` | Quản lý khách sạn | Chỉ truy cập khách sạn trong `hotelIds` |
| `hotel_manager` | Quản lý vận hành | Chỉ truy cập khách sạn trong `hotelIds` |
| `staff` | Nhân viên | Chỉ truy cập khách sạn trong `hotelIds`, có thể bị giới hạn thêm |
| `viewer` | Chỉ xem | Chỉ đọc dữ liệu của khách sạn trong `hotelIds` |

#### 3.5.3. Logic phân quyền

**Đối với endpoint danh sách (GET /api/v1/resources):**
- `super_admin`: Xem tất cả dữ liệu
- Vai trò khác: Chỉ xem dữ liệu thuộc khách sạn trong `hotelIds`

**Đối với endpoint chi tiết (GET /api/v1/resources/:id):**
- Kiểm tra resource có thuộc khách sạn trong `hotelIds` không
- Nếu không có quyền → trả về `403 Forbidden`

**Đối với endpoint tạo mới (POST /api/v1/resources):**
- Kiểm tra `ebotHotelId` trong body có thuộc `hotelIds` không
- Nếu không có quyền → trả về `403 Forbidden`

**Đối với endpoint cập nhật/xóa (PUT, PATCH, DELETE):**
- Lấy resource hiện tại và kiểm tra quyền truy cập khách sạn
- Nếu không có quyền → trả về `403 Forbidden`

#### 3.5.4. Ví dụ phân quyền

**Trường hợp 1: User có `hotelIds: ["1", "2"]`**

```bash
# GET /api/v1/bookings → Chỉ trả về bookings của hotel 1 và 2
# GET /api/v1/bookings?ebotHotelId=1 → OK
# GET /api/v1/bookings?ebotHotelId=3 → 403 Forbidden
# POST /api/v1/bookings với ebotHotelId=1 → OK
# POST /api/v1/bookings với ebotHotelId=3 → 403 Forbidden
```

**Trường hợp 2: User có `role: "super_admin"`**

```bash
# GET /api/v1/bookings → Trả về TẤT CẢ bookings
# GET /api/v1/bookings?ebotHotelId=999 → OK
# POST /api/v1/bookings với ebotHotelId bất kỳ → OK
```

#### 3.5.5. Lỗi phân quyền

**HTTP Status**: `403 Forbidden`

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Bạn không có quyền truy cập khách sạn này (ID: 3)"
  },
  "meta": {
    "timestamp": "2024-12-30T10:00:00.000Z",
    "request_id": "550e8400-e29b-41d4-a716-446655440000"
  }
}
```

#### 3.5.6. Các API áp dụng phân quyền theo khách sạn

| API | Trường filter | Mô tả |
|-----|---------------|-------|
| Hotels | `id` | Filter theo `hotelIds` |
| Bookings | `ebot_hotel_id` | Filter theo khách sạn của booking |
| Rooms | `ebot_hotel_id` | Filter theo khách sạn của phòng |
| Room Types | `ebot_hotel_id` | Filter theo khách sạn của loại phòng |
| Services | `ebot_hotel_id` | Filter theo khách sạn của dịch vụ |
| Customers | `source_pms_id` | Filter theo nguồn PMS (hotel ID) |

#### 3.5.7. Phân quyền chi tiết theo Hotel (Hotel-level Permissions)

Ngoài việc kiểm tra user có quyền truy cập hotel hay không, hệ thống còn hỗ trợ phân quyền chi tiết cho từng thao tác:

| Quyền | Mô tả | Áp dụng cho |
|-------|-------|-------------|
| `can_edit` | Cho phép tạo mới và chỉnh sửa | POST, PUT, PATCH |
| `can_delete` | Cho phép xóa | DELETE |

**Cấu trúc bảng `user_hotel_access`:**

```sql
user_hotel_access {
  user_id     BIGINT
  hotel_id    BIGINT
  role        VARCHAR(50)   -- manager, staff, viewer
  can_edit    BOOLEAN       -- true/false
  can_delete  BOOLEAN       -- true/false
  is_active   BOOLEAN
}
```

**Logic kiểm tra quyền:**

1. **GET (Read)**: Chỉ cần user có quyền truy cập hotel (`hotelIds` chứa hotel ID)
2. **POST, PUT, PATCH (Write)**: Cần `can_edit = true` cho hotel đó
3. **DELETE**: Cần `can_delete = true` cho hotel đó
4. **super_admin**: Bypass tất cả checks, luôn có full quyền

**Ví dụ phân quyền chi tiết:**

```
User A có quyền:
- Hotel 1: can_edit=true, can_delete=false
- Hotel 2: can_edit=false, can_delete=false

Kết quả:
- GET /bookings?ebotHotelId=1  → OK
- POST /bookings (hotel 1)     → OK
- DELETE /bookings/1 (hotel 1) → 403 Forbidden
- POST /bookings (hotel 2)     → 403 Forbidden
```

**Lỗi phân quyền chi tiết:**

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Bạn không có quyền chỉnh sửa dữ liệu tại khách sạn này (ID: 1)"
  }
}
```

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Bạn không có quyền xóa dữ liệu tại khách sạn này (ID: 1)"
  }
}
```

---

## 4. Chuẩn Request & Response

### 4.1. Định dạng Request

#### 4.1.1. Cấu trúc Request Body

Tất cả request POST, PUT và PATCH phải đặt payload trong object `data`:

```json
{
  "data": {
    "field1": "giá_trị_1",
    "field2": "giá_trị_2"
  }
}
```

#### 4.1.2. Các phương thức HTTP

| Phương thức | Mục đích | Request Body | Idempotent |
|-------------|----------|--------------|------------|
| `GET` | Lấy resource | Không | Có |
| `POST` | Tạo resource mới | Có | Không* |
| `PUT` | Cập nhật toàn bộ resource | Có | Có |
| `PATCH` | Cập nhật một phần resource | Có | Có |
| `DELETE` | Xóa resource | Không | Có |

*POST có thể trở thành idempotent khi sử dụng header `X-Request-Id`.

### 4.2. Định dạng Response

#### 4.2.1. Response thành công (Đối tượng đơn)

**HTTP Status**: `200 OK` hoặc `201 Created`

```json
{
  "success": true,
  "data": {
    "id": 123,
    "hotelCode": "HOTEL_001",
    "hotelName": "Grand Hotel Saigon",
    "status": "active",
    "createdAt": "2024-12-30T10:00:00.000Z",
    "updatedAt": "2024-12-30T10:00:00.000Z"
  },
  "meta": {
    "timestamp": "2024-12-30T10:00:00.000Z",
    "path": "/api/v1/hotels/123",
    "version": "1.0.0",
    "request_id": "550e8400-e29b-41d4-a716-446655440000"
  }
}
```

#### 4.2.2. Response thành công (Danh sách có phân trang)

**HTTP Status**: `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "hotelCode": "HOTEL_001",
        "hotelName": "Grand Hotel Saigon"
      },
      {
        "id": 2,
        "hotelCode": "HOTEL_002",
        "hotelName": "Luxury Resort Danang"
      }
    ],
    "total": 50,
    "page": 1,
    "limit": 20
  },
  "meta": {
    "timestamp": "2024-12-30T10:00:00.000Z",
    "path": "/api/v1/hotels",
    "version": "1.0.0"
  }
}
```

#### 4.2.3. Response thành công (Không có nội dung)

**HTTP Status**: `204 No Content`

Không có response body.

#### 4.2.4. Response lỗi

**HTTP Status**: `4xx` hoặc `5xx`

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation thất bại",
    "details": [
      {
        "field": "data.email",
        "message": "email phải là địa chỉ email hợp lệ"
      },
      {
        "field": "data.phone",
        "message": "phone không được để trống"
      }
    ]
  },
  "meta": {
    "timestamp": "2024-12-30T10:00:00.000Z",
    "path": "/api/v1/customers",
    "version": "1.0.0"
  }
}
```

### 4.3. Các kiểu dữ liệu

| Kiểu | Định dạng | Ví dụ |
|------|-----------|-------|
| `integer` | Số nguyên | `123` |
| `number` | Số thập phân | `123.45` |
| `string` | Văn bản UTF-8 | `"Xin chào"` |
| `boolean` | true/false | `true` |
| `date` | ISO 8601 date | `"2024-12-30"` |
| `datetime` | ISO 8601 datetime (UTC) | `"2024-12-30T10:00:00.000Z"` |
| `email` | Định dạng email hợp lệ | `"user@example.com"` |
| `phone` | Khuyến nghị định dạng E.164 | `"+84901234567"` |
| `currency` | Mã ISO 4217 | `"VND"`, `"USD"` |
| `money` | Chuỗi số thập phân | `"1500000.00"` |
| `uuid` | UUID v4 | `"550e8400-e29b-41d4-a716-446655440000"` |
| `enum` | Giá trị định sẵn | `"active"`, `"inactive"` |
| `array` | Mảng JSON | `[1, 2, 3]` |
| `object` | Đối tượng JSON | `{"key": "value"}` |

### 4.4. Giá trị Null

- Các trường có giá trị `null` được đưa vào response
- Các trường bị bỏ qua trong request body sẽ không được cập nhật (PATCH)
- Chuỗi rỗng `""` khác với `null`

---

## 5. Xử lý lỗi

### 5.1. Mã trạng thái HTTP

| Mã | Tên | Mô tả |
|----|-----|-------|
| `200` | OK | Request thành công |
| `201` | Created | Resource được tạo thành công |
| `204` | No Content | Request thành công, không có response body |
| `400` | Bad Request | Request không hợp lệ (lỗi validation, JSON sai định dạng) |
| `401` | Unauthorized | Thiếu hoặc sai xác thực |
| `403` | Forbidden | Xác thực hợp lệ nhưng không đủ quyền |
| `404` | Not Found | Resource không tồn tại |
| `409` | Conflict | Xung đột resource (trùng key) |
| `422` | Unprocessable Entity | Vi phạm quy tắc nghiệp vụ |
| `429` | Too Many Requests | Vượt quá giới hạn tốc độ |
| `500` | Internal Server Error | Lỗi server không mong đợi |
| `503` | Service Unavailable | Dịch vụ tạm thời không khả dụng |

### 5.2. Mã lỗi

| Mã lỗi | HTTP Status | Mô tả |
|--------|-------------|-------|
| `VALIDATION_ERROR` | 400 | Validation request thất bại |
| `INVALID_JSON` | 400 | JSON trong request body sai định dạng |
| `UNAUTHORIZED` | 401 | API key không hợp lệ hoặc bị thiếu |
| `TOKEN_EXPIRED` | 401 | API key đã hết hạn |
| `FORBIDDEN` | 403 | Không đủ quyền truy cập |
| `NOT_FOUND` | 404 | Resource không tìm thấy |
| `DUPLICATE_ERROR` | 409 | Trùng trường unique |
| `BUSINESS_ERROR` | 422 | Vi phạm quy tắc nghiệp vụ |
| `INVALID_STATUS_TRANSITION` | 422 | Chuyển đổi trạng thái không hợp lệ |
| `RATE_LIMIT_EXCEEDED` | 429 | Quá nhiều request |
| `INTERNAL_ERROR` | 500 | Lỗi server nội bộ |

### 5.3. Ví dụ Response lỗi

#### Lỗi Validation

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation thất bại",
    "details": [
      {
        "field": "data.hotelCode",
        "message": "hotelCode không được để trống"
      },
      {
        "field": "data.email",
        "message": "email phải là địa chỉ email hợp lệ"
      }
    ]
  },
  "meta": {
    "timestamp": "2024-12-30T10:00:00.000Z"
  }
}
```

#### Lỗi Not Found

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Khách sạn với ID 999 không tìm thấy"
  },
  "meta": {
    "timestamp": "2024-12-30T10:00:00.000Z"
  }
}
```

#### Lỗi Quy tắc nghiệp vụ

```json
{
  "success": false,
  "error": {
    "code": "INVALID_STATUS_TRANSITION",
    "message": "Không thể hủy đặt phòng với trạng thái: checked_out"
  },
  "meta": {
    "timestamp": "2024-12-30T10:00:00.000Z"
  }
}
```

---

## 6. Phân trang & Lọc dữ liệu

### 6.1. Phân trang

Tất cả endpoint danh sách hỗ trợ phân trang bằng tham số query.

#### Tham số phân trang

| Tham số | Kiểu | Mặc định | Tối đa | Mô tả |
|---------|------|----------|--------|-------|
| `page` | integer | `1` | - | Số trang (bắt đầu từ 1) |
| `limit` | integer | `20` | `100` | Số item mỗi trang |

#### Ví dụ Request

```bash
GET /api/v1/hotels?page=2&limit=10
```

#### Response phân trang

```json
{
  "success": true,
  "data": {
    "items": [...],
    "total": 150,
    "page": 2,
    "limit": 10
  }
}
```

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `items` | array | Mảng các resource |
| `total` | integer | Tổng số resource phù hợp |
| `page` | integer | Số trang hiện tại |
| `limit` | integer | Số item mỗi trang |

#### Tính toán số trang

```
Tổng số trang = ceil(total / limit)
Có trang sau = page < Tổng số trang
Có trang trước = page > 1
```

### 6.2. Sắp xếp

#### Tham số sắp xếp

| Tham số | Kiểu | Mặc định | Mô tả |
|---------|------|----------|-------|
| `sortBy` | string | `createdAt` | Trường để sắp xếp |
| `sortOrder` | string | `desc` | Hướng sắp xếp: `asc` hoặc `desc` |

#### Ví dụ Request

```bash
GET /api/v1/bookings?sortBy=checkInDate&sortOrder=asc
```

#### Các trường có thể sắp xếp

| Endpoint | Các trường sắp xếp |
|----------|-------------------|
| `/hotels` | `id`, `hotelCode`, `hotelName`, `createdAt` |
| `/bookings` | `id`, `bookingReference`, `bookingDate`, `checkInDate`, `checkOutDate`, `createdAt` |
| `/customers` | `id`, `customerCode`, `firstname`, `lastname`, `createdAt` |
| `/rooms` | `id`, `roomNumber`, `createdAt` |
| `/room-types` | `id`, `roomTypeCode`, `basePrice`, `createdAt` |
| `/services` | `id`, `serviceCode`, `serviceName`, `basePrice`, `createdAt` |
| `/faqs` | `id`, `category`, `sortOrder`, `createdAt` |

### 6.3. Lọc dữ liệu

#### Tham số lọc chung

| Tham số | Kiểu | Mô tả |
|---------|------|-------|
| `search` | string | Tìm kiếm toàn văn trên nhiều trường |
| `status` | string | Lọc theo trạng thái |
| `isActive` | boolean | Lọc theo trạng thái hoạt động |

#### Lọc theo khoảng ngày

| Tham số | Kiểu | Định dạng | Mô tả |
|---------|------|-----------|-------|
| `{field}From` | string | `YYYY-MM-DD` | Ngày bắt đầu (bao gồm) |
| `{field}To` | string | `YYYY-MM-DD` | Ngày kết thúc (bao gồm) |

#### Ví dụ Request

```bash
# Tìm kiếm khách sạn
GET /api/v1/hotels?search=grand&status=active

# Lọc đặt phòng theo khoảng ngày
GET /api/v1/bookings?checkInDateFrom=2024-12-01&checkInDateTo=2024-12-31

# Lọc theo khách sạn
GET /api/v1/bookings?ebotHotelId=1&bookingStatus=confirmed
```

---

## 7. Tham chiếu API

---

### 7.1. API Khách sạn (Hotels)

Quản lý thông tin khách sạn.

#### 7.1.1. Danh sách Khách sạn

Lấy danh sách khách sạn có phân trang.

**Endpoint**: `GET /api/v1/hotels`

**Tham số Query**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `page` | integer | Không | Số trang. Mặc định: `1` |
| `limit` | integer | Không | Số item mỗi trang. Mặc định: `20`, Tối đa: `100` |
| `search` | string | Không | Tìm trong hotelCode, hotelName |
| `hotelCode` | string | Không | Lọc theo mã khách sạn (tìm kiếm một phần) |
| `hotelName` | string | Không | Lọc theo tên khách sạn (tìm kiếm một phần) |
| `status` | string | Không | Lọc theo trạng thái. Giá trị: `active`, `inactive`, `maintenance` |
| `city` | string | Không | Lọc theo thành phố |
| `country` | string | Không | Lọc theo quốc gia |
| `sortBy` | string | Không | Trường sắp xếp. Mặc định: `createdAt` |
| `sortOrder` | string | Không | Hướng sắp xếp: `asc`, `desc`. Mặc định: `desc` |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "hotelCode": "HOTEL_001",
        "hotelName": "Grand Hotel Saigon",
        "hotelNameEn": "Grand Hotel Saigon",
        "hotelNameVi": "Khách sạn Grand Sài Gòn",
        "address": "123 Nguyễn Huệ, Quận 1",
        "city": "Hồ Chí Minh",
        "country": "Việt Nam",
        "phone": "+84-28-1234-5678",
        "email": "info@grandhotel.com",
        "website": "https://grandhotel.com",
        "starRating": 5,
        "status": "active",
        "checkInTime": "14:00",
        "checkOutTime": "12:00",
        "currency": "VND",
        "timezone": "Asia/Ho_Chi_Minh",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-12-30T10:00:00.000Z"
      }
    ],
    "total": 50,
    "page": 1,
    "limit": 20
  },
  "meta": {
    "timestamp": "2024-12-30T10:00:00.000Z",
    "path": "/api/v1/hotels",
    "version": "1.0.0"
  }
}
```

---

#### 7.1.2. Lấy Khách sạn theo ID

Lấy thông tin một khách sạn theo ID.

**Endpoint**: `GET /api/v1/hotels/{id}`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID khách sạn |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "id": 1,
    "hotelCode": "HOTEL_001",
    "hotelName": "Grand Hotel Saigon",
    "hotelNameEn": "Grand Hotel Saigon",
    "hotelNameVi": "Khách sạn Grand Sài Gòn",
    "address": "123 Nguyễn Huệ, Quận 1",
    "city": "Hồ Chí Minh",
    "country": "Việt Nam",
    "phone": "+84-28-1234-5678",
    "email": "info@grandhotel.com",
    "website": "https://grandhotel.com",
    "starRating": 5,
    "status": "active",
    "checkInTime": "14:00",
    "checkOutTime": "12:00",
    "currency": "VND",
    "timezone": "Asia/Ho_Chi_Minh",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-12-30T10:00:00.000Z"
  },
  "meta": {
    "timestamp": "2024-12-30T10:00:00.000Z",
    "path": "/api/v1/hotels/1",
    "version": "1.0.0"
  }
}
```

**Response lỗi**: `404 Not Found`

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Khách sạn với ID 999 không tìm thấy"
  }
}
```

---

#### 7.1.3. Lấy Khách sạn theo Mã

Lấy thông tin khách sạn theo mã duy nhất.

**Endpoint**: `GET /api/v1/hotels/code/{hotelCode}`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `hotelCode` | string | **Có** | Mã khách sạn duy nhất |

**Response**: Giống như Lấy Khách sạn theo ID.

---

#### 7.1.4. Tạo Khách sạn

Tạo khách sạn mới.

**Endpoint**: `POST /api/v1/hotels`

**Request Body**:

```json
{
  "data": {
    "hotelCode": "HOTEL_NEW_001",
    "hotelName": "Khách sạn Grand Mới",
    "hotelNameEn": "New Grand Hotel",
    "hotelNameVi": "Khách sạn Grand Mới",
    "address": "456 Lê Lợi, Quận 1",
    "city": "Hồ Chí Minh",
    "country": "Việt Nam",
    "phone": "+84-28-9876-5432",
    "email": "info@newgrand.com",
    "website": "https://newgrand.com",
    "starRating": 4,
    "status": "active",
    "checkInTime": "14:00",
    "checkOutTime": "12:00",
    "currency": "VND",
    "timezone": "Asia/Ho_Chi_Minh"
  }
}
```

**Các trường Request Body**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `hotelCode` | string | **Có** | Mã khách sạn duy nhất. Tối đa 50 ký tự. Pattern: chữ, số và gạch dưới. |
| `hotelName` | string | **Có** | Tên khách sạn. Tối đa 255 ký tự. |
| `hotelNameEn` | string | Không | Tên khách sạn tiếng Anh. Tối đa 255 ký tự. |
| `hotelNameVi` | string | Không | Tên khách sạn tiếng Việt. Tối đa 255 ký tự. |
| `address` | string | Không | Địa chỉ đầy đủ. Tối đa 500 ký tự. |
| `city` | string | Không | Tên thành phố. Tối đa 100 ký tự. |
| `country` | string | Không | Tên quốc gia. Tối đa 100 ký tự. |
| `phone` | string | Không | Số điện thoại. Tối đa 50 ký tự. |
| `email` | string | Không | Địa chỉ email. Phải đúng định dạng email. |
| `website` | string | Không | URL website. Phải đúng định dạng URL. |
| `starRating` | integer | Không | Xếp hạng sao. Giá trị: `1`, `2`, `3`, `4`, `5`. |
| `status` | string | Không | Trạng thái khách sạn. Giá trị: `active`, `inactive`, `maintenance`. Mặc định: `active`. |
| `checkInTime` | string | Không | Giờ check-in chuẩn. Định dạng: `HH:mm`. Mặc định: `14:00`. |
| `checkOutTime` | string | Không | Giờ check-out chuẩn. Định dạng: `HH:mm`. Mặc định: `12:00`. |
| `currency` | string | Không | Tiền tệ mặc định. Mã ISO 4217. Mặc định: `VND`. |
| `timezone` | string | Không | Múi giờ. Định dạng IANA timezone. Mặc định: `Asia/Ho_Chi_Minh`. |

**Response**: `201 Created`

```json
{
  "success": true,
  "data": {
    "id": 51,
    "hotelCode": "HOTEL_NEW_001",
    "hotelName": "Khách sạn Grand Mới",
    ...
    "createdAt": "2024-12-30T10:00:00.000Z",
    "updatedAt": "2024-12-30T10:00:00.000Z"
  }
}
```

**Response lỗi**: `409 Conflict` (Trùng mã khách sạn)

```json
{
  "success": false,
  "error": {
    "code": "DUPLICATE_ERROR",
    "message": "Khách sạn với hotelCode 'HOTEL_NEW_001' đã tồn tại"
  }
}
```

---

#### 7.1.5. Cập nhật Khách sạn

Cập nhật toàn bộ thông tin khách sạn.

**Endpoint**: `PUT /api/v1/hotels/{id}`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID khách sạn |

**Request Body**: Cấu trúc giống như Tạo Khách sạn.

**Response**: `200 OK` với dữ liệu khách sạn đã cập nhật.

---

#### 7.1.6. Cập nhật một phần Khách sạn

Cập nhật các trường cụ thể của khách sạn.

**Endpoint**: `PATCH /api/v1/hotels/{id}`

**Request Body**: Chỉ bao gồm các trường cần cập nhật.

```json
{
  "data": {
    "hotelName": "Tên Khách sạn Đã Cập nhật",
    "starRating": 5
  }
}
```

**Response**: `200 OK` với dữ liệu khách sạn đã cập nhật.

---

#### 7.1.7. Cập nhật Trạng thái Khách sạn

Chỉ cập nhật trạng thái khách sạn.

**Endpoint**: `PATCH /api/v1/hotels/{id}/status`

**Request Body**:

```json
{
  "data": {
    "status": "maintenance"
  }
}
```

| Trường | Kiểu | Bắt buộc | Giá trị |
|--------|------|----------|---------|
| `status` | string | **Có** | `active`, `inactive`, `maintenance` |

**Response**: `200 OK` với dữ liệu khách sạn đã cập nhật.

---

#### 7.1.8. Xóa Khách sạn

Xóa một khách sạn.

**Endpoint**: `DELETE /api/v1/hotels/{id}`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID khách sạn |

**Response**: `204 No Content`

---

### 7.2. API Đặt phòng (Bookings)

Quản lý thông tin đặt phòng/reservation.

#### 7.2.1. Danh sách Đặt phòng

Lấy danh sách đặt phòng có phân trang.

**Endpoint**: `GET /api/v1/bookings`

**Tham số Query**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `page` | integer | Không | Số trang. Mặc định: `1` |
| `limit` | integer | Không | Số item mỗi trang. Mặc định: `20`, Tối đa: `100` |
| `search` | string | Không | Tìm trong bookingReference |
| `bookingReference` | string | Không | Lọc theo mã đặt phòng (tìm kiếm một phần) |
| `ebotHotelId` | integer | Không | Lọc theo ID khách sạn |
| `ebotCustomerId` | integer | Không | Lọc theo ID khách hàng |
| `bookingStatus` | string | Không | Lọc theo trạng thái đặt phòng |
| `paymentStatus` | string | Không | Lọc theo trạng thái thanh toán |
| `channelSource` | string | Không | Lọc theo kênh đặt phòng |
| `checkInDateFrom` | string | Không | Ngày check-in từ (bao gồm). Định dạng: `YYYY-MM-DD` |
| `checkInDateTo` | string | Không | Ngày check-in đến (bao gồm). Định dạng: `YYYY-MM-DD` |
| `checkOutDateFrom` | string | Không | Ngày check-out từ (bao gồm). Định dạng: `YYYY-MM-DD` |
| `checkOutDateTo` | string | Không | Ngày check-out đến (bao gồm). Định dạng: `YYYY-MM-DD` |
| `sortBy` | string | Không | Trường sắp xếp. Mặc định: `createdAt` |
| `sortOrder` | string | Không | Hướng sắp xếp. Mặc định: `desc` |

**Giá trị Trạng thái Đặt phòng**:

| Giá trị | Mô tả |
|---------|-------|
| `pending` | Đang chờ xác nhận |
| `confirmed` | Đã xác nhận |
| `checked_in` | Khách đã check-in |
| `checked_out` | Khách đã check-out |
| `cancelled` | Đã hủy |
| `no_show` | Khách không đến |

**Giá trị Trạng thái Thanh toán**:

| Giá trị | Mô tả |
|---------|-------|
| `awaiting` | Chưa nhận thanh toán |
| `partial` | Đã nhận một phần |
| `paid` | Đã thanh toán đủ |
| `refunded` | Đã hoàn tiền |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 123,
        "bookingReference": "BK-2024123001",
        "ebotHotelId": 1,
        "ebotCustomerId": 456,
        "bookingDate": "2024-12-30T10:00:00.000Z",
        "checkInDate": "2024-12-30",
        "checkOutDate": "2024-12-31",
        "numNights": 1,
        "numRooms": 1,
        "numAdults": 2,
        "numChildren": 0,
        "bookingStatus": "confirmed",
        "paymentStatus": "awaiting",
        "totalAmount": "1500000.00",
        "totalPaid": "450000.00",
        "totalRemaining": "1050000.00",
        "depositAmount": "450000.00",
        "depositPaid": true,
        "currency": "VND",
        "specialRequests": "Check-in sớm nếu có thể",
        "channelSource": "direct",
        "createdAt": "2024-12-30T10:00:00.000Z",
        "updatedAt": "2024-12-30T10:00:00.000Z",
        "customer": {
          "id": 456,
          "customerCode": "CUST-001",
          "fullName": "Nguyễn Văn A",
          "firstname": "Văn A",
          "lastname": "Nguyễn",
          "email": "nguyenvana@email.com",
          "phone": "0901234567",
          "nationality": "VN",
          "idNumber": "123456789012",
          "idVerified": true
        }
      }
    ],
    "total": 100,
    "page": 1,
    "limit": 20
  }
}
```

**Các trường Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `id` | integer | ID đặt phòng duy nhất |
| `bookingReference` | string | Mã tham chiếu đặt phòng duy nhất |
| `ebotHotelId` | integer | ID khách sạn liên quan |
| `ebotCustomerId` | integer | ID khách hàng liên quan |
| `bookingDate` | datetime | Ngày/giờ tạo đặt phòng |
| `checkInDate` | date | Ngày check-in dự kiến |
| `checkOutDate` | date | Ngày check-out dự kiến |
| `numNights` | integer | Số đêm |
| `numRooms` | integer | Số phòng đặt |
| `numAdults` | integer | Số người lớn |
| `numChildren` | integer | Số trẻ em |
| `bookingStatus` | string | Trạng thái đặt phòng hiện tại |
| `paymentStatus` | string | Trạng thái thanh toán hiện tại |
| `totalAmount` | string | Tổng tiền đặt phòng (chuỗi số thập phân) |
| `totalPaid` | string | Số tiền đã thanh toán (chuỗi số thập phân) |
| `totalRemaining` | string | Số tiền còn lại phải thanh toán (chuỗi số thập phân) |
| `depositAmount` | string | Tiền đặt cọc (chuỗi số thập phân) |
| `depositPaid` | boolean | Đã đặt cọc hay chưa |
| `currency` | string | Mã tiền tệ (ISO 4217) |
| `specialRequests` | string | Yêu cầu đặc biệt từ khách |
| `channelSource` | string | Nguồn kênh đặt phòng |
| `actualCheckIn` | datetime | Giờ check-in thực tế (nếu đã check-in) |
| `actualCheckOut` | datetime | Giờ check-out thực tế (nếu đã check-out) |
| `cancellationReason` | string | Lý do hủy (nếu đã hủy) |
| `createdAt` | datetime | Thời gian tạo bản ghi |
| `updatedAt` | datetime | Thời gian cập nhật cuối |
| `customer` | object\|null | Thông tin khách hàng (tự động kèm theo) |

**Các trường Customer (nested)**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `customer.id` | integer | ID khách hàng |
| `customer.customerCode` | string\|null | Mã khách hàng |
| `customer.fullName` | string | Họ tên đầy đủ |
| `customer.firstname` | string | Tên |
| `customer.lastname` | string | Họ |
| `customer.email` | string\|null | Email |
| `customer.phone` | string\|null | Số điện thoại |
| `customer.nationality` | string\|null | Quốc tịch |
| `customer.idNumber` | string\|null | Số CMND/CCCD/Passport |
| `customer.idVerified` | boolean | Đã xác minh giấy tờ hay chưa |

---

#### 7.2.2. Lấy Đặt phòng theo ID

**Endpoint**: `GET /api/v1/bookings/{id}`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID đặt phòng |

**Response**: `200 OK` với đối tượng đặt phòng đơn.

---

#### 7.2.3. Lấy Đặt phòng theo Mã tham chiếu

**Endpoint**: `GET /api/v1/bookings/reference/{bookingReference}`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `bookingReference` | string | **Có** | Mã tham chiếu đặt phòng |

**Response**: `200 OK` với đối tượng đặt phòng đơn.

---

#### 7.2.4. Tạo Đặt phòng

Tạo đặt phòng mới.

**Endpoint**: `POST /api/v1/bookings`

**Request Body**:

```json
{
  "data": {
    "ebotHotelId": 1,
    "ebotCustomerId": 456,
    "checkInDate": "2024-12-30",
    "checkOutDate": "2024-12-31",
    "numRooms": 1,
    "numAdults": 2,
    "numChildren": 0,
    "totalAmount": "1500000",
    "depositAmount": "450000",
    "currency": "VND",
    "bookingStatus": "confirmed",
    "paymentStatus": "awaiting",
    "specialRequests": "Check-in sớm nếu có thể",
    "channelSource": "direct"
  }
}
```

**Các trường Request Body**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `ebotHotelId` | integer | **Có** | ID khách sạn. Phải tồn tại. |
| `ebotCustomerId` | integer | **Có** | ID khách hàng. Phải tồn tại. |
| `checkInDate` | string | **Có** | Ngày check-in. Định dạng: `YYYY-MM-DD`. Phải là hôm nay hoặc tương lai. |
| `checkOutDate` | string | **Có** | Ngày check-out. Định dạng: `YYYY-MM-DD`. Phải sau checkInDate. |
| `numRooms` | integer | Không | Số phòng. Mặc định: `1`. Tối thiểu: `1`. |
| `numAdults` | integer | Không | Số người lớn. Mặc định: `1`. Tối thiểu: `1`. |
| `numChildren` | integer | Không | Số trẻ em. Mặc định: `0`. Tối thiểu: `0`. |
| `totalAmount` | string | **Có** | Tổng tiền. Chuỗi số thập phân. Tối thiểu: `0`. |
| `depositAmount` | string | Không | Tiền đặt cọc. Chuỗi số thập phân. |
| `currency` | string | Không | Mã tiền tệ. Mặc định: `VND`. |
| `bookingStatus` | string | Không | Trạng thái ban đầu. Mặc định: `confirmed`. |
| `paymentStatus` | string | Không | Trạng thái thanh toán. Mặc định: `awaiting`. |
| `specialRequests` | string | Không | Yêu cầu đặc biệt của khách. Tối đa 1000 ký tự. |
| `channelSource` | string | Không | Nguồn đặt phòng. Giá trị: `direct`, `ota`, `agent`, `corporate`. |

**Response**: `201 Created`

```json
{
  "success": true,
  "data": {
    "id": 124,
    "bookingReference": "BK-2024123002",
    "ebotHotelId": 1,
    "ebotCustomerId": 456,
    "checkInDate": "2024-12-30",
    "checkOutDate": "2024-12-31",
    "numNights": 1,
    "bookingStatus": "confirmed",
    ...
    "createdAt": "2024-12-30T10:30:00.000Z"
  }
}
```

**Lưu ý**: `bookingReference` được hệ thống tự động tạo theo định dạng `BK-YYYYMMDDXXXX`.

---

#### 7.2.5. Cập nhật Đặt phòng

Cập nhật thông tin đặt phòng.

**Endpoint**: `PUT /api/v1/bookings/{id}`

**Request Body**: Cấu trúc giống như Tạo Đặt phòng. Chỉ các trường có thể cập nhật được thay đổi.

**Các trường không thể cập nhật**: `ebotHotelId`, `bookingReference`

**Response**: `200 OK` với đặt phòng đã cập nhật.

---

#### 7.2.6. Hủy Đặt phòng

Hủy một đặt phòng hiện có.

**Endpoint**: `POST /api/v1/bookings/{id}/cancel`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID đặt phòng |

**Request Body**:

```json
{
  "data": {
    "cancellationReason": "Khách hàng yêu cầu hủy",
    "cancelledBy": "staff-001",
    "refundAmount": "450000"
  }
}
```

**Các trường Request Body**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `cancellationReason` | string | **Có** | Lý do hủy. Tối đa 500 ký tự. |
| `cancelledBy` | string | Không | Người hủy. Mặc định: `system`. |
| `refundAmount` | string | Không | Số tiền hoàn lại. Chuỗi số thập phân. |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "id": 123,
    "bookingReference": "BK-2024123001",
    "bookingStatus": "cancelled",
    "cancellationReason": "Khách hàng yêu cầu hủy",
    "cancelledBy": "staff-001",
    "cancelledAt": "2024-12-30T12:00:00.000Z",
    "refundAmount": "450000.00",
    ...
  }
}
```

**Response lỗi**: `422 Unprocessable Entity`

```json
{
  "success": false,
  "error": {
    "code": "INVALID_STATUS_TRANSITION",
    "message": "Không thể hủy đặt phòng với trạng thái: checked_out"
  }
}
```

**Chuyển đổi trạng thái hợp lệ để Hủy**:

| Từ trạng thái | Cho phép |
|---------------|----------|
| `pending` | Có |
| `confirmed` | Có |
| `checked_in` | Có |
| `checked_out` | Không |
| `cancelled` | Không |
| `no_show` | Không |

---

#### 7.2.7. Check-in Đặt phòng

Đánh dấu khách đã check-in.

**Endpoint**: `POST /api/v1/bookings/{id}/check-in`

**Request Body**:

```json
{
  "data": {
    "actualCheckIn": "2024-12-30T14:00:00Z",
    "checkedInBy": "staff-001"
  }
}
```

**Các trường Request Body**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `actualCheckIn` | string | Không | Giờ check-in thực tế. ISO 8601 datetime. Mặc định: thời gian hiện tại. |
| `checkedInBy` | string | Không | Nhân viên xử lý check-in. Mặc định: `system`. |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "id": 123,
    "bookingStatus": "checked_in",
    "actualCheckIn": "2024-12-30T14:00:00.000Z",
    "checkedInBy": "staff-001",
    ...
  }
}
```

**Chuyển đổi trạng thái hợp lệ để Check-in**:

| Từ trạng thái | Cho phép |
|---------------|----------|
| `confirmed` | Có |
| Trạng thái khác | Không |

---

#### 7.2.8. Check-out Đặt phòng

Đánh dấu khách đã check-out.

**Endpoint**: `POST /api/v1/bookings/{id}/check-out`

**Request Body**:

```json
{
  "data": {
    "actualCheckOut": "2024-12-31T11:00:00Z",
    "checkedOutBy": "staff-002"
  }
}
```

**Các trường Request Body**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `actualCheckOut` | string | Không | Giờ check-out thực tế. ISO 8601 datetime. Mặc định: thời gian hiện tại. |
| `checkedOutBy` | string | Không | Nhân viên xử lý check-out. Mặc định: `system`. |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "id": 123,
    "bookingStatus": "checked_out",
    "actualCheckOut": "2024-12-31T11:00:00.000Z",
    "checkedOutBy": "staff-002",
    ...
  }
}
```

**Chuyển đổi trạng thái hợp lệ để Check-out**:

| Từ trạng thái | Cho phép |
|---------------|----------|
| `checked_in` | Có |
| Trạng thái khác | Không |

---

#### 7.2.9. Xóa Đặt phòng

Xóa một đặt phòng (soft delete).

**Endpoint**: `DELETE /api/v1/bookings/{id}`

**Response**: `204 No Content`

---

#### 7.2.10. Lấy danh sách Dịch vụ của Đặt phòng

Lấy danh sách tất cả các dịch vụ đã đặt/sử dụng trong một booking.

**Endpoint**: `GET /api/v1/bookings/{id}/services`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID đặt phòng |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "ebotBookingId": 123,
      "ebotBookingDetailId": 456,
      "ebotServiceId": 10,
      "serviceDate": "2024-12-30",
      "serviceTime": "10:30:00",
      "quantity": 2,
      "unitPrice": "150000.00",
      "totalPrice": "300000.00",
      "notes": "Extra breakfast for 2 guests",
      "createdAt": "2024-12-30T08:00:00.000Z",
      "updatedAt": "2024-12-30T08:00:00.000Z",
      "service": {
        "id": 10,
        "serviceCode": "SRV-BREAKFAST",
        "serviceName": "Buffet Breakfast",
        "serviceNameEn": "Buffet Breakfast",
        "serviceNameVi": "Buffet sáng",
        "serviceCategory": "F&B",
        "unit": "person"
      }
    },
    {
      "id": 2,
      "ebotBookingId": 123,
      "ebotBookingDetailId": null,
      "ebotServiceId": 15,
      "serviceDate": "2024-12-30",
      "serviceTime": "14:00:00",
      "quantity": 1,
      "unitPrice": "500000.00",
      "totalPrice": "500000.00",
      "notes": null,
      "createdAt": "2024-12-30T12:00:00.000Z",
      "updatedAt": "2024-12-30T12:00:00.000Z",
      "service": {
        "id": 15,
        "serviceCode": "SRV-SPA-60",
        "serviceName": "Spa 60 minutes",
        "serviceNameEn": "Spa 60 minutes",
        "serviceNameVi": "Spa 60 phút",
        "serviceCategory": "spa",
        "unit": "session"
      }
    }
  ]
}
```

**Các trường Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `id` | integer | ID dịch vụ đặt phòng duy nhất |
| `ebotBookingId` | integer | ID đặt phòng liên quan |
| `ebotBookingDetailId` | integer\|null | ID chi tiết đặt phòng (nếu liên kết với phòng cụ thể) |
| `ebotServiceId` | integer | ID dịch vụ được đặt |
| `serviceDate` | date\|null | Ngày sử dụng dịch vụ |
| `serviceTime` | time\|null | Giờ sử dụng dịch vụ (HH:mm:ss) |
| `quantity` | integer | Số lượng |
| `unitPrice` | string | Đơn giá (chuỗi số thập phân) |
| `totalPrice` | string | Tổng tiền (chuỗi số thập phân) |
| `notes` | string\|null | Ghi chú |
| `service` | object | Thông tin chi tiết dịch vụ |
| `service.id` | integer | ID dịch vụ |
| `service.serviceCode` | string | Mã dịch vụ |
| `service.serviceName` | string | Tên dịch vụ |
| `service.serviceNameEn` | string\|null | Tên dịch vụ (tiếng Anh) |
| `service.serviceNameVi` | string\|null | Tên dịch vụ (tiếng Việt) |
| `service.serviceCategory` | string\|null | Danh mục dịch vụ |
| `service.unit` | string\|null | Đơn vị tính |

---

#### 7.2.11. Lấy tổng hợp Dịch vụ của Đặt phòng

Lấy thông tin tổng hợp về dịch vụ của booking (số lượng và tổng tiền).

**Endpoint**: `GET /api/v1/bookings/{id}/services/summary`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID đặt phòng |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "count": 5,
    "totalCharges": 1500000
  }
}
```

**Các trường Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `count` | integer | Số lượng dịch vụ đã đặt |
| `totalCharges` | number | Tổng tiền dịch vụ |

---

#### 7.2.12. Lấy danh sách Phòng của Đặt phòng

Lấy danh sách chi tiết các phòng đã đặt trong một booking.

**Endpoint**: `GET /api/v1/bookings/{id}/rooms`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID đặt phòng |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "ebotBookingId": 123,
      "ebotRoomTypeId": 5,
      "ebotRoomId": 101,
      "checkInDate": "2024-12-30",
      "checkOutDate": "2024-12-31",
      "numAdults": 2,
      "numChildren": 1,
      "basePricePerNight": "1200000.00",
      "totalRoomPrice": "1200000.00",
      "roomStatus": "confirmed",
      "createdAt": "2024-12-30T08:00:00.000Z",
      "updatedAt": "2024-12-30T08:00:00.000Z",
      "roomType": {
        "id": 5,
        "roomTypeCode": "DLX",
        "roomTypeName": "Deluxe Room",
        "description": "Phòng Deluxe với view biển",
        "maxAdults": 2,
        "maxChildren": 2,
        "bedType": "King"
      },
      "room": {
        "id": 101,
        "roomNumber": "501",
        "roomName": "Ocean View 501",
        "floor": 5,
        "building": "Main"
      }
    },
    {
      "id": 2,
      "ebotBookingId": 123,
      "ebotRoomTypeId": 3,
      "ebotRoomId": null,
      "checkInDate": "2024-12-30",
      "checkOutDate": "2024-12-31",
      "numAdults": 2,
      "numChildren": 0,
      "basePricePerNight": "800000.00",
      "totalRoomPrice": "800000.00",
      "roomStatus": "confirmed",
      "createdAt": "2024-12-30T08:00:00.000Z",
      "updatedAt": "2024-12-30T08:00:00.000Z",
      "roomType": {
        "id": 3,
        "roomTypeCode": "STD",
        "roomTypeName": "Standard Room",
        "description": "Phòng tiêu chuẩn",
        "maxAdults": 2,
        "maxChildren": 1,
        "bedType": "Queen"
      },
      "room": null
    }
  ]
}
```

**Các trường Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `id` | integer | ID chi tiết đặt phòng duy nhất |
| `ebotBookingId` | integer | ID đặt phòng liên quan |
| `ebotRoomTypeId` | integer | ID loại phòng |
| `ebotRoomId` | integer\|null | ID phòng cụ thể (null nếu chưa assign) |
| `checkInDate` | date | Ngày check-in |
| `checkOutDate` | date | Ngày check-out |
| `numAdults` | integer | Số người lớn |
| `numChildren` | integer | Số trẻ em |
| `basePricePerNight` | string | Giá phòng/đêm (chuỗi số thập phân) |
| `totalRoomPrice` | string | Tổng tiền phòng (chuỗi số thập phân) |
| `roomStatus` | string | Trạng thái phòng (confirmed, checked_in, checked_out, cancelled) |
| `roomType` | object | Thông tin loại phòng |
| `roomType.id` | integer | ID loại phòng |
| `roomType.roomTypeCode` | string | Mã loại phòng |
| `roomType.roomTypeName` | string | Tên loại phòng |
| `roomType.description` | string\|null | Mô tả loại phòng |
| `roomType.maxAdults` | integer | Số người lớn tối đa |
| `roomType.maxChildren` | integer | Số trẻ em tối đa |
| `roomType.bedType` | string\|null | Loại giường |
| `room` | object\|null | Thông tin phòng cụ thể (null nếu chưa assign) |
| `room.id` | integer | ID phòng |
| `room.roomNumber` | string | Số phòng |
| `room.roomName` | string\|null | Tên phòng |
| `room.floor` | integer\|null | Tầng |
| `room.building` | string\|null | Tòa nhà |

---

#### 7.2.13. Lấy tổng hợp Phòng của Đặt phòng

Lấy thông tin tổng hợp về phòng của booking (số lượng và tổng tiền).

**Endpoint**: `GET /api/v1/bookings/{id}/rooms/summary`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID đặt phòng |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "count": 2,
    "totalCharges": 2000000
  }
}
```

**Các trường Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `count` | integer | Số lượng phòng đã đặt |
| `totalCharges` | number | Tổng tiền phòng |

---

#### 7.2.14. Lấy danh sách Thanh toán của Đặt phòng

Lấy danh sách tất cả các lần thanh toán của một booking, sắp xếp theo ngày thanh toán (mới nhất trước).

**Endpoint**: `GET /api/v1/bookings/{id}/payments`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID đặt phòng |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "ebotBookingId": 1,
      "paymentDate": "2025-01-15T10:30:00.000Z",
      "paymentMethod": "credit_card",
      "paymentType": "deposit",
      "amount": "500000",
      "currency": "VND",
      "transactionId": "TXN123456789",
      "paymentStatus": "completed",
      "paymentGateway": "vnpay",
      "notes": "Thanh toán đặt cọc 30%",
      "sourcePaymentId": "PMS_PAY_001",
      "createdAt": "2025-01-15T10:30:00.000Z",
      "updatedAt": "2025-01-15T10:30:00.000Z"
    },
    {
      "id": 2,
      "ebotBookingId": 1,
      "paymentDate": "2025-01-20T14:00:00.000Z",
      "paymentMethod": "cash",
      "paymentType": "final",
      "amount": "1700000",
      "currency": "VND",
      "transactionId": null,
      "paymentStatus": "completed",
      "paymentGateway": null,
      "notes": "Thanh toán phần còn lại khi checkout",
      "sourcePaymentId": "PMS_PAY_002",
      "createdAt": "2025-01-20T14:00:00.000Z",
      "updatedAt": "2025-01-20T14:00:00.000Z"
    }
  ]
}
```

**Các trường Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `id` | integer | ID thanh toán |
| `ebotBookingId` | integer | ID đặt phòng |
| `paymentDate` | string (ISO 8601) | Ngày giờ thanh toán |
| `paymentMethod` | string | Phương thức thanh toán (credit_card, cash, bank_transfer, ewallet, ...) |
| `paymentType` | string | Loại thanh toán (deposit, partial, final, refund, ...) |
| `amount` | string | Số tiền thanh toán |
| `currency` | string | Loại tiền tệ (VND, USD, ...) |
| `transactionId` | string\|null | Mã giao dịch (nếu có) |
| `paymentStatus` | string | Trạng thái thanh toán (pending, completed, failed, refunded) |
| `paymentGateway` | string\|null | Cổng thanh toán (vnpay, momo, zalopay, ...) |
| `notes` | string\|null | Ghi chú thanh toán |
| `sourcePaymentId` | string\|null | ID thanh toán từ hệ thống nguồn (PMS) |
| `createdAt` | string\|null | Thời điểm tạo bản ghi |
| `updatedAt` | string\|null | Thời điểm cập nhật |

---

#### 7.2.15. Lấy tổng hợp Thanh toán của Đặt phòng

Lấy thông tin tổng hợp về các lần thanh toán của booking (số lượng, tổng tiền đã thanh toán, phân theo trạng thái).

**Endpoint**: `GET /api/v1/bookings/{id}/payments/summary`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID đặt phòng |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "count": 3,
    "totalPaid": 2200000,
    "byStatus": [
      {
        "status": "completed",
        "count": 2,
        "total": 2200000
      },
      {
        "status": "pending",
        "count": 1,
        "total": 500000
      }
    ]
  }
}
```

**Các trường Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `count` | integer | Tổng số lần thanh toán |
| `totalPaid` | number | Tổng số tiền đã thanh toán (chỉ tính status=completed) |
| `byStatus` | array | Phân tích theo trạng thái thanh toán |
| `byStatus[].status` | string | Trạng thái thanh toán |
| `byStatus[].count` | integer | Số lần thanh toán với trạng thái này |
| `byStatus[].total` | number | Tổng số tiền với trạng thái này |

---

### 7.3. API Khách hàng (Customers)

Quản lý thông tin khách hàng/khách lưu trú.

#### 7.3.1. Danh sách Khách hàng

**Endpoint**: `GET /api/v1/customers`

**Tham số Query**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `page` | integer | Không | Số trang |
| `limit` | integer | Không | Số item mỗi trang |
| `hotelId` | integer | Không | Lọc theo ID khách sạn (source_pms_id) |
| `search` | string | Không | Tìm trong customerCode, firstname, lastname, email, phone |
| `customerCode` | string | Không | Lọc theo mã khách hàng |
| `firstname` | string | Không | Lọc theo tên |
| `lastname` | string | Không | Lọc theo họ |
| `email` | string | Không | Lọc theo email |
| `phone` | string | Không | Lọc theo số điện thoại |
| `customerType` | string | Không | Lọc theo loại: `individual`, `corporate` |
| `vipStatus` | boolean | Không | Lọc theo trạng thái VIP |
| `idVerified` | boolean | Không | Lọc theo trạng thái xác minh giấy tờ |
| `sortBy` | string | Không | Trường sắp xếp: `id`, `customerCode`, `firstname`, `lastname`, `email`, `createdAt`, `updatedAt` |
| `sortOrder` | string | Không | Hướng sắp xếp: `asc`, `desc`. Mặc định: `desc` |

**Ví dụ Request**:

```bash
# Lấy danh sách khách hàng theo khách sạn
GET /api/v1/customers?hotelId=6&page=1&limit=20

# Tìm kiếm khách hàng VIP
GET /api/v1/customers?hotelId=6&vipStatus=true&sortBy=createdAt&sortOrder=desc
```

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 456,
        "customerCode": "CUST-2024123001",
        "firstname": "Văn A",
        "lastname": "Nguyễn",
        "fullName": "Nguyễn Văn A",
        "email": "nguyenvana@example.com",
        "phone": "+84901234567",
        "nationality": "VN",
        "language": "vi",
        "dateOfBirth": "1990-01-15",
        "gender": "male",
        "customerType": "individual",
        "vipStatus": false,
        "idType": "passport",
        "idNumber": "B1234567",
        "idVerified": true,
        "idVerifiedAt": "2024-12-30T10:00:00.000Z",
        "address": "123 Lê Lợi, Quận 1, TP.HCM",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-12-30T10:00:00.000Z"
      }
    ],
    "total": 500,
    "page": 1,
    "limit": 20
  }
}
```

**Các trường Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `id` | integer | ID khách hàng duy nhất |
| `customerCode` | string | Mã khách hàng duy nhất (tự động tạo) |
| `firstname` | string | Tên |
| `lastname` | string | Họ |
| `fullName` | string | Họ tên đầy đủ (tính toán: họ + tên) |
| `email` | string | Địa chỉ email |
| `phone` | string | Số điện thoại |
| `nationality` | string | Mã quốc gia ISO 3166-1 alpha-2 |
| `language` | string | Mã ngôn ngữ ưa thích |
| `dateOfBirth` | date | Ngày sinh |
| `gender` | string | Giới tính: `male`, `female`, `other` |
| `customerType` | string | Loại: `individual`, `corporate` |
| `vipStatus` | boolean | Cờ khách hàng VIP |
| `idType` | string | Loại giấy tờ tùy thân |
| `idNumber` | string | Số giấy tờ tùy thân (đã che một phần) |
| `idVerified` | boolean | Giấy tờ đã được xác minh chưa |
| `idVerifiedAt` | datetime | Thời điểm xác minh giấy tờ |
| `address` | string | Địa chỉ đầy đủ |
| `companyName` | string | Tên công ty (cho corporate) |
| `taxCode` | string | Mã số thuế (cho corporate) |

---

#### 7.3.2. Lấy Khách hàng theo ID

**Endpoint**: `GET /api/v1/customers/{id}`

---

#### 7.3.3. Tạo Khách hàng

**Endpoint**: `POST /api/v1/customers`

**Request Body**:

```json
{
  "data": {
    "firstname": "Văn A",
    "lastname": "Nguyễn",
    "email": "nguyenvana@example.com",
    "phone": "+84901234567",
    "nationality": "VN",
    "language": "vi",
    "dateOfBirth": "1990-01-15",
    "gender": "male",
    "customerType": "individual",
    "address": "123 Lê Lợi, Quận 1, TP.HCM"
  }
}
```

**Các trường Request Body**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `firstname` | string | **Có** | Tên. Tối đa 100 ký tự. |
| `lastname` | string | **Có** | Họ. Tối đa 100 ký tự. |
| `email` | string | Không | Email. Phải đúng định dạng email. |
| `phone` | string | Không | Số điện thoại. Tối đa 50 ký tự. |
| `nationality` | string | Không | Mã ISO 3166-1 alpha-2. |
| `language` | string | Không | Mã ngôn ngữ. Mặc định: `vi`. |
| `dateOfBirth` | string | Không | Ngày sinh. Định dạng: `YYYY-MM-DD`. |
| `gender` | string | Không | Giá trị: `male`, `female`, `other`. |
| `customerType` | string | Không | Giá trị: `individual`, `corporate`. Mặc định: `individual`. |
| `vipStatus` | boolean | Không | Cờ VIP. Mặc định: `false`. |
| `address` | string | Không | Địa chỉ đầy đủ. Tối đa 500 ký tự. |
| `companyName` | string | Không | Tên công ty (cho corporate). |
| `taxCode` | string | Không | Mã số thuế (cho corporate). |

**Response**: `201 Created`

**Lưu ý**: `customerCode` được tự động tạo theo định dạng `CUST-YYYYMMDDXXXX`.

---

#### 7.3.4. Cập nhật Khách hàng

**Endpoint**: `PUT /api/v1/customers/{id}`

**Request Body**: Giống như Tạo Khách hàng.

---

#### 7.3.5. Xác minh Giấy tờ Khách hàng

Xác minh giấy tờ tùy thân của khách hàng.

**Endpoint**: `POST /api/v1/customers/{id}/verify-id`

**Request Body**:

```json
{
  "data": {
    "idType": "passport",
    "idNumber": "B1234567"
  }
}
```

**Các trường Request Body**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `idType` | string | **Có** | Loại giấy tờ. Giá trị: `passport`, `national_id`, `driver_license`, `other`. |
| `idNumber` | string | **Có** | Số giấy tờ. Tối đa 50 ký tự. |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "id": 456,
    "idType": "passport",
    "idNumber": "B1234***",
    "idVerified": true,
    "idVerifiedAt": "2024-12-30T10:00:00.000Z",
    ...
  }
}
```

---

#### 7.3.6. Xóa Khách hàng

**Endpoint**: `DELETE /api/v1/customers/{id}`

**Response**: `204 No Content`

---

### 7.4. API Phòng (Rooms)

Quản lý thông tin phòng.

#### 7.4.1. Danh sách Phòng

**Endpoint**: `GET /api/v1/rooms`

**Tham số Query**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `page` | integer | Không | Số trang |
| `limit` | integer | Không | Số item mỗi trang |
| `search` | string | Không | Tìm trong roomNumber, roomName |
| `ebotHotelId` | integer | Không | Lọc theo ID khách sạn |
| `ebotRoomTypeId` | integer | Không | Lọc theo ID loại phòng |
| `roomNumber` | string | Không | Lọc theo số phòng |
| `floor` | integer | Không | Lọc theo tầng |
| `status` | string | Không | Lọc theo trạng thái |
| `sortBy` | string | Không | Trường sắp xếp |
| `sortOrder` | string | Không | Hướng sắp xếp |

**Giá trị Trạng thái Phòng**:

| Giá trị | Mô tả |
|---------|-------|
| `active` | Phòng có sẵn |
| `occupied` | Phòng đang có khách |
| `maintenance` | Phòng đang bảo trì |
| `out_of_order` | Phòng ngừng hoạt động |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 101,
        "ebotHotelId": 1,
        "ebotRoomTypeId": 1,
        "roomNumber": "301",
        "roomName": "Deluxe 301",
        "floor": 3,
        "status": "active",
        "description": "Phòng deluxe view biển",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-12-30T10:00:00.000Z"
      }
    ],
    "total": 200,
    "page": 1,
    "limit": 20
  }
}
```

---

#### 7.4.2. Lấy Phòng theo ID

**Endpoint**: `GET /api/v1/rooms/{id}`

---

#### 7.4.3. Tạo Phòng

**Endpoint**: `POST /api/v1/rooms`

**Request Body**:

```json
{
  "data": {
    "ebotHotelId": 1,
    "ebotRoomTypeId": 1,
    "roomNumber": "302",
    "roomName": "Deluxe 302",
    "floor": 3,
    "status": "active",
    "description": "Phòng deluxe view thành phố"
  }
}
```

**Các trường Request Body**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `ebotHotelId` | integer | **Có** | ID khách sạn. Phải tồn tại. |
| `ebotRoomTypeId` | integer | **Có** | ID loại phòng. Phải tồn tại. |
| `roomNumber` | string | **Có** | Số phòng. Tối đa 50 ký tự. Duy nhất trong khách sạn. |
| `roomName` | string | Không | Tên phòng. Tối đa 100 ký tự. |
| `floor` | integer | Không | Số tầng. |
| `status` | string | Không | Trạng thái phòng. Mặc định: `active`. |
| `description` | string | Không | Mô tả phòng. Tối đa 500 ký tự. |

**Response**: `201 Created`

---

#### 7.4.4. Cập nhật Phòng

**Endpoint**: `PUT /api/v1/rooms/{id}`

---

#### 7.4.5. Cập nhật Trạng thái Phòng

**Endpoint**: `PATCH /api/v1/rooms/{id}/status`

**Request Body**:

```json
{
  "data": {
    "status": "maintenance"
  }
}
```

---

#### 7.4.6. Xóa Phòng

**Endpoint**: `DELETE /api/v1/rooms/{id}`

---

#### 7.4.7. Kiểm tra Tình trạng phòng (Room Availability)

Lấy thông tin tình trạng phòng trong một khoảng thời gian, bao gồm danh sách booking đã đặt.

**Endpoint**: `GET /api/v1/rooms/availability`

**Tham số Query**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `startDate` | string | **Có** | Ngày bắt đầu (ISO 8601: YYYY-MM-DD) |
| `endDate` | string | **Có** | Ngày kết thúc (ISO 8601: YYYY-MM-DD) |
| `ebotHotelId` | integer | **Có** | ID khách sạn |
| `ebotRoomTypeId` | integer | Không | Lọc theo ID loại phòng |

**Ví dụ Request**:

```bash
curl -X GET "https://api.ebot.vn/api/v1/rooms/availability?startDate=2025-01-08&endDate=2025-01-22&ebotHotelId=1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "startDate": "2025-01-08",
    "endDate": "2025-01-22",
    "ebotHotelId": 1,
    "totalRooms": 10,
    "availableRooms": 7,
    "occupiedRooms": 3,
    "rooms": [
      {
        "room": {
          "id": 101,
          "roomNumber": "301",
          "roomName": "Deluxe 301",
          "floor": 3,
          "building": "A",
          "roomTypeId": 1,
          "roomTypeName": "Phòng Deluxe",
          "roomTypeCode": "DELUXE",
          "status": "available"
        },
        "bookings": [],
        "isAvailable": true
      },
      {
        "room": {
          "id": 102,
          "roomNumber": "302",
          "roomName": "Deluxe 302",
          "floor": 3,
          "building": "A",
          "roomTypeId": 1,
          "roomTypeName": "Phòng Deluxe",
          "roomTypeCode": "DELUXE",
          "status": "available"
        },
        "bookings": [
          {
            "id": 1001,
            "bookingReference": "BK-202501-0001",
            "checkInDate": "2025-01-10",
            "checkOutDate": "2025-01-15",
            "bookingStatus": "confirmed",
            "customerName": "Nguyễn Văn A",
            "numAdults": 2,
            "numChildren": 1
          }
        ],
        "isAvailable": false
      }
    ]
  }
}
```

**Các trường Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `startDate` | string | Ngày bắt đầu kiểm tra |
| `endDate` | string | Ngày kết thúc kiểm tra |
| `ebotHotelId` | integer | ID khách sạn |
| `totalRooms` | integer | Tổng số phòng |
| `availableRooms` | integer | Số phòng còn trống |
| `occupiedRooms` | integer | Số phòng đã có booking |
| `rooms` | array | Danh sách chi tiết từng phòng |
| `rooms[].room` | object | Thông tin phòng |
| `rooms[].bookings` | array | Danh sách booking trong khoảng thời gian |
| `rooms[].isAvailable` | boolean | Phòng có trống hay không |

**Các trường Booking trong Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `id` | integer | ID booking |
| `bookingReference` | string | Mã tham chiếu booking |
| `checkInDate` | string | Ngày check-in (YYYY-MM-DD) |
| `checkOutDate` | string | Ngày check-out (YYYY-MM-DD) |
| `bookingStatus` | string | Trạng thái booking |
| `customerName` | string | Tên khách hàng |
| `numAdults` | integer | Số người lớn |
| `numChildren` | integer | Số trẻ em |

**Lưu ý**:
- Chỉ trả về các phòng có `status = 'available'`
- Chỉ trả về booking có trạng thái: `confirmed`, `checked_in`, `pending`
- Booking được coi là overlap nếu `check_in_date <= endDate AND check_out_date > startDate`

---

### 7.5. API Loại phòng (Room Types)

Quản lý thông tin loại/hạng phòng.

#### 7.5.1. Danh sách Loại phòng

**Endpoint**: `GET /api/v1/room-types`

**Tham số Query**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `page` | integer | Không | Số trang |
| `limit` | integer | Không | Số item mỗi trang |
| `search` | string | Không | Tìm trong roomTypeCode, roomTypeName |
| `ebotHotelId` | integer | Không | Lọc theo ID khách sạn |
| `roomTypeCode` | string | Không | Lọc theo mã loại phòng |
| `status` | string | Không | Lọc theo trạng thái |
| `sortBy` | string | Không | Trường sắp xếp |
| `sortOrder` | string | Không | Hướng sắp xếp |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "ebotHotelId": 1,
        "roomTypeCode": "DELUXE",
        "roomTypeName": "Phòng Deluxe",
        "roomTypeNameEn": "Deluxe Room",
        "roomTypeNameVi": "Phòng Deluxe",
        "description": "Phòng rộng rãi với view thành phố",
        "maxOccupancy": 3,
        "maxAdults": 2,
        "maxChildren": 1,
        "bedType": "king",
        "roomSize": 35,
        "roomSizeUnit": "sqm",
        "basePrice": "2000000.00",
        "currency": "VND",
        "status": "active",
        "amenities": ["wifi", "minibar", "tv", "safe"],
        "images": [
          {
            "url": "https://...",
            "caption": "Nội thất phòng"
          }
        ],
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-12-30T10:00:00.000Z"
      }
    ],
    "total": 10,
    "page": 1,
    "limit": 20
  }
}
```

**Các trường Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `id` | integer | ID loại phòng duy nhất |
| `ebotHotelId` | integer | ID khách sạn liên quan |
| `roomTypeCode` | string | Mã loại phòng duy nhất |
| `roomTypeName` | string | Tên loại phòng |
| `maxOccupancy` | integer | Tổng số khách tối đa |
| `maxAdults` | integer | Số người lớn tối đa |
| `maxChildren` | integer | Số trẻ em tối đa |
| `bedType` | string | Loại giường |
| `roomSize` | number | Diện tích phòng |
| `roomSizeUnit` | string | Đơn vị diện tích: `sqm`, `sqft` |
| `basePrice` | string | Giá cơ bản (chuỗi số thập phân) |
| `currency` | string | Mã tiền tệ |
| `status` | string | Trạng thái: `active`, `inactive` |
| `amenities` | array | Danh sách mã tiện nghi |
| `images` | array | Hình ảnh loại phòng |

---

#### 7.5.2. Lấy Loại phòng theo ID

**Endpoint**: `GET /api/v1/room-types/{id}`

---

#### 7.5.3. Tạo Loại phòng

**Endpoint**: `POST /api/v1/room-types`

**Request Body**:

```json
{
  "data": {
    "ebotHotelId": 1,
    "roomTypeCode": "SUITE",
    "roomTypeName": "Suite Điều Hành",
    "roomTypeNameEn": "Executive Suite",
    "roomTypeNameVi": "Phòng Suite Điều Hành",
    "description": "Suite sang trọng với phòng khách riêng",
    "maxOccupancy": 4,
    "maxAdults": 2,
    "maxChildren": 2,
    "bedType": "king",
    "roomSize": 65,
    "roomSizeUnit": "sqm",
    "basePrice": "5000000",
    "currency": "VND",
    "status": "active",
    "amenities": ["wifi", "minibar", "tv", "safe", "bathtub", "living_room"]
  }
}
```

**Các trường Request Body**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `ebotHotelId` | integer | **Có** | ID khách sạn. Phải tồn tại. |
| `roomTypeCode` | string | **Có** | Mã duy nhất. Tối đa 50 ký tự. |
| `roomTypeName` | string | **Có** | Tên loại phòng. Tối đa 100 ký tự. |
| `roomTypeNameEn` | string | Không | Tên tiếng Anh. |
| `roomTypeNameVi` | string | Không | Tên tiếng Việt. |
| `description` | string | Không | Mô tả. Tối đa 1000 ký tự. |
| `maxOccupancy` | integer | Không | Số khách tối đa. Tối thiểu: `1`. |
| `maxAdults` | integer | Không | Số người lớn tối đa. Tối thiểu: `1`. |
| `maxChildren` | integer | Không | Số trẻ em tối đa. Tối thiểu: `0`. |
| `bedType` | string | Không | Loại giường. Giá trị: `single`, `double`, `twin`, `queen`, `king`. |
| `roomSize` | number | Không | Diện tích phòng. |
| `roomSizeUnit` | string | Không | Giá trị: `sqm`, `sqft`. Mặc định: `sqm`. |
| `basePrice` | string | **Có** | Giá cơ bản. Chuỗi số thập phân. Tối thiểu: `0`. |
| `currency` | string | Không | Tiền tệ. Mặc định: `VND`. |
| `status` | string | Không | Trạng thái. Mặc định: `active`. |
| `amenities` | array | Không | Mảng các chuỗi tiện nghi. |

---

#### 7.5.4. Cập nhật Loại phòng

**Endpoint**: `PUT /api/v1/room-types/{id}`

---

#### 7.5.5. Xóa Loại phòng

**Endpoint**: `DELETE /api/v1/room-types/{id}`

---

#### 7.5.6. Quản lý Hình ảnh Loại phòng (Room Type Images)

API quản lý hình ảnh cho từng loại phòng. Hỗ trợ thêm, sửa, xóa, sắp xếp thứ tự và đặt ảnh chính.

##### 7.5.6.1. Danh sách Hình ảnh

**Endpoint**: `GET /api/v1/room-types/{roomTypeId}/images`

**Response**: `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "ebotRoomTypeId": 5,
      "url": "https://storage.ebot.vn/rooms/deluxe-01.jpg",
      "title": "Phòng Deluxe - Góc nhìn chính",
      "isPrimary": true,
      "sortOrder": 0,
      "source": "manual",
      "metadata": {
        "width": 1920,
        "height": 1080,
        "format": "jpg"
      },
      "createdAt": "2024-12-30T10:00:00.000Z",
      "updatedAt": "2024-12-30T10:00:00.000Z"
    },
    {
      "id": 2,
      "ebotRoomTypeId": 5,
      "url": "https://storage.ebot.vn/rooms/deluxe-02.jpg",
      "title": "Phòng tắm",
      "isPrimary": false,
      "sortOrder": 1,
      "source": "pms_sync",
      "metadata": null,
      "createdAt": "2024-12-30T10:05:00.000Z",
      "updatedAt": "2024-12-30T10:05:00.000Z"
    }
  ]
}
```

**Các trường Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `id` | integer | ID hình ảnh duy nhất |
| `ebotRoomTypeId` | integer | ID loại phòng liên quan |
| `url` | string | URL đầy đủ của hình ảnh |
| `title` | string | Tiêu đề/mô tả hình ảnh |
| `isPrimary` | boolean | Có phải ảnh chính không |
| `sortOrder` | integer | Thứ tự hiển thị (0 = đầu tiên) |
| `source` | string | Nguồn: `manual`, `pms_sync`, `upload` |
| `metadata` | object | Thông tin bổ sung (kích thước, định dạng, ...) |

---

##### 7.5.6.2. Lấy Chi tiết Hình ảnh

**Endpoint**: `GET /api/v1/room-types/{roomTypeId}/images/{id}`

**Response**: `200 OK` - Trả về object hình ảnh đơn lẻ.

---

##### 7.5.6.3. Thêm Hình ảnh

**Endpoint**: `POST /api/v1/room-types/{roomTypeId}/images`

**Request Body**:

```json
{
  "data": {
    "url": "https://storage.ebot.vn/rooms/suite-01.jpg",
    "title": "Suite - Phòng khách",
    "isPrimary": false,
    "sortOrder": 2,
    "source": "manual",
    "metadata": {
      "width": 1920,
      "height": 1080
    }
  }
}
```

**Các trường Request Body**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `url` | string | **Có** | URL hình ảnh hợp lệ. Phải unique trong loại phòng. |
| `title` | string | Không | Tiêu đề hình ảnh. Tối đa 255 ký tự. |
| `isPrimary` | boolean | Không | Đặt làm ảnh chính. Mặc định: `false`. |
| `sortOrder` | integer | Không | Thứ tự hiển thị. Mặc định: cuối danh sách. |
| `source` | string | Không | Nguồn hình ảnh. Tối đa 50 ký tự. |
| `metadata` | object | Không | Thông tin bổ sung (JSON object). |

**Response**: `201 Created`

**Lưu ý**: Nếu `isPrimary: true`, tất cả các ảnh khác của loại phòng này sẽ được đặt `isPrimary: false`.

---

##### 7.5.6.4. Thêm Nhiều Hình ảnh (Bulk)

**Endpoint**: `POST /api/v1/room-types/{roomTypeId}/images/bulk`

**Request Body**:

```json
{
  "data": {
    "images": [
      {
        "url": "https://storage.ebot.vn/rooms/room-01.jpg",
        "title": "Góc nhìn 1",
        "isPrimary": true
      },
      {
        "url": "https://storage.ebot.vn/rooms/room-02.jpg",
        "title": "Góc nhìn 2"
      },
      {
        "url": "https://storage.ebot.vn/rooms/room-03.jpg",
        "title": "Phòng tắm"
      }
    ]
  }
}
```

**Response**: `201 Created` - Trả về danh sách tất cả hình ảnh sau khi thêm.

---

##### 7.5.6.5. Cập nhật Hình ảnh

**Endpoint**: `PUT /api/v1/room-types/{roomTypeId}/images/{id}`

**Request Body**:

```json
{
  "data": {
    "title": "Tiêu đề mới",
    "isPrimary": true,
    "sortOrder": 0
  }
}
```

**Response**: `200 OK`

---

##### 7.5.6.6. Đặt Ảnh Chính

**Endpoint**: `PATCH /api/v1/room-types/{roomTypeId}/images/{id}/primary`

Đặt hình ảnh được chỉ định làm ảnh chính. Các ảnh khác tự động được đặt `isPrimary: false`.

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "id": 3,
    "ebotRoomTypeId": 5,
    "url": "https://storage.ebot.vn/rooms/deluxe-03.jpg",
    "title": "Ảnh chính mới",
    "isPrimary": true,
    "sortOrder": 2,
    "source": "manual",
    "metadata": null,
    "createdAt": "2024-12-30T10:00:00.000Z",
    "updatedAt": "2024-12-31T15:00:00.000Z"
  }
}
```

---

##### 7.5.6.7. Sắp xếp lại Thứ tự Hình ảnh

**Endpoint**: `PUT /api/v1/room-types/{roomTypeId}/images/reorder`

**Request Body**:

```json
{
  "data": {
    "images": [
      { "id": 3, "sortOrder": 0 },
      { "id": 1, "sortOrder": 1 },
      { "id": 2, "sortOrder": 2 }
    ]
  }
}
```

**Response**: `200 OK` - Trả về danh sách hình ảnh sau khi sắp xếp.

---

##### 7.5.6.8. Xóa Hình ảnh

**Endpoint**: `DELETE /api/v1/room-types/{roomTypeId}/images/{id}`

**Response**: `204 No Content`

---

##### 7.5.6.9. Xóa Tất cả Hình ảnh

**Endpoint**: `DELETE /api/v1/room-types/{roomTypeId}/images`

Xóa tất cả hình ảnh của loại phòng.

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "deletedCount": 5
  }
}
```

---

### 7.6. API Dịch vụ (Services)

Quản lý dịch vụ khách sạn (spa, nhà hàng, giặt ủi, v.v.).

#### 7.6.1. Danh sách Dịch vụ

**Endpoint**: `GET /api/v1/services`

**Tham số Query**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `page` | integer | Không | Số trang |
| `limit` | integer | Không | Số item mỗi trang |
| `search` | string | Không | Tìm trong serviceCode, serviceName |
| `ebotHotelId` | integer | Không | Lọc theo ID khách sạn |
| `serviceCode` | string | Không | Lọc theo mã dịch vụ |
| `serviceName` | string | Không | Lọc theo tên dịch vụ |
| `serviceCategory` | string | Không | Lọc theo danh mục |
| `isActive` | boolean | Không | Lọc theo trạng thái hoạt động |
| `sortBy` | string | Không | Trường sắp xếp |
| `sortOrder` | string | Không | Hướng sắp xếp |

**Danh mục Dịch vụ**:

| Giá trị | Mô tả |
|---------|-------|
| `spa` | Spa & chăm sóc sức khỏe |
| `restaurant` | Ẩm thực & đồ uống |
| `laundry` | Dịch vụ giặt ủi |
| `transport` | Vận chuyển |
| `tour` | Tour & hoạt động |
| `other` | Dịch vụ khác |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "ebotHotelId": 1,
        "serviceCode": "SPA_60",
        "serviceName": "Spa 60 phút",
        "serviceNameEn": "Spa 60 minutes",
        "serviceNameVi": "Spa 60 phút",
        "serviceCategory": "spa",
        "description": "Massage toàn thân 60 phút",
        "basePrice": "500000.00",
        "currency": "VND",
        "taxRate": "10.00",
        "unit": "session",
        "pricingMode": "fixed",
        "isActive": true,
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-12-30T10:00:00.000Z"
      }
    ],
    "total": 30,
    "page": 1,
    "limit": 20
  }
}
```

---

#### 7.6.2. Lấy Dịch vụ theo ID

**Endpoint**: `GET /api/v1/services/{id}`

---

#### 7.6.3. Tạo Dịch vụ

**Endpoint**: `POST /api/v1/services`

**Request Body**:

```json
{
  "data": {
    "ebotHotelId": 1,
    "serviceCode": "SPA_90",
    "serviceName": "Spa 90 phút",
    "serviceNameEn": "Spa 90 minutes",
    "serviceNameVi": "Spa 90 phút",
    "serviceCategory": "spa",
    "description": "Massage toàn thân với đá nóng 90 phút",
    "basePrice": "750000",
    "currency": "VND",
    "taxRate": "10",
    "unit": "session",
    "pricingMode": "fixed",
    "isActive": true
  }
}
```

**Các trường Request Body**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `ebotHotelId` | integer | **Có** | ID khách sạn. Phải tồn tại. |
| `serviceCode` | string | **Có** | Mã duy nhất trong khách sạn. Tối đa 50 ký tự. |
| `serviceName` | string | **Có** | Tên dịch vụ. Tối đa 200 ký tự. |
| `serviceNameEn` | string | Không | Tên tiếng Anh. |
| `serviceNameVi` | string | Không | Tên tiếng Việt. |
| `serviceCategory` | string | Không | Danh mục. Xem danh mục ở trên. |
| `description` | string | Không | Mô tả. Tối đa 1000 ký tự. |
| `basePrice` | string | **Có** | Giá cơ bản. Chuỗi số thập phân. |
| `currency` | string | Không | Tiền tệ. Mặc định: `VND`. |
| `taxRate` | string | Không | Thuế suất %. Chuỗi số thập phân. Mặc định: `0`. |
| `unit` | string | Không | Đơn vị tính giá. Giá trị: `session`, `hour`, `day`, `piece`, `person`. |
| `pricingMode` | string | Không | Chế độ tính giá. Giá trị: `fixed`, `per_unit`, `per_person`. |
| `isActive` | boolean | Không | Trạng thái hoạt động. Mặc định: `true`. |

---

#### 7.6.4. Cập nhật Dịch vụ

**Endpoint**: `PUT /api/v1/services/{id}`

---

#### 7.6.5. Xóa Dịch vụ

**Endpoint**: `DELETE /api/v1/services/{id}`

---

### 7.7. API Câu hỏi thường gặp (FAQs)

Quản lý các câu hỏi thường gặp (sử dụng table `ebot_faqs`).

#### 7.7.1. Danh sách FAQ

**Endpoint**: `GET /api/v1/faqs`

**Tham số Query**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `page` | integer | Không | Số trang. Mặc định: `1` |
| `limit` | integer | Không | Số item mỗi trang. Mặc định: `20` |
| `search` | string | Không | Tìm trong question, answer, keyword_search |
| `ebotHotelId` | integer | Không | Lọc theo ID khách sạn (hotel_id) |
| `langId` | integer | Không | Lọc theo ID ngôn ngữ (id_lang) |
| `isActive` | boolean | Không | Lọc theo trạng thái hoạt động |
| `question` | string | Không | Tìm kiếm trong câu hỏi |
| `sortBy` | string | Không | Trường sắp xếp: `id`, `question`, `dateAdd`, `dateUpd`. Mặc định: `id` |
| `sortOrder` | string | Không | Hướng sắp xếp: `asc`, `desc`. Mặc định: `desc` |

**Ví dụ Request**:

```bash
# Lấy FAQs theo khách sạn và ngôn ngữ
GET /api/v1/faqs?ebotHotelId=6&langId=1&page=1&limit=20

# Tìm kiếm FAQs
GET /api/v1/faqs?search=check-in&isActive=true
```

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "hotelId": 6,
        "question": "Giờ check-in là mấy giờ?",
        "answer": "Giờ check-in tiêu chuẩn là 14:00. Check-in sớm có sẵn theo yêu cầu tùy thuộc vào tình trạng phòng.",
        "keywordSearch": "check-in giờ đến sớm nhận phòng",
        "langId": 1,
        "active": true,
        "dateAdd": "2024-01-01T00:00:00.000Z",
        "dateUpd": "2024-12-30T10:00:00.000Z"
      }
    ],
    "total": 50,
    "page": 1,
    "limit": 20
  }
}
```

**Các trường Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `id` | integer | ID FAQ duy nhất (id_fqa trong DB) |
| `hotelId` | integer | ID khách sạn. Null = FAQ toàn cầu |
| `question` | string | Nội dung câu hỏi. Tối đa 765 ký tự |
| `answer` | string | Nội dung câu trả lời |
| `keywordSearch` | string | Từ khóa tìm kiếm. Tối đa 1500 ký tự |
| `langId` | integer | ID ngôn ngữ |
| `active` | boolean | Trạng thái hoạt động |
| `dateAdd` | datetime | Thời điểm tạo |
| `dateUpd` | datetime | Thời điểm cập nhật |

---

#### 7.7.2. Lấy FAQ theo ID

**Endpoint**: `GET /api/v1/faqs/{id}`

---

#### 7.7.3. Tạo FAQ

**Endpoint**: `POST /api/v1/faqs`

**Request Body**:

```json
{
  "data": {
    "hotelId": 6,
    "question": "Giờ check-in là mấy giờ?",
    "answer": "Giờ check-in tiêu chuẩn là 14:00. Check-in sớm có sẵn theo yêu cầu.",
    "langId": 1,
    "active": true,
    "keywordSearch": "check-in giờ đến sớm nhận phòng"
  }
}
```

**Các trường Request Body**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `hotelId` | integer | Không | ID khách sạn. Null = FAQ toàn cầu. |
| `question` | string | Không | Nội dung câu hỏi. Tối đa 765 ký tự. |
| `answer` | string | Không | Nội dung câu trả lời. |
| `langId` | integer | Không | ID ngôn ngữ. Tối thiểu: `1`. |
| `active` | boolean | Không | Trạng thái hoạt động. Mặc định: `true`. |
| `keywordSearch` | string | Không | Từ khóa tìm kiếm. Tối đa 1500 ký tự. |

**Response**: `201 Created`

---

#### 7.7.4. Cập nhật FAQ

**Endpoint**: `PUT /api/v1/faqs/{id}` hoặc `PATCH /api/v1/faqs/{id}`

**Request Body**: Giống như Tạo FAQ (tất cả các trường đều optional).

```json
{
  "data": {
    "question": "Giờ check-in và check-out là mấy giờ?",
    "answer": "Check-in: 14:00, Check-out: 12:00",
    "active": true
  }
}
```

**Response**: `200 OK`

---

#### 7.7.5. Xóa FAQ

**Endpoint**: `DELETE /api/v1/faqs/{id}`

**Response**: `204 No Content`

---

### 7.8. API Quản lý OA Channel (Admin)

Quản lý OA Channels và mapping với Hotels cho Admin / HO Desk.

> **Lưu ý**: Đây là Admin API, base path khác với public API.
> - **Base Path**: `/admin/api/v1/oa`
> - **Đối tượng**: Admin, HO Desk, Super Admin

#### 7.8.1. Tổng quan

**OA Channel** là kênh giao tiếp với khách hàng qua các nền tảng messaging (Zalo OA, Facebook Page, Telegram Bot, v.v.). Mỗi OA có thể phục vụ nhiều hotel, và mỗi hotel có thể thuộc nhiều OA.

**Business Rules**:
- 1 OA chỉ có 1 **default hotel** (khách sạn mặc định)
- Không cho attach hotel trùng trong cùng 1 OA
- Không cho detach default hotel nếu còn hotel khác (phải set default mới trước)
- Không xóa OA nếu còn hotel mapping
- Chỉ attach hotel có status = `active`

**Platforms hỗ trợ**:

| Platform | Giá trị | Mô tả |
|----------|---------|-------|
| Zalo | `zalo` | Zalo Official Account |
| Facebook | `facebook` | Facebook Messenger / Page |
| Telegram | `telegram` | Telegram Bot |
| WhatsApp | `whatsapp` | WhatsApp Business |
| LINE | `line` | LINE Official Account |
| Webchat | `webchat` | Webchat widget trên website |

---

#### 7.8.2. Danh sách OA Channels

Lấy danh sách OA Channels có phân trang.

**Endpoint**: `GET /admin/api/v1/oa/channels`

**Tham số Query**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `page` | integer | Không | Số trang. Mặc định: `1` |
| `limit` | integer | Không | Số item mỗi trang. Mặc định: `20`, Tối đa: `100` |
| `search` | string | Không | Tìm trong oaId hoặc oaName |
| `oaId` | string | Không | Lọc theo OA ID |
| `oaName` | string | Không | Lọc theo tên OA |
| `platform` | string | Không | Lọc theo platform: `zalo`, `facebook`, `telegram`, `whatsapp`, `line`, `webchat` |
| `isActive` | boolean | Không | Lọc theo trạng thái active |
| `sortBy` | string | Không | Trường sắp xếp. Mặc định: `createdAt` |
| `sortOrder` | string | Không | Hướng sắp xếp: `asc`, `desc`. Mặc định: `desc` |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "oaId": "zalo_oa_123",
        "oaName": "Zalo OA Grand Group",
        "platform": "zalo",
        "isActive": true,
        "hotelsCount": 3,
        "lastSyncedAt": "2024-12-31T10:00:00.000Z",
        "createdAt": "2024-12-30T10:00:00.000Z",
        "updatedAt": "2024-12-31T10:00:00.000Z"
      }
    ],
    "total": 10,
    "page": 1,
    "limit": 20
  }
}
```

**Các trường Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `id` | integer | ID OA Channel duy nhất |
| `oaId` | string | Mã OA trên nền tảng (VD: Zalo OA ID) |
| `oaName` | string | Tên hiển thị của OA |
| `platform` | string | Nền tảng: `zalo`, `facebook`, `telegram`, v.v. |
| `isActive` | boolean | Trạng thái hoạt động |
| `hotelsCount` | integer | Số hotel đang gắn với OA |
| `lastSyncedAt` | string | Thời điểm sync cuối cùng |
| `createdAt` | string | Thời điểm tạo |
| `updatedAt` | string | Thời điểm cập nhật |

---

#### 7.8.3. Chi tiết OA Channel

Lấy thông tin chi tiết OA Channel bao gồm danh sách hotels.

**Endpoint**: `GET /admin/api/v1/oa/channels/{id}`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID OA Channel |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "id": 1,
    "oaId": "zalo_oa_123",
    "oaName": "Zalo OA Grand Group",
    "platform": "zalo",
    "isActive": true,
    "hotelsCount": 3,
    "lastSyncedAt": "2024-12-31T10:00:00.000Z",
    "createdAt": "2024-12-30T10:00:00.000Z",
    "updatedAt": "2024-12-31T10:00:00.000Z",
    "configJson": {
      "welcomeMessage": "Xin chào! Tôi là trợ lý ảo..."
    },
    "hotels": [
      {
        "hotelId": 1,
        "hotelName": "Grand Hotel Saigon",
        "hotelCode": "GHS001",
        "city": "Ho Chi Minh",
        "status": "active",
        "isDefault": true,
        "displayOrder": 0,
        "hotelAlias": "Grand Saigon"
      },
      {
        "hotelId": 2,
        "hotelName": "Grand Hotel Hanoi",
        "hotelCode": "GHH001",
        "city": "Hanoi",
        "status": "active",
        "isDefault": false,
        "displayOrder": 1,
        "hotelAlias": null
      }
    ]
  }
}
```

**Các trường bổ sung**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `configJson` | object | Cấu hình tùy chỉnh của OA |
| `hotels` | array | Danh sách hotels đang gắn với OA |
| `hotels[].hotelId` | integer | ID hotel |
| `hotels[].hotelName` | string | Tên hotel |
| `hotels[].hotelCode` | string | Mã hotel |
| `hotels[].city` | string | Thành phố |
| `hotels[].status` | string | Trạng thái hotel |
| `hotels[].isDefault` | boolean | Có phải hotel mặc định không |
| `hotels[].displayOrder` | integer | Thứ tự hiển thị |
| `hotels[].hotelAlias` | string | Tên gọi tắt trong OA |

---

#### 7.8.4. Tạo OA Channel

Tạo OA Channel mới.

**Endpoint**: `POST /admin/api/v1/oa/channels`

**Request Body**:

```json
{
  "data": {
    "oaId": "zalo_oa_456",
    "oaName": "Zalo OA Central Hotels",
    "platform": "zalo",
    "isActive": true,
    "configJson": {
      "welcomeMessage": "Xin chào!"
    }
  }
}
```

**Các trường Request**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `data.oaId` | string | **Có** | Mã OA (unique). Tối đa 100 ký tự |
| `data.oaName` | string | **Có** | Tên OA. Tối đa 255 ký tự |
| `data.platform` | string | **Có** | Platform: `zalo`, `facebook`, `telegram`, `whatsapp`, `line`, `webchat` |
| `data.isActive` | boolean | Không | Trạng thái. Mặc định: `true` |
| `data.configJson` | object | Không | Cấu hình tùy chỉnh |

**Validation**:
- `oaId` phải unique trong hệ thống
- `platform` phải là giá trị hợp lệ

**Response**: `201 Created`

```json
{
  "success": true,
  "data": {
    "id": 2,
    "oaId": "zalo_oa_456",
    "oaName": "Zalo OA Central Hotels",
    "platform": "zalo",
    "isActive": true,
    "hotelsCount": 0,
    "hotels": [],
    "createdAt": "2024-12-31T12:00:00.000Z",
    "updatedAt": "2024-12-31T12:00:00.000Z"
  }
}
```

---

#### 7.8.5. Cập nhật OA Channel

Cập nhật thông tin OA Channel.

**Endpoint**: `PUT /admin/api/v1/oa/channels/{id}`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID OA Channel |

**Request Body**:

```json
{
  "data": {
    "oaName": "Zalo OA Central Hotels Updated",
    "platform": "zalo",
    "isActive": true,
    "configJson": {
      "welcomeMessage": "Xin chào! Cập nhật mới."
    }
  }
}
```

**Các trường Request**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `data.oaName` | string | Không | Tên OA mới |
| `data.platform` | string | Không | Platform mới |
| `data.isActive` | boolean | Không | Trạng thái mới |
| `data.configJson` | object | Không | Cấu hình mới |

> **Lưu ý**: Không thể thay đổi `oaId` sau khi tạo.

**Response**: `200 OK` (Trả về OA Channel detail)

---

#### 7.8.6. Bật/Tắt OA Channel

Enable hoặc disable OA Channel.

**Endpoint**: `PATCH /admin/api/v1/oa/channels/{id}/status`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID OA Channel |

**Request Body**:

```json
{
  "isActive": false
}
```

**Response**: `200 OK` (Trả về OA Channel detail)

---

#### 7.8.7. Xóa OA Channel

Xóa OA Channel.

**Endpoint**: `DELETE /admin/api/v1/oa/channels/{id}`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID OA Channel |

**Business Rule**: Không thể xóa OA nếu còn hotel mapping. Phải detach tất cả hotels trước.

**Response**: `204 No Content`

**Lỗi có thể xảy ra**:

| HTTP Status | Mã lỗi | Mô tả |
|-------------|--------|-------|
| 422 | `OA_CHANNEL_HAS_MAPPINGS` | OA còn hotel mappings, không thể xóa |

---

#### 7.8.8. Gắn Hotel vào OA

Gắn (attach) một hotel vào OA Channel.

**Endpoint**: `POST /admin/api/v1/oa/channels/{oaId}/hotels`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `oaId` | integer | **Có** | ID OA Channel |

**Request Body**:

```json
{
  "data": {
    "hotelId": 5,
    "isDefault": false,
    "displayOrder": 2,
    "hotelAlias": "Grand Da Nang"
  }
}
```

**Các trường Request**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `data.hotelId` | integer | **Có** | ID hotel cần gắn |
| `data.isDefault` | boolean | Không | Đặt làm hotel mặc định. Mặc định: `false` |
| `data.displayOrder` | integer | Không | Thứ tự hiển thị. Mặc định: `0` |
| `data.hotelAlias` | string | Không | Tên gọi tắt trong OA. Tối đa 100 ký tự |

**Business Rules**:
- Hotel phải tồn tại và có status = `active`
- Không thể attach cùng hotel 2 lần vào 1 OA
- Nếu `isDefault = true`, các hotel khác sẽ bị reset `isDefault = false`

**Response**: `201 Created`

```json
{
  "success": true,
  "data": {
    "hotelId": 5,
    "hotelName": "Grand Hotel Da Nang",
    "hotelCode": "GHD001",
    "city": "Da Nang",
    "status": "active",
    "isDefault": false,
    "displayOrder": 2,
    "hotelAlias": "Grand Da Nang"
  }
}
```

**Lỗi có thể xảy ra**:

| HTTP Status | Mã lỗi | Mô tả |
|-------------|--------|-------|
| 404 | `HOTEL_NOT_FOUND` | Hotel không tồn tại |
| 409 | `HOTELOAMAPPING_DUPLICATE` | Hotel đã được gắn với OA này |
| 422 | `HOTEL_NOT_ACTIVE` | Hotel không ở trạng thái active |

---

#### 7.8.9. Gỡ Hotel khỏi OA

Gỡ (detach) một hotel khỏi OA Channel.

**Endpoint**: `DELETE /admin/api/v1/oa/channels/{oaId}/hotels/{hotelId}`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `oaId` | integer | **Có** | ID OA Channel |
| `hotelId` | integer | **Có** | ID Hotel cần gỡ |

**Business Rule**: Không thể gỡ default hotel nếu còn hotel khác. Phải set default hotel mới trước, hoặc gỡ hết các hotel khác trước.

**Response**: `204 No Content`

**Lỗi có thể xảy ra**:

| HTTP Status | Mã lỗi | Mô tả |
|-------------|--------|-------|
| 404 | `HOTELOAMAPPING_NOT_FOUND` | Mapping không tồn tại |
| 422 | `CANNOT_DETACH_DEFAULT_HOTEL` | Không thể gỡ default hotel khi còn hotel khác |

---

#### 7.8.10. Đặt Default Hotel

Đặt một hotel làm default (khách sạn mặc định) cho OA Channel.

**Endpoint**: `PATCH /admin/api/v1/oa/channels/{oaId}/hotels/{hotelId}/primary`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `oaId` | integer | **Có** | ID OA Channel |
| `hotelId` | integer | **Có** | ID Hotel cần đặt làm default |

**Logic**:
1. Reset `is_default = false` cho tất cả hotels trong OA
2. Set `is_default = true` cho hotel được chỉ định

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "hotelId": 5,
    "hotelName": "Grand Hotel Da Nang",
    "hotelCode": "GHD001",
    "city": "Da Nang",
    "status": "active",
    "isDefault": true,
    "displayOrder": 2,
    "hotelAlias": "Grand Da Nang"
  }
}
```

---

#### 7.8.11. Cập nhật Hotel Mapping

Cập nhật thông tin mapping giữa OA và Hotel.

**Endpoint**: `PATCH /admin/api/v1/oa/channels/{oaId}/hotels/{hotelId}`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `oaId` | integer | **Có** | ID OA Channel |
| `hotelId` | integer | **Có** | ID Hotel |

**Request Body**:

```json
{
  "isDefault": true,
  "displayOrder": 0,
  "hotelAlias": "Grand Saigon Main",
  "isActive": true
}
```

**Các trường Request**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `isDefault` | boolean | Không | Đặt làm default hotel |
| `displayOrder` | integer | Không | Thứ tự hiển thị |
| `hotelAlias` | string | Không | Tên gọi tắt |
| `isActive` | boolean | Không | Trạng thái mapping |

**Response**: `200 OK` (Trả về hotel mapping info)

---

#### 7.8.12. Danh sách Hotels theo OA

Lấy danh sách tất cả hotels đang gắn với một OA Channel.

**Endpoint**: `GET /admin/api/v1/oa/channels/{oaId}/hotels`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `oaId` | integer | **Có** | ID OA Channel |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "hotelId": 1,
      "hotelName": "Grand Hotel Saigon",
      "hotelCode": "GHS001",
      "city": "Ho Chi Minh",
      "status": "active",
      "isDefault": true,
      "displayOrder": 0,
      "hotelAlias": "Grand Saigon"
    },
    {
      "hotelId": 2,
      "hotelName": "Grand Hotel Hanoi",
      "hotelCode": "GHH001",
      "city": "Hanoi",
      "status": "active",
      "isDefault": false,
      "displayOrder": 1,
      "hotelAlias": null
    }
  ]
}
```

---

#### 7.8.13. Danh sách OA theo Hotel

Lấy danh sách tất cả OA Channels mà một hotel thuộc về.

**Endpoint**: `GET /admin/api/v1/oa/hotels/{hotelId}/channels`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `hotelId` | integer | **Có** | ID Hotel |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "oaChannelId": 1,
      "oaId": "zalo_oa_123",
      "oaName": "Zalo OA Grand Group",
      "platform": "zalo",
      "isDefault": true,
      "displayOrder": 0,
      "hotelAlias": "Grand Saigon",
      "isActive": true
    },
    {
      "oaChannelId": 3,
      "oaId": "fb_page_456",
      "oaName": "Facebook Page Grand Hotels",
      "platform": "facebook",
      "isDefault": false,
      "displayOrder": 1,
      "hotelAlias": null,
      "isActive": true
    }
  ]
}
```

**Các trường Response**:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `oaChannelId` | integer | ID OA Channel |
| `oaId` | string | Mã OA trên nền tảng |
| `oaName` | string | Tên OA |
| `platform` | string | Nền tảng |
| `isDefault` | boolean | Hotel này có phải default của OA không |
| `displayOrder` | integer | Thứ tự hiển thị trong OA |
| `hotelAlias` | string | Tên gọi tắt của hotel trong OA |
| `isActive` | boolean | Trạng thái mapping |

---

#### 7.8.14. Tổng hợp API OA Channel

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/admin/api/v1/oa/channels` | Danh sách OA Channels |
| GET | `/admin/api/v1/oa/channels/{id}` | Chi tiết OA Channel |
| POST | `/admin/api/v1/oa/channels` | Tạo OA Channel |
| PUT | `/admin/api/v1/oa/channels/{id}` | Cập nhật OA Channel |
| PATCH | `/admin/api/v1/oa/channels/{id}` | Cập nhật một phần |
| PATCH | `/admin/api/v1/oa/channels/{id}/status` | Bật/Tắt OA |
| DELETE | `/admin/api/v1/oa/channels/{id}` | Xóa OA Channel |
| GET | `/admin/api/v1/oa/channels/{oaId}/hotels` | Danh sách hotels theo OA |
| POST | `/admin/api/v1/oa/channels/{oaId}/hotels` | Gắn hotel vào OA |
| PATCH | `/admin/api/v1/oa/channels/{oaId}/hotels/{hotelId}` | Cập nhật mapping |
| PATCH | `/admin/api/v1/oa/channels/{oaId}/hotels/{hotelId}/primary` | Đặt default hotel |
| DELETE | `/admin/api/v1/oa/channels/{oaId}/hotels/{hotelId}` | Gỡ hotel khỏi OA |
| GET | `/admin/api/v1/oa/hotels/{hotelId}/channels` | Danh sách OA theo hotel |

---

### 7.9. API Quản lý PMS (Admin)

Module quản lý hệ thống PMS (Property Management System) và cấu hình kết nối PMS cho từng khách sạn.

**Base Path**: `/api/v1/admin/pms`

#### 7.9.1. Tổng quan

PMS Module cung cấp 2 nhóm API chính:

1. **PMS Systems**: Quản lý các hệ thống PMS (OnePMS, QloApps, Opera, Mews, Cloudbeds, ...)
2. **Hotel PMS Config**: Quản lý cấu hình kết nối PMS cho từng khách sạn

**Các nền tảng PMS được hỗ trợ**:

| Mã PMS | Tên PMS | Adapter Class |
|--------|---------|---------------|
| `onepms` | OnePMS | `OnePmsAdapter` |
| `qloapp` | QloApps | `QloAppAdapter` |
| `opera` | Oracle Opera | `OperaAdapter` |
| `mews` | Mews | `MewsAdapter` |
| `cloudbeds` | Cloudbeds | `CloudbedsAdapter` |

---

#### 7.9.2. PMS Systems - Danh sách hệ thống PMS

**Endpoint**: `GET /api/v1/admin/pms/systems`

**Tham số Query**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `page` | integer | Không | Số trang. Mặc định: `1` |
| `limit` | integer | Không | Số item mỗi trang. Mặc định: `20` |
| `pmsCode` | string | Không | Tìm theo mã PMS (chứa) |
| `pmsName` | string | Không | Tìm theo tên PMS (chứa) |
| `isActive` | boolean | Không | Lọc theo trạng thái |

**Ví dụ Request**:

```bash
GET /api/v1/admin/pms/systems?isActive=true
```

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "pmsCode": "onepms",
        "pmsName": "OnePMS",
        "pmsVersion": "3.0",
        "adapterClass": "OnePmsAdapter",
        "isActive": true,
        "hotelsCount": 5,
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-12-31T10:00:00.000Z"
      },
      {
        "id": 2,
        "pmsCode": "qloapp",
        "pmsName": "QloApps",
        "pmsVersion": "1.6",
        "adapterClass": "QloAppAdapter",
        "isActive": true,
        "hotelsCount": 3,
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-12-31T10:00:00.000Z"
      }
    ],
    "total": 2,
    "page": 1,
    "limit": 20
  }
}
```

---

#### 7.9.3. PMS Systems - Chi tiết hệ thống PMS

**Endpoint**: `GET /api/v1/admin/pms/systems/{id}`

**Tham số Path**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `id` | integer | **Có** | ID hệ thống PMS |

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "id": 1,
    "pmsCode": "onepms",
    "pmsName": "OnePMS",
    "pmsVersion": "3.0",
    "adapterClass": "OnePmsAdapter",
    "isActive": true,
    "hotelsCount": 2,
    "hotels": [
      {
        "hotelId": 1,
        "hotelCode": "HTL001",
        "hotelName": "Grand Hotel Saigon",
        "city": "Ho Chi Minh",
        "status": "active",
        "pmsHotelId": "hotel_123",
        "syncEnabled": true,
        "lastSyncAt": "2024-12-31T08:00:00.000Z"
      },
      {
        "hotelId": 2,
        "hotelCode": "HTL002",
        "hotelName": "Central Hotel Hanoi",
        "city": "Ha Noi",
        "status": "active",
        "pmsHotelId": "hotel_456",
        "syncEnabled": true,
        "lastSyncAt": "2024-12-31T07:30:00.000Z"
      }
    ],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-12-31T10:00:00.000Z"
  }
}
```

---

#### 7.9.4. PMS Systems - Tạo hệ thống PMS mới

**Endpoint**: `POST /api/v1/admin/pms/systems`

**Request Body**:

```json
{
  "data": {
    "pmsCode": "cloudbeds",
    "pmsName": "Cloudbeds",
    "pmsVersion": "2.0",
    "adapterClass": "CloudbedsAdapter",
    "isActive": true
  }
}
```

**Các trường Request**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `data.pmsCode` | string | **Có** | Mã PMS duy nhất. Chỉ chữ thường, số, gạch dưới. 2-50 ký tự. |
| `data.pmsName` | string | **Có** | Tên hiển thị. 1-100 ký tự. |
| `data.pmsVersion` | string | Không | Phiên bản. Tối đa 20 ký tự. |
| `data.adapterClass` | string | **Có** | Tên class adapter. 1-100 ký tự. |
| `data.isActive` | boolean | Không | Trạng thái. Mặc định: `true`. |

**Response**: `201 Created`

---

#### 7.9.5. PMS Systems - Cập nhật hệ thống PMS

**Endpoint**: `PUT /api/v1/admin/pms/systems/{id}`

**Request Body**:

```json
{
  "data": {
    "pmsName": "Cloudbeds Pro",
    "pmsVersion": "2.1",
    "adapterClass": "CloudbedsProAdapter",
    "isActive": true
  }
}
```

> **Lưu ý**: Không thể thay đổi `pmsCode` sau khi tạo.

**Response**: `200 OK`

---

#### 7.9.6. PMS Systems - Bật/Tắt trạng thái

**Endpoint**: `PATCH /api/v1/admin/pms/systems/{id}/status`

**Request Body**:

```json
{
  "isActive": false
}
```

**Response**: `200 OK`

---

#### 7.9.7. PMS Systems - Xóa hệ thống PMS

**Endpoint**: `DELETE /api/v1/admin/pms/systems/{id}`

**Business Rule**: Không thể xóa PMS System nếu còn hotel đang sử dụng. Phải xóa tất cả cấu hình hotel trước.

**Response**: `204 No Content`

**Lỗi có thể xảy ra**:

| HTTP Status | Code | Mô tả |
|-------------|------|-------|
| `422` | `PMS_SYSTEM_HAS_HOTELS` | Không thể xóa PMS có hotel đang sử dụng |

---

#### 7.9.8. Hotel PMS Config - Danh sách cấu hình

**Endpoint**: `GET /api/v1/admin/pms/configs`

**Tham số Query**:

| Tham số | Kiểu | Bắt buộc | Mô tả |
|---------|------|----------|-------|
| `page` | integer | Không | Số trang. Mặc định: `1` |
| `limit` | integer | Không | Số item mỗi trang. Mặc định: `20` |
| `hotelId` | integer | Không | Lọc theo ID khách sạn |
| `pmsSystemId` | integer | Không | Lọc theo ID hệ thống PMS |
| `isActive` | boolean | Không | Lọc theo trạng thái |
| `syncEnabled` | boolean | Không | Lọc theo trạng thái sync |

**Ví dụ Request**:

```bash
GET /api/v1/admin/pms/configs?hotelId=1&isActive=true
```

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "hotelId": 1,
        "hotelCode": "HTL001",
        "hotelName": "Grand Hotel Saigon",
        "pmsSystemId": 1,
        "pmsCode": "onepms",
        "pmsName": "OnePMS",
        "pmsHotelId": "hotel_123",
        "apiEndpoint": "https://api.onepms.com/v1",
        "hasApiKey": true,
        "hasApiSecret": true,
        "hasCredentials": false,
        "isActive": true,
        "syncEnabled": true,
        "lastSyncAt": "2024-12-31T08:00:00.000Z",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-12-31T10:00:00.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 20
  }
}
```

> **Lưu ý bảo mật**: Các trường `apiKey`, `apiSecret`, `username`, `password` KHÔNG BAO GIỜ được trả về trong response. Chỉ có các flag `hasApiKey`, `hasApiSecret`, `hasCredentials` cho biết đã cấu hình hay chưa.

---

#### 7.9.9. Hotel PMS Config - Chi tiết cấu hình

**Endpoint**: `GET /api/v1/admin/pms/configs/{id}`

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "id": 1,
    "hotelId": 1,
    "hotelCode": "HTL001",
    "hotelName": "Grand Hotel Saigon",
    "pmsSystemId": 1,
    "pmsCode": "onepms",
    "pmsName": "OnePMS",
    "pmsHotelId": "hotel_123",
    "apiEndpoint": "https://api.onepms.com/v1",
    "hasApiKey": true,
    "hasApiSecret": true,
    "hasCredentials": false,
    "isActive": true,
    "syncEnabled": true,
    "lastSyncAt": "2024-12-31T08:00:00.000Z",
    "configJson": {
      "syncInterval": 300,
      "enableWebhook": true,
      "webhookUrl": "https://ebot.vn/webhooks/pms"
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-12-31T10:00:00.000Z"
  }
}
```

---

#### 7.9.10. Hotel PMS Config - Cấu hình theo khách sạn

**Endpoint**: `GET /api/v1/admin/pms/configs/hotel/{hotelId}`

Lấy tất cả cấu hình PMS của một khách sạn (một hotel có thể kết nối nhiều PMS).

**Response**: `200 OK` (Trả về mảng cấu hình)

---

#### 7.9.11. Hotel PMS Config - Tạo cấu hình mới

**Endpoint**: `POST /api/v1/admin/pms/configs`

**Request Body**:

```json
{
  "data": {
    "hotelId": 1,
    "pmsSystemId": 1,
    "pmsHotelId": "hotel_123",
    "apiEndpoint": "https://api.onepms.com/v1",
    "apiKey": "pk_live_xxx",
    "apiSecret": "sk_live_xxx",
    "username": null,
    "password": null,
    "configJson": {
      "syncInterval": 300,
      "enableWebhook": true
    },
    "isActive": true,
    "syncEnabled": true
  }
}
```

**Các trường Request**:

| Trường | Kiểu | Bắt buộc | Mô tả |
|--------|------|----------|-------|
| `data.hotelId` | integer | **Có** | ID khách sạn. Phải tồn tại. |
| `data.pmsSystemId` | integer | **Có** | ID hệ thống PMS. Phải tồn tại. |
| `data.pmsHotelId` | string | Không | ID hotel trong hệ thống PMS. Tối đa 100 ký tự. |
| `data.apiEndpoint` | string | **Có** | URL API endpoint của PMS. Phải là URL hợp lệ. |
| `data.apiKey` | string | Không | API Key. Tối đa 255 ký tự. |
| `data.apiSecret` | string | Không | API Secret. Tối đa 255 ký tự. |
| `data.username` | string | Không | Username (nếu dùng Basic Auth). Tối đa 100 ký tự. |
| `data.password` | string | Không | Password (nếu dùng Basic Auth). Tối đa 255 ký tự. |
| `data.configJson` | object | Không | Cấu hình bổ sung dạng JSON. |
| `data.isActive` | boolean | Không | Trạng thái. Mặc định: `true`. |
| `data.syncEnabled` | boolean | Không | Bật sync. Mặc định: `true`. |

**Business Rule**: Mỗi cặp `hotelId + pmsSystemId` phải duy nhất. Không thể tạo duplicate.

**Response**: `201 Created`

**Lỗi có thể xảy ra**:

| HTTP Status | Code | Mô tả |
|-------------|------|-------|
| `404` | `HOTEL_NOT_FOUND` | Khách sạn không tồn tại |
| `404` | `PMSSYSTEM_NOT_FOUND` | Hệ thống PMS không tồn tại |
| `409` | `HOTELPMSCONFIG_DUPLICATE` | Cấu hình đã tồn tại |

---

#### 7.9.12. Hotel PMS Config - Cập nhật cấu hình

**Endpoint**: `PUT /api/v1/admin/pms/configs/{id}`

**Request Body**:

```json
{
  "data": {
    "pmsHotelId": "hotel_456",
    "apiEndpoint": "https://api.onepms.com/v2",
    "apiKey": "pk_live_new",
    "apiSecret": "sk_live_new",
    "configJson": {
      "syncInterval": 600
    },
    "isActive": true,
    "syncEnabled": true
  }
}
```

> **Lưu ý**: Không thể thay đổi `hotelId` và `pmsSystemId` sau khi tạo.

**Response**: `200 OK`

---

#### 7.9.13. Hotel PMS Config - Bật/Tắt trạng thái

**Endpoint**: `PATCH /api/v1/admin/pms/configs/{id}/status`

**Request Body**:

```json
{
  "isActive": false,
  "syncEnabled": false
}
```

**Response**: `200 OK`

---

#### 7.9.14. Hotel PMS Config - Cập nhật thời gian sync

**Endpoint**: `PATCH /api/v1/admin/pms/configs/{id}/sync`

Endpoint này được gọi sau khi sync thành công để cập nhật `lastSyncAt`.

**Response**: `200 OK`

---

#### 7.9.15. Hotel PMS Config - Xóa cấu hình

**Endpoint**: `DELETE /api/v1/admin/pms/configs/{id}`

**Response**: `204 No Content`

---

#### 7.9.16. Bảng tóm tắt Endpoints

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/v1/admin/pms/systems` | Danh sách hệ thống PMS |
| GET | `/api/v1/admin/pms/systems/{id}` | Chi tiết hệ thống PMS |
| GET | `/api/v1/admin/pms/systems/code/{pmsCode}` | Tìm theo mã PMS |
| POST | `/api/v1/admin/pms/systems` | Tạo hệ thống PMS |
| PUT | `/api/v1/admin/pms/systems/{id}` | Cập nhật hệ thống PMS |
| PATCH | `/api/v1/admin/pms/systems/{id}/status` | Bật/tắt hệ thống PMS |
| DELETE | `/api/v1/admin/pms/systems/{id}` | Xóa hệ thống PMS |
| GET | `/api/v1/admin/pms/configs` | Danh sách cấu hình PMS |
| GET | `/api/v1/admin/pms/configs/{id}` | Chi tiết cấu hình |
| GET | `/api/v1/admin/pms/configs/hotel/{hotelId}` | Cấu hình theo khách sạn |
| POST | `/api/v1/admin/pms/configs` | Tạo cấu hình PMS |
| PUT | `/api/v1/admin/pms/configs/{id}` | Cập nhật cấu hình |
| PATCH | `/api/v1/admin/pms/configs/{id}/status` | Bật/tắt cấu hình |
| PATCH | `/api/v1/admin/pms/configs/{id}/sync` | Cập nhật thời gian sync |
| DELETE | `/api/v1/admin/pms/configs/{id}` | Xóa cấu hình |

---

## 8. Webhooks & Events

### 8.1. Các loại Event

eBot Platform phát hành events khi dữ liệu thay đổi. Các events này có thể được tiêu thụ qua webhooks hoặc message queues.

| Loại Event | Kích hoạt |
|------------|-----------|
| `hotel.hotel.created.v1` | Khách sạn được tạo |
| `hotel.hotel.updated.v1` | Khách sạn được cập nhật |
| `hotel.hotel.status_changed.v1` | Trạng thái khách sạn thay đổi |
| `booking.booking.created.v1` | Đặt phòng được tạo |
| `booking.booking.updated.v1` | Đặt phòng được cập nhật |
| `booking.booking.cancelled.v1` | Đặt phòng bị hủy |
| `booking.booking.checked_in.v1` | Khách đã check-in |
| `booking.booking.checked_out.v1` | Khách đã check-out |
| `customer.customer.created.v1` | Khách hàng được tạo |
| `customer.customer.updated.v1` | Khách hàng được cập nhật |
| `customer.customer.id_verified.v1` | Giấy tờ khách hàng được xác minh |
| `room.room.created.v1` | Phòng được tạo |
| `room.room.status_changed.v1` | Trạng thái phòng thay đổi |
| `room.room_type.created.v1` | Loại phòng được tạo |
| `room.room_type.updated.v1` | Loại phòng được cập nhật |
| `service.service.created.v1` | Dịch vụ được tạo |
| `service.service.updated.v1` | Dịch vụ được cập nhật |
| `faq.faq.created.v1` | FAQ được tạo |
| `faq.faq.updated.v1` | FAQ được cập nhật |

### 8.2. Định dạng Event

```json
{
  "eventId": "550e8400-e29b-41d4-a716-446655440000",
  "eventType": "booking.booking.created.v1",
  "eventVersion": "v1",
  "timestamp": "2024-12-30T10:30:00.000Z",
  "source": {
    "service": "ebot-api",
    "version": "1.0.0"
  },
  "correlation": {
    "requestId": "req-abc-123",
    "traceId": "trace-xyz-789"
  },
  "metadata": {
    "hotelId": 1,
    "hotelCode": "HOTEL_001",
    "channel": "api"
  },
  "payload": {
    "entity": "booking",
    "action": "created",
    "aggregateId": "123",
    "aggregateType": "booking",
    "data": {
      "id": 123,
      "bookingReference": "BK-2024123001",
      ...
    },
    "changes": null
  }
}
```

### 8.3. Cấu hình Webhook

Liên hệ hỗ trợ eBot để cấu hình webhooks cho ứng dụng của bạn.

---

## 9. Giới hạn tốc độ (Rate Limiting)

### 9.1. Giới hạn

| Gói | Request/phút | Request/giờ |
|-----|--------------|-------------|
| Standard | 60 | 1000 |
| Premium | 300 | 5000 |
| Enterprise | Tùy chỉnh | Tùy chỉnh |

### 9.2. Headers giới hạn

| Header | Mô tả |
|--------|-------|
| `X-RateLimit-Limit` | Số request tối đa được phép |
| `X-RateLimit-Remaining` | Số request còn lại trong cửa sổ |
| `X-RateLimit-Reset` | Unix timestamp khi giới hạn được reset |

### 9.3. Response vượt giới hạn

**HTTP Status**: `429 Too Many Requests`

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Quá nhiều request. Vui lòng thử lại sau 60 giây."
  },
  "meta": {
    "retryAfter": 60
  }
}
```

---

## 10. SDK & Ví dụ code

### 10.1. Ví dụ cURL

```bash
# Danh sách khách sạn
curl -X GET "https://api.ebot.vn/api/v1/hotels?page=1&limit=10" \
  -H "Authorization: Bearer API_KEY_CUA_BAN" \
  -H "Content-Type: application/json"

# Tạo đặt phòng
curl -X POST "https://api.ebot.vn/api/v1/bookings" \
  -H "Authorization: Bearer API_KEY_CUA_BAN" \
  -H "Content-Type: application/json" \
  -H "X-Request-Id: $(uuidgen)" \
  -d '{
    "data": {
      "ebotHotelId": 1,
      "ebotCustomerId": 456,
      "checkInDate": "2024-12-30",
      "checkOutDate": "2024-12-31",
      "numAdults": 2,
      "totalAmount": "1500000",
      "currency": "VND"
    }
  }'
```

### 10.2. Ví dụ JavaScript/Node.js

```javascript
const axios = require('axios');

const client = axios.create({
  baseURL: 'https://api.ebot.vn/api/v1',
  headers: {
    'Authorization': 'Bearer API_KEY_CUA_BAN',
    'Content-Type': 'application/json'
  }
});

// Danh sách khách sạn
async function layDanhSachKhachSan(page = 1, limit = 20) {
  const response = await client.get('/hotels', {
    params: { page, limit }
  });
  return response.data;
}

// Tạo đặt phòng
async function taoDatPhong(duLieuDatPhong) {
  const response = await client.post('/bookings', {
    data: duLieuDatPhong
  });
  return response.data;
}

// Sử dụng
const khachSan = await layDanhSachKhachSan();
console.log(khachSan.data.items);

const datPhong = await taoDatPhong({
  ebotHotelId: 1,
  ebotCustomerId: 456,
  checkInDate: '2024-12-30',
  checkOutDate: '2024-12-31',
  numAdults: 2,
  totalAmount: '1500000',
  currency: 'VND'
});
console.log(datPhong.data.bookingReference);
```

### 10.3. Ví dụ Python

```python
import requests
from typing import Optional

class EBotClient:
    def __init__(self, api_key: str, base_url: str = 'https://api.ebot.vn/api/v1'):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json'
        })

    def lay_danh_sach_khach_san(self, page: int = 1, limit: int = 20) -> dict:
        response = self.session.get(
            f'{self.base_url}/hotels',
            params={'page': page, 'limit': limit}
        )
        response.raise_for_status()
        return response.json()

    def tao_dat_phong(self, du_lieu_dat_phong: dict) -> dict:
        response = self.session.post(
            f'{self.base_url}/bookings',
            json={'data': du_lieu_dat_phong}
        )
        response.raise_for_status()
        return response.json()

# Sử dụng
client = EBotClient('API_KEY_CUA_BAN')

khach_san = client.lay_danh_sach_khach_san()
print(khach_san['data']['items'])

dat_phong = client.tao_dat_phong({
    'ebotHotelId': 1,
    'ebotCustomerId': 456,
    'checkInDate': '2024-12-30',
    'checkOutDate': '2024-12-31',
    'numAdults': 2,
    'totalAmount': '1500000',
    'currency': 'VND'
})
print(dat_phong['data']['bookingReference'])
```

### 10.4. Ví dụ PHP

```php
<?php

class EBotClient {
    private string $baseUrl;
    private string $apiKey;

    public function __construct(string $apiKey, string $baseUrl = 'https://api.ebot.vn/api/v1') {
        $this->apiKey = $apiKey;
        $this->baseUrl = $baseUrl;
    }

    private function request(string $method, string $endpoint, array $data = []): array {
        $ch = curl_init();

        $url = $this->baseUrl . $endpoint;
        if ($method === 'GET' && !empty($data)) {
            $url .= '?' . http_build_query($data);
        }

        curl_setopt_array($ch, [
            CURLOPT_URL => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $this->apiKey,
                'Content-Type: application/json'
            ]
        ]);

        if (in_array($method, ['POST', 'PUT', 'PATCH'])) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        }

        $response = curl_exec($ch);
        curl_close($ch);

        return json_decode($response, true);
    }

    public function layDanhSachKhachSan(int $page = 1, int $limit = 20): array {
        return $this->request('GET', '/hotels', [
            'page' => $page,
            'limit' => $limit
        ]);
    }

    public function taoDatPhong(array $duLieuDatPhong): array {
        return $this->request('POST', '/bookings', [
            'data' => $duLieuDatPhong
        ]);
    }
}

// Sử dụng
$client = new EBotClient('API_KEY_CUA_BAN');

$khachSan = $client->layDanhSachKhachSan();
print_r($khachSan['data']['items']);

$datPhong = $client->taoDatPhong([
    'ebotHotelId' => 1,
    'ebotCustomerId' => 456,
    'checkInDate' => '2024-12-30',
    'checkOutDate' => '2024-12-31',
    'numAdults' => 2,
    'totalAmount' => '1500000',
    'currency' => 'VND'
]);
echo $datPhong['data']['bookingReference'];
```

---

## 11. Lịch sử thay đổi

### Phiên bản 1.9.0 (2026-01-12)

**Tính năng mới**

- **Phân quyền chi tiết theo Hotel (Hotel-level Permissions)**: Bổ sung kiểm tra quyền `can_edit` và `can_delete` cho từng thao tác
  - `can_edit`: Kiểm tra khi tạo mới (POST), cập nhật (PUT, PATCH)
  - `can_delete`: Kiểm tra khi xóa (DELETE)
  - `super_admin` luôn có full quyền, không bị giới hạn
  - Lỗi trả về HTTP 403 với message chi tiết

- **API Assign Hotels với quyền chi tiết**: Cập nhật `POST /users/{id}/assign-hotels`
  - Hỗ trợ 2 format: simple và detailed
  - **Simple format** (backwards compatible):
    ```json
    {
      "hotelIds": ["1", "2"],
      "role": "manager"
    }
    ```
  - **Detailed format** (mới):
    ```json
    {
      "hotels": [
        { "hotelId": "1", "role": "manager", "canEdit": true, "canDelete": false },
        { "hotelId": "2", "role": "staff", "canEdit": false, "canDelete": false }
      ]
    }
    ```

- **API Dev Token**: Endpoint mới `POST /auth/dev-token` để tạo token dài hạn (1 năm) cho testing
  - Chỉ hoạt động khi `NODE_ENV !== 'production'`
  - Request: `{ "email": "root@ebot.vn" }`
  - Response: accessToken có hiệu lực 365 ngày

**Các API đã cập nhật với phân quyền chi tiết:**

| API | Create | Update | Delete |
|-----|--------|--------|--------|
| Rooms | `checkEditPermission` | `checkEditPermission` | `checkDeletePermission` |
| Room Types | `checkEditPermission` | `checkEditPermission` | `checkDeletePermission` |
| Bookings | `checkEditPermission` | `checkEditPermission` | `checkDeletePermission` |
| Services | `checkEditPermission` | `checkEditPermission` | `checkDeletePermission` |
| FAQs | `checkEditPermission` (hoặc super_admin) | `checkEditPermission` | `checkDeletePermission` |

---

### Phiên bản 1.8.0 (2026-01-08)

**Tính năng mới**

- **API Kiểm tra Tình trạng phòng (Room Availability)**: Xem tình trạng phòng trong một khoảng thời gian
  - `GET /rooms/availability?startDate=...&endDate=...&ebotHotelId=...` - Lấy danh sách phòng với thông tin booking
  - Trả về thông tin tổng hợp: tổng số phòng, số phòng trống, số phòng đã đặt
  - Chi tiết từng phòng: thông tin phòng, loại phòng, danh sách booking trong khoảng thời gian
  - Hỗ trợ lọc theo loại phòng (`ebotRoomTypeId`)
  - Hỗ trợ phân quyền theo khách sạn

**Logic kiểm tra trùng lặp booking:**
- Booking được coi là overlap nếu: `check_in_date <= endDate AND check_out_date > startDate`
- Chỉ xét booking có trạng thái: `confirmed`, `checked_in`, `pending`
- Chỉ trả về phòng có `status = 'available'`

---

### Phiên bản 1.7.0 (2026-01-07)

**Tính năng mới**

- **API Thanh toán Đặt phòng (Booking Payments)**: Xem chi tiết lịch sử thanh toán của một booking
  - `GET /bookings/{id}/payments` - Lấy danh sách tất cả các lần thanh toán của booking
  - `GET /bookings/{id}/payments/summary` - Lấy thông tin tổng hợp (số lượng, tổng tiền đã trả, phân theo trạng thái)
  - Hỗ trợ thanh toán nhiều lần (partial payments), đặt cọc (deposit), hoàn tiền (refund)
  - Thông tin chi tiết: phương thức thanh toán, cổng thanh toán, mã giao dịch, trạng thái
  - Hỗ trợ phân quyền theo khách sạn

- **Booking Response tự động kèm Customer**: API Booking giờ tự động trả về thông tin khách hàng
  - `GET /bookings` và `GET /bookings/{id}` - Tự động bao gồm object `customer`
  - Frontend không cần gọi API riêng để lấy thông tin khách hàng
  - Thông tin customer bao gồm: id, customerCode, fullName, email, phone, nationality, idNumber, idVerified

---

### Phiên bản 1.6.0 (2026-01-07)

**Tính năng mới**

- **API Dịch vụ Đặt phòng (Booking Services)**: Xem chi tiết các dịch vụ đã sử dụng trong một booking
  - `GET /bookings/{id}/services` - Lấy danh sách tất cả dịch vụ của booking
  - `GET /bookings/{id}/services/summary` - Lấy thông tin tổng hợp (số lượng, tổng tiền)
  - Bao gồm thông tin chi tiết dịch vụ (tên, mã, danh mục, đơn vị)
  - Hỗ trợ phân quyền theo khách sạn

- **API Chi tiết Phòng Đặt phòng (Booking Rooms)**: Xem chi tiết các phòng trong một booking
  - `GET /bookings/{id}/rooms` - Lấy danh sách tất cả phòng của booking
  - `GET /bookings/{id}/rooms/summary` - Lấy thông tin tổng hợp (số lượng, tổng tiền)
  - Bao gồm thông tin loại phòng (room type) và phòng cụ thể (room)
  - Hỗ trợ phân quyền theo khách sạn

**Schema Database cập nhật**

- Thêm model `ebot_booking_services` để lưu trữ dịch vụ theo booking
  - Liên kết với `ebot_bookings` (booking chính)
  - Liên kết với `ebot_booking_details` (phòng cụ thể, optional)
  - Liên kết với `ebot_services` (dịch vụ)
  - Thông tin: ngày/giờ sử dụng, số lượng, đơn giá, tổng tiền, ghi chú

- Thêm relations cho `ebot_booking_details`:
  - Liên kết với `ebot_room_types` (loại phòng)
  - Liên kết với `ebot_rooms` (phòng cụ thể, optional)

---

### Phiên bản 1.5.0 (2025-01-06)

**Tính năng mới**

- **Phân quyền theo khách sạn (Multi-tenant Authorization)**: Thêm hệ thống phân quyền dựa trên danh sách khách sạn
  - JWT token chứa `hotelIds` - danh sách khách sạn được phép truy cập
  - Role `super_admin` bypass tất cả checks, xem được toàn bộ data
  - Các role khác chỉ truy cập được data của khách sạn trong `hotelIds`
  - Filter tự động trên tất cả list endpoints
  - Kiểm tra quyền trên get/update/delete single resource
  - Kiểm tra quyền khi tạo mới resource

**Các API đã cập nhật với phân quyền:**

| API | Filter Field | Mô tả |
|-----|--------------|-------|
| Hotels | `id` | Chỉ xem hotels trong `hotelIds` |
| Bookings | `ebot_hotel_id` | Chỉ xem bookings của hotels được phép |
| Rooms | `ebot_hotel_id` | Chỉ xem rooms của hotels được phép |
| Room Types | `ebot_hotel_id` | Chỉ xem room types của hotels được phép |
| Services | `ebot_hotel_id` | Chỉ xem services của hotels được phép |
| Customers | `source_pms_id` | Chỉ xem customers liên kết với hotels được phép |
| FAQs | `hotel_id` | Chỉ xem FAQs của hotels được phép |

**Lỗi phân quyền:**
- HTTP 403 Forbidden với message: `Bạn không có quyền truy cập khách sạn này (ID: X)`

### Phiên bản 1.4.0 (2024-12-31)

**Tính năng mới**

- **API Quản lý Hình ảnh Loại phòng**: Thêm module quản lý hình ảnh cho Room Type
  - `GET /room-types/{roomTypeId}/images` - Danh sách hình ảnh
  - `GET /room-types/{roomTypeId}/images/{id}` - Chi tiết hình ảnh
  - `POST /room-types/{roomTypeId}/images` - Thêm một hình ảnh
  - `POST /room-types/{roomTypeId}/images/bulk` - Thêm nhiều hình ảnh cùng lúc
  - `PUT /room-types/{roomTypeId}/images/{id}` - Cập nhật hình ảnh
  - `PATCH /room-types/{roomTypeId}/images/{id}/primary` - Đặt ảnh chính
  - `PUT /room-types/{roomTypeId}/images/reorder` - Sắp xếp thứ tự
  - `DELETE /room-types/{roomTypeId}/images/{id}` - Xóa một hình ảnh
  - `DELETE /room-types/{roomTypeId}/images` - Xóa tất cả hình ảnh
  - Hỗ trợ metadata (kích thước, định dạng, ...)
  - Quản lý ảnh chính tự động (chỉ 1 ảnh primary)
  - Sắp xếp thứ tự hiển thị linh hoạt

### Phiên bản 1.3.0 (2024-12-31)

**Tính năng mới**

- **API Quản lý PMS (Admin)**: Thêm module quản lý hệ thống PMS và cấu hình kết nối
  - CRUD PMS Systems (OnePMS, QloApps, Opera, Mews, Cloudbeds, ...)
  - CRUD Hotel PMS Configs
  - Quản lý API credentials (apiKey, apiSecret, username, password) với bảo mật
  - Theo dõi sync status và lastSyncAt
  - Business rules: Unique hotel+pms config, không xóa PMS đang có hotel
  - Base path: `/api/v1/admin/pms`

### Phiên bản 1.2.0 (2024-12-31)

**Tính năng mới**

- **API Quản lý OA Channel (Admin)**: Thêm module quản lý OA Channels và Hotel mappings
  - CRUD OA Channels (Zalo, Facebook, Telegram, WhatsApp, LINE, Webchat)
  - Gắn/gỡ Hotels vào OA Channels
  - Đặt Default Hotel cho mỗi OA
  - Lookup: Hotels theo OA, OAs theo Hotel
  - Business rules: Unique hotel per OA, default hotel management
  - Base path: `/admin/api/v1/oa`

### Phiên bản 1.1.0 (2024-12-31)

**Cập nhật**

- **API Khách hàng**: Thêm filter `hotelId` để lọc customers theo khách sạn (source_pms_id)
- **API FAQ**: Cập nhật sử dụng table `ebot_faqs` mới
  - Thêm các trường: `hotelId`, `keywordSearch`, `dateAdd`, `dateUpd`
  - Bỏ các trường: `category`, `sortOrder`, `ebotHotelId`
  - Bỏ các endpoints: `/faqs/categories`, `/faqs/by-category`, `/faqs/sort-order`

### Phiên bản 1.0.0 (2024-12-30)

**Phát hành đầu tiên**

- API Khách sạn: Các thao tác CRUD, quản lý trạng thái
- API Đặt phòng: CRUD, hủy, check-in, check-out
- API Khách hàng: CRUD, xác minh giấy tờ
- API Phòng: CRUD, quản lý trạng thái
- API Loại phòng: CRUD
- API Dịch vụ: CRUD
- API FAQ: CRUD, danh mục, thứ tự sắp xếp

---

## Hỗ trợ

Để được hỗ trợ API, liên hệ:

- **Email**: api-support@ebot.vn
- **Tài liệu**: https://docs.ebot.vn
- **Trang trạng thái**: https://status.ebot.vn

---

**Kết thúc tài liệu**

> **Phiên bản**: 1.4.0
> **Cập nhật**: 2024-12-31
> **Bản quyền**: © 2024 eBot Platform. Đã đăng ký bản quyền.
