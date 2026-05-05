# SmartHotel IoT — Layer 3 API (Backend-Core)

Tài liệu API của **Backend-Core** dành cho team **Layer 4 (Frontend)**.

> **Phiên bản:** 1.1

---

## Trạng thái nhóm endpoint

| Nhóm | Trạng thái | Ghi chú |
|------|-----------|---------|
| Health | ✅ Production-ready | Không phụ thuộc Layer 2 |
| Auth — login | ✅ Mock | Chấp nhận mọi credential — cần implement thật trước khi lên production |
| Auth — API Keys | ⚠️ In-memory | Data **mất khi restart** — chưa có persistence |
| Rooms | ✅ Production-ready | Layer 2 hỗ trợ đầy đủ |
| Room Snapshot | ✅ Production-ready | Layer 2 hỗ trợ đầy đủ |
| Devices — Điều khiển | ✅ Production-ready | Layer 2 hỗ trợ đầy đủ |
| Devices — Activity Log | ⚠️ In-memory | `GET /devices/{id}/logs` — log **mất khi restart** |
| Device Management | ✅ Production-ready | Layer 2 hỗ trợ đầy đủ |
| Scenes | ✅ Production-ready | Layer 2 hỗ trợ đầy đủ |
| Scene Templates | ✅ Production-ready | Layer 2 hỗ trợ đầy đủ |
| Alerts | ✅ Production-ready | Layer 2 hỗ trợ đầy đủ |
| Admin | ✅ Production-ready | Layer 2 hỗ trợ đầy đủ |
| Scheduled Scenes | ⚠️ In-memory | Lịch **mất khi restart** — cần persist vào DB trước production |
| Realtime SSE | ✅ Production-ready | Layer 3 nội bộ |
| Webhooks | ⚠️ Stub | In-memory + `test`/`replay` không gửi HTTP thực — cần implement thật |
| Automation Rules | ⚠️ Chỉ đọc | Layer 2 chưa có CRUD endpoint — chỉ `GET` list |
| Events — sensor | ⚠️ Internal | Dành cho Layer 2 → Layer 3, không phải Layer 4 |

---

## Thông tin chung

| Mục | Giá trị |
|-----|---------|
| Base URL (dev) | `http://localhost:8010` |
| Prefix | `/api/v1` |
| Content-Type | `application/json` |
| Auth header | *(đang phát triển — hiện tại chưa bắt buộc)* |

### Format lỗi

