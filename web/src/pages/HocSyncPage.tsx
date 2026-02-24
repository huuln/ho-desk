import React, { useState } from 'react';
import {
  Card,
  Button,
  Space,
  message,
  Tag,
  Table,
  Tabs,
  Statistic,
  Row,
  Col,
  Badge,
  Tooltip,
  Typography,
} from 'antd';
import {
  SyncOutlined,
  CheckCircleOutlined,
  TeamOutlined,
  MessageOutlined,
  HistoryOutlined,
  ApiOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import {
  hocSyncApi,
  SyncResult,
  SyncLog,
  HotelUser,
  ChannelInfo,
} from '../api/hocSync';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader } from '../components/common';
import type { ColumnsType } from 'antd/es/table';

const { Text } = Typography;

// ─── Status Connection Badge ────────────────────────────────
const ConnectionBadge: React.FC<{ connected: boolean; responseTime?: number }> = ({
  connected,
  responseTime,
}) => {
  const { t } = useTranslation();
  return (
    <Space>
      <Badge status={connected ? 'success' : 'error'} />
      <Text strong style={{ color: connected ? '#3FB950' : '#F85149' }}>
        {connected ? t('hocSync.connected') : t('hocSync.disconnected')}
      </Text>
      {responseTime !== undefined && connected && (
        <Text type="secondary" style={{ fontSize: 12 }}>
          ({responseTime}ms)
        </Text>
      )}
    </Space>
  );
};

// ─── Sync Result Display ────────────────────────────────────
const SyncResultCard: React.FC<{ result: SyncResult | null }> = ({
  result,
}) => {
  const { t } = useTranslation();
  if (!result) return null;

  return (
    <Card size="small" style={{ marginTop: 12 }}>
      <Row gutter={16}>
        <Col span={4}>
          <Statistic
            title={t('hocSync.fetched')}
            value={result.recordsFetched}
            valueStyle={{ fontSize: 18 }}
          />
        </Col>
        <Col span={4}>
          <Statistic
            title={t('hocSync.created')}
            value={result.recordsCreated}
            valueStyle={{ fontSize: 18, color: '#3FB950' }}
          />
        </Col>
        <Col span={4}>
          <Statistic
            title={t('hocSync.updated')}
            value={result.recordsUpdated}
            valueStyle={{ fontSize: 18, color: '#58A6FF' }}
          />
        </Col>
        <Col span={4}>
          <Statistic
            title={t('hocSync.skipped')}
            value={result.recordsSkipped}
            valueStyle={{ fontSize: 18 }}
          />
        </Col>
        <Col span={4}>
          <Statistic
            title={t('hocSync.failed')}
            value={result.recordsFailed}
            valueStyle={{ fontSize: 18, color: result.recordsFailed > 0 ? '#F85149' : undefined }}
          />
        </Col>
        <Col span={4}>
          <Statistic
            title={t('hocSync.duration')}
            value={result.durationMs}
            suffix="ms"
            valueStyle={{ fontSize: 18 }}
          />
        </Col>
      </Row>
      {result.errors.length > 0 && (
        <div style={{ marginTop: 8 }}>
          {result.errors.map((err, i) => (
            <Text key={i} type="danger" style={{ display: 'block', fontSize: 12 }}>
              {err}
            </Text>
          ))}
        </div>
      )}
    </Card>
  );
};

