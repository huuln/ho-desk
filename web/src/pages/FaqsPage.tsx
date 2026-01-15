import React, { useState } from 'react';
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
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
  Collapse,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  SearchOutlined,
  HomeOutlined,
  QuestionCircleOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { faqsApi } from '../api';
import { FAQ } from '../types';
import { useHotel } from '../contexts/HotelContext';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader, EmptyState } from '../components/common';

const { Text, Paragraph } = Typography;
const { TextArea } = Input;

const FaqsPage: React.FC = () => {
  const { t } = useTranslation();
  const { selectedHotelId, hotels, getSelectedPmsHotelId } = useHotel();
  const { hasPermission, canEditHotel, canDeleteHotel } = useAuth();

  // Check hotel-level permissions
  const canEdit = canEditHotel(selectedHotelId);
  const canDelete = canDeleteHotel(selectedHotelId);
  const queryClient = useQueryClient();
  const [searchText, setSearchText] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<FAQ | null>(null);
  const [viewingRecord, setViewingRecord] = useState<FAQ | null>(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20 });

  // FAQs use PMS hotel ID (sourcePmsId), not eBot hotels.id
  const pmsHotelId = getSelectedPmsHotelId();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['faqs', pmsHotelId, pagination, searchText],
    queryFn: () =>
      faqsApi.list({
        hotelId: pmsHotelId || undefined,
        page: pagination.current,
        limit: pagination.pageSize,
        search: searchText || undefined,
      }),
    enabled: !!selectedHotelId,
  });

  const createMutation = useMutation({
    mutationFn: faqsApi.create,
    onSuccess: () => {
      message.success(t('faqs.createSuccess'));
      setIsModalOpen(false);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['faqs'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || t('faqs.createError'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => faqsApi.update(id, data),
    onSuccess: () => {
      message.success(t('faqs.updateSuccess'));
      setIsModalOpen(false);
      setEditingRecord(null);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['faqs'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || t('faqs.updateError'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: faqsApi.delete,
    onSuccess: () => {
      message.success(t('faqs.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['faqs'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || t('faqs.deleteError'));
    },
  });

  const handleCreate = () => {
    setEditingRecord(null);
    form.resetFields();
    // eBot uses hotelId (PMS hotel_id) and active
    form.setFieldsValue({ hotelId: pmsHotelId, active: true, langId: 1 });
    setIsModalOpen(true);
  };

  const handleEdit = (record: FAQ) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleView = (record: FAQ) => {
    setViewingRecord(record);
    setViewModalOpen(true);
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

  // FAQs store PMS hotel_id (sourcePmsId), so lookup by that
  const getHotelName = (pmsHotelId: number) => {
    const hotel = hotels.find((h) => h.sourcePmsId === pmsHotelId);
    return hotel?.hotelName || `Hotel #${pmsHotelId}`;
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 70,
    },
    {
      title: t('faqs.question'),
      dataIndex: 'question',
      key: 'question',
      render: (text: string) => (
        <Space>
          <QuestionCircleOutlined style={{ color: '#1890ff' }} />
          <Text strong ellipsis style={{ maxWidth: 350 }}>
            {text || '-'}
          </Text>
        </Space>
      ),
    },
    {
      title: t('faqs.hotel'),
      dataIndex: 'hotelId',  // eBot uses hotelId
      key: 'hotelId',
      width: 150,
      render: (hotelId: number | null) => hotelId ? <Tag icon={<HomeOutlined />}>{getHotelName(hotelId)}</Tag> : <Tag>{t('faqs.global')}</Tag>,
    },
    {
      title: t('faqs.language'),
      dataIndex: 'langId',
      key: 'langId',
      width: 100,
      render: (langId: number | null) => <Tag>{langId === 1 ? t('faqs.vietnamese') : langId === 2 ? t('faqs.english') : `Lang #${langId}`}</Tag>,
    },
    {
      title: t('faqs.status'),
      dataIndex: 'active',  // eBot uses active
      key: 'active',
      width: 100,
      render: (active: boolean | null) =>
        active ? (
          <Tag color="success">{t('faqs.visible')}</Tag>
        ) : (
          <Tag color="default">{t('faqs.hidden')}</Tag>
        ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 150,
      render: (_: any, record: FAQ) => (
        <Space>
          <Tooltip title={t('faqs.viewDetails')}>
            <Button type="text" icon={<EyeOutlined />} onClick={() => handleView(record)} />
          </Tooltip>
          {hasPermission('faqs.update') && canEdit && (
            <Tooltip title={t('common.edit')}>
              <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
            </Tooltip>
          )}
          {hasPermission('faqs.delete') && canDelete && (
            <Popconfirm
              title={t('faqs.deleteFaq')}
              description={t('faqs.deleteConfirm')}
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
          title={t('faqs.selectHotelFirst')}
          description={t('faqs.selectHotelFirstDesc')}
        />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <PageHeader
        title={t('faqs.title')}
        subtitle={t('faqs.subtitleExtended')}
      />

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col flex="auto">
            <Input
              placeholder={t('faqs.searchPlaceholder')}
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 400 }}
              allowClear
            />
          </Col>
          <Col>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
                {t('common.refresh')}
              </Button>
              {hasPermission('faqs.create') && canEdit && (
                <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
                  {t('faqs.addFaq')}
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
          expandable={{
            expandedRowRender: (record) => (
              <Card size="small" style={{ margin: 0 }}>
                <Text strong>{t('faqs.answer')}:</Text>
                <Paragraph style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>
                  {record.answer}
                </Paragraph>
              </Card>
            ),
            rowExpandable: (record) => !!record.answer,
          }}
        />
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={editingRecord ? t('faqs.editFaq') : t('faqs.addFaq')}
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
          <Form.Item name="hotelId" label={t('faqs.hotel')} rules={[{ required: true, message: t('validation.required') }]}>
            <Select
              placeholder={t('common.select')}
              options={hotels
                .filter((h) => h.sourcePmsId) // Only show hotels with PMS mapping
                .map((h) => ({ value: h.sourcePmsId, label: h.hotelName }))}
              disabled={!!editingRecord}
            />
          </Form.Item>

          <Form.Item
            name="question"
            label={t('faqs.question')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <TextArea rows={2} placeholder={t('faqs.questionPlaceholder')} />
          </Form.Item>

          <Form.Item
            name="answer"
            label={t('faqs.answer')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <TextArea
              rows={5}
              placeholder={t('faqs.answerPlaceholder')}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="langId" label={t('faqs.language')}>
                <Select
                  placeholder={t('common.select')}
                  options={[
                    { value: 1, label: t('faqs.vietnamese') },
                    { value: 2, label: t('faqs.english') },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="active" label={t('faqs.status')} valuePropName="checked">
                <Switch checkedChildren={t('faqs.visible')} unCheckedChildren={t('faqs.hidden')} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="keywordSearch" label={t('faqs.keywordSearch')}>
            <Input placeholder={t('faqs.keywordPlaceholder')} />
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

      {/* View Modal */}
      <Modal
        title={t('faqs.faqDetails')}
        open={viewModalOpen}
        onCancel={() => {
          setViewModalOpen(false);
          setViewingRecord(null);
        }}
        footer={
          <Space>
            <Button onClick={() => setViewModalOpen(false)}>{t('common.close')}</Button>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => {
                if (viewingRecord) {
                  setViewModalOpen(false);
                  handleEdit(viewingRecord);
                }
              }}
            >
              {t('common.edit')}
            </Button>
            <Popconfirm
              title={t('faqs.deleteFaq')}
              description={t('faqs.deleteConfirm')}
              onConfirm={() => {
                if (viewingRecord) {
                  handleDelete(viewingRecord.id);
                  setViewModalOpen(false);
                  setViewingRecord(null);
                }
              }}
              okText={t('common.delete')}
              cancelText={t('common.cancel')}
              okButtonProps={{ danger: true }}
            >
              <Button danger icon={<DeleteOutlined />}>
                {t('common.delete')}
              </Button>
            </Popconfirm>
          </Space>
        }
        width={600}
      >
        {viewingRecord && (
          <Collapse
            defaultActiveKey={['1']}
            items={[
              {
                key: '1',
                label: (
                  <Space>
                    <QuestionCircleOutlined style={{ color: '#1890ff' }} />
                    <Text strong>{viewingRecord.question}</Text>
                  </Space>
                ),
                children: (
                  <div>
                    <Paragraph style={{ whiteSpace: 'pre-wrap', marginBottom: 16 }}>
                      {viewingRecord.answer}
                    </Paragraph>
                    <Space wrap>
                      <Tag color="blue">
                        {viewingRecord.langId === 1 ? t('faqs.vietnamese') : viewingRecord.langId === 2 ? t('faqs.english') : `Lang #${viewingRecord.langId}`}
                      </Tag>
                      {viewingRecord.keywordSearch && (
                        <Tag>{viewingRecord.keywordSearch}</Tag>
                      )}
                      <Tag color={viewingRecord.active ? 'success' : 'default'}>
                        {viewingRecord.active ? t('faqs.visible') : t('faqs.hidden')}
                      </Tag>
                    </Space>
                  </div>
                ),
              },
            ]}
          />
        )}
      </Modal>
    </div>
  );
};

export default FaqsPage;
