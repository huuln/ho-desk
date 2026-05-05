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
  Rate,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  SearchOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  GlobalOutlined,
  LinkOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { recommendationsApi } from '../api';
import { Recommendation } from '../types';
import { useHotel } from '../contexts/HotelContext';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader, EmptyState } from '../components/common';

const { Text } = Typography;
const { TextArea } = Input;

const CATEGORY_OPTIONS = [
  'restaurant',
  'cafe',
  'bar',
  'spa',
  'shopping',
  'attraction',
  'transport',
  'other',
];

const PRICE_RANGE_OPTIONS = ['$', '$$', '$$$', '$$$$'];

const RecommendationsPage: React.FC = () => {
  const { t } = useTranslation();
  const { selectedHotelId } = useHotel();
  const { hasPermission, canEditHotel, canDeleteHotel } = useAuth();

  const canEdit = canEditHotel(selectedHotelId);
  const canDelete = canDeleteHotel(selectedHotelId);
  const queryClient = useQueryClient();
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Recommendation | null>(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20 });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['recommendations', selectedHotelId, pagination, searchText, categoryFilter],
    queryFn: () =>
      recommendationsApi.list({
        hotelId: selectedHotelId || undefined,
        page: pagination.current,
        limit: pagination.pageSize,
        search: searchText || undefined,
        category: categoryFilter,
      }),
    enabled: !!selectedHotelId,
  });

  const createMutation = useMutation({
    mutationFn: (values: Partial<Recommendation>) =>
      recommendationsApi.create({ ...values, ebotHotelId: selectedHotelId! }),
    onSuccess: () => {
      message.success(t('recommendations.createSuccess'));
      setIsModalOpen(false);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || t('recommendations.createError'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Recommendation> }) =>
      recommendationsApi.update(id, data),
    onSuccess: () => {
      message.success(t('recommendations.updateSuccess'));
      setIsModalOpen(false);
      setEditingRecord(null);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || t('recommendations.updateError'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: recommendationsApi.delete,
    onSuccess: () => {
      message.success(t('recommendations.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || t('recommendations.deleteError'));
    },
  });

  const handleCreate = () => {
    setEditingRecord(null);
    form.resetFields();
    form.setFieldsValue({ isActive: true, displayOrder: 0 });
    setIsModalOpen(true);
  };

  const handleEdit = (record: Recommendation) => {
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

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      restaurant: 'orange',
      cafe: 'brown',
      bar: 'purple',
      spa: 'cyan',
      shopping: 'magenta',
      attraction: 'blue',
      transport: 'green',
      other: 'default',
    };
    return colors[category] || 'default';
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: t('recommendations.name'),
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Recommendation) => (
        <Space direction="vertical" size={0}>
          <Text strong>{text}</Text>
          {record.address && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              <EnvironmentOutlined /> {record.address}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: t('recommendations.category'),
      dataIndex: 'category',
      key: 'category',
      width: 130,
      render: (category: string) => (
        <Tag color={getCategoryColor(category)}>
          {t(`recommendations.categories.${category}`, category)}
        </Tag>
      ),
    },
    {
      title: t('recommendations.rating'),
      dataIndex: 'rating',
      key: 'rating',
      width: 120,
      render: (rating: number | null) =>
        rating ? <Rate disabled defaultValue={rating} allowHalf style={{ fontSize: 14 }} /> : '-',
    },
    {
      title: t('recommendations.priceRange'),
      dataIndex: 'priceRange',
      key: 'priceRange',
      width: 100,
      render: (price: string | null) => price || '-',
    },
    {
      title: t('recommendations.distanceKm'),
      dataIndex: 'distanceKm',
      key: 'distanceKm',
      width: 100,
      render: (dist: number | null) => (dist !== null ? `${dist} km` : '-'),
    },
    {
      title: t('common.status'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive: boolean) =>
        isActive ? (
          <Tag color="success">{t('common.active')}</Tag>
        ) : (
          <Tag color="default">{t('common.inactive')}</Tag>
        ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 120,
      render: (_: any, record: Recommendation) => (
        <Space>
          {hasPermission('faqs.update') && canEdit && (
            <Tooltip title={t('common.edit')}>
              <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
            </Tooltip>
          )}
          {hasPermission('faqs.delete') && canDelete && (
            <Popconfirm
              title={t('recommendations.deleteConfirm')}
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
          title={t('recommendations.selectHotelFirst')}
          description={t('recommendations.selectHotelFirstDesc')}
        />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <PageHeader
        title={t('recommendations.title')}
        subtitle={t('recommendations.subtitle')}
      />

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col flex="auto">
            <Space>
              <Input
                placeholder={t('recommendations.searchPlaceholder')}
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ width: 300 }}
                allowClear
              />
              <Select
                placeholder={t('recommendations.category')}
                value={categoryFilter}
                onChange={setCategoryFilter}
                allowClear
                style={{ width: 160 }}
                options={CATEGORY_OPTIONS.map((c) => ({
                  value: c,
                  label: t(`recommendations.categories.${c}`, c),
                }))}
              />
            </Space>
          </Col>
          <Col>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
                {t('common.refresh')}
              </Button>
              {hasPermission('faqs.create') && canEdit && (
                <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
                  {t('recommendations.addRecommendation')}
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
          scroll={{ x: 1000 }}
        />
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={editingRecord ? t('recommendations.editRecommendation') : t('recommendations.addRecommendation')}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setEditingRecord(null);
          form.resetFields();
        }}
        footer={null}
        width={700}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label={t('recommendations.name')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <Input placeholder="VD: Nhà hàng Hải Sản Biển Đông" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="category"
                label={t('recommendations.category')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <Select
                  placeholder={t('common.select')}
                  options={CATEGORY_OPTIONS.map((c) => ({
                    value: c,
                    label: t(`recommendations.categories.${c}`, c),
                  }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label={t('common.description')}>
            <TextArea rows={3} placeholder="Mô tả về địa điểm..." />
          </Form.Item>

          <Row gutter={16}>
            <Col span={16}>
              <Form.Item name="address" label={t('recommendations.address')}>
                <Input prefix={<EnvironmentOutlined />} placeholder="VD: 123 Nguyễn Huệ, Q.1" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="distanceKm" label={t('recommendations.distanceKm')}>
                <InputNumber min={0} step={0.1} style={{ width: '100%' }} placeholder="0.5" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="rating" label={t('recommendations.rating')}>
                <InputNumber min={0} max={5} step={0.1} style={{ width: '100%' }} placeholder="4.5" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="priceRange" label={t('recommendations.priceRange')}>
                <Select
                  placeholder={t('common.select')}
                  allowClear
                  options={PRICE_RANGE_OPTIONS.map((p) => ({ value: p, label: p }))}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="openingHours" label={t('recommendations.openingHours')}>
                <Input placeholder="VD: 08:00 - 22:00" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="phone" label={t('recommendations.phone')}>
                <Input prefix={<PhoneOutlined />} placeholder="VD: 028 1234 5678" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="website" label={t('recommendations.website')}>
                <Input prefix={<GlobalOutlined />} placeholder="https://..." />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="googleMapsUrl" label={t('recommendations.googleMapsUrl')}>
            <Input prefix={<LinkOutlined />} placeholder="https://maps.google.com/..." />
          </Form.Item>

          <Form.Item name="imageUrl" label={t('recommendations.imageUrl')}>
            <Input placeholder="https://example.com/image.jpg" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="displayOrder" label={t('recommendations.displayOrder')}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="isActive" label={t('common.status')} valuePropName="checked">
                <Switch
                  checkedChildren={t('common.active')}
                  unCheckedChildren={t('common.inactive')}
                />
              </Form.Item>
            </Col>
          </Row>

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

export default RecommendationsPage;