Mọi lỗi đều trả theo cấu trúc:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Room 999 not found",
    "message_vi": "Room 999 not found"
  },
  "request_id": "abc-123"
}
```

| HTTP | `code` | Ý nghĩa |
|------|--------|---------|
| 400 | `INVALID_REQUEST` | Request sai format |
| 401 | `UNAUTHORIZED` | Chưa xác thực |
| 404 | `NOT_FOUND` | Không tìm thấy |
| 503 | `UPSTREAM_UNAVAILABLE` | Layer 2 không phản hồi |
| 504 | `UPSTREAM_TIMEOUT` | Layer 2 timeout |
| 500 | `INTERNAL_ERROR` | Lỗi hệ thống |

---

## Mục lục

- [Health](#health)
- [Auth](#auth)
- [Rooms — Trạng thái & Config](#rooms--trạng-thái--config)
- [Room Snapshot — Trạng thái đã lưu](#room-snapshot--trạng-thái-đã-lưu)
- [Devices — Điều khiển](#devices--điều-khiển)
- [Device Management — Quản lý thiết bị](#device-management--quản-lý-thiết-bị)
- [Scenes — Kịch bản](#scenes--kịch-bản)
- [Scene Templates — Template kịch bản](#scene-templates--template-kịch-bản)
- [Alerts — Cảnh báo](#alerts--cảnh-báo)
- [Admin](#admin)
- [Scheduled Scenes — Lịch chạy tự động](#scheduled-scenes--lịch-chạy-tự-động)
- [Automation Rules — Xem rule tự động](#automation-rules--xem-rule-tự-động)
- [Events — Nhận sự kiện từ Layer 2](#events--nhận-sự-kiện-từ-layer-2)
- [Realtime — SSE Stream](#realtime--sse-stream)
- [Webhooks — Đăng ký nhận event](#webhooks--đăng-ký-nhận-event)

---

## Health

### GET `/health`

Kiểm tra service còn chạy không. Không cần auth.

**Response:**
```json
{ "status": "ok" }
```

---

## Auth

### POST `/api/v1/auth/login`

Đăng nhập lấy token.

**Request:**
```json
{
  "email": "admin@hotel.com",
  "password": "secret"
}
```

**Response:**
```json
{
  "ok": true,
  "data": {
    "access_token": "mock-jwt-abc123...",
    "token_type": "bearer",
    "expires_in": 3600,
    "user": { "email": "admin@hotel.com", "role": "manager" }
  }
}
```

---

### GET `/api/v1/api-keys?hotelId=`

Danh sách API key của hotel.

**Query params:** `hotelId` (bắt buộc)

**Response:**
```json
{
  "ok": true,
  "data": [
    {
      "id": "a1b2c3d4",
      "hotelId": 16,
      "scopes": ["control", "read"],
      "keyPrefix": "sk_live_ab",
      "revoked": false,
      "expiresAt": "2027-05-01T00:00:00Z"
    }
  ]
}
```

---

### POST `/api/v1/api-keys`

Tạo API key mới.

**Request:**
```json
{
  "hotel_id": 16,
  "scopes": ["control", "read"]
}
```

**Response:**
```json
{
  "ok": true,
  "data": {
    "id": "a1b2c3d4",
    "key": "sk_live_abc123...",
    "meta": { "hotelId": 16, "scopes": ["control", "read"] }
  }
}
```

> ⚠️ `key` chỉ hiển thị 1 lần — lưu lại ngay.

---

### PATCH `/api/v1/api-keys/{key_id}/revoke`

Thu hồi API key.

**Response:** `{ "ok": true, "data": { "revoked": true } }`

---

### DELETE `/api/v1/api-keys/{key_id}`

Xóa API key.

**Response:** `{ "ok": true }`

---

## Rooms — Trạng thái & Config

### GET `/api/v1/rooms/{hotel_id}/{room_number}/full-state` ⭐

Lấy trạng thái đầy đủ của phòng — gộp DB config + live state từ IoT platform.

> Dùng endpoint này cho **dashboard phòng**. Trả về tên thiết bị, role, sortOrder kèm trạng thái thực tế.

**Response:**
```json
{
  "ok": true,
  "data": {
    "roomNumber": "101",
    "hasOccupancy": true,
    "lastUpdated": "2026-05-01T10:00:00Z",
    "devices": [
      {
        "deviceId": "linh_SIZ-F84477FFFE3D2E3D",
        "deviceName": "Máy lạnh phòng ngủ",
        "deviceType": "ac_controller",
        "deviceRole": "ac",
        "isControllable": true,
        "sortOrder": 1,
        "isOnline": true,
        "power": "on",
        "temperature": 25,
        "mode": "cool",
        "fanSpeed": "auto",
        "brightness": null,
        "position": null,
        "isOpen": null,
        "hasMotion": null
      },
      {
        "deviceId": "acis_RE4-5_ch1",
        "deviceName": "Đèn phòng ngủ",
        "deviceType": "switch",
        "deviceRole": "lighting",
        "isControllable": true,
        "sortOrder": 2,
        "isOnline": true,
        "power": "off",
        "temperature": null,
        "mode": null,
        "fanSpeed": null,
        "brightness": null,
        "position": null,
        "isOpen": null,
        "hasMotion": null
      }
    ]
  }
}
```

---

### GET `/api/v1/rooms/{hotel_id}/{room_number}/state`

Lấy live state thuần (không kèm tên, role từ DB).

**Response:**
```json
{
  "ok": true,
  "data": {
    "iotRoomId": "48",
    "hasOccupancy": true,
    "devices": [
      { "deviceId": "light_01", "deviceType": "switch", "power": "on", "online": true },
      { "deviceId": "ac_main", "deviceType": "ac_controller", "power": "on", "temperature": 24, "mode": "cool", "online": true }
    ],
    "lastUpdated": "2026-05-01T10:00:00Z"
  }
}
```

---

### POST `/api/v1/rooms/{hotel_id}/states`

Lấy trạng thái nhiều phòng trong 1 call.

> Dùng cho **HO Desk dashboard** cần load tất cả phòng cùng lúc.

**Request:**
```json
{ "room_numbers": ["101", "102", "201"] }
```

**Response:**
```json
{
  "ok": true,
  "data": {
    "101": { "hasOccupancy": true, "devices": [] },
    "102": { "hasOccupancy": false, "devices": [] },
    "201": { "hasOccupancy": false, "devices": [] }
  }
}
```

---

### GET `/api/v1/rooms/{hotel_id}/{room_number}/config`

Lấy config DB của phòng + danh sách thiết bị đã đăng ký.

**Response:**
```json
{
  "ok": true,
  "data": {
    "ebotRoomId": 1,
    "ebotHotelId": 16,
    "roomNumber": "101",
    "floorLabel": "Tầng 1",
    "isActive": true,
    "devices": [
      { "id": 1, "deviceId": "light_01", "deviceType": "switch", "name": "Đèn chính", "active": true }
    ]
  }
}
```

---

### GET `/api/v1/rooms?hotelId=`

Danh sách phòng của hotel.

**Query params:** `hotelId` (bắt buộc), `roomNumber` (tuỳ chọn — lọc 1 phòng cụ thể)

**Response:**
```json
{
  "ok": true,
  "data": [
    { "ebotRoomId": 1, "roomNumber": "101", "floorLabel": "Tầng 1", "isActive": true }
  ]
}
```

---

### POST `/api/v1/rooms`

Tạo hoặc cập nhật config phòng (idempotent theo `ebot_room_id`).

**Request:**
```json
{
  "hotel_id": 16,
  "ebot_room_id": 1001,
  "room_number": "101",
  "floor_label": "Tầng 1",
  "notes": "Phòng VIP"
}
```

**Response:**
```json
{ "id": 1, "ebotRoomId": 1001, "roomNumber": "101", "isActive": true }
```

---

## Room Snapshot — Trạng thái đã lưu

Snapshot lưu trạng thái hiện tại của phòng để restore sau (dùng trong automation rule `snapshot_and_energy_save` / `restore_snapshot`).

### GET `/api/v1/rooms/{hotel_id}/{room_number}/snapshot`

Lấy snapshot đang lưu của phòng.

**Response khi có snapshot:**
```json
{
  "ok": true,
  "data": {
    "snapshot": {
      "hasOccupancy": true,
      "devices": [
        { "deviceId": "light_01", "power": "on", "brightness": 80 },
        { "deviceId": "ac_main", "power": "on", "temperature": 24, "mode": "cool" }
      ],
      "lastUpdated": "2026-05-01T09:00:00Z"
    },
    "expiresAt": "2026-12-31T23:59:59Z"
  }
}
```

**Response khi không có snapshot:** `{ "ok": true, "data": null }`

---

### POST `/api/v1/rooms/{hotel_id}/{room_number}/snapshot`

Chụp và lưu trạng thái hiện tại của phòng. Gọi trước khi tắt thiết bị.

**Response:**
```json
{ "ok": true, "data": { "saved": true } }
```

---

### DELETE `/api/v1/rooms/{hotel_id}/{room_number}/snapshot`

Xóa snapshot đã lưu. Gọi sau khi restore xong hoặc khi khách check-out.

**Response:**
```json
{ "ok": true, "data": { "deleted": true } }
```

---

## Devices — Điều khiển

### POST `/api/v1/devices/{device_id}/commands`

Gửi lệnh điều khiển 1 thiết bị.

**Request:**
```json
{
  "hotel_id": 16,
  "room_number": "101",
  "action": "SET_TEMPERATURE",
  "value": 24,
  "performed_by": "staff"
}
```

| `action` | `value` | Thiết bị |
|----------|---------|---------|
| `TURN_ON` / `TURN_OFF` | — | Mọi thiết bị |
| `SET_BRIGHTNESS` | `0–100` | Đèn dimmer |
| `SET_TEMPERATURE` | `16–30` | Điều hòa |
| `SET_MODE` | `"cool"/"heat"/"fan"/"auto"/"dry"` | Điều hòa |
| `SET_FAN_SPEED` | `"auto"/"1"/"2"/"3"` | Điều hòa |
| `OPEN` / `CLOSE` / `STOP` | — | Rèm |
| `SET_POSITION` | `0–100` | Rèm |
| `LOCK` / `UNLOCK` | — | Khóa cửa |

**Response:**
```json
{
  "ok": true,
  "data": {
    "deviceId": "acis_RE4-5_ch1",
    "action": "TURN_ON",
    "controlResult": { "ok": true }
  }
}
```

---

### POST `/api/v1/devices/commands/batch`

Gửi cùng 1 lệnh đến nhiều thiết bị cùng lúc.

**Request:**
```json
{
  "hotel_id": 16,
  "room_number": "101",
  "targets": ["light_01", "light_02", "light_03"],
  "action": "TURN_OFF",
  "value": null,
  "performed_by": "automation"
}
```

**Response:**
```json
{
  "ok": true,
  "data": {
    "results": [
      { "deviceId": "light_01", "status": "acknowledged" },
      { "deviceId": "light_02", "status": "acknowledged" },
      { "deviceId": "light_03", "status": "failed", "error": "device offline" }
    ]
  }
}
```

---

### GET `/api/v1/devices/{device_id}/logs?limit=`

Lịch sử lệnh điều khiển thiết bị (in-memory, giới hạn 200).

**Response:**
```json
{ "ok": true, "data": [ { "type": "command", "deviceId": "light_01", "action": "TURN_ON" } ] }
```

---

## Device Management — Quản lý thiết bị

### GET `/api/v1/device-management/devices?hotelId=&roomNumber=`

Danh sách thiết bị theo hotel hoặc phòng.

**Response:**
```json
{ "ok": true, "data": [ { "id": 1, "deviceId": "light_01", "deviceType": "switch", "roomNumber": "101" } ] }
```

---

### GET `/api/v1/device-management/devices/{device_db_id}`

Lấy thông tin 1 thiết bị theo ID DB.

**Response:**
```json
{ "ok": true, "data": { "id": 1, "deviceId": "light_01", "deviceType": "switch", "active": true } }
```

---

### GET `/api/v1/device-management/{hotel_id}/discover`

Quét thiết bị từ platform IoT. Dùng khi setup phòng mới.

> ⚠️ Gọi thẳng platform — có thể chậm 1–3s.

**Response:**
```json
{ "ok": true, "data": [ { "deviceId": "SIZ-F84477", "deviceType": "ac_controller", "name": "Máy lạnh", "online": true } ] }
```

---

### GET `/api/v1/device-management/{hotel_id}/devices/{device_id}/channels`

Lấy danh sách channel của thiết bị ACIS.

**Response:**
```json
{
  "ok": true,
  "data": [
    { "index": 1, "name": "Downlight", "channelId": "Q6mfOlW..." },
    { "index": 2, "name": "Đèn Ray 1", "channelId": "SOXbqZ9..." }
  ]
}
```

---

### POST `/api/v1/device-management/{hotel_id}/devices/{device_id}/ping`

Kiểm tra thiết bị có online không.

**Response:**
```json
{ "ok": true, "data": { "deviceId": "light_01", "online": true, "latencyMs": 45 } }
```

---

### POST `/api/v1/device-management/{hotel_id}/devices/add` ⭐

Thêm thiết bị mới — **unified endpoint**, Layer 4 không cần biết platform.

**Request — Linh/Tuya:**
```json
{
  "room_number": "101",
  "device_type": "ac_controller",
  "device_name": "Máy lạnh phòng ngủ",
  "device_role": "ac",
  "is_controllable": true,
  "sort_order": 1,
  "device_identifier": "SIZ-F84477FFFE3D2E3D"
}
```

**Request — ACIS (có `channel_index`):**
```json
{
  "room_number": "101",
  "device_type": "switch",
  "device_name": "Đèn downlight",
  "device_role": "lighting",
  "is_controllable": true,
  "sort_order": 2,
  "device_identifier": "RE4-5",
  "channel_index": 1
}
```

**Request — Sensor:**
```json
{
  "room_number": "101",
  "device_type": "motion_sensor",
  "device_name": "Cảm biến chuyển động",
  "is_controllable": false,
  "sort_order": 10,
  "device_identifier": "DSE-1",
  "channel_index": 2
}
```

| Field | Bắt buộc | Mô tả |
|-------|----------|-------|
| `room_number` | ✅ | Số phòng |
| `device_type` | ✅ | Xem bảng device types |
| `device_identifier` | ✅ | Linh: `SIZ-...` · Tuya: device ID · ACIS: tên thiết bị |
| `channel_index` | ACIS | Có = ACIS · Không có = Linh/Tuya |
| `platform` | — | `"linh"` hoặc `"tuya"` — chỉ cần khi hotel dùng cả 2 |

**Response:**
```json
{
  "ok": true,
  "data": {
    "id": 88,
    "deviceId": "linh_SIZ-F84477FFFE3D2E3D",
    "roomNumber": "101",
    "reloadRequired": true,
    "created": true
  }
}
```

> Nếu `reloadRequired: true` → gọi thêm `POST /device-management/{hotel_id}/reload`.

---

### POST `/api/v1/device-management/{hotel_id}/devices/register-acis`

Smart register ACIS — tự resolve physicalDeviceId và channelId.

**Request:**
```json
{
  "room_number": "101",
  "device_type": "switch",
  "device_name": "Downlight phòng ngủ",
  "device_role": "lighting",
  "sort_order": 1,
  "acis_device_name_or_id": "RE4-5",
  "channel_index": 1
}
```

**Response:**
```json
{
  "ok": true,
  "data": {
    "id": 82,
    "deviceId": "RE4-5_ch1",
    "physicalDeviceId": "1senJVq0a2nTWcLH...",
    "channelId": "1SQPKKrpffoc23fw...",
    "reloadRequired": false
  }
}
```

> `reloadRequired: false` — ACIS tự reload, không cần gọi thêm.

---

### PUT `/api/v1/device-management/devices/{device_db_id}`

Cập nhật thiết bị (tên, role, sortOrder, capabilities).

**Request:** (tất cả tuỳ chọn)
```json
{
  "device_name": "Đèn phòng ngủ (mới)",
  "device_role": "lighting",
  "sort_order": 3,
  "is_active": true
}
```

**Response:**
```json
{ "ok": true, "data": { "id": 1, "reloadRequired": true } }
```

---

### DELETE `/api/v1/device-management/devices/{device_db_id}`

Soft-delete thiết bị (`is_active = false`).

**Response:**
```json
{ "ok": true, "data": { "ok": true, "reloadRequired": true } }
```

---

### POST `/api/v1/device-management/{hotel_id}/reload`

Reload connector sau khi thêm/sửa/xóa thiết bị.

**Response:**
```json
{ "ok": true, "data": { "reloaded": true, "hotelId": 16 } }
```

---

## Scenes — Kịch bản

### GET `/api/v1/scenes?hotelId=`

Danh sách scene của hotel.

**Response:**
```json
{
  "ok": true,
  "data": [
    { "id": 1, "name": "Check-in", "actions": [] },
    { "id": 2, "name": "Tiết kiệm điện", "actions": [] }
  ]
}
```

---

### GET `/api/v1/scenes/{scene_id}`

Chi tiết 1 scene kèm toàn bộ actions.

**Response:**
```json
{
  "ok": true,
  "data": {
    "id": 1,
    "name": "Check-in",
    "ebotHotelId": 16,
    "roomNumber": "101",
    "actions": [
      { "deviceId": "ac_main", "action": "TURN_ON", "payload": { "temperature": 25 } },
      { "deviceId": "light_01", "action": "TURN_ON" }
    ]
  }
}
```

---

### POST `/api/v1/scenes/{scene_id}/execute`

Kích hoạt 1 scene — Layer 3 tự loop và gửi từng action xuống thiết bị.

**Request:**
```json
{
  "hotel_id": 16,
  "room_number": "101",
  "triggered_by": "staff"
}
```

| `triggered_by` | Giá trị |
|----------------|---------|
| `staff` | Nhân viên bấm thủ công |
| `automation` | Automation rule trigger |
| `schedule` | Lịch tự động |
| `api` | Gọi từ API |

**Response:**
```json
{
  "ok": true,
  "data": {
    "sceneId": 1,
    "status": "success",
    "actionsTotal": 3,
    "actionsFailed": 0
  }
}
```

| `status` | Ý nghĩa |
|----------|---------|
| `success` | Tất cả actions thành công |
| `partial` | Một số actions thất bại |
| `failed` | Toàn bộ actions thất bại |

---

## Scene Templates — Template kịch bản

### GET `/api/v1/scene-templates?hotelId=`

Danh sách template của hotel.

**Response:**
```json
{
  "ok": true,
  "data": [
    {
      "id": 1,
      "name": "Chào mừng khách check-in",
      "triggerType": "checkin",
      "instanceCount": 5,
      "isActive": true
    }
  ]
}
```

---

### GET `/api/v1/scene-templates/{template_id}`

Chi tiết 1 template kèm danh sách phòng đã apply.

**Response:**
```json
{
  "ok": true,
  "data": {
    "id": 1,
    "name": "Chào mừng khách check-in",
    "actions": [
      { "role": "ac", "action": "TURN_ON", "payload": { "temperature": 25 } },
      { "role": "lighting", "action": "TURN_ON" },
      { "role": "curtain", "action": "SET_POSITION", "payload": { "position": 50 } }
    ]
  }
}
```

---

### POST `/api/v1/scene-templates`

Tạo template mới.

**Request:**
```json
{
  "hotel_id": 16,
  "name": "Ngủ ngon",
  "description": "Cài đặt phòng ban đêm",
  "trigger_type": "schedule",
  "actions": [
    { "role": "lighting", "action": "TURN_OFF" },
    { "role": "ac", "action": "SET_TEMPERATURE", "payload": { "temperature": 26 } }
  ],
  "created_by": "admin"
}
```

| `trigger_type` | Ý nghĩa |
|---------------|---------|
| `checkin` | Khi khách nhận phòng |
| `checkout` | Khi khách trả phòng |
| `schedule` | Theo lịch |
| `manual` | Kích hoạt thủ công |
| `automation` | Automation rule |

**Device roles:**

| `role` | Thiết bị |
|--------|---------|
| `ac` | Điều hòa |
| `lighting` | Đèn chính |
| `curtain` | Rèm |
| `bedside_light_left` / `_right` | Đèn đầu giường |
| `bathroom_light` | Đèn toilet |
| `door_lock` | Khóa cửa |
| `speaker` | Loa |

**Response:** `{ "ok": true, "data": { "id": 3, "name": "Ngủ ngon" } }`

---

### PUT `/api/v1/scene-templates/{template_id}`

Cập nhật template. Tự động propagate sang phòng đã apply (trừ phòng có custom override).

**Request:** (tất cả tuỳ chọn)
```json
{
  "name": "Ngủ ngon v2",
  "actions": [
    { "role": "lighting", "action": "TURN_OFF" },
    { "role": "ac", "action": "SET_TEMPERATURE", "payload": { "temperature": 25 } }
  ]
}
```

**Response:** `{ "ok": true, "data": { "id": 3 } }`

---

### POST `/api/v1/scene-templates/{template_id}/apply`

Apply template cho 1 hoặc nhiều phòng — Layer 2 tự resolve role → device_id thật.

**Request:**
```json
{
  "hotel_id": 16,
  "room_numbers": ["101", "102", "103"]
}
```

**Response:**
```json
{
  "templateId": 1,
  "applied": [
    { "roomNumber": "101", "status": "ok", "sceneId": 10 },
    { "roomNumber": "102", "status": "ok", "sceneId": 11 },
    { "roomNumber": "999", "status": "error", "error": "Room not found" }
  ]
}
```

---

### GET `/api/v1/scene-templates/{template_id}/preview?hotelId=&roomNumber=`

Preview kết quả apply cho 1 phòng (không tạo scene thật).

**Response:**
```json
{
  "templateId": 1,
  "roomNumber": "101",
  "resolvedActions": [
    { "device_id": "ac_main_101", "action": "TURN_ON", "payload": { "temperature": 25 } },
    { "device_id": "light_main_101", "action": "TURN_ON" }
  ],
  "missingRoles": ["curtain"],
  "warnings": ["No device with role curtain found in room 101"]
}
```

---

### POST `/api/v1/scenes/{scene_id}/convert-to-template`

Convert scene có sẵn thành template — tự tra role của từng thiết bị.

**Request:**
```json
{
  "hotel_id": 16,
  "name": "Chào khách",
  "created_by": "admin"
}
```

**Response:** template object.

---

## Alerts — Cảnh báo

### GET `/api/v1/alerts/active?hotelId=&limit=`

Danh sách cảnh báo chưa xử lý.

**Query params:** `hotelId` (bắt buộc), `limit` (mặc định 50)

**Response:**
```json
{
  "ok": true,
  "data": [
    {
      "id": 1,
      "alertType": "door_open",
      "severity": "medium",
      "message": "Cửa phòng 101 mở quá lâu (>15 phút)",
      "roomNumber": "101",
      "deviceId": "door_sensor_1",
      "resolved": false,
      "createdAt": "2026-05-01T08:00:00Z"
    }
  ]
}
```

| `alertType` | Ý nghĩa |
|-------------|---------|
| `door_open` | Cửa mở quá lâu |
| `water_leak` | Rò nước |
| `temperature_high` | Nhiệt độ cao bất thường |
| `device_offline` | Thiết bị mất kết nối |

| `severity` | Mức độ |
|-----------|--------|
| `low` | Thấp |
| `medium` | Trung bình |
| `high` | Cao |
| `critical` | Khẩn cấp |

---

### PUT `/api/v1/alerts/{alert_id}/resolve`

Đánh dấu đã xử lý cảnh báo.

**Request:**
```json
{
  "resolved_by": "staff:reception",
  "resolved_note": "Nhân viên đã đến kiểm tra và đóng cửa"
}
```

**Response:**
```json
{ "ok": true, "data": { "id": 1, "resolvedAt": "2026-05-01T10:10:00Z" } }
```

---

### POST `/api/v1/alerts`

Tạo cảnh báo mới thủ công.

**Request:**
```json
{
  "hotel_id": 16,
  "room_number": "101",
  "alert_type": "door_open",
  "severity": "medium",
  "message": "Cửa phòng 101 mở quá lâu",
  "device_id": "door_sensor_1"
}
```

**Response:** `{ "ok": true, "data": { "id": 42 } }`

---

## Admin

### GET `/api/v1/admin/summary?hotelId=`

Tóm tắt trạng thái hệ thống — số platform, gateway, alert đang mở.

**Response:**
```json
{
  "ok": true,
  "data": {
    "hotelId": 16,
    "platforms": 2,
    "gateways": 3,
    "openAlerts": 5
  }
}
```

---

### GET `/api/v1/admin/platforms?hotelId=`

Danh sách platform IoT đang kết nối.

**Response:**
```json
{ "ok": true, "data": ["acis", "linh"] }
```

---

### GET `/api/v1/admin/hotels/{hotel_id}/gateways`

Danh sách gateway đang kết nối của hotel.

**Response:**
```json
{
  "ok": true,
  "data": [
    { "gatewayId": "10.8.1.158", "platform": "linh", "status": "online" },
    { "gatewayId": "acis-gw-01", "platform": "acis", "status": "online" }
  ]
}
```

---

### GET `/api/v1/admin/hotels/{hotel_id}/config`

Config IoT đầy đủ của hotel (platform, URL, API key ẩn).

**Response:**
```json
{
  "ok": true,
  "data": {
    "ebotHotelId": 16,
    "hotelName": "Grand Hotel",
    "platform": "linh",
    "linhUrl": "http://10.8.1.158:4100",
    "active": true
  }
}
```

---

### GET `/api/v1/admin/hotels/{hotel_id}/gateway-map/linh`

Bản đồ thiết bị → gateway của platform Linh.

**Response:**
```json
{
  "ok": true,
  "data": {
    "ROOM_101": {
      "gatewayId": "10.8.1.158",
      "devices": ["light_01", "ac_main"]
    }
  }
}
```

---

### POST `/api/v1/admin/reload-connector/{hotel_id}`

Reload connector sau khi đổi config hotel.

**Response:**
```json
{ "ok": true, "data": { "reloaded": true, "hotelId": 16 } }
```

---

### POST `/api/v1/admin/hotels/{hotel_id}/rooms/{room_number}/speaker`

Điều khiển loa trong phòng — Layer 3 tự tìm speaker, không cần biết deviceId.

**Request — Phát nhạc:**
```json
{
  "action": "PLAY_MUSIC",
  "urls": ["https://example.com/audio/welcome.mp3"],
  "volume": 40
}
```

**Request — Các action khác:**
```json
{ "action": "PAUSE" }
{ "action": "RESUME" }
{ "action": "STOP" }
{ "action": "SET_VOLUME", "volume": 60 }
```

**Response:**
```json
{ "ok": true, "deviceId": "linh_cast:4e2f7c26-317a-0f05-7536-3b859da00721" }
```

---

## Scheduled Scenes — Lịch chạy tự động

### GET `/api/v1/scheduled-scenes?hotelId=`

Danh sách lịch chạy scene tự động.

**Response:**
```json
{
  "ok": true,
  "data": [
    { "id": 1, "hotelId": 16, "sceneId": 2, "cron": "0 22 * * *", "enabled": true }
  ]
}
```

---

### POST `/api/v1/scheduled-scenes`

Tạo lịch chạy scene theo cron expression.

**Request:**
```json
{
  "hotel_id": 16,
  "scene_id": 2,
  "cron": "0 22 * * *",
  "enabled": true
}
```

Ví dụ cron: `"0 22 * * *"` = 22h mỗi ngày, `"0 6 * * 1-5"` = 6h các ngày thứ 2–6.

**Response:**
```json
{ "ok": true, "data": { "id": 1, "sceneId": 2, "cron": "0 22 * * *", "enabled": true } }
```

---

### PUT `/api/v1/scheduled-scenes/{item_id}`

Cập nhật lịch.

**Request:** (tuỳ chọn)
```json
{ "cron": "0 23 * * *", "enabled": false }
```

**Response:** `{ "ok": true, "data": { "id": 1, "cron": "0 23 * * *", "enabled": false } }`

---

### PATCH `/api/v1/scheduled-scenes/{item_id}/toggle`

Bật/tắt nhanh lịch.

**Response:** `{ "ok": true, "data": { "id": 1, "enabled": true } }`

---

### DELETE `/api/v1/scheduled-scenes/{item_id}`

Xóa lịch.

**Response:** `{ "ok": true }`

---

## Automation Rules — Xem rule tự động

> **Phạm vi hiện tại:** Layer 2 chỉ hỗ trợ đọc danh sách rules. CRUD (tạo / sửa / xoá) chờ Layer 2 bổ sung endpoint — Layer 4 chưa dùng được.

### GET `/api/v1/automation-rules?hotelId=`

Danh sách automation rules của hotel.

**Query params:** `hotelId` (bắt buộc), `room_number` (tuỳ chọn — lọc theo phòng cụ thể)

**Response:**
```json
{
  "ok": true,
  "data": [
    {
      "id": 1,
      "hotelId": 16,
      "roomNumber": null,
      "deviceType": "motion_sensor",
      "event": "motion_detected",
      "actionType": "execute_scene",
      "sceneId": 3,
      "isActive": true,
      "fireCount": 42,
      "lastFiredAt": "2026-04-25T08:30:00Z"
    }
  ]
}
```

> `roomNumber: null` = rule áp dụng cho **tất cả phòng** của hotel.

| `actionType` | Hành vi khi rule được kích hoạt |
|---|---|
| `execute_scene` | Kích hoạt scene (`sceneId`) |
| `snapshot_and_energy_save` | Chụp trạng thái + chạy scene tiết kiệm điện |
| `restore_snapshot` | Khôi phục trạng thái đã chụp trước đó |

---

## Events — Nhận sự kiện từ Layer 2

### POST `/api/v1/events/sensor?hotelId=&roomNumber=`

Layer 2 gọi endpoint này khi phát hiện sensor event. Layer 3 tự match automation rules và execute scene.

> ⚠️ Endpoint này dành cho **Layer 2 → Layer 3** (internal). Layer 4 không cần gọi trực tiếp.

**Query params:** `hotelId` (bắt buộc), `roomNumber` (bắt buộc)

**Auth header (khi `WEBHOOK_SECRET` được cấu hình):**
```
x-webhook-secret: <secret>
```
Nếu `WEBHOOK_SECRET` để trống (môi trường dev), header bị bỏ qua.

---

**Format ACIS** — Body chứa mảng `channels`, mỗi channel là 1 kênh của thiết bị:

```json
POST /api/v1/events/sensor?hotelId=16&roomNumber=101
x-webhook-secret: <secret>

