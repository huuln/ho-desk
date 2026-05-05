import React, { useState, useMemo } from 'react';
import {
  Card, Row, Col, Select, Table, Button, Space, Modal, Form, Input, InputNumber,
  Switch, Tag, Empty, Alert, Popconfirm, message, Typography, Spin,
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined, AppstoreOutlined,
  UnorderedListOutlined, ReloadOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useHotel } from '../contexts/HotelContext';
import { servicesApi } from '../api/services';
import { serviceMenuApi, MenuCategory, MenuItem, CreateMenuCategoryData, CreateMenuItemData } from '../api/serviceMenu';
import PageHeader from '../components/common/PageHeader';

const { Text } = Typography;
const { TextArea } = Input;

const ServiceMenuPage: React.FC = () => {
  const { t } = useTranslation();
  const { selectedHotelId } = useHotel();
  const queryClient = useQueryClient();

  // State
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null);
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [categoryForm] = Form.useForm();
  const [itemForm] = Form.useForm();

  // Fetch services for the hotel
  const { data: servicesData, isLoading: servicesLoading } = useQuery({
    queryKey: ['services', selectedHotelId],
    queryFn: () => servicesApi.list({ hotelId: selectedHotelId!, limit: 100 }),
    enabled: !!selectedHotelId,
  });

  const services = servicesData?.data?.items || [];

  // Fetch categories for selected service
  const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
    queryKey: ['menuCategories', selectedServiceId],
    queryFn: () => serviceMenuApi.listCategories(selectedServiceId!),
    enabled: !!selectedServiceId,
  });

  const categories = categoriesData?.data || [];

  // Selected category with items
  const selectedCategory = useMemo(() => {
    if (!selectedCategoryId) return null;
    return categories.find(c => c.id === selectedCategoryId) || null;
  }, [categories, selectedCategoryId]);

  const items = selectedCategory?.items || [];

  // ============================================
  // CATEGORY MUTATIONS
  // ============================================

  const createCategoryMutation = useMutation({
    mutationFn: (data: CreateMenuCategoryData) => serviceMenuApi.createCategory(selectedServiceId!, data),
    onSuccess: () => {
      message.success(t('serviceMenu.categoryCreated'));
      queryClient.invalidateQueries({ queryKey: ['menuCategories', selectedServiceId] });
      setCategoryModalOpen(false);
      categoryForm.resetFields();
    },
    onError: () => message.error(t('common.error')),
  });

  const updateCategoryMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: CreateMenuCategoryData }) =>
      serviceMenuApi.updateCategory(selectedServiceId!, id, data),
    onSuccess: () => {
      message.success(t('serviceMenu.categoryUpdated'));
      queryClient.invalidateQueries({ queryKey: ['menuCategories', selectedServiceId] });
      setCategoryModalOpen(false);
      setEditingCategory(null);
      categoryForm.resetFields();
    },
    onError: () => message.error(t('common.error')),
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (id: number) => serviceMenuApi.deleteCategory(selectedServiceId!, id),
    onSuccess: () => {
      message.success(t('serviceMenu.categoryDeleted'));
      if (selectedCategoryId === editingCategory?.id) setSelectedCategoryId(null);
      queryClient.invalidateQueries({ queryKey: ['menuCategories', selectedServiceId] });
    },
    onError: () => message.error(t('common.error')),
  });

  // ============================================
  // ITEM MUTATIONS
  // ============================================

  const createItemMutation = useMutation({
    mutationFn: (data: CreateMenuItemData) => serviceMenuApi.createItem(selectedCategoryId!, data),
    onSuccess: () => {
      message.success(t('serviceMenu.itemCreated'));
      queryClient.invalidateQueries({ queryKey: ['menuCategories', selectedServiceId] });
      setItemModalOpen(false);
      itemForm.resetFields();
    },
    onError: () => message.error(t('common.error')),
  });

  const updateItemMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: CreateMenuItemData }) =>
      serviceMenuApi.updateItem(selectedCategoryId!, id, data),
    onSuccess: () => {
      message.success(t('serviceMenu.itemUpdated'));
      queryClient.invalidateQueries({ queryKey: ['menuCategories', selectedServiceId] });
      setItemModalOpen(false);
      setEditingItem(null);
      itemForm.resetFields();
    },
    onError: () => message.error(t('common.error')),
  });

  const deleteItemMutation = useMutation({
    mutationFn: (id: number) => serviceMenuApi.deleteItem(selectedCategoryId!, id),
    onSuccess: () => {
      message.success(t('serviceMenu.itemDeleted'));
      queryClient.invalidateQueries({ queryKey: ['menuCategories', selectedServiceId] });
    },
    onError: () => message.error(t('common.error')),
  });

  // ============================================
  // HANDLERS
  // ============================================

  const handleAddCategory = () => {
    setEditingCategory(null);
    categoryForm.resetFields();
    setCategoryModalOpen(true);
  };

  const handleEditCategory = (cat: MenuCategory) => {
    setEditingCategory(cat);
    categoryForm.setFieldsValue({
      categoryName: cat.categoryName,
      categoryNameEn: cat.categoryNameEn,
      categoryNameVi: cat.categoryNameVi,
      description: cat.description,
      imageUrl: cat.imageUrl,
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
    });
    setCategoryModalOpen(true);
  };

  const handleCategorySubmit = async () => {
    const values = await categoryForm.validateFields();
    if (editingCategory) {
      updateCategoryMutation.mutate({ id: editingCategory.id, data: values });
    } else {
      createCategoryMutation.mutate(values);
    }
  };

  const handleAddItem = () => {
    setEditingItem(null);
    itemForm.resetFields();
    itemForm.setFieldsValue({ price: 0, currency: 'VND', isActive: true });
    setItemModalOpen(true);
  };

  const handleEditItem = (item: MenuItem) => {
    setEditingItem(item);
    itemForm.setFieldsValue({
      itemName: item.itemName,
      itemNameEn: item.itemNameEn,
      itemNameVi: item.itemNameVi,
      description: item.description,
      price: item.price,
      currency: item.currency,
      imageUrl: item.imageUrl,
      sortOrder: item.sortOrder,
      isActive: item.isActive,
    });
    setItemModalOpen(true);
  };

  const handleItemSubmit = async () => {
    const values = await itemForm.validateFields();
    if (editingItem) {
      updateItemMutation.mutate({ id: editingItem.id, data: values });
    } else {
      createItemMutation.mutate(values);
    }
  };

  // ============================================
  // ITEM TABLE COLUMNS
  // ============================================

  const itemColumns = [
    {
      title: '#',
      dataIndex: 'sortOrder',
      width: 50,
      render: (_: number, __: MenuItem, index: number) => index + 1,
    },
    {
      title: t('serviceMenu.image'),
      dataIndex: 'imageUrl',
      width: 70,
      render: (url: string, record: MenuItem) => url ? (
        <img
          src={url}
          alt={record.itemName}
          style={{ width: 50, height: 50, borderRadius: 6, objectFit: 'cover' }}
        />
      ) : (
        <div style={{ width: 50, height: 50, borderRadius: 6, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#bbb', fontSize: 11 }}>
          No img
        </div>
      ),
    },
    {
      title: t('serviceMenu.itemName'),
      dataIndex: 'itemName',
      render: (name: string, record: MenuItem) => (
        <div>
          <div style={{ fontWeight: 500 }}>{name}</div>
          {record.itemNameEn && record.itemNameEn !== name && (
            <Text type="secondary" style={{ fontSize: 12 }}>{record.itemNameEn}</Text>
          )}
          {record.description && (
            <Text type="secondary" style={{ fontSize: 11, display: 'block', maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{record.description}</Text>
          )}
        </div>
      ),
    },
    {
      title: t('serviceMenu.price'),
      dataIndex: 'price',
      width: 130,
      render: (price: number, record: MenuItem) => (
        <Text strong style={{ color: '#f5222d' }}>
          {Number(price).toLocaleString()} {record.currency}
        </Text>
      ),
    },
    {
      title: t('common.status'),
      dataIndex: 'isActive',
      width: 80,
      render: (active: boolean) => (
        <Tag color={active ? 'green' : 'default'}>{active ? 'ON' : 'OFF'}</Tag>
      ),
    },
    {
      title: t('common.actions'),
      width: 100,
      render: (_: unknown, record: MenuItem) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEditItem(record)} />
          <Popconfirm
            title={t('serviceMenu.confirmDeleteItem')}
            onConfirm={() => deleteItemMutation.mutate(record.id)}
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // ============================================
  // RENDER
  // ============================================

  if (!selectedHotelId) {
    return (
      <div>
        <PageHeader title={t('serviceMenu.title')} />
        <Alert message={t('common.selectHotelFirst')} type="warning" showIcon />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t('serviceMenu.title')}
        extra={
          <Button
            icon={<ReloadOutlined />}
            onClick={() => queryClient.invalidateQueries({ queryKey: ['menuCategories', selectedServiceId] })}
            disabled={!selectedServiceId}
          >
            {t('common.refresh')}
          </Button>
        }
      />

      {/* Service Selector */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Space>
          <Text strong>{t('serviceMenu.selectService')}:</Text>
          <Select
            placeholder={t('serviceMenu.selectService')}
            style={{ width: 400 }}
            loading={servicesLoading}
            value={selectedServiceId}
            onChange={(val) => { setSelectedServiceId(val); setSelectedCategoryId(null); }}
            showSearch
            optionFilterProp="label"
            options={services.map(s => ({
              value: s.id,
              label: `${s.serviceCode} - ${s.serviceName}`,
            }))}
            allowClear
          />
        </Space>
      </Card>

      {!selectedServiceId ? (
        <Empty description={t('serviceMenu.noService')} />
      ) : (
        <Row gutter={16}>
          {/* LEFT: Categories */}
          <Col xs={24} md={8}>
            <Card
              title={
                <Space>
                  <AppstoreOutlined />
                  {t('serviceMenu.categories')} ({categories.length})
                </Space>
              }
              extra={
                <Button type="primary" size="small" icon={<PlusOutlined />} onClick={handleAddCategory}>
                  {t('common.add')}
                </Button>
              }
              styles={{ body: { padding: 0 } }}
            >
              <Spin spinning={categoriesLoading}>
                {categories.length === 0 ? (
                  <Empty description={t('serviceMenu.noCategories')} style={{ padding: 24 }} />
                ) : (
                  categories.map(cat => (
                    <div
                      key={cat.id}
                      onClick={() => setSelectedCategoryId(cat.id)}
                      style={{
                        padding: '12px 16px',
                        cursor: 'pointer',
                        borderBottom: '1px solid #f0f0f0',
                        backgroundColor: selectedCategoryId === cat.id ? '#e6f4ff' : 'transparent',
                        transition: 'background-color 0.2s',
                      }}
                    >
                      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        {/* Category thumbnail */}
                        {cat.imageUrl && (
                          <img
                            src={cat.imageUrl}
                            alt={cat.categoryName}
                            style={{
                              width: 56,
                              height: 56,
                              borderRadius: 8,
                              objectFit: 'cover',
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 500 }}>{cat.categoryName}</div>
                          {cat.description && (
                            <Text type="secondary" style={{ fontSize: 12, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cat.description}</Text>
                          )}
                          <div style={{ marginTop: 4 }}>
                            <Tag color={cat.isActive ? 'green' : 'default'} style={{ fontSize: 11 }}>
                              {cat.isActive ? 'Active' : 'Inactive'}
                            </Tag>
                            <Tag color="blue" style={{ fontSize: 11 }}>
                              {cat.items.length} {t('serviceMenu.items')}
                            </Tag>
                          </div>
                        </div>
                        <Space size="small" onClick={e => e.stopPropagation()} style={{ flexShrink: 0 }}>
                          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => handleEditCategory(cat)} />
                          <Popconfirm
                            title={t('serviceMenu.confirmDeleteCategory')}
                            onConfirm={() => {
                              if (selectedCategoryId === cat.id) setSelectedCategoryId(null);
                              deleteCategoryMutation.mutate(cat.id);
                            }}
                          >
                            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                          </Popconfirm>
                        </Space>
                      </div>
                    </div>
                  ))
                )}
              </Spin>
            </Card>
          </Col>

          {/* RIGHT: Items */}
          <Col xs={24} md={16}>
            <Card
              title={
                <Space>
                  <UnorderedListOutlined />
                  {selectedCategory
                    ? `${selectedCategory.categoryName} - ${t('serviceMenu.items')} (${items.length})`
                    : t('serviceMenu.items')
                  }
                </Space>
              }
              extra={
                selectedCategoryId && (
                  <Button type="primary" size="small" icon={<PlusOutlined />} onClick={handleAddItem}>
                    {t('serviceMenu.addItem')}
                  </Button>
                )
              }
            >
              {!selectedCategoryId ? (
                <Empty description={t('serviceMenu.selectCategory')} />
              ) : (
                <Table
                  dataSource={items}
                  columns={itemColumns}
                  rowKey="id"
                  size="small"
                  pagination={false}
                />
              )}
            </Card>
          </Col>
        </Row>
      )}

      {/* Category Modal */}
      <Modal
        title={editingCategory ? t('serviceMenu.editCategory') : t('serviceMenu.addCategory')}
        open={categoryModalOpen}
        onOk={handleCategorySubmit}
        onCancel={() => { setCategoryModalOpen(false); setEditingCategory(null); categoryForm.resetFields(); }}
        confirmLoading={createCategoryMutation.isPending || updateCategoryMutation.isPending}
        width={500}
      >
        <Form form={categoryForm} layout="vertical">
          <Form.Item name="categoryName" label={t('serviceMenu.categoryName')} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="categoryNameEn" label={t('serviceMenu.categoryNameEn')}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="categoryNameVi" label={t('serviceMenu.categoryNameVi')}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label={t('common.description')}>
            <TextArea rows={2} />
          </Form.Item>
          <Form.Item name="imageUrl" label={t('serviceMenu.imageUrl')}>
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item noStyle shouldUpdate={(prev, cur) => prev.imageUrl !== cur.imageUrl}>
            {({ getFieldValue }) => {
              const url = getFieldValue('imageUrl');
              return url ? (
                <div style={{ marginBottom: 16, textAlign: 'center' }}>
                  <img src={url} alt="preview" style={{ maxWidth: '100%', maxHeight: 150, borderRadius: 8, objectFit: 'cover' }} />
                </div>
              ) : null;
            }}
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="sortOrder" label={t('serviceMenu.sortOrder')}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="isActive" label={t('common.status')} valuePropName="checked" initialValue={true}>
                <Switch checkedChildren="ON" unCheckedChildren="OFF" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Item Modal */}
      <Modal
        title={editingItem ? t('serviceMenu.editItem') : t('serviceMenu.addItem')}
        open={itemModalOpen}
        onOk={handleItemSubmit}
        onCancel={() => { setItemModalOpen(false); setEditingItem(null); itemForm.resetFields(); }}
        confirmLoading={createItemMutation.isPending || updateItemMutation.isPending}
        width={550}
      >
        <Form form={itemForm} layout="vertical">
          <Form.Item name="itemName" label={t('serviceMenu.itemName')} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="itemNameEn" label={t('serviceMenu.itemNameEn')}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="itemNameVi" label={t('serviceMenu.itemNameVi')}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label={t('common.description')}>
            <TextArea rows={2} />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="price" label={t('serviceMenu.price')} rules={[{ required: true }]}>
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={value => Number(value!.replace(/,/g, '')) as 0}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="currency" label={t('serviceMenu.currency')} initialValue="VND">
                <Select options={[
                  { value: 'VND', label: 'VND' },
                  { value: 'USD', label: 'USD' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="imageUrl" label={t('serviceMenu.imageUrl')}>
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item noStyle shouldUpdate={(prev, cur) => prev.imageUrl !== cur.imageUrl}>
            {({ getFieldValue }) => {
              const url = getFieldValue('imageUrl');
              return url ? (
                <div style={{ marginBottom: 16, textAlign: 'center' }}>
                  <img src={url} alt="preview" style={{ maxWidth: '100%', maxHeight: 150, borderRadius: 8, objectFit: 'cover' }} />
                </div>
              ) : null;
            }}
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="sortOrder" label={t('serviceMenu.sortOrder')}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="isActive" label={t('common.status')} valuePropName="checked" initialValue={true}>
                <Switch checkedChildren="ON" unCheckedChildren="OFF" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default ServiceMenuPage;
