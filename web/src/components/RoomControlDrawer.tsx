import React, { useState, useEffect } from 'react';
import {
  Drawer, Typography, Tag, Space, Switch, Slider, Button,
  message, Spin, Empty, Alert, Divider, Tooltip,
} from 'antd';
import { ApiOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import iotBCClient from '../api/iotBCClient';
import { Room } from '../types';

const { Text } = Typography;

// ── Device metadata ────────────────────────────────────────────────────────────
const DEVICE_ICONS: Record<string, string> = {
  light: '💡', ac: '❄️', ac_controller: '❄️', tv: '📺',
  switch: '🔌', door_lock: '🔒', door_sensor: '🚪',
  motion_sensor: '👁️', occupancy_sensor: '🚶',
  curtain: '🪟', dimmer: '🔆', speaker: '🔊', sensor: '📡',
};
const DEVICE_LABELS: Record<string, string> = {
  light: 'Đèn', ac: 'Điều hòa', ac_controller: 'Điều hòa', tv: 'TV',
  switch: 'Công tắc', door_lock: 'Khóa cửa', door_sensor: 'Cảm biến cửa',
  motion_sensor: 'Cảm biến CĐ', occupancy_sensor: 'Cảm biến người',
  curtain: 'Rèm cửa', dimmer: 'Dimmer', speaker: 'Loa', sensor: 'Cảm biến',
};

const SENSOR_TYPES = ['door_sensor', 'motion_sensor', 'occupancy_sensor', 'sensor'];
const TOGGLE_TYPES  = ['light', 'ac', 'ac_controller', 'tv', 'switch', 'dimmer', 'speaker'];

// ── Types ─────────────────────────────────────────────────────────────────────
interface DeviceState {
  power?: 'on' | 'off';
  brightness?: number;
  temperature?: number;
  mode?: string;
  isOpen?: boolean;
  hasMotion?: boolean;
  position?: number;
  isOnline?: boolean;
  volume?: number;
  track?: string;
  artist?: string;
}

interface IotDevice {
  deviceId: string;
  deviceType: string;
  deviceName?: string;
  isControllable: boolean;
  isOnline?: boolean | null;
  power?: 'on' | 'off' | null;
  temperature?: number | null;
  brightness?: number | null;
  position?: number | null;
  isOpen?: boolean | null;
  hasMotion?: boolean | null;
  volume?: number | null;
  capabilities?: Record<string, any>;
}

interface PingResult {
  isOnline: boolean;
  message: string;
  channels: { channelIndex: number; rawStatus: string }[];
  supported: boolean;
}

interface SceneAction {
  deviceId: string | null;
  deviceType: string;
  action: string;
}
interface Scene {
  id: number;
  sceneName: string;
  description?: string;
  icon?: string;
  color?: string;
  triggerType: 'manual' | 'checkin' | 'checkout' | 'schedule' | 'triggered';
  actions?: SceneAction[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function applyAction(cur: DeviceState, action: string, value?: any): DeviceState {
  const next = { ...cur };
  switch (action) {
    case 'TURN_ON':         next.power = 'on';  break;
    case 'TURN_OFF':        next.power = 'off'; break;
    case 'SET_BRIGHTNESS':  next.brightness = value; next.power = 'on'; break;
    case 'SET_TEMPERATURE': next.temperature = value; break;
    case 'SET_MODE':        next.mode = value; break;
    case 'OPEN':            next.position = 100; break;
    case 'CLOSE':           next.position = 0;   break;
    case 'SET_POSITION':    next.position = value; break;
    case 'SET_VOLUME':      next.volume = value; break;
  }
  return next;
}

// ── Component ─────────────────────────────────────────────────────────────────
interface Props {
  room: Room | null;
  open: boolean;
  onClose: () => void;
  hotelId: number | null;
}

const RoomControlDrawer: React.FC<Props> = ({ room, open, onClose, hotelId }) => {
  const queryClient = useQueryClient();
  const [devStates, setDevStates]   = useState<Record<string, DeviceState>>({});
  const [pingResults, setPingResults] = useState<Record<string, PingResult | 'loading'>>({});
  const [executingSceneId, setExecutingSceneId] = useState<number | null>(null);

  useEffect(() => { if (!open) { setDevStates({}); setPingResults({}); } }, [open]);

  // ── Full-state từ backend-core ────────────────────────────────────────────
  const { data: fullStateRaw, isLoading, isError, error } = useQuery({
    queryKey: ['iot-bc-full-state', hotelId, room?.roomNumber],
    queryFn: () => iotBCClient
      .get(`/rooms/${hotelId}/${room?.roomNumber}/full-state`)
      .then(r => r.data),
    enabled: !!(open && hotelId && room?.roomNumber),
    retry: false,
    staleTime: 30 * 1000,
  });

  const roomData     = fullStateRaw?.data;
  const devices: IotDevice[] = roomData?.devices ?? [];
  const hasOccupancy: boolean = roomData?.hasOccupancy ?? false;

  // Đồng bộ trạng thái ban đầu từ full-state (reset khi load lại)
  useEffect(() => {
    if (devices.length === 0) return;
    setDevStates(prev => {
      const next: Record<string, DeviceState> = {};
      devices.forEach(d => {
        // Giữ lại state optimistic nếu user vừa điều khiển
        next[d.deviceId] = prev[d.deviceId] ?? {
          isOnline:    d.isOnline    ?? undefined,
          power:       d.power       ?? undefined,
          temperature: d.temperature ?? undefined,
          brightness:  d.brightness  ?? undefined,
          position:    d.position    ?? undefined,
          isOpen:      d.isOpen      ?? undefined,
          hasMotion:   d.hasMotion   ?? undefined,
          volume:      d.volume      ?? undefined,
        };
      });
      return next;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullStateRaw]);

  // ── Ping ─────────────────────────────────────────────────────────────────
  const pingMutation = useMutation({
    mutationFn: (deviceId: string) =>
      iotBCClient
        .post(`/device-management/${hotelId}/devices/${deviceId}/ping`)
        .then(r => r.data?.data as PingResult),
    onMutate: (deviceId) => setPingResults(p => ({ ...p, [deviceId]: 'loading' })),
    onSuccess: (data, deviceId) => {
      setPingResults(p => ({ ...p, [deviceId]: data }));
      setDevStates(p => ({
        ...p,
        [deviceId]: { ...(p[deviceId] || {}), isOnline: data?.isOnline },
      }));
    },
    onError: (_e, deviceId) => {
      setPingResults(p => ({
        ...p,
        [deviceId]: { isOnline: false, message: 'Lỗi kết nối', channels: [], supported: false },
      }));
      setDevStates(p => ({
        ...p,
        [deviceId]: { ...(p[deviceId] || {}), isOnline: false },
      }));
    },
  });

  const acisDevices = devices.filter(d => d.capabilities?.platform === 'acis');

  // Auto-ping Acis devices sau khi load xong
  useEffect(() => {
    if (!open || acisDevices.length === 0) return;
    setPingResults({});
    acisDevices.forEach((d, i) => {
      setTimeout(() => pingMutation.mutate(d.deviceId), i * 300);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullStateRaw]);

  const pingAll = () => {
    setPingResults({});
    acisDevices.forEach((d, i) => {
      setTimeout(() => pingMutation.mutate(d.deviceId), i * 300);
    });
  };

  // ── Điều khiển thiết bị ───────────────────────────────────────────────────
  const controlMutation = useMutation({
    mutationFn: ({ deviceId, action, value }: { deviceId: string; action: string; value?: any }) =>
      iotBCClient.post(`/devices/${deviceId}/commands`, {
        hotel_id:    hotelId,
        room_number: room?.roomNumber,
        action,
        ...(value !== undefined ? { value } : {}),
      }),
    onSuccess: () => message.success('Điều khiển thành công', 1.5),
    onError: (err: any) => {
      const msg = err?.response?.data?.message || err?.message || 'Lỗi không xác định';
      message.error(`Điều khiển thất bại: ${msg}`, 2);
    },
  });

  const ctrl = (deviceId: string, action: string, value?: any) => {
    setDevStates(prev => ({
      ...prev,
      [deviceId]: applyAction(prev[deviceId] || {}, action, value),
    }));
    controlMutation.mutate({ deviceId, action, value });
  };

  // ── Scenes ────────────────────────────────────────────────────────────────
  const { data: scenesRaw } = useQuery({
    queryKey: ['iot-bc-scenes', hotelId],
    queryFn: () => iotBCClient
      .get('/scenes', { params: { hotel_id: hotelId } })
      .then(r => r.data),
    enabled: !!(open && hotelId),
    staleTime: 2 * 60 * 1000,
  });

  const allScenes: Scene[] = scenesRaw?.data ?? [];

  const currentDeviceIds   = new Set(devices.map(d => d.deviceId));
  const currentDeviceTypes = new Set(devices.map(d => d.deviceType));

  const visibleScenes = allScenes.filter(s => {
    const triggerOk = s.triggerType === 'manual'
      || (s.triggerType === 'checkin'  && hasOccupancy)
      || (s.triggerType === 'checkout' && hasOccupancy);
    if (!triggerOk) return false;
    if (!s.actions || s.actions.length === 0) return true;
    const hasSpecific = s.actions.some(a => !!a.deviceId);
    if (hasSpecific) {
      return s.actions.some(a => a.deviceId && currentDeviceIds.has(a.deviceId));
    }
    const genericTypes = s.actions.filter(a => !a.deviceId).map(a => a.deviceType);
    return genericTypes.every(t => currentDeviceTypes.has(t));
  });

  const executeMutation = useMutation({
    mutationFn: ({ sceneId }: { sceneId: number }) =>
      iotBCClient.post(`/scenes/${sceneId}/execute`, {
        hotel_id:    hotelId,
        room_number: room?.roomNumber,
        triggered_by: 'staff',
      }, { timeout: 30000 }).then(r => r.data),
    onMutate: ({ sceneId }) => setExecutingSceneId(sceneId),
    onSuccess: (data, { sceneId }) => {
      setExecutingSceneId(null);
      const scene = allScenes.find(s => s.id === sceneId);
      const name   = scene?.sceneName || 'Kịch bản';
      const status = data?.data?.status || data?.status;
      if (status === 'success') {
        message.success(`✅ ${name}: Thực thi thành công`, 2);
      } else if (status === 'partial') {
        message.warning(`⚠️ ${name}: Thực thi một phần`, 2);
      } else {
        message.error(`❌ ${name}: Thực thi thất bại`, 2);
      }
      queryClient.invalidateQueries({ queryKey: ['iot-bc-full-state', hotelId, room?.roomNumber] });
    },
    onError: (err: any) => {
      setExecutingSceneId(null);
      const status = err?.response?.status;
      const msg = err?.response?.data?.message || err?.message || 'Lỗi không xác định';
      message.error(`Không thể thực thi kịch bản (${status || 'network'}): ${msg}`, 4);
    },
  });

  if (!room) return null;

  const isNotFound = isError && (error as any)?.response?.status === 404;

  return (
    <Drawer
      title={
        <Space>
          <Text strong style={{ fontSize: 16 }}>Phòng {room.roomNumber}</Text>
          {!isLoading && roomData && (
            <Tag color={hasOccupancy ? 'blue' : 'default'}>
              {hasOccupancy ? 'Có khách' : 'Trống'}
            </Tag>
          )}
          {!isLoading && isNotFound && <Tag color="default">Chưa cấu hình IoT</Tag>}
        </Space>
      }
      placement="right"
      width={400}
      open={open}
      onClose={onClose}
      styles={{ body: { padding: '16px' } }}
    >
      {/* ── Loading ── */}
      {isLoading && (
        <div style={{ textAlign: 'center', padding: 48 }}>
          <Spin size="large" />
          <div style={{ marginTop: 12, color: '#888', fontSize: 13 }}>Đang tải thiết bị...</div>
        </div>
      )}

      {/* ── Phòng chưa cấu hình IoT (404) ── */}
      {!isLoading && isNotFound && (
        <Alert
          message="Phòng chưa cấu hình IoT"
          description={`Phòng ${room.roomNumber} chưa được đăng ký trong hệ thống SmartHotel IoT.`}
          type="info"
          showIcon
        />
      )}

      {/* ── Lỗi kết nối ── */}
      {!isLoading && isError && !isNotFound && (
        <Alert
          message="Không thể kết nối SmartHotel IoT"
          description="Kiểm tra lại kết nối hoặc thử lại sau."
          type="error"
          showIcon
        />
      )}

      {/* ── Kịch bản nhanh ── */}
      {!isLoading && !isError && roomData && visibleScenes.length > 0 && (
        <>
          <div style={{ marginBottom: 16 }}>
            <Space style={{ marginBottom: 8 }}>
              <ThunderboltOutlined style={{ color: '#faad14' }} />
              <Text strong>Kịch bản nhanh</Text>
            </Space>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {visibleScenes.map(scene => (
                <Button
                  key={scene.id}
                  size="small"
                  loading={executingSceneId === scene.id}
                  disabled={executeMutation.isPending}
                  onClick={() => executeMutation.mutate({ sceneId: scene.id })}
                  style={{
                    borderColor: scene.color || '#d9d9d9',
                    color: scene.color || '#374151',
                    background: scene.color ? `${scene.color}12` : undefined,
                  }}
                >
                  {scene.icon && <span style={{ marginRight: 4 }}>{scene.icon}</span>}
                  {scene.sceneName}
                </Button>
              ))}
            </div>
          </div>
          <Divider style={{ margin: '0 0 16px' }} />
        </>
      )}

      {/* ── Danh sách thiết bị ── */}
      {!isLoading && !isError && roomData && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text strong>Thiết bị</Text>
            <Space size={8}>
              <Text type="secondary" style={{ fontSize: 12 }}>{devices.length} thiết bị</Text>
              {acisDevices.length > 0 && (
                <Tooltip title="Kiểm tra trạng thái thiết bị Acis">
                  <Button
                    size="small"
                    icon={<ApiOutlined />}
                    onClick={pingAll}
                    loading={pingMutation.isPending}
                  >
                    Kiểm tra
                  </Button>
                </Tooltip>
              )}
            </Space>
          </div>

          {devices.length === 0 && (
            <Empty description="Chưa có thiết bị nào trong phòng này" />
          )}

          <Space direction="vertical" size={10} style={{ width: '100%' }}>
            {devices.map(device => {
              const rawState = devStates[device.deviceId] ?? null;
              const state    = rawState || {};
              const icon     = DEVICE_ICONS[device.deviceType]  || '📡';
              const label    = DEVICE_LABELS[device.deviceType] || device.deviceType;
              const isAcis   = device.capabilities?.platform === 'acis';
              const isOnline: boolean | null = rawState ? (rawState.isOnline !== false) : null;
              const isSensor = SENSOR_TYPES.includes(device.deviceType);
              const pending  = controlMutation.isPending;

              const borderColor = isOnline === false ? '#fecaca' : '#e8eaef';
              const bgColor     = isOnline === false ? '#fff5f5' : '#fff';

              return (
                <div
                  key={device.deviceId}
                  style={{
                    border: `1px solid ${borderColor}`,
                    borderRadius: 8,
                    padding: '10px 12px',
                    background: bgColor,
                    opacity: isOnline === false ? 0.75 : 1,
                  }}
                >
                  {/* ── Hàng tiêu đề ── */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Space size={8}>
                      <span style={{ fontSize: 20 }}>{icon}</span>
                      <div>
                        <Text strong style={{ fontSize: 13 }}>
                          {device.deviceName || label}
                        </Text>
                        <div style={{ display: 'flex', gap: 4, marginTop: 2 }}>
                          <Tag style={{ fontSize: 9, padding: '0 4px', margin: 0, lineHeight: '16px' }}>
                            {label}
                          </Tag>
                          {isOnline === false && (
                            <Tag color="error" style={{ fontSize: 9, padding: '0 4px', margin: 0, lineHeight: '16px' }}>
                              Offline
                            </Tag>
                          )}
                          {isOnline === null && (
                            <Tag color="default" style={{ fontSize: 9, padding: '0 4px', margin: 0, lineHeight: '16px' }}>
                              Chưa có trạng thái
                            </Tag>
                          )}
                        </div>
                      </div>
                    </Space>

                    <Space size={6}>
                      {/* Ping button — chỉ Acis devices */}
                      {isAcis && (() => {
                        const pr = pingResults[device.deviceId];
                        const isPinging = pr === 'loading';
                        const result = pr && pr !== 'loading' ? pr as PingResult : null;
                        const iconColor = result
                          ? (result.isOnline ? '#52c41a' : '#ff4d4f')
                          : '#d9d9d9';
                        const tooltipText = result
                          ? `${result.isOnline ? '🟢 Online' : '🔴 Offline'}: ${result.message}${result.channels.length ? ' | ' + result.channels.map(c => `Ch${c.channelIndex}: ${c.rawStatus}`).join(', ') : ''}`
                          : 'Ping phần cứng Acis';
                        return (
                          <Tooltip title={tooltipText} placement="left">
                            <Button
                              size="small"
                              type="text"
                              icon={isPinging
                                ? <Spin size="small" />
                                : <ApiOutlined style={{ color: iconColor, fontSize: 14 }} />
                              }
                              onClick={() => !isPinging && pingMutation.mutate(device.deviceId)}
                              style={{ padding: '0 4px', height: 22 }}
                            />
                          </Tooltip>
                        );
                      })()}

                      {/* Toggle bật/tắt */}
                      {device.isControllable && TOGGLE_TYPES.includes(device.deviceType) && (
                        <Switch
                          checked={state.power === 'on'}
                          onChange={() => ctrl(
                            device.deviceId,
                            state.power === 'on' ? 'TURN_OFF' : 'TURN_ON',
                          )}
                          loading={pending}
                          size="small"
                          checkedChildren="Bật"
                          unCheckedChildren="Tắt"
                        />
                      )}

                      {/* Rèm: Mở / Đóng */}
                      {device.isControllable && device.deviceType === 'curtain' && (
                        <Space size={4}>
                          <Button size="small" onClick={() => ctrl(device.deviceId, 'OPEN')}  loading={pending}>Mở</Button>
                          <Button size="small" onClick={() => ctrl(device.deviceId, 'CLOSE')} loading={pending}>Đóng</Button>
                        </Space>
                      )}

                      {/* Sensor: read-only */}
                      {isSensor && (
                        <>
                          {(device.deviceType === 'motion_sensor' || device.deviceType === 'occupancy_sensor') && (
                            <Tag color={state.hasMotion ? 'orange' : 'default'} style={{ fontSize: 11 }}>
                              {state.hasMotion ? '🚶 Có người' : 'Không có'}
                            </Tag>
                          )}
                          {device.deviceType === 'door_sensor' && (
                            <Tag color={state.isOpen ? 'error' : 'success'} style={{ fontSize: 11 }}>
                              {state.isOpen ? '⚠️ Đang mở' : '✓ Đã đóng'}
                            </Tag>
                          )}
                        </>
                      )}
                    </Space>
                  </div>

                  {/* ── Đèn / Dimmer: thanh độ sáng ── */}
                  {['light', 'dimmer'].includes(device.deviceType) && state.power === 'on' && device.isControllable && (
                    <div style={{ marginTop: 10, paddingLeft: 4 }}>
                      <Text type="secondary" style={{ fontSize: 11 }}>
                        Độ sáng: <strong>{state.brightness ?? 0}%</strong>
                      </Text>
                      <Slider
                        min={0} max={100}
                        value={state.brightness ?? 0}
                        onChange={v => setDevStates(p => ({ ...p, [device.deviceId]: { ...p[device.deviceId], brightness: v } }))}
                        onChangeComplete={v => ctrl(device.deviceId, 'SET_BRIGHTNESS', v)}
                      />
                    </div>
                  )}

                  {/* ── Điều hòa: nhiệt độ + chế độ ── */}
                  {['ac', 'ac_controller'].includes(device.deviceType) && state.power === 'on' && device.isControllable && (
                    <div style={{ marginTop: 10, paddingLeft: 4 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <Text type="secondary" style={{ fontSize: 11 }}>
                          Nhiệt độ: <strong>{state.temperature ?? 24}°C</strong>
                        </Text>
                        {state.mode && <Tag style={{ fontSize: 10 }}>{state.mode}</Tag>}
                      </div>
                      <Slider
                        min={16} max={30} step={1}
                        value={state.temperature ?? 24}
                        onChange={v => setDevStates(p => ({ ...p, [device.deviceId]: { ...p[device.deviceId], temperature: v } }))}
                        onChangeComplete={v => ctrl(device.deviceId, 'SET_TEMPERATURE', v)}
                        marks={{ 16: '16°', 20: '20°', 24: '24°', 28: '28°', 30: '30°' }}
                      />
                      <Space size={4} style={{ marginTop: 6 }}>
                        {(['cool', 'fan', 'heat', 'auto'] as const).map(m => (
                          <Button
                            key={m}
                            size="small"
                            type={state.mode === m ? 'primary' : 'default'}
                            onClick={() => ctrl(device.deviceId, 'SET_MODE', m)}
                            style={{ fontSize: 11, padding: '0 8px' }}
                          >
                            {m === 'cool' ? '❄️ Lạnh' : m === 'fan' ? '💨 Gió' : m === 'heat' ? '🔥 Nóng' : '🔄 Auto'}
                          </Button>
                        ))}
                      </Space>
                    </div>
                  )}

                  {/* ── Rèm: thanh vị trí ── */}
                  {device.deviceType === 'curtain' && device.isControllable && state.position !== undefined && (
                    <div style={{ marginTop: 10, paddingLeft: 4 }}>
                      <Text type="secondary" style={{ fontSize: 11 }}>
                        Vị trí: <strong>{state.position}%</strong>
                      </Text>
                      <Slider
                        min={0} max={100}
                        value={state.position}
                        onChange={v => setDevStates(p => ({ ...p, [device.deviceId]: { ...p[device.deviceId], position: v } }))}
                        onChangeComplete={v => ctrl(device.deviceId, 'SET_POSITION', v)}
                        marks={{ 0: 'Đóng', 50: '50%', 100: 'Mở' }}
                      />
                    </div>
                  )}

                  {/* ── Loa: now playing + media controls + volume ── */}
                  {device.deviceType === 'speaker' && device.isControllable && (
                    <div style={{ marginTop: 10, paddingLeft: 4 }}>
                      <div style={{
                        background: state.power === 'on' ? 'linear-gradient(135deg,#e6f4ff,#f0f5ff)' : '#fafafa',
                        border: `1px solid ${state.power === 'on' ? '#91caff' : '#e0e0e0'}`,
                        borderRadius: 8, padding: '8px 12px', marginBottom: 10,
                        display: 'flex', alignItems: 'center', gap: 10,
                      }}>
                        <span style={{ fontSize: 22, flexShrink: 0 }}>
                          {state.power === 'on' ? '🎵' : '🔇'}
                        </span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontSize: 12, fontWeight: 600, color: state.power === 'on' ? '#1d4ed8' : '#9ca3af',
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          }}>
                            {state.track || (state.power === 'on' ? 'Đang phát nhạc' : 'Chưa phát')}
                          </div>
                          {state.artist && (
                            <div style={{ fontSize: 11, color: '#6b7280', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {state.artist}
                            </div>
                          )}
                          <div style={{ marginTop: 4 }}>
                            <Tag color={state.power === 'on' ? 'blue' : 'default'} style={{ fontSize: 9, padding: '0 4px', lineHeight: '14px' }}>
                              {state.power === 'on' ? '▶ Đang phát' : '■ Đã dừng'}
                            </Tag>
                          </div>
                        </div>
                      </div>
                      <Space size={4} style={{ marginBottom: 10 }}>
                        <Button size="small" type="primary" ghost
                          loading={pending} onClick={() => ctrl(device.deviceId, 'RESUME')} style={{ fontSize: 11 }}>
                          ▶ Phát
                        </Button>
                        <Button size="small" loading={pending}
                          onClick={() => ctrl(device.deviceId, 'PAUSE')} style={{ fontSize: 11 }}>
                          ⏸ Tạm dừng
                        </Button>
                        <Button size="small" danger loading={pending}
                          onClick={() => ctrl(device.deviceId, 'STOP')} style={{ fontSize: 11 }}>
                          ⏹ Dừng
                        </Button>
                      </Space>
                      <Text type="secondary" style={{ fontSize: 11 }}>
                        🔊 Âm lượng: <strong>{state.volume ?? 50}%</strong>
                      </Text>
                      <Slider
                        min={0} max={100}
                        value={state.volume ?? 50}
                        onChange={v => setDevStates(p => ({ ...p, [device.deviceId]: { ...p[device.deviceId], volume: v } }))}
                        onChangeComplete={v => ctrl(device.deviceId, 'SET_VOLUME', v)}
                      />
                    </div>
                  )}

                  {/* ── Công tắc: trạng thái ── */}
                  {device.deviceType === 'switch' && (
                    <div style={{ marginTop: 6 }}>
                      <Tag color={state.power === 'on' ? 'blue' : 'default'} style={{ fontSize: 11 }}>
                        {state.power === 'on' ? '● Đang bật' : '○ Đang tắt'}
                      </Tag>
                    </div>
                  )}
                </div>
              );
            })}
          </Space>
        </>
      )}
    </Drawer>
  );
};

export default RoomControlDrawer;
