import React, { useState } from 'react';
import { Table, Card, Tag, Select, Button, Modal, Space, Input, message } from 'antd';
import { ReloadOutlined, EditOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { guestRequestsApi, type GuestRequest } from '../api/guestRequests';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader } from '../components/common';
import type { ColumnsType } from 'antd/es/table';

const { TextArea } = Input;

const typeColors: Record<string, string> = {
  special: 'blue',
  housekeeping: 'green',
  bill_issue: 'red',
  invoice: 'purple',
};

const statusColors: Record<string, string> = {
  pending: 'orange',
  active: 'orange',
  handled: 'green',
  completed: 'green',
  resolved: 'green',
  rejected: 'red',
  issued: 'cyan',
};

const GuestRequestsPage: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { selectedHotelId } = useHotel();

  const [typeFilter, setTypeFilter] = useState<string | undefined>();
  const [statusFilter, setStatusFilter] = useState<string | undefined>();

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<GuestRequest | null>(null);
  const [newStatus, setNewStatus] = useState('');
  const [updateNotes, setUpdateNotes] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['guest-requests', selectedHotelId, statusFilter],
    queryFn: () => {
      if (!selectedHotelId) return Promise.resolve([]);
      return guestRequestsApi.list(selectedHotelId, statusFilter);
    },
    enabled: !!selectedHotelId,
  });

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!selectedRecord) throw new Error('No record selected');
      const payload: any = { status: newStatus };
      if (selectedRecord.type === 'special') {
        payload.notes = updateNotes || undefined;
      } else if (selectedRecord.type === 'housekeeping') {
        payload.notes = updateNotes || undefined;
      } else if (selectedRecord.type === 'bill_issue') {
        payload.resolutionNotes = updateNotes || undefined;
      } else if (selectedRecord.type === 'invoice') {
        payload.notes = updateNotes || undefined;
      }
      return guestRequestsApi.updateStatus(selectedRecord.type, selectedRecord.id, payload);
    },
    onSuccess: () => {
      message.success(t('guestRequests.updateSuccess'));
      setModalOpen(false);
      setUpdateNotes('');
      queryClient.invalidateQueries({ queryKey: ['guest-requests'] });
    },
    onError: () => message.error(t('guestRequests.updateError')),
  });

  const filteredData = (data || []).filter((r) => {
    if (typeFilter && r.type !== typeFilter) return false;
    return true;
  });

  const getStatusOptions = (type: string) => {
    if (type === 'special') return ['pending', 'handled'];
    if (type === 'housekeeping') return ['pending', 'completed'];
    if (type === 'bill_issue') return ['pending', 'resolved'];
    if (type === 'invoice') return ['pending', 'issued'];
    return ['pending', 'handled'];
  };

  const columns: ColumnsType<GuestRequest> = [
    {
      title: t('guestRequests.type'),
      dataIndex: 'type',
      key: 'type',
      width: 140,
      render: (type: string) => {
        const labelKey = type === 'bill_issue' ? 'billIssue' : type;
        return (
          <Tag color={typeColors[type]}>
            {t(`guestRequests.${labelKey}`)}
          </Tag>
        );
      },
    },
    {
      title: t('guestRequests.booking'),
      dataIndex: 'bookingReference',
      key: 'booking',
      width: 140,
    },
    {
      title: t('guestRequests.guest'),
      dataIndex: 'guestName',
      key: 'guest',
      width: 150,
    },
    {
      title: t('guestRequests.content'),
      key: 'content',
      width: 250,
      render: (_: any, record: GuestRequest) => (
        <div>
          <Tag style={{ marginBottom: 2 }}>{record.requestType}</Tag>
          <div style={{ fontSize: 12, color: '#666' }}>{record.content || '-'}</div>
        </div>
      ),
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: string) => (
        <Tag color={statusColors[status] || 'default'}>
          {t(`guestRequests.status_${status}`, status)}
        </Tag>
      ),
    },
    {
      title: t('guestRequests.channel'),
      dataIndex: 'channel',
      key: 'channel',
      width: 100,
      render: (val: string) => val || '-',
    },
    {
      title: t('common.createdAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 140,
      render: (val: string) => val ? dayjs(val).format('DD/MM/YYYY HH:mm') : '-',
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 100,
      render: (_: any, record: GuestRequest) => (
        <Button
          size="small"
          icon={<EditOutlined />}
          onClick={() => {
            setSelectedRecord(record);
            setNewStatus(record.status);
            setUpdateNotes(record.notes || '');
            setModalOpen(true);
          }}
        >
          {t('guestRequests.handle')}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title={t('guestRequests.title')} subtitle={t('guestRequests.subtitle')} />

      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            placeholder={t('guestRequests.allTypes')}
            allowClear
            style={{ width: 160 }}
            value={typeFilter}
            onChange={(val) => setTypeFilter(val)}
            options={[
              { value: 'special', label: t('guestRequests.special') },
              { value: 'housekeeping', label: t('guestRequests.housekeeping') },
              { value: 'bill_issue', label: t('guestRequests.billIssue') },
              { value: 'invoice', label: t('guestRequests.invoice') },
            ]}
          />
          <Select
            placeholder={t('guestRequests.allStatus')}
            allowClear
            style={{ width: 160 }}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={[
              { value: 'pending', label: t('guestRequests.status_pending') },
              { value: 'handled', label: t('guestRequests.status_handled') },
              { value: 'completed', label: t('guestRequests.status_completed') },
              { value: 'resolved', label: t('guestRequests.status_resolved') },
              { value: 'issued', label: t('guestRequests.status_issued') },
            ]}
          />
          <Button
            icon={<ReloadOutlined />}
            onClick={() => queryClient.invalidateQueries({ queryKey: ['guest-requests'] })}
          >
            {t('common.refresh')}
          </Button>
        </Space>
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey={(r) => `${r.type}-${r.id}`}
          loading={isLoading}
          pagination={{ pageSize: 20, showSizeChanger: true, showTotal: (total) => `${t('common.total')}: ${total}` }}
          scroll={{ x: 1100 }}
          size="small"
        />
      </Card>

      <Modal
        title={t('guestRequests.updateStatus')}
        open={modalOpen}
        onOk={() => updateMutation.mutate()}
        onCancel={() => { setModalOpen(false); setUpdateNotes(''); }}
        confirmLoading={updateMutation.isPending}
        okText={t('common.save')}
        cancelText={t('common.cancel')}
      >
        {selectedRecord && (
          <div>
            <p>
              <strong>{t('guestRequests.type')}:</strong>{' '}
              <Tag color={typeColors[selectedRecord.type]}>
                {t(`guestRequests.${selectedRecord.type === 'bill_issue' ? 'billIssue' : selectedRecord.type}`)}
              </Tag>

            </p>
            <p><strong>{t('guestRequests.booking')}:</strong> {selectedRecord.bookingReference}</p>
            <p><strong>{t('guestRequests.guest')}:</strong> {selectedRecord.guestName}</p>
            <p><strong>{t('guestRequests.content')}:</strong> {selectedRecord.content}</p>
            <div style={{ marginBottom: 12 }}>
              <strong>{t('common.status')}:</strong>
              <Select
                style={{ width: '100%', marginTop: 4 }}
                value={newStatus}
                onChange={setNewStatus}
                options={getStatusOptions(selectedRecord.type).map((s) => ({
                  value: s,
                  label: t(`guestRequests.status_${s}`, s),
                }))}
              />
            </div>
            <div>
              <strong>{t('guestRequests.notes')}:</strong>
              <TextArea
                rows={3}
                style={{ marginTop: 4 }}
                value={updateNotes}
                onChange={(e) => setUpdateNotes(e.target.value)}
                placeholder={t('guestRequests.notesPlaceholder')}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default GuestRequestsPage;
