import { useState } from 'react';
import {
  Row, Col, Card, Statistic, Typography, Empty, Tag, Space, List, Badge, Segmented, Table, Divider, Tabs, Tooltip,
} from 'antd';
import {
  HomeOutlined, PoweroffOutlined, WarningOutlined,
  CheckCircleOutlined, ClockCircleOutlined,
  ThunderboltOutlined, ArrowUpOutlined, ArrowDownOutlined,
  RobotOutlined, WifiOutlined, DisconnectOutlined,
  BulbOutlined, ApiOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import {
  PieChart, Pie, Cell, Tooltip as RTooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  LineChart, Line, ComposedChart,
} from 'recharts';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useHotel } from '../contexts/HotelContext';
import iotClient from '../api/iotApiClient';

// Setup dayjs relativeTime plugin for .fromNow()
dayjs.extend(relativeTime);

const { Title, Text } = Typography;

// ── Constants ─────────────────────────────────────────────────────────────────
const DEVICE_LABELS: Record<string, string> = {
  light: '💡 Đèn', ac: '❄️ Điều hòa', curtain: '🪟 Rèm',
  tv: '📺 TV', door_lock: '🔒 Khóa', sensor: '📡 Cảm biến',
};
const ENERGY_COLORS = ['#ef4444', '#f59e0b', '#06b6d4', '#8b5cf6', '#10b981', '#4468f2'];

const SEV_COLOR: Record<string, string> = {
  critical: '#ef4444', high: '#f97316', medium: '#f59e0b', low: '#22c55e',
};

const ROOM_STATUS_DATA = (s: { checkedIn: number; reserved: number; vacant: number }) => [
  { name: 'Có khách', value: s.checkedIn, color: '#4468f2' },
  { name: 'Đã đặt',  value: s.reserved,  color: '#f59e0b' },
  { name: 'Trống',   value: s.vacant,    color: '#22c55e' },
];

function fmtKwh(v: number) {
  return v >= 1000 ? `${(v / 1000).toFixed(2)} MWh` : `${v.toFixed(1)} kWh`;
}
function fmtVnd(v: number) {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M₫`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}K₫`;
  return `${v}₫`;
}

// ── Mock energy fallback ──────────────────────────────────────────────────────
const MOCK_ENERGY = {
  period: 'week' as const,
  label: 'Tuần này vs Tuần trước',
  current: { kwh: 284.5, cost: 994750 },
  previous: { kwh: 261.2, cost: 914200 },
  diffPct: 9,
  byDevice: [
    { type: 'ac',      kwh: 185.2, cost: 647500, pct: 65 },
    { type: 'light',   kwh: 42.8,  cost: 149800, pct: 15 },
    { type: 'tv',      kwh: 28.5,  cost: 99700,  pct: 10 },
    { type: 'curtain', kwh: 5.6,   cost: 19600,  pct: 2  },
  ],
  timeline: {
    current: [
      { date: 'T2', kwh: 38.2 }, { date: 'T3', kwh: 41.5 },
      { date: 'T4', kwh: 39.8 }, { date: 'T5', kwh: 43.1 },
      { date: 'T6', kwh: 45.6 }, { date: 'T7', kwh: 40.3 },
      { date: 'CN', kwh: 36.0 },
    ],
    prev: [
      { date: 'Kỳ trước +1', kwh: 35.0 }, { date: 'Kỳ trước +2', kwh: 38.8 },
      { date: 'Kỳ trước +3', kwh: 36.2 }, { date: 'Kỳ trước +4', kwh: 40.0 },
      { date: 'Kỳ trước +5', kwh: 38.5 }, { date: 'Kỳ trước +6', kwh: 37.2 },
      { date: 'Kỳ trước +7', kwh: 35.5 },
    ],
  },
  topRooms: [
    { roomNumber: '101', kwh: 52.3, cost: 183050 },
    { roomNumber: '102', kwh: 49.8, cost: 174300 },
    { roomNumber: '103', kwh: 47.2, cost: 165200 },
    { roomNumber: '104', kwh: 45.6, cost: 159600 },
    { roomNumber: '105', kwh: 44.1, cost: 154350 },
    { roomNumber: '106', kwh: 42.3, cost: 148050 },
  ],
};

