import React, { useState } from 'react';
import {
  Table,
  Space,
  Input,
  Select,
  Tag,
  Image,
  Drawer,
  Descriptions,
  Button,
  Popconfirm,
  message,
  Tooltip,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  SearchOutlined,
  ReloadOutlined,
  EyeOutlined,
  DeleteOutlined,
  IdcardOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { idUploadsApi, IdUpload } from '../api/idUploads';
import { useAuth } from '../contexts/AuthContext';

const { Text } = Typography;

export const IdUploadsContent: React.FC = () => {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();

  // State
  const [bookingFilter, setBookingFilter] = useState('');
  const [sideFilter, setSideFilter] = useState<'front' | 'back' | undefined>();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20 });
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<IdUpload | null>(null);

  // Query
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['idUploads', pagination, bookingFilter, sideFilter],
    queryFn: () =>
      idUploadsApi.list({
        page: pagination.current,
        limit: pagination.pageSize,
        bookingReference: bookingFilter || undefined,
        side: sideFilter,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      }),
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => idUploadsApi.delete(id),
    onSuccess: () => {
      message.success(t('idUploads.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['idUploads'] });
    },
    onError: () => {
      message.error(t('idUploads.deleteError'));
    },
  });

  const items = data?.data?.items || [];
  const total = data?.data?.total || 0;

  // Side tag
  const renderSideTag = (side: string) => {
    if (side === 'front') {
      return <Tag color="blue">{t('idUploads.front')}</Tag>;
    }
    return <Tag color="orange">{t('idUploads.back')}</Tag>;
  };

  // Columns
  const columns: ColumnsType<IdUpload> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 70,
    },
    {
      title: t('idUploads.image'),
      key: 'image',
      width: 120,
      render: (_, record) => (
        <Image
          src={record.imageUrl}
          alt={`CCCD ${record.side}`}
          width={100}
          height={60}
          style={{ objectFit: 'cover', borderRadius: 4 }}
          fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAABkCAYAAADRzCGxAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAALEwAACxMBAJqcGAAAABl0RVh0U29mdHdhcmUAcGFpbnQubmV0IDQuMC4xMkMEa+wAAABBSURBVHic7cExAQAAAMKg9U9tDB+gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAODWtRAABTiWCrwAAAABJRU5ErkJggg=="
        />
      ),
    },
    {
      title: t('idUploads.side'),
      dataIndex: 'side',
      key: 'side',
      width: 100,
      render: renderSideTag,
    },
    {
      title: t('idUploads.bookingRef'),
      dataIndex: 'bookingReference',
      key: 'bookingReference',
      width: 160,
      render: (val: string | null) => val || <Text type="secondary">-</Text>,
    },
    {
      title: t('idUploads.customerId'),
      dataIndex: 'ebotCustomerId',
      key: 'ebotCustomerId',
      width: 120,
    },
    {
      title: t('idUploads.ipAddress'),
      dataIndex: 'ipAddress',
      key: 'ipAddress',
      width: 140,
      render: (val: string | null) => val || <Text type="secondary">-</Text>,
    },
    {
      title: t('idUploads.uploadedAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 170,
      render: (val: string) => dayjs(val).format('DD/MM/YYYY HH:mm:ss'),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Tooltip title={t('common.view')}>
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => {
                setSelectedRecord(record);
                setIsDetailOpen(true);
              }}
            />
          </Tooltip>
          {hasPermission('face_uploads.delete') && (
            <Popconfirm
              title={t('idUploads.confirmDelete')}
              onConfirm={() => deleteMutation.mutate(record.id)}
              okText={t('common.yes')}
              cancelText={t('common.no')}
            >
              <Tooltip title={t('common.delete')}>
                <Button type="text" size="small" danger icon={<DeleteOutlined />} />
              </Tooltip>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      {/* Filters */}
      <Space style={{ marginBottom: 16 }} wrap>
        <Input
          placeholder={t('idUploads.searchBooking')}
          prefix={<SearchOutlined />}
          value={bookingFilter}
          onChange={(e) => {
            setBookingFilter(e.target.value);
            setPagination((prev) => ({ ...prev, current: 1 }));
          }}
          style={{ width: 220 }}
          allowClear
        />
        <Select
          placeholder={t('idUploads.filterSide')}
          value={sideFilter}
          onChange={(val) => {
            setSideFilter(val);
            setPagination((prev) => ({ ...prev, current: 1 }));
          }}
          style={{ width: 160 }}
          allowClear
          options={[
            { value: 'front', label: t('idUploads.front') },
            { value: 'back', label: t('idUploads.back') },
          ]}
        />
        <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
          {t('common.refresh')}
        </Button>
      </Space>

      {/* Table */}
      <Table
        columns={columns}
        dataSource={items}
        rowKey="id"
        loading={isLoading}
        scroll={{ x: 1000 }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total,
          showSizeChanger: true,
          showTotal: (total) => t('common.totalItems', { total }),
          onChange: (page, pageSize) =>
            setPagination({ current: page, pageSize }),
        }}
      />

      {/* Detail Drawer */}
      <Drawer
        title={
          <Space>
            <IdcardOutlined />
            {t('idUploads.detail')}
          </Space>
        }
        open={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedRecord(null);
        }}
        width={600}
      >
        {selectedRecord && (
          <div>
            {/* Full image */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <Image
                src={selectedRecord.imageUrl}
                alt={`CCCD ${selectedRecord.side}`}
                style={{ maxWidth: '100%', maxHeight: 400, borderRadius: 8 }}
                fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAABkCAYAAADRzCGxAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAALEwAACxMBAJqcGAAAABl0RVh0U29mdHdhcmUAcGFpbnQubmV0IDQuMC4xMkMEa+wAAABBSURBVHic7cExAQAAAMKg9U9tDB+gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAODWtRAABTiWCrwAAAABJRU5ErkJggg=="
              />
              <div style={{ marginTop: 8 }}>
                {renderSideTag(selectedRecord.side)}
              </div>
            </div>

            {/* Info */}
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="ID">{selectedRecord.id}</Descriptions.Item>
              <Descriptions.Item label={t('idUploads.customerId')}>
                {selectedRecord.ebotCustomerId}
              </Descriptions.Item>
              <Descriptions.Item label={t('idUploads.bookingRef')}>
                {selectedRecord.bookingReference || '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('idUploads.side')}>
                {renderSideTag(selectedRecord.side)}
              </Descriptions.Item>
              <Descriptions.Item label={t('idUploads.imageHash')}>
                <Text copyable style={{ fontSize: 12, wordBreak: 'break-all' }}>
                  {selectedRecord.imageHash}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label={t('idUploads.imagePath')}>
                <Text style={{ fontSize: 12, wordBreak: 'break-all' }}>
                  {selectedRecord.imagePath}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label={t('idUploads.ipAddress')}>
                {selectedRecord.ipAddress || '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('idUploads.uploadedAt')}>
                {dayjs(selectedRecord.createdAt).format('DD/MM/YYYY HH:mm:ss')}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Drawer>
    </div>
  );
};

const IdUploadsPage: React.FC = () => <IdUploadsContent />;

export default IdUploadsPage;
