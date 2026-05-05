import React, { useState, useMemo } from 'react';
import {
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
  Row,
  Col,
  Statistic,
  Tabs,
  Spin,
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
  AppstoreOutlined,
  CheckCircleOutlined,
  PauseCircleOutlined,
  BankOutlined,
  SearchOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { oaChannelsApi, OaChannel, OaChannelDetail, OaChannelHotel, OaPlatform } from '../api/oaChannels';
import { hotelsApi } from '../api';
import { Hotel } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader, EmptyState } from '../components/common';

const { Text } = Typography;

// Platform display configuration with hex colors for border
const platformConfig: Record<OaPlatform, { label: string; color: string; hex: string }> = {
  zalo: { label: 'Zalo', color: 'blue', hex: '#1677ff' },
  facebook: { label: 'Facebook', color: 'geekblue', hex: '#2f54eb' },
  telegram: { label: 'Telegram', color: 'cyan', hex: '#13c2c2' },
  whatsapp: { label: 'WhatsApp', color: 'green', hex: '#52c41a' },
  line: { label: 'LINE', color: 'lime', hex: '#a0d911' },
  webchat: { label: 'Web Chat', color: 'purple', hex: '#722ed1' },
};

const OaChannelsPage: React.FC = () => {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOa, setEditingOa] = useState<OaChannel | null>(null);
  const [selectedOa, setSelectedOa] = useState<OaChannelDetail | null>(null);
  const [isAttachModalOpen, setIsAttachModalOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState('all');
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

  const oaChannels = data?.data.items || [];

  // Compute stats
  const stats = useMemo(() => {
    const total = oaChannels.length;
    const active = oaChannels.filter((oa) => oa.isActive).length;
    const inactive = total - active;
    const hotelsLinked = oaChannels.reduce((sum, oa) => sum + (oa.hotelsCount || 0), 0);
    return { total, active, inactive, hotelsLinked };
  }, [oaChannels]);

  // Compute platform counts for tabs
  const platformCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    oaChannels.forEach((oa) => {
      counts[oa.platform] = (counts[oa.platform] || 0) + 1;
    });
    return counts;
  }, [oaChannels]);

  // Filter channels by search + tab
  const filteredChannels = useMemo(() => {
    let result = oaChannels;

    // Filter by platform tab
    if (activeTab !== 'all') {
      result = result.filter((oa) => oa.platform === activeTab);
    }

    // Filter by search text
    if (searchText.trim()) {
      const search = searchText.toLowerCase();
      result = result.filter(
        (oa) =>
          oa.oaName.toLowerCase().includes(search) ||
          oa.oaId.toLowerCase().includes(search)
      );
    }

    return result;
  }, [oaChannels, activeTab, searchText]);

  // Build tab items dynamically
  const tabItems = useMemo(() => {
    const items = [
      {
        key: 'all',
        label: (
          <Space size={4}>
            <span>{t('oaChannels.allPlatforms')}</span>
            <Badge count={oaChannels.length} style={{ backgroundColor: '#8c8c8c' }} />
          </Space>
        ),
      },
    ];

    // Add tabs for each platform that has channels
    Object.entries(platformConfig).forEach(([key, config]) => {
      const count = platformCounts[key];
      if (count > 0) {
        items.push({
          key,
          label: (
            <Space size={4}>
              <Tag color={config.color} style={{ marginRight: 0 }}>{config.label}</Tag>
              <Badge count={count} style={{ backgroundColor: config.hex }} />
            </Space>
          ),
        });
      }
    });

    return items;
  }, [platformCounts, oaChannels.length, t]);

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
      // Remove oaId from update payload - not allowed in UpdateOaChannelDto
      const { oaId, ...updateData } = values;
      updateMutation.mutate({ id: editingOa.id, data: updateData });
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

  // Render a single OA Channel card
  const renderChannelCard = (oa: OaChannel) => {
    const config = platformConfig[oa.platform] || { label: oa.platform, color: 'default', hex: '#d9d9d9' };

    return (
      <Col xs={24} sm={12} lg={8} xl={6} key={oa.id}>
        <Card
          size="small"
          hoverable
          style={{
            borderLeft: `3px solid ${config.hex}`,
            height: '100%',
          }}
          styles={{
            body: {
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
            },
          }}
        >
          {/* Header: Platform tag + Name */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <Tag color={config.color}>{config.label}</Tag>
              <Switch
                checked={oa.isActive}
                onChange={(checked) => toggleStatusMutation.mutate({ id: oa.id, isActive: checked })}
                disabled={!hasPermission('oa_channels.update')}
                size="small"
              />
            </div>
            <Text strong style={{ fontSize: 15 }}>{oa.oaName}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>ID: {oa.oaId}</Text>
          </div>

          {/* Body: Status + Hotels count */}
          <div style={{ flex: 1, marginBottom: 12 }}>
            <Space direction="vertical" size={6} style={{ width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: oa.isActive ? '#52c41a' : '#ff4d4f',
                    display: 'inline-block',
                  }}
                />
                <Text type={oa.isActive ? undefined : 'secondary'} style={{ fontSize: 13 }}>
                  {oa.isActive ? t('common.active') : t('common.inactive')}
                </Text>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <BankOutlined style={{ color: '#722ed1', fontSize: 13 }} />
                <Text style={{ fontSize: 13 }}>
                  {oa.hotelsCount || 0} {t('oaChannels.hotels').toLowerCase()}
                </Text>
              </div>

              {oa.lastSyncedAt && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ClockCircleOutlined style={{ color: '#8c8c8c', fontSize: 13 }} />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {new Date(oa.lastSyncedAt).toLocaleDateString()}
                  </Text>
                </div>
              )}
            </Space>
          </div>

          {/* Footer: Actions */}
          <Divider style={{ margin: '8px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'center', gap: 4 }}>
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetail(oa)}
            >
              {t('common.view')}
            </Button>
            {hasPermission('oa_channels.update') && (
              <Button
                type="text"
                size="small"
                icon={<EditOutlined />}
                onClick={() => handleOpenModal(oa)}
              />
            )}
            {hasPermission('oa_channels.delete') && (
              <Popconfirm
                title={t('oaChannels.deleteChannel')}
                description={t('oaChannels.deleteConfirm')}
                onConfirm={() => deleteMutation.mutate(oa.id)}
                okText={t('common.yes')}
                cancelText={t('common.no')}
              >
                <Button type="text" size="small" danger icon={<DeleteOutlined />} />
              </Popconfirm>
            )}
          </div>
        </Card>
      </Col>
    );
  };

  return (
    <>
      <PageHeader
        title={t('oaChannels.title')}
        subtitle={t('oaChannels.subtitle', { count: data?.data.total || 0 })}
        actionLabel={hasPermission('oa_channels.create') ? t('oaChannels.addChannel') : undefined}
        onAction={hasPermission('oa_channels.create') ? () => handleOpenModal() : undefined}
      />

      {/* Statistics Row */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title={t('oaChannels.totalChannels')}
              value={stats.total}
              prefix={<AppstoreOutlined />}
              valueStyle={{ color: '#1677ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title={t('oaChannels.activeChannels')}
              value={stats.active}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title={t('oaChannels.inactiveChannels')}
              value={stats.inactive}
              prefix={<PauseCircleOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title={t('oaChannels.linkedHotelsCount')}
              value={stats.hotelsLinked}
              prefix={<BankOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Search Bar */}
      <Input
        prefix={<SearchOutlined />}
        placeholder={t('oaChannels.searchPlaceholder')}
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        allowClear
        style={{ marginBottom: 16 }}
      />

      {/* Platform Tabs + Card Grid */}
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <Spin size="large" />
        </div>
      ) : oaChannels.length === 0 ? (
        <EmptyState
          title={t('oaChannels.noChannels')}
          description={t('oaChannels.noChannelsDesc')}
          actionLabel={t('oaChannels.addChannel')}
          onAction={() => handleOpenModal()}
          showAction={hasPermission('oa_channels.create')}
        />
      ) : (
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          style={{ marginBottom: 8 }}
        />
      )}

      {/* Card Grid */}
      {!isLoading && oaChannels.length > 0 && (
        filteredChannels.length > 0 ? (
          <Row gutter={[16, 16]}>
            {filteredChannels.map(renderChannelCard)}
          </Row>
        ) : (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Text type="secondary">{t('oaChannels.noChannels')}</Text>
          </div>
        )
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
