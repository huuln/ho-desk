







# SmartHotel IoT Dashboard — Thiết kế hệ thống

> **Phiên bản**: 2.0  
> **Ngày cập nhật**: 2026-04-16  
> **Tác giả**: Huu + Claude  
> **Mục tiêu**: Hệ thống quản lý IoT **nhiều khách sạn**, kết nối API với IoT provider bên ngoài

---

## 1. Tổng quan hệ thống

### 1.1 Mô tả
SmartHotel IoT Dashboard là hệ thống **độc lập** (backend + frontend riêng biệt), chuyên quản lý và điều khiển thiết bị IoT cho **nhiều khách sạn** cùng lúc. Hệ thống:
- Tái sử dụng **DB PostgreSQL** và **Auth** từ hệ thống eBot hiện có
- Kết nối với **IoT provider bên ngoài** qua API/WebSocket
- Hỗ trợ phân quyền theo **hotel group** và **từng khách sạn**

### 1.2 Vị trí trong hệ sinh thái

```
┌──────────────────────────────────────────────────────────────────┐
│                      HỆ SINH THÁI EBOT                           │
│                                                                  │
│  ┌─────────────┐   ┌─────────────┐   ┌──────────────────────┐   │
│  │  HO Desk    │   │  ebot-api   │   │  SmartHotel IoT      │   │
│  │  (React)    │   │  (NestJS)   │   │  Dashboard ★ MỚI ★   │   │
│  │  Port: 80   │   │  Port: 3000 │   │  FE: Port 6000       │   │
│  │             │   │             │   │  BE: Port 6001       │   │
│  │  Booking,   │   │  Booking,   │   │                      │   │
│  │  Payment,   │   │  Payment,   │   │  IoT, Devices,       │   │
│  │  Songs...   │   │  Events...  │   │  Scenes, Alerts      │   │
│  └──────┬──────┘   └──────┬──────┘   └──────────┬───────────┘   │
│         │                 │                      │               │
│         └─────────────────┴──────────────────────┘               │
│                           │                                      │
│              ┌────────────▼────────────┐                         │
│              │  PostgreSQL DB          │                         │
│              │  10.8.1.11:5432         │                         │
│              │  eBotPms01              │                         │
│              │  (DB CHUNG — tái sử dụng)│                        │
│              └─────────────────────────┘                         │
│                                                                  │
│                    ┌──────────────────┐                          │
│                    │  IoT System      │                          │
│                    │  (bên ngoài)     │                          │
│                    │  REST API + WS   │                          │
│                    └──────────────────┘                          │
└──────────────────────────────────────────────────────────────────┘
```

### 1.3 Thông tin DB thực tế (đã kiểm tra 2026-04-16)

**Database**: PostgreSQL `10.8.1.11:5432` / `eBotPms01`  
**User**: `smart_hotel_iot`

**Khách sạn hiện có:**
| ID | Tên khách sạn | Hotel Code | Số phòng |
|----|--------------|------------|---------|
| 2  | HOTEL_TEST_001_UPDATE | MOC0001 | 3 |
| 12 | Elcom Demo | 1zHhNWl8... | 15 |
| 13 | Treetopia - Neutron TESTING | c9DNrzYt... | 18 |
| 16 | The Sunshine Sanctuary | MOCHOTEL_002 | 16 |
| 17 | NOVOTEL YEN BAI | NOVOTEL_01 | 0 |

**Hotel Groups hiện có:**
| ID | Tên nhóm |
|----|---------|
| 1  | Elcom Hotels |
| 2  | Redsands Resort Group |
| 3  | Prime Hotels |

### 1.4 Đặc điểm chính
- **Nhiều khách sạn** — quản lý tất cả trong 1 dashboard, phân quyền theo hotel/group
- **100–300 phòng** mỗi khách sạn
- **Realtime** qua WebSocket
- **Điều khiển thiết bị** (đèn, AC, TV, cửa, rèm...)
- **Kịch bản tự động** (check-in → bật đèn, AC; check-out → tắt tất cả)
- **Cảnh báo** realtime (cửa mở lâu, nhiệt độ cao, thiết bị offline)
- **Audit log** mọi thao tác điều khiển

---

## 2. Tech Stack

### 2.1 Backend (NestJS)

| Thành phần | Công nghệ | Ghi chú |
|-----------|-----------|---------|
| Framework | **NestJS + TypeScript** | Đồng nhất với ebot-api |
| ORM | **Prisma** | Đồng nhất với ebot-api |
| Database | **PostgreSQL** `10.8.1.11:5432/eBotPms01` | DB CHUNG với eBot |
| Realtime | **Socket.io** (server) | Broadcast tới frontend |
| IoT Client | **WebSocket client** + **Axios** | Kết nối IoT provider |
| Cache | **Redis** | Cache device states |
| Auth | **JWT** — tái sử dụng `admin_users` + `user_hotel_access` | Không làm lại auth |
| Port | **6001** | |

