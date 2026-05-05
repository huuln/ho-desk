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
  Image,
  Avatar,
  Spin,
  Empty,
  Badge,
  Drawer,
  Checkbox,
  Upload,
} from 'antd';
import type { UploadFile, UploadProps } from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  SearchOutlined,
  HomeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  PictureOutlined,
  StarFilled,
  StarOutlined,
  InboxOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { servicesApi, uploadApi } from '../api';
import { Service, ServiceImage } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader, EmptyState } from '../components/common';

const { Text } = Typography;
const { TextArea } = Input;
const { Dragger } = Upload;

// Placeholder image
const PLACEHOLDER_IMAGE = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA4MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iNjAiIGZpbGw9IiNGMEYwRjAiLz48cGF0aCBkPSJNMzIgMjRIMjhDMjYuODk1NCAyNCAyNiAyNC44OTU0IDI2IDI2VjM0QzI2IDM1LjEwNDYgMjYuODk1NCAzNiAyOCAzNkg1MkM1My4xMDQ2IDM2IDU0IDM1LjEwNDYgNTQgMzRWMjZDNTQgMjQuODk1NCA1My4xMDQ2IDI0IDUyIDI0SDQ4IiBzdHJva2U9IiNCRkJGQkYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGNpcmNsZSBjeD0iNDAiIGN5PSIyNCIgcj0iNCIgc3Ryb2tlPSIjQkZCRkJGIiBzdHJva2Utd2lkdGg9IjIiLz48L3N2Zz4=';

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

  // Image gallery state
  const [imageDrawerOpen, setImageDrawerOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [addImageModalOpen, setAddImageModalOpen] = useState(false);
  const [addImageForm] = Form.useForm();
  const [uploadFileList, setUploadFileList] = useState<UploadFile[]>([]);
  const [uploadedUrl, setUploadedUrl] = useState<string>('');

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

  // Query for service images
  const { data: imagesData, isLoading: imagesLoading, refetch: refetchImages } = useQuery({
    queryKey: ['serviceImages', selectedService?.id],
    queryFn: () => servicesApi.getImages(selectedService!.id),
    enabled: !!selectedService?.id,
  });

  // Add image mutation
  const addImageMutation = useMutation({
    mutationFn: ({ serviceId, data }: { serviceId: number; data: { url: string; title?: string; isPrimary?: boolean } }) =>
      servicesApi.addImage(serviceId, data),
    onSuccess: () => {
      message.success(t('services.addImageSuccess'));
      setAddImageModalOpen(false);
      addImageForm.resetFields();
      setUploadFileList([]);
      setUploadedUrl('');
      refetchImages();
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('services.addImageError'));
    },
  });

  // Set primary image mutation
  const setPrimaryMutation = useMutation({
    mutationFn: ({ serviceId, imageId }: { serviceId: number; imageId: number }) =>
      servicesApi.setPrimaryImage(serviceId, imageId),
    onSuccess: () => {
      message.success(t('services.setPrimarySuccess'));
      refetchImages();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('services.setPrimaryError'));
    },
  });

  // Delete image mutation
  const deleteImageMutation = useMutation({
    mutationFn: ({ serviceId, imageId }: { serviceId: number; imageId: number }) =>
      servicesApi.deleteImage(serviceId, imageId),
    onSuccess: () => {
      message.success(t('services.deleteImageSuccess'));
      refetchImages();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('services.deleteImageError'));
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

  // Image gallery handlers
  const handleOpenImageGallery = (record: Service) => {
    setSelectedService(record);
    setImageDrawerOpen(true);
  };

  const handleCloseImageGallery = () => {
    setImageDrawerOpen(false);
    setSelectedService(null);
  };

  const handleAddImage = (values: { title?: string; isPrimary?: boolean }) => {
    if (selectedService && uploadedUrl) {
      addImageMutation.mutate({
        serviceId: selectedService.id,
        data: { url: uploadedUrl, title: values.title, isPrimary: values.isPrimary },
      });
    } else {
      message.error(t('services.pleaseUploadImage'));
    }
  };

  // Handle file upload
  const handleUpload: UploadProps['customRequest'] = async (options) => {
    const { file, onSuccess, onError, onProgress } = options;
    try {
      onProgress?.({ percent: 30 });
      const response = await uploadApi.uploadImage(file as File);
      onProgress?.({ percent: 100 });
      // Store relative path: services/{serviceId}/{filename} (same pattern as face/CCCD)
      setUploadedUrl(`services/${selectedService?.id}/${response.data.filename}`);
      onSuccess?.(response.data);
      message.success(t('services.uploadSuccess'));
    } catch (error: any) {
      onError?.(error);
      message.error(t('services.uploadError') + ': ' + (error.message || ''));
    }
  };

  // Handle file list change
  const handleUploadChange: UploadProps['onChange'] = ({ fileList }) => {
    const latestFile = fileList.slice(-1);
    setUploadFileList(latestFile);
    if (latestFile.length === 0) {
      setUploadedUrl('');
    }
  };

  // Reset upload state when modal closes
  const handleCloseAddImageModal = () => {
    setAddImageModalOpen(false);
    addImageForm.resetFields();
    setUploadFileList([]);
    setUploadedUrl('');
  };

  const handleSetPrimary = (imageId: number) => {
    if (selectedService) {
      setPrimaryMutation.mutate({ serviceId: selectedService.id, imageId });
    }
  };

  const handleDeleteImage = (imageId: number) => {
    if (selectedService) {
      deleteImageMutation.mutate({ serviceId: selectedService.id, imageId });
    }
  };

  // Get primary image for a service
  const getPrimaryImage = (record: Service): string | null => {
    if (!record.images?.length) return null;
    const primary = record.images.find((img) => img.isPrimary) || record.images[0];
    return primary?.url || null;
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
      width: 60,
    },
    {
      title: '',
      key: 'image',
      width: 100,
      render: (_: unknown, record: Service) => {
        const imageUrl = getPrimaryImage(record);
        const imageCount = record.images?.length || 0;
        return (
          <Badge count={imageCount} size="small" offset={[-5, 5]}>
            <Avatar
              shape="square"
              size={60}
              src={imageUrl}
              icon={!imageUrl && <PictureOutlined />}
              style={{
                cursor: 'pointer',
                backgroundColor: imageUrl ? undefined : '#f0f0f0',
              }}
              onClick={() => handleOpenImageGallery(record)}
            />
          </Badge>
        );
      },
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
      width: 200,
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
      width: 150,
      render: (_: any, record: Service) => (
        <Space>
          <Tooltip title={t('services.manageImages')}>
            <Button
              type="text"
              icon={<PictureOutlined />}
              onClick={() => handleOpenImageGallery(record)}
            />
          </Tooltip>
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

      {/* Image Gallery Drawer */}
      <Drawer
        title={
          <Space>
            <PictureOutlined />
            <span>{t('services.imageGallery.title', { serviceName: selectedService?.serviceName })}</span>
          </Space>
        }
        placement="right"
        width={Math.min(600, window.innerWidth - 24)}
        open={imageDrawerOpen}
        onClose={handleCloseImageGallery}
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setAddImageModalOpen(true)}
          >
            {t('services.imageGallery.addImage')}
          </Button>
        }
      >
        {imagesLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin size="large" />
          </div>
        ) : !imagesData?.data?.length ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={t('services.imageGallery.noImages')}
          >
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setAddImageModalOpen(true)}
            >
              {t('services.imageGallery.addFirstImage')}
            </Button>
          </Empty>
        ) : (
          <Row gutter={[16, 16]}>
            {imagesData.data.map((img: ServiceImage) => (
              <Col xs={24} sm={12} key={img.id}>
                <Card
                  hoverable
                  cover={
                    <div style={{ position: 'relative' }}>
                      <Image
                        src={img.url}
                        alt={img.title || 'Service image'}
                        style={{ height: 150, objectFit: 'cover', width: '100%' }}
                        fallback={PLACEHOLDER_IMAGE}
                        preview={{
                          mask: t('services.imageGallery.viewImage'),
                        }}
                      />
                      {img.isPrimary && (
                        <Tag
                          icon={<StarFilled />}
                          color="gold"
                          style={{
                            position: 'absolute',
                            top: 8,
                            left: 8,
                          }}
                        >
                          {t('services.imageGallery.primaryImage')}
                        </Tag>
                      )}
                    </div>
                  }
                  styles={{ body: { padding: 12 } }}
                  actions={[
                    <Tooltip title={img.isPrimary ? t('services.imageGallery.alreadyPrimary') : t('services.imageGallery.setAsPrimary')} key="primary">
                      <Button
                        type="text"
                        size="small"
                        icon={img.isPrimary ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />}
                        onClick={() => !img.isPrimary && handleSetPrimary(img.id)}
                        disabled={img.isPrimary || setPrimaryMutation.isPending}
                      />
                    </Tooltip>,
                    <Popconfirm
                      key="delete"
                      title={t('services.imageGallery.confirmDelete')}
                      description={t('services.imageGallery.confirmDeleteDesc')}
                      onConfirm={() => handleDeleteImage(img.id)}
                      okText={t('common.delete')}
                      cancelText={t('common.cancel')}
                      okButtonProps={{ danger: true }}
                    >
                      <Button
                        type="text"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        loading={deleteImageMutation.isPending}
                      />
                    </Popconfirm>,
                  ]}
                >
                  <Text ellipsis style={{ fontSize: 12 }}>
                    {img.title || t('services.imageGallery.noTitle')}
                  </Text>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Drawer>

      {/* Add Image Modal */}
      <Modal
        title={t('services.addImageModal.title')}
        open={addImageModalOpen}
        onCancel={handleCloseAddImageModal}
        footer={null}
        width={500}
      >
        <Form form={addImageForm} layout="vertical" onFinish={handleAddImage}>
          <Form.Item
            label={t('services.addImageModal.image')}
            required
            help={uploadedUrl ? t('services.addImageModal.uploadedSuccess') : t('services.addImageModal.dragDropHint')}
          >
            <Dragger
              name="file"
              accept="image/*"
              maxCount={1}
              fileList={uploadFileList}
              customRequest={handleUpload}
              onChange={handleUploadChange}
              listType="picture"
              showUploadList={{
                showPreviewIcon: true,
                showRemoveIcon: true,
              }}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">{t('services.addImageModal.clickOrDrag')}</p>
              <p className="ant-upload-hint">
                {t('services.addImageModal.supportedFormats')}
              </p>
            </Dragger>
          </Form.Item>

          <Form.Item name="title" label={t('services.addImageModal.imageTitle')}>
            <Input placeholder={t('services.addImageModal.imageTitlePlaceholder')} />
          </Form.Item>

          <Form.Item name="isPrimary" valuePropName="checked">
            <Checkbox>{t('services.addImageModal.setAsPrimary')}</Checkbox>
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={handleCloseAddImageModal}>
                {t('common.cancel')}
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={addImageMutation.isPending}
                disabled={!uploadedUrl}
              >
                {t('services.addImageModal.addImage')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ServicesPage;
