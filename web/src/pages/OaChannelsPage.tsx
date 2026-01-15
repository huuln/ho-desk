import React, { useState } from 'react';
import {
  Table,
  Space,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Switch,
  message,
  Popconfirm,
  Tag,
  Card,
  List,
  Typography,
  Divider,
  InputNumber,
  Badge,
} from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  PlusOutlined,
  LinkOutlined,
  DisconnectOutlined,
  StarOutlined,
  StarFilled,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { oaChannelsApi, OaChannel, OaChannelDetail, OaChannelHotel, OaPlatform } from '../api/oaChannels';
import { hotelsApi } from '../api';
import { Hotel } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader, EmptyState } from '../components/common';
import type { ColumnsType } from 'antd/es/table';

const { Text } = Typography;

// Platform display configuration
const platformConfig: Record<OaPlatform, { label: string; color: string }> = {
  zalo: { label: 'Zalo', color: 'blue' },
  facebook: { label: 'Facebook', color: 'geekblue' },
  telegram: { label: 'Telegram', color: 'cyan' },
  whatsapp: { label: 'WhatsApp', color: 'green' },
  line: { label: 'LINE', color: 'lime' },
  webchat: { label: 'Web Chat', color: 'purple' },
};

const OaChannelsPage: React.FC = () => {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOa, setEditingOa] = useState<OaChannel | null>(null);
  const [selectedOa, setSelectedOa] = useState<OaChannelDetail | null>(null);
  const [isAttachModalOpen, setIsAttachModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [attachForm] = Form.useForm();
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();

  // Fetch OA channels list
  const { data, isLoading } = useQuery({
    queryKey: ['oaChannels'],
    queryFn: () => oaChannelsApi.list({ limit: 100 }),
  });

  // Fetch all hotels for attach modal
  const { data: hotelsData } = useQuery({
    queryKey: ['hotels'],
    queryFn: () => hotelsApi.list({ limit: 100 }),
  });

  // Fetch OA detail when selected
  const { data: oaDetail, refetch: refetchDetail } = useQuery({
    queryKey: ['oaChannel', selectedOa?.id],
    queryFn: () => oaChannelsApi.get(selectedOa!.id),
    enabled: !!selectedOa?.id,
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: Parameters<typeof oaChannelsApi.create>[0]) => oaChannelsApi.create(data),
    onSuccess: () => {
      message.success(t('oaChannels.createSuccess'));
      queryClient.invalidateQueries({ queryKey: ['oaChannels'] });
      handleCloseModal();
    },
    onError: () => {
      message.error(t('oaChannels.createError'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof oaChannelsApi.update>[1] }) =>
      oaChannelsApi.update(id, data),
    onSuccess: () => {
      message.success(t('oaChannels.updateSuccess'));
      queryClient.invalidateQueries({ queryKey: ['oaChannels'] });
      if (selectedOa) {
        refetchDetail();
      }
      handleCloseModal();
    },
    onError: () => {
      message.error(t('oaChannels.updateError'));
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      oaChannelsApi.toggleStatus(id, isActive),
    onSuccess: () => {
      message.success(t('oaChannels.statusUpdated'));
      queryClient.invalidateQueries({ queryKey: ['oaChannels'] });
      if (selectedOa) {
        refetchDetail();
      }
    },
    onError: () => {
      message.error(t('oaChannels.statusUpdateError'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => oaChannelsApi.delete(id),
    onSuccess: () => {
      message.success(t('oaChannels.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['oaChannels'] });
      setSelectedOa(null);
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error?.message || t('oaChannels.deleteError');
      message.error(errorMessage);
    },
  });

  const attachHotelMutation = useMutation({
    mutationFn: ({ oaId, data }: { oaId: number; data: Parameters<typeof oaChannelsApi.attachHotel>[1] }) =>
      oaChannelsApi.attachHotel(oaId, data),
    onSuccess: () => {
      message.success(t('oaChannels.attachSuccess'));
      queryClient.invalidateQueries({ queryKey: ['oaChannels'] });
      if (selectedOa) {
        refetchDetail();
      }
      handleCloseAttachModal();
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error?.message || t('oaChannels.attachError');
      message.error(errorMessage);
    },
  });

  const detachHotelMutation = useMutation({
    mutationFn: ({ oaId, hotelId }: { oaId: number; hotelId: number }) =>
      oaChannelsApi.detachHotel(oaId, hotelId),
    onSuccess: () => {
      message.success(t('oaChannels.detachSuccess'));
      queryClient.invalidateQueries({ queryKey: ['oaChannels'] });
      if (selectedOa) {
        refetchDetail();
      }
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error?.message || t('oaChannels.detachError');
      message.error(errorMessage);
    },
  });

  const setDefaultHotelMutation = useMutation({
    mutationFn: ({ oaId, hotelId }: { oaId: number; hotelId: number }) =>
      oaChannelsApi.setDefaultHotel(oaId, hotelId),
    onSuccess: () => {
      message.success(t('oaChannels.setDefaultSuccess'));
      if (selectedOa) {
        refetchDetail();
      }
    },
    onError: () => {
      message.error(t('oaChannels.setDefaultError'));
    },
  });

  // Handlers
  const handleOpenModal = (oa?: OaChannel) => {
    setEditingOa(oa || null);
    if (oa) {
      form.setFieldsValue(oa);
    } else {
      form.resetFields();
      form.setFieldsValue({ isActive: true });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingOa(null);
    form.resetFields();
  };

  const handleSubmit = (values: any) => {
    if (editingOa) {
      updateMutation.mutate({ id: editingOa.id, data: values });
    } else {
      createMutation.mutate(values);
    }
  };

  const handleViewDetail = async (oa: OaChannel) => {
    setSelectedOa(oa as OaChannelDetail);
  };

  const handleCloseDetail = () => {
    setSelectedOa(null);
  };

  const handleOpenAttachModal = () => {
    attachForm.resetFields();
    attachForm.setFieldsValue({ isDefault: false, displayOrder: 0 });
    setIsAttachModalOpen(true);
  };

  const handleCloseAttachModal = () => {
    setIsAttachModalOpen(false);
    attachForm.resetFields();
  };

  const handleAttachHotel = (values: any) => {
    if (selectedOa) {
      attachHotelMutation.mutate({
        oaId: selectedOa.id,
        data: values,
      });
    }
  };

  // Get available hotels (not already attached)
  const getAvailableHotels = (): Hotel[] => {
    const hotels = hotelsData?.data.items || [];
    const attachedHotelIds = new Set(oaDetail?.data.hotels?.map((h) => h.hotelId) || []);
    return hotels.filter((h) => !attachedHotelIds.has(h.id) && h.status === 'active');
  };

  // Table columns
  const columns: ColumnsType<OaChannel> = [
    {
      title: 'OA ID',
      dataIndex: 'oaId',
      key: 'oaId',
      width: 150,
    },
    {
      title: t('oaChannels.name'),
      dataIndex: 'oaName',
      key: 'oaName',
    },
    {
      title: t('oaChannels.platform'),
      dataIndex: 'platform',
      key: 'platform',
      width: 120,
      render: (platform: OaPlatform) => (
        <Tag color={platformConfig[platform]?.color || 'default'}>
          {platformConfig[platform]?.label || platform}
        </Tag>
      ),
    },
    {
      title: t('oaChannels.hotels'),
      dataIndex: 'hotelsCount',
      key: 'hotelsCount',
      width: 100,
      render: (count: number) => (
        <Badge count={count} showZero style={{ backgroundColor: count > 0 ? '#52c41a' : '#d9d9d9' }} />
      ),
    },
    {
      title: t('common.status'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive: boolean, record) => (
        <Switch
          checked={isActive}
          onChange={(checked) => toggleStatusMutation.mutate({ id: record.id, isActive: checked })}
          disabled={!hasPermission('oa_channels.update')}
          size="small"
        />
      ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          />
          {hasPermission('oa_channels.update') && (
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleOpenModal(record)}
            />
          )}
          {hasPermission('oa_channels.delete') && (
            <Popconfirm
              title={t('oaChannels.deleteChannel')}
              description={t('oaChannels.deleteConfirm')}
              onConfirm={() => deleteMutation.mutate(record.id)}
              okText={t('common.yes')}
              cancelText={t('common.no')}
            >
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const oaChannels = data?.data.items || [];

  return (
    <>
      <PageHeader
        title={t('oaChannels.title')}
        subtitle={t('oaChannels.subtitle', { count: data?.data.total || 0 })}
        actionLabel={hasPermission('oa_channels.create') ? t('oaChannels.addChannel') : undefined}
        onAction={hasPermission('oa_channels.create') ? () => handleOpenModal() : undefined}
      />

      {oaChannels.length === 0 && !isLoading ? (
        <EmptyState
          title={t('oaChannels.noChannels')}
          description={t('oaChannels.noChannelsDesc')}
          actionLabel={t('oaChannels.addChannel')}
          onAction={() => handleOpenModal()}
          showAction={hasPermission('oa_channels.create')}
        />
      ) : (
        <Table
          columns={columns}
          dataSource={oaChannels}
          rowKey="id"
          loading={isLoading}
          pagination={{
            total: data?.data.total,
            pageSize: data?.data.limit,
            current: data?.data.page,
          }}
        />
      )}

      {/* Create/Edit OA Channel Modal */}
      <Modal
        title={editingOa ? t('oaChannels.editChannel') : t('oaChannels.createChannel')}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="oaId"
            label="OA ID"
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Input placeholder="e.g., 123456789" disabled={!!editingOa} />
          </Form.Item>

          <Form.Item
            name="oaName"
            label={t('oaChannels.oaName')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Input placeholder={t('oaChannels.oaNamePlaceholder')} />
          </Form.Item>

          <Form.Item
            name="platform"
            label={t('oaChannels.platform')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Select
              placeholder={t('common.select')}
              options={Object.entries(platformConfig).map(([value, config]) => ({
                value,
                label: config.label,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="isActive"
            label={t('common.active')}
            valuePropName="checked"
          >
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
                {editingOa ? t('common.update') : t('common.create')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* OA Channel Detail Modal */}
      <Modal
        title={
          <Space>
            <Tag color={platformConfig[selectedOa?.platform as OaPlatform]?.color}>
              {platformConfig[selectedOa?.platform as OaPlatform]?.label}
            </Tag>
            <span>{selectedOa?.oaName}</span>
          </Space>
        }
        open={!!selectedOa}
        onCancel={handleCloseDetail}
        footer={null}
        width={700}
      >
        {oaDetail?.data && (
          <>
            <Card size="small" style={{ marginBottom: 16 }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Text type="secondary">OA ID: <Text strong>{oaDetail.data.oaId}</Text></Text>
                <Text type="secondary">
                  {t('common.status')}: <Tag color={oaDetail.data.isActive ? 'success' : 'default'}>
                    {oaDetail.data.isActive ? t('common.active') : t('common.inactive')}
                  </Tag>
                </Text>
                {oaDetail.data.lastSyncedAt && (
                  <Text type="secondary">
                    {t('oaChannels.lastSynced')}: {new Date(oaDetail.data.lastSyncedAt).toLocaleString()}
                  </Text>
                )}
              </Space>
            </Card>

            <Divider orientation="left">
              <Space>
                <LinkOutlined />
                <span>{t('oaChannels.linkedHotels')} ({oaDetail.data.hotels?.length || 0})</span>
              </Space>
            </Divider>

            {hasPermission('oa_channels.mapping') && (
              <Button
                type="dashed"
                icon={<PlusOutlined />}
                onClick={handleOpenAttachModal}
                style={{ marginBottom: 16 }}
                block
              >
                {t('oaChannels.attachHotel')}
              </Button>
            )}

            <List
              dataSource={oaDetail.data.hotels || []}
              locale={{ emptyText: t('oaChannels.noLinkedHotels') }}
              renderItem={(hotel: OaChannelHotel) => (
                <List.Item
                  actions={
                    hasPermission('oa_channels.mapping')
                      ? [
                          <Button
                            key="default"
                            type="text"
                            icon={hotel.isDefault ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />}
                            onClick={() =>
                              !hotel.isDefault &&
                              setDefaultHotelMutation.mutate({ oaId: selectedOa!.id, hotelId: hotel.hotelId })
                            }
                            disabled={hotel.isDefault}
                            title={hotel.isDefault ? t('oaChannels.defaultHotel') : t('oaChannels.setDefault')}
                          />,
                          <Popconfirm
                            key="detach"
                            title={t('oaChannels.detachHotel')}
                            description={t('oaChannels.detachConfirm')}
                            onConfirm={() =>
                              detachHotelMutation.mutate({ oaId: selectedOa!.id, hotelId: hotel.hotelId })
                            }
                          >
                            <Button type="text" danger icon={<DisconnectOutlined />} />
                          </Popconfirm>,
                        ]
                      : []
                  }
                >
                  <List.Item.Meta
                    title={
                      <Space>
                        {hotel.hotelName}
                        {hotel.isDefault && <Tag color="gold">{t('oaChannels.default')}</Tag>}
                      </Space>
                    }
                    description={
                      <Space>
                        <Text type="secondary">{hotel.hotelCode}</Text>
                        {hotel.city && <Text type="secondary">| {hotel.city}</Text>}
                        {hotel.hotelAlias && (
                          <Text type="secondary">| {t('oaChannels.alias')}: {hotel.hotelAlias}</Text>
                        )}
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </>
        )}
      </Modal>

      {/* Attach Hotel Modal */}
      <Modal
        title={t('oaChannels.attachHotelTitle')}
        open={isAttachModalOpen}
        onCancel={handleCloseAttachModal}
        footer={null}
        width={500}
      >
        <Form
          form={attachForm}
          layout="vertical"
          onFinish={handleAttachHotel}
        >
          <Form.Item
            name="hotelId"
            label={t('oaChannels.hotel')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Select
              placeholder={t('oaChannels.selectHotelToAttach')}
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              options={getAvailableHotels().map((hotel) => ({
                value: hotel.id,
                label: `${hotel.hotelName} (${hotel.hotelCode})`,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="hotelAlias"
            label={t('oaChannels.hotelAlias')}
            tooltip={t('oaChannels.hotelAliasHint')}
          >
            <Input placeholder={t('oaChannels.hotelAliasPlaceholder')} />
          </Form.Item>

          <Form.Item
            name="displayOrder"
            label={t('oaChannels.displayOrder')}
          >
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="isDefault"
            label={t('oaChannels.setAsDefault')}
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={handleCloseAttachModal}>{t('common.cancel')}</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={attachHotelMutation.isPending}
              >
                {t('oaChannels.attachHotel')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default OaChannelsPage;
