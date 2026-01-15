import React, { useState } from 'react';
import { Table, Space, Select, DatePicker, Modal, Descriptions, Card, Tag } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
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
  const [filters, setFilters] = useState<AuditLogFilters>({});
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['auditLogs', filters],
    queryFn: () => auditLogsApi.list(filters),
  });

  const { data: filtersData } = useQuery({
    queryKey: ['auditLogFilters'],
    queryFn: () => auditLogsApi.getFilters(),
  });

  const actionColors: Record<string, string> = {
    create: 'green',
    update: 'blue',
    delete: 'red',
    cancel: 'orange',
    check_in: 'cyan',
    check_out: 'purple',
    login: 'geekblue',
    logout: 'default',
  };

  const columns: ColumnsType<AuditLog> = [
    {
      title: t('auditLogs.time'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => dayjs(date).format('DD/MM/YYYY HH:mm:ss'),
    },
    {
      title: t('auditLogs.user'),
      dataIndex: 'user',
      key: 'user',
      render: (user) => user?.name || t('auditLogs.system'),
    },
    {
      title: t('auditLogs.action'),
      dataIndex: 'action',
      key: 'action',
      render: (action: string) => <Tag color={actionColors[action] || 'default'}>{action}</Tag>,
    },
    {
      title: t('auditLogs.entity'),
      dataIndex: 'entity',
      key: 'entity',
    },
    {
      title: t('auditLogs.entityId'),
      dataIndex: 'entityId',
      key: 'entityId',
    },
    {
      title: t('auditLogs.ip'),
      dataIndex: 'ip',
      key: 'ip',
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 80,
      render: (_, record) => (
        <Space>
          <EyeOutlined style={{ cursor: 'pointer' }} onClick={() => setSelectedLog(record)} />
        </Space>
      ),
    },
  ];

  return (
    <>
      <PageHeader title={t('auditLogs.title')} subtitle={t('auditLogs.subtitle')} />

      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            placeholder={t('auditLogs.entity')}
            style={{ width: 150 }}
            allowClear
            onChange={(value) => setFilters(f => ({ ...f, entity: value }))}
            options={filtersData?.data.entities.map(e => ({ value: e, label: e })) || []}
          />
          <Select
            placeholder={t('auditLogs.action')}
            style={{ width: 150 }}
            allowClear
            onChange={(value) => setFilters(f => ({ ...f, action: value }))}
            options={filtersData?.data.actions.map(a => ({ value: a, label: a })) || []}
          />
          <RangePicker
            onChange={(dates) => {
              setFilters(f => ({
                ...f,
                dateFrom: dates?.[0]?.format('YYYY-MM-DD'),
                dateTo: dates?.[1]?.format('YYYY-MM-DD'),
              }));
            }}
          />
        </Space>
      </Card>

      <Table
        columns={columns}
        dataSource={data?.data.items || []}
        rowKey="id"
        loading={isLoading}
        pagination={{
          total: data?.data.total,
          pageSize: data?.data.limit,
          current: data?.data.page,
          onChange: (page, pageSize) => setFilters(f => ({ ...f, page, limit: pageSize })),
        }}
      />

      <Modal
        title={t('auditLogs.details')}
        open={!!selectedLog}
        onCancel={() => setSelectedLog(null)}
        footer={null}
        width={800}
      >
        {selectedLog && (
          <>
            <Descriptions column={2} bordered style={{ marginBottom: 16 }}>
              <Descriptions.Item label={t('auditLogs.time')}>
                {dayjs(selectedLog.createdAt).format('DD/MM/YYYY HH:mm:ss')}
              </Descriptions.Item>
              <Descriptions.Item label={t('auditLogs.user')}>{selectedLog.user?.name || t('auditLogs.system')}</Descriptions.Item>
              <Descriptions.Item label={t('auditLogs.action')}>
                <Tag color={actionColors[selectedLog.action] || 'default'}>{selectedLog.action}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('auditLogs.entity')}>{selectedLog.entity}</Descriptions.Item>
              <Descriptions.Item label={t('auditLogs.entityId')}>{selectedLog.entityId || '-'}</Descriptions.Item>
              <Descriptions.Item label={t('auditLogs.ip')}>{selectedLog.ip || '-'}</Descriptions.Item>
            </Descriptions>

            {selectedLog.before && (
              <div style={{ marginBottom: 16 }}>
                <h4>{t('auditLogs.before')}:</h4>
                <pre style={{ background: '#f5f5f5', padding: 12, borderRadius: 8, maxHeight: 200, overflow: 'auto' }}>
                  {JSON.stringify(selectedLog.before, null, 2)}
                </pre>
              </div>
            )}

            {selectedLog.after && (
              <div>
                <h4>{t('auditLogs.after')}:</h4>
                <pre style={{ background: '#f5f5f5', padding: 12, borderRadius: 8, maxHeight: 200, overflow: 'auto' }}>
                  {JSON.stringify(selectedLog.after, null, 2)}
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
