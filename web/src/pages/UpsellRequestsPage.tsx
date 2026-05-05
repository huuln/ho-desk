import React, { useState } from 'react';
import { Table, Card, Tag, Input, Select, Button, Modal, Space, Typography, message } from 'antd';
import { ArrowUpOutlined, CheckOutlined, CloseOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { upsellRequestsApi, type UpsellRequest } from '../api/upsellRequests';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader } from '../components/common';
import type { ColumnsType } from 'antd/es/table';

const { Text } = Typography;
const { TextArea } = Input;

const statusColors: Record<string, string> = {
  pending: 'orange',
  approved: 'green',
  rejected: 'red',
};

const UpsellRequestsPage: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { selectedHotelId } = useHotel();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const [searchRef, setSearchRef] = useState('');

  // Approve/reject modal state
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<UpsellRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [approveNotes, setApproveNotes] = useState('');

  // Data query
  const { data, isLoading } = useQuery({
    queryKey: ['upsell-requests', selectedHotelId, page, pageSize, statusFilter, searchRef],
    queryFn: () =>
      upsellRequestsApi.list({
        ebotHotelId: selectedHotelId || undefined,
        page,
        limit: pageSize,
        status: statusFilter,
        bookingReference: searchRef || undefined,
      }),
  });

  // Mutations
  const approveMutation = useMutation({
    mutationFn: (id: number) => upsellRequestsApi.approve(id, { notes: approveNotes || undefined }),
    onSuccess: () => {
      message.success(t('upsell.approveSuccess'));
      setApproveModalOpen(false);
      setApproveNotes('');
      queryClient.invalidateQueries({ queryKey: ['upsell-requests'] });
    },
    onError: () => message.error(t('upsell.approveError')),
  });

  const rejectMutation = useMutation({
    mutationFn: (id: number) => upsellRequestsApi.reject(id, { reason: rejectReason }),
    onSuccess: () => {
      message.success(t('upsell.rejectSuccess'));
      setRejectModalOpen(false);
      setRejectReason('');
      queryClient.invalidateQueries({ queryKey: ['upsell-requests'] });
    },
    onError: () => message.error(t('upsell.rejectError')),
  });

  const formatPrice = (val: string | null) => {
    if (!val) return '-';
    return Number(val).toLocaleString('vi-VN') + ' ₫';
  };

  const columns: ColumnsType<UpsellRequest> = [
    {
      title: t('upsell.booking'),
      dataIndex: ['booking', 'bookingReference'],
      key: 'booking',
      width: 160,
      render: (_: any, record: UpsellRequest) => (
        <div>
          <Text strong>{record.booking?.bookingReference || '-'}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.booking?.checkInDate} → {record.booking?.checkOutDate}
          </Text>
        </div>
      ),
    },
    {
      title: t('upsell.customer'),
      key: 'customer',
      width: 150,
      render: (_: any, record: UpsellRequest) =>
        record.customer
          ? `${record.customer.firstname} ${record.customer.lastname}`
          : '-',
    },
    {
      title: t('upsell.currentRoom'),
      key: 'currentRoom',
      width: 150,
      render: (_: any, record: UpsellRequest) => (
        <div>
          <Text>{record.currentRoomType?.roomTypeName || '-'}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {formatPrice(record.currentPricePerNight)}/{t('upsell.night')}
          </Text>
        </div>
      ),
    },
    {
      title: '',
      key: 'arrow',
      width: 40,
      render: () => <ArrowUpOutlined style={{ color: '#52c41a', fontSize: 16 }} />,
    },
    {
      title: t('upsell.targetRoom'),
      key: 'targetRoom',
      width: 150,
      render: (_: any, record: UpsellRequest) => (
        <div>
          <Text strong style={{ color: '#1890ff' }}>
            {record.targetRoomType?.roomTypeName || '-'}
          </Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {formatPrice(record.targetPricePerNight)}/{t('upsell.night')}
          </Text>
        </div>
      ),
    },
    {
      title: t('upsell.priceDiff'),
      key: 'priceDiff',
      width: 130,
      render: (_: any, record: UpsellRequest) => (
        <div>
          <Text type={Number(record.priceDifference) > 0 ? 'success' : 'danger'}>
            +{formatPrice(record.priceDifference)}/{t('upsell.night')}
          </Text>
          <br />
          <Text strong style={{ fontSize: 12 }}>
            {t('upsell.total')}: +{formatPrice(record.totalExtraCost)}
          </Text>
          <br />
          <Text type="secondary" style={{ fontSize: 11 }}>
            ({record.remainingNights} {t('upsell.nights')})
          </Text>
        </div>
      ),
    },
    {
      title: t('upsell.status'),
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: string, record: UpsellRequest) => (
        <div>
          <Tag color={statusColors[status]}>{t(`upsell.statuses.${status}`)}</Tag>
          {status === 'approved' && record.approvedByName && (
            <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>
              {record.approvedByName}
            </div>
          )}
          {status === 'rejected' && record.rejectedReason && (
            <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>
              {record.rejectedReason}
            </div>
          )}
        </div>
      ),
    },
    {
      title: t('upsell.createdAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 130,
      render: (val: string) => val ? dayjs(val).format('DD/MM/YYYY HH:mm') : '-',
    },
    {
      title: t('upsell.actions'),
      key: 'actions',
      width: 120,
      render: (_: any, record: UpsellRequest) => {
        if (record.status !== 'pending') return null;
        return (
          <Space>
            <Button
              type="primary"
              size="small"
              icon={<CheckOutlined />}
              onClick={() => {
                setSelectedRecord(record);
                setApproveModalOpen(true);
              }}
            >
              {t('upsell.approve')}
            </Button>
            <Button
              danger
              size="small"
              icon={<CloseOutlined />}
              onClick={() => {
                setSelectedRecord(record);
                setRejectModalOpen(true);
              }}
            >
              {t('upsell.reject')}
            </Button>
          </Space>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader title={t('upsell.title')} />

      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            placeholder={t('upsell.filterStatus')}
            allowClear
            style={{ width: 160 }}
            value={statusFilter}
            onChange={(val) => { setStatusFilter(val); setPage(1); }}
            options={[
              { value: 'pending', label: t('upsell.statuses.pending') },
              { value: 'approved', label: t('upsell.statuses.approved') },
              { value: 'rejected', label: t('upsell.statuses.rejected') },
            ]}
          />
          <Input
            placeholder={t('upsell.searchBooking')}
            prefix={<SearchOutlined />}
            style={{ width: 200 }}
            value={searchRef}
            onChange={(e) => setSearchRef(e.target.value)}
            onPressEnter={() => setPage(1)}
            allowClear
          />
          <Button
            icon={<ReloadOutlined />}
            onClick={() => queryClient.invalidateQueries({ queryKey: ['upsell-requests'] })}
          >
            {t('common.refresh')}
          </Button>
        </Space>
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={data?.data?.items || []}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: page,
            pageSize,
            total: data?.data?.total || 0,
            showSizeChanger: true,
            showTotal: (total) => `${t('common.total')}: ${total}`,
            onChange: (p, ps) => { setPage(p); setPageSize(ps); },
          }}
          scroll={{ x: 1100 }}
          size="small"
        />
      </Card>

      {/* Approve Modal */}
      <Modal
        title={t('upsell.approveTitle')}
        open={approveModalOpen}
        onOk={() => selectedRecord && approveMutation.mutate(selectedRecord.id)}
        onCancel={() => { setApproveModalOpen(false); setApproveNotes(''); }}
        confirmLoading={approveMutation.isPending}
        okText={t('upsell.approve')}
        cancelText={t('common.cancel')}
      >
        {selectedRecord && (
          <div>
            <p>
              <strong>{t('upsell.booking')}:</strong> {selectedRecord.booking?.bookingReference}
            </p>
            <p>
              <strong>{t('upsell.customer')}:</strong>{' '}
              {selectedRecord.customer
                ? `${selectedRecord.customer.firstname} ${selectedRecord.customer.lastname}`
                : '-'}
            </p>
            <p>
              <strong>{t('upsell.upgrade')}:</strong>{' '}
              {selectedRecord.currentRoomType?.roomTypeName} → {selectedRecord.targetRoomType?.roomTypeName}
            </p>
            <p>
              <strong>{t('upsell.totalExtra')}:</strong>{' '}
              <Text type="success">+{formatPrice(selectedRecord.totalExtraCost)}</Text>
              {' '}({selectedRecord.remainingNights} {t('upsell.nights')})
            </p>
            <TextArea
              rows={2}
              placeholder={t('upsell.notesPlaceholder')}
              value={approveNotes}
              onChange={(e) => setApproveNotes(e.target.value)}
            />
          </div>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal
        title={t('upsell.rejectTitle')}
        open={rejectModalOpen}
        onOk={() => selectedRecord && rejectMutation.mutate(selectedRecord.id)}
        onCancel={() => { setRejectModalOpen(false); setRejectReason(''); }}
        confirmLoading={rejectMutation.isPending}
        okText={t('upsell.reject')}
        okButtonProps={{ danger: true }}
        cancelText={t('common.cancel')}
      >
        <TextArea
          rows={3}
          placeholder={t('upsell.rejectReasonPlaceholder')}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
      </Modal>
    </div>
  );
};

export default UpsellRequestsPage;