### 2.2 Frontend (React)

| Thành phần | Công nghệ | Ghi chú |
|-----------|-----------|---------|
| Framework | **React 18 + TypeScript** | Đồng nhất HO Desk |
| UI Library | **Ant Design 5** | Đồng nhất HO Desk |
| State | **Zustand** | Realtime state |
| Realtime | **Socket.io-client** | Nhận push từ backend |
| Data fetch | **TanStack Query** | Cache + polling fallback |
| Charts | **Recharts** | |
| Build | **Vite** | |
| Port | **6000** (dev) | |

---

## 3. Cấu trúc thư mục

### 3.1 Backend
```
iot-api/
├── src/
│   ├── modules/
│   │   ├── auth/              # JWT — tái sử dụng logic từ ebot-api
│   │   ├── hotels/            # Lấy danh sách hotels từ ebot_hotels
│   │   ├── rooms/             # Rooms từ ebot_rooms + iot_room_configs
│   │   ├── devices/           # iot_room_devices CRUD
│   │   ├── scenes/            # iot_scenes + engine chạy kịch bản
│   │   ├── alerts/            # iot_alerts_log
│   │   ├── control/           # Điều khiển → gọi IoT provider API
│   │   ├── iot-connector/     # Kết nối IoT provider (WS + REST)
│   │   │   ├── mock/          # MockIotConnector (dùng khi chưa có API thật)
│   │   │   └── real/          # RealIotConnector (swap vào khi có API)
│   │   └── gateway/           # Socket.io → Frontend
│   ├── prisma/
│   │   └── schema.prisma      # Chỉ định nghĩa 7 bảng IoT mới
│   └── main.ts
├── .env
└── package.json
```

### 3.2 Frontend
```
iot-dashboard/
├── src/
│   ├── pages/
│   │   ├── Dashboard/         # KPI tổng quan + Charts
│   │   ├── RoomMap/           # Sơ đồ phòng — trang chính
│   │   ├── Devices/           # Danh sách thiết bị
│   │   ├── Scenes/            # Quản lý kịch bản
│   │   ├── Alerts/            # Cảnh báo & lịch sử
│   │   └── Settings/          # Cấu hình hệ thống (admin)
│   ├── components/
│   │   ├── HotelSelector/     # Dropdown chọn khách sạn (multi-hotel)
│   │   ├── RoomCard/          # Card phòng trong sơ đồ
│   │   ├── RoomDrawer/        # Drawer chi tiết phòng + điều khiển
│   │   ├── DeviceControl/     # Switch, Slider, Select điều khiển
│   │   ├── SceneBuilder/      # Modal tạo/sửa kịch bản
│   │   └── AlertBadge/        # Badge cảnh báo realtime
│   ├── store/
│   │   ├── hotelStore.ts      # Zustand: khách sạn đang chọn
│   │   ├── roomStore.ts       # Zustand: trạng thái phòng realtime
│   │   ├── alertStore.ts      # Zustand: cảnh báo active
│   │   └── socketStore.ts     # Zustand: WS connection status
│   ├── api/
│   │   ├── hotels.ts
│   │   ├── rooms.ts
│   │   ├── devices.ts
│   │   ├── scenes.ts
│   │   └── alerts.ts
│   └── hooks/
│       ├── useSocket.ts       # Hook quản lý WebSocket + reconnect
│       └── useHotelRooms.ts   # Hook combine booking + IoT state
└── vite.config.ts
```

---

## 4. Database Schema

> **Nguyên tắc**: Tái sử dụng tối đa bảng có sẵn. Chỉ tạo **7 bảng mới** cho IoT.

### 4.1 Bảng TÁI SỬ DỤNG từ DB hiện có

| Bảng hiện có | Dữ liệu dùng cho IoT |
|-------------|---------------------|
| `ebot_hotels` | Danh sách khách sạn, hotel_group_id |
| `hotel_groups` | Nhóm khách sạn — phân quyền theo group |
| `ebot_rooms` | Phòng: room_number, floor, building, ebot_hotel_id |
| `ebot_room_types` | Loại phòng: tên, mô tả |
| `ebot_bookings` | Booking: check_in, check_out, booking_status, actual_check_in |
| `ebot_booking_details` | Phòng cụ thể trong booking |
| `ebot_customers` | Thông tin khách — hiển thị trong drawer |
| `admin_users` | Tài khoản đăng nhập |
| `user_hotel_access` | Phân quyền user → khách sạn nào |

### 4.2 `iot_room_configs` — Cấu hình IoT cho phòng

> Link vào `ebot_rooms` có sẵn, thêm thông tin IoT provider

