import React, { useState, useMemo } from 'react';
import { Table, Space, Button, Modal, Form, Input, InputNumber, Select, message, Popconfirm, Alert, Image, Avatar } from 'antd';
import { EditOutlined, DeleteOutlined, BankOutlined, PictureOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { roomsApi, roomTypesApi, RoomFilters } from '../api/rooms';
import { Room, RoomType } from '../types';
import { useHotel } from '../contexts/HotelContext';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader, StatusBadge } from '../components/common';
import type { ColumnsType } from 'antd/es/table';

// Placeholder image for rooms without images
const PLACEHOLDER_IMAGE = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA4MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iNjAiIGZpbGw9IiNGMEYwRjAiLz48cGF0aCBkPSJNMzIgMjRIMjhDMjYuODk1NCAyNCAyNiAyNC44OTU0IDI2IDI2VjM0QzI2IDM1LjEwNDYgMjYuODk1NCAzNiAyOCAzNkg1MkM1My4xMDQ2IDM2IDU0IDM1LjEwNDYgNTQgMzRWMjZDNTQgMjQuODk1NCA1My4xMDQ2IDI0IDUyIDI0SDQ4IiBzdHJva2U9IiNCRkJGQkYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGNpcmNsZSBjeD0iNDAiIGN5PSIyNCIgcj0iNCIgc3Ryb2tlPSIjQkZCRkJGIiBzdHJva2Utd2lkdGg9IjIiLz48L3N2Zz4=';

