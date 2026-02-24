import React, { useState, useMemo, useCallback } from 'react';
import { Table, Space, Button, Modal, Form, Input, Select, DatePicker, message, Card, Descriptions, Tabs, Spin, Tag, Empty, Statistic, Row, Col, Segmented, Tooltip, Divider, notification, Badge } from 'antd';
import { EyeOutlined, StopOutlined, LoginOutlined, LogoutOutlined, ShoppingCartOutlined, HomeOutlined, DollarOutlined, UserOutlined, PhoneOutlined, MailOutlined, UnorderedListOutlined, CalendarOutlined, LeftOutlined, RightOutlined, DeleteOutlined, UndoOutlined, PlusOutlined, MinusCircleOutlined, WifiOutlined, DisconnectOutlined, EditOutlined, ExclamationCircleOutlined, CameraOutlined, CheckCircleOutlined, CloseCircleOutlined, SyncOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import dayjs, { Dayjs } from 'dayjs';
import { bookingsApi, BookingFilters, CheckInPayload, CheckOutPayload, CancelPayload, PaymentCompletedPayload, AddBookingServicePayload, UpdateBookingServicePayload } from '../api/bookings';
import { roomsApi } from '../api/rooms';
import { servicesApi } from '../api/services';
import { faceUploadsApi, FaceUpload } from '../api/faceUploads';
import { Booking, BookingService, BookingRoom, BookingPayment, BookingCustomer } from '../types';
import { useHotel } from '../contexts/HotelContext';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader, StatusBadge } from '../components/common';
import { useEventStream, SSEEventData } from '../hooks';
import type { ColumnsType } from 'antd/es/table';

const { RangePicker } = DatePicker;
const { TextArea } = Input;

// Component hiển thị thông tin khách hàng của booking (sử dụng embedded customer từ booking response)
const BookingCustomerInfo: React.FC<{ customer: BookingCustomer | null | undefined }> = ({ customer }) => {
  if (!customer) {
    return (
      <Card size="small" style={{ marginBottom: 16 }}>
        <span style={{ color: '#999' }}>
          <UserOutlined style={{ marginRight: 8 }} />
          Customer information not available
        </span>
      </Card>
    );
  }

  return (
    <Card
      size="small"
      title={
        <span>
          <UserOutlined style={{ marginRight: 8 }} />
          Customer Information
        </span>
      }
      style={{ marginBottom: 16 }}
    >
      <Row gutter={16}>
        <Col span={8}>
          <div style={{ marginBottom: 8 }}>
            <div style={{ color: '#666', fontSize: 12 }}>Name</div>
            <div style={{ fontWeight: 500, fontSize: 16 }}>
              {customer.fullName || <span style={{ color: '#999' }}>-</span>}
            </div>
          </div>
        </Col>
        <Col span={8}>
          <div style={{ marginBottom: 8 }}>
            <div style={{ color: '#666', fontSize: 12 }}>
              <PhoneOutlined style={{ marginRight: 4 }} />Phone
            </div>
            <div style={{ fontWeight: 500 }}>
              {customer.phone ? (
                <a href={`tel:${customer.phone}`}>{customer.phone}</a>
              ) : (
                <span style={{ color: '#999' }}>-</span>
              )}
            </div>
          </div>
        </Col>
        <Col span={8}>
          <div style={{ marginBottom: 8 }}>
            <div style={{ color: '#666', fontSize: 12 }}>
              <MailOutlined style={{ marginRight: 4 }} />Email
            </div>
            <div style={{ fontWeight: 500 }}>
              {customer.email ? (
                <a href={`mailto:${customer.email}`}>{customer.email}</a>
              ) : (
                <span style={{ color: '#999' }}>-</span>
              )}
            </div>
          </div>
        </Col>
      </Row>
      {(customer.nationality || customer.idNumber) && (
        <Row gutter={16} style={{ marginTop: 8 }}>
          {customer.nationality && (
            <Col span={8}>
              <div style={{ color: '#666', fontSize: 12 }}>Nationality</div>
              <div>{customer.nationality}</div>
            </Col>
          )}
          {customer.idNumber && (
            <Col span={8}>
              <div style={{ color: '#666', fontSize: 12 }}>ID Number</div>
              <div>
                {customer.idNumber}
                {customer.idVerified && <Tag color="green" style={{ marginLeft: 8 }}>Verified</Tag>}
              </div>
            </Col>
          )}
        </Row>
      )}
    </Card>
  );
};

// Component hiển thị Payment Information với chi tiết services
const BookingPaymentOverview: React.FC<{ booking: Booking }> = ({ booking }) => {
  // Fetch services summary để lấy số lượng và tổng tiền services
  const { data: servicesSummary } = useQuery({
    queryKey: ['bookingServicesSummary', booking.id],
    queryFn: () => bookingsApi.getServicesSummary(booking.id),
    enabled: !!booking.id,
  });

  // Fetch rooms summary để lấy số lượng phòng
  const { data: roomsSummary } = useQuery({
    queryKey: ['bookingRoomsSummary', booking.id],
    queryFn: () => bookingsApi.getRoomsSummary(booking.id),
    enabled: !!booking.id,
  });

  const servicesCount = servicesSummary?.data?.count || 0;
  const servicesTotalCharges = servicesSummary?.data?.totalCharges || 0;
  const roomsCount = roomsSummary?.data?.count || 0;
  const roomsTotalCharges = roomsSummary?.data?.totalCharges || 0;

  // Use calculated totals from summary APIs (more accurate than booking record fields)
  const displayServiceCharges = servicesTotalCharges > 0 ? servicesTotalCharges : parseFloat(booking.serviceCharges || '0');
  const displayRoomCharges = roomsTotalCharges > 0 ? roomsTotalCharges : parseFloat(booking.roomCharges || '0');

  return (
    <Descriptions
      column={2}
      bordered
      title="Payment Information"
      style={{ marginTop: 16 }}
      labelStyle={{ fontWeight: 500 }}
    >
      {/* Charges Breakdown */}
      <Descriptions.Item label={`Room Charges (${roomsCount} rooms)`}>
        <span style={{ color: '#1890ff' }}>
          {displayRoomCharges.toLocaleString()} {booking.currency}
        </span>
      </Descriptions.Item>
      <Descriptions.Item label={`Service Charges (${servicesCount} services)`}>
        <span style={{ color: '#722ed1' }}>
          {displayServiceCharges.toLocaleString()} {booking.currency}
        </span>
      </Descriptions.Item>
      <Descriptions.Item label="Tax Amount">
        {parseFloat(booking.taxAmount || '0').toLocaleString()} {booking.currency}
      </Descriptions.Item>
      {booking.discountAmount && parseFloat(booking.discountAmount) > 0 && (
        <Descriptions.Item label="Discount">
          <span style={{ color: '#52c41a' }}>
            -{parseFloat(booking.discountAmount).toLocaleString()} {booking.currency}
          </span>
        </Descriptions.Item>
      )}
      {/* Total */}
      <Descriptions.Item label="Total Amount" span={2}>
        <span style={{ fontWeight: 600, fontSize: 16 }}>
          {parseFloat(booking.totalAmount || '0').toLocaleString()} {booking.currency}
        </span>
      </Descriptions.Item>
      {/* Payment Status */}
      <Descriptions.Item label="Amount Paid">
        <span style={{ color: '#52c41a' }}>
          {parseFloat(booking.totalPaid || '0').toLocaleString()} {booking.currency}
        </span>
      </Descriptions.Item>
      <Descriptions.Item label="Amount Remaining">
        <span style={{ color: parseFloat(booking.totalRemaining || '0') > 0 ? '#cf1322' : '#52c41a' }}>
          {parseFloat(booking.totalRemaining || '0').toLocaleString()} {booking.currency}
        </span>
      </Descriptions.Item>
      <Descriptions.Item label="Payment Status">
        <StatusBadge status={booking.paymentStatus} type="payment" />
      </Descriptions.Item>
      <Descriptions.Item label="Deposit Status">
        <div>
          {parseFloat(booking.depositAmount || '0').toLocaleString()} {booking.currency}
          {' '}
          {booking.depositPaid ? (
            <Tag color="green">Paid</Tag>
          ) : (
            <Tag color="orange">Unpaid</Tag>
          )}
        </div>
      </Descriptions.Item>
      {booking.refundAmount && parseFloat(booking.refundAmount) > 0 && (
        <Descriptions.Item label="Refund Amount" span={2}>
          <span style={{ color: '#1890ff' }}>
            {parseFloat(booking.refundAmount).toLocaleString()} {booking.currency}
          </span>
        </Descriptions.Item>
      )}
    </Descriptions>
  );
};

