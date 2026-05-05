import React, { useState } from 'react';
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  message,
  Popconfirm,
  Tag,
  Card,
  Row,
  Col,
  Tooltip,
  Typography,
  InputNumber,
  Drawer,
  Descriptions,
  Image,
  Progress,
  Tabs,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  DeleteOutlined,
  ReloadOutlined,
  SearchOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  EyeOutlined,
  EditOutlined,
  CameraOutlined,
  IdcardOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import {
  faceUploadsApi,
  FaceUpload,
  MatchStatus,
} from '../api/faceUploads';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader } from '../components/common';
import { designTokens } from '../theme/designSystem';
import { IdUploadsContent } from './IdUploadsPage';

const { Text } = Typography;

// Match status config
const matchStatusConfig: Record<MatchStatus, { color: string; icon: React.ReactNode; label: string }> = {
  pending: { color: '#f59e0b', icon: <ClockCircleOutlined />, label: 'Pending' },
  matched: { color: '#10b981', icon: <CheckCircleOutlined />, label: 'Matched' },
  not_matched: { color: '#ef4444', icon: <CloseCircleOutlined />, label: 'Not Matched' },
  error: { color: '#6b7280', icon: <WarningOutlined />, label: 'Error' },
};

const FaceUploadsPage: React.FC = () => {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();

  // State
  const [bookingFilter, setBookingFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<MatchStatus | undefined>();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20 });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<FaceUpload | null>(null);
  const [createForm] = Form.useForm();
  const [matchForm] = Form.useForm();

  // Queries
  const { data, isLoading, refetch, isError } = useQuery({
    queryKey: ['faceUploads', pagination, bookingFilter, statusFilter],
    queryFn: () =>
      faceUploadsApi.list({
        page: pagination.current,
        limit: pagination.pageSize,
        bookingReference: bookingFilter || undefined,
        matchStatus: statusFilter,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      }),
    retry: false,
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: faceUploadsApi.create,
    onSuccess: () => {
      message.success(t('faceUploads.createSuccess'));
      queryClient.invalidateQueries({ queryKey: ['faceUploads'] });
      setIsCreateModalOpen(false);
      createForm.resetFields();
    },
    onError: () => message.error(t('faceUploads.createError')),
  });

  const updateMatchMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof faceUploadsApi.updateMatchResult>[1] }) =>
      faceUploadsApi.updateMatchResult(id, data),
    onSuccess: () => {
      message.success(t('faceUploads.updateSuccess'));
      queryClient.invalidateQueries({ queryKey: ['faceUploads'] });
      setIsMatchModalOpen(false);
      matchForm.resetFields();
    },
    onError: () => message.error(t('faceUploads.updateError')),
  });

  const deleteMutation = useMutation({
    mutationFn: faceUploadsApi.delete,
    onSuccess: () => {
      message.success(t('faceUploads.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['faceUploads'] });
    },
    onError: () => message.error(t('faceUploads.deleteError')),
  });

  // Handlers
  const handleViewDetail = (record: FaceUpload) => {
    setSelectedRecord(record);
    setIsDetailOpen(true);
  };

  const handleOpenMatchModal = (record: FaceUpload) => {
    setSelectedRecord(record);
    matchForm.setFieldsValue({
      matchScore: record.matchScore,
      matchStatus: record.matchStatus,
    });
    setIsMatchModalOpen(true);
  };

  const handleSubmitCreate = (values: any) => {
    createMutation.mutate(values);
  };

  const handleSubmitMatch = (values: any) => {
    if (selectedRecord) {
      updateMatchMutation.mutate({
        id: selectedRecord.id,
        data: {
          ...values,
          processedAt: new Date().toISOString(),
        },
      });
    }
  };

  // Permissions
  const canCreate = hasPermission('face_uploads.create');
  const canEdit = hasPermission('face_uploads.update');
  const canDelete = hasPermission('face_uploads.delete');

  // Score color helper
  const getScoreColor = (score: number | null): string => {
    if (score === null) return designTokens.colors.textMuted;
    if (score >= 0.8) return '#10b981';
    if (score >= 0.5) return '#f59e0b';
    return '#ef4444';
  };

  // Table columns
  const columns: ColumnsType<FaceUpload> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 70,
    },
    {
      title: t('faceUploads.bookingReference'),
      dataIndex: 'bookingReference',
      key: 'bookingReference',
      width: 180,
      render: (ref: string) => (
        <Tag color="blue">{ref}</Tag>
      ),
    },
    {
      title: t('faceUploads.customerId'),
      dataIndex: 'ebotCustomerId',
      key: 'ebotCustomerId',
      width: 120,
      align: 'center',
    },
    {
      title: t('faceUploads.matchStatus'),
      dataIndex: 'matchStatus',
      key: 'matchStatus',
      width: 140,
      render: (status: MatchStatus) => {
        const config = matchStatusConfig[status];
        return (
          <Tag
            icon={config.icon}
            style={{
              backgroundColor: `${config.color}20`,
              color: config.color,
              border: `1px solid ${config.color}40`,
            }}
          >
            {t(`faceUploads.statuses.${status}`)}
          </Tag>
        );
      },
    },
    {
      title: t('faceUploads.matchScore'),
      dataIndex: 'matchScore',
      key: 'matchScore',
      width: 150,
      render: (score: number | null) => {
        if (score === null) return <Text type="secondary">-</Text>;
        const percent = Math.round(score * 100);
        return (
          <Space>
            <Progress
              percent={percent}
              size="small"
              strokeColor={getScoreColor(score)}
              style={{ width: 80, marginBottom: 0 }}
              format={() => ''}
            />
            <Text style={{ color: getScoreColor(score), fontWeight: 600 }}>
              {(score * 100).toFixed(1)}%
            </Text>
          </Space>
        );
      },
    },
    {
      title: t('faceUploads.imagePath'),
      dataIndex: 'imagePath',
      key: 'imagePath',
      width: 100,
      align: 'center',
      render: (path: string) =>
        path ? (
          <Image
            src={path}
            width={40}
            height={40}
            style={{ objectFit: 'cover', borderRadius: 4 }}
            fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAABHNCSVQICAgIfAhkiAAAADlJREFUaEPt1LERADAIwDB5/6VpIRYgZArn/ycO7J3Zs+vbAgECBAgQIECAAAECBAgQIECAAIGfwAMAewD/+gG3NAAAAABJRU5ErkJggg=="
            preview={false}
          />
        ) : (
          <CameraOutlined style={{ fontSize: 20, color: designTokens.colors.textMuted }} />
        ),
    },
    {
      title: t('faceUploads.ipAddress'),
      dataIndex: 'ipAddress',
      key: 'ipAddress',
      width: 130,
      render: (ip: string | null) => ip || '-',
    },
    {
      title: t('faceUploads.processedAt'),
      dataIndex: 'processedAt',
      key: 'processedAt',
      width: 160,
      render: (date: string | null) =>
        date ? dayjs(date).format('DD/MM/YYYY HH:mm') : <Text type="secondary">-</Text>,
    },
    {
      title: t('faceUploads.createdAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (date: string) => dayjs(date).format('DD/MM/YYYY HH:mm'),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 150,
      fixed: 'right',
      render: (_: unknown, record: FaceUpload) => (
        <Space size="small">
          <Tooltip title={t('common.view')}>
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetail(record)}
            />
          </Tooltip>
          {canEdit && (
            <Tooltip title={t('faceUploads.updateMatch')}>
              <Button
                type="text"
                size="small"
                icon={<EditOutlined />}
                onClick={() => handleOpenMatchModal(record)}
              />
            </Tooltip>
          )}
          {canDelete && (
            <Popconfirm
              title={t('faceUploads.deleteConfirm')}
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
    <>
      <PageHeader
        title={t('faceUploads.title')}
        subtitle={t('faceUploads.subtitle')}
        actionLabel={canCreate ? t('faceUploads.addRecord') : undefined}
        onAction={canCreate ? () => setIsCreateModalOpen(true) : undefined}
      />

      <Tabs
        defaultActiveKey="face"
        items={[
          {
            key: 'face',
            label: (
              <Space>
                <CameraOutlined />
                {t('faceUploads.tabFace')}
              </Space>
            ),
            children: (
              <>
                {/* Filters */}
                <Card style={{ marginBottom: 16 }}>
                  <Row gutter={16}>
                    <Col flex="auto">
                      <Space wrap>
                        <Input
                          placeholder={t('faceUploads.searchBooking')}
                          prefix={<SearchOutlined />}
                          value={bookingFilter}
                          onChange={(e) => setBookingFilter(e.target.value)}
                          style={{ width: 250 }}
                          allowClear
                        />
                        <Select
                          placeholder={t('faceUploads.filterStatus')}
                          allowClear
                          style={{ width: 160 }}
                          value={statusFilter}
                          onChange={setStatusFilter}
                          options={Object.entries(matchStatusConfig).map(([value, config]) => ({
                            value,
                            label: (
                              <Space>
                                {config.icon}
                                {t(`faceUploads.statuses.${value}`)}
                              </Space>
                            ),
                          }))}
                        />
                      </Space>
                    </Col>
                    <Col>
                      <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
                        {t('common.refresh')}
                      </Button>
                    </Col>
                  </Row>
                </Card>

                {/* Table */}
                <Card>
                  {isError ? (
                    <div style={{ textAlign: 'center', padding: 40 }}>
                      <Text type="danger" style={{ fontSize: 16 }}>
                        {t('faceUploads.apiError') || 'API Face Uploads chưa sẵn sàng. Vui lòng kiểm tra backend.'}
                      </Text>
                      <br />
                      <Button
                        type="primary"
                        icon={<ReloadOutlined />}
                        onClick={() => refetch()}
                        style={{ marginTop: 16 }}
                      >
                        {t('common.refresh')}
                      </Button>
                    </div>
                  ) : (
                    <Table
                      columns={columns}
                      dataSource={data?.data.items || []}
                      rowKey="id"
                      loading={isLoading}
                      pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: data?.data.total || 0,
                        showSizeChanger: true,
                        showTotal: (total, range) => `${range[0]}-${range[1]} / ${total}`,
                        onChange: (page, pageSize) => setPagination({ current: page, pageSize }),
                      }}
                      scroll={{ x: 1400 }}
                    />
                  )}
                </Card>
              </>
            ),
          },
          {
            key: 'cccd',
            label: (
              <Space>
                <IdcardOutlined />
                {t('faceUploads.tabCccd')}
              </Space>
            ),
            children: <IdUploadsContent />,
          },
        ]}
      />

      {/* Create Modal */}
      <Modal
        title={t('faceUploads.createRecord')}
        open={isCreateModalOpen}
        onCancel={() => {
          setIsCreateModalOpen(false);
          createForm.resetFields();
        }}
        footer={null}
        width={550}
      >
        <Form form={createForm} layout="vertical" onFinish={handleSubmitCreate}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="ebotCustomerId"
                label={t('faceUploads.customerId')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="Customer ID" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="bookingReference"
                label={t('faceUploads.bookingReference')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <Input placeholder="BK-20260128-001" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="imageHash"
                label={t('faceUploads.imageHash')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <Input placeholder="SHA hash" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="imagePath"
                label={t('faceUploads.imagePath')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <Input placeholder="/uploads/face/uuid.jpg" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="matchStatus" label={t('faceUploads.matchStatus')}>
                <Select
                  placeholder={t('common.select')}
                  allowClear
                  options={Object.entries(matchStatusConfig).map(([value, config]) => ({
                    value,
                    label: (
                      <Space>
                        {config.icon}
                        {t(`faceUploads.statuses.${value}`)}
                      </Space>
                    ),
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="ipAddress" label={t('faceUploads.ipAddress')}>
                <Input placeholder="192.168.1.100" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="matchScore" label={t('faceUploads.matchScore')}>
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              max={1}
              step={0.01}
              placeholder="0.0000 - 1.0000"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setIsCreateModalOpen(false)}>{t('common.cancel')}</Button>
              <Button type="primary" htmlType="submit" loading={createMutation.isPending}>
                {t('common.create')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Update Match Result Modal */}
      <Modal
        title={t('faceUploads.updateMatch')}
        open={isMatchModalOpen}
        onCancel={() => {
          setIsMatchModalOpen(false);
          matchForm.resetFields();
        }}
        footer={null}
        width={400}
      >
        <Form form={matchForm} layout="vertical" onFinish={handleSubmitMatch}>
          <Form.Item name="matchStatus" label={t('faceUploads.matchStatus')}>
            <Select
              options={Object.entries(matchStatusConfig).map(([value, config]) => ({
                value,
                label: (
                  <Space>
                    {config.icon}
                    {t(`faceUploads.statuses.${value}`)}
                  </Space>
                ),
              }))}
            />
          </Form.Item>

          <Form.Item name="matchScore" label={t('faceUploads.matchScore')}>
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              max={1}
              step={0.01}
              placeholder="0.0000 - 1.0000"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setIsMatchModalOpen(false)}>{t('common.cancel')}</Button>
              <Button type="primary" htmlType="submit" loading={updateMatchMutation.isPending}>
                {t('common.update')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Detail Drawer */}
      <Drawer
        title={t('faceUploads.recordDetail')}
        open={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedRecord(null);
        }}
        width={500}
      >
        {selectedRecord && (
          <>
            {/* Face Image */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <Image
                src={selectedRecord.imageUrl}
                width={200}
                height={200}
                style={{ objectFit: 'cover', borderRadius: 8 }}
                fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAABHNCSVQICAgIfAhkiAAAADlJREFUaEPt1LERADAIwDB5/6VpIRYgZArn/ycO7J3Zs+vbAgECBAgQIECAAAECBAgQIECAAIGfwAMAewD/+gG3NAAAAABJRU5ErkJggg=="
              />
            </div>

            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="ID">{selectedRecord.id}</Descriptions.Item>
              <Descriptions.Item label={t('faceUploads.bookingReference')}>
                <Tag color="blue">{selectedRecord.bookingReference}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('faceUploads.customerId')}>
                {selectedRecord.ebotCustomerId}
              </Descriptions.Item>
              <Descriptions.Item label={t('faceUploads.matchStatus')}>
                {(() => {
                  const config = matchStatusConfig[selectedRecord.matchStatus];
                  return (
                    <Tag
                      icon={config.icon}
                      style={{
                        backgroundColor: `${config.color}20`,
                        color: config.color,
                        border: `1px solid ${config.color}40`,
                      }}
                    >
                      {t(`faceUploads.statuses.${selectedRecord.matchStatus}`)}
                    </Tag>
                  );
                })()}
              </Descriptions.Item>
              <Descriptions.Item label={t('faceUploads.matchScore')}>
                {selectedRecord.matchScore !== null ? (
                  <Space>
                    <Progress
                      percent={Math.round(selectedRecord.matchScore * 100)}
                      size="small"
                      strokeColor={getScoreColor(selectedRecord.matchScore)}
                      style={{ width: 120 }}
                    />
                    <Text strong style={{ color: getScoreColor(selectedRecord.matchScore) }}>
                      {(selectedRecord.matchScore * 100).toFixed(2)}%
                    </Text>
                  </Space>
                ) : (
                  '-'
                )}
              </Descriptions.Item>
              <Descriptions.Item label={t('faceUploads.imageHash')}>
                <Text code style={{ fontSize: 11 }}>{selectedRecord.imageHash}</Text>
              </Descriptions.Item>
              <Descriptions.Item label={t('faceUploads.imagePath')}>
                <Text code style={{ fontSize: 11 }}>{selectedRecord.imagePath}</Text>
              </Descriptions.Item>
              <Descriptions.Item label={t('faceUploads.ipAddress')}>
                {selectedRecord.ipAddress || '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('faceUploads.processedAt')}>
                {selectedRecord.processedAt
                  ? dayjs(selectedRecord.processedAt).format('DD/MM/YYYY HH:mm:ss')
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('faceUploads.createdAt')}>
                {dayjs(selectedRecord.createdAt).format('DD/MM/YYYY HH:mm:ss')}
              </Descriptions.Item>
            </Descriptions>
          </>
        )}
      </Drawer>
    </>
  );
};

export default FaceUploadsPage;
