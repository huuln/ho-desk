import apiClient from './client';
import { DashboardSummary, Booking } from '../types';

// eBot API Response format
interface EbotApiResponse<T> {
  success: boolean;
  data: T;
  meta: {
    requestId: string;
    timestamp: string;
    duration: number;
    version: string;
  };
  pagination?: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

// Helper to get today's date in YYYY-MM-DD format
const getTodayString = (): string => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

// Default empty response for failed API calls
const emptyResponse = { data: { data: [], pagination: undefined } };

// Since eBot API doesn't have a dashboard endpoint, we aggregate data from available endpoints
export const dashboardApi = {
  // Note: hotelId param kept for API compatibility but not used
  // API automatically filters data based on user's hotel permissions
  async getSummary(_hotelId?: number): Promise<{ data: DashboardSummary }> {
    // Fetch data from available eBot endpoints in parallel
    const today = getTodayString();

    // Build query params - don't filter by hotel for dashboard stats
    // The API will automatically filter based on user's hotel permissions
    const bookingParams = new URLSearchParams();
    bookingParams.append('limit', '100');

    const customerParams = new URLSearchParams();
    customerParams.append('limit', '100');

    // Fetch data with error handling for each endpoint
    // Note: Don't filter by hotel - API handles permissions automatically
    const [hotelsRes, roomsRes, bookingsRes, customersRes] = await Promise.all([
      apiClient.get<EbotApiResponse<unknown[]>>('/hotels').catch((e) => { console.error('hotels error:', e); return emptyResponse; }),
      apiClient.get<EbotApiResponse<unknown[]>>('/rooms').catch((e) => { console.error('rooms error:', e); return emptyResponse; }),
      apiClient.get<EbotApiResponse<Booking[]>>(`/bookings?${bookingParams}`).catch((e) => { console.error('bookings error:', e); return emptyResponse; }),
      apiClient.get<EbotApiResponse<unknown[]>>(`/customers?${customerParams}`).catch((e) => { console.error('customers error:', e); return emptyResponse; }),
    ]);

    // Extract totals from pagination or array length
    const totalHotels = hotelsRes.data.pagination?.totalItems || hotelsRes.data.data?.length || 0;
    const totalRooms = roomsRes.data.pagination?.totalItems || roomsRes.data.data?.length || 0;
    const totalBookings = bookingsRes.data.pagination?.totalItems || bookingsRes.data.data?.length || 0;
    const totalCustomers = customersRes.data.pagination?.totalItems || customersRes.data.data?.length || 0;

    // Get booking array for stats calculation
    const bookings = (bookingsRes.data.data || []) as Booking[];

    // Calculate today's activity
    let todayCheckIns = 0;
    let todayCheckOuts = 0;
    let confirmedCount = 0;
    let checkedInCount = 0;

    for (const booking of bookings) {
      // Today's check-ins: bookings with checkInDate = today
      if (booking.checkInDate && booking.checkInDate.startsWith(today)) {
        todayCheckIns++;
      }
      // Today's check-outs: bookings with checkOutDate = today
      if (booking.checkOutDate && booking.checkOutDate.startsWith(today)) {
        todayCheckOuts++;
      }
      // Count by status
      if (booking.bookingStatus === 'confirmed') {
        confirmedCount++;
      } else if (booking.bookingStatus === 'checked_in') {
        checkedInCount++;
      }
    }

    // Build dashboard summary from available data
    const summary: DashboardSummary = {
      kpi: {
        total_hotels: totalHotels,
        total_bookings: totalBookings,
        total_customers: totalCustomers,
        total_rooms: totalRooms,
      },
      today: {
        check_ins: todayCheckIns,
        check_outs: todayCheckOuts,
      },
      bookings_by_status: {
        confirmed: confirmedCount,
        checked_in: checkedInCount,
      },
      generated_at: new Date().toISOString(),
    };

    return { data: summary };
  },
};