// Component hiển thị danh sách dịch vụ của booking với chức năng CRUD
const BookingServicesTab: React.FC<{ bookingId: number; currency: string; hotelId?: number; canEdit?: boolean }> = ({
  bookingId,
  currency,
  hotelId,
  canEdit = false
}) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<BookingService | null>(null);
  const [addForm] = Form.useForm();
  const [editForm] = Form.useForm();

  // Fetch booking services
  const { data: servicesData, isLoading: servicesLoading } = useQuery({
    queryKey: ['bookingServices', bookingId],
    queryFn: () => bookingsApi.getServices(bookingId),
    enabled: !!bookingId,
  });

  const { data: summaryData } = useQuery({
    queryKey: ['bookingServicesSummary', bookingId],
    queryFn: () => bookingsApi.getServicesSummary(bookingId),
    enabled: !!bookingId,
  });

  // Fetch available services for the hotel (for add dropdown)
  const { data: availableServicesData } = useQuery({
    queryKey: ['hotelServices', hotelId],
    queryFn: () => servicesApi.list({ hotelId, limit: 100, isActive: true }),
    enabled: !!hotelId && addModalOpen,
  });

  const services = servicesData?.data || [];
  const summary = summaryData?.data;
  const availableServices = availableServicesData?.data.items || [];

  // Add service mutation
  const addServiceMutation = useMutation({
    mutationFn: (payload: AddBookingServicePayload) => bookingsApi.addService(bookingId, payload),
    onSuccess: () => {
      message.success(t('bookings.services.addSuccess'));
      queryClient.invalidateQueries({ queryKey: ['bookingServices', bookingId] });
      queryClient.invalidateQueries({ queryKey: ['bookingServicesSummary', bookingId] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      setAddModalOpen(false);
      addForm.resetFields();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('bookings.services.addError'));
    },
  });

  // Update service mutation
  const updateServiceMutation = useMutation({
    mutationFn: ({ serviceId, payload }: { serviceId: number; payload: UpdateBookingServicePayload }) =>
      bookingsApi.updateService(bookingId, serviceId, payload),
    onSuccess: () => {
      message.success(t('bookings.services.updateSuccess'));
      queryClient.invalidateQueries({ queryKey: ['bookingServices', bookingId] });
      queryClient.invalidateQueries({ queryKey: ['bookingServicesSummary', bookingId] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      setEditModalOpen(false);
      setEditingService(null);
      editForm.resetFields();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('bookings.services.updateError'));
    },
  });

  // Delete service mutation
  const deleteServiceMutation = useMutation({
    mutationFn: (serviceId: number) => bookingsApi.deleteService(bookingId, serviceId),
    onSuccess: () => {
      message.success(t('bookings.services.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['bookingServices', bookingId] });
      queryClient.invalidateQueries({ queryKey: ['bookingServicesSummary', bookingId] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('bookings.services.deleteError'));
    },
  });

  // Handle add service
  const handleAddService = (values: {
    service_id: number;
    quantity: number;
    service_date?: Dayjs;
    notes?: string;
  }) => {
    const payload: AddBookingServicePayload = {
      service_id: values.service_id,
      quantity: values.quantity,
      service_date: values.service_date?.format('YYYY-MM-DD'),
      notes: values.notes,
    };
    addServiceMutation.mutate(payload);
  };

  // Handle update service
  const handleUpdateService = (values: {
    quantity: number;
    service_date?: Dayjs;
    notes?: string;
  }) => {
    if (!editingService) return;
    const payload: UpdateBookingServicePayload = {
      quantity: values.quantity,
      service_date: values.service_date?.format('YYYY-MM-DD'),
      notes: values.notes,
    };
    updateServiceMutation.mutate({ serviceId: editingService.id, payload });
  };

  // Handle delete service
  const handleDeleteService = (service: BookingService) => {
    Modal.confirm({
      title: t('bookings.services.deleteConfirmTitle'),
      icon: <ExclamationCircleOutlined />,
      content: t('bookings.services.deleteConfirmContent', {
        serviceName: service.service?.serviceName || `Service #${service.ebotServiceId}`
      }),
      okText: t('common.delete'),
      okType: 'danger',
      cancelText: t('common.cancel'),
      onOk: () => deleteServiceMutation.mutate(service.id),
    });
  };

  // Open edit modal
  const openEditModal = (service: BookingService) => {
    setEditingService(service);
    editForm.setFieldsValue({
      quantity: service.quantity,
      service_date: service.serviceDate ? dayjs(service.serviceDate) : undefined,
      notes: service.notes,
    });
    setEditModalOpen(true);
  };

  const serviceColumns: ColumnsType<BookingService> = [
    {
      title: t('bookings.services.serviceName'),
      key: 'serviceName',
      render: (_, record) => (
        <div>
          <div style={{ fontWeight: 500 }}>{record.service?.serviceName || `Service #${record.ebotServiceId}`}</div>
          {record.service?.serviceCategory && (
            <Tag color="blue" style={{ marginTop: 4 }}>{record.service.serviceCategory}</Tag>
          )}
          {record.notes && (
            <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>{record.notes}</div>
          )}
        </div>
      ),
    },
    {
      title: t('bookings.services.date'),
      dataIndex: 'serviceDate',
      key: 'serviceDate',
      width: 120,
      render: (date: string | null, record) => (
        <div>
          {date ? dayjs(date).format('DD/MM/YYYY') : '-'}
          {record.serviceTime && <div style={{ fontSize: 12, color: '#888' }}>{record.serviceTime}</div>}
        </div>
      ),
    },
    {
      title: t('bookings.services.qty'),
      dataIndex: 'quantity',
      key: 'quantity',
      width: 60,
      align: 'center',
    },
    {
      title: t('bookings.services.unitPrice'),
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 120,
      align: 'right',
      render: (price: string) => `${parseFloat(price).toLocaleString()} ${currency}`,
    },
    {
      title: t('bookings.services.total'),
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      width: 120,
      align: 'right',
      render: (price: string) => (
        <span style={{ fontWeight: 500 }}>{parseFloat(price).toLocaleString()} {currency}</span>
      ),
    },
    ...(canEdit ? [{
      title: t('common.actions'),
      key: 'actions',
      width: 100,
      render: (_: unknown, record: BookingService) => (
        <Space size="small">
          <Tooltip title={t('common.edit')}>
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => openEditModal(record)}
            />
          </Tooltip>
          <Tooltip title={t('common.delete')}>
            <Button
              type="text"
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDeleteService(record)}
              loading={deleteServiceMutation.isPending}
            />
          </Tooltip>
        </Space>
      ),
    }] : []),
  ];

  if (servicesLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <Spin tip={t('common.loading')} />
      </div>
    );
  }

  return (
    <div>
      {/* Header with Add button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          {summary && (
            <Space size="large">
              <Statistic
                title={t('bookings.services.totalServices')}
                value={summary.count}
                prefix={<ShoppingCartOutlined />}
                valueStyle={{ fontSize: 20 }}
              />
              <Statistic
                title={t('bookings.services.totalCharges')}
                value={summary.totalCharges}
                precision={0}
                suffix={currency}
                valueStyle={{ color: '#cf1322', fontSize: 20 }}
              />
            </Space>
          )}
        </div>
        {canEdit && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              addForm.resetFields();
              addForm.setFieldValue('quantity', 1);
              setAddModalOpen(true);
            }}
          >
            {t('bookings.services.addService')}
          </Button>
        )}
      </div>

      {/* Services Table */}
      {services.length === 0 ? (
        <Empty
          description={t('bookings.services.noServices')}
          style={{ padding: 40 }}
        >
          {canEdit && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                addForm.resetFields();
                addForm.setFieldValue('quantity', 1);
                setAddModalOpen(true);
              }}
            >
              {t('bookings.services.addFirstService')}
            </Button>
          )}
        </Empty>
      ) : (
        <Table
          columns={serviceColumns}
          dataSource={services}
          rowKey="id"
          size="small"
          pagination={false}
          summary={() => summary && summary.count > 0 && (
            <Table.Summary fixed>
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={canEdit ? 5 : 4}>
                  <strong>{t('bookings.services.totalSummary', { count: summary.count })}</strong>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={1} align="right">
                  <strong style={{ color: '#cf1322' }}>
                    {summary.totalCharges.toLocaleString()} {currency}
                  </strong>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )}
        />
      )}

      {/* Add Service Modal */}
      <Modal
        title={t('bookings.services.addServiceTitle')}
        open={addModalOpen}
        onCancel={() => {
          setAddModalOpen(false);
          addForm.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={addForm}
          layout="vertical"
          onFinish={handleAddService}
          initialValues={{ quantity: 1 }}
        >
          <Form.Item
            name="service_id"
            label={t('bookings.services.selectService')}
            rules={[{ required: true, message: t('bookings.services.serviceRequired') }]}
          >
            <Select
              placeholder={t('bookings.services.selectServicePlaceholder')}
              showSearch
              optionFilterProp="children"
              loading={!availableServices.length && addModalOpen}
            >
              {availableServices.map(service => (
                <Select.Option key={service.id} value={service.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{service.serviceName}</span>
                    {service.basePrice && (
                      <span style={{ color: '#888' }}>
                        {parseFloat(service.basePrice).toLocaleString()} {currency}
                      </span>
                    )}
                  </div>
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="quantity"
                label={t('bookings.services.quantity')}
                rules={[{ required: true, message: t('bookings.services.quantityRequired') }]}
              >
                <Input type="number" min={1} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="service_date" label={t('bookings.services.serviceDate')}>
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="notes" label={t('bookings.services.notes')}>
            <Input.TextArea rows={2} placeholder={t('bookings.services.notesPlaceholder')} />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => {
                setAddModalOpen(false);
                addForm.resetFields();
              }}>
                {t('common.cancel')}
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={addServiceMutation.isPending}
                icon={<PlusOutlined />}
              >
                {t('bookings.services.addService')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Edit Service Modal */}
      <Modal
        title={t('bookings.services.editServiceTitle')}
        open={editModalOpen}
        onCancel={() => {
          setEditModalOpen(false);
          setEditingService(null);
          editForm.resetFields();
        }}
        footer={null}
        width={500}
      >
        {editingService && (
          <Form
            form={editForm}
            layout="vertical"
            onFinish={handleUpdateService}
          >
            <div style={{
              backgroundColor: '#f5f5f5',
              padding: 12,
              borderRadius: 8,
              marginBottom: 16
            }}>
              <strong>{editingService.service?.serviceName || `Service #${editingService.ebotServiceId}`}</strong>
              {editingService.service?.serviceCategory && (
                <Tag color="blue" style={{ marginLeft: 8 }}>{editingService.service.serviceCategory}</Tag>
              )}
              {editingService.unitPrice && (
                <span style={{ marginLeft: 8, color: '#888' }}>
                  ({parseFloat(editingService.unitPrice).toLocaleString()} {currency}/đơn vị)
                </span>
              )}
            </div>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="quantity"
                  label={t('bookings.services.quantity')}
                  rules={[{ required: true, message: t('bookings.services.quantityRequired') }]}
                >
                  <Input type="number" min={1} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="service_date" label={t('bookings.services.serviceDate')}>
                  <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item name="notes" label={t('bookings.services.notes')}>
              <Input.TextArea rows={2} placeholder={t('bookings.services.notesPlaceholder')} />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
              <Space>
                <Button onClick={() => {
                  setEditModalOpen(false);
                  setEditingService(null);
                  editForm.resetFields();
                }}>
                  {t('common.cancel')}
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={updateServiceMutation.isPending}
                  icon={<EditOutlined />}
                >
                  {t('bookings.services.updateService')}
                </Button>
              </Space>
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  );
};

// Component hiển thị danh sách phòng của booking
const BookingRoomsTab: React.FC<{ bookingId: number; currency: string }> = ({ bookingId, currency }) => {
  const { data: roomsData, isLoading: roomsLoading } = useQuery({
    queryKey: ['bookingRooms', bookingId],
    queryFn: () => bookingsApi.getRooms(bookingId),
    enabled: !!bookingId,
  });

  const { data: summaryData } = useQuery({
    queryKey: ['bookingRoomsSummary', bookingId],
    queryFn: () => bookingsApi.getRoomsSummary(bookingId),
    enabled: !!bookingId,
  });

  const rooms = roomsData?.data || [];
  const summary = summaryData?.data;

  const roomColumns: ColumnsType<BookingRoom> = [
    {
      title: 'Room Type',
      key: 'roomType',
      render: (_, record) => (
        <div>
          <div style={{ fontWeight: 500 }}>{record.roomType?.roomTypeName || `Type #${record.ebotRoomTypeId}`}</div>
          {record.roomType?.bedType && (
            <Tag color="purple" style={{ marginTop: 4 }}>{record.roomType.bedType}</Tag>
          )}
        </div>
      ),
    },
    {
      title: 'Room',
      key: 'room',
      width: 120,
      render: (_, record) => (
        record.room ? (
          <div>
            <div style={{ fontWeight: 500 }}>{record.room.roomNumber}</div>
            {record.room.floor && <div style={{ fontSize: 12, color: '#888' }}>Floor {record.room.floor}</div>}
          </div>
        ) : (
          <Tag color="orange">Not Assigned</Tag>
        )
      ),
    },
    {
      title: 'Guests',
      key: 'guests',
      width: 100,
      render: (_, record) => (
        <span>{record.numAdults}A {record.numChildren > 0 ? `+ ${record.numChildren}C` : ''}</span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'roomStatus',
      key: 'roomStatus',
      width: 100,
      render: (status: string) => <StatusBadge status={status} type="booking" />,
    },
    {
      title: 'Price/Night',
      dataIndex: 'basePricePerNight',
      key: 'basePricePerNight',
      width: 120,
      align: 'right',
      render: (price: string) => {
        const value = parseFloat(price || '0');
        return value > 0 ? `${value.toLocaleString()} ${currency}` : <span style={{ color: '#999' }}>-</span>;
      },
    },
    {
      title: 'Total',
      dataIndex: 'totalRoomPrice',
      key: 'totalRoomPrice',
      width: 120,
      align: 'right',
      render: (price: string) => {
        const value = parseFloat(price || '0');
        return value > 0
          ? <span style={{ fontWeight: 500 }}>{value.toLocaleString()} {currency}</span>
          : <span style={{ color: '#999' }}>-</span>;
      },
    },
  ];

  if (roomsLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <Spin tip="Loading rooms..." />
      </div>
    );
  }

  if (rooms.length === 0) {
    return <Empty description="No rooms attached to this booking" />;
  }

  return (
    <div>
      {/* Summary */}
      {summary && (
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={12}>
            <Statistic title="Total Rooms" value={summary.count} prefix={<HomeOutlined />} />
          </Col>
          <Col span={12}>
            <Statistic
              title="Room Charges"
              value={summary.totalCharges}
              precision={0}
              suffix={currency}
              valueStyle={{ color: '#1890ff' }}
            />
          </Col>
        </Row>
      )}

      {/* Rooms Table */}
      <Table
        columns={roomColumns}
        dataSource={rooms}
        rowKey="id"
        size="small"
        pagination={false}
        summary={() => summary && (
          <Table.Summary fixed>
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={5}>
                <strong>Total ({summary.count} rooms)</strong>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={1} align="right">
                <strong style={{ color: '#1890ff' }}>
                  {summary.totalCharges.toLocaleString()} {currency}
                </strong>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          </Table.Summary>
        )}
      />
    </div>
  );
};

// Component hiển thị lịch sử thanh toán của booking
const BookingPaymentsTab: React.FC<{ bookingId: number; currency: string }> = ({ bookingId, currency }) => {
  const { data: paymentsData, isLoading: paymentsLoading } = useQuery({
    queryKey: ['bookingPayments', bookingId],
    queryFn: () => bookingsApi.getPayments(bookingId),
    enabled: !!bookingId,
  });

  const { data: summaryData } = useQuery({
    queryKey: ['bookingPaymentsSummary', bookingId],
    queryFn: () => bookingsApi.getPaymentsSummary(bookingId),
    enabled: !!bookingId,
  });

  const payments = paymentsData?.data || [];
  const summary = summaryData?.data;

  const getPaymentMethodLabel = (method: string) => {
    const methods: Record<string, string> = {
      cash: 'Cash',
      credit_card: 'Credit Card',
      bank_transfer: 'Bank Transfer',
      ewallet: 'E-Wallet',
      momo: 'MoMo',
      vnpay: 'VNPay',
      zalopay: 'ZaloPay',
    };
    return methods[method] || method;
  };

  const getPaymentTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      deposit: 'blue',
      partial: 'orange',
      final: 'green',
      refund: 'red',
    };
    return colors[type] || 'default';
  };

  const getPaymentStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      completed: 'green',
      pending: 'orange',
      failed: 'red',
      refunded: 'purple',
    };
    return colors[status] || 'default';
  };

  const paymentColumns: ColumnsType<BookingPayment> = [
    {
      title: 'Date',
      dataIndex: 'paymentDate',
      key: 'paymentDate',
      width: 150,
      render: (date: string) => dayjs(date).format('DD/MM/YYYY HH:mm'),
    },
    {
      title: 'Type',
      dataIndex: 'paymentType',
      key: 'paymentType',
      width: 100,
      render: (type: string) => (
        <Tag color={getPaymentTypeColor(type)}>{type.toUpperCase()}</Tag>
      ),
    },
    {
      title: 'Method',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      width: 120,
      render: (method: string, record) => (
        <div>
          <div>{getPaymentMethodLabel(method)}</div>
          {record.paymentGateway && (
            <div style={{ fontSize: 12, color: '#888' }}>{record.paymentGateway}</div>
          )}
        </div>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: 130,
      align: 'right',
      render: (amount: string) => (
        <span style={{ fontWeight: 500 }}>
          {parseFloat(amount || '0').toLocaleString()} {currency}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      width: 100,
      render: (status: string) => (
        <Tag color={getPaymentStatusColor(status)}>{status.toUpperCase()}</Tag>
      ),
    },
    {
      title: 'Transaction ID',
      dataIndex: 'transactionId',
      key: 'transactionId',
      width: 150,
      render: (id: string | null) => id || <span style={{ color: '#999' }}>-</span>,
    },
    {
      title: 'Notes',
      dataIndex: 'notes',
      key: 'notes',
      ellipsis: true,
      render: (notes: string | null) => notes || <span style={{ color: '#999' }}>-</span>,
    },
  ];

  if (paymentsLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <Spin tip="Loading payments..." />
      </div>
    );
  }

  if (payments.length === 0) {
    return <Empty description="No payment records for this booking" />;
  }

  return (
    <div>
      {/* Summary */}
      {summary && (
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={8}>
            <Statistic title="Total Payments" value={summary.count} prefix={<DollarOutlined />} />
          </Col>
          <Col span={8}>
            <Statistic
              title="Total Paid"
              value={summary.totalPaid}
              precision={0}
              suffix={currency}
              valueStyle={{ color: '#52c41a' }}
            />
          </Col>
          <Col span={8}>
            <div>
              <div style={{ color: '#666', marginBottom: 8 }}>By Status</div>
              {summary.byStatus.map((item) => (
                <Tag key={item.status} color={getPaymentStatusColor(item.status)} style={{ marginBottom: 4 }}>
                  {item.status}: {item.count} ({item.total.toLocaleString()})
                </Tag>
              ))}
            </div>
          </Col>
        </Row>
      )}

      {/* Payments Table */}
      <Table
        columns={paymentColumns}
        dataSource={payments}
        rowKey="id"
        size="small"
        pagination={false}
        scroll={{ x: 900 }}
        summary={() => summary && (
          <Table.Summary fixed>
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={3}>
                <strong>Total ({summary.count} payments)</strong>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={1} align="right">
                <strong style={{ color: '#52c41a' }}>
                  {summary.totalPaid.toLocaleString()} {currency}
                </strong>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={2} colSpan={3} />
            </Table.Summary.Row>
          </Table.Summary>
        )}
      />
    </div>
  );
};

// Component hiển thị ảnh khuôn mặt của booking
const BookingFaceUploadsTab: React.FC<{ bookingReference: string }> = ({ bookingReference }) => {
  const { t } = useTranslation();

  const { data: faceUploadsData, isLoading } = useQuery({
    queryKey: ['bookingFaceUploads', bookingReference],
    queryFn: () => faceUploadsApi.getByBooking(bookingReference),
    enabled: !!bookingReference,
  });

  const faceUploads = faceUploadsData?.data || [];

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'orange',
      matched: 'green',
      not_matched: 'red',
      error: 'red',
    };
    return colors[status] || 'default';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'matched':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'pending':
        return <SyncOutlined spin style={{ color: '#faad14' }} />;
      case 'not_matched':
      case 'error':
        return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <Spin tip={t('common.loading')} />
      </div>
    );
  }

  if (faceUploads.length === 0) {
    return <Empty description={t('faceUploads.noUploadsDesc')} />;
  }

  return (
    <div>
      <Row gutter={[16, 16]}>
        {faceUploads.map((upload: FaceUpload) => (
          <Col xs={24} sm={12} md={8} key={upload.id}>
            <Card
              size="small"
              cover={
                <div style={{
                  height: 200,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#f5f5f5'
                }}>
                  <img
                    alt="Face"
                    src={upload.imageUrl || upload.imagePath}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      objectFit: 'contain'
                    }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiB2aWV3Qm94PSIwIDAgMTAwIDEwMCI+PHJlY3QgZmlsbD0iI2YwZjBmMCIgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiLz48dGV4dCBmaWxsPSIjOTk5IiBmb250LXNpemU9IjEyIiB4PSI1MCIgeT0iNTAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5ObyBJbWFnZTwvdGV4dD48L3N2Zz4=';
                    }}
                  />
                </div>
              }
            >
              <Card.Meta
                title={
                  <Space>
                    {getStatusIcon(upload.matchStatus)}
                    <Tag color={getStatusColor(upload.matchStatus)}>
                      {t(`faceUploads.statuses.${upload.matchStatus}`) || upload.matchStatus}
                    </Tag>
                  </Space>
                }
                description={
                  <div style={{ fontSize: 12 }}>
                    <div>{t('faceUploads.uploadedAt')}: {dayjs(upload.createdAt).format('DD/MM/YYYY HH:mm')}</div>
                    {upload.matchScore !== null && (
                      <div>Score: {(upload.matchScore * 100).toFixed(1)}%</div>
                    )}
                  </div>
                }
              />
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

// Room Timeline View Component - Shows rooms as rows with bookings on timeline
const RoomTimeline: React.FC<{
  hotelId: number;
  startDate: Dayjs;
  onDateChange: (date: Dayjs) => void;
  onViewBooking: (bookingId: number) => void;
}> = ({ hotelId, startDate, onDateChange, onViewBooking }) => {
  const daysToShow = 14; // Show 2 weeks

  // Fetch room availability data
  const { data: availabilityData, isLoading, error } = useQuery({
    queryKey: ['roomAvailability', hotelId, startDate.format('YYYY-MM-DD')],
    queryFn: async () => {
      console.log('[RoomTimeline] Fetching availability for hotel:', hotelId, 'dates:', startDate.format('YYYY-MM-DD'), 'to', startDate.add(daysToShow - 1, 'day').format('YYYY-MM-DD'));
      const result = await roomsApi.getAvailability({
        startDate: startDate.format('YYYY-MM-DD'),
        endDate: startDate.add(daysToShow - 1, 'day').format('YYYY-MM-DD'),
        ebotHotelId: hotelId,
      });
      console.log('[RoomTimeline] API Response:', result);
      console.log('[RoomTimeline] Rooms count:', result?.data?.rooms?.length || 0);
      console.log('[RoomTimeline] Rooms data:', JSON.stringify(result?.data?.rooms, null, 2));
      return result;
    },
    enabled: !!hotelId,
  });

  // Debug: Log availability data when it changes
  console.log('[RoomTimeline] availabilityData:', availabilityData);
  console.log('[RoomTimeline] roomsByType will have:', availabilityData?.data?.rooms?.length || 0, 'rooms to group');

  // Log error if any
  if (error) {
    console.error('[RoomTimeline] Query error:', error);
  }

  // Generate array of dates to display
  const dates = useMemo(() => {
    const result: Dayjs[] = [];
    for (let i = 0; i < daysToShow; i++) {
      result.push(startDate.add(i, 'day'));
    }
    return result;
  }, [startDate]);

  // Get status color
  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: '#faad14',
      confirmed: '#1890ff',
      checked_in: '#52c41a',
      checked_out: '#8c8c8c',
      cancelled: '#ff4d4f',
      no_show: '#ff7a45',
    };
    return colors[status] || '#d9d9d9';
  };

  // Calculate booking bar position
  const getBookingCells = (checkInDate: string, checkOutDate: string) => {
    const checkIn = dayjs(checkInDate).startOf('day');
    const checkOut = dayjs(checkOutDate).startOf('day');
    const rangeStart = startDate.startOf('day');
    const rangeEnd = startDate.add(daysToShow - 1, 'day').startOf('day');

    // Clamp to visible range
    const visibleStart = checkIn.isBefore(rangeStart) ? rangeStart : checkIn;
    const visibleEnd = checkOut.isAfter(rangeEnd) ? rangeEnd : checkOut;

    const startIndex = visibleStart.diff(rangeStart, 'day');
    const endIndex = visibleEnd.diff(rangeStart, 'day');
    // Duration spans from check-in to check-out (inclusive)
    const duration = Math.max(endIndex - startIndex + 1, 1);

    return { startIndex, endIndex, duration };
  };

  // Group rooms by room type
  const roomsByType = useMemo(() => {
    if (!availabilityData?.data?.rooms) return [];

    const groups: Record<string, typeof availabilityData.data.rooms> = {};
    availabilityData.data.rooms.forEach(item => {
      const typeKey = `${item.room.roomTypeId}-${item.room.roomTypeName}`;
      if (!groups[typeKey]) {
        groups[typeKey] = [];
      }
      groups[typeKey].push(item);
    });

    // Sort rooms within each group by room number
    Object.values(groups).forEach(rooms => {
      rooms.sort((a, b) => a.room.roomNumber.localeCompare(b.room.roomNumber, undefined, { numeric: true }));
    });

    return Object.entries(groups).map(([_key, rooms]) => ({
      roomTypeId: rooms[0].room.roomTypeId,
      roomTypeName: rooms[0].room.roomTypeName,
      roomTypeCode: rooms[0].room.roomTypeCode,
      rooms,
    }));
  }, [availabilityData]);

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <Spin tip="Loading room availability..." />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <Empty
          description={
            <span style={{ color: '#ff4d4f' }}>
              Failed to load room availability. Please check console for details.
            </span>
          }
        />
      </div>
    );
  }

  return (
    <div style={{ marginTop: 16 }}>
      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Space>
          <Button icon={<LeftOutlined />} onClick={() => onDateChange(startDate.subtract(7, 'day'))}>
            Previous Week
          </Button>
          <Button onClick={() => onDateChange(dayjs().startOf('day'))}>
            Today
          </Button>
          <Button onClick={() => onDateChange(startDate.add(7, 'day'))}>
            Next Week <RightOutlined />
          </Button>
        </Space>
        <Space>
          {availabilityData?.data && (
            <span style={{ color: '#666' }}>
              Total: {availabilityData.data.totalRooms} rooms |
              Available: <span style={{ color: '#52c41a' }}>{availabilityData.data.availableRooms}</span> |
              Occupied: <span style={{ color: '#ff4d4f' }}>{availabilityData.data.occupiedRooms}</span>
            </span>
          )}
          <span style={{ fontWeight: 500 }}>
            {startDate.format('DD/MM/YYYY')} - {startDate.add(daysToShow - 1, 'day').format('DD/MM/YYYY')}
          </span>
        </Space>
      </div>

      {/* Timeline Header - Dates */}
      <div style={{ display: 'flex', borderBottom: '2px solid #d9d9d9', backgroundColor: '#fafafa', position: 'sticky', top: 0, zIndex: 20 }}>
        <div style={{ width: 180, flexShrink: 0, padding: '8px 12px', fontWeight: 500, borderRight: '1px solid #d9d9d9' }}>
          Room
        </div>
        <div style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: `repeat(${daysToShow}, 1fr)`,
        }}>
          {dates.map((date, index) => {
            const isToday = date.isSame(dayjs(), 'day');
            const isWeekend = date.day() === 0 || date.day() === 6;
            return (
              <div
                key={index}
                style={{
                  textAlign: 'center',
                  padding: '8px 4px',
                  borderRight: '1px solid #f0f0f0',
                  backgroundColor: isToday ? '#e6f7ff' : isWeekend ? '#fff7e6' : undefined,
                }}
              >
                <div style={{ fontSize: 12, color: '#888' }}>{date.format('ddd')}</div>
                <div style={{ fontWeight: isToday ? 600 : 400, fontSize: 14 }}>{date.format('DD')}</div>
                {index === 0 || date.date() === 1 ? (
                  <div style={{ fontSize: 11, color: '#888' }}>{date.format('MMM')}</div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Timeline Rows - Grouped by Room Type */}
      {roomsByType.length === 0 ? (
        <Empty description="No rooms found" style={{ padding: 40 }} />
      ) : (
        <div style={{ maxHeight: 500, overflowY: 'auto' }}>
          {roomsByType.map((group) => (
            <div key={group.roomTypeId}>
              {/* Room Type Header */}
              <div style={{
                display: 'flex',
                backgroundColor: '#f5f5f5',
                borderBottom: '1px solid #d9d9d9',
                position: 'sticky',
                top: 0,
                zIndex: 10,
              }}>
                <div style={{
                  width: 180,
                  flexShrink: 0,
                  padding: '6px 12px',
                  fontWeight: 600,
                  fontSize: 13,
                  color: '#1890ff',
                  borderRight: '1px solid #d9d9d9',
                }}>
                  {group.roomTypeName}
                  <span style={{ fontWeight: 400, color: '#888', marginLeft: 8 }}>
                    ({group.rooms.length} rooms)
                  </span>
                </div>
                <div style={{ flex: 1 }} />
              </div>

              {/* Room Rows */}
              {group.rooms.map((roomItem) => (
                <div
                  key={roomItem.room.id}
                  style={{
                    display: 'flex',
                    borderBottom: '1px solid #f0f0f0',
                    minHeight: 44,
                  }}
                >
                  {/* Room Info */}
                  <div
                    style={{
                      width: 180,
                      flexShrink: 0,
                      padding: '8px 12px',
                      borderRight: '1px solid #f0f0f0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span style={{ fontWeight: 500 }}>{roomItem.room.roomNumber}</span>
                    {roomItem.room.floor && (
                      <span style={{ fontSize: 11, color: '#888' }}>F{roomItem.room.floor}</span>
                    )}
                    {!roomItem.isAvailable && (
                      <Tag color="red" style={{ fontSize: 10, margin: 0 }}>Booked</Tag>
                    )}
                  </div>

                  {/* Timeline Cells */}
                  <div style={{
                    flex: 1,
                    display: 'grid',
                    gridTemplateColumns: `repeat(${daysToShow}, 1fr)`,
                    gridTemplateRows: '1fr',
                    minHeight: 44,
                    position: 'relative',
                  }}>
                    {/* Background cells */}
                    {dates.map((date, index) => {
                      const isToday = date.isSame(dayjs(), 'day');
                      const isWeekend = date.day() === 0 || date.day() === 6;
                      return (
                        <div
                          key={index}
                          style={{
                            gridColumn: index + 1,
                            gridRow: 1,
                            height: '100%',
                            borderRight: '1px solid #f0f0f0',
                            backgroundColor: isToday ? '#e6f7ff' : isWeekend ? '#fffbe6' : undefined,
                          }}
                        />
                      );
                    })}

                    {/* Booking bars */}
                    {roomItem.bookings.map((booking) => {
                      const cells = getBookingCells(booking.checkInDate, booking.checkOutDate);
                      const gridColumnStart = cells.startIndex + 1;
                      const gridColumnEnd = cells.startIndex + cells.duration + 1;

                      return (
                        <Tooltip
                          key={booking.id}
                          title={
                            <div>
                              <div><strong>{booking.bookingReference}</strong></div>
                              <div>{booking.customerName}</div>
                              <div>Check-in: {dayjs(booking.checkInDate).format('DD/MM/YYYY')}</div>
                              <div>Check-out: {dayjs(booking.checkOutDate).format('DD/MM/YYYY')}</div>
                              <div>{booking.numAdults} adults, {booking.numChildren} children</div>
                              <div>Status: {booking.bookingStatus}</div>
                            </div>
                          }
                        >
                          <div
                            style={{
                              gridColumn: `${gridColumnStart} / ${gridColumnEnd}`,
                              gridRow: 1,
                              alignSelf: 'center',
                              margin: '0 2px',
                              height: 28,
                              borderRadius: 4,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              paddingLeft: 6,
                              paddingRight: 4,
                              color: '#fff',
                              fontSize: 11,
                              fontWeight: 500,
                              overflow: 'hidden',
                              whiteSpace: 'nowrap',
                              textOverflow: 'ellipsis',
                              boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                              backgroundColor: getStatusColor(booking.bookingStatus),
                              zIndex: 5,
                            }}
                            onClick={() => onViewBooking(booking.id)}
                          >
                            {booking.customerName || booking.bookingReference}
                          </div>
                        </Tooltip>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Legend */}
      <div style={{ marginTop: 16, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <span style={{ color: '#888' }}>Status:</span>
        {[
          { status: 'pending', label: 'Pending' },
          { status: 'confirmed', label: 'Confirmed' },
          { status: 'checked_in', label: 'Checked In' },
          { status: 'checked_out', label: 'Checked Out' },
          { status: 'cancelled', label: 'Cancelled' },
        ].map(({ status, label }) => (
          <div key={status} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: getStatusColor(status) }} />
            <span style={{ fontSize: 12 }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

type ViewMode = 'table' | 'timeline';
type BookingTab = 'active' | 'deleted';

// Sync Status display helper
const getSyncStatusDisplay = (status: string | null | undefined) => {
  const statusMap: Record<string, { label: string; color: string }> = {
    synced: { label: 'Da dong bo', color: 'green' },
    pending_check: { label: 'Dang kiem tra', color: 'blue' },
    deleted_on_pms: { label: 'Da xoa tren PMS', color: 'red' },
  };
  if (!status) return { label: 'Tu Chatbot', color: 'orange' };
  return statusMap[status] || { label: status, color: 'default' };
};

const BookingsPage: React.FC = () => {
  const [filters, setFilters] = useState<BookingFilters>({});
  const [deletedFilters, setDeletedFilters] = useState<BookingFilters>({});
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [activeBookingTab, setActiveBookingTab] = useState<BookingTab>('active');
  const [timelineStartDate, setTimelineStartDate] = useState<Dayjs>(dayjs().startOf('day'));
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [checkInModalOpen, setCheckInModalOpen] = useState(false);
  const [checkInBooking, setCheckInBooking] = useState<Booking | null>(null);
  const [checkOutModalOpen, setCheckOutModalOpen] = useState(false);
  const [checkOutBooking, setCheckOutBooking] = useState<Booking | null>(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelBooking, setCancelBooking] = useState<Booking | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentBooking, setPaymentBooking] = useState<Booking | null>(null);
  const [checkInForm] = Form.useForm();
  const [checkOutForm] = Form.useForm();
  const [cancelForm] = Form.useForm();
  const [paymentForm] = Form.useForm();
  const { selectedHotelId } = useHotel();
  const { hasPermission, canEditHotel, user } = useAuth();
  const { t } = useTranslation();

  // Check hotel-level permissions
  const canEdit = canEditHotel(selectedHotelId);
  const queryClient = useQueryClient();

  // SSE Event Handlers for real-time updates
  const handleBookingCreated = useCallback((event: SSEEventData) => {
    console.log('[SSE] New booking created:', event.data?.booking_reference);

    // Invalidate queries to refresh data
    queryClient.invalidateQueries({ queryKey: ['bookings'] });
    queryClient.invalidateQueries({ queryKey: ['roomAvailability'] });

    // Show notification
    notification.success({
      message: t('bookings.notifications.newBooking'),
      description: t('bookings.notifications.newBookingDesc', {
        reference: event.data?.booking_reference || '',
        customer: event.data?.customer_name || t('common.unknown'),
      }),
      placement: 'topRight',
      duration: 5,
    });
  }, [queryClient, t]);

  const handleBookingUpdated = useCallback((event: SSEEventData) => {
    console.log('[SSE] Booking updated:', event.event_type, event.data?.booking_reference);

    // Invalidate queries to refresh data
    queryClient.invalidateQueries({ queryKey: ['bookings'] });
    queryClient.invalidateQueries({ queryKey: ['bookings-deleted'] });
    queryClient.invalidateQueries({ queryKey: ['roomAvailability'] });

    // Get notification message based on event type
    let messageKey = 'bookings.notifications.bookingUpdated';
    let descKey = 'bookings.notifications.bookingUpdatedDesc';

    switch (event.event_type) {
      case 'booking.checked_in':
        messageKey = 'bookings.notifications.checkedIn';
        descKey = 'bookings.notifications.checkedInDesc';
        break;
      case 'booking.checked_out':
        messageKey = 'bookings.notifications.checkedOut';
        descKey = 'bookings.notifications.checkedOutDesc';
        break;
      case 'booking.cancelled':
        messageKey = 'bookings.notifications.cancelled';
        descKey = 'bookings.notifications.cancelledDesc';
        break;
    }

    notification.info({
      message: t(messageKey),
      description: t(descKey, {
        reference: event.data?.booking_reference || '',
        customer: event.data?.customer_name || t('common.unknown'),
      }),
      placement: 'topRight',
      duration: 5,
    });
  }, [queryClient, t]);

  const handlePaymentCompleted = useCallback((event: SSEEventData) => {
    console.log('[SSE] Payment completed:', event.data?.booking_reference, event.data?.amount);

    // Invalidate queries to refresh data
    queryClient.invalidateQueries({ queryKey: ['bookings'] });
    queryClient.invalidateQueries({ queryKey: ['bookingPayments'] });
    queryClient.invalidateQueries({ queryKey: ['bookingPaymentsSummary'] });

    // Show notification
    notification.success({
      message: t('bookings.notifications.paymentReceived'),
      description: t('bookings.notifications.paymentReceivedDesc', {
        reference: event.data?.booking_reference || '',
        amount: event.data?.amount?.toLocaleString() || event.data?.total_amount || '0',
      }),
      placement: 'topRight',
      duration: 5,
    });
  }, [queryClient, t]);

  // Connect to SSE stream for real-time updates
  const { isConnected, reconnect } = useEventStream({
    hotelId: selectedHotelId,
    enabled: !!selectedHotelId,
    onBookingCreated: handleBookingCreated,
    onBookingUpdated: handleBookingUpdated,
    onPaymentCompleted: handlePaymentCompleted,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['bookings', selectedHotelId, filters],
    queryFn: () => bookingsApi.list({
      ...filters,
      // Only filter by hotel if one is selected
      ...(selectedHotelId ? { ebotHotelId: selectedHotelId } : {})
    }),
    // SSE handles real-time updates, no need for polling
    // refetchInterval removed - SSE will invalidate queries when events arrive
    refetchOnWindowFocus: true, // Reload when tab becomes active
    enabled: activeBookingTab === 'active',
  });

  // Query for deleted bookings
  const { data: deletedData, isLoading: deletedLoading } = useQuery({
    queryKey: ['bookings-deleted', selectedHotelId, deletedFilters],
    queryFn: () => bookingsApi.listDeleted({
      ...deletedFilters,
      ...(selectedHotelId ? { ebotHotelId: selectedHotelId } : {})
    }),
    // SSE handles real-time updates, no need for polling
    refetchOnWindowFocus: true,
    enabled: activeBookingTab === 'deleted',
  });

  const cancelMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: CancelPayload }) =>
      bookingsApi.cancel(id, payload),
    onSuccess: () => {
      message.success(t('bookings.cancelSuccess'));
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      setCancelModalOpen(false);
      setCancelBooking(null);
      cancelForm.resetFields();
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.error?.message || t('bookings.cancelError');
      message.error(errorMessage);
    },
  });

  const checkInMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: CheckInPayload }) =>
      bookingsApi.checkIn(id, payload),
    onSuccess: () => {
      message.success(t('bookings.checkInSuccess'));
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      setCheckInModalOpen(false);
      setCheckInBooking(null);
      checkInForm.resetFields();
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.error?.message || t('bookings.checkInError');
      message.error(errorMessage);
    },
  });

  const checkOutMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: CheckOutPayload }) =>
      bookingsApi.checkOut(id, payload),
    onSuccess: () => {
      message.success(t('bookings.checkOutSuccess'));
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      setCheckOutModalOpen(false);
      setCheckOutBooking(null);
      checkOutForm.resetFields();
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.error?.message || t('bookings.checkOutError');
      message.error(errorMessage);
    },
  });

  const restoreMutation = useMutation({
    mutationFn: (id: number) => bookingsApi.restore(id),
    onSuccess: () => {
      message.success(t('bookings.restoreSuccess'));
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['bookings-deleted'] });
    },
    onError: () => {
      message.error(t('bookings.restoreError'));
    },
  });

  const paymentMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: PaymentCompletedPayload }) =>
      bookingsApi.paymentCompleted(id, payload),
    onSuccess: () => {
      message.success(t('bookings.paymentSuccess'));
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      setPaymentModalOpen(false);
      setPaymentBooking(null);
      paymentForm.resetFields();
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.error?.message || t('bookings.paymentError');
      message.error(errorMessage);
    },
  });

  const handleAction = (type: 'cancel' | 'checkin' | 'checkout' | 'payment', booking: Booking) => {
    if (type === 'cancel') {
      // Open cancel modal with form
      setCancelBooking(booking);
      cancelForm.setFieldsValue({
        cancellationReason: '',
        cancelledBy: user?.email || '',
        refundAmount: '',
      });
      setCancelModalOpen(true);
    } else if (type === 'checkin') {
      // Open check-in modal with form
      setCheckInBooking(booking);
      checkInForm.setFieldsValue({
        actualCheckIn: dayjs(),
        checkedInBy: user?.email || '',
        assignedRooms: [],
      });
      setCheckInModalOpen(true);
    } else if (type === 'checkout') {
      // Open check-out modal with form
      setCheckOutBooking(booking);
      checkOutForm.setFieldsValue({
        actualCheckOut: dayjs(),
        checkedOutBy: user?.email || '',
      });
      setCheckOutModalOpen(true);
    } else if (type === 'payment') {
      // Open payment modal with form
      setPaymentBooking(booking);
      paymentForm.setFieldsValue({
        paymentAmount: undefined,
        depositAmount: undefined,
        depositDeadline: undefined,
        paymentMethod: undefined,
        paymentReference: '',
        processedBy: user?.email || '',
      });
      setPaymentModalOpen(true);
    }
  };

  const handleCheckInSubmit = (values: {
    actualCheckIn: Dayjs;
    checkedInBy: string;
    assignedRooms?: { roomNumber: string; roomType?: string }[];
  }) => {
    if (!checkInBooking) return;

    const payload: CheckInPayload = {
      data: {
        actualCheckIn: values.actualCheckIn?.toISOString(),
        checkedInBy: values.checkedInBy || undefined,
        assignedRooms: values.assignedRooms?.filter(room => room?.roomNumber) || undefined,
      },
    };

    // Remove empty data object if no values
    if (!payload.data?.actualCheckIn && !payload.data?.checkedInBy && !payload.data?.assignedRooms?.length) {
      delete payload.data;
    }

    checkInMutation.mutate({ id: checkInBooking.id, payload });
  };

  const handleCheckOutSubmit = (values: {
    actualCheckOut: Dayjs;
    checkedOutBy: string;
  }) => {
    if (!checkOutBooking) return;

    const payload: CheckOutPayload = {
      data: {
        actualCheckOut: values.actualCheckOut?.toISOString(),
        checkedOutBy: values.checkedOutBy || undefined,
      },
    };

    // Remove empty data object if no values
    if (!payload.data?.actualCheckOut && !payload.data?.checkedOutBy) {
      delete payload.data;
    }

    checkOutMutation.mutate({ id: checkOutBooking.id, payload });
  };

  const handleCancelSubmit = (values: {
    cancellationReason: string;
    cancelledBy?: string;
    refundAmount?: string;
  }) => {
    if (!cancelBooking) return;

    const payload: CancelPayload = {
      data: {
        cancellationReason: values.cancellationReason,
        cancelledBy: values.cancelledBy || undefined,
        refundAmount: values.refundAmount || undefined,
      },
    };

    cancelMutation.mutate({ id: cancelBooking.id, payload });
  };

  const handlePaymentSubmit = (values: {
    paymentAmount: number;
    paymentType?: string;
    paymentMethod?: string;
    paymentStatus?: string;
    transactionID?: string;
    paymentGateway?: string;
    paymentDate?: Dayjs;
    notes?: string;
    totalAmount?: number;
    totalPaid?: number;
    totalRemaining?: number;
  }) => {
    if (!paymentBooking || !values.paymentAmount) return;

    const payload: PaymentCompletedPayload = {
      data: {
        paymentAmount: values.paymentAmount,
        paymentType: values.paymentType as PaymentCompletedPayload['data']['paymentType'],
        paymentMethod: values.paymentMethod as PaymentCompletedPayload['data']['paymentMethod'],
        paymentStatus: (values.paymentStatus as PaymentCompletedPayload['data']['paymentStatus']) || 'completed',
        transactionID: values.transactionID || undefined,
        paymentGateway: values.paymentGateway || undefined,
        paymentDate: values.paymentDate?.toISOString() || undefined,
        notes: values.notes || undefined,
        billSummary: (values.totalAmount || values.totalPaid || values.totalRemaining) ? {
          totalAmount: values.totalAmount || undefined,
          totalPaid: values.totalPaid || undefined,
          totalRemaining: values.totalRemaining || undefined,
        } : undefined,
      },
    };

    paymentMutation.mutate({ id: paymentBooking.id, payload });
  };

  const columns: ColumnsType<Booking> = [
    {
      title: t('bookings.reference'),
      dataIndex: 'bookingReference',
      key: 'bookingReference',
      width: 150,
    },
    {
      title: t('bookings.checkIn'),
      dataIndex: 'checkInDate',
      key: 'checkInDate',
      render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
    },
    {
      title: t('bookings.checkOut'),
      dataIndex: 'checkOutDate',
      key: 'checkOutDate',
      render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
    },
    {
      title: t('bookings.nights'),
      dataIndex: 'numNights',
      key: 'numNights',
      width: 80,
    },
    {
      title: t('common.status'),
      dataIndex: 'bookingStatus',
      key: 'bookingStatus',
      render: (status: string) => <StatusBadge status={status} type="booking" />,
    },
    {
      title: t('bookings.paymentStatus'),
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      render: (status: string) => <StatusBadge status={status} type="payment" />,
    },
    {
      title: t('bookings.channel'),
      dataIndex: 'channelSource',
      key: 'channelSource',
      width: 180,
      render: (channel: string | null, record: Booking) => {
        // Map channel codes to display names and colors
        const channelConfig: Record<string, { label: string; color: string }> = {
          'direct': { label: 'Direct', color: 'blue' },
          'website': { label: 'Website', color: 'cyan' },
          'chatbot': { label: 'Chatbot', color: 'cyan' },
          'zalo': { label: 'Zalo', color: 'blue' },
          'zalo_oa': { label: 'Zalo OA', color: 'blue' },
          'oa': { label: 'OA', color: 'processing' },
          'facebook': { label: 'Facebook', color: 'geekblue' },
          'messenger': { label: 'Messenger', color: 'geekblue' },
          'booking.com': { label: 'Booking.com', color: 'blue' },
          'agoda': { label: 'Agoda', color: 'red' },
          'expedia': { label: 'Expedia', color: 'gold' },
          'traveloka': { label: 'Traveloka', color: 'cyan' },
          'airbnb': { label: 'Airbnb', color: 'volcano' },
          'phone': { label: 'Phone', color: 'green' },
          'walkin': { label: 'Walk-in', color: 'purple' },
          'walk-in': { label: 'Walk-in', color: 'purple' },
          'ota': { label: 'OTA', color: 'orange' },
          'viber': { label: 'Viber', color: 'purple' },
          'whatsapp': { label: 'WhatsApp', color: 'green' },
          'telegram': { label: 'Telegram', color: 'cyan' },
          'email': { label: 'Email', color: 'gold' },
        };

        // Get channelName from record for detailed display
        const channelName = record.channelName;

        // If no channel info at all, show dash
        if (!channel && !channelName) return '-';

        // Get config based on channelSource
        const config = channel
          ? (channelConfig[channel.toLowerCase()] || { label: channel, color: 'default' })
          : { label: 'Unknown', color: 'default' };

        // Display: channelSource tag + channelName (if different and exists)
        return (
          <Space direction="vertical" size={0}>
            <Tag color={config.color}>{config.label}</Tag>
            {channelName && channelName !== channel && (
              <span style={{ fontSize: '11px', color: '#666' }}>{channelName}</span>
            )}
          </Space>
        );
      },
    },
    {
      title: t('bookings.totalAmount'),
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (amount: string | null | undefined, record) => {
        const value = amount ? parseFloat(amount) : 0;
        return `${(isNaN(value) ? 0 : value).toLocaleString()} ${record.currency || 'VND'}`;
      },
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => setSelectedBooking(record)}
          />
          {hasPermission('bookings.check_in') && canEdit && record.bookingStatus === 'confirmed' && (
            <Button
              type="text"
              icon={<LoginOutlined />}
              onClick={() => handleAction('checkin', record)}
            >
              {t('bookings.checkInAction')}
            </Button>
          )}
          {hasPermission('bookings.check_out') && canEdit && record.bookingStatus === 'checked_in' && (
            <Button
              type="text"
              icon={<LogoutOutlined />}
              onClick={() => handleAction('checkout', record)}
            >
              {t('bookings.checkOutAction')}
            </Button>
          )}
          {hasPermission('bookings.update') && canEdit && ['pending', 'confirmed', 'checked_in'].includes(record.bookingStatus) && record.paymentStatus !== 'paid' && (
            <Button
              type="text"
              icon={<DollarOutlined />}
              onClick={() => handleAction('payment', record)}
              style={{ color: '#52c41a' }}
            >
              {t('bookings.paymentAction')}
            </Button>
          )}
          {hasPermission('bookings.cancel') && canEdit && ['pending', 'confirmed', 'checked_in'].includes(record.bookingStatus) && (
            <Button
              type="text"
              danger
              icon={<StopOutlined />}
              onClick={() => handleAction('cancel', record)}
            >
              {t('bookings.cancelBooking')}
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const bookings = data?.data.items || [];

  return (
    <>
      <PageHeader
        title={t('bookings.title')}
        subtitle={`${t('bookings.subtitle')} (${data?.data.total || 0})`}
        extra={
          <Space>
            {/* SSE Connection Status Indicator */}
            <Tooltip title={isConnected ? t('bookings.sseConnected') : t('bookings.sseDisconnected')}>
              <Badge
                status={isConnected ? 'success' : 'error'}
                text={
                  <span style={{ cursor: 'pointer' }} onClick={reconnect}>
                    {isConnected ? (
                      <><WifiOutlined style={{ color: '#52c41a' }} /> {t('bookings.realtime')}</>
                    ) : (
                      <><DisconnectOutlined style={{ color: '#ff4d4f' }} /> {t('bookings.offline')}</>
                    )}
                  </span>
                }
              />
            </Tooltip>
            <Segmented
              value={viewMode}
              onChange={(value) => setViewMode(value as ViewMode)}
              options={[
                { value: 'table', icon: <UnorderedListOutlined />, label: t('bookings.tableView') },
                { value: 'timeline', icon: <CalendarOutlined />, label: t('bookings.timelineView') },
              ]}
            />
          </Space>
        }
      />

      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder={t('bookings.searchPlaceholder')}
            style={{ width: 200 }}
            onChange={(e) => setFilters(f => ({ ...f, search: e.target.value }))}
          />
          <Select
            placeholder={t('bookings.filterByStatus')}
            style={{ width: 150 }}
            allowClear
            onChange={(value) => setFilters(f => ({ ...f, bookingStatus: value }))}
            options={[
              { value: 'pending', label: t('status.booking.pending') },
              { value: 'confirmed', label: t('status.booking.confirmed') },
              { value: 'checked_in', label: t('status.booking.checked_in') },
              { value: 'checked_out', label: t('status.booking.checked_out') },
              { value: 'cancelled', label: t('status.booking.cancelled') },
            ]}
          />
          <Select
            placeholder={t('bookings.filterByPayment')}
            style={{ width: 150 }}
            allowClear
            onChange={(value) => setFilters(f => ({ ...f, paymentStatus: value }))}
            options={[
              { value: 'awaiting', label: t('status.payment.awaiting') },
              { value: 'partial', label: t('status.payment.partial') },
              { value: 'paid', label: t('status.payment.paid') },
              { value: 'refunded', label: t('status.payment.refunded') },
            ]}
          />
          <Select
            placeholder={t('bookings.filterBySync')}
            style={{ width: 150 }}
            allowClear
            onChange={(value) => setFilters(f => ({ ...f, syncStatus: value }))}
            options={[
              { value: 'synced', label: t('status.sync.synced') },
              { value: 'pending_check', label: t('status.sync.pending_check') },
              { value: 'null', label: t('status.sync.from_chatbot') },
            ]}
          />
          <RangePicker
            placeholder={[t('bookings.checkInFrom'), t('bookings.checkInTo')]}
            onChange={(dates) => {
              setFilters(f => ({
                ...f,
                checkInDateFrom: dates?.[0]?.format('YYYY-MM-DD'),
                checkInDateTo: dates?.[1]?.format('YYYY-MM-DD'),
              }));
            }}
          />
        </Space>
      </Card>

      {/* Tabs for Active / Deleted Bookings */}
      <Tabs
        activeKey={activeBookingTab}
        onChange={(key) => setActiveBookingTab(key as BookingTab)}
        style={{ marginBottom: 16 }}
        items={[
          {
            key: 'active',
            label: (
              <span>
                <UnorderedListOutlined /> {t('bookings.activeBookings')} ({data?.data.total || 0})
              </span>
            ),
          },
          {
            key: 'deleted',
            label: (
              <span>
                <DeleteOutlined /> {t('bookings.deletedBookings')} ({deletedData?.data.total || 0})
              </span>
            ),
          },
        ]}
      />

      {activeBookingTab === 'active' ? (
        // Active Bookings Tab
        viewMode === 'table' ? (
          <Table
            columns={columns}
            dataSource={bookings}
            rowKey="id"
            loading={isLoading}
            pagination={{
              total: data?.data.total,
              pageSize: data?.data.limit,
              current: data?.data.page,
              onChange: (page, pageSize) => setFilters(f => ({ ...f, page, limit: pageSize })),
            }}
          />
        ) : (
          <Card>
            {selectedHotelId ? (
              <RoomTimeline
                hotelId={selectedHotelId}
                startDate={timelineStartDate}
                onDateChange={setTimelineStartDate}
                onViewBooking={async (bookingId) => {
                  // Fetch full booking details when clicking on timeline
                  try {
                    const response = await bookingsApi.get(bookingId);
                    setSelectedBooking(response.data);
                  } catch (error) {
                    message.error(t('bookings.loadError'));
                  }
                }}
              />
            ) : (
              <Empty description={t('bookings.selectHotelForTimeline')} />
            )}
          </Card>
        )
      ) : (
        // Deleted Bookings Tab
        <Card>
          <div style={{ marginBottom: 16 }}>
            <Space wrap>
              <Input
                placeholder={t('bookings.searchPlaceholder')}
                style={{ width: 200 }}
                onChange={(e) => setDeletedFilters(f => ({ ...f, search: e.target.value }))}
              />
              <Select
                placeholder={t('bookings.filterByStatus')}
                style={{ width: 150 }}
                allowClear
                onChange={(value) => setDeletedFilters(f => ({ ...f, bookingStatus: value }))}
                options={[
                  { value: 'pending', label: t('status.booking.pending') },
                  { value: 'confirmed', label: t('status.booking.confirmed') },
                  { value: 'checked_in', label: t('status.booking.checked_in') },
                  { value: 'checked_out', label: t('status.booking.checked_out') },
                  { value: 'cancelled', label: t('status.booking.cancelled') },
                ]}
              />
            </Space>
          </div>
          <Table
            columns={[
              {
                title: t('bookings.reference'),
                dataIndex: 'bookingReference',
                key: 'bookingReference',
                width: 150,
              },
              {
                title: t('bookings.checkIn'),
                dataIndex: 'checkInDate',
                key: 'checkInDate',
                render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
              },
              {
                title: t('bookings.checkOut'),
                dataIndex: 'checkOutDate',
                key: 'checkOutDate',
                render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
              },
              {
                title: t('common.status'),
                dataIndex: 'bookingStatus',
                key: 'bookingStatus',
                render: (status: string) => <StatusBadge status={status} type="booking" />,
              },
              {
                title: t('bookings.syncStatus'),
                dataIndex: 'syncStatus',
                key: 'syncStatus',
                render: (status: string | null) => {
                  const display = getSyncStatusDisplay(status);
                  return <Tag color={display.color}>{display.label}</Tag>;
                },
              },
              {
                title: t('bookings.totalAmount'),
                dataIndex: 'totalAmount',
                key: 'totalAmount',
                render: (amount: string, record: Booking) => `${parseFloat(amount).toLocaleString()} ${record.currency}`,
              },
              {
                title: t('common.actions'),
                key: 'actions',
                width: 180,
                render: (_: unknown, record: Booking) => (
                  <Space>
                    <Button
                      type="text"
                      icon={<EyeOutlined />}
                      onClick={() => setSelectedBooking(record)}
                    />
                    {hasPermission('bookings.edit') && canEdit && (
                      <Button
                        type="primary"
                        icon={<UndoOutlined />}
                        onClick={() => {
                          Modal.confirm({
                            title: t('bookings.restore'),
                            content: t('bookings.restoreConfirm', { reference: record.bookingReference }),
                            okText: t('bookings.restore'),
                            cancelText: t('common.cancel'),
                            onOk: () => restoreMutation.mutate(record.id),
                          });
                        }}
                        loading={restoreMutation.isPending}
                      >
                        {t('bookings.restore')}
                      </Button>
                    )}
                  </Space>
                ),
              },
            ]}
            dataSource={deletedData?.data.items || []}
            rowKey="id"
            loading={deletedLoading}
            pagination={{
              total: deletedData?.data.total,
              pageSize: deletedData?.data.limit,
              current: deletedData?.data.page,
              onChange: (page, pageSize) => setDeletedFilters(f => ({ ...f, page, limit: pageSize })),
            }}
          />
        </Card>
      )}

      {/* Booking Detail Modal */}
      <Modal
        title={`${t('bookings.bookingDetails')} ${selectedBooking?.bookingReference}`}
        open={!!selectedBooking}
        onCancel={() => setSelectedBooking(null)}
        footer={null}
        width={800}
      >
        {selectedBooking && (
          <Tabs
            items={[
              {
                key: 'overview',
                label: t('bookings.overview'),
                children: (
                  <>
                    {/* Customer Information */}
                    <BookingCustomerInfo customer={selectedBooking.customer} />

                    <Descriptions column={2} bordered>
                      <Descriptions.Item label={t('bookings.reference')}>{selectedBooking.bookingReference}</Descriptions.Item>
                      <Descriptions.Item label={t('common.status')}>
                        <StatusBadge status={selectedBooking.bookingStatus} type="booking" />
                      </Descriptions.Item>
                      <Descriptions.Item label={t('bookings.checkIn')}>{dayjs(selectedBooking.checkInDate).format('DD/MM/YYYY')}</Descriptions.Item>
                      <Descriptions.Item label={t('bookings.checkOut')}>{dayjs(selectedBooking.checkOutDate).format('DD/MM/YYYY')}</Descriptions.Item>
                      <Descriptions.Item label={t('bookings.nights')}>{selectedBooking.numNights}</Descriptions.Item>
                      <Descriptions.Item label={t('bookings.rooms')}>{selectedBooking.numRooms}</Descriptions.Item>
                      <Descriptions.Item label={t('bookings.adults')}>{selectedBooking.numAdults}</Descriptions.Item>
                      <Descriptions.Item label={t('bookings.children')}>{selectedBooking.numChildren}</Descriptions.Item>
                      <Descriptions.Item label={t('bookings.channel')}>
                        {selectedBooking.channelSource || '-'}
                        {selectedBooking.channelName && selectedBooking.channelName !== selectedBooking.channelSource && (
                          <span style={{ marginLeft: 8, color: '#666' }}>({selectedBooking.channelName})</span>
                        )}
                      </Descriptions.Item>
                      <Descriptions.Item label={t('bookings.specialRequests')} span={2}>{selectedBooking.specialRequests || '-'}</Descriptions.Item>
                    </Descriptions>

                    {/* Payment Information - với chi tiết số lượng rooms/services */}
                    <BookingPaymentOverview booking={selectedBooking} />
                  </>
                ),
              },
              {
                key: 'rooms',
                label: (
                  <span>
                    <HomeOutlined /> {t('bookings.roomInfo')}
                  </span>
                ),
                children: <BookingRoomsTab bookingId={selectedBooking.id} currency={selectedBooking.currency} />,
              },
              {
                key: 'services',
                label: (
                  <span>
                    <ShoppingCartOutlined /> {t('bookings.servicesInfo')}
                  </span>
                ),
                children: (
                  <BookingServicesTab
                    bookingId={selectedBooking.id}
                    currency={selectedBooking.currency}
                    hotelId={selectedHotelId ?? undefined}
                    canEdit={canEdit && hasPermission('bookings.update')}
                  />
                ),
              },
              {
                key: 'payments',
                label: (
                  <span>
                    <DollarOutlined /> {t('bookings.paymentsHistory')}
                  </span>
                ),
                children: <BookingPaymentsTab bookingId={selectedBooking.id} currency={selectedBooking.currency} />,
              },
              {
                key: 'faceUploads',
                label: (
                  <span>
                    <CameraOutlined /> {t('faceUploads.title')}
                  </span>
                ),
                children: <BookingFaceUploadsTab bookingReference={selectedBooking.bookingReference} />,
              },
              {
                key: 'raw',
                label: t('bookings.rawJson'),
                children: (
                  <pre style={{ background: '#f5f5f5', padding: 16, borderRadius: 8, overflow: 'auto', maxHeight: 400 }}>
                    {JSON.stringify(selectedBooking, null, 2)}
                  </pre>
                ),
              },
            ]}
          />
        )}
      </Modal>

      {/* Cancel Modal */}
      <Modal
        title={t('bookings.cancelDialog.title', { reference: cancelBooking?.bookingReference })}
        open={cancelModalOpen}
        onCancel={() => {
          setCancelModalOpen(false);
          setCancelBooking(null);
          cancelForm.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={cancelForm}
          layout="vertical"
          onFinish={handleCancelSubmit}
          initialValues={{
            cancellationReason: '',
            cancelledBy: user?.email || '',
            refundAmount: '',
          }}
        >
          <Form.Item
            name="cancellationReason"
            label={t('bookings.cancelDialog.cancellationReason')}
            rules={[{ required: true, message: t('bookings.cancelDialog.cancellationReasonRequired') }]}
          >
            <TextArea rows={3} placeholder={t('bookings.cancelDialog.cancellationReasonPlaceholder')} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="cancelledBy"
                label={t('bookings.cancelDialog.cancelledBy')}
              >
                <Input placeholder={user?.email || ''} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="refundAmount"
                label={t('bookings.cancelDialog.refundAmount')}
              >
                <Input placeholder={t('bookings.cancelDialog.refundAmountPlaceholder')} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button
                onClick={() => {
                  setCancelModalOpen(false);
                  setCancelBooking(null);
                  cancelForm.resetFields();
                }}
              >
                {t('common.cancel')}
              </Button>
              <Button
                type="primary"
                danger
                htmlType="submit"
                loading={cancelMutation.isPending}
                icon={<StopOutlined />}
              >
                {t('bookings.cancelDialog.confirmCancel')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Check-in Modal */}
      <Modal
        title={t('bookings.checkInDialog.title', { reference: checkInBooking?.bookingReference })}
        open={checkInModalOpen}
        onCancel={() => {
          setCheckInModalOpen(false);
          setCheckInBooking(null);
          checkInForm.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={checkInForm}
          layout="vertical"
          onFinish={handleCheckInSubmit}
          initialValues={{
            actualCheckIn: dayjs(),
            checkedInBy: user?.email || '',
            assignedRooms: [],
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="actualCheckIn"
                label={t('bookings.checkInDialog.actualCheckIn')}
              >
                <DatePicker
                  showTime
                  format="DD/MM/YYYY HH:mm"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="checkedInBy"
                label={t('bookings.checkInDialog.checkedInBy')}
              >
                <Input placeholder={user?.email || ''} />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left" style={{ fontSize: 14 }}>
            {t('bookings.checkInDialog.assignedRooms')}
          </Divider>

          <Form.List name="assignedRooms">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Row gutter={16} key={key} align="middle">
                    <Col span={10}>
                      <Form.Item
                        {...restField}
                        name={[name, 'roomNumber']}
                        rules={[{ required: true, message: t('bookings.checkInDialog.roomNumberRequired') }]}
                        style={{ marginBottom: 8 }}
                      >
                        <Input placeholder={t('bookings.checkInDialog.roomNumber')} />
                      </Form.Item>
                    </Col>
                    <Col span={10}>
                      <Form.Item
                        {...restField}
                        name={[name, 'roomType']}
                        style={{ marginBottom: 8 }}
                      >
                        <Input placeholder={t('bookings.checkInDialog.roomType')} />
                      </Form.Item>
                    </Col>
                    <Col span={4}>
                      <Button
                        type="text"
                        danger
                        icon={<MinusCircleOutlined />}
                        onClick={() => remove(name)}
                        style={{ marginBottom: 8 }}
                      />
                    </Col>
                  </Row>
                ))}
                <Form.Item>
                  <Button
                    type="dashed"
                    onClick={() => add()}
                    block
                    icon={<PlusOutlined />}
                  >
                    {t('bookings.checkInDialog.addRoom')}
                  </Button>
                </Form.Item>
              </>
            )}
          </Form.List>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right', marginTop: 16 }}>
            <Space>
              <Button
                onClick={() => {
                  setCheckInModalOpen(false);
                  setCheckInBooking(null);
                  checkInForm.resetFields();
                }}
              >
                {t('common.cancel')}
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={checkInMutation.isPending}
                icon={<LoginOutlined />}
              >
                {t('bookings.checkInDialog.confirmCheckIn')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Check-out Modal */}
      <Modal
        title={t('bookings.checkOutDialog.title', { reference: checkOutBooking?.bookingReference })}
        open={checkOutModalOpen}
        onCancel={() => {
          setCheckOutModalOpen(false);
          setCheckOutBooking(null);
          checkOutForm.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={checkOutForm}
          layout="vertical"
          onFinish={handleCheckOutSubmit}
          initialValues={{
            actualCheckOut: dayjs(),
            checkedOutBy: user?.email || '',
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="actualCheckOut"
                label={t('bookings.checkOutDialog.actualCheckOut')}
              >
                <DatePicker
                  showTime
                  format="DD/MM/YYYY HH:mm"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="checkedOutBy"
                label={t('bookings.checkOutDialog.checkedOutBy')}
              >
                <Input placeholder={user?.email || ''} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right', marginTop: 16 }}>
            <Space>
              <Button
                onClick={() => {
                  setCheckOutModalOpen(false);
                  setCheckOutBooking(null);
                  checkOutForm.resetFields();
                }}
              >
                {t('common.cancel')}
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={checkOutMutation.isPending}
                icon={<LogoutOutlined />}
              >
                {t('bookings.checkOutDialog.confirmCheckOut')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Payment Modal */}
      <Modal
        title={t('bookings.paymentDialog.title', { reference: paymentBooking?.bookingReference })}
        open={paymentModalOpen}
        onCancel={() => {
          setPaymentModalOpen(false);
          setPaymentBooking(null);
          paymentForm.resetFields();
        }}
        footer={null}
        width={700}
      >
        <Form
          form={paymentForm}
          layout="vertical"
          onFinish={handlePaymentSubmit}
          initialValues={{
            paymentStatus: 'completed',
          }}
        >
          {/* Row 1: Payment Amount + Payment Type */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="paymentAmount"
                label={t('bookings.paymentDialog.paymentAmount')}
                rules={[{ required: true, message: t('bookings.paymentDialog.paymentAmountRequired') }]}
              >
                <Input
                  type="number"
                  placeholder={t('bookings.paymentDialog.paymentAmountPlaceholder')}
                  suffix="VND"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="paymentType"
                label={t('bookings.paymentDialog.paymentType')}
              >
                <Select
                  placeholder={t('bookings.paymentDialog.paymentTypePlaceholder')}
                  allowClear
                  options={[
                    { value: 'deposit', label: t('bookings.paymentTypes.deposit') },
                    { value: 'final', label: t('bookings.paymentTypes.final') },
                    { value: 'payment', label: t('bookings.paymentTypes.payment') },
                    { value: 'refund', label: t('bookings.paymentTypes.refund') },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* Row 2: Payment Method + Payment Status */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="paymentMethod"
                label={t('bookings.paymentDialog.paymentMethod')}
              >
                <Select
                  placeholder={t('bookings.paymentDialog.paymentMethodPlaceholder')}
                  allowClear
                  options={[
                    { value: 'CASH', label: t('bookings.paymentMethods.CASH') },
                    { value: 'BANK_TRANSFER', label: t('bookings.paymentMethods.BANK_TRANSFER') },
                    { value: 'CREDIT_CARD', label: t('bookings.paymentMethods.CREDIT_CARD') },
                    { value: 'VNPAY', label: t('bookings.paymentMethods.VNPAY') },
                    { value: 'MOMO', label: t('bookings.paymentMethods.MOMO') },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="paymentStatus"
                label={t('bookings.paymentDialog.paymentStatus')}
              >
                <Select
                  placeholder={t('bookings.paymentDialog.paymentStatusPlaceholder')}
                  options={[
                    { value: 'completed', label: t('bookings.paymentStatuses.completed') },
                    { value: 'pending', label: t('bookings.paymentStatuses.pending') },
                    { value: 'failed', label: t('bookings.paymentStatuses.failed') },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* Row 3: Transaction ID + Payment Gateway */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="transactionID"
                label={t('bookings.paymentDialog.transactionID')}
              >
                <Input placeholder={t('bookings.paymentDialog.transactionIDPlaceholder')} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="paymentGateway"
                label={t('bookings.paymentDialog.paymentGateway')}
              >
                <Input placeholder={t('bookings.paymentDialog.paymentGatewayPlaceholder')} />
              </Form.Item>
            </Col>
          </Row>

          {/* Row 4: Payment Date + Notes */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="paymentDate"
                label={t('bookings.paymentDialog.paymentDate')}
              >
                <DatePicker
                  showTime
                  format="DD/MM/YYYY HH:mm"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="notes"
                label={t('bookings.paymentDialog.notes')}
              >
                <Input placeholder={t('bookings.paymentDialog.notesPlaceholder')} />
              </Form.Item>
            </Col>
          </Row>

          {/* Bill Summary Section */}
          <Divider orientation="left" style={{ fontSize: 14 }}>
            {t('bookings.paymentDialog.billSummary')}
          </Divider>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="totalAmount"
                label={t('bookings.paymentDialog.totalAmount')}
              >
                <Input type="number" suffix="VND" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="totalPaid"
                label={t('bookings.paymentDialog.totalPaid')}
              >
                <Input type="number" suffix="VND" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="totalRemaining"
                label={t('bookings.paymentDialog.totalRemaining')}
              >
                <Input type="number" suffix="VND" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right', marginTop: 16 }}>
            <Space>
              <Button
                onClick={() => {
                  setPaymentModalOpen(false);
                  setPaymentBooking(null);
                  paymentForm.resetFields();
                }}
              >
                {t('common.cancel')}
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={paymentMutation.isPending}
                icon={<DollarOutlined />}
                style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
              >
                {t('bookings.paymentDialog.confirmPayment')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default BookingsPage;
