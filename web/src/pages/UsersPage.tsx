import React, { useState, useMemo } from 'react';
import { Table, Space, Button, Modal, Form, Input, Select, message, Popconfirm, Descriptions, Tag, Checkbox, Tooltip, Alert, Typography } from 'antd';
import { EditOutlined, DeleteOutlined, EyeOutlined, KeyOutlined, BankOutlined, CheckCircleOutlined, CloseCircleOutlined, CopyOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { usersApi, UserResponse, UserRole, UserStatus, CreateUserData, UpdateUserData, HotelPermission } from '../api/users';
import { hotelsApi } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader, EmptyState } from '../components/common';
import type { ColumnsType } from 'antd/es/table';

interface HotelPermissionState {
  [hotelId: string]: {
    selected: boolean;
    role: string;
    canEdit: boolean;
    canDelete: boolean;
    canSync: boolean;
  };
}

const UsersPage: React.FC = () => {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserResponse | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserResponse | null>(null);
  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState(false);
  const [isAssignHotelsModalOpen, setIsAssignHotelsModalOpen] = useState(false);
  const [resetPasswordUserId, setResetPasswordUserId] = useState<string | null>(null);
  const [assignHotelsUserId, setAssignHotelsUserId] = useState<string | null>(null);
  const [hotelPermissions, setHotelPermissions] = useState<HotelPermissionState>({});
  const [passwordResultVisible, setPasswordResultVisible] = useState(false);
  const [passwordResultData, setPasswordResultData] = useState<{
    email: string;
    password: string;
    action: 'create' | 'reset';
  } | null>(null);
  const [pendingPassword, setPendingPassword] = useState('');
  const [form] = Form.useForm();
  const [resetPasswordForm] = Form.useForm();
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();

  // Users list
  const { data, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.list({ limit: 100 }),
  });

  // Hotels list for assignment
  const { data: hotelsData } = useQuery({
    queryKey: ['hotels'],
    queryFn: () => hotelsApi.list({ limit: 100 }),
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateUserData) => usersApi.create(data),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      handleCloseModal();
      setPasswordResultData({
        email: result?.data?.email || form.getFieldValue('email') || '',
        password: pendingPassword,
        action: 'create',
      });
      setPasswordResultVisible(true);
    },
    onError: () => {
      message.error(t('users.createError'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserData }) =>
      usersApi.update(id, data),
    onSuccess: () => {
      message.success(t('users.updateSuccess'));
      queryClient.invalidateQueries({ queryKey: ['users'] });
      handleCloseModal();
    },
    onError: () => {
      message.error(t('users.updateError'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => usersApi.delete(id),
    onSuccess: () => {
      message.success(t('users.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: () => {
      message.error(t('users.deleteError'));
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: ({ id, newPassword }: { id: string; newPassword: string }) =>
      usersApi.resetPassword(id, { newPassword }),
    onSuccess: () => {
      const newPassword = resetPasswordForm.getFieldValue('newPassword');
      const user = users.find((u) => u.id === resetPasswordUserId);
      setIsResetPasswordModalOpen(false);
      setResetPasswordUserId(null);
      resetPasswordForm.resetFields();
      setPasswordResultData({
        email: user?.email || '',
        password: newPassword,
        action: 'reset',
      });
      setPasswordResultVisible(true);
    },
    onError: () => {
      message.error(t('users.resetPasswordError'));
    },
  });

  const assignHotelsMutation = useMutation({
    mutationFn: ({ id, hotels }: { id: string; hotels: HotelPermission[] }) =>
      usersApi.assignHotels(id, { hotels }),
    onSuccess: () => {
      message.success(t('users.assignHotelsSuccess'));
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsAssignHotelsModalOpen(false);
      setAssignHotelsUserId(null);
      setHotelPermissions({});
    },
    onError: () => {
      message.error(t('users.assignHotelsError'));
    },
  });

  const handleOpenModal = (user?: UserResponse) => {
    setEditingUser(user || null);
    if (user) {
      form.setFieldsValue({
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        status: user.status,
      });
    } else {
      form.resetFields();
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    form.resetFields();
  };

  const handleSubmit = (values: CreateUserData | UpdateUserData) => {
    if (editingUser) {
      const updateData: UpdateUserData = {
        fullName: values.fullName,
        phone: (values as CreateUserData).phone,
        role: values.role as UserRole,
        status: (values as UpdateUserData).status,
      };
      updateMutation.mutate({ id: editingUser.id, data: updateData });
    } else {
      setPendingPassword((values as CreateUserData).password);
      createMutation.mutate(values as CreateUserData);
    }
  };

  const handleOpenResetPassword = (userId: string) => {
    setResetPasswordUserId(userId);
    setIsResetPasswordModalOpen(true);
  };

  const handleResetPassword = (values: { newPassword: string }) => {
    if (resetPasswordUserId) {
      resetPasswordMutation.mutate({
        id: resetPasswordUserId,
        newPassword: values.newPassword,
      });
    }
  };

  const handleOpenAssignHotels = (user: UserResponse) => {
    setAssignHotelsUserId(user.id);

    // Initialize hotel permissions from user's current access
    const permissions: HotelPermissionState = {};
    user.hotelAccess?.forEach((h) => {
      permissions[h.hotelId] = {
        selected: true,
        role: h.role || 'staff',
        canEdit: h.canEdit ?? true,
        canDelete: h.canDelete ?? false,
        canSync: h.canSync ?? false,
      };
    });
    setHotelPermissions(permissions);
    setIsAssignHotelsModalOpen(true);
  };

  const handleAssignHotels = () => {
    if (assignHotelsUserId) {
      const hotels: HotelPermission[] = Object.entries(hotelPermissions)
        .filter(([, perm]) => perm.selected)
        .map(([hotelId, perm]) => ({
          hotelId,
          role: perm.role,
          canEdit: perm.canEdit,
          canDelete: perm.canDelete,
          canSync: perm.canSync,
        }));

      assignHotelsMutation.mutate({
        id: assignHotelsUserId,
        hotels,
      });
    }
  };

  const handleToggleHotel = (hotelId: string, checked: boolean) => {
    setHotelPermissions((prev) => ({
      ...prev,
      [hotelId]: {
        ...prev[hotelId],
        selected: checked,
        role: prev[hotelId]?.role || 'staff',
        canEdit: prev[hotelId]?.canEdit ?? true,
        canDelete: prev[hotelId]?.canDelete ?? false,
        canSync: prev[hotelId]?.canSync ?? false,
      },
    }));
  };

  const handlePermissionChange = (
    hotelId: string,
    field: 'role' | 'canEdit' | 'canDelete' | 'canSync',
    value: string | boolean
  ) => {
    setHotelPermissions((prev) => ({
      ...prev,
      [hotelId]: {
        ...prev[hotelId],
        [field]: value,
      },
    }));
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'purple';
      case 'admin':
        return 'blue';
      case 'manager':
        return 'green';
      case 'staff':
        return 'orange';
      default:
        return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'green';
      case 'inactive':
        return 'default';
      case 'suspended':
        return 'red';
      default:
        return 'default';
    }
  };

  const columns: ColumnsType<UserResponse> = [
    {
      title: t('users.email'),
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: t('users.fullName'),
      dataIndex: 'fullName',
      key: 'fullName',
    },
    {
      title: t('users.phone'),
      dataIndex: 'phone',
      key: 'phone',
      render: (phone: string) => phone || '-',
    },
    {
      title: t('users.role'),
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => (
        <Tag color={getRoleColor(role)}>{t(`users.roles.${role}`)}</Tag>
      ),
    },
    {
      title: t('users.status'),
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{t(`users.statuses.${status}`)}</Tag>
      ),
    },
    {
      title: t('users.hotels'),
      dataIndex: 'hotelAccess',
      key: 'hotelAccess',
      render: (hotelAccess: UserResponse['hotelAccess']) => (
        <span>{t('users.hotelsAssigned', { count: hotelAccess?.length || 0 })}</span>
      ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 220,
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => setSelectedUser(record)}
          />
          {hasPermission('users.write') && (
            <>
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => handleOpenModal(record)}
              />
              <Button
                type="text"
                icon={<KeyOutlined />}
                onClick={() => handleOpenResetPassword(record.id)}
                title={t('users.resetPassword')}
              />
              <Button
                type="text"
                icon={<BankOutlined />}
                onClick={() => handleOpenAssignHotels(record)}
                title={t('users.assignHotels')}
              />
            </>
          )}
          {hasPermission('users.delete') && (
            <Popconfirm
              title={t('users.deleteUser')}
              description={t('users.deleteConfirm')}
              onConfirm={() => deleteMutation.mutate(record.id)}
              okText={t('common.yes')}
              cancelText={t('common.no')}
            >
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const users = data?.data.items || [];
  const hotels = hotelsData?.data.items || [];

  // Hotel permissions table columns
  const hotelPermissionColumns: ColumnsType<typeof hotels[0]> = [
    {
      title: '',
      key: 'selected',
      width: 50,
      render: (_, record) => (
        <Checkbox
          checked={hotelPermissions[String(record.id)]?.selected || false}
          onChange={(e) => handleToggleHotel(String(record.id), e.target.checked)}
        />
      ),
    },
    {
      title: t('users.hotels'),
      dataIndex: 'hotelName',
      key: 'hotelName',
      render: (name: string, record) => (
        <span>
          {name}
          {record.city && <small style={{ color: '#888' }}> ({record.city})</small>}
        </span>
      ),
    },
    {
      title: t('users.role'),
      key: 'role',
      width: 120,
      render: (_, record) => (
        <Select
          size="small"
          style={{ width: 100 }}
          value={hotelPermissions[String(record.id)]?.role || 'staff'}
          onChange={(value) => handlePermissionChange(String(record.id), 'role', value)}
          disabled={!hotelPermissions[String(record.id)]?.selected}
          options={[
            { value: 'manager', label: t('users.roles.manager') },
            { value: 'staff', label: t('users.roles.staff') },
            { value: 'viewer', label: t('users.roles.viewer') },
          ]}
        />
      ),
    },
    {
      title: (
        <Tooltip title={t('users.canEditHint')}>
          <span>{t('users.canEdit')}</span>
        </Tooltip>
      ),
      key: 'canEdit',
      width: 90,
      align: 'center',
      render: (_, record) => (
        <Checkbox
          checked={hotelPermissions[String(record.id)]?.canEdit ?? false}
          onChange={(e) => handlePermissionChange(String(record.id), 'canEdit', e.target.checked)}
          disabled={!hotelPermissions[String(record.id)]?.selected}
        />
      ),
    },
    {
      title: (
        <Tooltip title={t('users.canDeleteHint')}>
          <span>{t('users.canDelete')}</span>
        </Tooltip>
      ),
      key: 'canDelete',
      width: 100,
      align: 'center',
      render: (_, record) => (
        <Checkbox
          checked={hotelPermissions[String(record.id)]?.canDelete ?? false}
          onChange={(e) => handlePermissionChange(String(record.id), 'canDelete', e.target.checked)}
          disabled={!hotelPermissions[String(record.id)]?.selected}
        />
      ),
    },
    {
      title: (
        <Tooltip title={t('users.canSyncHint')}>
          <span>{t('users.canSync')}</span>
        </Tooltip>
      ),
      key: 'canSync',
      width: 90,
      align: 'center',
      render: (_, record) => (
        <Checkbox
          checked={hotelPermissions[String(record.id)]?.canSync ?? false}
          onChange={(e) => handlePermissionChange(String(record.id), 'canSync', e.target.checked)}
          disabled={!hotelPermissions[String(record.id)]?.selected}
        />
      ),
    },
  ];

  // Count selected hotels
  const selectedHotelsCount = useMemo(() => {
    return Object.values(hotelPermissions).filter((p) => p.selected).length;
  }, [hotelPermissions]);

  return (
    <>
      <PageHeader
        title={t('users.title')}
        subtitle={t('users.subtitle', { count: data?.data.total || 0 })}
        actionLabel={hasPermission('users.write') ? t('users.addUser') : undefined}
        onAction={hasPermission('users.write') ? () => handleOpenModal() : undefined}
      />

      {users.length === 0 && !isLoading ? (
        <EmptyState
          title={t('users.noUsers')}
          description={t('users.noUsersDesc')}
          actionLabel={t('users.addUser')}
          onAction={() => handleOpenModal()}
          showAction={hasPermission('users.write')}
        />
      ) : (
        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          loading={isLoading}
          pagination={{
            total: data?.data.total,
            pageSize: data?.data.limit,
            current: data?.data.page,
          }}
        />
      )}

      {/* Create/Edit User Modal */}
      <Modal
        title={editingUser ? t('users.editUser') : t('users.createUser')}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="email"
            label={t('users.email')}
            rules={[
              { required: true, message: t('validation.required') },
              { type: 'email', message: t('validation.email') },
            ]}
          >
            <Input placeholder="user@example.com" disabled={!!editingUser} />
          </Form.Item>

          {!editingUser && (
            <Form.Item
              name="password"
              label={t('users.password')}
              rules={[
                { required: true, message: t('validation.required') },
                { min: 6, message: t('users.passwordMinLength') },
              ]}
            >
              <Input.Password placeholder={t('users.passwordMinLength')} />
            </Form.Item>
          )}

          <Form.Item
            name="fullName"
            label={t('users.fullName')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Input placeholder="John Doe" />
          </Form.Item>

          <Form.Item name="phone" label={t('users.phone')}>
            <Input placeholder={t('users.phone')} />
          </Form.Item>

          <Form.Item name="role" label={t('users.role')} initialValue={UserRole.STAFF}>
            <Select
              options={[
                { value: UserRole.SUPER_ADMIN, label: t('users.roles.super_admin') },
                { value: UserRole.ADMIN, label: t('users.roles.admin') },
                { value: UserRole.MANAGER, label: t('users.roles.manager') },
                { value: UserRole.STAFF, label: t('users.roles.staff') },
              ]}
            />
          </Form.Item>

          {editingUser && (
            <Form.Item name="status" label={t('users.status')}>
              <Select
                options={[
                  { value: UserStatus.ACTIVE, label: t('users.statuses.active') },
                  { value: UserStatus.INACTIVE, label: t('users.statuses.inactive') },
                  { value: UserStatus.SUSPENDED, label: t('users.statuses.suspended') },
                ]}
              />
            </Form.Item>
          )}

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={handleCloseModal}>{t('common.cancel')}</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {editingUser ? t('common.update') : t('common.create')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* View User Details Modal */}
      <Modal
        title={t('users.userDetails')}
        open={!!selectedUser}
        onCancel={() => setSelectedUser(null)}
        footer={
          <Space>
            <Button onClick={() => setSelectedUser(null)}>{t('common.close')}</Button>
            {hasPermission('users.write') && (
              <Button
                type="primary"
                icon={<EditOutlined />}
                onClick={() => {
                  if (selectedUser) {
                    setSelectedUser(null);
                    handleOpenModal(selectedUser);
                  }
                }}
              >
                {t('users.editUser')}
              </Button>
            )}
          </Space>
        }
        width={700}
      >
        {selectedUser && (
          <>
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label={t('users.email')} span={2}>{selectedUser.email}</Descriptions.Item>
              <Descriptions.Item label={t('users.fullName')}>{selectedUser.fullName}</Descriptions.Item>
              <Descriptions.Item label={t('users.phone')}>{selectedUser.phone || '-'}</Descriptions.Item>
              <Descriptions.Item label={t('users.role')}>
                <Tag color={getRoleColor(selectedUser.role)}>
                  {t(`users.roles.${selectedUser.role}`)}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('users.status')}>
                <Tag color={getStatusColor(selectedUser.status)}>
                  {t(`users.statuses.${selectedUser.status}`)}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('users.lastLogin')}>
                {selectedUser.lastLoginAt || '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('users.created')}>
                {selectedUser.createdAt || '-'}
              </Descriptions.Item>
            </Descriptions>

            {/* Hotel Access Table */}
            <div style={{ marginTop: 16 }}>
              <h4>{t('users.hotelAccess')}</h4>
              {selectedUser.hotelAccess && selectedUser.hotelAccess.length > 0 ? (
                <Table
                  size="small"
                  dataSource={selectedUser.hotelAccess}
                  rowKey="hotelId"
                  pagination={false}
                  columns={[
                    {
                      title: t('users.hotels'),
                      dataIndex: 'hotelName',
                      key: 'hotelName',
                    },
                    {
                      title: t('users.role'),
                      dataIndex: 'role',
                      key: 'role',
                      render: (role: string) => (
                        <Tag>{t(`users.roles.${role || 'staff'}`)}</Tag>
                      ),
                    },
                    {
                      title: t('users.canEdit'),
                      dataIndex: 'canEdit',
                      key: 'canEdit',
                      align: 'center',
                      render: (canEdit: boolean) =>
                        canEdit ? (
                          <CheckCircleOutlined style={{ color: 'green' }} />
                        ) : (
                          <CloseCircleOutlined style={{ color: 'red' }} />
                        ),
                    },
                    {
                      title: t('users.canDelete'),
                      dataIndex: 'canDelete',
                      key: 'canDelete',
                      align: 'center',
                      render: (canDelete: boolean) =>
                        canDelete ? (
                          <CheckCircleOutlined style={{ color: 'green' }} />
                        ) : (
                          <CloseCircleOutlined style={{ color: 'red' }} />
                        ),
                    },
                    {
                      title: t('users.canSync'),
                      dataIndex: 'canSync',
                      key: 'canSync',
                      align: 'center',
                      render: (canSync: boolean) =>
                        canSync ? (
                          <CheckCircleOutlined style={{ color: 'green' }} />
                        ) : (
                          <CloseCircleOutlined style={{ color: 'red' }} />
                        ),
                    },
                  ]}
                />
              ) : (
                <p style={{ color: '#888' }}>{t('users.noHotelsAssigned')}</p>
              )}
            </div>
          </>
        )}
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        title={t('users.resetPassword')}
        open={isResetPasswordModalOpen}
        onCancel={() => {
          setIsResetPasswordModalOpen(false);
          setResetPasswordUserId(null);
          resetPasswordForm.resetFields();
        }}
        footer={null}
        width={400}
      >
        <Form
          form={resetPasswordForm}
          layout="vertical"
          onFinish={handleResetPassword}
        >
          <Form.Item
            name="newPassword"
            label={t('users.newPassword')}
            rules={[
              { required: true, message: t('validation.required') },
              { min: 6, message: t('users.passwordMinLength') },
            ]}
          >
            <Input.Password placeholder={t('users.newPassword')} />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label={t('users.confirmPassword')}
            dependencies={['newPassword']}
            rules={[
              { required: true, message: t('validation.required') },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error(t('users.passwordMismatch')));
                },
              }),
            ]}
          >
            <Input.Password placeholder={t('users.confirmPassword')} />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button
                onClick={() => {
                  setIsResetPasswordModalOpen(false);
                  setResetPasswordUserId(null);
                  resetPasswordForm.resetFields();
                }}
              >
                {t('common.cancel')}
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={resetPasswordMutation.isPending}
              >
                {t('users.resetPassword')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Assign Hotels Modal - with detailed permissions */}
      <Modal
        title={t('users.assignHotelsTitle', { count: selectedHotelsCount })}
        open={isAssignHotelsModalOpen}
        onCancel={() => {
          setIsAssignHotelsModalOpen(false);
          setAssignHotelsUserId(null);
          setHotelPermissions({});
        }}
        onOk={handleAssignHotels}
        okText={t('users.savePermissions')}
        cancelText={t('common.cancel')}
        confirmLoading={assignHotelsMutation.isPending}
        width={850}
      >
        <div style={{ marginBottom: 12 }}>
          <p style={{ color: '#666', margin: 0 }}>
            {t('users.selectHotelPermissions')}
            <br />
            <strong>{t('users.canEdit')}:</strong> {t('users.canEditHint')}
            <br />
            <strong>{t('users.canDelete')}:</strong> {t('users.canDeleteHint')}
            <br />
            <strong>{t('users.canSync')}:</strong> {t('users.canSyncHint')}
          </p>
        </div>
        <Table
          size="small"
          dataSource={hotels}
          columns={hotelPermissionColumns}
          rowKey="id"
          pagination={false}
          scroll={{ y: 400 }}
        />
      </Modal>

      {/* Password Result Modal */}
      <Modal
        title={
          passwordResultData?.action === 'create'
            ? t('users.passwordResult.createTitle')
            : t('users.passwordResult.resetTitle')
        }
        open={passwordResultVisible}
        onCancel={() => {
          setPasswordResultVisible(false);
          setPasswordResultData(null);
          setPendingPassword('');
        }}
        footer={
          <Button
            type="primary"
            onClick={() => {
              setPasswordResultVisible(false);
              setPasswordResultData(null);
              setPendingPassword('');
            }}
          >
            {t('users.passwordResult.done')}
          </Button>
        }
        width={480}
        closable={false}
        maskClosable={false}
      >
        {passwordResultData && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12, gap: 8 }}>
                <Typography.Text strong style={{ width: 80 }}>{t('users.passwordResult.email')}:</Typography.Text>
                <Typography.Text copyable={{ text: passwordResultData.email, icon: <CopyOutlined /> }}>
                  {passwordResultData.email}
                </Typography.Text>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Typography.Text strong style={{ width: 80 }}>{t('users.passwordResult.password')}:</Typography.Text>
                <Typography.Text
                  copyable={{ text: passwordResultData.password, icon: <CopyOutlined /> }}
                  code
                  style={{ fontSize: 16 }}
                >
                  {passwordResultData.password}
                </Typography.Text>
              </div>
            </div>
            <Alert
              message={t('users.passwordResult.warning')}
              type="warning"
              showIcon
            />
          </div>
        )}
      </Modal>
    </>
  );
};

export default UsersPage;
