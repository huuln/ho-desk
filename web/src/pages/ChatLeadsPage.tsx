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
  Statistic,
  DatePicker,
  Switch,
  InputNumber,
  Drawer,
  Descriptions,
  Timeline,
  Badge,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  SearchOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  FireOutlined,
  ThunderboltOutlined,
  CloudOutlined,
  UserOutlined,
  PhoneOutlined,
  SwapOutlined,
  EyeOutlined,
  BellOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { chatLeadsApi, ChatLead, LeadStatus, LeadQuality, ChatLeadStats } from '../api/chatLeads';
import { useAuth } from '../contexts/AuthContext';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader } from '../components/common';
import { designTokens } from '../theme/designSystem';

dayjs.extend(relativeTime);

const { Text } = Typography;
const { TextArea } = Input;

// Status config with colors
const statusConfig: Record<LeadStatus, { color: string; icon: React.ReactNode; label: string }> = {
  new: { color: '#8b5cf6', icon: <UserOutlined />, label: 'New' },
  active: { color: '#10b981', icon: <CheckCircleOutlined />, label: 'Active' },
  inactive: { color: '#6b7280', icon: <CloseCircleOutlined />, label: 'Inactive' },
  converted: { color: '#3b82f6', icon: <SwapOutlined />, label: 'Converted' },
  lost: { color: '#ef4444', icon: <CloseCircleOutlined />, label: 'Lost' },
};

// Quality config with colors
const qualityConfig: Record<LeadQuality, { color: string; icon: React.ReactNode; label: string }> = {
  hot: { color: '#ef4444', icon: <FireOutlined />, label: 'Hot' },
  warm: { color: '#f59e0b', icon: <ThunderboltOutlined />, label: 'Warm' },
  cold: { color: '#3b82f6', icon: <CloudOutlined />, label: 'Cold' },
};

