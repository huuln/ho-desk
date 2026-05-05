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
  PictureOutlined,
  StarFilled,
  StarOutlined,
  InboxOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { roomTypesApi, uploadApi } from '../api';
import { RoomType, RoomTypeImage } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader } from '../components/common';

const { Text } = Typography;
const { TextArea } = Input;
const { Dragger } = Upload;

// Placeholder image
const PLACEHOLDER_IMAGE = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA4MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iNjAiIGZpbGw9IiNGMEYwRjAiLz48cGF0aCBkPSJNMzIgMjRIMjhDMjYuODk1NCAyNCAyNiAyNC44OTU0IDI2IDI2VjM0QzI2IDM1LjEwNDYgMjYuODk1NCAzNiAyOCAzNkg1MkM1My4xMDQ2IDM2IDU0IDM1LjEwNDYgNTQgMzRWMjZDNTQgMjQuODk1NCA1My4xMDQ2IDI0IDUyIDI0SDQ4IiBzdHJva2U9IiNCRkJGQkYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGNpcmNsZSBjeD0iNDAiIGN5PSIyNCIgcj0iNCIgc3Ryb2tlPSIjQkZCRkJGIiBzdHJva2Utd2lkdGg9IjIiLz48L3N2Zz4=';

const RoomTypesPage: React.FC = () => {
  const { t } = useTranslation();
  const { hasPermission, canEditHotel, canDeleteHotel } = useAuth();
  const { selectedHotelId, hotels } = useHotel();

  // Check hotel-level permissions
  const canEdit = canEditHotel(selectedHotelId);
  const canDelete = canDeleteHotel(selectedHotelId);
  const queryClient = useQueryClient();
  const [searchText, setSearchText] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<RoomType | null>(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20 });

  // Image gallery state
  const [imageDrawerOpen, setImageDrawerOpen] = useState(false);
  const [selectedRoomType, setSelectedRoomType] = useState<RoomType | null>(null);
  const [addImageModalOpen, setAddImageModalOpen] = useState(false);
  const [addImageForm] = Form.useForm();
  const [uploadFileList, setUploadFileList] = useState<UploadFile[]>([]);
  const [uploadedUrl, setUploadedUrl] = useState<string>('');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['roomTypes', selectedHotelId, pagination, searchText],
    queryFn: () =>
      roomTypesApi.list({
        hotel_id: selectedHotelId || undefined,
        page: pagination.current,
        limit: pagination.pageSize,
        search: searchText || undefined,
      }),
  });

  const createMutation = useMutation({
    mutationFn: roomTypesApi.create,
    onSuccess: () => {
      message.success(t('roomTypes.createSuccess'));
      setIsModalOpen(false);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['roomTypes'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('roomTypes.createError'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => roomTypesApi.update(id, data),
    onSuccess: () => {
      message.success(t('roomTypes.updateSuccess'));
      setIsModalOpen(false);
      setEditingRecord(null);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['roomTypes'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('roomTypes.updateError'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: roomTypesApi.delete,
    onSuccess: () => {
      message.success(t('roomTypes.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['roomTypes'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('roomTypes.deleteError'));
    },
  });

  // Query for room type images
  const { data: imagesData, isLoading: imagesLoading, refetch: refetchImages } = useQuery({
    queryKey: ['roomTypeImages', selectedRoomType?.id],
    queryFn: () => roomTypesApi.getImages(selectedRoomType!.id),
    enabled: !!selectedRoomType?.id,
  });

  // Add image mutation
  const addImageMutation = useMutation({
    mutationFn: ({ roomTypeId, data }: { roomTypeId: number; data: { url: string; title?: string; isPrimary?: boolean } }) =>
      roomTypesApi.addImage(roomTypeId, data),
    onSuccess: () => {
      message.success(t('roomTypes.addImageSuccess'));
      setAddImageModalOpen(false);
      addImageForm.resetFields();
      setUploadFileList([]);
      setUploadedUrl('');
      refetchImages();
      // Also refresh room types to update image count
      queryClient.invalidateQueries({ queryKey: ['roomTypes'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('roomTypes.addImageError'));
    },
  });

  // Set primary image mutation
  const setPrimaryMutation = useMutation({
    mutationFn: ({ roomTypeId, imageId }: { roomTypeId: number; imageId: number }) =>
      roomTypesApi.setPrimaryImage(roomTypeId, imageId),
    onSuccess: () => {
      message.success(t('roomTypes.setPrimarySuccess'));
      refetchImages();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('roomTypes.setPrimaryError'));
    },
  });

  // Delete image mutation
  const deleteImageMutation = useMutation({
    mutationFn: ({ roomTypeId, imageId }: { roomTypeId: number; imageId: number }) =>
      roomTypesApi.deleteImage(roomTypeId, imageId),
    onSuccess: () => {
      message.success(t('roomTypes.deleteImageSuccess'));
      refetchImages();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('roomTypes.deleteImageError'));
    },
  });

  const handleCreate = () => {
    setEditingRecord(null);
    form.resetFields();
    form.setFieldsValue({ ebotHotelId: selectedHotelId });
    setIsModalOpen(true);
  };

  const handleEdit = (record: RoomType) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    // Convert Decimal fields: number→string, remove null/undefined
    if (values.basePrice != null) values.basePrice = String(values.basePrice);
    else delete values.basePrice;
    if (values.areaSqm != null) values.areaSqm = String(values.areaSqm);
    else delete values.areaSqm;

    if (editingRecord) {
      // Strip fields not accepted by UpdateRoomTypeDto
      const { ebotHotelId, ...updateData } = values;
      updateMutation.mutate({ id: editingRecord.id, data: updateData });
    } else {
      createMutation.mutate(values);
    }
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  // Image gallery handlers
  const handleOpenImageGallery = (record: RoomType) => {
    setSelectedRoomType(record);
    setImageDrawerOpen(true);
  };

  const handleCloseImageGallery = () => {
    setImageDrawerOpen(false);
    setSelectedRoomType(null);
  };

  const handleAddImage = (values: { title?: string; isPrimary?: boolean }) => {
    if (selectedRoomType && uploadedUrl) {
      addImageMutation.mutate({
        roomTypeId: selectedRoomType.id,
        data: { url: uploadedUrl, title: values.title, isPrimary: values.isPrimary },
      });
    } else {
      message.error(t('roomTypes.pleaseUploadImage'));
    }
  };

  // Handle file upload
  const handleUpload: UploadProps['customRequest'] = async (options) => {
    const { file, onSuccess, onError, onProgress } = options;
    try {
      onProgress?.({ percent: 30 });
      const response = await uploadApi.uploadImage(file as File);
      onProgress?.({ percent: 100 });
      // Store relative path: room-types/{roomTypeId}/{filename} (same pattern as services)
      setUploadedUrl(`room-types/${selectedRoomType?.id}/${response.data.filename}`);
      onSuccess?.(response.data);
      message.success(t('roomTypes.uploadSuccess'));
    } catch (error: any) {
      onError?.(error);
      message.error(t('roomTypes.uploadError') + ': ' + (error.message || ''));
    }
  };

  // Handle file list change
  const handleUploadChange: UploadProps['onChange'] = ({ fileList }) => {
    // Only keep the latest file
    const latestFile = fileList.slice(-1);
    setUploadFileList(latestFile);

    // Reset uploaded URL if file is removed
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
    if (selectedRoomType) {
      setPrimaryMutation.mutate({ roomTypeId: selectedRoomType.id, imageId });
    }
  };

  const handleDeleteImage = (imageId: number) => {
    if (selectedRoomType) {
      deleteImageMutation.mutate({ roomTypeId: selectedRoomType.id, imageId });
    }
  };

  // Get primary image for a room type
  const getPrimaryImage = (record: RoomType): string | null => {
    if (!record.images?.length) return null;
    const primary = record.images.find((img) => img.isPrimary) || record.images[0];
    return primary?.url || null;
  };

  const getHotelName = (hotelId: number) => {
    const hotel = hotels.find((h) => h.id === hotelId);
    return hotel?.hotelName || `Hotel #${hotelId}`;
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: t('roomTypes.image'),
      key: 'image',
      width: 100,
      render: (_: unknown, record: RoomType) => {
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
      title: t('roomTypes.roomTypeName'),
      dataIndex: 'roomTypeName',
      key: 'roomTypeName',
      render: (text: string, record: RoomType) => (
        <Space direction="vertical" size={0}>
          <Text strong>{text}</Text>
          {record.roomTypeCode && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.roomTypeCode}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: t('roomTypes.hotel'),
      dataIndex: 'ebotHotelId',
      key: 'ebotHotelId',
      render: (hotelId: number) => (
        <Tag icon={<HomeOutlined />}>{getHotelName(hotelId)}</Tag>
      ),
    },
    {
      title: t('roomTypes.capacity'),
      key: 'capacity',
      width: 120,
      render: (_: any, record: any) => (
        <Space direction="vertical" size={0}>
          <Text>{t('roomTypes.adults')}: {record.maxAdults || '-'}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {t('roomTypes.children')}: {record.maxChildren || 0}
          </Text>
        </Space>
      ),
    },
    {
      title: t('roomTypes.basePrice'),
      dataIndex: 'basePrice',
      key: 'basePrice',
      width: 150,
      render: (price: string, record: any) =>
        price ? (
          <Text strong style={{ color: '#52c41a' }}>
            {new Intl.NumberFormat('vi-VN', {
              style: 'currency',
              currency: record.currency || 'VND',
            }).format(Number(price))}
          </Text>
        ) : (
          '-'
        ),
    },
    {
      title: t('roomTypes.area'),
      dataIndex: 'areaSqm',
      key: 'areaSqm',
      width: 100,
      render: (area: string) => (area ? `${area} m²` : '-'),
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={status === 'active' ? 'success' : 'default'}>
          {status === 'active' ? t('common.active') : t('common.inactive')}
        </Tag>
      ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 150,
      render: (_: unknown, record: RoomType) => (
        <Space>
          <Tooltip title={t('roomTypes.manageImages')}>
            <Button
              type="text"
              icon={<PictureOutlined />}
              onClick={() => handleOpenImageGallery(record)}
            />
          </Tooltip>
          {hasPermission('room_types.update') && canEdit && (
            <Tooltip title={t('common.edit')}>
              <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
            </Tooltip>
          )}
          {hasPermission('room_types.delete') && canDelete && (
            <Popconfirm
              title={t('roomTypes.deleteRoomType')}
              description={t('roomTypes.deleteConfirm')}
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

  return (
    <div style={{ padding: 24 }}>
      <PageHeader
        title={t('roomTypes.title')}
        subtitle={
          selectedHotelId
            ? t('roomTypes.subtitleForHotel', { hotel: getHotelName(selectedHotelId) })
            : t('roomTypes.subtitle')
        }
      />

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col flex="auto">
            <Input
              placeholder={t('roomTypes.searchPlaceholder')}
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 300 }}
              allowClear
            />
          </Col>
          <Col>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
                {t('common.refresh')}
              </Button>
              {hasPermission('room_types.create') && canEdit && (
                <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
                  {t('roomTypes.addRoomType')}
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

      <Modal
        title={editingRecord ? t('roomTypes.editRoomType') : t('roomTypes.createRoomType')}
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
                name="roomTypeName"
                label={t('roomTypes.form.roomTypeName')}
                rules={[{ required: true, message: t('roomTypes.form.roomTypeNameRequired') }]}
              >
                <Input placeholder={t('roomTypes.form.roomTypeNamePlaceholder')} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="roomTypeCode"
                label={t('roomTypes.form.roomTypeCode')}
                rules={[{ required: true, message: t('roomTypes.form.roomTypeCodeRequired') }]}
              >
                <Input placeholder={t('roomTypes.form.roomTypeCodePlaceholder')} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="ebotHotelId"
            label={t('roomTypes.form.hotel')}
            rules={[{ required: true, message: t('roomTypes.form.hotelRequired') }]}
          >
            <Select
              placeholder={t('roomTypes.form.selectHotel')}
              options={hotels.map((h) => ({ value: h.id, label: h.hotelName }))}
              disabled={!!editingRecord}
            />
          </Form.Item>

          <Form.Item name="description" label={t('roomTypes.form.description')}>
            <TextArea rows={3} placeholder={t('roomTypes.form.descriptionPlaceholder')} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="maxAdults"
                label={t('roomTypes.form.maxAdults')}
                rules={[{ required: true, message: t('roomTypes.form.maxAdultsRequired') }]}
              >
                <InputNumber min={1} max={10} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="maxChildren" label={t('roomTypes.form.maxChildren')}>
                <InputNumber min={0} max={5} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="areaSqm" label={t('roomTypes.form.area')}>
                <InputNumber min={1} max={500} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="basePrice" label={t('roomTypes.form.basePrice')}>
                <InputNumber<number>
                  min={0}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => Number(value?.replace(/,/g, '') || 0)}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="bedType" label={t('roomTypes.form.bedType')}>
                <Select
                  placeholder={t('roomTypes.form.selectBedType')}
                  allowClear
                  options={[
                    { value: 'single', label: t('roomTypes.bedTypes.single') },
                    { value: 'double', label: t('roomTypes.bedTypes.double') },
                    { value: 'twin', label: t('roomTypes.bedTypes.twin') },
                    { value: 'queen', label: t('roomTypes.bedTypes.queen') },
                    { value: 'king', label: t('roomTypes.bedTypes.king') },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="status" label={t('roomTypes.form.status')}>
            <Select
              placeholder={t('roomTypes.form.selectStatus')}
              options={[
                { value: 'active', label: t('roomTypes.statuses.active') },
                { value: 'inactive', label: t('roomTypes.statuses.inactive') },
              ]}
            />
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
            <span>{t('roomTypes.imageGallery.title', { roomType: selectedRoomType?.roomTypeName })}</span>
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
            {t('roomTypes.imageGallery.addImage')}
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
            description={t('roomTypes.imageGallery.noImages')}
          >
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setAddImageModalOpen(true)}
            >
              {t('roomTypes.imageGallery.addFirstImage')}
            </Button>
          </Empty>
        ) : (
          <Row gutter={[16, 16]}>
            {imagesData.data.map((img: RoomTypeImage) => (
              <Col xs={24} sm={12} key={img.id}>
                <Card
                  hoverable
                  cover={
                    <div style={{ position: 'relative' }}>
                      <Image
                        src={img.url}
                        alt={img.title || 'Room image'}
                        style={{ height: 150, objectFit: 'cover', width: '100%' }}
                        fallback={PLACEHOLDER_IMAGE}
                        preview={{
                          mask: t('roomTypes.imageGallery.viewImage'),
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
                          {t('roomTypes.imageGallery.primaryImage')}
                        </Tag>
                      )}
                    </div>
                  }
                  styles={{ body: { padding: 12 } }}
                  actions={[
                    <Tooltip title={img.isPrimary ? t('roomTypes.imageGallery.alreadyPrimary') : t('roomTypes.imageGallery.setAsPrimary')} key="primary">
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
                      title={t('roomTypes.imageGallery.confirmDelete')}
                      description={t('roomTypes.imageGallery.confirmDeleteDesc')}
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
                    {img.title || t('roomTypes.imageGallery.noTitle')}
                  </Text>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Drawer>

      {/* Add Image Modal */}
      <Modal
        title={t('roomTypes.addImageModal.title')}
        open={addImageModalOpen}
        onCancel={handleCloseAddImageModal}
        footer={null}
        width={500}
      >
        <Form form={addImageForm} layout="vertical" onFinish={handleAddImage}>
          <Form.Item
            label={t('roomTypes.addImageModal.image')}
            required
            help={uploadedUrl ? t('roomTypes.addImageModal.uploadedSuccess') : t('roomTypes.addImageModal.dragDropHint')}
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
              <p className="ant-upload-text">{t('roomTypes.addImageModal.clickOrDrag')}</p>
              <p className="ant-upload-hint">
                {t('roomTypes.addImageModal.supportedFormats')}
              </p>
            </Dragger>
          </Form.Item>

          <Form.Item name="title" label={t('roomTypes.addImageModal.imageTitle')}>
            <Input placeholder={t('roomTypes.addImageModal.imageTitlePlaceholder')} />
          </Form.Item>

          <Form.Item name="isPrimary" valuePropName="checked">
            <Checkbox>{t('roomTypes.addImageModal.setAsPrimary')}</Checkbox>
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
                {t('roomTypes.addImageModal.addImage')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RoomTypesPage;
