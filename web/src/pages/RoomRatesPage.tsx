import React, { useState, useMemo } from 'react';
import {
  Table,
  Space,
  Button,
  Modal,
  Form,
  InputNumber,
  Select,
  DatePicker,
  message,
  Card,
  Row,
  Col,
  Tooltip,
  Popconfirm,
  Tag,
  Typography,
  Alert,
} from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  ReloadOutlined,
  CalendarOutlined,
  DollarOutlined,
  LeftOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs, { Dayjs } from 'dayjs';
import { roomRatesApi, RoomRate, BulkRateItem } from '../api/roomRates';
import { roomTypesApi } from '../api/rooms';
import { RoomType } from '../types';
import { useHotel } from '../contexts/HotelContext';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader } from '../components/common';
import type { ColumnsType } from 'antd/es/table';

const { Text } = Typography;
const { RangePicker } = DatePicker;

// Calendar view for room rates
const RateCalendar: React.FC<{
  hotelId: number;
  roomTypes: RoomType[];
  selectedRoomTypeId: number | null;
  onEdit: (rate: RoomRate) => void;
  canEdit: boolean;
}> = ({ hotelId, roomTypes, selectedRoomTypeId, onEdit, canEdit }) => {
  const [currentMonth, setCurrentMonth] = useState<Dayjs>(dayjs().startOf('month'));

  const startDate = currentMonth.startOf('month');
  const endDate = currentMonth.endOf('month');

  const { data: ratesData } = useQuery({
    queryKey: ['roomRates', hotelId, selectedRoomTypeId, startDate.format('YYYY-MM-DD'), endDate.format('YYYY-MM-DD')],
    queryFn: () => roomRatesApi.list({
      ebotHotelId: hotelId,
      ebotRoomTypeId: selectedRoomTypeId || undefined,
      dateFrom: startDate.format('YYYY-MM-DD'),
      dateTo: endDate.format('YYYY-MM-DD'),
      limit: 100,
    }),
    enabled: !!hotelId,
  });

  // Group rates by date and room type
  const ratesByDateAndType = useMemo(() => {
    const map: Record<string, Record<string, RoomRate>> = {};
    (ratesData?.data.items || []).forEach(rate => {
      if (!map[rate.date]) map[rate.date] = {};
      map[rate.date][rate.ebotRoomTypeId] = rate;
    });
    return map;
  }, [ratesData]);

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const days: Dayjs[] = [];
    let day = startDate;
    while (day.isBefore(endDate) || day.isSame(endDate, 'day')) {
      days.push(day);
      day = day.add(1, 'day');
    }
    return days;
  }, [startDate, endDate]);

  // Filter room types to show
  const displayRoomTypes = selectedRoomTypeId
    ? roomTypes.filter(rt => rt.id === selectedRoomTypeId)
    : roomTypes;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN').format(price);
  };

  const getWeekdayLabel = (day: Dayjs) => {
    const labels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    return labels[day.day()];
  };

  const isWeekend = (day: Dayjs) => day.day() === 0 || day.day() === 6;
  const isToday = (day: Dayjs) => day.isSame(dayjs(), 'day');

  return (
    <div>
      {/* Month Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Space>
          <Button icon={<LeftOutlined />} onClick={() => setCurrentMonth(m => m.subtract(1, 'month'))}>
            Tháng trước
          </Button>
          <Button onClick={() => setCurrentMonth(dayjs().startOf('month'))}>
            Tháng này
          </Button>
          <Button onClick={() => setCurrentMonth(m => m.add(1, 'month'))}>
            Tháng sau <RightOutlined />
          </Button>
        </Space>
        <Text strong style={{ fontSize: 18 }}>
          {currentMonth.format('MMMM YYYY')}
        </Text>
      </div>

      {/* Calendar Grid */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 800 }}>
          <thead>
            <tr style={{ backgroundColor: '#fafafa' }}>
              <th style={{ padding: '8px 12px', border: '1px solid #f0f0f0', minWidth: 150, textAlign: 'left' }}>
                Loại phòng
              </th>
              {calendarDays.map(day => (
                <th
                  key={day.format('YYYY-MM-DD')}
                  style={{
                    padding: '4px 2px',
                    border: '1px solid #f0f0f0',
                    minWidth: 70,
                    textAlign: 'center',
                    backgroundColor: isToday(day) ? '#e6f7ff' : isWeekend(day) ? '#fff7e6' : '#fafafa',
                  }}
                >
                  <div style={{ fontSize: 11, color: '#888' }}>{getWeekdayLabel(day)}</div>
                  <div style={{ fontWeight: isToday(day) ? 600 : 400 }}>{day.format('DD')}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayRoomTypes.map(roomType => (
              <tr key={roomType.id}>
                <td style={{ padding: '8px 12px', border: '1px solid #f0f0f0', fontWeight: 500 }}>
                  <div>{roomType.roomTypeName}</div>
                  <div style={{ fontSize: 11, color: '#888' }}>
                    Giá gốc: {formatPrice(Number(roomType.basePrice))} đ
                  </div>
                </td>
                {calendarDays.map(day => {
                  const dateStr = day.format('YYYY-MM-DD');
                  const rate = ratesByDateAndType[dateStr]?.[String(roomType.id)];
                  const hasRate = !!rate;
                  const basePrice = Number(roomType.basePrice);
                  const currentRate = rate?.rate || basePrice;
                  const isHigher = hasRate && rate.rate > basePrice;
                  const isLower = hasRate && rate.rate < basePrice;

                  return (
                    <td
                      key={dateStr}
                      style={{
                        padding: '4px',
                        border: '1px solid #f0f0f0',
                        textAlign: 'center',
                        cursor: canEdit ? 'pointer' : 'default',
                        backgroundColor: isToday(day) ? '#e6f7ff' : isWeekend(day) ? '#fffbe6' : undefined,
                      }}
                      onClick={() => {
                        if (canEdit && rate) {
                          onEdit(rate);
                        }
                      }}
                    >
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: hasRate ? 600 : 400,
                          color: isHigher ? '#cf1322' : isLower ? '#389e0d' : hasRate ? '#1890ff' : '#999',
                        }}
                      >
                        {formatPrice(currentRate)}
                      </div>
                      {hasRate && rate.availableRooms !== undefined && (
                        <div style={{ fontSize: 10, color: rate.availableRooms > 0 ? '#52c41a' : '#ff4d4f' }}>
                          {rate.availableRooms} phòng
                        </div>
                      )}
                      {!hasRate && (
                        <div style={{ fontSize: 10, color: '#d9d9d9' }}>-</div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div style={{ marginTop: 16, display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        <span><Tag color="red">Giá cao hơn gốc</Tag></span>
        <span><Tag color="green">Giá thấp hơn gốc</Tag></span>
        <span><Tag color="blue">Giá tùy chỉnh</Tag></span>
        <span><Tag>Giá gốc (chưa thiết lập)</Tag></span>
      </div>
    </div>
  );
};

const RoomRatesPage: React.FC = () => {
  const { hasPermission, canEditHotel, canDeleteHotel } = useAuth();
  const { selectedHotelId } = useHotel();

  // Check hotel-level permissions
  const canEdit = canEditHotel(selectedHotelId);
  const canDelete = canDeleteHotel(selectedHotelId);

  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('calendar');
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState<number | null>(null);
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>([
    dayjs().startOf('month'),
    dayjs().endOf('month'),
  ]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<RoomRate | null>(null);
  const [form] = Form.useForm();
  const [bulkForm] = Form.useForm();

  // Fetch room types
  const { data: roomTypesData } = useQuery({
    queryKey: ['roomTypes', selectedHotelId],
    queryFn: () => roomTypesApi.list({ ebot_hotel_id: selectedHotelId || undefined }),
    enabled: !!selectedHotelId,
  });

  const roomTypes = roomTypesData?.data.items || [];

  // Fetch room rates (for table view)
  const { data: ratesData, isLoading, refetch } = useQuery({
    queryKey: ['roomRates', selectedHotelId, selectedRoomTypeId, dateRange?.[0]?.format('YYYY-MM-DD'), dateRange?.[1]?.format('YYYY-MM-DD')],
    queryFn: () => roomRatesApi.list({
      ebotHotelId: selectedHotelId!,
      ebotRoomTypeId: selectedRoomTypeId || undefined,
      dateFrom: dateRange?.[0]?.format('YYYY-MM-DD'),
      dateTo: dateRange?.[1]?.format('YYYY-MM-DD'),
      limit: 100,
    }),
    enabled: !!selectedHotelId && viewMode === 'table',
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: any) => roomRatesApi.create(data),
    onSuccess: () => {
      message.success('Tạo giá phòng thành công');
      queryClient.invalidateQueries({ queryKey: ['roomRates'] });
      handleCloseModal();
    },
    onError: (error: any) => {
      if (error.response?.status === 409) {
        message.error('Giá cho ngày này đã tồn tại. Vui lòng sử dụng chức năng cập nhật hàng loạt.');
      } else {
        message.error(error.response?.data?.error?.message || 'Tạo giá phòng thất bại');
      }
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => roomRatesApi.update(id, data),
    onSuccess: () => {
      message.success('Cập nhật giá phòng thành công');
      queryClient.invalidateQueries({ queryKey: ['roomRates'] });
      handleCloseModal();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || 'Cập nhật giá phòng thất bại');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => roomRatesApi.delete(id),
    onSuccess: () => {
      message.success('Xóa giá phòng thành công');
      queryClient.invalidateQueries({ queryKey: ['roomRates'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || 'Xóa giá phòng thất bại');
    },
  });

  const bulkUpsertMutation = useMutation({
    mutationFn: (data: any) => roomRatesApi.bulkUpsert(data),
    onSuccess: (response) => {
      const result = response.data;
      message.success(`Đã tạo ${result.created} và cập nhật ${result.updated} giá phòng`);
      if (result.errors.length > 0) {
        message.warning(`${result.errors.length} lỗi xảy ra`);
      }
      queryClient.invalidateQueries({ queryKey: ['roomRates'] });
      setIsBulkModalOpen(false);
      bulkForm.resetFields();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error?.message || 'Cập nhật hàng loạt thất bại');
    },
  });

  const handleOpenModal = (record?: RoomRate) => {
    setEditingRecord(record || null);
    if (record) {
      form.setFieldsValue({
        ebotRoomTypeId: Number(record.ebotRoomTypeId),
        date: dayjs(record.date),
        rate: record.rate,
        availableRooms: record.availableRooms,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        ebotRoomTypeId: selectedRoomTypeId,
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRecord(null);
    form.resetFields();
  };

  const handleSubmit = (values: any) => {
    const data = {
      ebotHotelId: selectedHotelId!,
      ebotRoomTypeId: values.ebotRoomTypeId,
      date: values.date.format('YYYY-MM-DD'),
      rate: values.rate,
      availableRooms: values.availableRooms || 0,
      sourcePms: 'manual',
    };

    if (editingRecord) {
      updateMutation.mutate({
        id: editingRecord.id,
        data: {
          rate: values.rate,
          availableRooms: values.availableRooms,
        },
      });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleBulkSubmit = (values: any) => {
    const { ebotRoomTypeId, dateRange: range, rate, availableRooms } = values;

    if (!range || range.length !== 2) {
      message.error('Vui lòng chọn khoảng ngày');
      return;
    }

    const [startDate, endDate] = range;
    const rates: BulkRateItem[] = [];

    let current = startDate;
    while (current.isBefore(endDate) || current.isSame(endDate, 'day')) {
      rates.push({
        date: current.format('YYYY-MM-DD'),
        rate,
        availableRooms: availableRooms || 0,
      });
      current = current.add(1, 'day');
    }

    bulkUpsertMutation.mutate({
      ebotHotelId: selectedHotelId!,
      ebotRoomTypeId,
      rates,
      sourcePms: 'manual',
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN').format(price);
  };

  const columns: ColumnsType<RoomRate> = [
    {
      title: 'Ngày',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (date: string) => (
        <div>
          <div style={{ fontWeight: 500 }}>{dayjs(date).format('DD/MM/YYYY')}</div>
          <div style={{ fontSize: 11, color: '#888' }}>{dayjs(date).format('dddd')}</div>
        </div>
      ),
      sorter: (a, b) => dayjs(a.date).unix() - dayjs(b.date).unix(),
    },
    {
      title: 'Loại phòng',
      key: 'roomType',
      width: 180,
      render: (_, record) => (
        <div>
          <div style={{ fontWeight: 500 }}>{record.roomType?.roomTypeName || '-'}</div>
          <Tag color="blue">{record.roomType?.roomTypeCode}</Tag>
        </div>
      ),
    },
    {
      title: 'Giá phòng',
      dataIndex: 'rate',
      key: 'rate',
      width: 150,
      align: 'right',
      render: (rate: number) => (
        <Text strong style={{ color: '#1890ff' }}>
          {formatPrice(rate)} đ
        </Text>
      ),
      sorter: (a, b) => a.rate - b.rate,
    },
    {
      title: 'Số phòng trống',
      dataIndex: 'availableRooms',
      key: 'availableRooms',
      width: 130,
      align: 'center',
      render: (rooms: number) => (
        <Tag color={rooms > 0 ? 'green' : 'red'}>
          {rooms} phòng
        </Tag>
      ),
    },
    {
      title: 'Nguồn',
      dataIndex: 'sourcePms',
      key: 'sourcePms',
      width: 100,
      render: (source: string | null) => (
        <Tag color={source === 'qloapp' ? 'purple' : 'default'}>
          {source || 'manual'}
        </Tag>
      ),
    },
    {
      title: 'Cập nhật',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 150,
      render: (date: string) => dayjs(date).format('DD/MM/YYYY HH:mm'),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Space>
          {hasPermission('room_rates.update') && canEdit && (
            <Tooltip title="Chỉnh sửa">
              <Button type="text" icon={<EditOutlined />} onClick={() => handleOpenModal(record)} />
            </Tooltip>
          )}
          {hasPermission('room_rates.delete') && canDelete && (
            <Popconfirm
              title="Xác nhận xóa"
              description="Bạn có chắc chắn muốn xóa giá này?"
              onConfirm={() => deleteMutation.mutate(record.id)}
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
            >
              <Tooltip title="Xóa">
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
        <Alert
          message="Vui lòng chọn khách sạn"
          description="Bạn cần chọn một khách sạn từ menu bên trái để quản lý giá phòng."
          type="info"
          showIcon
        />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <PageHeader
        title="Quản lý Giá phòng"
        subtitle="Thiết lập và quản lý giá phòng theo từng ngày"
      />

      {/* Filters & Actions */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="Chọn loại phòng"
              style={{ width: '100%' }}
              allowClear
              value={selectedRoomTypeId}
              onChange={setSelectedRoomTypeId}
              options={roomTypes.map(rt => ({
                value: rt.id,
                label: `${rt.roomTypeName} (${rt.roomTypeCode})`,
              }))}
            />
          </Col>
          {viewMode === 'table' && (
            <Col xs={24} sm={12} md={8}>
              <RangePicker
                value={dateRange}
                onChange={(dates) => setDateRange(dates as [Dayjs, Dayjs] | null)}
                style={{ width: '100%' }}
                format="DD/MM/YYYY"
              />
            </Col>
          )}
          <Col flex="auto">
            <Space style={{ float: 'right' }}>
              <Button.Group>
                <Button
                  type={viewMode === 'calendar' ? 'primary' : 'default'}
                  icon={<CalendarOutlined />}
                  onClick={() => setViewMode('calendar')}
                >
                  Lịch
                </Button>
                <Button
                  type={viewMode === 'table' ? 'primary' : 'default'}
                  icon={<DollarOutlined />}
                  onClick={() => setViewMode('table')}
                >
                  Bảng
                </Button>
              </Button.Group>
              <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
                Làm mới
              </Button>
              {hasPermission('room_rates.create') && canEdit && (
                <>
                  <Button icon={<PlusOutlined />} onClick={() => handleOpenModal()}>
                    Thêm giá
                  </Button>
                  <Button type="primary" icon={<CalendarOutlined />} onClick={() => setIsBulkModalOpen(true)}>
                    Cập nhật hàng loạt
                  </Button>
                </>
              )}
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Content */}
      <Card>
        {viewMode === 'calendar' ? (
          <RateCalendar
            hotelId={selectedHotelId}
            roomTypes={roomTypes}
            selectedRoomTypeId={selectedRoomTypeId}
            onEdit={handleOpenModal}
            canEdit={canEdit && hasPermission('room_rates.update')}
          />
        ) : (
          <Table
            columns={columns}
            dataSource={ratesData?.data.items || []}
            rowKey="id"
            loading={isLoading}
            pagination={{
              total: ratesData?.data.total,
              pageSize: ratesData?.data.limit,
              current: ratesData?.data.page,
              showSizeChanger: true,
              showTotal: (total) => `Tổng ${total} bản ghi`,
            }}
            scroll={{ x: 900 }}
          />
        )}
      </Card>

      {/* Single Rate Modal */}
      <Modal
        title={editingRecord ? 'Cập nhật giá phòng' : 'Thêm giá phòng mới'}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="ebotRoomTypeId"
            label="Loại phòng"
            rules={[{ required: true, message: 'Vui lòng chọn loại phòng' }]}
          >
            <Select
              placeholder="Chọn loại phòng"
              disabled={!!editingRecord}
              options={roomTypes.map(rt => ({
                value: rt.id,
                label: `${rt.roomTypeName} (${rt.roomTypeCode})`,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="date"
            label="Ngày áp dụng"
            rules={[{ required: true, message: 'Vui lòng chọn ngày' }]}
          >
            <DatePicker
              format="DD/MM/YYYY"
              style={{ width: '100%' }}
              disabled={!!editingRecord}
            />
          </Form.Item>
          <Form.Item
            name="rate"
            label="Giá phòng (VND)"
            rules={[{ required: true, message: 'Vui lòng nhập giá phòng' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              step={10000}
              formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={value => value!.replace(/,/g, '') as any}
              placeholder="VD: 1,500,000"
            />
          </Form.Item>
          <Form.Item
            name="availableRooms"
            label="Số phòng trống"
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              placeholder="Số phòng còn trống"
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={handleCloseModal}>Hủy</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {editingRecord ? 'Cập nhật' : 'Tạo mới'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Bulk Upsert Modal */}
      <Modal
        title="Cập nhật giá hàng loạt"
        open={isBulkModalOpen}
        onCancel={() => {
          setIsBulkModalOpen(false);
          bulkForm.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Alert
          message="Chức năng này sẽ tạo mới hoặc cập nhật giá cho tất cả các ngày trong khoảng thời gian đã chọn."
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        <Form form={bulkForm} layout="vertical" onFinish={handleBulkSubmit}>
          <Form.Item
            name="ebotRoomTypeId"
            label="Loại phòng"
            rules={[{ required: true, message: 'Vui lòng chọn loại phòng' }]}
          >
            <Select
              placeholder="Chọn loại phòng"
              options={roomTypes.map(rt => ({
                value: rt.id,
                label: `${rt.roomTypeName} (${rt.roomTypeCode})`,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="dateRange"
            label="Khoảng ngày áp dụng"
            rules={[{ required: true, message: 'Vui lòng chọn khoảng ngày' }]}
          >
            <RangePicker
              format="DD/MM/YYYY"
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item
            name="rate"
            label="Giá phòng (VND)"
            rules={[{ required: true, message: 'Vui lòng nhập giá phòng' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              step={10000}
              formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={value => value!.replace(/,/g, '') as any}
              placeholder="VD: 1,500,000"
            />
          </Form.Item>
          <Form.Item
            name="availableRooms"
            label="Số phòng trống"
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              placeholder="Số phòng còn trống"
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => {
                setIsBulkModalOpen(false);
                bulkForm.resetFields();
              }}>
                Hủy
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={bulkUpsertMutation.isPending}
              >
                Cập nhật hàng loạt
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RoomRatesPage;
