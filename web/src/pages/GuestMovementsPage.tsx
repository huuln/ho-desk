import React, { useState } from 'react';
import { Table, Card, Space, Tag, Input, Select, DatePicker, Button, Statistic, Row, Col, Tooltip, Image, Alert, Typography } from 'antd';
import { LoginOutlined, LogoutOutlined, SwapOutlined, UserOutlined, VideoCameraOutlined, SearchOutlined, ReloadOutlined, TeamOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { guestMovementsApi, type GuestMovement } from '../api/guestMovements';
import { camerasApi } from '../api/cameras';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader } from '../components/common';
import type { ColumnsType } from 'antd/es/table';

dayjs.extend(relativeTime);

const { RangePicker } = DatePicker;
const { Text } = Typography;

const directionConfig: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
  IN: { color: 'green', icon: <LoginOutlined />, label: 'IN' },
  OUT: { color: 'red', icon: <LogoutOutlined />, label: 'OUT' },
  BOTH: { color: 'blue', icon: <SwapOutlined />, label: 'BOTH' },
};

const GuestMovementsPage: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { selectedHotelId } = useHotel();

  // Filters
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [direction, setDirection] = useState<string | undefined>();
  const [personName, setPersonName] = useState('');
  const [bookingRef, setBookingRef] = useState('');
  const [cameraUuid, setCameraUuid] = useState<string | undefined>();
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);

  // Data queries
  const { data: movementsData, isLoading } = useQuery({
    queryKey: ['guest-movements', selectedHotelId, page, pageSize, direction, personName, bookingRef, cameraUuid, dateRange?.map((d) => d.toISOString())],
    queryFn: () =>
      guestMovementsApi.list({
        hotelId: selectedHotelId || undefined,
        page,
        limit: pageSize,
        direction: direction as any,
        personName: personName || undefined,
        bookingReference: bookingRef || undefined,
        cameraUuid: cameraUuid || undefined,
        fromDate: dateRange?.[0]?.startOf('day').toISOString(),
        toDate: dateRange?.[1]?.endOf('day').toISOString(),
      }),
    enabled: !!selectedHotelId,
    refetchInterval: 15000,
  });

  const { data: presenceData } = useQuery({
    queryKey: ['guest-presence', selectedHotelId],
    queryFn: () => guestMovementsApi.getPresence(selectedHotelId!),
    enabled: !!selectedHotelId,
    refetchInterval: 30000,
  });

  const { data: statsData } = useQuery({
    queryKey: ['guest-stats', selectedHotelId, dateRange?.map((d) => d.toISOString())],
    queryFn: () =>
      guestMovementsApi.getStats(
        selectedHotelId!,
        dateRange?.[0]?.startOf('day').toISOString(),
        dateRange?.[1]?.endOf('day').toISOString(),
      ),
    enabled: !!selectedHotelId,
    refetchInterval: 30000,
  });

  const { data: camerasData } = useQuery({
    queryKey: ['cameras', selectedHotelId],
    queryFn: () => camerasApi.list(selectedHotelId || undefined),
    enabled: !!selectedHotelId,
  });

  const movements = movementsData?.data?.items || [];
  const total = movementsData?.data?.total || 0;
  const stats = statsData?.data;
  const presenceCount = presenceData?.count || 0;
  const cameras = camerasData?.data || [];

  const columns: ColumnsType<GuestMovement> = [
    {
      title: t('guestMovements.time'),
      dataIndex: 'occurred_at',
      key: 'occurred_at',
      width: 170,
      render: (val: string) => (
        <Tooltip title={dayjs(val).format('DD/MM/YYYY HH:mm:ss')}>
          <span>{dayjs(val).fromNow()}</span>
          <div style={{ fontSize: 11, color: '#999' }}>{dayjs(val).format('HH:mm:ss DD/MM')}</div>
        </Tooltip>
      ),
    },
    {
      title: t('guestMovements.direction'),
      dataIndex: 'direction',
      key: 'direction',
      width: 80,
      align: 'center',
      render: (dir: string) => {
        const cfg = directionConfig[dir] || directionConfig.BOTH;
        return (
          <Tag icon={cfg.icon} color={cfg.color}>
            {cfg.label}
          </Tag>
        );
      },
    },
    {
      title: t('guestMovements.person'),
      key: 'person',
      width: 200,
      render: (_, record) => (
        <Space size={8}>
          {record.crop_url ? (
            <Image
              src={record.crop_url}
              width={36}
              height={36}
              style={{ borderRadius: 4, objectFit: 'cover' }}
              preview={{ mask: false }}
              fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
            />
          ) : (
            <div style={{ width: 36, height: 36, borderRadius: 4, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <UserOutlined style={{ color: '#bbb' }} />
            </div>
          )}
          <div>
            <div style={{ fontWeight: 500 }}>{record.person_name}</div>
            {record.booking_reference && (
              <Text code style={{ fontSize: 11 }}>{record.booking_reference}</Text>
            )}
          </div>
        </Space>
      ),
    },
    {
      title: t('guestMovements.camera'),
      key: 'camera',
      width: 160,
      render: (_, record) => (
        <div>
          <div style={{ fontSize: 13 }}>
            <VideoCameraOutlined style={{ marginRight: 4, color: '#1890ff' }} />
            {record.camera_name}
          </div>
          <Text type="secondary" style={{ fontSize: 11 }}>{record.camera_uuid}</Text>
        </div>
      ),
    },
    {
      title: t('guestMovements.confidence'),
      dataIndex: 'confident_score',
      key: 'confident_score',
      width: 100,
      align: 'center',
      render: (score: number) => {
        const pct = Math.round(score * 100);
        const color = pct >= 90 ? 'green' : pct >= 75 ? 'orange' : 'red';
        return <Tag color={color}>{pct}%</Tag>;
      },
    },
    {
      title: t('guestMovements.snapshot'),
      key: 'snapshot',
      width: 80,
      align: 'center',
      render: (_, record) =>
        record.snapshot_url ? (
          <Image
            src={record.snapshot_url}
            width={60}
            height={40}
            style={{ borderRadius: 4, objectFit: 'cover' }}
            fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
          />
        ) : (
          <span style={{ color: '#ccc' }}>-</span>
        ),
    },
  ];

  if (!selectedHotelId) {
    return (
      <>
        <PageHeader title={t('guestMovements.title')} subtitle={t('guestMovements.subtitle')} />
        <Alert
          message={t('guestMovements.selectHotel')}
          description={t('guestMovements.selectHotelDesc')}
          type="info"
          showIcon
          icon={<EnvironmentOutlined />}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader title={t('guestMovements.title')} subtitle={t('guestMovements.subtitle')} />

      {/* Stats cards */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title={t('guestMovements.currentPresence')}
              value={presenceCount}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title={t('guestMovements.totalIn')}
              value={stats?.in_count || 0}
              prefix={<LoginOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title={t('guestMovements.totalOut')}
              value={stats?.out_count || 0}
              prefix={<LogoutOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title={t('guestMovements.uniquePersons')}
              value={stats?.unique_persons || 0}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        {/* Filters */}
        <Space wrap size={12} style={{ marginBottom: 16 }}>
          <Input
            placeholder={t('guestMovements.searchPerson')}
            prefix={<SearchOutlined />}
            value={personName}
            onChange={(e) => { setPersonName(e.target.value); setPage(1); }}
            style={{ width: 180 }}
            allowClear
          />
          <Input
            placeholder={t('guestMovements.searchBooking')}
            value={bookingRef}
            onChange={(e) => { setBookingRef(e.target.value); setPage(1); }}
            style={{ width: 160 }}
            allowClear
          />
          <Select
            placeholder={t('guestMovements.direction')}
            value={direction}
            onChange={(val) => { setDirection(val); setPage(1); }}
            style={{ width: 110 }}
            allowClear
            options={[
              { value: 'IN', label: 'IN' },
              { value: 'OUT', label: 'OUT' },
              { value: 'BOTH', label: 'BOTH' },
            ]}
          />
          <Select
            placeholder={t('guestMovements.camera')}
            value={cameraUuid}
            onChange={(val) => { setCameraUuid(val); setPage(1); }}
            style={{ width: 200 }}
            allowClear
            showSearch
            optionFilterProp="label"
            options={cameras.map((c) => ({
              value: c.hawkwise_camera_uuid,
              label: c.name,
            }))}
          />
          <RangePicker
            value={dateRange}
            onChange={(val) => { setDateRange(val as any); setPage(1); }}
            format="DD/MM/YYYY"
          />
          <Button
            icon={<ReloadOutlined />}
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['guest-movements'] });
              queryClient.invalidateQueries({ queryKey: ['guest-presence'] });
              queryClient.invalidateQueries({ queryKey: ['guest-stats'] });
            }}
          >
            {t('common.refresh')}
          </Button>
        </Space>

        <Table
          columns={columns}
          dataSource={movements}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            showTotal: (t) => `${t} ${t === 1 ? 'record' : 'records'}`,
            onChange: (p, ps) => { setPage(p); setPageSize(ps); },
          }}
          scroll={{ x: 850 }}
          size="small"
        />
      </Card>
    </>
  );
};

export default GuestMovementsPage;
