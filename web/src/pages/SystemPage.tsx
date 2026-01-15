import React, { useState } from 'react';
import { Card, Tabs, Table, Button, Modal, Form, Input, Select, message, Popconfirm, Space } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { systemApi } from '../api/system';
import { IntegrationConnection } from '../types';
import { PageHeader, StatusBadge } from '../components/common';
import type { ColumnsType } from 'antd/es/table';

const SystemPage: React.FC = () => {
  const [isConnectionModalOpen, setIsConnectionModalOpen] = useState(false);
  const [editingConnection, setEditingConnection] = useState<IntegrationConnection | null>(null);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  const { data: settingsData, isLoading: settingsLoading } = useQuery({
    queryKey: ['systemSettings'],
    queryFn: () => systemApi.getSettings(),
  });

  const { data: connectionsData, isLoading: connectionsLoading } = useQuery({
    queryKey: ['integrationConnections'],
    queryFn: () => systemApi.getConnections(),
  });

  const updateSettingMutation = useMutation({
    mutationFn: ({ key, value }: { key: string; value: unknown }) => systemApi.updateSetting(key, value),
    onSuccess: () => {
      message.success('Setting updated');
      queryClient.invalidateQueries({ queryKey: ['systemSettings'] });
    },
    onError: () => message.error('Failed to update setting'),
  });

  const createConnectionMutation = useMutation({
    mutationFn: (data: Partial<IntegrationConnection>) => systemApi.createConnection(data),
    onSuccess: () => {
      message.success('Connection created');
      queryClient.invalidateQueries({ queryKey: ['integrationConnections'] });
      handleCloseConnectionModal();
    },
    onError: () => message.error('Failed to create connection'),
  });

  const updateConnectionMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<IntegrationConnection> }) =>
      systemApi.updateConnection(id, data),
    onSuccess: () => {
      message.success('Connection updated');
      queryClient.invalidateQueries({ queryKey: ['integrationConnections'] });
      handleCloseConnectionModal();
    },
    onError: () => message.error('Failed to update connection'),
  });

  const deleteConnectionMutation = useMutation({
    mutationFn: (id: number) => systemApi.deleteConnection(id),
    onSuccess: () => {
      message.success('Connection deleted');
      queryClient.invalidateQueries({ queryKey: ['integrationConnections'] });
    },
    onError: () => message.error('Failed to delete connection'),
  });

  const handleOpenConnectionModal = (connection?: IntegrationConnection) => {
    setEditingConnection(connection || null);
    if (connection) {
      form.setFieldsValue(connection);
    } else {
      form.resetFields();
    }
    setIsConnectionModalOpen(true);
  };

  const handleCloseConnectionModal = () => {
    setIsConnectionModalOpen(false);
    setEditingConnection(null);
    form.resetFields();
  };

  const handleConnectionSubmit = (values: Partial<IntegrationConnection>) => {
    if (editingConnection) {
      updateConnectionMutation.mutate({ id: editingConnection.id, data: values });
    } else {
      createConnectionMutation.mutate(values);
    }
  };

  const connectionColumns: ColumnsType<IntegrationConnection> = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Type', dataIndex: 'type', key: 'type' },
    { title: 'Base URL', dataIndex: 'baseUrl', key: 'baseUrl' },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => <StatusBadge status={status} type="default" />,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Space>
          <Button type="text" icon={<EditOutlined />} onClick={() => handleOpenConnectionModal(record)} />
          <Popconfirm title="Delete connection?" onConfirm={() => deleteConnectionMutation.mutate(record.id)}>
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const settings = settingsData?.data || {};

  return (
    <>
      <PageHeader title="System Settings" subtitle="Manage system configuration" />

      <Tabs
        items={[
          {
            key: 'settings',
            label: 'Settings',
            children: (
              <Card loading={settingsLoading}>
                <Table
                  dataSource={Object.entries(settings).map(([key, value]) => ({ key, value }))}
                  columns={[
                    { title: 'Key', dataIndex: 'key', key: 'key' },
                    { title: 'Value', dataIndex: 'value', key: 'value', render: (v) => JSON.stringify(v) },
                    {
                      title: 'Actions',
                      key: 'actions',
                      width: 100,
                      render: (_, record) => (
                        <Button
                          type="text"
                          icon={<EditOutlined />}
                          onClick={() => {
                            const newValue = prompt('Enter new value (JSON):', JSON.stringify(record.value));
                            if (newValue !== null) {
                              try {
                                const parsed = JSON.parse(newValue);
                                updateSettingMutation.mutate({ key: record.key, value: parsed });
                              } catch {
                                updateSettingMutation.mutate({ key: record.key, value: newValue });
                              }
                            }
                          }}
                        />
                      ),
                    },
                  ]}
                  rowKey="key"
                  pagination={false}
                />
              </Card>
            ),
          },
          {
            key: 'connections',
            label: 'Integration Connections',
            children: (
              <Card
                loading={connectionsLoading}
                extra={
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenConnectionModal()}>
                    Add Connection
                  </Button>
                }
              >
                <Table
                  columns={connectionColumns}
                  dataSource={connectionsData?.data || []}
                  rowKey="id"
                  pagination={false}
                />
              </Card>
            ),
          },
        ]}
      />

      <Modal
        title={editingConnection ? 'Edit Connection' : 'Create Connection'}
        open={isConnectionModalOpen}
        onCancel={handleCloseConnectionModal}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleConnectionSubmit}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="type" label="Type" rules={[{ required: true }]}>
            <Select options={[
              { value: 'ebot', label: 'eBot' },
              { value: 'pms', label: 'PMS' },
              { value: 'ota', label: 'OTA' },
              { value: 'webhook', label: 'Webhook' },
            ]} />
          </Form.Item>
          <Form.Item name="baseUrl" label="Base URL">
            <Input placeholder="https://api.example.com" />
          </Form.Item>
          <Form.Item name="status" label="Status" initialValue="active">
            <Select options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: 'error', label: 'Error' },
            ]} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={handleCloseConnectionModal}>Cancel</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={createConnectionMutation.isPending || updateConnectionMutation.isPending}
              >
                {editingConnection ? 'Update' : 'Create'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default SystemPage;
