import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, App as AntdApp } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import enUS from 'antd/locale/en_US';
import viVN from 'antd/locale/vi_VN';
import { AuthProvider } from './contexts/AuthContext';
import { HotelProvider } from './contexts/HotelContext';
import { ProtectedRoute } from './components/common';
import MainLayout from './components/layout/MainLayout';
import { darkTheme } from './theme/designSystem';

// Import i18n configuration (must be imported before using translations)
import './i18n';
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
  HawkwiseFailedRegistrationsPage,
  AuditLogsPage,
  SystemPage,
  SyncPage,
  HocSyncPage,
  UsersPage,
  ReportsPage,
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
  const antdLocale = i18n.language === 'vi' ? viVN : enUS;

  return (
    <ConfigProvider
      locale={antdLocale}
      theme={darkTheme}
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
                  <Route path="/services" element={
                    <ProtectedRoute permission="services.read">
                      <ServicesPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/faqs" element={
                    <ProtectedRoute permission="faqs.read">
                      <FaqsPage />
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
                  <Route path="/hawkwise/failed-registrations" element={
                    <ProtectedRoute permission="face_uploads.read">
                      <HawkwiseFailedRegistrationsPage />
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
      <AppContent />
    </QueryClientProvider>
  );
};

export default App;
