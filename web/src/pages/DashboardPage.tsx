import React from 'react';
import { Row, Col, Card, Spin, Typography, Progress, Tabs } from 'antd';
import IoTDashboardPage from './IoTDashboardPage';
import {
  HomeOutlined, CalendarOutlined, UserOutlined,
  WarningOutlined, CheckCircleOutlined, ArrowUpOutlined,
  ArrowDownOutlined, InboxOutlined, RiseOutlined,
} from '@ant-design/icons';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { dashboardApi } from '../api';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader } from '../components/common';

const { Text } = Typography;

const STATUS_COLORS  = ['#1890ff', '#52c41a', '#faad14', '#ff4d4f', '#8c8c8c'];
const CHANNEL_COLORS = ['#4468f2', '#36cfc9', '#ffa940', '#ff7875'];
const PAYMENT_COLORS = ['#faad14', '#52c41a', '#1890ff', '#ff4d4f'];

/* ── Reusable KPI card ─────────────────────────────────────────── */
interface KpiCardProps {
  title: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  accentColor: string;
  icon: React.ReactNode;
  iconBg: string;
  extra?: React.ReactNode;
}
const KpiCard: React.FC<KpiCardProps> = ({ title, value, sub, accentColor, icon, iconBg, extra }) => (
  <Card
    style={{
      height: '100%',
      borderTop: `3px solid ${accentColor}`,
      borderRadius: 10,
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    }}
    bodyStyle={{ padding: '20px 24px' }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div style={{ flex: 1 }}>
        <Text type="secondary" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
          {title}
        </Text>
        <div style={{ fontSize: 34, fontWeight: 800, color: accentColor, lineHeight: 1.2, marginTop: 6 }}>
          {value}
        </div>
        {sub && <div style={{ marginTop: 6 }}>{sub}</div>}
      </div>
      <div style={{
        width: 52, height: 52, borderRadius: 12,
        background: iconBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 22, color: accentColor, flexShrink: 0,
      }}>
        {icon}
      </div>
    </div>
    {extra && <div style={{ marginTop: 14 }}>{extra}</div>}
  </Card>
);

/* ── Empty state for charts ────────────────────────────────────── */
const EmptyChart: React.FC<{ label?: string }> = ({ label = 'Chưa có dữ liệu booking' }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 200, gap: 8 }}>
    <InboxOutlined style={{ fontSize: 36, color: '#d9d9d9' }} />
    <Text type="secondary" style={{ fontSize: 13 }}>{label}</Text>
  </div>
);

/* ── Status row ────────────────────────────────────────────────── */
const StatusRow: React.FC<{ label: string; value: number; color: string; total: number }> = ({ label, value, color, total }) => (
  <div style={{ marginBottom: 10 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: color, display: 'inline-block' }} />
        <Text style={{ fontSize: 12 }}>{label}</Text>
      </div>
      <Text strong style={{ fontSize: 12, color }}>{value}</Text>
    </div>
    <Progress
      percent={total > 0 ? Math.round((value / total) * 100) : 0}
      showInfo={false}
      strokeColor={color}
      trailColor="#f0f0f0"
      size="small"
      style={{ marginBottom: 0 }}
    />
  </div>
);

/* ── Main page ─────────────────────────────────────────────────── */
const DashboardPage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.subtitle')} />
      <Tabs
        defaultActiveKey="operations"
        size="middle"
        style={{ marginTop: 4 }}
        items={[
          {
            key: 'operations',
            label: '🏨 Vận hành',
            children: <OperationsTab />,
          },
          {
            key: 'iot',
            label: '⚡ SmartHotel IoT',
            children: <IoTDashboardPage />,
          },
        ]}
      />
    </>
  );
}

