import React, { useState } from 'react';
import { Table, Space, Button, Modal, Form, Input, Select, message, Descriptions, Tag, Tabs, Spin } from 'antd';
import { EditOutlined, EyeOutlined, CheckCircleOutlined, CalendarOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { customersApi, CustomerFilters } from '../api/customers';
import { bookingsApi } from '../api/bookings';
import { Customer, Booking } from '../types';
import { useHotel } from '../contexts/HotelContext';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader } from '../components/common';
import StatusBadge from '../components/common/StatusBadge';
import type { ColumnsType } from 'antd/es/table';

const fmtDate = (d?: string) => d ? d.substring(0, 10) : '-';
const fmtAmount = (a?: string | number) =>
  a ? Number(a).toLocaleString('vi-VN') + ' ₫' : '-';

const CustomersPage: React.FC = () => {
  const [filters, setFilters] = useState<CustomerFilters>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [detailTab, setDetailTab] = useState('info');
  const [form] = Form.useForm();
  const [verifyForm] = Form.useForm();
  const { selectedHotelId } = useHotel();
  const { hasPermission, canEditHotel } = useAuth();
  const { t } = useTranslation();

  const canEdit = canEditHotel(selectedHotelId);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['customers', selectedHotelId, filters],
    queryFn: () => customersApi.list({
      ...filters,
      ...(selectedHotelId ? { hotelId: selectedHotelId } : {})
    }),
  });

  // Fetch bookings for selected customer - only when "bookings" tab is active
  const { data: customerBookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ['customerBookings', selectedCustomer?.id],
    queryFn: () => bookingsApi.getByCustomer(selectedCustomer!.id, selectedHotelId ?? undefined),
    enabled: !!selectedCustomer && detailTab === 'bookings',
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Customer>) => customersApi.create(data),
    onSuccess: () => {
      message.success(t('customers.createSuccess'));
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      handleCloseModal();
    },
    onError: () => message.error(t('customers.createError')),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Customer> }) =>
      customersApi.update(id, data),
    onSuccess: () => {
      message.success(t('customers.updateSuccess'));
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      handleCloseModal();
    },
    onError: () => message.error(t('customers.updateError')),
  });

  const verifyMutation = useMutation({
    mutationFn: (id: number) => customersApi.verifyId(id),
    onSuccess: () => {
      message.success(t('customers.verifySuccess'));
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      setIsVerifyModalOpen(false);
      verifyForm.resetFields();
    },
    onError: () => message.error(t('customers.verifyError')),
  });

  const handleOpenModal = (customer?: Customer) => {
    setEditingCustomer(customer || null);
    if (customer) {
      form.setFieldsValue(customer);
    } else {
      form.resetFields();
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCustomer(null);
    form.resetFields();
  };

  const handleSubmit = (values: Partial<Customer>) => {
    if (editingCustomer) {
      updateMutation.mutate({ id: editingCustomer.id, data: values });
    } else {
      createMutation.mutate(values);
    }
  };

  const handleVerify = (customer: Customer) => {
    setSelectedCustomer(customer);
    verifyForm.setFieldsValue({
      idType: customer.idType,
      idNumber: customer.idNumber,
      idVerified: true,
    });
    setIsVerifyModalOpen(true);
  };

  const handleOpenDetail = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDetailTab('info');
  };

  const bookingColumns: ColumnsType<Booking> = [
    {
      title: 'Booking',
      dataIndex: 'bookingReference',
      key: 'bookingReference',
      render: (ref: string) => <span style={{ fontFamily: 'monospace', fontWeight: 500 }}>{ref}</span>,
    },
    {
      title: 'Check-in',
      dataIndex: 'checkInDate',
      key: 'checkInDate',
      render: fmtDate,
      width: 100,
    },
    {
      title: 'Check-out',
      dataIndex: 'checkOutDate',
      key: 'checkOutDate',
      render: fmtDate,
      width: 100,
    },
    {
      title: 'Đêm',
      dataIndex: 'numNights',
      key: 'numNights',
      width: 55,
      align: 'center',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'bookingStatus',
      key: 'bookingStatus',
      render: (s: string) => <StatusBadge status={s} type="booking" />,
    },
    {
      title: 'Thanh toán',
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      render: (s: string) => <StatusBadge status={s} type="payment" />,
    },
    {
      title: 'Tổng tiền',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      align: 'right',
      render: fmtAmount,
    },
  ];

  const columns: ColumnsType<Customer> = [
    {
      title: t('customers.name'),
      key: 'name',
      render: (_, record) => `${record.firstname} ${record.lastname}`,
    },
    {
      title: t('customers.email'),
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: t('customers.phone'),
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: t('customers.nationality'),
      dataIndex: 'nationality',
      key: 'nationality',
    },
    {
      title: t('customers.idVerified'),
      dataIndex: 'idVerified',
      key: 'idVerified',
      render: (verified: boolean) => (
        verified ? <Tag color="green">{t('customers.verified')}</Tag> : <Tag color="orange">{t('customers.notVerified')}</Tag>
      ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} onClick={() => handleOpenDetail(record)} />
          {hasPermission('customers.update') && canEdit && (
            <Button type="text" icon={<EditOutlined />} onClick={() => handleOpenModal(record)} />
          )}
          {hasPermission('customers.update') && canEdit && !record.idVerified && (
            <Button type="text" icon={<CheckCircleOutlined />} onClick={() => handleVerify(record)}>
              {t('customers.verify')}
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={t('customers.title')}
        subtitle={`${t('customers.subtitle')} (${data?.data.total || 0})`}
        actionLabel={hasPermission('customers.create') && canEdit ? t('customers.addCustomer') : undefined}
        onAction={hasPermission('customers.create') && canEdit ? () => handleOpenModal() : undefined}
      />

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

      {/* Create/Edit Modal */}
      <Modal
        title={editingCustomer ? t('customers.editCustomer') : t('customers.createCustomer')}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="firstname" label={t('customers.firstName')} rules={[{ required: true, message: t('validation.required') }]}>
            <Input />
          </Form.Item>
          <Form.Item name="lastname" label={t('customers.lastName')} rules={[{ required: true, message: t('validation.required') }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label={t('customers.email')}>
            <Input type="email" />
          </Form.Item>
          <Form.Item name="phone" label={t('customers.phone')}>
            <Input />
          </Form.Item>
          <Form.Item name="nationality" label={t('customers.nationality')}>
            <Input />
          </Form.Item>
          <Form.Item name="address" label={t('customers.address')}>
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={handleCloseModal}>{t('common.cancel')}</Button>
              <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
                {editingCustomer ? t('common.update') : t('common.create')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Verify Modal */}
      <Modal
        title={t('customers.verifyId')}
        open={isVerifyModalOpen}
        onCancel={() => {
          setIsVerifyModalOpen(false);
          verifyForm.resetFields();
        }}
        footer={null}
      >
        <Form form={verifyForm} layout="vertical" onFinish={() => {
          if (selectedCustomer) {
            verifyMutation.mutate(selectedCustomer.id);
          }
        }}>
          <Form.Item name="idType" label={t('customers.idType')} rules={[{ required: true, message: t('validation.required') }]}>
            <Select options={[
              { value: 'passport', label: t('customers.passport') },
              { value: 'national_id', label: t('customers.nationalId') },
              { value: 'driving_license', label: t('customers.drivingLicense') },
            ]} />
          </Form.Item>
          <Form.Item name="idNumber" label={t('customers.idNumber')} rules={[{ required: true, message: t('validation.required') }]}>
            <Input />
          </Form.Item>
          <Form.Item name="idVerified" valuePropName="checked" hidden>
            <Input />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setIsVerifyModalOpen(false)}>{t('common.cancel')}</Button>
              <Button type="primary" htmlType="submit" loading={verifyMutation.isPending}>
                {t('customers.verify')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        title={
          selectedCustomer
            ? `${selectedCustomer.firstname} ${selectedCustomer.lastname}`
            : t('customers.customerDetails')
        }
        open={!!selectedCustomer && !isVerifyModalOpen}
        onCancel={() => setSelectedCustomer(null)}
        footer={null}
        width={860}
      >
        {selectedCustomer && (
          <Tabs
            activeKey={detailTab}
            onChange={setDetailTab}
            items={[
              {
                key: 'info',
                label: t('customers.customerDetails'),
                children: (
                  <Descriptions column={2} bordered size="small">
                    <Descriptions.Item label={t('customers.name')}>
                      {selectedCustomer.firstname} {selectedCustomer.lastname}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('customers.email')}>
                      {selectedCustomer.email || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('customers.phone')}>
                      {selectedCustomer.phone || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('customers.nationality')}>
                      {selectedCustomer.nationality || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('customers.idType')}>
                      {selectedCustomer.idType || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('customers.idNumber')}>
                      {selectedCustomer.idNumber || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('customers.idVerified')}>
                      {selectedCustomer.idVerified
                        ? <Tag color="green">{t('common.yes')}</Tag>
                        : <Tag color="orange">{t('common.no')}</Tag>}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('customers.address')} span={2}>
                      {selectedCustomer.address || '-'}
                    </Descriptions.Item>
                  </Descriptions>
                ),
              },
              {
                key: 'bookings',
                label: (
                  <span>
                    <CalendarOutlined style={{ marginRight: 6 }} />
                    Lịch sử booking
                    {customerBookings && (
                      <Tag color="blue" style={{ marginLeft: 8, fontSize: 11 }}>
                        {customerBookings.data.total}
                      </Tag>
                    )}
                  </span>
                ),
                children: (
                  <Spin spinning={bookingsLoading}>
                    <Table<Booking>
                      columns={bookingColumns}
                      dataSource={customerBookings?.data.items || []}
                      rowKey="id"
                      size="small"
                      pagination={
                        (customerBookings?.data.total ?? 0) > 20
                          ? { pageSize: 20, size: 'small', showTotal: (n) => `${n} booking` }
                          : false
                      }
                      locale={{ emptyText: 'Khách chưa có booking nào' }}
                    />
                  </Spin>
                ),
              },
            ]}
          />
        )}
      </Modal>
    </>
  );
};

export default CustomersPage;