const RoomsPage: React.FC = () => {
  const [filters, setFilters] = useState<RoomFilters>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [form] = Form.useForm();
  const { selectedHotelId, hotels } = useHotel();
  const { hasPermission, canEditHotel, canDeleteHotel } = useAuth();
  const { t } = useTranslation();

  // Check hotel-level permissions
  const canEdit = canEditHotel(selectedHotelId);
  const canDelete = canDeleteHotel(selectedHotelId);
  const queryClient = useQueryClient();

  // Get selected hotel name for display
  const selectedHotel = hotels.find(h => h.id === selectedHotelId);

  // Fetch rooms
  const { data, isLoading } = useQuery({
    queryKey: ['rooms', selectedHotelId, filters],
    queryFn: () => roomsApi.list({ ...filters, hotelId: selectedHotelId || undefined }),
    enabled: !!selectedHotelId,
  });

  // Fetch room types for the selected hotel (for dropdown and images)
  const { data: roomTypesData } = useQuery({
    queryKey: ['roomTypes', selectedHotelId],
    queryFn: () => roomTypesApi.list({ ebot_hotel_id: selectedHotelId || undefined, limit: 100 }),
    enabled: !!selectedHotelId,
  });

  // Create a map of roomTypeId -> roomType for quick lookup
  const roomTypeMap = useMemo(() => {
    const map = new Map<number, RoomType>();
    roomTypesData?.data.items.forEach(rt => map.set(rt.id, rt));
    return map;
  }, [roomTypesData]);

  // Helper to get primary image URL from room type
  const getRoomTypeImage = (roomTypeId: number): string | null => {
    const roomType = roomTypeMap.get(roomTypeId);
    if (!roomType?.images?.length) return null;
    const primaryImage = roomType.images.find(img => img.isPrimary) || roomType.images[0];
    return primaryImage?.url || null;
  };

  const createMutation = useMutation({
    mutationFn: (data: Partial<Room>) => roomsApi.create({ ...data, ebotHotelId: selectedHotelId || undefined }),
    onSuccess: () => {
      message.success(t('rooms.createSuccess'));
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      handleCloseModal();
    },
    onError: () => message.error(t('rooms.createError')),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Room> }) =>
      roomsApi.update(id, { ...data, ebotHotelId: selectedHotelId || undefined }),
    onSuccess: () => {
      message.success(t('rooms.updateSuccess'));
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      handleCloseModal();
    },
    onError: () => message.error(t('rooms.updateError')),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      roomsApi.updateStatus(id, status),
    onSuccess: () => {
      message.success(t('rooms.statusUpdated'));
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
    },
    onError: () => message.error(t('rooms.statusUpdateError')),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => roomsApi.delete(id),
    onSuccess: () => {
      message.success(t('rooms.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
    },
    onError: () => message.error(t('rooms.deleteError')),
  });

  const handleOpenModal = (room?: Room) => {
    setEditingRoom(room || null);
    if (room) {
      form.setFieldsValue(room);
    } else {
      form.resetFields();
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRoom(null);
    form.resetFields();
  };

  const handleSubmit = (values: Partial<Room>) => {
    if (editingRoom) {
      updateMutation.mutate({ id: editingRoom.id, data: values });
    } else {
      createMutation.mutate(values);
    }
  };

  const columns: ColumnsType<Room> = [
    {
      title: t('rooms.image'),
      key: 'image',
      width: 80,
      render: (_, record) => {
        const imageUrl = getRoomTypeImage(record.ebotRoomTypeId);
        return imageUrl ? (
          <Image
            src={imageUrl}
            alt={record.roomNumber}
            width={60}
            height={45}
            style={{ objectFit: 'cover', borderRadius: 4 }}
            fallback={PLACEHOLDER_IMAGE}
            preview={{ mask: <PictureOutlined /> }}
          />
        ) : (
          <Avatar
            shape="square"
            size={45}
            icon={<PictureOutlined />}
            style={{ backgroundColor: '#f0f0f0', color: '#bfbfbf' }}
          />
        );
      },
    },
    { title: t('rooms.roomNumber'), dataIndex: 'roomNumber', key: 'roomNumber' },
    {
      title: t('rooms.roomType'),
      key: 'roomType',
      render: (_, record) => {
        const roomType = roomTypeMap.get(record.ebotRoomTypeId);
        return roomType?.roomTypeName || `Type #${record.ebotRoomTypeId}`;
      },
    },
    { title: t('rooms.floor'), dataIndex: 'floor', key: 'floor', render: (floor) => floor !== null && floor !== undefined ? floor : '-' },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => <StatusBadge status={status} type="room" />,
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 200,
      render: (_, record) => (
        <Space>
          {hasPermission('rooms.update_status') && canEdit && (
            <Select
              size="small"
              value={record.status}
              style={{ width: 120 }}
              onChange={(status) => updateStatusMutation.mutate({ id: record.id, status })}
              options={[
                { value: 'active', label: t('status.room.active') },
                { value: 'inactive', label: t('status.room.inactive') },
                { value: 'maintenance', label: t('status.room.maintenance') },
              ]}
            />
          )}
          {hasPermission('rooms.update') && canEdit && (
            <Button type="text" icon={<EditOutlined />} onClick={() => handleOpenModal(record)} />
          )}
          {hasPermission('rooms.delete') && canDelete && (
            <Popconfirm title={t('rooms.deleteConfirm')} onConfirm={() => deleteMutation.mutate(record.id)}>
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  // CRITICAL: Show alert if no hotel selected
  if (!selectedHotelId) {
    return (
      <>
        <PageHeader
          title={t('rooms.title')}
          subtitle={t('rooms.subtitle')}
        />
        <Alert
          message={t('rooms.hotelSelectionRequired')}
          description={t('rooms.hotelSelectionDescription')}
          type="warning"
          showIcon
          icon={<BankOutlined />}
          style={{ marginTop: 16 }}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={t('rooms.title')}
        subtitle={`${t('rooms.subtitleForHotel', { hotel: selectedHotel?.hotelName || t('rooms.selectedHotel') })} (${data?.data.total || 0} ${t('rooms.roomsCount')})`}
        actionLabel={hasPermission('rooms.create') && canEdit ? t('rooms.addRoom') : undefined}
        onAction={hasPermission('rooms.create') && canEdit ? () => handleOpenModal() : undefined}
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

      <Modal
        title={editingRoom ? t('rooms.editRoom') : t('rooms.createRoom')}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="roomNumber" label={t('rooms.roomNumber')} rules={[{ required: true, message: t('validation.required') }]}>
            <Input placeholder={t('rooms.roomNumberPlaceholder')} />
          </Form.Item>
          <Form.Item name="ebotRoomTypeId" label={t('rooms.roomType')} rules={[{ required: true, message: t('validation.required') }]}>
            <Select
              placeholder={t('rooms.selectRoomType')}
              showSearch
              optionFilterProp="label"
              options={roomTypesData?.data.items.map(rt => ({
                value: rt.id,
                label: `${rt.roomTypeName} (${rt.roomTypeCode})`,
              })) || []}
            />
          </Form.Item>
          <Form.Item name="floor" label={t('rooms.floor')}>
            <InputNumber placeholder={t('rooms.floorPlaceholder')} style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="status" label={t('common.status')} initialValue="active">
            <Select options={[
              { value: 'active', label: t('status.room.active') },
              { value: 'inactive', label: t('status.room.inactive') },
              { value: 'maintenance', label: t('status.room.maintenance') },
            ]} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={handleCloseModal}>{t('common.cancel')}</Button>
              <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
                {editingRoom ? t('common.update') : t('common.create')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default RoomsPage;
