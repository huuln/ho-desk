import React, { useState } from 'react';
import {
  Card,
  Button,
  Space,
  message,
  Typography,
  Row,
  Col,
  Statistic,
  Tag,
  Divider,
  DatePicker,
  InputNumber,
  Alert,
  Spin,
  Descriptions,
} from 'antd';
import {
  SyncOutlined,
  CloudSyncOutlined,
  HomeOutlined,
  AppstoreOutlined,
  DollarOutlined,
  UserOutlined,
  CalendarOutlined,
  DatabaseOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { syncApi } from '../api/sync';
import { useHotel } from '../contexts/HotelContext';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader, EmptyState } from '../components/common';

const { Text } = Typography;
const { RangePicker } = DatePicker;

const SyncPage: React.FC = () => {
  const { selectedHotelId, selectedHotel } = useHotel();
  const { user, canSyncHotel } = useAuth();
  const queryClient = useQueryClient();

  // Check if user is root (super_admin with email root@ebot.vn)
  const isRoot = user?.email === 'root@ebot.vn' && user?.role === 'super_admin';

  // Check if user can sync this hotel
  const canSync = canSyncHotel(selectedHotelId);

  // State for sync options
  const [daysAhead, setDaysAhead] = useState(30);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [syncLimit, setSyncLimit] = useState(100);

  // Get sync status
  const { data: syncStatus, isLoading: statusLoading, refetch: refetchStatus } = useQuery({
    queryKey: ['syncStatus', selectedHotelId],
    queryFn: () => syncApi.getSyncStatus(selectedHotelId!),
    enabled: !!selectedHotelId,
    refetchInterval: 30000, // Refresh every 30s
  });

  // ========== ROOT ONLY Mutations ==========
  const syncAllHotelsMutation = useMutation({
    mutationFn: () => syncApi.syncAllHotels(),
    onSuccess: (data) => {
      message.success(`Sync Hotels: ${data.synced} synced, ${data.updated} updated`);
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
    },
    onError: (err: any) => {
      message.error(err.response?.data?.error?.message || 'Sync hotels failed');
    },
  });

  const syncAllRoomRatesMutation = useMutation({
    mutationFn: () => syncApi.syncAllRoomRates(daysAhead),
    onSuccess: (data) => {
      message.success(`Sync Room Rates: ${data.rates_count} rates for ${data.days_synced} days`);
    },
    onError: (err: any) => {
      message.error(err.response?.data?.error?.message || 'Sync room rates failed');
    },
  });

  const syncAllDataMutation = useMutation({
    mutationFn: () => {
      const input: any = { hotel_id: selectedHotelId! };
      if (dateRange) {
        input.from_date = dateRange[0].format('YYYY-MM-DD');
        input.to_date = dateRange[1].format('YYYY-MM-DD');
      }
      input.limit = syncLimit;
      return syncApi.syncAll(input);
    },
    onSuccess: (data) => {
      message.success(
        `Sync All: Bookings (${data.results.bookings.inserted} new, ${data.results.bookings.updated} updated), ` +
        `Customers (${data.results.customers.inserted} new, ${data.results.customers.updated} updated)`
      );
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      refetchStatus();
    },
    onError: (err: any) => {
      message.error(err.response?.data?.error?.message || 'Sync all data failed');
    },
  });

  // ========== Hotel-specific Mutations ==========
  const syncRoomTypesMutation = useMutation({
    mutationFn: () => syncApi.syncRoomTypes(selectedHotelId!),
    onSuccess: (data) => {
      // Handle both formats: synced/updated OR new_room_types/updated_room_types
      const newCount = data.synced ?? data.new_room_types ?? 0;
      const updatedCount = data.updated ?? data.updated_room_types ?? 0;
      message.success(`Sync Room Types: ${newCount} new, ${updatedCount} updated`);
      queryClient.invalidateQueries({ queryKey: ['roomTypes'] });
    },
    onError: (err: any) => {
      message.error(err.response?.data?.error?.message || 'Sync room types failed');
    },
  });

  const syncRoomsMutation = useMutation({
    mutationFn: () => syncApi.syncRooms(selectedHotelId!),
    onSuccess: (data) => {
      // Handle both formats: synced/updated OR new_rooms/updated_rooms
      const newCount = data.synced ?? data.new_rooms ?? 0;
      const updatedCount = data.updated ?? data.updated_rooms ?? 0;
      message.success(`Sync Rooms: ${newCount} new, ${updatedCount} updated`);
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['roomAvailability'] });
    },
    onError: (err: any) => {
      message.error(err.response?.data?.error?.message || 'Sync rooms failed');
    },
  });

  const syncServicesMutation = useMutation({
    mutationFn: () => syncApi.syncServices(selectedHotelId!),
    onSuccess: (data) => {
      const newCount = data.synced ?? 0;
      const updatedCount = data.updated ?? 0;
      message.success(`Sync Services: ${newCount} new, ${updatedCount} updated`);
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
    onError: (err: any) => {
      message.error(err.response?.data?.error?.message || 'Sync services failed');
    },
  });

  const syncRoomRatesMutation = useMutation({
    mutationFn: () => syncApi.syncRoomRates(selectedHotelId!, daysAhead),
    onSuccess: (data) => {
      message.success(`Sync Room Rates: ${data.rates_count} rates for ${data.days_synced} days`);
    },
    onError: (err: any) => {
      message.error(err.response?.data?.error?.message || 'Sync room rates failed');
    },
  });

  const syncBookingsMutation = useMutation({
    mutationFn: () => {
      const input: any = { hotel_id: selectedHotelId! };
      if (dateRange) {
        input.from_date = dateRange[0].format('YYYY-MM-DD');
        input.to_date = dateRange[1].format('YYYY-MM-DD');
      }
      input.limit = syncLimit;
      return syncApi.syncBookings(input);
    },
    onSuccess: (data) => {
      message.success(
        `Sync Bookings: ${data.summary.inserted} new, ${data.summary.updated} updated (${data.summary.total_received} received)`
      );
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      refetchStatus();
    },
    onError: (err: any) => {
      message.error(err.response?.data?.error?.message || 'Sync bookings failed');
    },
  });

  const syncCustomersMutation = useMutation({
    mutationFn: () => {
      const input: any = { hotel_id: selectedHotelId!, limit: syncLimit };
      return syncApi.syncCustomers(input);
    },
    onSuccess: (data) => {
      message.success(
        `Sync Customers: ${data.summary.inserted} new, ${data.summary.updated} updated (${data.summary.total_received} received)`
      );
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      refetchStatus();
    },
    onError: (err: any) => {
      message.error(err.response?.data?.error?.message || 'Sync customers failed');
    },
  });

  // Check if any mutation is loading
  const isAnySyncing =
    syncAllHotelsMutation.isPending ||
    syncAllRoomRatesMutation.isPending ||
    syncAllDataMutation.isPending ||
    syncRoomTypesMutation.isPending ||
    syncRoomsMutation.isPending ||
    syncServicesMutation.isPending ||
    syncRoomRatesMutation.isPending ||
    syncBookingsMutation.isPending ||
    syncCustomersMutation.isPending;

  if (!selectedHotelId) {
    return (
      <div style={{ padding: 24 }}>
        <EmptyState
          title="Chua chon khach san"
          description="Vui long chon khach san tu dropdown o header de su dung chuc nang dong bo"
        />
      </div>
    );
  }

  // Check if user has sync permission for this hotel
  if (!canSync) {
    return (
      <div style={{ padding: 24 }}>
        <PageHeader
          title="Dong bo du lieu"
          subtitle={`${selectedHotel?.hotelName || 'Hotel'}`}
        />
        <Alert
          message="Khong co quyen truy cap"
          description="Ban khong co quyen dong bo du lieu cho khach san nay. Vui long lien he quan tri vien de duoc cap quyen."
          type="warning"
          showIcon
        />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <PageHeader
        title="Dong bo du lieu"
        subtitle={`Dong bo du lieu tu PMS cho ${selectedHotel?.hotelName || 'Hotel'}`}
      />

      {/* Sync Status Card */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={24} align="middle">
          <Col span={6}>
            <Statistic
              title="Bookings"
              value={syncStatus?.stats?.bookings?.count || 0}
              prefix={<CalendarOutlined />}
              loading={statusLoading}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {syncStatus?.stats?.bookings?.last_updated_at
                ? `Cap nhat: ${dayjs(syncStatus.stats.bookings.last_updated_at).format('DD/MM/YYYY HH:mm')}`
                : 'Chua dong bo'}
            </Text>
          </Col>
          <Col span={6}>
            <Statistic
              title="Customers"
              value={syncStatus?.stats?.customers?.count || 0}
              prefix={<UserOutlined />}
              loading={statusLoading}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {syncStatus?.stats?.customers?.last_updated_at
                ? `Cap nhat: ${dayjs(syncStatus.stats.customers.last_updated_at).format('DD/MM/YYYY HH:mm')}`
                : 'Chua dong bo'}
            </Text>
          </Col>
          <Col span={12} style={{ textAlign: 'right' }}>
            <Button icon={<SyncOutlined spin={statusLoading} />} onClick={() => refetchStatus()}>
              Lam moi trang thai
            </Button>
          </Col>
        </Row>
      </Card>

      {/* ROOT ONLY Section */}
      {isRoot && (
        <>
          <Alert
            message="Quyen Root Admin"
            description="Ban co quyen thuc hien cac thao tac dong bo toan he thong"
            type="warning"
            showIcon
            icon={<ThunderboltOutlined />}
            style={{ marginBottom: 24 }}
          />

          <Card
            title={
              <Space>
                <ThunderboltOutlined style={{ color: '#fa541c' }} />
                <span>Dong bo toan he thong (ROOT ONLY)</span>
              </Space>
            }
            style={{ marginBottom: 24 }}
            extra={<Tag color="red">ROOT</Tag>}
          >
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Card size="small" hoverable>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Space>
                      <HomeOutlined style={{ fontSize: 24, color: '#1890ff' }} />
                      <div>
                        <Text strong>Sync All Hotels</Text>
                        <br />
                        <Text type="secondary">Dong bo tat ca hotels tu PMS</Text>
                      </div>
                    </Space>
                    <Button
                      type="primary"
                      icon={<SyncOutlined spin={syncAllHotelsMutation.isPending} />}
                      onClick={() => syncAllHotelsMutation.mutate()}
                      loading={syncAllHotelsMutation.isPending}
                      block
                    >
                      Sync Hotels
                    </Button>
                  </Space>
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small" hoverable>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Space>
                      <DollarOutlined style={{ fontSize: 24, color: '#52c41a' }} />
                      <div>
                        <Text strong>Sync All Room Rates</Text>
                        <br />
                        <Text type="secondary">Dong bo gia phong tat ca hotels</Text>
                      </div>
                    </Space>
                    <Space style={{ marginBottom: 8 }}>
                      <Text>So ngay:</Text>
                      <InputNumber
                        min={1}
                        max={90}
                        value={daysAhead}
                        onChange={(v) => setDaysAhead(v || 30)}
                        style={{ width: 80 }}
                      />
                    </Space>
                    <Button
                      type="primary"
                      icon={<SyncOutlined spin={syncAllRoomRatesMutation.isPending} />}
                      onClick={() => syncAllRoomRatesMutation.mutate()}
                      loading={syncAllRoomRatesMutation.isPending}
                      block
                      style={{ background: '#52c41a', borderColor: '#52c41a' }}
                    >
                      Sync Room Rates
                    </Button>
                  </Space>
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small" hoverable>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Space>
                      <DatabaseOutlined style={{ fontSize: 24, color: '#722ed1' }} />
                      <div>
                        <Text strong>Sync All Data</Text>
                        <br />
                        <Text type="secondary">Bookings + Customers</Text>
                      </div>
                    </Space>
                    <Button
                      type="primary"
                      icon={<SyncOutlined spin={syncAllDataMutation.isPending} />}
                      onClick={() => syncAllDataMutation.mutate()}
                      loading={syncAllDataMutation.isPending}
                      block
                      style={{ background: '#722ed1', borderColor: '#722ed1' }}
                    >
                      Sync All
                    </Button>
                  </Space>
                </Card>
              </Col>
            </Row>
          </Card>
        </>
      )}

      {/* Sync Options */}
      <Card title="Tuy chon dong bo" style={{ marginBottom: 24 }}>
        <Row gutter={24}>
          <Col span={8}>
            <Space direction="vertical">
              <Text strong>Khoang thoi gian:</Text>
              <RangePicker
                value={dateRange}
                onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs] | null)}
                format="DD/MM/YYYY"
                style={{ width: '100%' }}
                placeholder={['Tu ngay', 'Den ngay']}
              />
            </Space>
          </Col>
          <Col span={8}>
            <Space direction="vertical">
              <Text strong>Gioi han ban ghi:</Text>
              <InputNumber
                min={10}
                max={500}
                value={syncLimit}
                onChange={(v) => setSyncLimit(v || 100)}
                style={{ width: '100%' }}
              />
            </Space>
          </Col>
          <Col span={8}>
            <Space direction="vertical">
              <Text strong>So ngay (Room Rates):</Text>
              <InputNumber
                min={1}
                max={90}
                value={daysAhead}
                onChange={(v) => setDaysAhead(v || 30)}
                style={{ width: '100%' }}
              />
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Hotel-specific Sync */}
      <Row gutter={[16, 16]}>
        {/* Master Data */}
        <Col span={12}>
          <Card
            title={
              <Space>
                <AppstoreOutlined />
                <span>Du lieu Master</span>
              </Space>
            }
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Button
                icon={<SyncOutlined spin={syncRoomTypesMutation.isPending} />}
                onClick={() => syncRoomTypesMutation.mutate()}
                loading={syncRoomTypesMutation.isPending}
                disabled={isAnySyncing}
                block
              >
                Sync Loai phong (Room Types)
              </Button>
              <Button
                icon={<SyncOutlined spin={syncRoomsMutation.isPending} />}
                onClick={() => syncRoomsMutation.mutate()}
                loading={syncRoomsMutation.isPending}
                disabled={isAnySyncing}
                block
              >
                Sync Phong (Rooms)
              </Button>
              <Button
                icon={<SyncOutlined spin={syncServicesMutation.isPending} />}
                onClick={() => syncServicesMutation.mutate()}
                loading={syncServicesMutation.isPending}
                disabled={isAnySyncing}
                block
              >
                Sync Dich vu (Services)
              </Button>
              <Button
                icon={<SyncOutlined spin={syncRoomRatesMutation.isPending} />}
                onClick={() => syncRoomRatesMutation.mutate()}
                loading={syncRoomRatesMutation.isPending}
                disabled={isAnySyncing}
                block
              >
                Sync Gia phong ({daysAhead} ngay)
              </Button>
            </Space>
          </Card>
        </Col>

        {/* Transaction Data */}
        <Col span={12}>
          <Card
            title={
              <Space>
                <CloudSyncOutlined />
                <span>Du lieu giao dich</span>
              </Space>
            }
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Button
                type="primary"
                icon={<SyncOutlined spin={syncBookingsMutation.isPending} />}
                onClick={() => syncBookingsMutation.mutate()}
                loading={syncBookingsMutation.isPending}
                disabled={isAnySyncing}
                block
              >
                Sync Bookings
                {dateRange && (
                  <Text type="secondary" style={{ marginLeft: 8, fontSize: 12 }}>
                    ({dateRange[0].format('DD/MM')} - {dateRange[1].format('DD/MM')})
                  </Text>
                )}
              </Button>
              <Button
                type="primary"
                icon={<SyncOutlined spin={syncCustomersMutation.isPending} />}
                onClick={() => syncCustomersMutation.mutate()}
                loading={syncCustomersMutation.isPending}
                disabled={isAnySyncing}
                block
                style={{ background: '#13c2c2', borderColor: '#13c2c2' }}
              >
                Sync Customers
              </Button>
            </Space>

            <Divider />

            <Descriptions column={1} size="small">
              <Descriptions.Item label="Hotel ID">{selectedHotelId}</Descriptions.Item>
              <Descriptions.Item label="Hotel Name">{selectedHotel?.hotelName}</Descriptions.Item>
              <Descriptions.Item label="PMS ID">{selectedHotel?.sourcePmsId || '-'}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>

      {/* Loading Overlay */}
      {isAnySyncing && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: 'white',
            padding: '12px 24px',
            borderRadius: 8,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 1000,
          }}
        >
          <Space>
            <Spin size="small" />
            <Text>Dang dong bo du lieu...</Text>
          </Space>
        </div>
      )}
    </div>
  );
};

export default SyncPage;