```prisma
model iot_room_configs {
  id              BigInt    @id @default(autoincrement())
  ebot_room_id    BigInt    @unique          // FK → ebot_rooms.id
  ebot_hotel_id   BigInt                    // FK → ebot_hotels.id (để query nhanh)
  iot_room_id     String?   @db.VarChar(100) // ID phòng bên IoT provider
  iot_gateway_id  String?   @db.VarChar(100) // Gateway/hub phụ trách phòng này
  floor_label     String?   @db.VarChar(50)  // "Tầng 3", "Floor 3" — override hiển thị
  is_active       Boolean   @default(true)
  notes           String?   @db.Text
  created_at      DateTime? @default(now())
  updated_at      DateTime? @updatedAt

  devices         iot_room_devices[]

  @@index([ebot_hotel_id])
}
```

### 4.3 `iot_room_devices` — Thiết bị trong phòng

```prisma
model iot_room_devices {
  id                BigInt    @id @default(autoincrement())
  ebot_room_id      BigInt                    // FK → ebot_rooms.id
  ebot_hotel_id     BigInt                    // FK → ebot_hotels.id
  device_id         String    @db.VarChar(100) // ID thiết bị bên IoT provider
  device_type       String    @db.VarChar(50)
  // Loại thiết bị:
  // light | ac | tv | door_sensor | motion_sensor | curtain | socket | thermostat
  device_name       String?   @db.VarChar(100) // "Đèn chính", "Điều hòa phòng ngủ"
  is_controllable   Boolean   @default(true)   // Chỉ xem hay điều khiển được
  capabilities      Json?
  // light:   { "dimmable": true, "color": false }
  // ac:      { "min_temp": 16, "max_temp": 30, "modes": ["cool","fan","heat","auto"] }
  // tv:      { "channel_control": true, "volume_control": true }
  // curtain: { "position_control": true }
  alert_config      Json?
  // Ngưỡng sinh cảnh báo:
  // door:    { "open_minutes": 15 }
  // ac:      { "temp_above": 35 }
  // motion:  { "no_motion_hours": 12 }
  default_state     Json?
  // Trạng thái mặc định khi reset phòng:
  // light:   { "power": "off" }
  // ac:      { "power": "on", "temperature": 25, "mode": "cool" }
  sort_order        Int       @default(0)
  is_active         Boolean   @default(true)
  created_at        DateTime? @default(now())
  updated_at        DateTime? @updatedAt

  @@index([ebot_room_id])
  @@index([ebot_hotel_id])
  @@unique([ebot_room_id, device_id])
}
```

### 4.4 `iot_scenes` — Kịch bản

```prisma
model iot_scenes {
  id              BigInt    @id @default(autoincrement())
  ebot_hotel_id   BigInt                    // FK → ebot_hotels.id — mỗi KS có scene riêng
  name            String    @db.VarChar(100)
  description     String?   @db.Text
  icon            String?   @db.VarChar(50)  // "☀️", "🌙", "🚪"
  color           String?   @db.VarChar(20)  // "#22c55e"
  scene_type      String    @db.VarChar(30)
  // manual    — bấm thủ công từ dashboard
  // checkin   — tự động khi booking check-in
  // checkout  — tự động khi booking check-out
  // scheduled — theo lịch giờ cố định
  // triggered — theo điều kiện cảm biến
  apply_to        String    @db.VarChar(20)  @default("room")
  // "room"  — áp dụng cho 1 phòng cụ thể khi trigger
  // "hotel" — áp dụng cho tất cả phòng của khách sạn
  is_active       Boolean   @default(true)
  sort_order      Int       @default(0)
  created_at      DateTime? @default(now())
  updated_at      DateTime? @updatedAt

  actions         iot_scene_actions[]
  triggers        iot_scene_triggers[]
  executions      iot_scene_executions[]

  @@index([ebot_hotel_id])
}
```

### 4.5 `iot_scene_actions` — Hành động trong kịch bản

```prisma
model iot_scene_actions {
  id              BigInt    @id @default(autoincrement())
  scene_id        BigInt
  device_type     String?   @db.VarChar(50)
  // null = áp dụng cho mọi loại thiết bị phù hợp
  // "light", "ac", "tv", "curtain"...
  device_id       String?   @db.VarChar(100)
  // null = áp dụng tất cả thiết bị cùng loại trong phòng
  // cụ thể = chỉ thiết bị đó
  action          String    @db.VarChar(50)
  // turn_on | turn_off | set_temperature | set_brightness
  // set_mode | open | close | set_position | toggle
  payload         Json?
  // light:   { "power": "on", "brightness": 80 }
  // ac:      { "power": "on", "temperature": 25, "mode": "cool" }
  // curtain: { "position": 50 }
  // tv:      { "power": "off" }
  delay_seconds   Int       @default(0)  // Delay trước khi thực hiện action này
  sort_order      Int       @default(0)

  scene           iot_scenes @relation(fields: [scene_id], references: [id], onDelete: Cascade)
}
```

