import React, { useState } from 'react';
import {
  Table,
  Card,
  Tag,
  Input,
  InputNumber,
  Select,
  Button,
  Space,
  Typography,
  Modal,
  Form,
  Row,
  Col,
  Switch,
  Popconfirm,
  Tooltip,
  DatePicker,
  message,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  TagOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { promotionsApi, CreatePromotionData } from '../api/promotions';
import { roomTypesApi } from '../api/rooms';
import { useAuth } from '../contexts/AuthContext';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader } from '../components/common';
import type { ColumnsType } from 'antd/es/table';
import type { Promotion } from '../types';

const { Text } = Typography;

const PromotionsPage: React.FC = () => {
  const { t } = useTranslation();
  const { hasPermission, canEditHotel, canDeleteHotel } = useAuth();
  const { selectedHotelId } = useHotel();
  const queryClient = useQueryClient();

  const canEdit = canEditHotel(selectedHotelId);
  const canDelete = canDeleteHotel(selectedHotelId);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchText, setSearchText] = useState('');
  const [activeFilter, setActiveFilter] = useState<boolean | undefined>();
  const [typeFilter, setTypeFilter] = useState<string | undefined>();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Promotion | null>(null);
  const [form] = Form.useForm();

  const { data: roomTypesData } = useQuery({
    queryKey: ['roomTypes', selectedHotelId],
    queryFn: () => roomTypesApi.list({ hotel_id: selectedHotelId || undefined, limit: 100 }),
    enabled: !!selectedHotelId,
  });

  const roomTypeOptions = (roomTypesData?.data?.items || []).map((rt) => ({
    value: rt.roomTypeName,
    label: rt.roomTypeName,
  }));

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['promotions', selectedHotelId, page, pageSize, searchText, activeFilter, typeFilter],
    queryFn: () =>
      promotionsApi.list({
        ebotHotelId: selectedHotelId || undefined,
        page,
        limit: pageSize,
        search: searchText || undefined,
        isActive: activeFilter,
        discountType: typeFilter,
      }),
    enabled: !!selectedHotelId,
  });

  const createMutation = useMutation({
    mutationFn: promotionsApi.create,
    onSuccess: () => {
      message.success(t('promotions.createSuccess'));
      setIsModalOpen(false);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['promotions'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('promotions.createError'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CreatePromotionData> }) =>
      promotionsApi.update(id, data),
    onSuccess: () => {
      message.success(t('promotions.updateSuccess'));
      setIsModalOpen(false);
      setEditingRecord(null);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['promotions'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('promotions.updateError'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: promotionsApi.delete,
    onSuccess: () => {
      message.success(t('promotions.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['promotions'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || t('promotions.deleteError'));
    },
  });

  const handleCreate = () => {
    setEditingRecord(null);
    form.resetFields();
    form.setFieldsValue({
      ebotHotelId: selectedHotelId,
      discountType: 'percentage',
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleEdit = (record: Promotion) => {
    setEditingRecord(record);
    form.setFieldsValue({
      ...record,
      discountValue: Number(record.discountValue),
      minAmount: record.minAmount ? Number(record.minAmount) : undefined,
      maxDiscount: record.maxDiscount ? Number(record.maxDiscount) : undefined,
      startDate: dayjs(record.startDate),
      endDate: dayjs(record.endDate),
      applicableRoomTypes: record.applicableRoomTypes
        ? record.applicableRoomTypes.split(',').map((s) => s.trim())
        : [],
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    const payload = {
      ...values,
      startDate: values.startDate.format('YYYY-MM-DD'),
      endDate: values.endDate.format('YYYY-MM-DD'),
      applicableRoomTypes: Array.isArray(values.applicableRoomTypes)
        ? values.applicableRoomTypes.join(', ')
        : values.applicableRoomTypes || null,
    };

    if (editingRecord) {
      const { ebotHotelId, ...updateData } = payload;
      updateMutation.mutate({ id: editingRecord.id, data: updateData });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  const formatDiscount = (record: Promotion) => {
    if (record.discountType === 'percentage') {
      return `${record.discountValue}%`;
    }
    return `${Number(record.discountValue).toLocaleString('vi-VN')} ₫`;
  };

  const isExpired = (endDate: string) => {
    return dayjs(endDate).isBefore(dayjs(), 'day');
  };

  const getStatusTag = (record: Promotion) => {
    if (!record.isActive) {
      return <Tag>{t('promotions.inactive')}</Tag>;
    }
    if (isExpired(record.endDate)) {
      return <Tag color="default">{t('promotions.expired')}</Tag>;
    }
    return <Tag color="success">{t('promotions.active')}</Tag>;
  };

  const columns: ColumnsType<Promotion> = [
    {
      title: t('promotions.code'),
      dataIndex: 'promotionCode',
      key: 'promotionCode',
      width: 150,
      render: (code: string) => <Tag color="blue" icon={<TagOutlined />}>{code}</Tag>,
    },
    {
      title: t('promotions.name'),
      dataIndex: 'promotionName',
      key: 'promotionName',
      width: 200,
      render: (name: string, record: Promotion) => (
        <div>
          <Text strong>{name}</Text>
          {record.description && (
            <div><Text type="secondary" style={{ fontSize: 12 }}>{record.description}</Text></div>
          )}
        </div>
      ),
    },
    {
      title: t('promotions.discountType'),
      dataIndex: 'discountType',
      key: 'discountType',
      width: 110,
      render: (type: string) => (
        <Tag color={type === 'percentage' ? 'geekblue' : 'orange'}>
          {t(`promotions.types.${type}`)}
        </Tag>
      ),
    },
    {
      title: t('promotions.discountValue'),
      key: 'discountValue',
      width: 130,
      render: (_: any, record: Promotion) => (
        <div>
          <Text strong style={{ color: '#f5222d', fontSize: 15 }}>{formatDiscount(record)}</Text>
          {record.maxDiscount && (
            <div><Text type="secondary" style={{ fontSize: 11 }}>{t('promotions.maxDiscount')}: {Number(record.maxDiscount).toLocaleString('vi-VN')} ₫</Text></div>
          )}
        </div>
      ),
    },
    {
      title: t('promotions.conditions'),
      key: 'conditions',
      width: 160,
      render: (_: any, record: Promotion) => (
        <div>
          {record.minNights && (
            <div><Text type="secondary" style={{ fontSize: 12 }}>≥ {record.minNights} {t('promotions.nights')}</Text></div>
          )}
          {record.minAmount && (
            <div><Text type="secondary" style={{ fontSize: 12 }}>≥ {Number(record.minAmount).toLocaleString('vi-VN')} ₫</Text></div>
          )}
          {record.applicableDays && (
            <div><Text type="secondary" style={{ fontSize: 12 }}>{t('promotions.days')}: {record.applicableDays}</Text></div>
          )}
          {record.applicableRoomTypes && (
            <div><Text type="secondary" style={{ fontSize: 12 }}>{record.applicableRoomTypes}</Text></div>
          )}
          {!record.minNights && !record.minAmount && !record.applicableDays && !record.applicableRoomTypes && (
            <Text type="secondary" style={{ fontSize: 12 }}>-</Text>
          )}
        </div>
      ),
    },
    {
      title: t('promotions.period'),
      key: 'period',
      width: 180,
      render: (_: any, record: Promotion) => (
        <Text style={{ fontSize: 13 }}>
          {dayjs(record.startDate).format('DD/MM/YYYY')} → {dayjs(record.endDate).format('DD/MM/YYYY')}
        </Text>
      ),
    },
    {
      title: t('promotions.usage'),
      key: 'usage',
      width: 100,
      render: (_: any, record: Promotion) => (
        <Text>
          {record.usageCount || 0}
          {record.usageLimit ? ` / ${record.usageLimit}` : ''}
        </Text>
      ),
    },
    {
      title: t('common.status'),
      key: 'status',
      width: 110,
      render: (_: any, record: Promotion) => getStatusTag(record),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 100,
      render: (_: any, record: Promotion) => (
        <Space>
          {hasPermission('services.update') && canEdit && (
            <Tooltip title={t('common.edit')}>
              <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
            </Tooltip>
          )}
          {hasPermission('services.delete') && canDelete && (
            <Popconfirm
              title={t('promotions.deletePromotion')}
              description={t('promotions.deleteConfirm')}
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
    <div>
      <PageHeader title={t('promotions.title')} subtitle={t('promotions.subtitle')} />

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col flex="auto">
            <Space wrap>
              <Input
                placeholder={t('promotions.searchPlaceholder')}
                prefix={<SearchOutlined />}
                style={{ width: 220 }}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onPressEnter={() => setPage(1)}
                allowClear
              />
              <Select
                placeholder={t('promotions.filterType')}
                allowClear
                style={{ width: 150 }}
                value={typeFilter}
                onChange={(val) => { setTypeFilter(val); setPage(1); }}
                options={[
                  { value: 'percentage', label: t('promotions.types.percentage') },
                  { value: 'fixed_amount', label: t('promotions.types.fixed_amount') },
                ]}
              />
              <Select
                placeholder={t('common.status')}
                allowClear
                style={{ width: 140 }}
                value={activeFilter}
                onChange={(val) => { setActiveFilter(val); setPage(1); }}
                options={[
                  { value: true, label: t('promotions.active') },
                  { value: false, label: t('promotions.inactive') },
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
                  {t('promotions.addPromotion')}
                </Button>
              )}
            </Space>
          </Col>
        </Row>
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={data?.data?.items || []}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: page,
            pageSize,
            total: data?.data?.total || 0,
            showSizeChanger: true,
            showTotal: (total) => `${t('common.total')}: ${total}`,
            onChange: (p, ps) => { setPage(p); setPageSize(ps); },
          }}
          scroll={{ x: 1300 }}
          size="small"
        />
      </Card>

      <Modal
        title={editingRecord ? t('promotions.editPromotion') : t('promotions.createPromotion')}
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
          <Form.Item name="ebotHotelId" hidden>
            <InputNumber />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="promotionCode"
                label={t('promotions.code')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <Input placeholder="EARLYBIRD10" disabled={!!editingRecord} />
              </Form.Item>
            </Col>
            <Col span={16}>
              <Form.Item
                name="promotionName"
                label={t('promotions.name')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <Input placeholder={t('promotions.namePlaceholder')} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="discountType"
                label={t('promotions.discountType')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <Select
                  options={[
                    { value: 'percentage', label: t('promotions.types.percentage') },
                    { value: 'fixed_amount', label: t('promotions.types.fixed_amount') },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="discountValue"
                label={t('promotions.discountValue')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <InputNumber min={0} style={{ width: '100%' }} placeholder="10" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="maxDiscount" label={t('promotions.maxDiscount')}>
                <InputNumber min={0} style={{ width: '100%' }} placeholder="5000000" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="startDate"
                label={t('promotions.startDate')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="endDate"
                label={t('promotions.endDate')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="minNights" label={t('promotions.minNights')}>
                <InputNumber min={1} style={{ width: '100%' }} placeholder="2" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="minAmount" label={t('promotions.minAmount')}>
                <InputNumber min={0} style={{ width: '100%' }} placeholder="1000000" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="usageLimit" label={t('promotions.usageLimitLabel')}>
                <InputNumber min={0} style={{ width: '100%' }} placeholder="100" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="applicableDays" label={t('promotions.applicableDays')}>
                <Input placeholder="5,6 (T6, T7)" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="applicableRoomTypes"
                label={t('promotions.applicableRoomTypes')}
                tooltip={t('promotions.allRoomTypesHint')}
              >
                <Select
                  mode="multiple"
                  allowClear
                  placeholder={t('promotions.allRoomTypes')}
                  options={roomTypeOptions}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label={t('promotions.descriptionLabel')}>
            <Input.TextArea rows={2} placeholder={t('promotions.descriptionPlaceholder')} />
          </Form.Item>

          <Form.Item name="isActive" label={t('common.status')} valuePropName="checked">
            <Switch
              checkedChildren={t('promotions.active')}
              unCheckedChildren={t('promotions.inactive')}
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => { setIsModalOpen(false); setEditingRecord(null); form.resetFields(); }}>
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

export default PromotionsPage;