{
  "source": "acis",
  "deviceId": "DSE-1",
  "updatedAt": "2026-04-29T10:00:00.000Z",
  "channels": [
    { "channelIndex": 1, "status": 1, "eventCode": "PIR" },
    { "channelIndex": 2, "status": 0, "eventCode": "CMD_OFF" }
  ]
}
```

Layer 3 tự map `eventCode → deviceType + event`:

| `eventCode` | `status` | `deviceType` | `event` |
|---|---|---|---|
| `PIR` | `1` | `motion_sensor` | `motion_detected` |
| `PIR` | `0` | `motion_sensor` | `motion_cleared` |
| `CMD_ON` | `1` | `switch` | `turned_on` |
| `CMD_OFF` | `0` | `switch` | `turned_off` |

`deviceId` trong automation sẽ là `{deviceId}_ch{channelIndex}` (ví dụ: `DSE-1_ch1`).

---

**Format Linh / generic** — Body chứa trực tiếp `deviceType` và `event`:

```json
POST /api/v1/events/sensor?hotelId=16&roomNumber=9999
x-webhook-secret: <secret>

{
  "source": "linh",
  "deviceId": "SIZ-F84477FFFE3D2E3D",
  "deviceType": "ac_controller",
  "event": "ac_state_changed",
  "payload": { "power": "on", "temperature": 24 },
  "timestamp": "2026-04-29T10:00:00.000Z"
}
```

---

**Response:**
```json
{ "ok": true, "data": { "rulesFired": 2 } }
```

---

## Realtime — SSE Stream

### GET `/api/v1/streams/events`

Kết nối Server-Sent Events để nhận push notification real-time từ Layer 3.

**Headers:** `Accept: text/event-stream`

**Event format:**
```
data: {"type": "device.command.acknowledged", "payload": {"deviceId": "light_01", "action": "TURN_ON"}}