### 4.6 `iot_scene_triggers` — Điều kiện trigger tự động

```prisma
model iot_scene_triggers {
  id              BigInt    @id @default(autoincrement())
  scene_id        BigInt
  trigger_type    String    @db.VarChar(50)
  // booking_checkin   — khi khách check-in (nhận event từ ebot-api)
  // booking_checkout  — khi khách check-out
  // no_motion         — không có người X phút
  // motion_detected   — phát hiện có người (phòng trống)
  // time_schedule     — theo giờ cố định
  // temp_above        — nhiệt độ vượt ngưỡng
  // door_open_long    — cửa mở quá lâu
  // device_offline    — thiết bị mất kết nối
  condition       Json?
  // no_motion:      { "minutes": 30 }
  // time_schedule:  { "time": "06:00", "days": ["mon","tue","wed","thu","fri","sat","sun"] }
  // temp_above:     { "celsius": 35 }
  // door_open_long: { "minutes": 15 }
  is_active       Boolean   @default(true)

  scene           iot_scenes @relation(fields: [scene_id], references: [id], onDelete: Cascade)
}
```

### 4.7 `iot_scene_executions` — Lịch sử chạy kịch bản

```prisma
model iot_scene_executions {
  id                BigInt    @id @default(autoincrement())
  scene_id          BigInt
  ebot_hotel_id     BigInt
  ebot_room_id      BigInt?                  // Phòng nào được áp dụng
  room_number       String?   @db.VarChar(20)
  triggered_by      String    @db.VarChar(20)
  // "auto" | "manual" | "schedule"
  triggered_user    String?   @db.VarChar(100) // Username nếu manual
  trigger_reason    String?   @db.VarChar(200)
  // "booking_checkin: BK20260416001"
  // "no_motion: 30min"
  status            String    @db.VarChar(20)
  // "success" | "partial" | "failed"
  executed_at       DateTime
  details           Json?     // Kết quả từng action: [{ device_id, action, result }]

  scene             iot_scenes @relation(fields: [scene_id], references: [id])

  @@index([ebot_hotel_id])
  @@index([executed_at])
}
```

### 4.8 `iot_alerts_log` — Lịch sử cảnh báo

```prisma
model iot_alerts_log {
  id              BigInt    @id @default(autoincrement())
  ebot_hotel_id   BigInt
  ebot_room_id    BigInt?
  room_number     String?   @db.VarChar(20)
  alert_type      String    @db.VarChar(50)
  // door_open_long | temp_high | temp_low | device_offline
  // motion_no_checkin | smoke_detected | water_leak
  severity        String    @db.VarChar(20)
  // "low" | "medium" | "high" | "critical"
  message         String?   @db.Text
  device_id       String?   @db.VarChar(100)
  triggered_at    DateTime
  resolved_at     DateTime?
  resolved_by     String?   @db.VarChar(100) // Username
  resolved_note   String?   @db.VarChar(500)
  created_at      DateTime  @default(now())

  @@index([ebot_hotel_id])
  @@index([triggered_at])
  @@index([severity])
}
```

### 4.9 `iot_control_logs` — Audit trail điều khiển

```prisma
model iot_control_logs {
  id              BigInt    @id @default(autoincrement())
  ebot_hotel_id   BigInt
  ebot_room_id    BigInt?
  room_number     String?   @db.VarChar(20)
  device_type     String    @db.VarChar(50)
  device_id       String    @db.VarChar(100)
  action          String    @db.VarChar(50)
  payload         Json?
  performed_by    String?   @db.VarChar(100) // Username
  source          String?   @db.VarChar(50)
  // "manual" | "scene:checkin" | "scene:checkout" | "api"
  result          String    @db.VarChar(20)
  // "success" | "failed" | "timeout"
  error_message   String?   @db.VarChar(500)
  created_at      DateTime  @default(now())

  @@index([ebot_hotel_id])
  @@index([created_at])
}
```

---

## 5. Quan hệ giữa các bảng

```
hotel_groups (có sẵn)
    └── ebot_hotels (có sẵn)
            ├── ebot_rooms (có sẵn)
            │       ├── iot_room_configs [MỚI] ──── iot_room_devices [MỚI]
            │       └── ebot_booking_details (có sẵn)
            │               └── ebot_bookings (có sẵn)
            │                       └── ebot_customers (có sẵn)
            ├── iot_scenes [MỚI]
            │       ├── iot_scene_actions [MỚI]
            │       ├── iot_scene_triggers [MỚI]
            │       └── iot_scene_executions [MỚI]
            ├── iot_alerts_log [MỚI]
            └── iot_control_logs [MỚI]

admin_users (có sẵn)
    └── user_hotel_access (có sẵn) → ebot_hotels
```

---

## 6. Multi-Hotel Management

