import React, { useState } from 'react';
import {
  Card,
  Button,
  Space,
  Select,
  message,
  Tag,
  Avatar,
  Table,
  Empty,
  Popconfirm,
  Typography,
  Tooltip,
  DatePicker,
  Image,
} from 'antd';
import {
  ReloadOutlined,
  UserOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  SyncOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { hawkwiseApi, FailedRegistration, FailedRegistrationFilters, FailedRegistrationStatus } from '../api/hawkwise';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader } from '../components/common';
import type { ColumnsType } from 'antd/es/table';

const { Text } = Typography;
const { RangePicker } = DatePicker;

// Status config for tags
const statusConfig: Record<FailedRegistrationStatus, { color: string; icon: React.ReactNode }> = {
  pending: { color: 'warning', icon: <ClockCircleOutlined /> },
  retrying: { color: 'processing', icon: <SyncOutlined spin /> },
  resolved: { color: 'success', icon: <CheckCircleOutlined /> },
  dismissed: { color: 'default', icon: <CloseCircleOutlined /> },
};

const HawkwiseFailedRegistrationsPage: React.FC = () => {
  const { t } = useTranslation();
  const { selectedHotelId, hotels } = useHotel();
  const queryClient = useQueryClient();

  // Filters state
  const [filters, setFilters] = useState<FailedRegistrationFilters>({
    status: 'pending',
    page: 1,
    limit: 20,
  });
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);

  // Selection state for bulk actions
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  // Track which item is being retried
  const [retryingId, setRetryingId] = useState<number | null>(null);

  // Query for failed registrations
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['hawkwise-failed-registrations', selectedHotelId, filters, dateRange],
    queryFn: () =>
      hawkwiseApi.getFailedRegistrations({
        ...filters,
        hotelId: selectedHotelId || undefined,
        fromDate: dateRange?.[0]?.format('YYYY-MM-DD'),
        toDate: dateRange?.[1]?.format('YYYY-MM-DD'),
      }),
    enabled: true,
  });

  // Retry mutation
  const retryMutation = useMutation({
    mutationFn: (id: number) => {
      setRetryingId(id);
      return hawkwiseApi.retryRegistration(id);
    },
    onSuccess: () => {
      message.success(t('hawkwise.failedRegistrations.retrySuccess'));
      queryClient.invalidateQueries({ queryKey: ['hawkwise-failed-registrations'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('hawkwise.failedRegistrations.retryFailed'));
    },
    onSettled: () => {
      setRetryingId(null);
    },
  });

  // Dismiss mutation
  const dismissMutation = useMutation({
    mutationFn: hawkwiseApi.dismissRegistration,
    onSuccess: () => {
      message.success(t('hawkwise.failedRegistrations.dismissSuccess'));
      queryClient.invalidateQueries({ queryKey: ['hawkwise-failed-registrations'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('hawkwise.failedRegistrations.dismissFailed'));
    },
  });

  // Bulk retry mutation
  const bulkRetryMutation = useMutation({
    mutationFn: hawkwiseApi.bulkRetry,
    onSuccess: (result) => {
      message.success(
        t('hawkwise.failedRegistrations.bulkRetrySuccess', {
          success: result.data.success,
          failed: result.data.failed,
        })
      );
      setSelectedRowKeys([]);
      queryClient.invalidateQueries({ queryKey: ['hawkwise-failed-registrations'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('hawkwise.failedRegistrations.bulkRetryFailed'));
    },
  });

  // Bulk dismiss mutation
  const bulkDismissMutation = useMutation({
    mutationFn: hawkwiseApi.bulkDismiss,
    onSuccess: () => {
      message.success(t('hawkwise.failedRegistrations.bulkDismissSuccess'));
      setSelectedRowKeys([]);
      queryClient.invalidateQueries({ queryKey: ['hawkwise-failed-registrations'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('hawkwise.failedRegistrations.bulkDismissFailed'));
    },
  });

  const items = data?.data.items || [];
  const total = data?.data.total || 0;

  // Table columns
  const columns: ColumnsType<FailedRegistration> = [
    {
      title: t('faceUploads.customer'),
      key: 'customer',
      width: 220,
      render: (_, record) => (
        <Space size="small">
          <Avatar
            size={40}
            src={record.guest_face_image_url ? (
              <Image
                src={record.guest_face_image_url}
                preview={{ mask: null }}
                style={{ width: 40, height: 40, objectFit: 'cover' }}
              />
            ) : undefined}
            icon={!record.guest_face_image_url ? <UserOutlined /> : undefined}
            style={{ backgroundColor: record.guest_face_image_url ? 'transparent' : '#f0f0f0', flexShrink: 0 }}
          />
          <div style={{ minWidth: 0 }}>
            <Text strong ellipsis style={{ display: 'block', maxWidth: 150 }}>
              {record.customer_name || t('common.unknown')}
            </Text>
            <Text type="secondary" style={{ fontSize: 11 }}>
              {record.booking_reference || '-'}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: FailedRegistrationStatus) => {
        const config = statusConfig[status];
        return (
          <Tag icon={config.icon} color={config.color} style={{ margin: 0 }}>
            {t(`hawkwise.failedRegistrations.status.${status}`)}
          </Tag>
        );
      },
    },
    {
      title: t('hawkwise.failedRegistrations.failedAt'),
      dataIndex: 'failed_at',
      key: 'failed_at',
      width: 130,
      render: (date: string) => (
        <Text style={{ fontSize: 12 }}>
          {date ? dayjs(date).format('DD/MM/YY HH:mm') : '-'}
        </Text>
      ),
    },
    {
      title: t('hawkwise.failedRegistrations.attempts'),
      dataIndex: 'attempt_count',
      key: 'attempt_count',
      width: 70,
      align: 'center',
      render: (count: number) => (
        <Tag color={count > 3 ? 'red' : count > 1 ? 'orange' : 'blue'} style={{ margin: 0 }}>
          {count || 0}
        </Tag>
      ),
    },
    {
      title: t('faceUploads.errorMessage'),
      key: 'error',
      ellipsis: true,
      render: (_, record) => (
        record.status !== 'resolved' && record.error_message ? (
          <Tooltip title={record.error_message}>
            <Text type="danger" style={{ fontSize: 12 }} ellipsis>
              <ExclamationCircleOutlined style={{ marginRight: 4 }} />
              {record.error_code ? `[${record.error_code}] ` : ''}{record.error_message}
            </Text>
          </Tooltip>
        ) : record.status === 'resolved' && record.resolved_at ? (
          <Text type="success" style={{ fontSize: 12 }}>
            <CheckCircleOutlined style={{ marginRight: 4 }} />
            {dayjs(record.resolved_at).format('DD/MM/YY HH:mm')}
          </Text>
        ) : (
          <Text type="secondary">-</Text>
        )
      ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 160,
      align: 'center',
      render: (_, record) => {
        const isActionable = record.status === 'pending';
        if (!isActionable) {
          return <Text type="secondary">-</Text>;
        }

        return (
          <Space size={4}>
            <Button
              type="primary"
              icon={<SyncOutlined />}
              size="small"
              loading={retryingId === record.id}
              onClick={() => retryMutation.mutate(record.id)}
            >
              {t('hawkwise.failedRegistrations.retry')}
            </Button>
            <Popconfirm
              title={t('hawkwise.failedRegistrations.confirmDismiss')}
              onConfirm={() => dismissMutation.mutate(record.id)}
              okText={t('common.yes')}
              cancelText={t('common.no')}
            >
              <Button
                danger
                icon={<DeleteOutlined />}
                size="small"
              />
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  // Row selection config
  const rowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
    getCheckboxProps: (record: FailedRegistration) => ({
      disabled: record.status !== 'pending',
    }),
  };

  return (
    <div style={{ padding: 24 }}>
      <PageHeader
        title={t('hawkwise.failedRegistrations.title')}
        subtitle={t('hawkwise.failedRegistrations.subtitle', { count: total })}
        extra={
          <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
            {t('common.refresh')}
          </Button>
        }
      />

      {/* Filters */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            placeholder={t('hawkwise.failedRegistrations.filterByHotel')}
            style={{ width: 200 }}
            allowClear
            value={selectedHotelId}
            onChange={(value) => setFilters((f) => ({ ...f, hotelId: value }))}
            options={hotels.map((h) => ({ value: h.id, label: h.hotelName }))}
          />
          <Select
            placeholder={t('hawkwise.failedRegistrations.filterByStatus')}
            style={{ width: 150 }}
            value={filters.status}
            onChange={(value) => setFilters((f) => ({ ...f, status: value, page: 1 }))}
            options={[
              { value: 'all', label: t('common.all') },
              { value: 'pending', label: t('hawkwise.failedRegistrations.status.pending') },
              { value: 'resolved', label: t('hawkwise.failedRegistrations.status.resolved') },
              { value: 'dismissed', label: t('hawkwise.failedRegistrations.status.dismissed') },
            ]}
          />
          <RangePicker
            placeholder={[t('common.fromDate'), t('common.toDate')]}
            value={dateRange}
            onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs] | null)}
          />
        </Space>
      </Card>

      {/* Bulk Actions */}
      {selectedRowKeys.length > 0 && (
        <Card size="small" style={{ marginBottom: 16 }}>
          <Space>
            <Text strong>
              {t('common.selectAll')} ({selectedRowKeys.length})
            </Text>
            <Button
              type="primary"
              icon={<SyncOutlined />}
              loading={bulkRetryMutation.isPending}
              onClick={() => bulkRetryMutation.mutate(selectedRowKeys as number[])}
            >
              {t('hawkwise.failedRegistrations.retrySelected')}
            </Button>
            <Popconfirm
              title={t('hawkwise.failedRegistrations.confirmBulkDismiss', { count: selectedRowKeys.length })}
              onConfirm={() => bulkDismissMutation.mutate(selectedRowKeys as number[])}
              okText={t('common.yes')}
              cancelText={t('common.no')}
            >
              <Button
                danger
                icon={<DeleteOutlined />}
                loading={bulkDismissMutation.isPending}
              >
                {t('hawkwise.failedRegistrations.dismissSelected')}
              </Button>
            </Popconfirm>
          </Space>
        </Card>
      )}

      {/* Table */}
      <Card>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={items}
          loading={isLoading}
          rowSelection={rowSelection}
          pagination={{
            current: filters.page || 1,
            pageSize: filters.limit || 20,
            total: total,
            showSizeChanger: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} / ${total}`,
            onChange: (page, pageSize) => setFilters((f) => ({ ...f, page, limit: pageSize })),
          }}
          size="middle"
          locale={{
            emptyText: <Empty description={t('hawkwise.failedRegistrations.noData')} />,
          }}
        />
      </Card>
    </div>
  );
};

export default HawkwiseFailedRegistrationsPage;