event: heartbeat
data: {}
```

| Event type | Khi nào |
|-----------|---------|
| `device.command.acknowledged` | Sau khi gửi lệnh điều khiển thành công |
| `scene.executed` | Sau khi execute scene xong |
| `sensor.event.processed` | Sau khi Layer 3 xử lý sensor event |

**Ví dụ (JavaScript):**
```js
const es = new EventSource('http://localhost:8010/api/v1/streams/events');
es.onmessage = (e) => {
  const event = JSON.parse(e.data);
  console.log(event.type, event.payload);
};
```

> Heartbeat gửi mỗi 15s để giữ kết nối.

---

## Webhooks — Đăng ký nhận event

Layer 4 có thể đăng ký URL để nhận push notification khi có event.

### GET `/api/v1/webhooks`

Danh sách webhook đã đăng ký.

---

### POST `/api/v1/webhooks`

Đăng ký webhook mới.

**Request:**
```json
{
  "url": "https://your-frontend.com/hooks/iot",
  "secret": "your-secret-key",
  "events": ["device.command.acknowledged", "scene.executed"],
  "active": true
}
```

**Response:**
```json
{
  "ok": true,
  "data": {
    "id": "wh_abc123",
    "url": "https://your-frontend.com/hooks/iot",
    "events": ["device.command.acknowledged", "scene.executed"],
    "active": true
  }
}
```

---

### PUT `/api/v1/webhooks/{hook_id}`

Cập nhật webhook.

---

### DELETE `/api/v1/webhooks/{hook_id}`

Xóa webhook.

---

### POST `/api/v1/webhooks/{hook_id}/test`

Test webhook — gửi 1 event giả để kiểm tra kết nối.

**Response:** `{ "ok": true, "data": { "delivered": true, "status_code": 200 } }`

---

### GET `/api/v1/webhooks/{hook_id}/deliveries`

Lịch sử delivery của webhook.

---

### POST `/api/v1/webhooks/{hook_id}/replay`

Replay lại 1 delivery cụ thể.

**Request:** `{ "event_id": "evt_abc123" }`

---

## Tóm tắt tất cả endpoints

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/health` | Health check |
| POST | `/api/v1/auth/login` | Đăng nhập |
| GET | `/api/v1/api-keys` | Danh sách API key |
| POST | `/api/v1/api-keys` | Tạo API key |
| PATCH | `/api/v1/api-keys/{id}/revoke` | Thu hồi API key |
| DELETE | `/api/v1/api-keys/{id}` | Xóa API key |
| GET | `/api/v1/rooms/{hotel_id}/{room}/full-state` | **Trạng thái đầy đủ phòng** ⭐ |
| GET | `/api/v1/rooms/{hotel_id}/{room}/state` | Live state thuần |
| POST | `/api/v1/rooms/{hotel_id}/states` | Batch trạng thái nhiều phòng |
| GET | `/api/v1/rooms/{hotel_id}/{room}/config` | Config DB phòng |
| GET | `/api/v1/rooms` | Danh sách phòng |
| POST | `/api/v1/rooms` | Tạo/cập nhật phòng |
| GET | `/api/v1/rooms/{hotel_id}/{room}/snapshot` | Xem snapshot phòng |
| POST | `/api/v1/rooms/{hotel_id}/{room}/snapshot` | Chụp snapshot phòng |
| DELETE | `/api/v1/rooms/{hotel_id}/{room}/snapshot` | Xóa snapshot phòng |
| POST | `/api/v1/devices/{id}/commands` | Điều khiển thiết bị |
| POST | `/api/v1/devices/commands/batch` | Điều khiển nhiều thiết bị |
| GET | `/api/v1/devices/{id}/logs` | Log điều khiển |
| GET | `/api/v1/device-management/devices` | Danh sách thiết bị |
| GET | `/api/v1/device-management/devices/{id}` | Chi tiết thiết bị |
| GET | `/api/v1/device-management/{hotel_id}/discover` | Quét thiết bị từ platform |
| GET | `/api/v1/device-management/{hotel_id}/devices/{id}/channels` | Channel ACIS |
| POST | `/api/v1/device-management/{hotel_id}/devices/{id}/ping` | Ping thiết bị |
| POST | `/api/v1/device-management/{hotel_id}/devices/add` | **Thêm thiết bị (unified)** ⭐ |
| POST | `/api/v1/device-management/{hotel_id}/devices/register-acis` | Smart register ACIS |
| PUT | `/api/v1/device-management/devices/{id}` | Cập nhật thiết bị |
| DELETE | `/api/v1/device-management/devices/{id}` | Xóa thiết bị |
| POST | `/api/v1/device-management/{hotel_id}/reload` | Reload connector |
| GET | `/api/v1/scenes` | Danh sách scene |
| GET | `/api/v1/scenes/{id}` | Chi tiết scene |
| POST | `/api/v1/scenes/{id}/execute` | Kích hoạt scene |
| POST | `/api/v1/scenes/{id}/convert-to-template` | Chuyển scene → template |
| GET | `/api/v1/scene-templates` | Danh sách template |
| GET | `/api/v1/scene-templates/{id}` | Chi tiết template |
| POST | `/api/v1/scene-templates` | Tạo template |
| PUT | `/api/v1/scene-templates/{id}` | Cập nhật template |
| POST | `/api/v1/scene-templates/{id}/apply` | Apply template cho nhiều phòng |
| GET | `/api/v1/scene-templates/{id}/preview` | Preview apply |
| GET | `/api/v1/alerts/active` | Danh sách cảnh báo |
| PUT | `/api/v1/alerts/{id}/resolve` | Xử lý cảnh báo |
| POST | `/api/v1/alerts` | Tạo cảnh báo |
| GET | `/api/v1/admin/summary` | Tóm tắt hệ thống |
| GET | `/api/v1/admin/platforms` | Danh sách platform |
| GET | `/api/v1/admin/hotels/{id}/gateways` | Danh sách gateway |
| GET | `/api/v1/admin/hotels/{id}/config` | Config hotel |
| GET | `/api/v1/admin/hotels/{id}/gateway-map/linh` | Gateway map |
| POST | `/api/v1/admin/reload-connector/{id}` | Reload connector |
| POST | `/api/v1/admin/hotels/{id}/rooms/{room}/speaker` | Điều khiển loa ⭐ |
| GET | `/api/v1/scheduled-scenes` | Danh sách lịch |
| POST | `/api/v1/scheduled-scenes` | Tạo lịch |
| PUT | `/api/v1/scheduled-scenes/{id}` | Cập nhật lịch |
| PATCH | `/api/v1/scheduled-scenes/{id}/toggle` | Bật/tắt lịch |
| DELETE | `/api/v1/scheduled-scenes/{id}` | Xóa lịch |
| GET | `/api/v1/automation-rules` | Danh sách automation rules |