### 6.1 Phân quyền
Tái sử dụng `user_hotel_access` hiện có:
```
Super Admin   → thấy tất cả hotel groups + hotels
Group Admin   → thấy hotels trong group của mình
Hotel Manager → thấy 1 hotel cụ thể được assign
```

### 6.2 UI chọn khách sạn
```
Topbar: [🏨 The Sunshine Sanctuary ▼]
         ├── Tất cả khách sạn
         ├── --- Elcom Hotels ---
         │    ├── Elcom Demo
         │    └── HOTEL_TEST_001
         ├── --- Redsands Resort Group ---
         │    └── Treetopia - Neutron
         └── The Sunshine Sanctuary ✓
```

### 6.3 Dashboard đa khách sạn
```
Khi chọn "Tất cả":
┌─────────────────────────────────────────┐
│  KPI: Tổng 5 KS / 52 phòng / 8 alerts  │
├──────────────┬──────────────────────────┤
│ Elcom Demo   │ 15 phòng | 🔴 3 alerts  │
│ Treetopia    │ 18 phòng | 🟡 2 alerts  │
│ Sunshine     │ 16 phòng | ✅ OK        │
└──────────────┴──────────────────────────┘
```

---

## 7. API Endpoints (Backend — port 6001)

### 7.1 Hotels
```
GET  /api/v1/hotels                         # Danh sách KS theo quyền user
GET  /api/v1/hotels/:hotelId/summary        # Tóm tắt IoT: tổng phòng, alerts, devices
```

### 7.2 Rooms
```
GET  /api/v1/rooms?hotelId=&floor=&status=  # Danh sách phòng + trạng thái IoT hiện tại
GET  /api/v1/rooms/:roomId                  # Chi tiết 1 phòng (booking + devices + alerts)
POST /api/v1/rooms/:roomId/config           # Cấu hình IoT cho phòng (admin)
PUT  /api/v1/rooms/:roomId/config           # Cập nhật cấu hình IoT
```

### 7.3 Devices
```
GET  /api/v1/rooms/:roomId/devices          # Thiết bị trong phòng + trạng thái realtime
POST /api/v1/rooms/:roomId/devices          # Thêm thiết bị (admin)
PUT  /api/v1/devices/:deviceId             # Sửa thiết bị (admin)
DELETE /api/v1/devices/:deviceId           # Xóa thiết bị (admin)
POST /api/v1/devices/:deviceId/control     # Điều khiển thiết bị
     Body: { action: "turn_on", payload: { brightness: 80 } }
```

### 7.4 Scenes
```
GET  /api/v1/scenes?hotelId=               # Danh sách kịch bản của KS
GET  /api/v1/scenes/:sceneId               # Chi tiết kịch bản
POST /api/v1/scenes                        # Tạo kịch bản (admin)
PUT  /api/v1/scenes/:sceneId               # Sửa kịch bản (admin)
DELETE /api/v1/scenes/:sceneId             # Xóa kịch bản (admin)
POST /api/v1/scenes/:sceneId/execute       # Chạy thủ công
     Body: { roomId: 123 }
GET  /api/v1/scenes/:sceneId/executions    # Lịch sử chạy
```

### 7.5 Alerts
```
GET  /api/v1/alerts?hotelId=&status=active # Cảnh báo đang active
GET  /api/v1/alerts?hotelId=&from=&to=     # Lịch sử cảnh báo
PUT  /api/v1/alerts/:alertId/resolve       # Xử lý cảnh báo
     Body: { note: "Đã kiểm tra, không có vấn đề" }
```

### 7.6 Control Logs
```
GET  /api/v1/control-logs?hotelId=&roomId=&from=&to=   # Audit trail
```

---

## 8. WebSocket Events (Socket.io)

### 8.1 Backend → Frontend
```typescript
// Trạng thái phòng thay đổi
'room.status.changed'  → { hotelId, roomId, roomNumber, status, occupancy, guestName }

// Thiết bị thay đổi trạng thái
'device.state.changed' → { hotelId, roomId, roomNumber, deviceId, deviceType, state }

// Cảnh báo mới
'alert.triggered'      → { hotelId, roomId, roomNumber, alertId, alertType, severity, message }

// Cảnh báo được xử lý
'alert.resolved'       → { hotelId, alertId, roomNumber }

// Kịch bản đã chạy xong
'scene.executed'       → { hotelId, sceneId, sceneName, roomNumber, status }

// Trạng thái kết nối IoT provider
'iot.connection'       → { connected: true, latency: 45 }
```

### 8.2 Frontend → Backend
```typescript
// Subscribe theo dõi khách sạn
'subscribe.hotel'   → { hotelId }
'unsubscribe.hotel' → { hotelId }

// Subscribe tất cả KS (super admin)
'subscribe.all'     → {}
```

---

## 9. Kiến trúc Realtime

