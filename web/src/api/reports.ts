import apiClient from './client';

// Query params for reports
export interface ReportQueryParams {
  ebotHotelId: string;
  dateFrom?: string;
  dateTo?: string;
  groupBy?: 'day' | 'week' | 'month';
  ebotRoomTypeId?: string;
  channel?: string;
  status?: string;
}

// ============================================
// REVENUE REPORT TYPES (matches backend RevenueSummaryDto)
// ============================================

export interface RevenueByPeriod {
  period: string;
  totalRevenue: number;
  roomRevenue: number;
  serviceRevenue: number;
  bookingCount: number;
  currency: string;
}

export interface RevenueByRoomType {
  roomTypeId: string;
  roomTypeCode: string;
  roomTypeName: string;
  totalRevenue: number;
  bookingCount: number;
  nightsBooked: number;
  averageRate: number;
  currency: string;
}

export interface RevenueByChannel {
  channelSource: string;
  channelName: string | null;
  totalRevenue: number;
  bookingCount: number;
  percentage: number;
  currency: string;
}

export interface RevenueByService {
  serviceId: string;
  serviceCode: string;
  serviceName: string;
  serviceCategory: string | null;
  totalRevenue: number;
  quantity: number;
  currency: string;
}

export interface RevenueReportData {
  dateFrom: string;
  dateTo: string;
  ebotHotelId: string;
  hotelName: string;
  currency: string;

  // Totals
  totalRevenue: number;
  totalRoomRevenue: number;
  totalServiceRevenue: number;
  totalTax: number;
  totalDiscount: number;

  // Counts
  totalBookings: number;
  totalNights: number;
  totalGuests: number;

  // Averages
  averageDailyRevenue: number;
  averageBookingValue: number;

  // Breakdown
  byPeriod: RevenueByPeriod[];
  byRoomType: RevenueByRoomType[];
  byChannel: RevenueByChannel[];
  byService: RevenueByService[];
}

// ============================================
// OCCUPANCY REPORT TYPES (matches backend OccupancySummaryDto)
// ============================================

export interface OccupancyByPeriod {
  period: string;
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  occupancyRate: number;
  adr: number;
  revPar: number;
}

export interface OccupancyByRoomType {
  roomTypeId: string;
  roomTypeCode: string;
  roomTypeName: string;
  totalRooms: number;
  occupiedNights: number;
  totalNightsAvailable: number;
  occupancyRate: number;
  adr: number;
  revPar: number;
  revenue: number;
}

export interface RoomStatusSummary {
  status: string;
  count: number;
  percentage: number;
}

export interface OccupancyReportData {
  dateFrom: string;
  dateTo: string;
  ebotHotelId: string;
  hotelName: string;
  totalDays: number;

  // Overall metrics
  totalRooms: number;
  averageOccupancyRate: number;
  overallAdr: number;
  overallRevPar: number;
  totalRoomRevenue: number;

  // Breakdown
  byPeriod: OccupancyByPeriod[];
  byRoomType: OccupancyByRoomType[];
  roomStatusSummary: RoomStatusSummary[];
}

// ============================================
// BOOKINGS REPORT TYPES (matches backend BookingSummaryDto)
// ============================================

export interface BookingByStatus {
  status: string;
  count: number;
  totalAmount: number;
  percentage: number;
}

export interface BookingByChannel {
  channelSource: string;
  channelName: string | null;
  count: number;
  totalAmount: number;
  percentage: number;
  averageValue: number;
}

export interface BookingByPeriod {
  period: string;
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  checkedInBookings: number;
  checkedOutBookings: number;
  totalAmount: number;
  cancellationRate: number;
}

export interface BookingLeadTime {
  range: string;
  count: number;
  percentage: number;
  averageValue: number;
}

export interface BookingsReportData {
  dateFrom: string;
  dateTo: string;
  ebotHotelId: string;
  hotelName: string;
  currency: string;

  // Totals
  totalBookings: number;
  totalAmount: number;
  totalPaid: number;
  totalRemaining: number;
  totalRefunded: number;

  // Rates
  cancellationRate: number;
  averageLeadTime: number;
  averageStayLength: number;

  // Breakdown
  byStatus: BookingByStatus[];
  byChannel: BookingByChannel[];
  byPeriod: BookingByPeriod[];
  leadTimeDistribution: BookingLeadTime[];
}

// ============================================
// SERVICES REPORT TYPES (matches backend ServiceSummaryDto)
// ============================================

export interface ServiceByCategory {
  category: string;
  totalRevenue: number;
  totalQuantity: number;
  serviceCount: number;
  percentage: number;
}

export interface TopService {
  serviceId: string;
  serviceCode: string;
  serviceName: string;
  serviceCategory: string | null;
  totalRevenue: number;
  totalQuantity: number;
  averagePrice: number;
}

export interface ServiceByPeriod {
  period: string;
  totalRevenue: number;
  totalQuantity: number;
  orderCount: number;
}

export interface ServicesReportData {
  dateFrom: string;
  dateTo: string;
  ebotHotelId: string;
  hotelName: string;
  currency: string;

  // Totals
  totalServiceRevenue: number;
  totalQuantitySold: number;
  totalOrders: number;
  averageOrderValue: number;

  // Breakdown
  byCategory: ServiceByCategory[];
  topServices: TopService[];
  byPeriod: ServiceByPeriod[];
}

// ============================================
// DASHBOARD REPORT TYPES (matches backend DashboardSummaryDto)
// ============================================

export interface DashboardReportData {
  dateFrom: string;
  dateTo: string;
  ebotHotelId: string;
  hotelName: string;
  currency: string;

  // Key metrics (this month)
  totalRevenue: number;
  revenueChange: number;
  totalBookings: number;
  bookingsChange: number;
  occupancyRate: number;
  occupancyChange: number;
  adr: number;
  adrChange: number;
  revPar: number;
  revParChange: number;

  // Quick stats (today)
  todayCheckIns: number;
  todayCheckOuts: number;
  currentOccupiedRooms: number;
  pendingPayments: number;

  // Recent activity
  recentBookingsCount: number;
  upcomingCheckInsCount: number;
}

// API Response types
interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const reportsApi = {
  /**
   * Get revenue report
   */
  async getRevenue(params: ReportQueryParams): Promise<{ data: RevenueReportData }> {
    const response = await apiClient.get<ApiResponse<RevenueReportData>>('/reports/revenue', { params });
    return { data: response.data.data };
  },

  /**
   * Get occupancy report
   */
  async getOccupancy(params: ReportQueryParams): Promise<{ data: OccupancyReportData }> {
    const response = await apiClient.get<ApiResponse<OccupancyReportData>>('/reports/occupancy', { params });
    return { data: response.data.data };
  },

  /**
   * Get bookings report
   */
  async getBookings(params: ReportQueryParams): Promise<{ data: BookingsReportData }> {
    const response = await apiClient.get<ApiResponse<BookingsReportData>>('/reports/bookings', { params });
    return { data: response.data.data };
  },

  /**
   * Get services report
   */
  async getServices(params: ReportQueryParams): Promise<{ data: ServicesReportData }> {
    const response = await apiClient.get<ApiResponse<ServicesReportData>>('/reports/services', { params });
    return { data: response.data.data };
  },

  /**
   * Get dashboard report
   */
  async getDashboard(ebotHotelId: string): Promise<{ data: DashboardReportData }> {
    const response = await apiClient.get<ApiResponse<DashboardReportData>>('/reports/dashboard', {
      params: { ebotHotelId },
    });
    return { data: response.data.data };
  },
};
