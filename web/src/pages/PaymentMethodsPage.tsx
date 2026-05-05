import React, { useState } from 'react';
import { Table, Space, Button, Modal, Form, Input, InputNumber, Select, Switch, message, Popconfirm, Alert, Tag, Divider } from 'antd';
import { EditOutlined, DeleteOutlined, BankOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { paymentMethodsApi, PaymentMethodFilters } from '../api/paymentMethods';
import { PaymentMethod } from '../types';
import { useHotel } from '../contexts/HotelContext';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader } from '../components/common';
import type { ColumnsType } from 'antd/es/table';

const PAYMENT_TYPES = ['bank_transfer', 'cash', 'credit_card', 'vnpay', 'momo', 'payoo'];

const PaymentMethodsPage: React.FC = () => {
  const [filters, setFilters] = useState<PaymentMethodFilters>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PaymentMethod | null>(null);
  const [form] = Form.useForm();
  const { selectedHotelId, selectedHotel } = useHotel();
  const { hasPermission, canEditHotel, canDeleteHotel } = useAuth();
  const { t } = useTranslation();

  const canEdit = canEditHotel(selectedHotelId);
  const canDelete = canDeleteHotel(selectedHotelId);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['paymentMethods', selectedHotelId, filters],
    queryFn: () => paymentMethodsApi.list({ ...filters, ebotHotelId: selectedHotelId || undefined }),
    enabled: !!selectedHotelId,
  });

  const createMutation = useMutation({
    mutationFn: (values: Partial<PaymentMethod>) =>
      paymentMethodsApi.create({ ...values, ebotHotelId: selectedHotelId || undefined }),
    onSuccess: () => {
      message.success(t('paymentMethods.createSuccess'));
      queryClient.invalidateQueries({ queryKey: ['paymentMethods'] });
      handleCloseModal();
    },
    onError: (error: any) => {
      const msg = error.response?.data?.error?.message || t('paymentMethods.createError');
      message.error(msg);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<PaymentMethod> }) =>
      paymentMethodsApi.update(id, data),
    onSuccess: () => {
      message.success(t('paymentMethods.updateSuccess'));
      queryClient.invalidateQueries({ queryKey: ['paymentMethods'] });
      handleCloseModal();
    },
    onError: (error: any) => {
      const msg = error.response?.data?.error?.message || t('paymentMethods.updateError');
      message.error(msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => paymentMethodsApi.delete(id),
    onSuccess: () => {
      message.success(t('paymentMethods.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['paymentMethods'] });
    },
    onError: () => message.error(t('paymentMethods.deleteError')),
  });

  const handleOpenModal = (item?: PaymentMethod) => {
    setEditingItem(item || null);
    if (item) {
      form.setFieldsValue({
        name: item.name,
        type: item.type,
        sourcePaymentMethodId: item.sourcePaymentMethodId,
        isActive: item.isActive,
        sortOrder: item.sortOrder,
        bankBin: item.bankInfo?.bankBin || '',
        accountNumber: item.bankInfo?.accountNumber || '',
        accountName: item.bankInfo?.accountName || '',
        bankName: item.bankInfo?.bankName || '',
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        isActive: true,
        sortOrder: 0,
        sourcePaymentMethodId: `PM-${Date.now()}`,
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    form.resetFields();
  };

  const handleSubmit = (values: any) => {
    const payload: any = {
      name: values.name,
      type: values.type,
      sourcePaymentMethodId: values.sourcePaymentMethodId,
      isActive: values.isActive,
      sortOrder: values.sortOrder || 0,
    };

    if (values.type === 'bank_transfer') {
      payload.bankInfo = {
        bankBin: values.bankBin,
        accountNumber: values.accountNumber,
        accountName: values.accountName,
        bankName: values.bankName || undefined,
      };
    } else {
      payload.bankInfo = null;
    }

    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const typeColorMap: Record<string, string> = {
    bank_transfer: 'blue',
    cash: 'green',
    credit_card: 'purple',
    vnpay: 'cyan',
    momo: 'magenta',
    payoo: 'orange',
  };

  const columns: ColumnsType<PaymentMethod> = [
    {
      title: t('paymentMethods.name'),
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: t('paymentMethods.type'),
      dataIndex: 'type',
      key: 'type',
      width: 150,
      render: (type: string) => (
        <Tag color={typeColorMap[type] || 'default'}>
          {t(`paymentMethods.types.${type}`, type)}
        </Tag>
      ),
    },
    {
      title: t('paymentMethods.bankInfo'),
      key: 'bankInfo',
      width: 280,
      render: (_, record) => {
        if (record.type !== 'bank_transfer' || !record.bankInfo) return '-';
        return (
          <div style={{ fontSize: 12 }}>
            <div><strong>{record.bankInfo.bankName || record.bankInfo.bankBin}</strong></div>
            <div>STK: {record.bankInfo.accountNumber}</div>
            <div>{record.bankInfo.accountName}</div>
          </div>
        );
      },
    },
    {
      title: t('paymentMethods.sourcePaymentMethodId'),
      dataIndex: 'sourcePaymentMethodId',
      key: 'sourcePaymentMethodId',
      width: 150,
    },
    {
      title: t('common.status'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'success' : 'default'}>
          {isActive ? t('common.active') : t('common.inactive')}
        </Tag>
      ),
    },
    {
      title: t('paymentMethods.sortOrder'),
      dataIndex: 'sortOrder',
      key: 'sortOrder',
      width: 80,
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Space>
          {hasPermission('hotels.update') && canEdit && (
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleOpenModal(record)}
            />
          )}
          {hasPermission('hotels.delete') && canDelete && (
            <Popconfirm
              title={t('paymentMethods.deleteConfirm')}
              onConfirm={() => deleteMutation.mutate(record.id)}
              okText={t('common.delete')}
              cancelText={t('common.cancel')}
              okButtonProps={{ danger: true }}
            >
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  if (!selectedHotelId) {
    return (
      <>
        <PageHeader
          title={t('paymentMethods.title')}
          subtitle={t('paymentMethods.subtitle', { hotel: '' })}
        />
        <Alert
          message={t('paymentMethods.hotelSelectionRequired')}
          description={t('paymentMethods.hotelSelectionDescription')}
          type="warning"
          showIcon
          icon={<BankOutlined />}
          style={{ marginTop: 16 }}
        />
      </>
    );
  }

  const typeValue = Form.useWatch('type', form);

  return (
    <>
      <PageHeader
        title={t('paymentMethods.title')}
        subtitle={t('paymentMethods.subtitle', { hotel: selectedHotel?.hotelName || '' })}
        actionLabel={hasPermission('hotels.update') && canEdit ? t('paymentMethods.addPaymentMethod') : undefined}
        onAction={hasPermission('hotels.update') && canEdit ? () => handleOpenModal() : undefined}
      />

      <div style={{ marginBottom: 16 }}>
        <Space>
          <Select
            allowClear
            placeholder={t('paymentMethods.typePlaceholder')}
            style={{ width: 180 }}
            value={filters.type}
            onChange={(val) => setFilters(f => ({ ...f, type: val }))}
          >
            {PAYMENT_TYPES.map(pt => (
              <Select.Option key={pt} value={pt}>
                {t(`paymentMethods.types.${pt}`, pt)}
              </Select.Option>
            ))}
          </Select>
          <Input.Search
            placeholder={t('common.search')}
            allowClear
            style={{ width: 250 }}
            onSearch={(val) => setFilters(f => ({ ...f, search: val || undefined }))}
          />
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={data?.data || []}
        rowKey="id"
        loading={isLoading}
        pagination={false}
      />

      <Modal
        title={editingItem ? t('paymentMethods.editPaymentMethod') : t('paymentMethods.createPaymentMethod')}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        width={560}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label={t('paymentMethods.name')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Input placeholder={t('paymentMethods.namePlaceholder')} />
          </Form.Item>

          <Form.Item
            name="type"
            label={t('paymentMethods.type')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Select placeholder={t('paymentMethods.typePlaceholder')}>
              {PAYMENT_TYPES.map(pt => (
                <Select.Option key={pt} value={pt}>
                  {t(`paymentMethods.types.${pt}`, pt)}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="sourcePaymentMethodId"
            label={t('paymentMethods.sourcePaymentMethodId')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Input placeholder={t('paymentMethods.sourcePaymentMethodIdPlaceholder')} />
          </Form.Item>

          <Form.Item name="isActive" label={t('common.status')} valuePropName="checked">
            <Switch checkedChildren={t('common.active')} unCheckedChildren={t('common.inactive')} />
          </Form.Item>

          <Form.Item name="sortOrder" label={t('paymentMethods.sortOrder')}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>

          {/* Bank info fields - only shown for bank_transfer */}
          {typeValue === 'bank_transfer' && (
            <>
              <Divider>{t('paymentMethods.bankInfo')}</Divider>

              <Form.Item
                name="bankBin"
                label={t('paymentMethods.bankBin')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <Input placeholder={t('paymentMethods.bankBinPlaceholder')} />
              </Form.Item>

              <Form.Item
                name="accountNumber"
                label={t('paymentMethods.accountNumber')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <Input placeholder={t('paymentMethods.accountNumberPlaceholder')} />
              </Form.Item>

              <Form.Item
                name="accountName"
                label={t('paymentMethods.accountName')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <Input placeholder={t('paymentMethods.accountNamePlaceholder')} />
              </Form.Item>

              <Form.Item name="bankName" label={t('paymentMethods.bankName')}>
                <Input placeholder={t('paymentMethods.bankNamePlaceholder')} />
              </Form.Item>
            </>
          )}

          <Form.Item style={{ marginBottom: 0, textAlign: 'right', marginTop: 16 }}>
            <Space>
              <Button onClick={handleCloseModal}>{t('common.cancel')}</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {editingItem ? t('common.update') : t('common.create')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default PaymentMethodsPage;