```
IoT Provider (bên ngoài)
        │  WebSocket / REST API
        ▼
┌──────────────────────────────────────────────┐
│  iot-api (NestJS — Port 6001)                │
│                                              │
│  IotConnectorService                         │
│  ├─ [Mock mode]  MockIotConnector            │
│  │   Sinh data giả + thay đổi ngẫu nhiên    │
│  └─ [Real mode]  RealIotConnector            │
│      Kết nối WS thật với IoT provider        │
│                                              │
│  (Swap bằng env: IOT_MODE=mock|real)         │
│                                              │
│  SceneEngine                                 │
│  ├─ Subscribe booking events từ Redis        │
│  ├─ booking.checked_in  → trigger checkin   │
│  ├─ booking.checked_out → trigger checkout  │
│  └─ Cảm biến → check trigger conditions     │
│                                              │
│  IotGateway (Socket.io)                      │
│  └─ Broadcast events theo hotelId room      │
└──────────────────────────────────────────────┘
        │  Socket.io (phân theo room: hotel-{id})
        ▼
┌──────────────────────────────────────────────┐
│  iot-dashboard (React — Port 6000)           │
│                                              │
│  Zustand Store                               │
│  ├─ hotelStore: hotel đang chọn             │
│  ├─ roomStore: Map<roomId, RoomState>        │
│  ├─ alertStore: Alert[]                      │
│  └─ socketStore: connected | reconnecting    │
└──────────────────────────────────────────────┘
```

### 9.1 Mock-first Strategy
```
Giai đoạn 1 (Hiện tại — chưa có IoT API)
  IOT_MODE=mock → MockIotConnector
  ├─ Sinh 30 phòng giả với trạng thái ngẫu nhiên
  ├─ Thay đổi device state mỗi 10-30s
  ├─ Tự sinh alert mỗi vài phút
  └─ Giao diện đầy đủ, WS realtime hoạt động

Giai đoạn 2 (Khi có IoT API)
  IOT_MODE=real → RealIotConnector
  └─ Swap connector, UI không thay đổi gì
```

### 9.2 Xử lý mất kết nối
```
WebSocket ngắt
  → Auto reconnect (1s → 2s → 4s → 8s → max 30s)
  → Banner "Đang kết nối lại..."
  → Fallback: polling REST /api/v1/rooms mỗi 15s
  → Khi reconnect: fetch lại toàn bộ state
```

---

## 10. UI Pages

### 10.1 Dashboard — Tổng quan đa khách sạn

```
[🏨 Tất cả khách sạn ▼]              Realtime ● 14:32:08

┌────────┬────────┬────────┬────────┬────────┐
│Tổng KS │T.phòng │Có khách│ Trống  │Cảnh báo│
│   5    │   52   │  35    │  14    │  🔴 5  │
└────────┴────────┴────────┴────────┴────────┘

┌─ Tỉ lệ phòng ─┬─ Tiêu thụ điện ─┬─ Cảnh báo active ──┐
│  Donut chart  │  Line chart     │ 🔴 P301 cửa mở 20ph │
│  Có khách 67% │  Theo giờ hôm   │ 🟠 P418 nhiệt 36°C  │
│  Trống 27%    │  nay            │ 🟡 P215 offline      │
└───────────────┴─────────────────┴─────────────────────┘

┌─ Trạng thái theo khách sạn ────────────────────────────┐
│ Elcom Demo (15)      ■■■■■■■■■□□□□□□  8 có khách │ 🔴2│
│ Treetopia (18)       ■■■■■■■■■■■■□□□□ 12 có khách│ 🟡1│
│ Sunshine (16)        ■■■■■■■■■■■□□□□□ 11 có khách│ ✅ │
└────────────────────────────────────────────────────────┘
```

### 10.2 Room Map — Sơ đồ phòng ⭐ Trang chính

```
[🏨 The Sunshine Sanctuary ▼]  [Tầng: Tất cả ▼]  [Trạng thái ▼]  [🔍 Tìm]

● Có khách  □ Trống  ◐ Đã đặt  ⚠ Cảnh báo  ▣ Khu chung

┌─ Tầng 5 (8 phòng) ─────────────────────────────────┐
│  [501●][502⚠][503□][504●][505□][506□][507●][508●]  │
└─────────────────────────────────────────────────────┘
┌─ Tầng 4 (8 phòng) ─────────────────────────────────┐
│  [401●][402□][403●][404⚠][405□][406●][407□][408●]  │
└─────────────────────────────────────────────────────┘

--- Click phòng → Drawer bên phải ---

┌─ Phòng 502 — Deluxe ──────────────────┐
│ ⚠️ CỬA MỞ 20 PHÚT                    │
├───────────────────────────────────────┤
│ 👤 Nguyễn Văn A                       │
│ Check-in:  15/04/2026 14:00           │
│ Check-out: 17/04/2026 12:00           │
│ Booking: BK20260415001                │
├───────────────────────────────────────┤
│ THIẾT BỊ              [Reset tất cả] │
│ 💡 Đèn chính    ●────  [════●════]80%│
│ 💡 Đèn ngủ      ○────  Đang tắt      │
│ ❄️  Điều hòa     ●────  Cool 24°C    │
│    [16──────────────────────────30]  │
│ 📺 TV            ●────  Đang bật     │
│ 🚪 Cửa          ⚠️ ĐANG MỞ          │
│ 👁️  Cảm biến     ✓ CÓ NGƯỜI         │
├───────────────────────────────────────┤
│ KỊCH BẢN NHANH                       │
│ [🌙 Ngủ]  [☀️ Sáng]  [❄️ Mát]       │
└───────────────────────────────────────┘
```

