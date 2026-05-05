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
  Upload,
  Progress,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  SearchOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  UploadOutlined,
  SoundOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { songsApi, uploadApi, Song } from '../api/songs';
import { useAuth } from '../contexts/AuthContext';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader, EmptyState } from '../components/common';

const { Text } = Typography;

const SongsPage: React.FC = () => {
  const { hasPermission, canEditHotel, canDeleteHotel } = useAuth();
  const { selectedHotelId } = useHotel();
  const { t } = useTranslation();

  const canEdit = canEditHotel(selectedHotelId);
  const canDelete = canDeleteHotel(selectedHotelId);
  const queryClient = useQueryClient();
  const [searchText, setSearchText] = useState('');
  const [genreFilter, setGenreFilter] = useState<string | undefined>();
  const [songTypeFilter, setSongTypeFilter] = useState<string | undefined>();
  const [isActiveFilter, setIsActiveFilter] = useState<boolean | undefined>();
  const [isDefaultFilter, setIsDefaultFilter] = useState<boolean | undefined>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Song | null>(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20 });
  const [audioUploading, setAudioUploading] = useState(false);
  const [uploadPercent, setUploadPercent] = useState(0);
  const fileUrl = Form.useWatch('fileUrl', form);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['songs', selectedHotelId, pagination, searchText, genreFilter, songTypeFilter, isActiveFilter, isDefaultFilter],
    queryFn: () =>
      songsApi.list({
        hotelId: selectedHotelId || undefined,
        page: pagination.current,
        limit: pagination.pageSize,
        search: searchText || undefined,
        genre: genreFilter,
        songType: songTypeFilter,
        isActive: isActiveFilter,
        isDefaultPlaylist: isDefaultFilter,
      }),
    enabled: !!selectedHotelId,
  });

  const createMutation = useMutation({
    mutationFn: songsApi.create,
    onSuccess: () => {
      message.success(t('songs.createSuccess'));
      setIsModalOpen(false);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['songs'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || t('songs.createError'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => songsApi.update(id, data),
    onSuccess: () => {
      message.success(t('songs.updateSuccess'));
      setIsModalOpen(false);
      setEditingRecord(null);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['songs'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || t('songs.updateError'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: songsApi.delete,
    onSuccess: () => {
      message.success(t('songs.deleteSuccess'));
      queryClient.invalidateQueries({ queryKey: ['songs'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || t('songs.deleteError'));
    },
  });

  const toggleDefaultMutation = useMutation({
    mutationFn: ({ id, value }: { id: number; value: boolean }) =>
      songsApi.update(id, { isDefaultPlaylist: value }),
    onSuccess: () => {
      message.success(t('songs.updateSuccess'));
      queryClient.invalidateQueries({ queryKey: ['songs'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || t('songs.updateError'));
    },
  });

  const handleAudioUpload = async (options: any) => {
    const { file, onSuccess, onError } = options;
    setAudioUploading(true);
    setUploadPercent(0);
    try {
      // Simulate progress for UX
      const interval = setInterval(() => {
        setUploadPercent((prev) => (prev < 85 ? prev + 10 : prev));
      }, 200);

      const result = await uploadApi.uploadAudio(file as File);

      clearInterval(interval);
      setUploadPercent(100);
      form.setFieldValue('fileUrl', result.url);

      // Auto-fill duration if not set
      if (!form.getFieldValue('durationSeconds') && result.size) {
        // rough estimate: mp3 ~1MB/min → skip, let user fill
      }

      message.success(`Upload thành công: ${result.originalName}`);
      onSuccess(result);
    } catch (err: any) {
      message.error(err?.response?.data?.error?.message || 'Upload thất bại');
      onError(err);
    } finally {
      setAudioUploading(false);
      setTimeout(() => setUploadPercent(0), 1500);
    }
  };

  const handleCreate = () => {
    setEditingRecord(null);
    form.resetFields();
    form.setFieldsValue({ ebotHotelId: selectedHotelId, isActive: true, isDefaultPlaylist: false, sortOrder: 0, songType: 'background' });
    setIsModalOpen(true);
  };

  const handleEdit = (record: Song) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    if (editingRecord) {
      const { ebotHotelId, ...updateData } = values;
      updateMutation.mutate({ id: editingRecord.id, data: updateData });
    } else {
      createMutation.mutate(values);
    }
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return '-';
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  const getGenreColor = (genre: string) => {
    const colors: Record<string, string> = {
      pop: 'blue',
      rock: 'red',
      jazz: 'gold',
      classical: 'purple',
      lounge: 'cyan',
      acoustic: 'green',
      electronic: 'magenta',
      ambient: 'geekblue',
    };
    return colors[genre] || 'default';
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 70,
    },
    {
      title: t('songs.title_field'),
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Song) => (
        <Space direction="vertical" size={0}>
          <Text strong>{text}</Text>
          {record.artist && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.artist}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: t('songs.genre'),
      dataIndex: 'genre',
      key: 'genre',
      width: 120,
      render: (genre: string | null) =>
        genre ? <Tag color={getGenreColor(genre)}>{genre}</Tag> : <Text type="secondary">-</Text>,
    },
    {
      title: t('songs.songType'),
      dataIndex: 'songType',
      key: 'songType',
      width: 130,
      render: (val: string) => {
        const colorMap: Record<string, string> = {
          background: 'default',
          welcome: 'blue',
          spa: 'purple',
          dining: 'orange',
          sleep: 'cyan',
          exercise: 'green',
          noon_nap: 'lime',
        };
        const typeKey = val.split('_').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join('');
        return val ? <Tag color={colorMap[val] || 'default'}>{t(`songs.songType${typeKey}`) || val}</Tag> : <Text type="secondary">-</Text>;
      },
    },
    {
      title: t('songs.duration'),
      dataIndex: 'durationSeconds',
      key: 'durationSeconds',
      width: 100,
      render: (seconds: number | null) => <Text>{formatDuration(seconds)}</Text>,
    },
    {
      title: t('songs.sortOrder'),
      dataIndex: 'sortOrder',
      key: 'sortOrder',
      width: 80,
    },
    {
      title: t('songs.isDefaultPlaylist'),
      dataIndex: 'isDefaultPlaylist',
      key: 'isDefaultPlaylist',
      width: 130,
      render: (val: boolean, record: Song) => {
        const allowToggle = hasPermission('services.update') && canEdit;
        return (
          <Tooltip title={t('songs.isDefaultPlaylistDesc')}>
            <Switch
              size="small"
              checked={!!val}
              disabled={!allowToggle}
              loading={
                toggleDefaultMutation.isPending &&
                toggleDefaultMutation.variables?.id === record.id
              }
              onChange={(checked) =>
                toggleDefaultMutation.mutate({ id: record.id, value: checked })
              }
              checkedChildren={t('common.yes')}
              unCheckedChildren={t('common.no')}
            />
          </Tooltip>
        );
      },
    },
    {
      title: t('common.status'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive: boolean) =>
        isActive ? (
          <Tag icon={<CheckCircleOutlined />} color="success">
            {t('common.active')}
          </Tag>
        ) : (
          <Tag icon={<CloseCircleOutlined />} color="default">
            {t('common.inactive')}
          </Tag>
        ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 120,
      render: (_: any, record: Song) => (
        <Space>
          {hasPermission('services.update') && canEdit && (
            <Tooltip title={t('common.edit')}>
              <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
            </Tooltip>
          )}
          {hasPermission('services.delete') && canDelete && (
            <Popconfirm
              title={t('songs.deleteSong')}
              description={t('songs.deleteConfirm')}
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
          title={t('songs.selectHotelFirst')}
          description={t('songs.selectHotelFirstDesc')}
        />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <PageHeader
        title={t('songs.pageTitle')}
        subtitle={t('songs.subtitle')}
      />

      <Card>
        <Row gutter={[16, 8]} style={{ marginBottom: 16 }}>
          <Col flex="auto">
            <Space wrap>
              <Input
                placeholder={t('songs.searchPlaceholder')}
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ width: 260 }}
                allowClear
              />
              <Select
                placeholder={t('songs.genre')}
                value={genreFilter}
                onChange={setGenreFilter}
                allowClear
                style={{ width: 140 }}
                options={[
                  { value: 'pop', label: 'Pop' },
                  { value: 'rock', label: 'Rock' },
                  { value: 'jazz', label: 'Jazz' },
                  { value: 'classical', label: 'Classical' },
                  { value: 'lounge', label: 'Lounge' },
                  { value: 'acoustic', label: 'Acoustic' },
                  { value: 'electronic', label: 'Electronic' },
                  { value: 'ambient', label: 'Ambient' },
                ]}
              />
              <Select
                placeholder={t('songs.filterSongType')}
                value={songTypeFilter}
                onChange={setSongTypeFilter}
                allowClear
                style={{ width: 160 }}
                options={[
                  { value: 'background', label: t('songs.songTypeBackground') },
                  { value: 'welcome',    label: t('songs.songTypeWelcome') },
                  { value: 'spa',        label: t('songs.songTypeSpa') },
                  { value: 'dining',     label: t('songs.songTypeDining') },
                  { value: 'sleep',      label: t('songs.songTypeSleep') },
                  { value: 'exercise',   label: t('songs.songTypeExercise') },
                  { value: 'noon_nap',   label: t('songs.songTypeNoonNap') },
                ]}
              />
              <Select
                placeholder={t('songs.filterStatus')}
                value={isActiveFilter}
                onChange={setIsActiveFilter}
                allowClear
                style={{ width: 140 }}
                options={[
                  { value: true,  label: t('songs.statusActive') },
                  { value: false, label: t('songs.statusInactive') },
                ]}
              />
              <Select
                placeholder={t('songs.filterDefaultPlaylist')}
                value={isDefaultFilter}
                onChange={setIsDefaultFilter}
                allowClear
                style={{ width: 170 }}
                options={[
                  { value: true,  label: t('songs.defaultPlaylistYes') },
                  { value: false, label: t('songs.defaultPlaylistNo') },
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
                  {t('songs.addSong')}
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
          scroll={{ x: 900 }}
        />
      </Card>

      <Modal
        title={editingRecord ? t('songs.editSong') : t('songs.createSong')}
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
          <Form.Item name="ebotHotelId" hidden>
            <InputNumber />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="title"
                label={t('songs.title_field')}
                rules={[{ required: true, message: t('validation.required') }]}
              >
                <Input placeholder={t('songs.titlePlaceholder')} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="genre" label={t('songs.genre')}>
                <Select
                  placeholder={t('common.select')}
                  allowClear
                  options={[
                    { value: 'pop', label: 'Pop' },
                    { value: 'rock', label: 'Rock' },
                    { value: 'jazz', label: 'Jazz' },
                    { value: 'classical', label: 'Classical' },
                    { value: 'lounge', label: 'Lounge' },
                    { value: 'acoustic', label: 'Acoustic' },
                    { value: 'electronic', label: 'Electronic' },
                    { value: 'ambient', label: 'Ambient' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="songType" label={t('songs.songType')} rules={[{ required: true, message: t('validation.required') }]}>
                <Select
                  options={[
                    { value: 'background', label: t('songs.songTypeBackground') },
                    { value: 'welcome',    label: t('songs.songTypeWelcome') },
                    { value: 'spa',        label: t('songs.songTypeSpa') },
                    { value: 'dining',     label: t('songs.songTypeDining') },
                    { value: 'sleep',      label: t('songs.songTypeSleep') },
                    { value: 'exercise',   label: t('songs.songTypeExercise') },
                    { value: 'noon_nap',   label: t('songs.songTypeNoonNap') },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="artist" label={t('songs.artist')}>
                <Input placeholder={t('songs.artistPlaceholder')} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="fileUrl" label={t('songs.fileUrl')}>
                <Space.Compact style={{ width: '100%' }}>
                  <Input placeholder="https://... hoặc upload bên phải" />
                  <Upload
                    accept=".mp3,.wav,.m4a,.ogg,.aac"
                    showUploadList={false}
                    customRequest={handleAudioUpload}
                    disabled={audioUploading}
                  >
                    <Tooltip title="Upload file nhạc (mp3, wav, m4a, ogg, aac — tối đa 50MB)">
                      <Button icon={<UploadOutlined />} loading={audioUploading}>
                        Upload
                      </Button>
                    </Tooltip>
                  </Upload>
                </Space.Compact>
              </Form.Item>
              {audioUploading && (
                <Progress percent={uploadPercent} size="small" style={{ marginTop: -8 }} />
              )}
              {!audioUploading && fileUrl && (
                <div style={{ marginTop: -8, marginBottom: 8 }}>
                  <Space align="center">
                    <SoundOutlined style={{ color: '#1677ff' }} />
                    <audio
                      controls
                      src={fileUrl}
                      style={{ height: 32, maxWidth: 280, verticalAlign: 'middle' }}
                    />
                  </Space>
                </div>
              )}
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="durationSeconds" label={t('songs.duration')}>
                <InputNumber min={0} style={{ width: '100%' }} placeholder="180" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="sortOrder" label={t('songs.sortOrder')}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="isActive" label={t('common.status')} valuePropName="checked">
                <Switch
                  checkedChildren={t('common.active')}
                  unCheckedChildren={t('common.inactive')}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="isDefaultPlaylist" label={t('songs.isDefaultPlaylist')} valuePropName="checked"
                tooltip={t('songs.isDefaultPlaylistDesc')}>
                <Switch
                  checkedChildren={t('common.yes')}
                  unCheckedChildren={t('common.no')}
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

export default SongsPage;