// ── Page component ────────────────────────────────────────────────────────────
export default function IoTDashboardPage() {
  const { selectedHotelId, selectedHotel } = useHotel();
  const [energyPeriod, setEnergyPeriod] = useState<'day' | 'week' | 'month'>('week');

  const { data: s } = useQuery({
    queryKey: ['iot-hotel-summary', selectedHotelId],
    queryFn: () => iotClient.get(`/hotels/${selectedHotelId}/summary`).then(r => r.data),
    enabled: !!selectedHotelId,
    refetchInterval: 30000,
    retry: false,
  });

  const { data: energyRaw } = useQuery({
    queryKey: ['iot-hotel-energy', selectedHotelId, energyPeriod],
    queryFn: () => iotClient.get(`/hotels/${selectedHotelId}/energy`, { params: { period: energyPeriod } }).then(r => r.data),
    enabled: !!selectedHotelId,
    retry: false,
  });

  const { data: automationRules = [] } = useQuery<any[]>({
    queryKey: ['iot-automation-rules', selectedHotelId],
    queryFn: () => iotClient.get('/automation-rules', { params: { hotelId: selectedHotelId } }).then(r => r.data),
    enabled: !!selectedHotelId,
    refetchInterval: 30000,
    retry: false,
  });

  const { data: eventLogs = [] } = useQuery<any[]>({
    queryKey: ['iot-event-logs-dash', selectedHotelId],
    queryFn: () => iotClient.get('/automation-rules/event-logs', { params: { hotelId: selectedHotelId, limit: 10 } }).then(r => r.data),
    enabled: !!selectedHotelId,
    refetchInterval: 15000,
    retry: false,
  });

  const { data: healthData } = useQuery({
    queryKey: ['iot-health'],
    queryFn: () => iotClient.get('/health').then(r => r.data),
    refetchInterval: 10000,
    retry: false,
  });

  if (!selectedHotelId) {
    return <Empty description="Vui lòng chọn khách sạn" style={{ marginTop: 100 }} />;
  }

  // ── Fallback mock khi chưa có dữ liệu thực ───────────────────────────────
  const mock = {
    roomCount:       s?.roomCount       ?? 15,
    configuredRooms: s?.configuredRooms ?? 6,
    activeAlerts:    s?.activeAlerts    ?? 3,
    scenesToday:     s?.scenesToday     ?? 0,
    totalDevices:    s?.totalDevices    ?? 48,
    roomStatus:      s?.roomStatus      ?? { checkedIn: 4, reserved: 3, vacant: 8, checkedOut: 1 },
    deviceBreakdown: s?.deviceBreakdown?.length ? s.deviceBreakdown : [
      { type: 'light',     total: 18, online: 17, offline: 1 },
      { type: 'ac',        total: 6,  online: 5,  offline: 1 },
      { type: 'curtain',   total: 6,  online: 6,  offline: 0 },
      { type: 'tv',        total: 6,  online: 4,  offline: 2 },
      { type: 'door_lock', total: 6,  online: 6,  offline: 0 },
      { type: 'sensor',    total: 6,  online: 3,  offline: 3 },
    ],
    alertsBySeverity: s?.alertsBySeverity?.length ? s.alertsBySeverity : [
      { severity: 'high', count: 1 }, { severity: 'medium', count: 1 }, { severity: 'low', count: 1 },
    ],
    recentAlerts: s?.recentAlerts?.length ? s.recentAlerts : [
      { id: 1, roomNumber: '101', deviceId: 'SENSOR_OCC_101', severity: 'high',   alertType: 'no_response', message: 'Cảm biến P.101 không phản hồi > 30 phút', triggeredAt: new Date(Date.now() - 30 * 60 * 1000) },
      { id: 2, roomNumber: '102', deviceId: 'AC_102',         severity: 'medium', alertType: 'high_temp',   message: 'Nhiệt độ P.102 vượt 30°C',              triggeredAt: new Date(Date.now() - 45 * 60 * 1000) },
      { id: 3, roomNumber: '103', deviceId: 'DOOR_103',       severity: 'low',    alertType: 'battery_low', message: 'Pin khóa cửa P.103 < 20%',              triggeredAt: new Date(Date.now() - 2 * 60 * 60 * 1000) },
    ],
    occupancyTrend: s?.occupancyTrend?.length ? s.occupancyTrend : (() => {
      return Array.from({ length: 7 }, (_, i) => {
        const d = dayjs().subtract(6 - i, 'day');
        const occupied = [3, 4, 4, 5, 6, 4, 4][i];
        return { day: d.toDate(), occupied, total: 15, rate: Math.round(occupied / 15 * 100) };
      });
    })(),
  };

  // ── Energy: real data nếu có, còn lại dùng mock ──────────────────────────
  const energy = (energyRaw?.current?.kwh > 0 || energyRaw?.byDevice?.length > 0)
    ? energyRaw
    : { ...MOCK_ENERGY, period: energyPeriod };

  const occupancyRate = mock.roomCount > 0
    ? Math.round(mock.roomStatus.checkedIn / mock.roomCount * 100)
    : 0;

  const iotCoverage = mock.roomCount > 0
    ? Math.round(mock.configuredRooms / mock.roomCount * 100)
    : 0;

  const totalOnline  = mock.deviceBreakdown.reduce((acc: number, d: any) => acc + (d.online  ?? 0), 0);
  const totalOffline = mock.deviceBreakdown.reduce((acc: number, d: any) => acc + (d.offline ?? 0), 0);

  const activeRules = (automationRules as any[]).filter((r: any) => r.isActive).length;
  const todayStart  = dayjs().startOf('day');
  const firedToday  = (eventLogs as any[]).filter((l: any) =>
    l.rulesFired > 0 && dayjs(l.receivedAt).isAfter(todayStart),
  ).length;

  const iotMode       = (healthData as any)?.iotMode || 'mock';
  const iotPlatforms  = (healthData as any)?.platforms as string[] | undefined;
  const iotConnected  = (healthData as any)?.iotConnected === true;
  const backendUp     = !!(healthData as any)?.status;
  const platformLabel = iotPlatforms?.length
    ? iotPlatforms.map((p: string) => p.toUpperCase()).join(' + ')
    : 'Mock';

  // ── Chart data ───────────────────────────────────────────────────────────
  const roomPieData   = ROOM_STATUS_DATA(mock.roomStatus).filter(d => d.value > 0);
  const deviceBarData = mock.deviceBreakdown.map((d: any) => ({
    name:    DEVICE_LABELS[d.type] || d.type,
    Online:  d.online  ?? d.count ?? 0,
    Offline: d.offline ?? 0,
  }));
  const trendData = mock.occupancyTrend.map((t: any) => ({
    day:            dayjs(t.day).format('DD/MM'),
    'Phòng có khách': t.occupied,
    'Công suất (%)':  t.rate,
  }));

  const energyPieData = (energy.byDevice || []).map((d: any) => ({
    name:  DEVICE_LABELS[d.type]?.replace(/[^\w\s]/gu, '').trim() || d.type,
    value: Math.round(d.kwh * 10) / 10,
    pct:   d.pct,
  }));

  const maxLen = Math.max(
    (energy.timeline?.current || []).length,
    (energy.timeline?.prev    || []).length,
  );
  const timelineData = Array.from({ length: maxLen }, (_, i) => {
    const cur = energy.timeline?.current?.[i];
    const pre = energy.timeline?.prev?.[i];
    return {
      label:     cur?.date || `+${i + 1}`,
      'Kỳ này':  cur ? Math.round(cur.kwh * 10) / 10 : null,
      'Kỳ trước': pre ? Math.round(pre.kwh * 10) / 10 : null,
    };
  });

  const topRoomColumns = [
    { title: 'Phòng', dataIndex: 'roomNumber', key: 'room',  width: 60, render: (v: string) => <Text strong>P.{v}</Text> },
    { title: 'kWh',   dataIndex: 'kwh',        key: 'kwh',   width: 80, render: (v: number) => fmtKwh(v) },
    { title: 'Chi phí', dataIndex: 'cost',     key: 'cost',             render: (v: number) => <Text type="danger">{fmtVnd(v)}</Text> },
  ];

  const periodLabel = energy.label || 'Kỳ này vs Kỳ trước';
  const diffAbs = (energy.current?.kwh || 0) - (energy.previous?.kwh || 0);
  const isUp    = diffAbs >= 0;

  // Suppress unused variable warning for iotMode
  void iotMode;

  return (
    <div>
      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>
          SmartHotel IoT — {selectedHotel?.hotelName || 'Tổng quan'}
        </Title>
        <Space size={10}>
          <Tooltip title={
            !backendUp       ? 'Không kết nối được SmartHotel Backend' :
            iotConnected     ? 'IoT Server đang kết nối trực tiếp' :
            'Đang chạy dữ liệu giả lập (Mock Mode) — chưa kết nối IoT Server thực'
          }>
            <Tag
              icon={iotConnected ? <WifiOutlined /> : <DisconnectOutlined />}
              color={iotConnected ? 'success' : 'warning'}
              style={{ cursor: 'default', margin: 0 }}
            >
              IoT: {iotConnected ? platformLabel : 'Mock Mode'}
            </Tag>
          </Tooltip>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Cập nhật: {dayjs().format('HH:mm:ss DD/MM/YYYY')}
          </Text>
        </Space>
      </div>

      {/* ── KPI Cards ── */}
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card size="small" style={{ borderTop: '3px solid #22c55e' }}>
            <Statistic
              title="Tổng phòng"
              value={mock.roomCount}
              prefix={<HomeOutlined />}
              suffix={<Text type="secondary" style={{ fontSize: 12 }}>phòng</Text>}
            />
            <Text type="secondary" style={{ fontSize: 11 }}>
              {mock.roomStatus.checkedIn} có khách · {mock.roomStatus.reserved} đã đặt · {mock.roomStatus.vacant} trống
            </Text>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small" style={{ borderTop: '3px solid #4468f2' }}>
            <Statistic
              title="Công suất hôm nay"
              value={occupancyRate}
              suffix="%"
              valueStyle={{ color: occupancyRate >= 70 ? '#22c55e' : occupancyRate >= 40 ? '#f59e0b' : '#ef4444' }}
            />
            <Text type="secondary" style={{ fontSize: 11 }}>
              IoT phủ {iotCoverage}% phòng ({mock.configuredRooms}/{mock.roomCount})
            </Text>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small" style={{ borderTop: '3px solid #f59e0b' }}>
            <Statistic
              title="Cảnh báo chưa xử lý"
              value={mock.activeAlerts}
              prefix={<WarningOutlined />}
              valueStyle={{ color: mock.activeAlerts > 0 ? '#ef4444' : '#22c55e' }}
            />
            <Space size={4} style={{ marginTop: 4 }}>
              {mock.alertsBySeverity.map((a: any) => (
                <Tag key={a.severity} color={SEV_COLOR[a.severity]} style={{ fontSize: 10, margin: 0 }}>
                  {a.severity}: {a.count}
                </Tag>
              ))}
            </Space>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small" style={{ borderTop: '3px solid #8b5cf6' }}>
            <Statistic
              title="Thiết bị IoT"
              value={mock.totalDevices}
              prefix={<PoweroffOutlined />}
              valueStyle={{ color: '#8b5cf6' }}
              suffix={<Text type="secondary" style={{ fontSize: 12 }}>thiết bị</Text>}
            />
            <Space size={8} style={{ marginTop: 2 }}>
              <Text style={{ fontSize: 11, color: '#22c55e' }}>✅ {totalOnline} online</Text>
              {totalOffline > 0 && (
                <Text style={{ fontSize: 11, color: '#ef4444' }}>⚠️ {totalOffline} offline</Text>
              )}
            </Space>
          </Card>
        </Col>
      </Row>

      {/* ── Automation + IoT status mini-row ── */}
      <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
        <Col xs={24} sm={12}>
          <Card
            size="small"
            style={{
              background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
              border: '1px solid #c4b5fd',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Space size={12}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: '#7c3aed', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <RobotOutlined style={{ color: '#fff', fontSize: 20 }} />
                </div>
                <div>
                  <Text strong style={{ fontSize: 14, color: '#5b21b6' }}>Tự động hóa</Text>
                  <div style={{ marginTop: 2 }}>
                    <Space size={12}>
                      <Text style={{ fontSize: 12 }}>
                        <span style={{ color: '#7c3aed', fontWeight: 700 }}>{activeRules}</span>
                        <Text type="secondary" style={{ fontSize: 11 }}> rules đang bật</Text>
                      </Text>
                      <Text style={{ fontSize: 12 }}>
                        <span style={{ color: '#22c55e', fontWeight: 700 }}>{firedToday}</span>
                        <Text type="secondary" style={{ fontSize: 11 }}> kích hôm nay</Text>
                      </Text>
                    </Space>
                  </div>
                </div>
              </Space>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Card
            size="small"
            style={{
              background: iotConnected
                ? 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)'
                : 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
              border: `1px solid ${iotConnected ? '#86efac' : '#fde68a'}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Space size={12}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: iotConnected ? '#16a34a' : '#d97706',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {iotConnected
                    ? <WifiOutlined style={{ color: '#fff', fontSize: 20 }} />
                    : <ApiOutlined  style={{ color: '#fff', fontSize: 20 }} />
                  }
                </div>
                <div>
                  <Text strong style={{ fontSize: 14, color: iotConnected ? '#15803d' : '#92400e' }}>
                    IoT Server
                  </Text>
                  <div style={{ marginTop: 2 }}>
                    <Text type="secondary" style={{ fontSize: 11 }}>
                      {iotConnected
                        ? `${platformLabel} · ${mock.totalDevices} thiết bị`
                        : `Mock Mode · Dữ liệu giả lập · ${mock.totalDevices} thiết bị`
                      }
                    </Text>
                  </div>
                </div>
              </Space>
              <Tag color={iotConnected ? 'success' : 'warning'} style={{ margin: 0 }}>
                {iotConnected ? platformLabel : 'MOCK'}
              </Tag>
            </div>
          </Card>
        </Col>
      </Row>

      {/* ── Charts row 1 ── */}
      <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
        {/* Room status pie */}
        <Col xs={24} sm={10}>
          <Card size="small" title="🏠 Tình trạng phòng" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={roomPieData}
                  cx="50%" cy="50%"
                  innerRadius={52} outerRadius={72}
                  paddingAngle={3}
                  dataKey="value"
                  startAngle={90} endAngle={-270}
                >
                  {roomPieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                  <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">
                    <tspan x="50%" dy="-8" style={{ fontSize: 22, fontWeight: 700, fill: '#1f2937' }}>
                      {mock.roomCount}
                    </tspan>
                    <tspan x="50%" dy="18" style={{ fontSize: 11, fill: '#9ca3af' }}>
                      phòng
                    </tspan>
                  </text>
                </Pie>
                <RTooltip formatter={(v, n) => [v + ' phòng', n]} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 4 }}>
              {roomPieData.map(d => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: d.color, display: 'inline-block' }} />
                  <span style={{ color: '#6b7280' }}>{d.name}:</span>
                  <strong style={{ color: d.color }}>{d.value}</strong>
                </div>
              ))}
            </div>
          </Card>
        </Col>

        {/* Device breakdown bar */}
        <Col xs={24} sm={14}>
          <Card size="small" title="⚡ Thiết bị theo loại — Online / Offline" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={deviceBarData} margin={{ top: 4, right: 8, left: -20, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <RTooltip formatter={(v, n) => [`${v} thiết bị`, n]} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Online"  stackId="a" fill="#22c55e" />
                <Bar dataKey="Offline" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* ── Charts row 2 ── */}
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        {/* 7-day occupancy trend */}
        <Col xs={24} sm={14}>
          <Card size="small" title="📈 Công suất 7 ngày qua">
            <ResponsiveContainer width="100%" height={180}>
              <ComposedChart data={trendData} margin={{ top: 4, right: 8, left: -20, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left"  tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} unit="%" />
                <RTooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar  yAxisId="left"  dataKey="Phòng có khách" fill="#4468f2" radius={[3, 3, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="Công suất (%)" stroke="#f59e0b" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        {/* Alerts + Activity tabbed */}
        <Col xs={24} sm={10}>
          <Card size="small" style={{ padding: 0 }}>
            <Tabs
              size="small"
              style={{ margin: '-4px -1px 0' }}
              items={[
                {
                  key: 'alerts',
                  label: (
                    <Space size={4}>
                      <WarningOutlined style={{ color: '#ef4444' }} />
                      <span>Cảnh báo</span>
                      {mock.activeAlerts > 0 && <Badge count={mock.activeAlerts} size="small" />}
                    </Space>
                  ),
                  children: mock.recentAlerts.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '20px 0', color: '#22c55e' }}>
                      <CheckCircleOutlined style={{ fontSize: 24 }} />
                      <div style={{ marginTop: 4, fontSize: 12 }}>Không có cảnh báo</div>
                    </div>
                  ) : (
                    <List
                      size="small"
                      dataSource={mock.recentAlerts}
                      renderItem={(a: any) => (
                        <List.Item style={{ padding: '6px 0', borderBottom: '1px solid #f5f5f5' }}>
                          <Space direction="vertical" size={0} style={{ width: '100%' }}>
                            <Space size={4}>
                              <Tag color={SEV_COLOR[a.severity]} style={{ fontSize: 10, margin: 0 }}>
                                {a.severity?.toUpperCase()}
                              </Tag>
                              <Text strong style={{ fontSize: 12 }}>P.{a.roomNumber}</Text>
                              <Text type="secondary" style={{ fontSize: 11 }}>{a.deviceId}</Text>
                            </Space>
                            <Text style={{ fontSize: 11 }} ellipsis>{a.message}</Text>
                            <Text type="secondary" style={{ fontSize: 10 }}>
                              <ClockCircleOutlined /> {dayjs(a.triggeredAt).fromNow()}
                            </Text>
                          </Space>
                        </List.Item>
                      )}
                    />
                  ),
                },
                {
                  key: 'activity',
                  label: (
                    <Space size={4}>
                      <BulbOutlined style={{ color: '#7c3aed' }} />
                      <span>Hoạt động</span>
                      {firedToday > 0 && <Badge count={firedToday} size="small" color="#7c3aed" />}
                    </Space>
                  ),
                  children: (eventLogs as any[]).length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '20px 0', color: '#94a3b8' }}>
                      <RobotOutlined style={{ fontSize: 24 }} />
                      <div style={{ marginTop: 4, fontSize: 12 }}>Chưa có sự kiện nào hôm nay</div>
                    </div>
                  ) : (
                    <List
                      size="small"
                      dataSource={(eventLogs as any[]).slice(0, 6)}
                      renderItem={(log: any) => {
                        const fired = log.rulesFired > 0;
                        return (
                          <List.Item style={{ padding: '5px 0', borderBottom: '1px solid #f5f5f5' }}>
                            <Space direction="vertical" size={0} style={{ width: '100%' }}>
                              <Space size={4}>
                                <span style={{
                                  width: 6, height: 6, borderRadius: '50%',
                                  background: fired ? '#7c3aed' : '#94a3b8',
                                  display: 'inline-block',
                                }} />
                                <Text strong style={{ fontSize: 11 }}>{log.iotRoomId}</Text>
                                <Tag style={{ fontSize: 9, margin: 0, padding: '0 4px' }}>
                                  {log.deviceType}
                                </Tag>
                              </Space>
                              <Text style={{ fontSize: 11, color: '#374151' }}>
                                {log.event}
                                {fired && (
                                  <Tag color="purple" style={{ fontSize: 9, marginLeft: 4, padding: '0 4px' }}>
                                    {log.rulesFired} rule kích
                                  </Tag>
                                )}
                              </Text>
                              <Text type="secondary" style={{ fontSize: 10 }}>
                                <ClockCircleOutlined /> {dayjs(log.receivedAt).fromNow()}
                              </Text>
                            </Space>
                          </List.Item>
                        );
                      }}
                    />
                  ),
                },
              ]}
            />
          </Card>
        </Col>
      </Row>

      {/* ══ ENERGY MONITORING ═════════════════════════════════════════════════ */}
      <Divider orientation="left" style={{ margin: '8px 0 12px' }}>
        <Space>
          <ThunderboltOutlined style={{ color: '#f59e0b' }} />
          <span style={{ fontWeight: 600 }}>Tiết kiệm năng lượng</span>
        </Space>
      </Divider>

      <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text type="secondary" style={{ fontSize: 12 }}>{periodLabel}</Text>
        <Segmented
          size="small"
          value={energyPeriod}
          onChange={(v) => setEnergyPeriod(v as 'day' | 'week' | 'month')}
          options={[
            { label: 'Ngày',  value: 'day'   },
            { label: 'Tuần',  value: 'week'  },
            { label: 'Tháng', value: 'month' },
          ]}
        />
      </div>

      {/* Energy KPI */}
      <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
        <Col xs={12} sm={6}>
          <Card size="small" style={{ borderTop: '3px solid #f59e0b', background: '#fffbf0' }}>
            <Statistic
              title="Tiêu thụ kỳ này"
              value={fmtKwh(energy.current?.kwh || 0)}
              prefix={<ThunderboltOutlined style={{ color: '#f59e0b' }} />}
              valueStyle={{ fontSize: 18 }}
            />
            <Text type="secondary" style={{ fontSize: 11 }}>
              Kỳ trước: {fmtKwh(energy.previous?.kwh || 0)}
            </Text>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small" style={{ borderTop: `3px solid ${isUp ? '#ef4444' : '#22c55e'}` }}>
            <Statistic
              title="So với kỳ trước"
              value={Math.abs(energy.diffPct || 0)}
              suffix="%"
              prefix={isUp
                ? <ArrowUpOutlined   style={{ color: '#ef4444' }} />
                : <ArrowDownOutlined style={{ color: '#22c55e' }} />}
              valueStyle={{ color: isUp ? '#ef4444' : '#22c55e', fontSize: 18 }}
            />
            <Text type="secondary" style={{ fontSize: 11 }}>
              {isUp ? '▲ Tăng' : '▼ Giảm'} {Math.abs(diffAbs).toFixed(1)} kWh
            </Text>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small" style={{ borderTop: '3px solid #06b6d4' }}>
            <Statistic
              title="Chi phí kỳ này"
              value={fmtVnd(energy.current?.cost || 0)}
              valueStyle={{ color: '#06b6d4', fontSize: 18 }}
            />
            <Text type="secondary" style={{ fontSize: 11 }}>
              Kỳ trước: {fmtVnd(energy.previous?.cost || 0)}
            </Text>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small" style={{ borderTop: '3px solid #10b981' }}>
            <Statistic
              title="Thiết bị tiêu thụ nhiều nhất"
              value={energyPieData[0]?.name || '—'}
              valueStyle={{ fontSize: 16 }}
            />
            <Text type="secondary" style={{ fontSize: 11 }}>
              {energyPieData[0]?.value ? `${energyPieData[0].value} kWh (${energy.byDevice?.[0]?.pct || 0}%)` : ''}
            </Text>
          </Card>
        </Col>
      </Row>

      {/* Energy Charts */}
      <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
        <Col xs={24} sm={16}>
          <Card size="small" title="📊 So sánh tiêu thụ theo ngày (kWh)">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={timelineData} margin={{ top: 4, right: 16, left: -20, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} unit=" kWh" width={55} />
                <RTooltip formatter={(v, n) => [`${v} kWh`, n]} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="Kỳ này"   stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3, fill: '#f59e0b' }} connectNulls />
                <Line type="monotone" dataKey="Kỳ trước" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="5 3" dot={false} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small" title="🔌 Cơ cấu thiết bị (kWh)" style={{ height: 252 }}>
            <ResponsiveContainer width="100%" height={195}>
              <PieChart>
                <Pie
                  data={energyPieData}
                  cx="50%" cy="45%"
                  innerRadius={40} outerRadius={70}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {energyPieData.map((_: any, i: number) => (
                    <Cell key={i} fill={ENERGY_COLORS[i % ENERGY_COLORS.length]} />
                  ))}
                </Pie>
                <RTooltip formatter={(v, n) => [`${v} kWh`, n]} />
                <Legend
                  wrapperStyle={{ fontSize: 10 }}
                  formatter={(value, entry: any) => `${value} ${entry.payload?.pct || 0}%`}
                />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* Top rooms + device bar */}
      <Row gutter={[12, 12]}>
        <Col xs={24} sm={10}>
          <Card size="small" title="🏆 Phòng tiêu thụ nhiều nhất">
            <Table
              size="small"
              dataSource={(energy.topRooms || []).map((r: any, i: number) => ({ ...r, key: i }))}
              columns={topRoomColumns}
              pagination={false}
              rowClassName={(_: any, i: number) => i === 0 ? 'ant-table-row-selected' : ''}
            />
          </Card>
        </Col>
        <Col xs={24} sm={14}>
          <Card size="small" title="⚡ Tiêu thụ theo loại thiết bị (kỳ này)">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart
                data={(energy.byDevice || []).map((d: any) => ({
                  name:           DEVICE_LABELS[d.type]?.replace(/[^\w\s]/gu, '').trim() || d.type,
                  kWh:            Math.round(d.kwh * 10) / 10,
                  'Chi phí (K₫)': Math.round(d.cost / 1000),
                }))}
                margin={{ top: 4, right: 8, left: -20, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <RTooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="kWh" radius={[4, 4, 0, 0]}>
                  {(energy.byDevice || []).map((_: any, i: number) => (
                    <Cell key={i} fill={ENERGY_COLORS[i % ENERGY_COLORS.length]} />
                  ))}
                </Bar>
                <Bar dataKey="Chi phí (K₫)" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