// ── Wrapper to isolate operations tab hooks ───────────────────────────────────
function OperationsTab() {
  const { t } = useTranslation();
  const { selectedHotelId } = useHotel();

  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard-tab', selectedHotelId],
    queryFn: () => dashboardApi.getSummary(selectedHotelId || undefined),
    refetchInterval: 5 * 60 * 1000,
  });

  const s = data?.data;

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 400, gap: 16 }}>
        <Spin size="large" />
        <Text type="secondary">Đang tải dữ liệu...</Text>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: 80 }}>
        <Text type="danger">{t('dashboard.errorLoading')}: {(error as Error).message}</Text>
      </div>
    );
  }

  const occupancyRate = s?.kpi.occupancy_rate || 0;
  const occupancyColor = occupancyRate >= 80 ? '#52c41a' : occupancyRate >= 50 ? '#faad14' : '#1890ff';

  const statusChartData = s ? [
    { name: 'Đã xác nhận', value: s.bookings_by_status.confirmed  },
    { name: 'Đang ở',      value: s.bookings_by_status.checked_in },
    { name: 'Chờ xử lý',  value: s.bookings_by_status.pending    },
    { name: 'Đã hủy',     value: s.bookings_by_status.cancelled  },
    { name: 'No-show',     value: s.bookings_by_status.no_show    },
  ].filter(d => d.value > 0) : [];

  const totalBookingStatus = statusChartData.reduce((a, b) => a + b.value, 0);

  const cardStyle = { borderRadius: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' };

  return (
    <>

      {/* ── Row 1: KPI Cards ── */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            title="Tỷ lệ lấp đầy"
            value={`${occupancyRate}%`}
            accentColor={occupancyColor}
            icon={<HomeOutlined />}
            iconBg={`${occupancyColor}18`}
            sub={
              <Text type="secondary" style={{ fontSize: 12 }}>
                {s?.bookings_by_status.checked_in || 0} / {s?.kpi.total_rooms || 0} phòng đang ở
              </Text>
            }
            extra={
              <Progress
                percent={occupancyRate}
                showInfo={false}
                strokeColor={occupancyColor}
                trailColor="#f0f0f0"
                size="small"
              />
            }
          />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            title={t('dashboard.totalBookings')}
            value={s?.kpi.total_bookings || 0}
            accentColor="#1890ff"
            icon={<CalendarOutlined />}
            iconBg="#1890ff18"
            sub={
              <div style={{ display: 'flex', gap: 12 }}>
                <Text style={{ fontSize: 12, color: '#52c41a' }}>
                  ● Đang ở: {s?.bookings_by_status.checked_in || 0}
                </Text>
                <Text style={{ fontSize: 12, color: '#faad14' }}>
                  ● Chờ: {s?.bookings_by_status.pending || 0}
                </Text>
              </div>
            }
          />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          {(() => {
            const pending = s?.kpi.pending_actions || 0;
            const hasAlert = pending > 0;
            return (
              <KpiCard
                title="Cần xử lý"
                value={pending}
                accentColor={hasAlert ? '#fa8c16' : '#52c41a'}
                icon={hasAlert ? <WarningOutlined /> : <CheckCircleOutlined />}
                iconBg={hasAlert ? '#fa8c1618' : '#52c41a18'}
                sub={
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {hasAlert ? 'Confirmed chưa thanh toán' : 'Không có việc cần xử lý'}
                  </Text>
                }
              />
            );
          })()}
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            title={t('dashboard.totalCustomers')}
            value={s?.kpi.total_customers || 0}
            accentColor="#722ed1"
            icon={<UserOutlined />}
            iconBg="#722ed118"
            sub={
              <div style={{ display: 'flex', gap: 12 }}>
                <Text style={{ fontSize: 12, color: '#1890ff' }}>
                  ● Khách sạn: {s?.kpi.total_hotels || 0}
                </Text>
                <Text style={{ fontSize: 12, color: '#722ed1' }}>
                  ● Phòng: {s?.kpi.total_rooms || 0}
                </Text>
              </div>
            }
          />
        </Col>
      </Row>

      {/* ── Row 2: Today + Status + Trend ── */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* Today check-in/out */}
        <Col xs={24} lg={6}>
          <Card
            style={{ ...cardStyle, height: '100%' }}
            bodyStyle={{ padding: 0 }}
          >
            {/* Header */}
            <div style={{
              background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
              borderRadius: '10px 10px 0 0',
              padding: '16px 20px',
              color: '#fff',
            }}>
              <div style={{ fontSize: 12, opacity: 0.85, marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Hoạt động hôm nay
              </div>
              <div style={{ fontSize: 11, opacity: 0.7 }}>
                {new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' })}
              </div>
            </div>

            {/* Check-in / Check-out */}
            <div style={{ display: 'flex', borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ flex: 1, padding: '16px 20px', borderRight: '1px solid #f0f0f0', textAlign: 'center' }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: '#f6ffed', border: '1px solid #b7eb8f',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 8px',
                }}>
                  <ArrowDownOutlined style={{ color: '#52c41a', fontSize: 16 }} />
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#52c41a', lineHeight: 1 }}>
                  {s?.today.check_ins || 0}
                </div>
                <Text type="secondary" style={{ fontSize: 11 }}>Check-in</Text>
              </div>
              <div style={{ flex: 1, padding: '16px 20px', textAlign: 'center' }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: '#e6f7ff', border: '1px solid #91d5ff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 8px',
                }}>
                  <ArrowUpOutlined style={{ color: '#1890ff', fontSize: 16 }} />
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#1890ff', lineHeight: 1 }}>
                  {s?.today.check_outs || 0}
                </div>
                <Text type="secondary" style={{ fontSize: 11 }}>Check-out</Text>
              </div>
            </div>

            {/* Status breakdown */}
            <div style={{ padding: '16px 20px' }}>
              <StatusRow label="Đang ở"      value={s?.bookings_by_status.checked_in || 0} color="#52c41a" total={totalBookingStatus || 1} />
              <StatusRow label="Đã xác nhận" value={s?.bookings_by_status.confirmed  || 0} color="#1890ff" total={totalBookingStatus || 1} />
              <StatusRow label="Chờ xử lý"  value={s?.bookings_by_status.pending    || 0} color="#faad14" total={totalBookingStatus || 1} />
              <StatusRow label="Đã hủy"     value={s?.bookings_by_status.cancelled  || 0} color="#ff4d4f" total={totalBookingStatus || 1} />
            </div>
          </Card>
        </Col>

        {/* 7-day Trend */}
        <Col xs={24} lg={18}>
          <Card
            style={{ ...cardStyle, height: '100%' }}
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <RiseOutlined style={{ color: '#1890ff' }} />
                <span>Xu hướng 7 ngày qua</span>
              </div>
            }
          >
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={s?.trend_7days || []} margin={{ top: 5, right: 24, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#8c8c8c' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#8c8c8c' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Legend iconType="circle" iconSize={8} />
                <Line
                  type="monotone" dataKey="check_ins" name="Check-in"
                  stroke="#52c41a" strokeWidth={2.5}
                  dot={{ r: 4, fill: '#52c41a', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone" dataKey="check_outs" name="Check-out"
                  stroke="#1890ff" strokeWidth={2.5}
                  dot={{ r: 4, fill: '#1890ff', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* ── Row 3: Charts ── */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* Booking Status Donut */}
        <Col xs={24} sm={12} lg={8}>
          <Card
            style={cardStyle}
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 4, height: 16, background: '#1890ff', borderRadius: 2, display: 'inline-block' }} />
                Trạng thái booking
              </div>
            }
          >
            {statusChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={statusChartData}
                    cx="50%" cy="50%"
                    innerRadius={55} outerRadius={85}
                    dataKey="value"
                    paddingAngle={3}
                  >
                    {statusChartData.map((_, i) => (
                      <Cell key={i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    formatter={(v: number, name: string) => [`${v} booking`, name]}
                  />
                  <Legend iconType="circle" iconSize={8} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart />
            )}
          </Card>
        </Col>

        {/* Channel Source */}
        <Col xs={24} sm={12} lg={8}>
          <Card
            style={cardStyle}
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 4, height: 16, background: '#4468f2', borderRadius: 2, display: 'inline-block' }} />
                Nguồn đặt phòng
              </div>
            }
          >
            {(s?.bookings_by_channel || []).length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={s?.bookings_by_channel || []}
                  layout="vertical"
                  margin={{ left: 8, right: 24, top: 8, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 12, fill: '#8c8c8c' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#595959' }} axisLine={false} tickLine={false} width={75} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    formatter={(v: number) => [`${v} booking`, 'Số lượng']}
                  />
                  <Bar dataKey="value" name="Booking" radius={[0, 6, 6, 0]} maxBarSize={28}>
                    {(s?.bookings_by_channel || []).map((_, i) => (
                      <Cell key={i} fill={CHANNEL_COLORS[i % CHANNEL_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart />
            )}
          </Card>
        </Col>

        {/* Payment Status */}
        <Col xs={24} sm={12} lg={8}>
          <Card
            style={cardStyle}
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 4, height: 16, background: '#52c41a', borderRadius: 2, display: 'inline-block' }} />
                Trạng thái thanh toán
              </div>
            }
          >
            {(s?.bookings_by_payment || []).length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={s?.bookings_by_payment || []}
                    cx="50%" cy="50%"
                    innerRadius={55} outerRadius={85}
                    dataKey="value"
                    paddingAngle={3}
                  >
                    {(s?.bookings_by_payment || []).map((_, i) => (
                      <Cell key={i} fill={PAYMENT_COLORS[i % PAYMENT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    formatter={(v: number, name: string) => [`${v} booking`, name]}
                  />
                  <Legend iconType="circle" iconSize={8} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart />
            )}
          </Card>
        </Col>
      </Row>

      {s?.generated_at && (
        <Text type="secondary" style={{ display: 'block', marginTop: 16, textAlign: 'right', fontSize: 11 }}>
          Cập nhật lúc: {new Date(s.generated_at).toLocaleString('vi-VN')}
        </Text>
      )}
    </>
  );
};

export default DashboardPage;
