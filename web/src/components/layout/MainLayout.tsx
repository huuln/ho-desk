import React, { useState } from 'react';
import { Layout, Menu, Dropdown, Avatar, Space, Select, theme, Grid, Drawer, Button } from 'antd';
import {
  DashboardOutlined,
  BankOutlined,
  CalendarOutlined,
  UserOutlined,
  HomeOutlined,
  ApartmentOutlined,
  AppstoreOutlined,
  ShopOutlined,
  QuestionCircleOutlined,
  MessageOutlined,
  ContactsOutlined,
  CustomerServiceOutlined,
  ScanOutlined,
  SettingOutlined,
  AuditOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  MenuOutlined,
  CloudSyncOutlined,
  TeamOutlined,
  DollarOutlined,
  BarChartOutlined,
  VideoCameraOutlined,
  BgColorsOutlined,
  CheckOutlined,
  CreditCardOutlined,
  EnvironmentOutlined,
  ScheduleOutlined,
  SwapOutlined,
  ArrowUpOutlined,
  TagOutlined,
  QrcodeOutlined,
} from '@ant-design/icons';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { useHotel } from '../../contexts/HotelContext';
import { useTheme } from '../../contexts/ThemeContext';
import { themes, type ThemeKey } from '../../theme/designSystem';
import { LanguageSwitcher } from '../common';

const { Header, Sider, Content } = Layout;
const { useBreakpoint } = Grid;

