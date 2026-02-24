import React, { useState } from 'react';
import { Layout, Menu, Dropdown, Avatar, Space, Select, theme } from 'antd';
import {
  DashboardOutlined,
  BankOutlined,
  CalendarOutlined,
  UserOutlined,
  HomeOutlined,
  AppstoreOutlined,
  ShopOutlined,
  QuestionCircleOutlined,
  MessageOutlined,
  ContactsOutlined,
  ScanOutlined,
  SettingOutlined,
  AuditOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  CloudSyncOutlined,
  TeamOutlined,
  DollarOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { useHotel } from '../../contexts/HotelContext';
import { LanguageSwitcher } from '../common';

const { Header, Sider, Content } = Layout;

const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { t } = useTranslation();
  const { user, logout, hasPermission, canSyncHotel } = useAuth();
  const { selectedHotelId, setSelectedHotelId, hotels } = useHotel();
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = theme.useToken();

  // Check if user is super_admin
  const isSuperAdmin = user?.role === 'super_admin';

  // Check if user can sync the selected hotel
  // super_admin always sees Sync menu, others need hotel selected with canSync permission
  const canSync = isSuperAdmin || canSyncHotel(selectedHotelId);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: <Link to="/dashboard">{t('menu.dashboard')}</Link>,
      permission: 'dashboard.view',
    },
    {
      key: '/hotels',
      icon: <BankOutlined />,
      label: <Link to="/hotels">{t('menu.hotels')}</Link>,
      permission: 'hotels.read',
    },
    {
      key: '/bookings',
      icon: <CalendarOutlined />,
      label: <Link to="/bookings">{t('menu.bookings')}</Link>,
      permission: 'bookings.read',
    },
    {
      key: '/customers',
      icon: <UserOutlined />,
      label: <Link to="/customers">{t('menu.customers')}</Link>,
      permission: 'customers.read',
    },
    {
      key: '/rooms',
      icon: <HomeOutlined />,
      label: <Link to="/rooms">{t('menu.rooms')}</Link>,
      permission: 'rooms.read',
    },
    {
      key: '/room-types',
      icon: <AppstoreOutlined />,
      label: <Link to="/room-types">{t('menu.roomTypes')}</Link>,
      permission: 'room_types.read',
    },
    {
      key: '/room-rates',
      icon: <DollarOutlined />,
      label: <Link to="/room-rates">{t('menu.roomRates')}</Link>,
      permission: 'room_rates.read',
    },
    {
      key: '/services',
      icon: <ShopOutlined />,
      label: <Link to="/services">{t('menu.services')}</Link>,
      permission: 'services.read',
    },
    {
      key: '/faqs',
      icon: <QuestionCircleOutlined />,
      label: <Link to="/faqs">{t('menu.faqs')}</Link>,
      permission: 'faqs.read',
    },
    {
      key: '/oa-channels',
      icon: <MessageOutlined />,
      label: <Link to="/oa-channels">{t('menu.oaChannels')}</Link>,
      permission: 'oa_channels.read',
    },
    {
      key: '/chat-leads',
      icon: <ContactsOutlined />,
      label: <Link to="/chat-leads">{t('menu.chatLeads')}</Link>,
      permission: 'chat_leads.read',
    },
    {
      key: '/hawkwise/failed-registrations',
      icon: <ScanOutlined />,
      label: <Link to="/hawkwise/failed-registrations">{t('menu.hawkwiseFailedRegistrations')}</Link>,
      permission: 'face_uploads.read',
    },
    {
      key: '/reports',
      icon: <BarChartOutlined />,
      label: <Link to="/reports">{t('menu.reports')}</Link>,
      permission: 'reports.read',
    },
    // Audit Logs - only super_admin can see
    ...(isSuperAdmin ? [{
      key: '/audit-logs',
      icon: <AuditOutlined />,
      label: <Link to="/audit-logs">{t('menu.auditLogs')}</Link>,
      permission: 'dashboard.view',
    }] : []),
    {
      key: '/system',
      icon: <SettingOutlined />,
      label: <Link to="/system">{t('menu.system')}</Link>,
      permission: 'system.manage',
    },
    // Sync menu item - only show if user can sync selected hotel
    ...(canSync ? [{
      key: '/sync',
      icon: <CloudSyncOutlined />,
      label: <Link to="/sync">{t('menu.syncData')}</Link>,
      permission: 'dashboard.view',
    }] : []),
    ...(isSuperAdmin ? [{
      key: '/hoc-sync',
      icon: <CloudSyncOutlined />,
      label: <Link to="/hoc-sync">{t('menu.hocSync')}</Link>,
      permission: 'dashboard.view',
    }] : []),
    {
      key: '/users',
      icon: <TeamOutlined />,
      label: <Link to="/users">{t('menu.users')}</Link>,
      permission: 'users.read',
    },
  ].filter(item => hasPermission(item.permission));

  const userMenuItems = [
    {
      key: 'profile',
      label: (
        <div>
          <div style={{ fontWeight: 'bold' }}>{user?.fullName}</div>
          <div style={{ fontSize: 12, color: token.colorTextSecondary }}>{user?.email}</div>
        </div>
      ),
    },
    { type: 'divider' as const },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: t('auth.logout'),
      onClick: handleLogout,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        theme="light"
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          borderRight: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
        }}>
          <span style={{
            fontSize: collapsed ? 16 : 20,
            fontWeight: 'bold',
            color: token.colorPrimary,
          }}>
            {collapsed ? 'HD' : 'HO Desk'}
          </span>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 200, transition: 'margin-left 0.2s' }}>
        <Header style={{
          padding: '0 24px',
          background: token.colorBgContainer,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
        }}>
          <Space>
            {React.createElement(collapsed ? MenuUnfoldOutlined : MenuFoldOutlined, {
              onClick: () => setCollapsed(!collapsed),
              style: { fontSize: 18, cursor: 'pointer' },
            })}
            <Select
              placeholder={t('hotels.selectHotel')}
              allowClear
              style={{ width: 250 }}
              value={selectedHotelId}
              onChange={setSelectedHotelId}
              options={hotels.map(h => ({ value: h.id, label: h.hotelName }))}
            />
          </Space>
          <Space>
            <LanguageSwitcher />
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar icon={<UserOutlined />} />
                {!collapsed && <span>{user?.fullName}</span>}
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content style={{
          margin: 24,
          padding: 24,
          background: token.colorBgContainer,
          borderRadius: token.borderRadiusLG,
          minHeight: 280,
        }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
