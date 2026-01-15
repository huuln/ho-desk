import React, { useState } from 'react';
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  message,
  Popconfirm,
  Tag,
  Typography,
  Card,
  Row,
  Col,
  Tooltip,
  Switch,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  SearchOutlined,
  HomeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { servicesApi } from '../api';
import { Service } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader, EmptyState } from '../components/common';

const { Text } = Typography;
const { TextArea } = Input;

const ServicesPage: React.FC = () => {
  const { hasPermission, canEditHotel, canDeleteHotel } = useAuth();
  const { selectedHotelId, hotels } = useHotel();
  const { t } = useTranslation();

  // Check hotel-level permissions
  const canEdit = canEditHotel(selectedHotelId);
  const canDelete = canDeleteHotel(selectedHotelId);
  const queryClient = useQueryClient();
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Service | null>(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20 });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['services', selectedHotelId, pagination, searchText, categoryFilter],
    queryFn: () =>
      servicesApi.list({
        hotel_id: selectedHotelId || undefined,
        page: pagination.current,
        limit: pagination.pageSize,
        search: searchText || undefined,
        category: categoryFilter,
      }),
    enabled: !!selectedHotelId,
  });

  const createMutation = useMutation({
    mutationFn: servicesApi.create,
    onSuccess: () => {
      message.success(t('services.createSuccess'));
      setIsModalOpen(false);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || t('services.createError'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => servicesApi.update(id, data),
    onSuccess: () => {
      message.success(t('services.updateSuccess'));
      setIsModalOpen(false);
      setEditingRecord(null);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || t('services.updateError'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: servicesApi.delete,
    onSuccess: () => {
      message.success(t('services.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || t('services.deleteError'));
    },
  });

  const handleCreate = () => {
    setEditingRecord(null);
    form.resetFields();
    form.setFieldsValue({ ebotHotelId: selectedHotelId, isActive: true });
    setIsModalOpen(true);
  };

  const handleEdit = (record: Service) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    if (editingRecord) {
      updateMutation.mutate({ id: editingRecord.id, data: values });
    } else {
      createMutation.mutate(values);
    }
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  const getHotelName = (hotelId: number) => {
    const hotel = hotels.find((h) => h.id === hotelId);
    return hotel?.hotelName || `Hotel #${hotelId}`;
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      spa: 'purple',
      restaurant: 'orange',
      transport: 'blue',
      laundry: 'cyan',
      tour: 'green',
      other: 'default',
    };
    return colors[category] || 'default';
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      spa: t('services.categories.spa'),
      restaurant: t('services.categories.restaurant'),
      transport: t('services.categories.transport'),
      laundry: t('services.categories.laundry'),
      tour: t('services.categories.tour'),
      other: t('services.categories.other'),
    };
    return labels[category] || category;
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: t('services.serviceName'),
      dataIndex: 'serviceName',
      key: 'serviceName',
      render: (text: string, record: Service) => (
        <Space direction="vertical" size={0}>
          <Text strong>{text}</Text>
          {record.serviceCode && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.serviceCode}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: t('services.hotel'),
      dataIndex: 'ebotHotelId',
      key: 'ebotHotelId',
      render: (hotelId: number) => <Tag icon={<HomeOutlined />}>{getHotelName(hotelId)}</Tag>,
    },
    {
      title: t('services.category'),
      dataIndex: 'serviceCategory',
      key: 'serviceCategory',
      width: 130,
      render: (category: string) => (
        <Tag color={getCategoryColor(category || 'other')}>{getCategoryLabel(category || 'other')}</Tag>
      ),
    },
    {
      title: t('services.price'),
      dataIndex: 'basePrice',
      key: 'basePrice',
      width: 150,
      render: (price: string, record: Service) => (
        <Space direction="vertical" size={0}>
          <Text strong style={{ color: '#52c41a' }}>
            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
              parseFloat(price) || 0
            )}
          </Text>
          {record.unit && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              / {record.unit}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: t('services.description'),
      dataIndex: 'description',
      key: 'description',
      width: 250,
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <Text>{text || '-'}</Text>
        </Tooltip>
      ),
    },
    {
      title: t('common.status'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive: boolean) =>
        isActive ? (
          <Tag icon={<CheckCircleOutlined />} color="success">
            {t('services.active')}
          </Tag>
        ) : (
          <Tag icon={<CloseCircleOutlined />} color="default">
            {t('services.paused')}
          </Tag>
        ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 120,
      render: (_: any, record: Service) => (
        <Space>
          {hasPermission('services.update') && canEdit && (
            <Tooltip title={t('common.edit')}>
              <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
            </Tooltip>
          )}
          {hasPermission('services.delete') && canDelete && (
            <Popconfirm
              title={t('services.deleteService')}
              description={t('services.deleteConfirm')}
              onConfirm={() => handleDelete(record.id)}
              okText={t('common.delete')}
              cancelText={t('common.cancel')}
              okButtonProps={{ danger: true }}
            >
              <Tooltip title={t('common.delete')}>
                <Button type="text" danger icon={<DeleteOutlined />} />
              </Tooltip>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  if (!selectedHotelId) {
    return (
      <div style={{ padding: 24 }}>
        <EmptyState
          title={t('services.selectHotelFirst')}
          description={t('services.selectHotelFirstDesc')}
        />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <PageHeader
        title={t('services.title')}
        subtitle={t('services.subtitleExtended')}
      />

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col flex="auto">
            <Space>
              <Input
                placeholder={t('services.searchPlaceholder')}
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ width: 300 }}
                allowClear
              />
              <Select
                placeholder={t('services.category')}
                value={categoryFilter}
                onChange={setCategoryFilter}
                allowClear
                style={{ width: 150 }}
                options={[
                  { value: 'spa', label: t('services.categories.spa') },
                  { value: 'restaurant', label: t('services.categories.restaurant') },
                  { value: 'transport', label: t('services.categories.transport') },
                  { value: 'laundry', label: t('services.categories.laundry') },
                  { value: 'tour', label: t('services.categories.tour') },
                  { value: 'other', label: t('services.categories.other') },
                ]}
              />
            </Space>
          </Col>
          <Col>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
                {t('common.refresh')}
              </Button>
              {hasPermission('services.create') && canEdit && (
                <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
                  {t('services.addService')}
                </Button>
              )}
            </Space>
          </Col>
        </Row>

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
      </Card>

      <Modal
        title={editingRecord ? t('services.editService') : t('services.createService')}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setEditingRecord(null);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="serviceName"
                label={t('services.serviceName')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <Input placeholder="VD: Dịch vụ spa toàn thân" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="serviceCode" label={t('services.serviceCode')}>
                <Input placeholder="VD: SPA-001" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="ebotHotelId" label={t('services.hotel')} rules={[{ required: true, message: t('validation.required') }]}>
            <Select
              placeholder={t('common.select')}
              options={hotels.map((h) => ({ value: h.id, label: h.hotelName }))}
              disabled={!!editingRecord}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="serviceCategory"
                label={t('services.category')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <Select
                  placeholder={t('common.select')}
                  options={[
                    { value: 'spa', label: t('services.categories.spa') },
                    { value: 'restaurant', label: t('services.categories.restaurant') },
                    { value: 'transport', label: t('services.categories.transport') },
                    { value: 'laundry', label: t('services.categories.laundry') },
                    { value: 'tour', label: t('services.categories.tour') },
                    { value: 'other', label: t('services.categories.other') },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="unit" label={t('services.unit')}>
                <Select
                  placeholder={t('common.select')}
                  options={[
                    { value: 'lần', label: t('services.units.time') },
                    { value: 'giờ', label: t('services.units.hour') },
                    { value: 'ngày', label: t('services.units.day') },
                    { value: 'kg', label: t('services.units.kg') },
                    { value: 'bộ', label: t('services.units.set') },
                    { value: 'phần', label: t('services.units.portion') },
                    { value: 'người', label: t('services.units.person') },
                  ]}
                  allowClear
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="basePrice"
                label={t('services.priceVND')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => Number(value!.replace(/\$\s?|(,*)/g, '')) as 0}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="isActive" label={t('common.status')} valuePropName="checked">
                <Switch checkedChildren={t('services.active')} unCheckedChildren={t('services.paused')} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label={t('services.description')}>
            <TextArea rows={3} />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingRecord(null);
                  form.resetFields();
                }}
              >
                {t('common.cancel')}
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {editingRecord ? t('common.update') : t('common.create')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ServicesPage;
