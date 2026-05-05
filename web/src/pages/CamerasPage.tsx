import React, { useState } from 'react';
import { Table, Space, Button, Modal, Form, Input, InputNumber, Select, Switch, message, Popconfirm, Tag, Alert } from 'antd';
import { EditOutlined, DeleteOutlined, VideoCameraOutlined, LoginOutlined, LogoutOutlined, SwapOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { camerasApi, Camera, CreateCameraData, UpdateCameraData } from '../api/cameras';
import { useHotel } from '../contexts/HotelContext';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader } from '../components/common';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const CamerasPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCamera, setEditingCamera] = useState<Camera | null>(null);
  const [form] = Form.useForm();
  const { selectedHotelId } = useHotel();
  const { hasPermission } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Fetch cameras
  const { data, isLoading } = useQuery({
    queryKey: ['cameras', selectedHotelId],
    queryFn: () => camerasApi.list(selectedHotelId || undefined),
  });

  const cameras = data?.data || [];

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: CreateCameraData) => camerasApi.create(data),
    onSuccess: () => {
      message.success(t('cameras.createSuccess'));
      queryClient.invalidateQueries({ queryKey: ['cameras'] });
      handleCloseModal();
    },
    onError: () => message.error(t('cameras.createError')),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateCameraData }) =>
      camerasApi.update(id, data),
    onSuccess: () => {
      message.success(t('cameras.updateSuccess'));
      queryClient.invalidateQueries({ queryKey: ['cameras'] });
      handleCloseModal();
    },
    onError: () => message.error(t('cameras.updateError')),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => camerasApi.delete(id),
    onSuccess: () => {
      message.success(t('cameras.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['cameras'] });
    },
    onError: () => message.error(t('cameras.deleteError')),
  });

  const handleOpenModal = (camera?: Camera) => {
    setEditingCamera(camera || null);
    if (camera) {
      form.setFieldsValue({
        name: camera.name,
        hawkwise_camera_uuid: camera.hawkwise_camera_uuid,
        location: camera.location,
        camera_type: camera.camera_type,
        direction: camera.direction,
        ip_address: camera.ip_address,
        model: camera.model,
        resolution: camera.resolution,
        status: camera.status,
        is_auto_checkin_enabled: camera.is_auto_checkin_enabled,
        min_confident_score: camera.min_confident_score,
        notes: camera.notes,
      });
    } else {
      form.resetFields();
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCamera(null);
    form.resetFields();
  };

  const handleSubmit = (values: any) => {
    if (editingCamera) {
      // Remove fields not in UpdateCameraDto (hawkwise_camera_uuid is create-only)
      const { hawkwise_camera_uuid, ...updateData } = values;
      updateMutation.mutate({ id: editingCamera.id, data: updateData });
    } else {
      createMutation.mutate({
        ...values,
        hotel_id: selectedHotelId,
      });
    }
  };

  // Status tag colors
  const statusColor: Record<string, string> = {
    online: 'green',
    offline: 'red',
    maintenance: 'orange',
  };

  // Camera type tag colors
  const typeColor: Record<string, string> = {
    checkin: 'blue',
    security: 'purple',
    entrance: 'cyan',
    parking: 'gold',
  };

  const columns: ColumnsType<Camera> = [
    {
      title: t('cameras.name'),
      dataIndex: 'name',
      key: 'name',
      width: 180,
      render: (name: string) => (
        <Space>
          <VideoCameraOutlined />
          <span style={{ fontWeight: 500 }}>{name}</span>
        </Space>
      ),
    },
    {
      title: t('cameras.uuid'),
      dataIndex: 'hawkwise_camera_uuid',
      key: 'uuid',
      width: 160,
      render: (uuid: string) => (
        <code style={{ fontSize: 12 }}>{uuid}</code>
      ),
    },
    {
      title: t('cameras.location'),
      dataIndex: 'location',
      key: 'location',
      width: 150,
      render: (loc: string | null) => loc || '-',
    },
    {
      title: t('cameras.cameraType'),
      dataIndex: 'camera_type',
      key: 'camera_type',
      width: 100,
      render: (type: string) => (
        <Tag color={typeColor[type] || 'default'}>
          {t(`cameras.types.${type}`, type)}
        </Tag>
      ),
    },
    {
      title: t('cameras.direction'),
      dataIndex: 'direction',
      key: 'direction',
      width: 90,
      render: (dir: string) => {
        const cfg: Record<string, { color: string; icon: React.ReactNode }> = {
          IN: { color: 'green', icon: <LoginOutlined /> },
          OUT: { color: 'red', icon: <LogoutOutlined /> },
          BOTH: { color: 'blue', icon: <SwapOutlined /> },
        };
        const c = cfg[dir] || cfg.BOTH;
        return <Tag icon={c.icon} color={c.color}>{dir}</Tag>;
      },
    },
    {
      title: t('cameras.ipAddress'),
      dataIndex: 'ip_address',
      key: 'ip_address',
      width: 130,
      render: (ip: string | null) => ip ? <code>{ip}</code> : '-',
    },
    {
      title: t('cameras.status'),
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={statusColor[status] || 'default'}>
          {t(`cameras.statuses.${status}`, status)}
        </Tag>
      ),
    },
    {
      title: t('cameras.autoCheckIn'),
      dataIndex: 'is_auto_checkin_enabled',
      key: 'autoCheckIn',
      width: 110,
      render: (enabled: boolean) => (
        <Tag color={enabled ? 'green' : 'red'}>
          {enabled ? t('cameras.enabled') : t('cameras.disabled')}
        </Tag>
      ),
    },
    {
      title: t('cameras.minScore'),
      dataIndex: 'min_confident_score',
      key: 'minScore',
      width: 90,
      render: (score: number) => `${Math.round(score * 100)}%`,
    },
    {
      title: t('cameras.lastEvent'),
      dataIndex: 'last_event_at',
      key: 'lastEvent',
      width: 140,
      render: (date: string | null, record: Camera) => {
        if (!date) return '-';
        return (
          <div>
            <div style={{ fontSize: 12 }}>{dayjs(date).fromNow()}</div>
            {record.last_event_person_name && (
              <div style={{ fontSize: 11, color: '#999' }}>{record.last_event_person_name}</div>
            )}
          </div>
        );
      },
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 100,
      fixed: 'right',
      render: (_: any, record: Camera) => (
        <Space>
          {hasPermission('face_uploads.read') && (
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleOpenModal(record)}
            />
          )}
          {hasPermission('face_uploads.read') && (
            <Popconfirm
              title={t('cameras.deleteConfirm')}
              onConfirm={() => deleteMutation.mutate(record.id)}
            >
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={t('cameras.title')}
        subtitle={`${t('cameras.subtitle')} (${cameras.length})`}
        actionLabel={hasPermission('face_uploads.read') ? t('cameras.addCamera') : undefined}
        onAction={hasPermission('face_uploads.read') ? () => handleOpenModal() : undefined}
      />

      {!selectedHotelId && (
        <Alert
          message={t('common.selectHotelFirst', 'Please select a hotel first')}
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      <Table
        columns={columns}
        dataSource={cameras}
        rowKey="id"
        loading={isLoading}
        scroll={{ x: 1400 }}
        pagination={{ pageSize: 20, showSizeChanger: true }}
      />

      <Modal
        title={editingCamera ? t('cameras.editCamera') : t('cameras.addCamera')}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            camera_type: 'checkin',
            direction: 'BOTH',
            status: 'online',
            is_auto_checkin_enabled: true,
            min_confident_score: 0.85,
          }}
        >
          <Form.Item
            name="name"
            label={t('cameras.name')}
            rules={[{ required: true, message: t('common.required', 'Required') }]}
          >
            <Input placeholder="Camera Lobby 1" />
          </Form.Item>

          <Form.Item
            name="hawkwise_camera_uuid"
            label={t('cameras.uuid')}
            rules={[{ required: true, message: t('common.required', 'Required') }]}
          >
            <Input placeholder="hw-cam-001" disabled={!!editingCamera} />
          </Form.Item>

          <Form.Item name="location" label={t('cameras.location')}>
            <Input placeholder={t('cameras.locationPlaceholder', 'e.g. Lobby, Entrance, Floor 2')} />
          </Form.Item>

          <Space style={{ width: '100%' }} size="large" wrap>
            <Form.Item name="camera_type" label={t('cameras.cameraType')} style={{ width: 170 }}>
              <Select options={[
                { value: 'checkin', label: t('cameras.types.checkin') },
                { value: 'security', label: t('cameras.types.security', 'Security') },
                { value: 'entrance', label: t('cameras.types.entrance') },
                { value: 'parking', label: t('cameras.types.parking', 'Parking') },
              ]} />
            </Form.Item>

            <Form.Item name="direction" label={t('cameras.direction')} style={{ width: 140 }}>
              <Select options={[
                { value: 'IN', label: 'IN - Vào' },
                { value: 'OUT', label: 'OUT - Ra' },
                { value: 'BOTH', label: 'BOTH - Cả hai' },
              ]} />
            </Form.Item>

            <Form.Item name="status" label={t('cameras.status')} style={{ width: 150 }}>
              <Select options={[
                { value: 'online', label: t('cameras.statuses.online') },
                { value: 'offline', label: t('cameras.statuses.offline') },
                { value: 'maintenance', label: t('cameras.statuses.maintenance') },
              ]} />
            </Form.Item>
          </Space>

          <Space style={{ width: '100%' }} size="large">
            <Form.Item name="ip_address" label={t('cameras.ipAddress')} style={{ width: 180 }}>
              <Input placeholder="192.168.1.100" />
            </Form.Item>

            <Form.Item name="model" label={t('cameras.model')} style={{ width: 180 }}>
              <Input placeholder="Hikvision DS-2CD2143" />
            </Form.Item>
          </Space>

          <Form.Item name="resolution" label={t('cameras.resolution')}>
            <Input placeholder="1920x1080" style={{ width: 180 }} />
          </Form.Item>

          <Space style={{ width: '100%' }} size="large">
            <Form.Item
              name="is_auto_checkin_enabled"
              label={t('cameras.autoCheckIn')}
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>

            <Form.Item name="min_confident_score" label={t('cameras.minScore')}>
              <InputNumber min={0} max={1} step={0.05} style={{ width: 120 }} />
            </Form.Item>
          </Space>

          <Form.Item name="notes" label={t('cameras.notes')}>
            <Input.TextArea rows={2} />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={handleCloseModal}>{t('common.cancel')}</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {editingCamera ? t('common.update') : t('common.create')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default CamerasPage;
