import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, App as AntdApp } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import enUS from 'antd/locale/en_US';
import viVN from 'antd/locale/vi_VN';
import { AuthProvider } from './contexts/AuthContext';
import { HotelProvider } from './contexts/HotelContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { ProtectedRoute } from './components/common';
import MainLayout from './components/layout/MainLayout';

// Import i18n configuration (must be imported before using translations)
import './i18n';
import { loginBackendCore } from './api/iotBCClient';
import {
  LoginPage,
  DashboardPage,
  HotelsPage,
  BookingsPage,
  CustomersPage,
  RoomsPage,
  RoomTypesPage,
  RoomRatesPage,
  ServicesPage,
  FaqsPage,
  OaChannelsPage,
  ChatLeadsPage,
  FaceUploadsPage,
  IdUploadsPage,
  HawkwiseFailedRegistrationsPage,
  CamerasPage,
  AuditLogsPage,
  SystemPage,
  SyncPage,
  HocSyncPage,
  UsersPage,
  ReportsPage,
  SongsPage,
  PaymentMethodsPage,
  RecommendationsPage,
  SchedulersPage,
  GuestMovementsPage,
  UpsellRequestsPage,
  GuestRequestsPage,
  PromotionsPage,
  RoomCalendarPage,
  RoomQrCodesPage,
  ServiceMenuPage,
  FloorsPage,
  UnauthorizedPage,
} from './pages';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const AppContent: React.FC = () => {
  const { i18n } = useTranslation();
  const { currentTheme } = useTheme();

  // Login backend-core một lần khi app khởi động
  React.useEffect(() => { loginBackendCore(); }, []);
  const antdLocale = i18n.language === 'vi' ? viVN : enUS;

  return (
    <ConfigProvider
      locale={antdLocale}
      theme={currentTheme}
    >
      <AntdApp>
          <BrowserRouter>
            <AuthProvider>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/unauthorized" element={<UnauthorizedPage />} />

                <Route
                  element={
                    <ProtectedRoute>
                      <HotelProvider>
                        <MainLayout />
                      </HotelProvider>
                    </ProtectedRoute>
                  }
                >
                  <Route path="/dashboard" element={
                    <ProtectedRoute permission="dashboard.view">
                      <DashboardPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/hotels" element={
                    <ProtectedRoute permission="hotels.read">
                      <HotelsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/bookings" element={
                    <ProtectedRoute permission="bookings.read">
                      <BookingsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/customers" element={
                    <ProtectedRoute permission="customers.read">
                      <CustomersPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/room-calendar" element={
                    <ProtectedRoute permission="rooms.read">
                      <RoomCalendarPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/upsell-requests" element={
                    <ProtectedRoute permission="bookings.read">
                      <UpsellRequestsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/guest-requests" element={
                    <ProtectedRoute permission="bookings.read">
                      <GuestRequestsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/floors" element={
                    <ProtectedRoute permission="rooms.read">
                      <FloorsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/rooms" element={
                    <ProtectedRoute permission="rooms.read">
                      <RoomsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/room-types" element={
                    <ProtectedRoute permission="room_types.read">
                      <RoomTypesPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/room-rates" element={
                    <ProtectedRoute permission="room_rates.read">
                      <RoomRatesPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/payment-methods" element={
                    <ProtectedRoute permission="hotels.read">
                      <PaymentMethodsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/services" element={
                    <ProtectedRoute permission="services.read">
                      <ServicesPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/songs" element={
                    <ProtectedRoute permission="services.read">
                      <SongsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/faqs" element={
                    <ProtectedRoute permission="faqs.read">
                      <FaqsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/recommendations" element={
                    <ProtectedRoute permission="faqs.read">
                      <RecommendationsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/promotions" element={
                    <ProtectedRoute permission="services.read">
                      <PromotionsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/oa-channels" element={
                    <ProtectedRoute permission="oa_channels.read">
                      <OaChannelsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/chat-leads" element={
                    <ProtectedRoute permission="chat_leads.read">
                      <ChatLeadsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/face-uploads" element={
                    <ProtectedRoute permission="face_uploads.read">
                      <FaceUploadsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/id-uploads" element={
                    <ProtectedRoute permission="face_uploads.read">
                      <IdUploadsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/hawkwise/failed-registrations" element={
                    <ProtectedRoute permission="face_uploads.read">
                      <HawkwiseFailedRegistrationsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/cameras" element={
                    <ProtectedRoute permission="face_uploads.read">
                      <CamerasPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/guest-movements" element={
                    <ProtectedRoute permission="face_uploads.read">
                      <GuestMovementsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/qrcodes" element={
                    <ProtectedRoute permission="rooms.read">
                      <RoomQrCodesPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/service-menu" element={
                    <ProtectedRoute permission="services.read">
                      <ServiceMenuPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/reports" element={
                    <ProtectedRoute permission="reports.read">
                      <ReportsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/audit-logs" element={<AuditLogsPage />} />
                  <Route path="/system" element={
                    <ProtectedRoute permission="system.manage">
                      <SystemPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/schedulers" element={
                    <ProtectedRoute permission="system.manage">
                      <SchedulersPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/sync" element={<SyncPage />} />
                  <Route path="/hoc-sync" element={<HocSyncPage />} />
                  <Route path="/users" element={
                    <ProtectedRoute permission="users.read">
                      <UsersPage />
                    </ProtectedRoute>
                  } />
                </Route>

                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </AuthProvider>
          </BrowserRouter>
        </AntdApp>
      </ConfigProvider>
  );
};

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
