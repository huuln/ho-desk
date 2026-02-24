import React, { useState } from 'react';
import { Table, Space, Select, DatePicker, Modal, Descriptions, Card, Tag, Input, Row, Col, Statistic, Badge, Tooltip } from 'antd';
import { EyeOutlined, SearchOutlined, CheckCircleOutlined, CloseCircleOutlined, BarChartOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { auditLogsApi, AuditLogFilters } from '../api/auditLogs';
import { AuditLog } from '../types';
import { PageHeader } from '../components/common';
import type { ColumnsType } from 'antd/es/table';

const { RangePicker } = DatePicker;

const AuditLogsPage: React.FC = () => {
  const { t } = useTranslation();
  const [filters, setFilters] = useState<AuditLogFilters>({ page: 1, limit: 20 });
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['auditLogs', filters],
    queryFn: () => auditLogsApi.list(filters),
  });

  const { data: statsData } = useQuery({
    queryKey: ['auditLogStats', filters.hotelId],
    queryFn: () => auditLogsApi.getStats(filters.hotelId),
  });

  const actionColors: Record<string, string> = {
    created: 'green',
    updated: 'blue',
    deleted: 'red',
    cancelled: 'orange',
    checked_in: 'cyan',
    checked_out: 'purple',
    event_received: 'geekblue',
    event_published: 'volcano',
    face_registered: 'lime',
    sync: 'magenta',
    login: 'geekblue',
    logout: 'default',
  };

  const statusColors: Record<string, string> = {
    success: 'green',
    failed: 'red',
  };

  const channelColors: Record<string, string> = {
    api: 'blue',
    redis_eventbus: 'volcano',
    camera_ai: 'cyan',
    chatbot: 'green',
    webhook: 'orange',
    pms: 'purple',
  };

  const columns: ColumnsType<AuditLog> = [
    {
      title: t('auditLogs.time'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 170,
      render: (date: string) => date ? dayjs(date).format('DD/MM/YYYY HH:mm:ss') : '-',
      sorter: true,
    },
    {
      title: t('auditLogs.actor'),
      key: 'actor',
      width: 160,
      render: (_, record) => (
        <Tooltip title={`${record.actorType}${record.actorId ? ` / ${record.actorId}` : ''}`}>
          <span>{record.actorName || record.actorId || record.actorType}</span>
        </Tooltip>
      ),
    },
    {
      title: t('auditLogs.action'),
      dataIndex: 'action',
      key: 'action',
      width: 140,
      render: (action: string) => (
        <Tag color={actionColors[action] || 'default'}>{action}</Tag>
      ),
    },
    {
      title: t('auditLogs.entityType'),
      dataIndex: 'entityType',
      key: 'entityType',
      width: 180,
      ellipsis: true,
    },
    {
      title: t('auditLogs.entityId'),
      dataIndex: 'entityId',
      key: 'entityId',
      width: 120,
      ellipsis: true,
    },
    {
      title: t('auditLogs.channel'),
      dataIndex: 'channel',
      key: 'channel',
      width: 130,
      render: (channel: string) => channel ? (
        <Tag color={channelColors[channel] || 'default'}>{channel}</Tag>
      ) : '-',
    },
    {
      title: t('auditLogs.status'),
      dataIndex: 'status',
      key: 'status',
      width: 90,
      align: 'center',
      render: (status: string) => (
        <Badge
          status={status === 'success' ? 'success' : 'error'}
          text={<Tag color={statusColors[status] || 'default'} style={{ margin: 0 }}>{status}</Tag>}
        />
      ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 60,
      align: 'center',
      render: (_, record) => (
        <Tooltip title={t('auditLogs.viewDetail')}>
          <EyeOutlined style={{ cursor: 'pointer', fontSize: 16 }} onClick={() => setSelectedLog(record)} />
        </Tooltip>
      ),
    },
  ];

  // Stats summary
  const totalLogs = data?.data?.total || 0;
  const successCount = statsData?.data?.reduce((sum, s) => sum + (s.action !== 'failed' ? s.count : 0), 0) || 0;
  const topActions = statsData?.data?.slice(0, 5) || [];

  return (
    <>
      <PageHeader
        title={t('auditLogs.title')}
        subtitle={t('auditLogs.subtitle')}
      />

      {/* Stats Cards */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card size="small">
            <Statistic title={t('auditLogs.totalLogs')} value={totalLogs} prefix={<BarChartOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title={t('auditLogs.successRate')}
              value={totalLogs > 0 ? ((successCount / totalLogs) * 100).toFixed(1) : 0}
              suffix="%"
              prefix={<CheckCircleOutlined style={{ color: '#3FB950' }} />}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card size="small" title={t('auditLogs.topActions')} styles={{ body: { padding: '8px 12px' } }}>
            <Space wrap size={[4, 4]}>
              {topActions.map((s, i) => (
                <Tag key={i} color={actionColors[s.action] || 'default'}>
                  {s.action}/{s.entityType}: {s.count}
                </Tag>
              ))}
            </Space>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card style={{ marginBottom: 16 }} styles={{ body: { padding: '12px 16px' } }}>
        <Space wrap size={[8, 8]}>
          <Input
            placeholder={t('auditLogs.search')}
            prefix={<SearchOutlined />}
            style={{ width: 200 }}
            allowClear
            onChange={(e) => setFilters(f => ({ ...f, search: e.target.value, page: 1 }))}
          />
          <Select
            placeholder={t('auditLogs.action')}
            style={{ width: 160 }}
            allowClear
            onChange={(value) => setFilters(f => ({ ...f, action: value, page: 1 }))}
            options={[
              { value: 'created', label: 'created' },
              { value: 'updated', label: 'updated' },
              { value: 'deleted', label: 'deleted' },
              { value: 'event_received', label: 'event_received' },
              { value: 'event_published', label: 'event_published' },
              { value: 'face_registered', label: 'face_registered' },
              { value: 'checked_in', label: 'checked_in' },
              { value: 'checked_out', label: 'checked_out' },
              { value: 'sync', label: 'sync' },
            ]}
          />
          <Select
            placeholder={t('auditLogs.entityType')}
            style={{ width: 180 }}
            allowClear
            onChange={(value) => setFilters(f => ({ ...f, entityType: value, page: 1 }))}
            options={[
              { value: 'booking', label: 'booking' },
              { value: 'customer', label: 'customer' },
              { value: 'room', label: 'room' },
              { value: 'hawkwise_person', label: 'hawkwise_person' },
              { value: 'camera_ai.person.registered', label: 'camera_ai.person.registered' },
              { value: 'camera_ai.guest.seen', label: 'camera_ai.guest.seen' },
              { value: 'booking.face_uploaded', label: 'booking.face_uploaded' },
              { value: 'booking.cancelled', label: 'booking.cancelled' },
            ]}
          />
          <Select
            placeholder={t('auditLogs.channel')}
            style={{ width: 150 }}
            allowClear
            onChange={(value) => setFilters(f => ({ ...f, channel: value, page: 1 }))}
            options={[
              { value: 'api', label: 'API' },
              { value: 'redis_eventbus', label: 'Redis EventBus' },
              { value: 'camera_ai', label: 'Camera AI' },
              { value: 'chatbot', label: 'Chatbot' },
              { value: 'webhook', label: 'Webhook' },
            ]}
          />
          <Select
            placeholder={t('auditLogs.status')}
            style={{ width: 120 }}
            allowClear
            onChange={(value) => setFilters(f => ({ ...f, status: value, page: 1 }))}
            options={[
              { value: 'success', label: <><CheckCircleOutlined style={{ color: '#3FB950' }} /> Success</> },
              { value: 'failed', label: <><CloseCircleOutlined style={{ color: '#F85149' }} /> Failed</> },
            ]}
          />
          <RangePicker
            onChange={(dates) => {
              setFilters(f => ({
                ...f,
                dateFrom: dates?.[0]?.format('YYYY-MM-DD'),
                dateTo: dates?.[1]?.format('YYYY-MM-DD'),
                page: 1,
              }));
            }}
          />
        </Space>
      </Card>

      {/* Table */}
      <Table
        columns={columns}
        dataSource={data?.data?.items || []}
        rowKey="id"
        loading={isLoading}
        size="small"
        scroll={{ x: 1100 }}
        pagination={{
          total: data?.data?.total,
          pageSize: filters.limit,
          current: filters.page,
          showSizeChanger: true,
          showTotal: (total) => t('auditLogs.showTotal', { total }),
          onChange: (page, pageSize) => setFilters(f => ({ ...f, page, limit: pageSize })),
        }}
      />

      {/* Detail Modal */}
      <Modal
        title={t('auditLogs.details')}
        open={!!selectedLog}
        onCancel={() => setSelectedLog(null)}
        footer={null}
        width={900}
      >
        {selectedLog && (
          <>
            <Descriptions column={2} bordered size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label={t('auditLogs.time')}>
                {selectedLog.createdAt ? dayjs(selectedLog.createdAt).format('DD/MM/YYYY HH:mm:ss') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('auditLogs.status')}>
                <Tag color={statusColors[selectedLog.status] || 'default'}>{selectedLog.status}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('auditLogs.actor')}>
                {selectedLog.actorName || selectedLog.actorId || '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('auditLogs.actorType')}>
                <Tag>{selectedLog.actorType}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('auditLogs.action')}>
                <Tag color={actionColors[selectedLog.action] || 'default'}>{selectedLog.action}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('auditLogs.entityType')}>{selectedLog.entityType}</Descriptions.Item>
              <Descriptions.Item label={t('auditLogs.entityId')}>{selectedLog.entityId || '-'}</Descriptions.Item>
              <Descriptions.Item label="Hotel ID">{selectedLog.hotelId || '-'}</Descriptions.Item>
              <Descriptions.Item label={t('auditLogs.channel')}>
                {selectedLog.channel ? <Tag color={channelColors[selectedLog.channel] || 'default'}>{selectedLog.channel}</Tag> : '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('auditLogs.ip')}>{selectedLog.ipAddress || '-'}</Descriptions.Item>
              <Descriptions.Item label="Request ID" span={2}>
                <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{selectedLog.requestId || '-'}</span>
              </Descriptions.Item>
              {selectedLog.errorMessage && (
                <Descriptions.Item label={t('auditLogs.errorMessage')} span={2}>
                  <span style={{ color: '#F85149' }}>{selectedLog.errorMessage}</span>
                </Descriptions.Item>
              )}
            </Descriptions>

            {selectedLog.oldValue && Object.keys(selectedLog.oldValue).length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <h4 style={{ marginBottom: 8 }}>{t('auditLogs.oldValue')}:</h4>
                <pre style={{ background: '#1a1a2e', color: '#e0e0e0', padding: 12, borderRadius: 8, maxHeight: 200, overflow: 'auto', fontSize: 12 }}>
                  {JSON.stringify(selectedLog.oldValue, null, 2)}
                </pre>
              </div>
            )}

            {selectedLog.newValue && Object.keys(selectedLog.newValue).length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <h4 style={{ marginBottom: 8 }}>{t('auditLogs.newValue')}:</h4>
                <pre style={{ background: '#1a1a2e', color: '#e0e0e0', padding: 12, borderRadius: 8, maxHeight: 200, overflow: 'auto', fontSize: 12 }}>
                  {JSON.stringify(selectedLog.newValue, null, 2)}
                </pre>
              </div>
            )}

            {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
              <div>
                <h4 style={{ marginBottom: 8 }}>{t('auditLogs.metadata')}:</h4>
                <pre style={{ background: '#1a1a2e', color: '#e0e0e0', padding: 12, borderRadius: 8, maxHeight: 200, overflow: 'auto', fontSize: 12 }}>
                  {JSON.stringify(selectedLog.metadata, null, 2)}
                </pre>
              </div>
            )}
          </>
        )}
      </Modal>
    </>
  );
};

export default AuditLogsPage;