// ─── Main Page Component ────────────────────────────────────
const HocSyncPage: React.FC = () => {
  const { t } = useTranslation();
  const { selectedHotelId } = useHotel();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('overview');
  const [lastUserResult, setLastUserResult] = useState<SyncResult | null>(null);
  const [lastChannelResult, setLastChannelResult] = useState<SyncResult | null>(null);

  // ─── Queries ──────────────────────────────────────────────

  const { data: statusData, refetch: refetchStatus } = useQuery({
    queryKey: ['hoc-sync-status'],
    queryFn: () => hocSyncApi.getStatus(),
  });

  const { data: testData, refetch: refetchTest } = useQuery({
    queryKey: ['hoc-sync-test'],
    queryFn: () => hocSyncApi.testConnection(),
    refetchInterval: 30000,
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['hoc-sync-users', selectedHotelId],
    queryFn: () => hocSyncApi.getHotelUsers(selectedHotelId || undefined),
    enabled: activeTab === 'hotel-users',
  });

  const { data: channelsData, isLoading: channelsLoading } = useQuery({
    queryKey: ['hoc-sync-channels', selectedHotelId],
    queryFn: () => hocSyncApi.getChannels(selectedHotelId || undefined),
    enabled: activeTab === 'channels',
  });

  const { data: logsData, isLoading: logsLoading } = useQuery({
    queryKey: ['hoc-sync-logs'],
    queryFn: () => hocSyncApi.getLogs({ limit: 50 }),
    enabled: activeTab === 'logs',
  });

  // ─── Mutations ────────────────────────────────────────────

  const syncUsersMutation = useMutation({
    mutationFn: () => hocSyncApi.syncHotelUsers(selectedHotelId || undefined),
    onSuccess: (result) => {
      setLastUserResult(result.data);
      if (result.data.status === 'success') {
        message.success(result.message || t('hocSync.syncSuccess'));
      } else {
        message.warning(t('hocSync.syncPartial'));
      }
      queryClient.invalidateQueries({ queryKey: ['hoc-sync-status'] });
      queryClient.invalidateQueries({ queryKey: ['hoc-sync-logs'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('hocSync.syncFailed'));
    },
  });

  const syncChannelsMutation = useMutation({
    mutationFn: () => hocSyncApi.syncChannels(selectedHotelId || undefined),
    onSuccess: (result) => {
      setLastChannelResult(result.data);
      if (result.data.status === 'success') {
        message.success(result.message || t('hocSync.syncSuccess'));
      } else {
        message.warning(t('hocSync.syncPartial'));
      }
      queryClient.invalidateQueries({ queryKey: ['hoc-sync-status'] });
      queryClient.invalidateQueries({ queryKey: ['hoc-sync-logs'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('hocSync.syncFailed'));
    },
  });

  // ─── Table Columns ────────────────────────────────────────

  const userColumns: ColumnsType<HotelUser> = [
    {
      title: t('hocSync.hotelName'),
      dataIndex: 'hotel_name',
      key: 'hotel_name',
      width: 180,
      ellipsis: true,
    },
    {
      title: t('hocSync.fullName'),
      dataIndex: 'full_name',
      key: 'full_name',
      width: 160,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      width: 200,
      ellipsis: true,
    },
    {
      title: t('hocSync.role'),
      dataIndex: 'role',
      key: 'role',
      width: 100,
      render: (role: string) => (
        <Tag color={role === 'admin' ? 'red' : role === 'manager' ? 'blue' : 'default'}>
          {role}
        </Tag>
      ),
    },
    {
      title: t('hocSync.permissions'),
      dataIndex: 'permissions',
      key: 'permissions',
      render: (perms: string[]) => (
        <Tooltip title={perms.join(', ')}>
          <Tag>{perms.length} {t('hocSync.permissionsCount')}</Tag>
        </Tooltip>
      ),
    },
    {
      title: t('hocSync.primary'),
      dataIndex: 'is_primary',
      key: 'is_primary',
      width: 80,
      align: 'center',
      render: (v: boolean) => v ? <CheckCircleOutlined style={{ color: '#3FB950' }} /> : '-',
    },
  ];

  const channelColumns: ColumnsType<ChannelInfo> = [
    {
      title: t('hocSync.channelName'),
      dataIndex: 'channel_name',
      key: 'channel_name',
      width: 200,
      ellipsis: true,
    },
    {
      title: t('hocSync.platform'),
      dataIndex: 'channel_platform',
      key: 'channel_platform',
      width: 100,
      render: (platform: string) => (
        <Tag color={platform === 'zalo' ? 'blue' : platform === 'facebook' ? 'geekblue' : 'default'}>
          {platform}
        </Tag>
      ),
    },
    {
      title: 'OA ID',
      dataIndex: 'channel_uid',
      key: 'channel_uid',
      width: 150,
      ellipsis: true,
    },
    {
      title: t('hocSync.hotelName'),
      dataIndex: 'hotel_name',
      key: 'hotel_name',
      width: 180,
      render: (name: string | null) => name || <Text type="secondary">-</Text>,
    },
    {
      title: t('common.status'),
      dataIndex: 'is_active',
      key: 'is_active',
      width: 90,
      render: (active: boolean) => (
        <Tag color={active ? 'success' : 'default'}>
          {active ? t('common.active') : t('common.inactive')}
        </Tag>
      ),
    },
  ];

  const logColumns: ColumnsType<SyncLog> = [
    {
      title: t('hocSync.syncType'),
      dataIndex: 'syncType',
      key: 'syncType',
      width: 120,
      render: (type: string) => (
        <Tag icon={type === 'hotel_users' ? <TeamOutlined /> : <MessageOutlined />}>
          {type === 'hotel_users' ? t('hocSync.hotelUsers') : t('hocSync.channels')}
        </Tag>
      ),
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const colorMap: Record<string, string> = { success: 'success', failed: 'error', started: 'processing' };
        return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
      },
    },
    {
      title: t('hocSync.records'),
      key: 'records',
      width: 180,
      render: (_: any, record: SyncLog) => (
        <Space size={4}>
          <Tag color="blue">{record.recordsFetched} {t('hocSync.fetched')}</Tag>
          {record.recordsCreated > 0 && <Tag color="green">+{record.recordsCreated}</Tag>}
          {record.recordsUpdated > 0 && <Tag color="cyan">~{record.recordsUpdated}</Tag>}
          {record.recordsFailed > 0 && <Tag color="red">x{record.recordsFailed}</Tag>}
        </Space>
      ),
    },
    {
      title: t('hocSync.duration'),
      dataIndex: 'durationMs',
      key: 'durationMs',
      width: 90,
      render: (ms: number | null) => ms ? `${ms}ms` : '-',
    },
    {
      title: t('hocSync.triggeredBy'),
      dataIndex: 'triggeredBy',
      key: 'triggeredBy',
      width: 100,
    },
    {
      title: t('hocSync.startedAt'),
      dataIndex: 'startedAt',
      key: 'startedAt',
      width: 140,
      render: (date: string | null) => date ? dayjs(date).format('DD/MM/YY HH:mm:ss') : '-',
    },
    {
      title: t('hocSync.error'),
      dataIndex: 'errorMessage',
      key: 'errorMessage',
      ellipsis: true,
      render: (msg: string | null) =>
        msg ? <Text type="danger" style={{ fontSize: 12 }}>{msg}</Text> : '-',
    },
  ];

  // ─── Tab Items ────────────────────────────────────────────

  const tabItems = [
    {
      key: 'overview',
      label: (
        <span>
          <ApiOutlined /> {t('hocSync.overview')}
        </span>
      ),
      children: (
        <div>
          {/* Connection Status */}
          <Card size="small" style={{ marginBottom: 16 }}>
            <Row gutter={24} align="middle">
              <Col span={8}>
                <Text type="secondary">{t('hocSync.hocConnection')}</Text>
                <div style={{ marginTop: 4 }}>
                  <ConnectionBadge
                    connected={testData?.success ?? false}
                    responseTime={testData?.responseTime}
                  />
                </div>
              </Col>
              <Col span={8}>
                <Text type="secondary">{t('hocSync.lastSync')}</Text>
                <div style={{ marginTop: 4 }}>
                  <Text>
                    {statusData?.lastSync
                      ? dayjs(statusData.lastSync).format('DD/MM/YYYY HH:mm:ss')
                      : t('hocSync.never')}
                  </Text>
                </div>
              </Col>
              <Col span={8}>
                <Text type="secondary">{t('hocSync.syncStatus')}</Text>
                <div style={{ marginTop: 4 }}>
                  {statusData?.syncInProgress ? (
                    <Tag icon={<SyncOutlined spin />} color="processing">
                      {statusData.currentSyncType}
                    </Tag>
                  ) : (
                    <Tag icon={<CheckCircleOutlined />} color="success">
                      {t('hocSync.idle')}
                    </Tag>
                  )}
                </div>
              </Col>
            </Row>
          </Card>

          {/* Sync Actions */}
          <Row gutter={16}>
            <Col span={12}>
              <Card
                title={
                  <Space>
                    <TeamOutlined />
                    {t('hocSync.hotelUsers')}
                  </Space>
                }
                extra={
                  <Button
                    type="primary"
                    icon={<SyncOutlined />}
                    loading={syncUsersMutation.isPending}
                    onClick={() => syncUsersMutation.mutate()}
                  >
                    {t('hocSync.syncNow')}
                  </Button>
                }
              >
                <Text type="secondary">
                  {t('hocSync.hotelUsersDesc')}
                </Text>
                <SyncResultCard result={lastUserResult} />
              </Card>
            </Col>
            <Col span={12}>
              <Card
                title={
                  <Space>
                    <MessageOutlined />
                    {t('hocSync.channels')}
                  </Space>
                }
                extra={
                  <Button
                    type="primary"
                    icon={<SyncOutlined />}
                    loading={syncChannelsMutation.isPending}
                    onClick={() => syncChannelsMutation.mutate()}
                  >
                    {t('hocSync.syncNow')}
                  </Button>
                }
              >
                <Text type="secondary">
                  {t('hocSync.channelsDesc')}
                </Text>
                <SyncResultCard result={lastChannelResult} />
              </Card>
            </Col>
          </Row>
        </div>
      ),
    },
    {
      key: 'hotel-users',
      label: (
        <span>
          <TeamOutlined /> {t('hocSync.hotelUsers')} ({usersData?.total ?? 0})
        </span>
      ),
      children: (
        <Table
          rowKey={(r) => `${r.hotel_id}-${r.user_id}`}
          columns={userColumns}
          dataSource={usersData?.users || []}
          loading={usersLoading}
          size="middle"
          pagination={{ pageSize: 20, showTotal: (total, range) => `${range[0]}-${range[1]} / ${total}` }}
        />
      ),
    },
    {
      key: 'channels',
      label: (
        <span>
          <MessageOutlined /> {t('hocSync.channels')} ({channelsData?.total ?? 0})
        </span>
      ),
      children: (
        <Table
          rowKey={(r) => `${r.channel_id}-${r.hotel_id}`}
          columns={channelColumns}
          dataSource={channelsData?.channels || []}
          loading={channelsLoading}
          size="middle"
          pagination={{ pageSize: 20, showTotal: (total, range) => `${range[0]}-${range[1]} / ${total}` }}
        />
      ),
    },
    {
      key: 'logs',
      label: (
        <span>
          <HistoryOutlined /> {t('hocSync.logs')} ({logsData?.total ?? 0})
        </span>
      ),
      children: (
        <Table
          rowKey="id"
          columns={logColumns}
          dataSource={logsData?.logs || []}
          loading={logsLoading}
          size="middle"
          pagination={{ pageSize: 20, showTotal: (total, range) => `${range[0]}-${range[1]} / ${total}` }}
        />
      ),
    },
  ];

  // ─── Render ───────────────────────────────────────────────

  return (
    <div style={{ padding: 24 }}>
      <PageHeader
        title={t('hocSync.title')}
        subtitle={t('hocSync.subtitle')}
        extra={
          <Button icon={<ReloadOutlined />} onClick={() => { refetchStatus(); refetchTest(); }}>
            {t('common.refresh')}
          </Button>
        }
      />

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={tabItems}
        style={{ marginTop: 16 }}
      />
    </div>
  );
};

export default HocSyncPage;