const ChatLeadsPage: React.FC = () => {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const { selectedHotelId } = useHotel();
  const queryClient = useQueryClient();

  // State
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | undefined>();
  const [qualityFilter, setQualityFilter] = useState<LeadQuality | undefined>();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<ChatLead | null>(null);
  const [selectedLead, setSelectedLead] = useState<ChatLead | null>(null);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [convertForm] = Form.useForm();

  // Queries with error handling
  const { data, isLoading, refetch, isError } = useQuery({
    queryKey: ['chatLeads', pagination, searchText, statusFilter, qualityFilter, selectedHotelId],
    queryFn: () =>
      chatLeadsApi.list({
        page: pagination.current,
        limit: pagination.pageSize,
        hotelId: selectedHotelId || undefined,
        search: searchText || undefined,
        status: statusFilter,
        leadQuality: qualityFilter,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      }),
    retry: false,
  });

  const { data: statsData } = useQuery({
    queryKey: ['chatLeadsStats'],
    queryFn: () => chatLeadsApi.getStats(),
    retry: false,
  });

  const { data: followUpData } = useQuery({
    queryKey: ['chatLeadsFollowUp'],
    queryFn: () => chatLeadsApi.getNeedsFollowUp(10),
    retry: false,
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: chatLeadsApi.create,
    onSuccess: () => {
      message.success(t('chatLeads.createSuccess'));
      queryClient.invalidateQueries({ queryKey: ['chatLeads'] });
      queryClient.invalidateQueries({ queryKey: ['chatLeadsStats'] });
      handleCloseModal();
    },
    onError: () => message.error(t('chatLeads.createError')),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof chatLeadsApi.update>[1] }) =>
      chatLeadsApi.update(id, data),
    onSuccess: () => {
      message.success(t('chatLeads.updateSuccess'));
      queryClient.invalidateQueries({ queryKey: ['chatLeads'] });
      queryClient.invalidateQueries({ queryKey: ['chatLeadsStats'] });
      handleCloseModal();
    },
    onError: () => message.error(t('chatLeads.updateError')),
  });

  const deleteMutation = useMutation({
    mutationFn: chatLeadsApi.delete,
    onSuccess: () => {
      message.success(t('chatLeads.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['chatLeads'] });
      queryClient.invalidateQueries({ queryKey: ['chatLeadsStats'] });
    },
    onError: () => message.error(t('chatLeads.deleteError')),
  });

  const convertMutation = useMutation({
    mutationFn: ({ id, bookingId }: { id: number; bookingId: number }) =>
      chatLeadsApi.convert(id, bookingId),
    onSuccess: () => {
      message.success(t('chatLeads.convertSuccess'));
      queryClient.invalidateQueries({ queryKey: ['chatLeads'] });
      queryClient.invalidateQueries({ queryKey: ['chatLeadsStats'] });
      setIsConvertModalOpen(false);
      convertForm.resetFields();
    },
    onError: () => message.error(t('chatLeads.convertError')),
  });

  const followUpMutation = useMutation({
    mutationFn: chatLeadsApi.incrementFollowUp,
    onSuccess: () => {
      message.success(t('chatLeads.followUpSuccess'));
      queryClient.invalidateQueries({ queryKey: ['chatLeads'] });
      queryClient.invalidateQueries({ queryKey: ['chatLeadsFollowUp'] });
    },
    onError: () => message.error(t('chatLeads.followUpError')),
  });

  // Handlers
  const handleOpenModal = (lead?: ChatLead) => {
    setEditingLead(lead || null);
    if (lead) {
      form.setFieldsValue({
        ...lead,
        lastInteractionAt: lead.lastInteractionAt ? dayjs(lead.lastInteractionAt) : undefined,
        nextFollowUpAt: lead.nextFollowUpAt ? dayjs(lead.nextFollowUpAt) : undefined,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({ status: 'active', optOut: false });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingLead(null);
    form.resetFields();
  };

  const handleSubmit = (values: any) => {
    const data = {
      ...values,
      lastInteractionAt: values.lastInteractionAt?.toISOString(),
      nextFollowUpAt: values.nextFollowUpAt?.toISOString(),
    };

    if (editingLead) {
      updateMutation.mutate({ id: editingLead.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleViewDetail = (lead: ChatLead) => {
    setSelectedLead(lead);
    setIsDetailOpen(true);
  };

  const handleOpenConvert = (lead: ChatLead) => {
    setSelectedLead(lead);
    setIsConvertModalOpen(true);
  };

  const handleConvert = (values: { bookingId: number }) => {
    if (selectedLead) {
      convertMutation.mutate({ id: selectedLead.id, bookingId: values.bookingId });
    }
  };

  // Get stats count
  const getStatCount = (status: LeadStatus): number => {
    const stat = statsData?.data.find((s: ChatLeadStats) => s.status === status);
    return stat?.count || 0;
  };

  const totalLeads = statsData?.data.reduce((sum: number, s: ChatLeadStats) => sum + s.count, 0) || 0;

  // Permissions
  const canCreate = hasPermission('chat_leads.create');
  const canEdit = hasPermission('chat_leads.update');
  const canDelete = hasPermission('chat_leads.delete');

  // Table columns
  const columns: ColumnsType<ChatLead> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 70,
    },
    {
      title: t('chatLeads.status'),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: LeadStatus) => {
        const config = statusConfig[status];
        return (
          <Tag
            icon={config.icon}
            style={{
              backgroundColor: `${config.color}20`,
              color: config.color,
              border: `1px solid ${config.color}40`,
            }}
          >
            {t(`chatLeads.statuses.${status}`)}
          </Tag>
        );
      },
    },
    {
      title: t('chatLeads.quality'),
      dataIndex: 'leadQuality',
      key: 'leadQuality',
      width: 100,
      render: (quality: LeadQuality | null) => {
        if (!quality) return '-';
        const config = qualityConfig[quality];
        return (
          <Tag
            icon={config.icon}
            style={{
              backgroundColor: `${config.color}20`,
              color: config.color,
              border: `1px solid ${config.color}40`,
            }}
          >
            {t(`chatLeads.qualities.${quality}`)}
          </Tag>
        );
      },
    },
    {
      title: t('chatLeads.lastMessage'),
      dataIndex: 'lastMessage',
      key: 'lastMessage',
      ellipsis: true,
      render: (msg: string | null) => (
        <Tooltip title={msg}>
          <Text style={{ maxWidth: 200 }} ellipsis>
            {msg || '-'}
          </Text>
        </Tooltip>
      ),
    },
    {
      title: t('chatLeads.source'),
      dataIndex: 'leadSource',
      key: 'leadSource',
      width: 100,
      render: (source: string | null) =>
        source ? <Tag>{source}</Tag> : '-',
    },
    {
      title: t('chatLeads.followUpCount'),
      dataIndex: 'followUpCount',
      key: 'followUpCount',
      width: 100,
      align: 'center',
      render: (count: number) => (
        <Badge
          count={count}
          showZero
          style={{ backgroundColor: count > 0 ? designTokens.colors.accentPrimary : designTokens.colors.textMuted }}
        />
      ),
    },
    {
      title: t('chatLeads.nextFollowUp'),
      dataIndex: 'nextFollowUpAt',
      key: 'nextFollowUpAt',
      width: 150,
      render: (date: string | null) => {
        if (!date) return '-';
        const d = dayjs(date);
        const isPast = d.isBefore(dayjs());
        return (
          <Text type={isPast ? 'danger' : undefined}>
            {d.format('DD/MM/YYYY HH:mm')}
          </Text>
        );
      },
    },
    {
      title: t('chatLeads.lastInteraction'),
      dataIndex: 'lastInteractionAt',
      key: 'lastInteractionAt',
      width: 150,
      render: (date: string | null) =>
        date ? (
          <Tooltip title={dayjs(date).format('DD/MM/YYYY HH:mm')}>
            <Text type="secondary">{dayjs(date).fromNow()}</Text>
          </Tooltip>
        ) : (
          '-'
        ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 180,
      fixed: 'right',
      render: (_: unknown, record: ChatLead) => (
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
            <>
              <Tooltip title={t('chatLeads.markFollowUp')}>
                <Button
                  type="text"
                  size="small"
                  icon={<PhoneOutlined />}
                  onClick={() => followUpMutation.mutate(record.id)}
                  loading={followUpMutation.isPending}
                />
              </Tooltip>
              <Tooltip title={t('common.edit')}>
                <Button
                  type="text"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => handleOpenModal(record)}
                />
              </Tooltip>
              {record.status !== 'converted' && (
                <Tooltip title={t('chatLeads.convert')}>
                  <Button
                    type="text"
                    size="small"
                    icon={<SwapOutlined />}
                    onClick={() => handleOpenConvert(record)}
                  />
                </Tooltip>
              )}
            </>
          )}
          {canDelete && (
            <Popconfirm
              title={t('chatLeads.deleteConfirm')}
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
        title={t('chatLeads.title')}
        subtitle={t('chatLeads.subtitle')}
        actionLabel={canCreate ? t('chatLeads.addLead') : undefined}
        onAction={canCreate ? () => handleOpenModal() : undefined}
      />

      {/* Stats Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <Card
            style={{
              background: designTokens.colors.canvasTertiary,
              border: `1px solid ${designTokens.colors.border}`,
            }}
          >
            <Statistic
              title={t('chatLeads.totalLeads')}
              value={totalLeads}
              prefix={<UserOutlined />}
              valueStyle={{ color: designTokens.colors.textPrimary }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            style={{
              background: `${statusConfig.active.color}15`,
              border: `1px solid ${statusConfig.active.color}40`,
            }}
          >
            <Statistic
              title={t('chatLeads.statuses.active')}
              value={getStatCount('active')}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: statusConfig.active.color }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            style={{
              background: `${statusConfig.converted.color}15`,
              border: `1px solid ${statusConfig.converted.color}40`,
            }}
          >
            <Statistic
              title={t('chatLeads.statuses.converted')}
              value={getStatCount('converted')}
              prefix={<SwapOutlined />}
              valueStyle={{ color: statusConfig.converted.color }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            style={{
              background: `${statusConfig.lost.color}15`,
              border: `1px solid ${statusConfig.lost.color}40`,
            }}
          >
            <Statistic
              title={t('chatLeads.statuses.lost')}
              value={getStatCount('lost')}
              prefix={<CloseCircleOutlined />}
              valueStyle={{ color: statusConfig.lost.color }}
            />
          </Card>
        </Col>
      </Row>

      {/* Follow-up Alert */}
      {followUpData?.data && followUpData.data.length > 0 && (
        <Card
          size="small"
          style={{
            marginBottom: 16,
            background: `${designTokens.colors.warning}15`,
            border: `1px solid ${designTokens.colors.warning}40`,
          }}
        >
          <Space>
            <BellOutlined style={{ color: designTokens.colors.warning, fontSize: 18 }} />
            <Text>
              <Text strong>{followUpData.data.length}</Text> {t('chatLeads.needsFollowUp')}
            </Text>
          </Space>
        </Card>
      )}

      {/* Filters */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col flex="auto">
            <Space wrap>
              <Input
                placeholder={t('chatLeads.searchPlaceholder')}
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ width: 250 }}
                allowClear
              />
              <Select
                placeholder={t('chatLeads.filterStatus')}
                allowClear
                style={{ width: 150 }}
                value={statusFilter}
                onChange={setStatusFilter}
                options={Object.entries(statusConfig).map(([value, config]) => ({
                  value,
                  label: (
                    <Space>
                      {config.icon}
                      {t(`chatLeads.statuses.${value}`)}
                    </Space>
                  ),
                }))}
              />
              <Select
                placeholder={t('chatLeads.filterQuality')}
                allowClear
                style={{ width: 150 }}
                value={qualityFilter}
                onChange={setQualityFilter}
                options={Object.entries(qualityConfig).map(([value, config]) => ({
                  value,
                  label: (
                    <Space>
                      {config.icon}
                      {t(`chatLeads.qualities.${value}`)}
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
              {t('chatLeads.apiError') || 'API Chat Leads chưa sẵn sàng. Vui lòng kiểm tra backend.'}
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
            scroll={{ x: 1200 }}
          />
        )}
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={editingLead ? t('chatLeads.editLead') : t('chatLeads.createLead')}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="customerChannelId"
                label={t('chatLeads.customerChannelId')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="ID" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="leadSource" label={t('chatLeads.source')}>
                <Select
                  placeholder={t('common.select')}
                  allowClear
                  options={[
                    { value: 'zalo', label: 'Zalo' },
                    { value: 'facebook', label: 'Facebook' },
                    { value: 'telegram', label: 'Telegram' },
                    { value: 'whatsapp', label: 'WhatsApp' },
                    { value: 'webchat', label: 'Web Chat' },
                    { value: 'direct', label: 'Direct' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="status" label={t('chatLeads.status')}>
                <Select
                  options={Object.entries(statusConfig).map(([value, config]) => ({
                    value,
                    label: (
                      <Space>
                        {config.icon}
                        {t(`chatLeads.statuses.${value}`)}
                      </Space>
                    ),
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="leadQuality" label={t('chatLeads.quality')}>
                <Select
                  allowClear
                  placeholder={t('common.select')}
                  options={Object.entries(qualityConfig).map(([value, config]) => ({
                    value,
                    label: (
                      <Space>
                        {config.icon}
                        {t(`chatLeads.qualities.${value}`)}
                      </Space>
                    ),
                  }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="lastMessage" label={t('chatLeads.lastMessage')}>
            <TextArea rows={3} placeholder={t('chatLeads.lastMessagePlaceholder')} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="lastInteractionAt" label={t('chatLeads.lastInteraction')}>
                <DatePicker showTime style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="nextFollowUpAt" label={t('chatLeads.nextFollowUp')}>
                <DatePicker showTime style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="notes" label={t('chatLeads.notes')}>
            <TextArea rows={2} placeholder={t('chatLeads.notesPlaceholder')} />
          </Form.Item>

          <Form.Item name="optOut" label={t('chatLeads.optOut')} valuePropName="checked">
            <Switch />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={handleCloseModal}>{t('common.cancel')}</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {editingLead ? t('common.update') : t('common.create')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Convert Modal */}
      <Modal
        title={t('chatLeads.convertToBooking')}
        open={isConvertModalOpen}
        onCancel={() => {
          setIsConvertModalOpen(false);
          convertForm.resetFields();
        }}
        footer={null}
        width={400}
      >
        <Form form={convertForm} layout="vertical" onFinish={handleConvert}>
          <Form.Item
            name="bookingId"
            label={t('chatLeads.bookingId')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <InputNumber style={{ width: '100%' }} placeholder="Booking ID" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setIsConvertModalOpen(false)}>{t('common.cancel')}</Button>
              <Button type="primary" htmlType="submit" loading={convertMutation.isPending}>
                {t('chatLeads.convert')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Detail Drawer */}
      <Drawer
        title={t('chatLeads.leadDetail')}
        open={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedLead(null);
        }}
        width={500}
      >
        {selectedLead && (
          <>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="ID">{selectedLead.id}</Descriptions.Item>
              <Descriptions.Item label={t('chatLeads.status')}>
                <Tag
                  icon={statusConfig[selectedLead.status].icon}
                  style={{
                    backgroundColor: `${statusConfig[selectedLead.status].color}20`,
                    color: statusConfig[selectedLead.status].color,
                    border: `1px solid ${statusConfig[selectedLead.status].color}40`,
                  }}
                >
                  {t(`chatLeads.statuses.${selectedLead.status}`)}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('chatLeads.quality')}>
                {selectedLead.leadQuality ? (
                  <Tag
                    icon={qualityConfig[selectedLead.leadQuality].icon}
                    style={{
                      backgroundColor: `${qualityConfig[selectedLead.leadQuality].color}20`,
                      color: qualityConfig[selectedLead.leadQuality].color,
                      border: `1px solid ${qualityConfig[selectedLead.leadQuality].color}40`,
                    }}
                  >
                    {t(`chatLeads.qualities.${selectedLead.leadQuality}`)}
                  </Tag>
                ) : (
                  '-'
                )}
              </Descriptions.Item>
              <Descriptions.Item label={t('chatLeads.source')}>
                {selectedLead.leadSource || '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('chatLeads.customerChannelId')}>
                {selectedLead.customerChannelId}
              </Descriptions.Item>
              <Descriptions.Item label={t('chatLeads.followUpCount')}>
                {selectedLead.followUpCount}
              </Descriptions.Item>
              <Descriptions.Item label={t('chatLeads.optOut')}>
                {selectedLead.optOut ? t('common.yes') : t('common.no')}
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 24 }}>
              <Text strong>{t('chatLeads.lastMessage')}</Text>
              <Card size="small" style={{ marginTop: 8 }}>
                <Text>{selectedLead.lastMessage || '-'}</Text>
              </Card>
            </div>

            <div style={{ marginTop: 24 }}>
              <Text strong>{t('chatLeads.notes')}</Text>
              <Card size="small" style={{ marginTop: 8 }}>
                <Text>{selectedLead.notes || '-'}</Text>
              </Card>
            </div>

            <div style={{ marginTop: 24 }}>
              <Text strong>{t('chatLeads.timeline')}</Text>
              <Timeline style={{ marginTop: 16 }}>
                <Timeline.Item color="green">
                  <Text type="secondary">{t('chatLeads.created')}</Text>
                  <br />
                  <Text>{dayjs(selectedLead.createdAt).format('DD/MM/YYYY HH:mm')}</Text>
                </Timeline.Item>
                {selectedLead.lastInteractionAt && (
                  <Timeline.Item color="blue">
                    <Text type="secondary">{t('chatLeads.lastInteraction')}</Text>
                    <br />
                    <Text>{dayjs(selectedLead.lastInteractionAt).format('DD/MM/YYYY HH:mm')}</Text>
                  </Timeline.Item>
                )}
                {selectedLead.lastFollowUpSentAt && (
                  <Timeline.Item color="orange">
                    <Text type="secondary">{t('chatLeads.lastFollowUpSent')}</Text>
                    <br />
                    <Text>{dayjs(selectedLead.lastFollowUpSentAt).format('DD/MM/YYYY HH:mm')}</Text>
                  </Timeline.Item>
                )}
                {selectedLead.convertedAt && (
                  <Timeline.Item color="purple">
                    <Text type="secondary">{t('chatLeads.convertedAt')}</Text>
                    <br />
                    <Text>
                      {dayjs(selectedLead.convertedAt).format('DD/MM/YYYY HH:mm')} →{' '}
                      Booking #{selectedLead.convertedToBookingId}
                    </Text>
                  </Timeline.Item>
                )}
              </Timeline>
            </div>
          </>
        )}
      </Drawer>
    </>
  );
};

export default ChatLeadsPage;
