import React, { useState, useMemo } from 'react';
import {
  Card,
  Tabs,
  DatePicker,
  Select,
  Row,
  Col,
  Statistic,
  Table,
  Spin,
  Alert,
  Space,
  Progress,
  Tag,
} from 'antd';
import {
  DollarOutlined,
  HomeOutlined,
  CalendarOutlined,
  ShopOutlined,
  RiseOutlined,
  FallOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import dayjs, { Dayjs } from 'dayjs';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader } from '../components/common';
import {
  reportsApi,
  RevenueReportData,
  OccupancyReportData,
  BookingsReportData,
  ServicesReportData,
  DashboardReportData,
} from '../api/reports';

const { RangePicker } = DatePicker;

// Format currency VND
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);
};

const ReportsPage: React.FC = () => {
  const { selectedHotelId, selectedHotel } = useHotel();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>([
    dayjs().startOf('month'),
    dayjs().endOf('month'),
  ]);
  const [groupBy, setGroupBy] = useState<'day' | 'week' | 'month'>('day');

  // Build query params
  const queryParams = useMemo(() => {
    if (!selectedHotelId) return null;
    return {
      ebotHotelId: String(selectedHotelId),
      dateFrom: dateRange?.[0]?.format('YYYY-MM-DD'),
      dateTo: dateRange?.[1]?.format('YYYY-MM-DD'),
      groupBy,
    };
  }, [selectedHotelId, dateRange, groupBy]);

  // Dashboard Query
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ['reports', 'dashboard', selectedHotelId],
    queryFn: () => reportsApi.getDashboard(String(selectedHotelId)),
    enabled: !!selectedHotelId && activeTab === 'dashboard',
  });

  // Revenue Query
  const { data: revenueData, isLoading: revenueLoading } = useQuery({
    queryKey: ['reports', 'revenue', queryParams],
    queryFn: () => reportsApi.getRevenue(queryParams!),
    enabled: !!queryParams && activeTab === 'revenue',
  });

  // Occupancy Query
  const { data: occupancyData, isLoading: occupancyLoading } = useQuery({
    queryKey: ['reports', 'occupancy', queryParams],
    queryFn: () => reportsApi.getOccupancy(queryParams!),
    enabled: !!queryParams && activeTab === 'occupancy',
  });

  // Bookings Query
  const { data: bookingsData, isLoading: bookingsLoading } = useQuery({
    queryKey: ['reports', 'bookings', queryParams],
    queryFn: () => reportsApi.getBookings(queryParams!),
    enabled: !!queryParams && activeTab === 'bookings',
  });

  // Services Query
  const { data: servicesData, isLoading: servicesLoading } = useQuery({
    queryKey: ['reports', 'services', queryParams],
    queryFn: () => reportsApi.getServices(queryParams!),
    enabled: !!queryParams && activeTab === 'services',
  });

  if (!selectedHotelId) {
    return (
      <div style={{ padding: 24 }}>
        <PageHeader title="Bao cao" subtitle="Thong ke va phan tich du lieu" />
        <Alert
          message="Chua chon khach san"
          description="Vui long chon khach san tu menu dropdown de xem bao cao."
          type="info"
          showIcon
        />
      </div>
    );
  }

  // Dashboard Tab Content
  const renderDashboard = () => {
    if (dashboardLoading) return <Spin size="large" />;
    const data = dashboardData?.data as DashboardReportData | undefined;
    if (!data) return <Alert message="Khong co du lieu" type="info" />;

    return (
      <div>
        {/* Today Quick Stats */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Check-in hom nay"
                value={data.todayCheckIns}
                prefix={<CalendarOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Check-out hom nay"
                value={data.todayCheckOuts}
                prefix={<HomeOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Phong dang su dung"
                value={data.currentOccupiedRooms}
                prefix={<HomeOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Thanh toan cho xu ly"
                value={data.pendingPayments}
                formatter={(val) => formatCurrency(val as number)}
                prefix={<DollarOutlined />}
              />
            </Card>
          </Col>
        </Row>

        {/* This Month Key Metrics */}
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Doanh thu thang nay"
                value={data.totalRevenue}
                formatter={(val) => formatCurrency(val as number)}
                prefix={<DollarOutlined />}
                valueStyle={{ color: '#3f8600' }}
              />
              {data.revenueChange !== 0 && (
                <div style={{ marginTop: 8 }}>
                  {data.revenueChange >= 0 ? (
                    <Tag color="green" icon={<RiseOutlined />}>
                      +{data.revenueChange}%
                    </Tag>
                  ) : (
                    <Tag color="red" icon={<FallOutlined />}>
                      {data.revenueChange}%
                    </Tag>
                  )}
                </div>
              )}
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Dat phong thang nay"
                value={data.totalBookings}
                prefix={<CalendarOutlined />}
              />
              {data.bookingsChange !== 0 && (
                <div style={{ marginTop: 8 }}>
                  {data.bookingsChange >= 0 ? (
                    <Tag color="green" icon={<RiseOutlined />}>
                      +{data.bookingsChange}%
                    </Tag>
                  ) : (
                    <Tag color="red" icon={<FallOutlined />}>
                      {data.bookingsChange}%
                    </Tag>
                  )}
                </div>
              )}
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Cong suat phong"
                value={data.occupancyRate}
                suffix="%"
                valueStyle={{ color: data.occupancyRate >= 70 ? '#3f8600' : '#cf1322' }}
              />
              <Progress percent={Math.round(data.occupancyRate)} showInfo={false} />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="ADR (Gia TB/dem)"
                value={data.adr}
                formatter={(val) => formatCurrency(val as number)}
              />
            </Card>
          </Col>
        </Row>

        {/* Additional Metrics */}
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24} md={12}>
            <Card title="Thong tin them">
              <Row gutter={16}>
                <Col span={12}>
                  <Statistic
                    title="RevPAR"
                    value={data.revPar}
                    formatter={(val) => formatCurrency(val as number)}
                  />
                </Col>
                <Col span={12}>
                  <Statistic
                    title="Dat phong gan day"
                    value={data.recentBookingsCount}
                    suffix="booking"
                  />
                </Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card title="Check-in sap toi">
              <Statistic
                title="So khach sap check-in"
                value={data.upcomingCheckInsCount}
                prefix={<CalendarOutlined />}
              />
            </Card>
          </Col>
        </Row>
      </div>
    );
  };

  // Revenue Tab Content
  const renderRevenue = () => {
    if (revenueLoading) return <Spin size="large" />;
    const data = revenueData?.data as RevenueReportData | undefined;
    if (!data) return <Alert message="Khong co du lieu" type="info" />;

    return (
      <div>
        {/* Summary Stats */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Tong doanh thu"
                value={data.totalRevenue}
                formatter={(val) => formatCurrency(val as number)}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Doanh thu phong"
                value={data.totalRoomRevenue}
                formatter={(val) => formatCurrency(val as number)}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Doanh thu dich vu"
                value={data.totalServiceRevenue}
                formatter={(val) => formatCurrency(val as number)}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Gia tri TB/Booking"
                value={data.averageBookingValue}
                formatter={(val) => formatCurrency(val as number)}
              />
            </Card>
          </Col>
        </Row>

        {/* Revenue by Room Type */}
        <Card title="Doanh thu theo loai phong" style={{ marginTop: 16 }}>
          <Table
            dataSource={data.byRoomType}
            rowKey="roomTypeId"
            pagination={false}
            columns={[
              { title: 'Loai phong', dataIndex: 'roomTypeName', key: 'roomTypeName' },
              {
                title: 'Doanh thu',
                dataIndex: 'totalRevenue',
                key: 'totalRevenue',
                render: (val: number) => formatCurrency(val),
                sorter: (a, b) => a.totalRevenue - b.totalRevenue,
              },
              { title: 'So booking', dataIndex: 'bookingCount', key: 'bookingCount' },
              { title: 'So dem phong', dataIndex: 'nightsBooked', key: 'nightsBooked' },
            ]}
          />
        </Card>

        {/* Revenue by Channel */}
        <Card title="Doanh thu theo kenh" style={{ marginTop: 16 }}>
          <Table
            dataSource={data.byChannel}
            rowKey="channelSource"
            pagination={false}
            columns={[
              { title: 'Kenh', dataIndex: 'channelSource', key: 'channelSource' },
              {
                title: 'Doanh thu',
                dataIndex: 'totalRevenue',
                key: 'totalRevenue',
                render: (val: number) => formatCurrency(val),
              },
              { title: 'So booking', dataIndex: 'bookingCount', key: 'bookingCount' },
              {
                title: 'Ty le',
                dataIndex: 'percentage',
                key: 'percentage',
                render: (val: number) => <Progress percent={Math.round(val)} size="small" />,
              },
            ]}
          />
        </Card>
      </div>
    );
  };

  // Occupancy Tab Content
  const renderOccupancy = () => {
    if (occupancyLoading) return <Spin size="large" />;
    const data = occupancyData?.data as OccupancyReportData | undefined;
    if (!data) return <Alert message="Khong co du lieu" type="info" />;

    return (
      <div>
        {/* Summary Stats */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Cong suat phong"
                value={data.averageOccupancyRate}
                suffix="%"
                valueStyle={{ color: data.averageOccupancyRate >= 70 ? '#3f8600' : '#cf1322' }}
              />
              <Progress percent={Math.round(data.averageOccupancyRate)} showInfo={false} />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="ADR (Gia TB/dem)"
                value={data.overallAdr}
                formatter={(val) => formatCurrency(val as number)}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="RevPAR"
                value={data.overallRevPar}
                formatter={(val) => formatCurrency(val as number)}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic title="Tong so phong" value={data.totalRooms} />
            </Card>
          </Col>
        </Row>

        {/* Room Status */}
        <Card title="Trang thai phong" style={{ marginTop: 16 }}>
          <Table
            dataSource={data.roomStatusSummary}
            rowKey="status"
            pagination={false}
            columns={[
              { title: 'Trang thai', dataIndex: 'status', key: 'status' },
              { title: 'So luong', dataIndex: 'count', key: 'count' },
              {
                title: 'Ty le',
                dataIndex: 'percentage',
                key: 'percentage',
                render: (val: number) => <Progress percent={Math.round(val)} size="small" />,
              },
            ]}
          />
        </Card>

        {/* Occupancy by Room Type */}
        <Card title="Cong suat theo loai phong" style={{ marginTop: 16 }}>
          <Table
            dataSource={data.byRoomType}
            rowKey="roomTypeId"
            pagination={false}
            columns={[
              { title: 'Loai phong', dataIndex: 'roomTypeName', key: 'roomTypeName' },
              { title: 'Tong phong', dataIndex: 'totalRooms', key: 'totalRooms' },
              { title: 'Dem da dat', dataIndex: 'occupiedNights', key: 'occupiedNights' },
              {
                title: 'Cong suat',
                dataIndex: 'occupancyRate',
                key: 'occupancyRate',
                render: (val: number) => <Progress percent={Math.round(val)} size="small" />,
              },
              {
                title: 'ADR',
                dataIndex: 'adr',
                key: 'adr',
                render: (val: number) => formatCurrency(val),
              },
            ]}
          />
        </Card>
      </div>
    );
  };

  // Bookings Tab Content
  const renderBookings = () => {
    if (bookingsLoading) return <Spin size="large" />;
    const data = bookingsData?.data as BookingsReportData | undefined;
    if (!data) return <Alert message="Khong co du lieu" type="info" />;

    return (
      <div>
        {/* Summary Stats */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic title="Tong dat phong" value={data.totalBookings} />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Tong doanh thu"
                value={data.totalAmount}
                formatter={(val) => formatCurrency(val as number)}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Ty le huy"
                value={data.cancellationRate}
                suffix="%"
                valueStyle={{ color: data.cancellationRate > 10 ? '#cf1322' : '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Thoi gian luu tru TB"
                value={data.averageStayLength}
                suffix="dem"
              />
            </Card>
          </Col>
        </Row>

        {/* Booking by Status */}
        <Card title="Trang thai dat phong" style={{ marginTop: 16 }}>
          <Table
            dataSource={data.byStatus}
            rowKey="status"
            pagination={false}
            columns={[
              {
                title: 'Trang thai',
                dataIndex: 'status',
                key: 'status',
                render: (status: string) => (
                  <Tag color={status === 'confirmed' ? 'green' : status === 'pending' ? 'orange' : 'red'}>
                    {status.toUpperCase()}
                  </Tag>
                ),
              },
              { title: 'So luong', dataIndex: 'count', key: 'count' },
              {
                title: 'Tong tien',
                dataIndex: 'totalAmount',
                key: 'totalAmount',
                render: (val: number) => formatCurrency(val),
              },
              {
                title: 'Ty le',
                dataIndex: 'percentage',
                key: 'percentage',
                render: (val: number) => <Progress percent={Math.round(val)} size="small" />,
              },
            ]}
          />
        </Card>

        {/* Booking by Channel */}
        <Card title="Dat phong theo kenh" style={{ marginTop: 16 }}>
          <Table
            dataSource={data.byChannel}
            rowKey="channelSource"
            pagination={false}
            columns={[
              { title: 'Kenh', dataIndex: 'channelSource', key: 'channelSource' },
              { title: 'So luong', dataIndex: 'count', key: 'count' },
              {
                title: 'Doanh thu',
                dataIndex: 'totalAmount',
                key: 'totalAmount',
                render: (val: number) => formatCurrency(val),
              },
              {
                title: 'Ty le',
                dataIndex: 'percentage',
                key: 'percentage',
                render: (val: number) => <Progress percent={Math.round(val)} size="small" />,
              },
            ]}
          />
        </Card>

        {/* Lead Time Distribution */}
        <Card title="Thoi gian dat truoc" style={{ marginTop: 16 }}>
          <Table
            dataSource={data.leadTimeDistribution}
            rowKey="range"
            pagination={false}
            columns={[
              { title: 'Khoang thoi gian', dataIndex: 'range', key: 'range' },
              { title: 'So luong', dataIndex: 'count', key: 'count' },
              {
                title: 'Ty le',
                dataIndex: 'percentage',
                key: 'percentage',
                render: (val: number) => <Progress percent={Math.round(val)} size="small" />,
              },
            ]}
          />
        </Card>
      </div>
    );
  };

  // Services Tab Content
  const renderServices = () => {
    if (servicesLoading) return <Spin size="large" />;
    const data = servicesData?.data as ServicesReportData | undefined;
    if (!data) return <Alert message="Khong co du lieu" type="info" />;

    return (
      <div>
        {/* Summary Stats */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Doanh thu dich vu"
                value={data.totalServiceRevenue}
                formatter={(val) => formatCurrency(val as number)}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic title="Tong don hang" value={data.totalOrders} />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Gia tri TB/don"
                value={data.averageOrderValue}
                formatter={(val) => formatCurrency(val as number)}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Tong so luong ban"
                value={data.totalQuantitySold}
              />
            </Card>
          </Col>
        </Row>

        {/* Services by Category */}
        <Card title="Doanh thu theo danh muc" style={{ marginTop: 16 }}>
          <Table
            dataSource={data.byCategory}
            rowKey="category"
            pagination={false}
            columns={[
              { title: 'Danh muc', dataIndex: 'category', key: 'category' },
              {
                title: 'Doanh thu',
                dataIndex: 'totalRevenue',
                key: 'totalRevenue',
                render: (val: number) => formatCurrency(val),
              },
              { title: 'So luong', dataIndex: 'totalQuantity', key: 'totalQuantity' },
              {
                title: 'Ty le',
                dataIndex: 'percentage',
                key: 'percentage',
                render: (val: number) => <Progress percent={Math.round(val)} size="small" />,
              },
            ]}
          />
        </Card>

        {/* Top Services */}
        <Card title="Top dich vu" style={{ marginTop: 16 }}>
          <Table
            dataSource={data.topServices.map((s, i) => ({ ...s, rank: i + 1 }))}
            rowKey="serviceId"
            pagination={false}
            columns={[
              { title: '#', dataIndex: 'rank', key: 'rank', width: 50 },
              { title: 'Dich vu', dataIndex: 'serviceName', key: 'serviceName' },
              {
                title: 'Doanh thu',
                dataIndex: 'totalRevenue',
                key: 'totalRevenue',
                render: (val: number) => formatCurrency(val),
              },
              { title: 'So luong', dataIndex: 'totalQuantity', key: 'totalQuantity' },
            ]}
          />
        </Card>
      </div>
    );
  };

  return (
    <div style={{ padding: 24 }}>
      <PageHeader
        title="Bao cao"
        subtitle={`Thong ke ${selectedHotel?.hotelName || ''}`}
      />

      {/* Filters */}
      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <RangePicker
            value={dateRange}
            onChange={(dates) => setDateRange(dates as [Dayjs, Dayjs] | null)}
            format="DD/MM/YYYY"
            allowClear={false}
          />
          <Select
            value={groupBy}
            onChange={setGroupBy}
            style={{ width: 120 }}
            options={[
              { value: 'day', label: 'Theo ngay' },
              { value: 'week', label: 'Theo tuan' },
              { value: 'month', label: 'Theo thang' },
            ]}
          />
        </Space>
      </Card>

      {/* Tabs */}
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'dashboard',
              label: (
                <span>
                  <DollarOutlined /> Tong quan
                </span>
              ),
              children: renderDashboard(),
            },
            {
              key: 'revenue',
              label: (
                <span>
                  <DollarOutlined /> Doanh thu
                </span>
              ),
              children: renderRevenue(),
            },
            {
              key: 'occupancy',
              label: (
                <span>
                  <HomeOutlined /> Cong suat
                </span>
              ),
              children: renderOccupancy(),
            },
            {
              key: 'bookings',
              label: (
                <span>
                  <CalendarOutlined /> Dat phong
                </span>
              ),
              children: renderBookings(),
            },
            {
              key: 'services',
              label: (
                <span>
                  <ShopOutlined /> Dich vu
                </span>
              ),
              children: renderServices(),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default ReportsPage;
