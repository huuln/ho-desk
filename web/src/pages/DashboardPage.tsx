import React from 'react';
import { Row, Col, Card, Statistic, Spin, Typography } from 'antd';
import {
  BankOutlined,
  CalendarOutlined,
  UserOutlined,
  HomeOutlined,
  LoginOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { dashboardApi } from '../api';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader } from '../components/common';

const { Text } = Typography;

const DashboardPage: React.FC = () => {
  const { selectedHotelId } = useHotel();
  const { t } = useTranslation();

  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard', selectedHotelId],
    queryFn: () => dashboardApi.getSummary(selectedHotelId || undefined),
  });

  const summary = data?.data;

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Text type="danger">{t('dashboard.errorLoading')}: {(error as Error).message}</Text>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title={t('dashboard.totalHotels')}
              value={summary?.kpi.total_hotels || 0}
              prefix={<BankOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title={t('dashboard.totalBookings')}
              value={summary?.kpi.total_bookings || 0}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title={t('dashboard.totalCustomers')}
              value={summary?.kpi.total_customers || 0}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title={t('dashboard.totalRooms')}
              value={summary?.kpi.total_rooms || 0}
              prefix={<HomeOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} sm={12}>
          <Card title={t('dashboard.todayActivity')}>
            <Row gutter={16}>
              <Col span={12}>
                <Statistic
                  title={t('dashboard.checkIns')}
                  value={summary?.today.check_ins || 0}
                  prefix={<LoginOutlined />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title={t('dashboard.checkOuts')}
                  value={summary?.today.check_outs || 0}
                  prefix={<LogoutOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
            </Row>
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Card title={t('dashboard.bookingsStatus')}>
            <Row gutter={16}>
              <Col span={12}>
                <Statistic
                  title={t('dashboard.confirmed')}
                  value={summary?.bookings_by_status.confirmed || 0}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title={t('dashboard.checkedIn')}
                  value={summary?.bookings_by_status.checked_in || 0}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {summary?.generated_at && (
        <Text type="secondary" style={{ display: 'block', marginTop: 16, textAlign: 'right' }}>
          {t('dashboard.lastUpdated')}: {new Date(summary.generated_at).toLocaleString()}
        </Text>
      )}
    </>
  );
};

export default DashboardPage;
