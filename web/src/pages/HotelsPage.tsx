import React, { useState } from 'react';
import { Table, Space, Button, Modal, Form, Input, Select, InputNumber, Switch, Divider, message, Popconfirm, Descriptions, Tag } from 'antd';
import { EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { hotelsApi } from '../api';
import { pmsSystemsApi } from '../api/pms-systems';
import { Hotel, PmsSystem } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader, StatusBadge, EmptyState } from '../components/common';
import type { ColumnsType } from 'antd/es/table';

const HotelsPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [form] = Form.useForm();
  const { t } = useTranslation();
  const { canEditHotel, canDeleteHotel, user } = useAuth();

  // Check if user can manage hotels (super_admin or has any hotel with canEdit)
  const canManageAnyHotel = user?.role === 'super_admin' ||
    user?.hotelAccess?.some(h => h.canEdit) || false;
  const queryClient = useQueryClient();

  // Hotels list is global (not filtered by selected hotel)
  const { data, isLoading } = useQuery({
    queryKey: ['hotels'],
    queryFn: () => hotelsApi.list({ limit: 100 }),
  });

  // Fetch PMS systems for dropdown
  const { data: pmsSystemsData } = useQuery({
    queryKey: ['pms-systems'],
    queryFn: () => pmsSystemsApi.listActive(),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const pmsSystemOptions = pmsSystemsData?.data?.map((pms: PmsSystem) => ({
    value: pms.id,
    label: pms.pmsName,
  })) || [];

  const createMutation = useMutation({
    mutationFn: (data: Partial<Hotel>) => hotelsApi.create(data),
    onSuccess: () => {
      message.success(t('hotels.createSuccess'));
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
      handleCloseModal();
    },
    onError: () => {
      message.error(t('hotels.createError'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Hotel> }) =>
      hotelsApi.update(id, data),
    onSuccess: () => {
      message.success(t('hotels.updateSuccess'));
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
      handleCloseModal();
    },
    onError: () => {
      message.error(t('hotels.updateError'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => hotelsApi.delete(id),
    onSuccess: () => {
      message.success(t('hotels.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
    },
    onError: () => {
      message.error(t('hotels.deleteError'));
    },
  });

  const handleOpenModal = (hotel?: Hotel) => {
    setEditingHotel(hotel || null);
    if (hotel) {
      form.setFieldsValue(hotel);
    } else {
      form.resetFields();
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingHotel(null);
    form.resetFields();
  };

  const handleSubmit = (values: Partial<Hotel>) => {
    // Strip empty strings and nulls so backend @IsOptional() works correctly
    // (class-validator @IsOptional only skips undefined, not "" or null)
    const stripEmpty = (obj: Record<string, unknown>) =>
      Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== '' && v !== null));

    if (editingHotel) {
      const { hotelCode, sourcePmsId, ...updateData } = values;
      updateMutation.mutate({ id: editingHotel.id, data: stripEmpty(updateData as Record<string, unknown>) as Partial<Hotel> });
    } else {
      createMutation.mutate(stripEmpty(values as Record<string, unknown>) as Partial<Hotel>);
    }
  };

  const columns: ColumnsType<Hotel> = [
    {
      title: t('hotels.hotelCode'),
      dataIndex: 'hotelCode',
      key: 'hotelCode',
      width: 120,
    },
    {
      title: t('common.name'),
      dataIndex: 'hotelName',
      key: 'hotelName',
    },
    {
      title: t('hotels.city'),
      dataIndex: 'city',
      key: 'city',
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => <StatusBadge status={status} type="hotel" />,
    },
    {
      title: t('hotels.starRating'),
      dataIndex: 'starRating',
      key: 'starRating',
      render: (rating: number) => rating ? `${rating} Star` : '-',
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 180,
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => setSelectedHotel(record)}
          />
          {canEditHotel(record.id) && (
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleOpenModal(record)}
            />
          )}
          {canDeleteHotel(record.id) && (
            <Popconfirm
              title={t('hotels.deleteHotel')}
              description={t('hotels.deleteConfirm')}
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

  const hotels = data?.data.items || [];

  return (
    <>
      <PageHeader
        title={t('hotels.title')}
        subtitle={`${t('hotels.subtitle')} (${data?.data.total || 0})`}
        actionLabel={canManageAnyHotel ? t('hotels.addHotel') : undefined}
        onAction={canManageAnyHotel ? () => handleOpenModal() : undefined}
      />

      {hotels.length === 0 && !isLoading ? (
        <EmptyState
          title={t('hotels.noHotels')}
          description={t('hotels.noHotelsDesc')}
          actionLabel={t('hotels.addHotel')}
          onAction={() => handleOpenModal()}
          showAction={canManageAnyHotel}
        />
      ) : (
        <Table
          columns={columns}
          dataSource={hotels}
          rowKey="id"
          loading={isLoading}
          pagination={{
            total: data?.data.total,
            pageSize: data?.data.limit,
            current: data?.data.page,
          }}
        />
      )}

      <Modal
        title={editingHotel ? t('hotels.editHotel') : t('hotels.createHotel')}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="hotelCode"
            label={t('hotels.hotelCode')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Input placeholder="e.g., HOTEL_001" />
          </Form.Item>

          <Form.Item
            name="hotelName"
            label={t('hotels.hotelName')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Input placeholder="e.g., Grand Hotel Saigon" />
          </Form.Item>

          <Form.Item
            name="shortHotels"
            label={t('hotels.shortHotels')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Input placeholder="e.g., GHS" />
          </Form.Item>

          <Form.Item name="address" label={t('hotels.address')}>
            <Input />
          </Form.Item>

          <Form.Item name="city" label={t('hotels.city')}>
            <Input />
          </Form.Item>

          <Form.Item name="country" label={t('hotels.country')}>
            <Input />
          </Form.Item>

          <Form.Item name="phone" label={t('hotels.phone')}>
            <Input />
          </Form.Item>

          <Form.Item name="email" label={t('hotels.emailAddress')}>
            <Input />
          </Form.Item>

          <Form.Item name="description" label={t('common.description')}>
            <Input.TextArea rows={4} />
          </Form.Item>

          <Form.Item name="starRating" label={t('hotels.starRating')}>
            <InputNumber min={1} max={5} placeholder="1-5" style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="sourcePmsId"
            label={t('hotels.sourcePms')}
            tooltip={t('hotels.sourcePmsHint')}
          >
            <Select
              placeholder={t('common.select')}
              allowClear
              options={pmsSystemOptions}
              loading={!pmsSystemsData}
            />
          </Form.Item>

          <Form.Item name="status" label={t('common.status')} initialValue="active">
            <Select
              options={[
                { value: 'active', label: t('status.hotel.active') },
                { value: 'inactive', label: t('status.hotel.inactive') },
                { value: 'maintenance', label: t('status.hotel.maintenance') },
              ]}
            />
          </Form.Item>

          <Divider>{t('hotels.paymentSettings')}</Divider>

          <Form.Item
            name="autoPaymentRequest"
            label={t('hotels.autoPaymentRequest')}
            valuePropName="checked"
            initialValue={false}
          >
            <Switch />
          </Form.Item>

          <Form.Item
            name="autoPaymentMethod"
            label={t('hotels.autoPaymentMethod')}
            initialValue="vietqr"
          >
            <Select
              options={[
                { value: 'vietqr', label: 'VietQR (Bank Transfer)' },
                { value: 'payoo', label: 'Payoo' },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="defaultDepositPercentage"
            label={t('hotels.defaultDepositPercentage')}
            initialValue={30}
          >
            <InputNumber min={0} max={100} addonAfter="%" style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="autoPaymentDelaySeconds"
            label={t('hotels.autoPaymentDelaySeconds')}
            initialValue={30}
          >
            <InputNumber min={0} max={3600} addonAfter={t('common.seconds')} style={{ width: '100%' }} />
          </Form.Item>

          <Divider>{t('hotels.autoCancelSettings')}</Divider>

          <Form.Item
            name="autoCancelUnpaidEnabled"
            label={t('hotels.autoCancelUnpaidEnabled')}
            valuePropName="checked"
            initialValue={false}
          >
            <Switch />
          </Form.Item>

          <Form.Item
            name="autoCancelTimeoutMinutes"
            label={t('hotels.autoCancelTimeoutMinutes')}
            initialValue={1440}
          >
            <InputNumber min={5} max={10080} step={5} addonAfter={t('common.minutes')} style={{ width: '100%' }} />
          </Form.Item>

          <Divider>{t('hotels.fnbSpaSettings')}</Divider>

          <Form.Item
            name="isFnbExternal"
            label={t('hotels.isFnbExternal')}
            valuePropName="checked"
            initialValue={false}
          >
            <Switch />
          </Form.Item>

          <Form.Item
            noStyle
            shouldUpdate={(prev, cur) => prev.isFnbExternal !== cur.isFnbExternal}
          >
            {({ getFieldValue }) =>
              getFieldValue('isFnbExternal') ? (
                <Form.Item name="fnbOrderUrl" label={t('hotels.fnbOrderUrl')}>
                  <Input placeholder="https://..." style={{ width: '100%' }} />
                </Form.Item>
              ) : null
            }
          </Form.Item>

          <Form.Item
            name="isSpaExternal"
            label={t('hotels.isSpaExternal')}
            valuePropName="checked"
            initialValue={false}
          >
            <Switch />
          </Form.Item>

          <Form.Item
            noStyle
            shouldUpdate={(prev, cur) => prev.isSpaExternal !== cur.isSpaExternal}
          >
            {({ getFieldValue }) =>
              getFieldValue('isSpaExternal') ? (
                <Form.Item name="spaOrderUrl" label={t('hotels.spaOrderUrl')}>
                  <Input placeholder="https://..." style={{ width: '100%' }} />
                </Form.Item>
              ) : null
            }
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={handleCloseModal}>{t('common.cancel')}</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {editingHotel ? t('common.update') : t('common.create')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Hotel Details Modal */}
      <Modal
        title={t('hotels.hotelDetails')}
        open={!!selectedHotel}
        onCancel={() => setSelectedHotel(null)}
        footer={
          <Space>
            <Button onClick={() => setSelectedHotel(null)}>{t('common.close')}</Button>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => {
                if (selectedHotel) {
                  setSelectedHotel(null);
                  handleOpenModal(selectedHotel);
                }
              }}
            >
              {t('hotels.editHotel')}
            </Button>
          </Space>
        }
        width={700}
      >
        {selectedHotel && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label={t('hotels.hotelCode')}>{selectedHotel.hotelCode}</Descriptions.Item>
            <Descriptions.Item label={t('hotels.hotelName')}>{selectedHotel.hotelName}</Descriptions.Item>
            <Descriptions.Item label={t('hotels.shortHotels')}>{selectedHotel.shortHotels || '-'}</Descriptions.Item>
            <Descriptions.Item label={t('hotels.city')}>{selectedHotel.city || '-'}</Descriptions.Item>
            <Descriptions.Item label={t('hotels.country')}>{selectedHotel.country || '-'}</Descriptions.Item>
            <Descriptions.Item label={t('hotels.address')} span={2}>{selectedHotel.address || '-'}</Descriptions.Item>
            <Descriptions.Item label={t('hotels.phone')}>{selectedHotel.phone || '-'}</Descriptions.Item>
            <Descriptions.Item label={t('hotels.emailAddress')}>{selectedHotel.email || '-'}</Descriptions.Item>
            <Descriptions.Item label={t('hotels.starRating')}>
              {selectedHotel.starRating ? `${selectedHotel.starRating} Star` : '-'}
            </Descriptions.Item>
            <Descriptions.Item label={t('common.status')}>
              <Tag color={selectedHotel.status === 'active' ? 'green' : 'red'}>
                {t(`status.hotel.${selectedHotel.status}`)}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label={t('hotels.checkInTime')}>{selectedHotel.checkInTime || '-'}</Descriptions.Item>
            <Descriptions.Item label={t('hotels.checkOutTime')}>{selectedHotel.checkOutTime || '-'}</Descriptions.Item>
            <Descriptions.Item label={t('hotels.timezone')}>{selectedHotel.timezone || '-'}</Descriptions.Item>
            <Descriptions.Item label={t('hotels.currency')}>{selectedHotel.currency || '-'}</Descriptions.Item>
            <Descriptions.Item label={t('hotels.sourcePms')}>
              {selectedHotel.sourcePmsId
                ? pmsSystemsData?.data?.find((pms: PmsSystem) => pms.id === selectedHotel.sourcePmsId)?.pmsName || `PMS ID: ${selectedHotel.sourcePmsId}`
                : '-'}
            </Descriptions.Item>
            <Descriptions.Item label={t('hotels.sourceHotelId')}>{selectedHotel.sourceHotelId || '-'}</Descriptions.Item>
            <Descriptions.Item label={t('common.description')} span={2}>
              {selectedHotel.description || '-'}
            </Descriptions.Item>
            <Descriptions.Item label={t('hotels.autoPaymentRequest')}>
              <Tag color={selectedHotel.autoPaymentRequest ? 'green' : 'default'}>
                {selectedHotel.autoPaymentRequest ? t('common.active') : t('common.inactive')}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label={t('hotels.autoPaymentMethod')}>
              {(selectedHotel.autoPaymentMethod || 'vietqr').toUpperCase()}
            </Descriptions.Item>
            <Descriptions.Item label={t('hotels.defaultDepositPercentage')}>
              {selectedHotel.defaultDepositPercentage ?? 30}%
            </Descriptions.Item>
            <Descriptions.Item label={t('hotels.autoPaymentDelaySeconds')}>
              {selectedHotel.autoPaymentDelaySeconds ?? 30}s
            </Descriptions.Item>
            <Descriptions.Item label={t('hotels.autoCancelUnpaidEnabled')}>
              <Tag color={selectedHotel.autoCancelUnpaidEnabled ? 'orange' : 'default'}>
                {selectedHotel.autoCancelUnpaidEnabled ? t('common.active') : t('common.inactive')}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label={t('hotels.autoCancelTimeoutMinutes')}>
              {selectedHotel.autoCancelTimeoutMinutes ?? 1440} {t('common.minutes')}
            </Descriptions.Item>
            <Descriptions.Item label={t('hotels.isFnbExternal')}>
              <Tag color={selectedHotel.isFnbExternal ? 'blue' : 'default'}>
                {selectedHotel.isFnbExternal ? t('hotels.fnbExternal') : t('hotels.fnbInternal')}
              </Tag>
              {selectedHotel.isFnbExternal && selectedHotel.fnbOrderUrl && (
                <a href={selectedHotel.fnbOrderUrl} target="_blank" rel="noopener noreferrer" style={{ marginLeft: 8 }}>{selectedHotel.fnbOrderUrl}</a>
              )}
            </Descriptions.Item>
            <Descriptions.Item label={t('hotels.isSpaExternal')}>
              <Tag color={selectedHotel.isSpaExternal ? 'blue' : 'default'}>
                {selectedHotel.isSpaExternal ? t('hotels.fnbExternal') : t('hotels.fnbInternal')}
              </Tag>
              {selectedHotel.isSpaExternal && selectedHotel.spaOrderUrl && (
                <a href={selectedHotel.spaOrderUrl} target="_blank" rel="noopener noreferrer" style={{ marginLeft: 8 }}>{selectedHotel.spaOrderUrl}</a>
              )}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </>
  );
};

export default HotelsPage;