### 10.3 Devices — Danh sách thiết bị

```
[KS: Sunshine ▼] [Tầng ▼] [Loại ▼] [Online/Offline ▼]

┌────┬──────────┬────────┬────────────┬──────────┬─────────┐
│Phòng│Tên TB   │Loại    │Trạng thái  │Cập nhật  │Thao tác │
├────┼──────────┼────────┼────────────┼──────────┼─────────┤
│301 │Đèn chính │Đèn     │🟢 Bật 80% │2s trước  │[Điều khiển]│
│301 │Điều hòa  │AC      │🟢 24°C    │5s trước  │[Điều khiển]│
│301 │Cửa phòng │Cảm biến│⚠️ Đang mở │2ph trước │[Xem log]│
│302 │Đèn chính │Đèn     │⭕ Tắt     │1ph trước │[Điều khiển]│
│502 │Smart Lock│Khóa    │🔴 Offline │10ph trước│[Xem log]│
└────┴──────────┴────────┴────────────┴──────────┴─────────┘
```

### 10.4 Scenes — Quản lý kịch bản

```
[KS: Sunshine Sanctuary ▼]                    [+ Tạo kịch bản]

┌──────────────────────────────────────────────────────────┐
│ 🟢 Check-in        [Tự động][Hoạt động]   [Sửa][Xóa]   │
│    Bật đèn 80%, AC 25°C Cool, TV màn hình chào          │
│    Trigger: Khi khách check-in                           │
│    Đã chạy: 47 lần | Lần cuối: hôm nay 14:32            │
├──────────────────────────────────────────────────────────┤
│ 🌙 Chế độ ngủ      [Thủ công][Hoạt động]  [Sửa][Xóa]   │
│    Đèn ngủ 20%, Tắt đèn chính, AC 26°C, Tắt TV         │
├──────────────────────────────────────────────────────────┤
│ 🔴 Check-out       [Tự động][Hoạt động]   [Sửa][Xóa]   │
│    Tắt tất cả thiết bị                                  │
│    Trigger: Khi khách check-out                          │
├──────────────────────────────────────────────────────────┤
│ 💚 Tiết kiệm điện  [Tự động][Hoạt động]   [Sửa][Xóa]   │
│    Tắt đèn, nâng AC lên 28°C                            │
│    Trigger: Không có người 30 phút                       │
└──────────────────────────────────────────────────────────┘

--- Modal Tạo/Sửa kịch bản ---
Tên: [__________________]  Icon: [🌙▼]  Màu: [●▼]
Loại: [Tự động ▼]   Áp dụng cho: [Từng phòng ▼]
Trigger: [Không có người ▼]
Điều kiện: Sau [30] phút

HÀNH ĐỘNG:                         [+ Thêm hành động]
1. Thiết bị: [Đèn ▼]  Action: [Tắt ▼]      Delay: [0]s [Xóa]
2. Thiết bị: [AC ▼]   Action: [Đặt nhiệt▼] Nhiệt: [28°C]
                                            Delay: [5]s [Xóa]
                                   [Hủy] [Lưu kịch bản]
```

### 10.5 Alerts — Cảnh báo

```
[KS: Tất cả ▼]       Active (5)          Tab: [Active | Lịch sử]

🔴 CRITICAL  Sunshine / P502  Cửa mở 20 phút    16:45  [Xử lý]
🟠 HIGH      Treetopia / P418 Nhiệt độ 36°C      16:30  [Xử lý]
🟡 MEDIUM    Elcom / P215     Thiết bị offline   16:15  [Xử lý]

--- Lịch sử ---
Filter: [Từ ngày] [Đến ngày] [KS ▼] [Phòng] [Loại ▼] [Mức độ ▼]

Table: Thời gian | KS | Phòng | Loại | Mức | Xử lý sau | Người xử lý
```

### 10.6 Settings — Cấu hình (Admin)