const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { t } = useTranslation();
  const { user, logout, hasPermission, canSyncHotel } = useAuth();
  const { selectedHotelId, setSelectedHotelId, hotels } = useHotel();
  const { themeKey, setThemeKey } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const screens = useBreakpoint();
  const isMobile = !screens.md; // true when viewport < 768px

  // Check if user is super_admin
  const isSuperAdmin = user?.role === 'super_admin';

  // Check if user can sync the selected hotel
  // super_admin always sees Sync menu, others need hotel selected with canSync permission
  const canSync = isSuperAdmin || canSyncHotel(selectedHotelId);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Map path → group key for auto-expanding the right SubMenu
  const groupRouteMap: Record<string, string> = {
    '/hotels': 'group-hotel', '/rooms': 'group-hotel', '/room-types': 'group-hotel', '/room-rates': 'group-hotel', '/payment-methods': 'group-hotel', '/qrcodes': 'group-hotel',
    '/bookings': 'group-booking', '/room-calendar': 'group-booking', '/customers': 'group-booking', '/upsell-requests': 'group-booking', '/guest-requests': 'group-booking',
    '/services': 'group-service', '/service-menu': 'group-service', '/songs': 'group-service', '/faqs': 'group-service', '/recommendations': 'group-service', '/promotions': 'group-service',
    '/oa-channels': 'group-channel', '/chat-leads': 'group-channel',
    '/face-uploads': 'group-camera', '/hawkwise/failed-registrations': 'group-camera', '/cameras': 'group-camera', '/guest-movements': 'group-camera',
    '/system': 'group-system', '/users': 'group-system', '/schedulers': 'group-system', '/audit-logs': 'group-system', '/sync': 'group-system', '/hoc-sync': 'group-system',
  };

  const [openKeys, setOpenKeys] = useState<string[]>(() => {
    const group = groupRouteMap[location.pathname];
    return group ? [group] : [];
  });

  // Helper: filter children by permission, return undefined if all filtered out
  const filterChildren = (children: Array<{ key: string; icon: React.ReactNode; label: React.ReactNode; permission: string }>) => {
    const filtered = children.filter(item => hasPermission(item.permission));
    return filtered.length > 0 ? filtered : null;
  };

  const menuItems = [
    // Dashboard - standalone
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: <Link to="/dashboard">{t('menu.dashboard')}</Link>,
      permission: 'dashboard.view',
    },

    // Group: Khách sạn
    (() => {
      const children = filterChildren([
        { key: '/hotels', icon: <BankOutlined />, label: <Link to="/hotels">{t('menu.hotels')}</Link>, permission: 'hotels.read' },
        { key: '/floors', icon: <ApartmentOutlined />, label: <Link to="/floors">Tầng</Link>, permission: 'rooms.read' },
        { key: '/rooms', icon: <HomeOutlined />, label: <Link to="/rooms">{t('menu.rooms')}</Link>, permission: 'rooms.read' },
        { key: '/room-types', icon: <AppstoreOutlined />, label: <Link to="/room-types">{t('menu.roomTypes')}</Link>, permission: 'room_types.read' },
        { key: '/room-rates', icon: <DollarOutlined />, label: <Link to="/room-rates">{t('menu.roomRates')}</Link>, permission: 'room_rates.read' },
        { key: '/payment-methods', icon: <CreditCardOutlined />, label: <Link to="/payment-methods">{t('menu.paymentMethods')}</Link>, permission: 'hotels.read' },
        { key: '/qrcodes', icon: <QrcodeOutlined />, label: <Link to="/qrcodes">{t('menu.qrcodes')}</Link>, permission: 'rooms.read' },
      ]);
      return children ? { key: 'group-hotel', icon: <BankOutlined />, label: t('menu.groupHotel'), children } : null;
    })(),

    // Group: Đặt phòng
    (() => {
      const children = filterChildren([
        { key: '/bookings', icon: <CalendarOutlined />, label: <Link to="/bookings">{t('menu.bookings')}</Link>, permission: 'bookings.read' },
        { key: '/room-calendar', icon: <ScheduleOutlined />, label: <Link to="/room-calendar">{t('menu.roomCalendar')}</Link>, permission: 'rooms.read' },
        { key: '/customers', icon: <UserOutlined />, label: <Link to="/customers">{t('menu.customers')}</Link>, permission: 'customers.read' },
        { key: '/upsell-requests', icon: <ArrowUpOutlined />, label: <Link to="/upsell-requests">{t('menu.upsellRequests')}</Link>, permission: 'bookings.read' },
        { key: '/guest-requests', icon: <CustomerServiceOutlined />, label: <Link to="/guest-requests">{t('menu.guestRequests')}</Link>, permission: 'bookings.read' },
      ]);
      return children ? { key: 'group-booking', icon: <CalendarOutlined />, label: t('menu.groupBooking'), children } : null;
    })(),

    // Group: Dịch vụ
    (() => {
      const children = filterChildren([
        { key: '/services', icon: <ShopOutlined />, label: <Link to="/services">{t('menu.services')}</Link>, permission: 'services.read' },
        { key: '/service-menu', icon: <MenuOutlined />, label: <Link to="/service-menu">{t('menu.serviceMenu')}</Link>, permission: 'services.read' },
        { key: '/songs', icon: <CustomerServiceOutlined />, label: <Link to="/songs">{t('menu.songs')}</Link>, permission: 'services.read' },
        { key: '/faqs', icon: <QuestionCircleOutlined />, label: <Link to="/faqs">{t('menu.faqs')}</Link>, permission: 'faqs.read' },
        { key: '/recommendations', icon: <EnvironmentOutlined />, label: <Link to="/recommendations">{t('menu.recommendations')}</Link>, permission: 'faqs.read' },
        { key: '/promotions', icon: <TagOutlined />, label: <Link to="/promotions">{t('menu.promotions')}</Link>, permission: 'services.read' },
      ]);
      return children ? { key: 'group-service', icon: <ShopOutlined />, label: t('menu.groupService'), children } : null;
    })(),

    // Group: Kênh liên lạc
    (() => {
      const children = filterChildren([
        { key: '/oa-channels', icon: <MessageOutlined />, label: <Link to="/oa-channels">{t('menu.oaChannels')}</Link>, permission: 'oa_channels.read' },
        { key: '/chat-leads', icon: <ContactsOutlined />, label: <Link to="/chat-leads">{t('menu.chatLeads')}</Link>, permission: 'chat_leads.read' },
      ]);
      return children ? { key: 'group-channel', icon: <MessageOutlined />, label: t('menu.groupChannel'), children } : null;
    })(),

    // Group: Camera AI
    (() => {
      const children = filterChildren([
        { key: '/face-uploads', icon: <ScanOutlined />, label: <Link to="/face-uploads">{t('menu.faceUploads')}</Link>, permission: 'face_uploads.read' },
        { key: '/hawkwise/failed-registrations', icon: <ScanOutlined />, label: <Link to="/hawkwise/failed-registrations">{t('menu.hawkwiseFailedRegistrations')}</Link>, permission: 'face_uploads.read' },
        { key: '/cameras', icon: <VideoCameraOutlined />, label: <Link to="/cameras">{t('menu.cameras')}</Link>, permission: 'face_uploads.read' },
        { key: '/guest-movements', icon: <SwapOutlined />, label: <Link to="/guest-movements">{t('menu.guestMovements')}</Link>, permission: 'face_uploads.read' },
      ]);
      return children ? { key: 'group-camera', icon: <VideoCameraOutlined />, label: t('menu.groupCamera'), children } : null;
    })(),

    // Reports - standalone
    {
      key: '/reports',
      icon: <BarChartOutlined />,
      label: <Link to="/reports">{t('menu.reports')}</Link>,
      permission: 'reports.read',
    },

    // Group: Hệ thống
    (() => {
      const children = filterChildren([
        { key: '/system', icon: <SettingOutlined />, label: <Link to="/system">{t('menu.system')}</Link>, permission: 'system.manage' },
        { key: '/users', icon: <TeamOutlined />, label: <Link to="/users">{t('menu.users')}</Link>, permission: 'users.read' },
        { key: '/schedulers', icon: <ScheduleOutlined />, label: <Link to="/schedulers">{t('menu.schedulers')}</Link>, permission: 'system.manage' },
        ...(isSuperAdmin ? [{ key: '/audit-logs', icon: <AuditOutlined />, label: <Link to="/audit-logs">{t('menu.auditLogs')}</Link>, permission: 'dashboard.view' as const }] : []),
        ...(canSync ? [{ key: '/sync', icon: <CloudSyncOutlined />, label: <Link to="/sync">{t('menu.syncData')}</Link>, permission: 'dashboard.view' as const }] : []),
        ...(isSuperAdmin ? [{ key: '/hoc-sync', icon: <CloudSyncOutlined />, label: <Link to="/hoc-sync">{t('menu.hocSync')}</Link>, permission: 'dashboard.view' as const }] : []),
      ]);
      return children ? { key: 'group-system', icon: <SettingOutlined />, label: t('menu.groupSystem'), children } : null;
    })(),

  ].filter((item): item is NonNullable<typeof item> => {
    if (!item) return false;
    if ('permission' in item && item.permission) return hasPermission(item.permission);
    return true;
  });

  const themeMenuItems = (Object.keys(themes) as ThemeKey[]).map((key) => ({
    key,
    label: (
      <Space>
        <span style={{
          display: 'inline-block',
          width: 12,
          height: 12,
          borderRadius: '50%',
          backgroundColor: themes[key].previewColor,
          border: '1px solid rgba(128,128,128,0.3)',
        }} />
        {themes[key].label}
        {key === themeKey && <CheckOutlined style={{ color: token.colorPrimary, marginLeft: 4 }} />}
      </Space>
    ),
  }));

  const handleThemeChange = ({ key }: { key: string }) => {
    setThemeKey(key as ThemeKey);
  };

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

  // Shared sidebar content for both Sider (desktop) and Drawer (mobile)
  const sidebarContent = (
    <>
      <div style={{
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderBottom: `1px solid ${token.colorBorderSecondary}`,
      }}>
        <span style={{
          fontSize: isMobile ? 20 : (collapsed ? 16 : 20),
          fontWeight: 'bold',
          color: token.colorPrimary,
        }}>
          {isMobile ? 'HO Desk' : (collapsed ? 'HD' : 'HO Desk')}
        </span>
      </div>
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        openKeys={openKeys}
        onOpenChange={setOpenKeys}
        items={menuItems}
        style={{ borderRight: 0 }}
        onClick={() => isMobile && setDrawerOpen(false)}
      />
    </>
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Desktop: Fixed Sider */}
      {!isMobile && (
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
          {sidebarContent}
        </Sider>
      )}

      {/* Mobile: Drawer overlay */}
      {isMobile && (
        <Drawer
          placement="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          width={220}
          styles={{ body: { padding: 0 } }}
          closable={false}
        >
          {sidebarContent}
        </Drawer>
      )}

      <Layout style={{
        marginLeft: isMobile ? 0 : (collapsed ? 80 : 200),
        transition: 'margin-left 0.2s',
      }}>
        <Header style={{
          padding: isMobile ? '0 12px' : '0 24px',
          background: token.colorBgContainer,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
        }}>
          <Space>
            {isMobile ? (
              <Button
                type="text"
                icon={<MenuOutlined />}
                onClick={() => setDrawerOpen(true)}
                style={{ fontSize: 18 }}
              />
            ) : (
              React.createElement(collapsed ? MenuUnfoldOutlined : MenuFoldOutlined, {
                onClick: () => setCollapsed(!collapsed),
                style: { fontSize: 18, cursor: 'pointer' },
              })
            )}
            <Select
              placeholder={t('hotels.selectHotel')}
              allowClear
              style={{ width: isMobile ? 150 : 250 }}
              value={selectedHotelId}
              onChange={setSelectedHotelId}
              options={hotels.map(h => ({ value: h.id, label: h.hotelName }))}
            />
          </Space>
          <Space>
            <Dropdown menu={{ items: themeMenuItems, onClick: handleThemeChange }} placement="bottomRight">
              <Button type="text" icon={<BgColorsOutlined />} style={{ fontSize: 16 }} />
            </Dropdown>
            <LanguageSwitcher />
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar icon={<UserOutlined />} />
                {!isMobile && <span>{user?.fullName}</span>}
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content style={{
          margin: isMobile ? 12 : 24,
          padding: isMobile ? 12 : 24,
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