```
Tab: [Kết nối IoT] [Quản lý phòng] [Thiết bị] [Thông báo]

--- Kết nối IoT ---
IoT Mode:        [● Mock  ○ Real]
WS URL:          [wss://iot-provider.com/ws]
API URL:         [https://iot-provider.com/api]
API Key:         [****************************]
Trạng thái:      🟢 Đã kết nối — Latency: 45ms
                 [Test kết nối]

--- Quản lý phòng (theo KS) ---
[KS: Sunshine ▼]
Table: Phòng | Tầng | IoT Room ID | Gateway | [Sửa]
[Import từ CSV]  [Sync từ eBot Rooms]

--- Thiết bị ---
[Phòng: 301 ▼]
Table: Tên | Loại | Device ID | Điều khiển | Thứ tự | [Sửa][Xóa]
[+ Thêm thiết bị]
```

---

## 11. Tích hợp với ebot-api (Booking Events)

```typescript
// iot-api subscribe Redis — cùng channel với ebot-api
redis.subscribe('ebot:events:pms')

// Khi khách check-in → chạy scene "checkin" cho phòng đó
on('booking.checked_in', (event) => {
  const { roomNumber, hotelId } = event.data;
  sceneEngine.trigger('checkin', hotelId, roomNumber);
})

// Khi khách check-out → chạy scene "checkout"
on('booking.checked_out', (event) => {
  const { roomNumber, hotelId } = event.data;
  sceneEngine.trigger('checkout', hotelId, roomNumber);
})
```

---

## 12. Deployment

```
Server: 10.8.1.159

Thư mục:
  /var/www/iot-api/          # NestJS backend
  /var/www/iot-dashboard/    # React build

PM2 (user elcom):
  iot-api → port 6001

Nginx:
  iot.hotel.vn      → /var/www/iot-dashboard/   (React SPA)
  iot.hotel.vn/api  → localhost:6001             (NestJS API)
  iot.hotel.vn/ws   → localhost:6001             (Socket.io)

.env (iot-api):
  PORT=6001
  DATABASE_URL=postgresql://smart_hotel_iot:Elcom!@#321@10.8.1.11:5432/eBotPms01
  REDIS_URL=redis://10.8.0.14:6379
  JWT_SECRET=...                   # Dùng chung với ebot-api
  IOT_MODE=mock                    # mock | real
  IOT_WS_URL=wss://...             # Khi có API thật
  IOT_API_URL=https://...          # Khi có API thật
  IOT_API_KEY=...                  # Khi có API thật
```

---

## 13. Checklist phát triển

### Phase 1 — Setup & Mock Data
- [ ] Init NestJS project `iot-api` (port 6001)
- [ ] Init React + Vite project `iot-dashboard` (port 6000)
- [ ] Prisma schema 7 bảng IoT mới + connect DB thật
- [ ] MockIotConnector: sinh data 3 tầng 30 phòng
- [ ] Layout: topbar, sidebar, routing
- [ ] HotelSelector component (multi-hotel)

### Phase 2 — Room Map
- [ ] API GET /rooms (combine ebot_rooms + mock IoT state)
- [ ] Room grid theo tầng
- [ ] Room card màu theo trạng thái
- [ ] Filter: tầng / trạng thái / tìm kiếm
- [ ] Room Drawer: booking info + device list

### Phase 3 — Realtime
- [ ] Socket.io gateway (backend)
- [ ] MockIotConnector tự thay đổi state mỗi 10-30s
- [ ] useSocket hook + Zustand stores
- [ ] Reconnect + fallback polling

### Phase 4 — Điều khiển thiết bị
- [ ] API POST /devices/:id/control
- [ ] Optimistic UI update
- [ ] iot_control_logs ghi log
- [ ] Rollback UI khi lỗi

### Phase 5 — Scenes
- [ ] CRUD scenes API + UI
- [ ] SceneBuilder modal
- [ ] SceneEngine: execute actions
- [ ] Auto-trigger từ booking events (Redis)

### Phase 6 — Alerts & Dashboard
- [ ] Alert realtime push
- [ ] Alert history + resolve
- [ ] Dashboard KPI + Charts đa khách sạn
- [ ] Notification badge

### Phase 7 — Settings & Admin
- [ ] Admin: cấu hình IoT rooms
- [ ] Admin: cấu hình thiết bị
- [ ] Import rooms từ CSV
- [ ] Sync rooms từ ebot_rooms
- [ ] Swap MockConnector → RealConnector

---

## 14. Ghi chú quan trọng

| Vấn đề | Giải pháp |
|--------|----------|
| Chưa có IoT provider API | Dùng `IOT_MODE=mock`, swap sau |
| DB dùng chung với eBot | Chỉ đọc bảng eBot, không sửa |
| Multi-hotel phân quyền | Tái sử dụng `user_hotel_access` |
| Auth | Tái sử dụng `admin_users` + JWT secret chung |
| ebot_rooms đã có room data | Không tạo lại, dùng `iot_room_configs` để extend |

---

*Cập nhật lần cuối: 2026-04-16 — DB thực tế đã kiểm tra và tích hợp vào thiết kế.*
