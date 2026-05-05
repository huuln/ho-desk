import apiClient from './client';
import { DashboardSummary, Booking } from '../types';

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

const getTodayString = (): string => new Date().toISOString().split('T')[0];

// Build last 7 days date labels "dd/MM"
const getLast7Days = (): string[] => {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });
};

const formatDate = (iso: string): string => {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
};

const emptyResponse = { data: { data: [], pagination: undefined } };

export const dashboardApi = {
  async getSummary(hotelId?: number): Promise<{ data: DashboardSummary }> {
    const today = getTodayString();
    const last7 = getLast7Days();
    const dateFrom = last7[0];

    const bookingParams = new URLSearchParams({ limit: '100' });
    if (hotelId) bookingParams.append('ebotHotelId', String(hotelId));

    // Extra fetch for 7-day trend (check-in range)
    const trendParams = new URLSearchParams({ limit: '100', checkInDateFrom: dateFrom, checkInDateTo: today });
    if (hotelId) trendParams.append('ebotHotelId', String(hotelId));

    const trendOutParams = new URLSearchParams({ limit: '100', checkOutDateFrom: dateFrom, checkOutDateTo: today });
    if (hotelId) trendOutParams.append('ebotHotelId', String(hotelId));

    const roomFilter = hotelId ? `?ebotHotelId=${hotelId}` : '';

    const [hotelsRes, roomsRes, bookingsRes, customersRes, trendInRes, trendOutRes] = await Promise.all([
      apiClient.get<EbotApiResponse<unknown[]>>('/hotels').catch(() => emptyResponse),
      apiClient.get<EbotApiResponse<unknown[]>>(`/rooms${roomFilter}`).catch(() => emptyResponse),
      apiClient.get<EbotApiResponse<Booking[]>>(`/bookings?${bookingParams}`).catch(() => emptyResponse),
      apiClient.get<EbotApiResponse<unknown[]>>('/customers?limit=1').catch(() => emptyResponse),
      apiClient.get<EbotApiResponse<Booking[]>>(`/bookings?${trendParams}`).catch(() => emptyResponse),
      apiClient.get<EbotApiResponse<Booking[]>>(`/bookings?${trendOutParams}`).catch(() => emptyResponse),
    ]);

    const totalHotels   = hotelsRes.data.pagination?.totalItems    || hotelsRes.data.data?.length    || 0;
    const totalRooms    = roomsRes.data.pagination?.totalItems     || roomsRes.data.data?.length     || 0;
    const totalBookings = bookingsRes.data.pagination?.totalItems  || bookingsRes.data.data?.length  || 0;
    const totalCustomers= customersRes.data.pagination?.totalItems || customersRes.data.data?.length || 0;

    const bookings    = (bookingsRes.data.data    || []) as Booking[];
    const trendInBks  = (trendInRes.data.data     || []) as Booking[];
    const trendOutBks = (trendOutRes.data.data    || []) as Booking[];

    // --- KPI ---
    // Count today from trend fetches (date-filtered) — NOT from unfiltered bookings list
    let todayCheckIns  = trendInBks.filter(b  => (b.checkInDate?.split(' ')[0]  || b.checkInDate)  === today).length;
    let todayCheckOuts = trendOutBks.filter(b => (b.checkOutDate?.split(' ')[0] || b.checkOutDate) === today).length;

    let confirmedCount = 0, checkedInCount = 0, pendingCount = 0, cancelledCount = 0, noShowCount = 0;
    let awaitingPayment = 0;

    // --- Channel & Payment breakdown ---
    const channelMap: Record<string, number> = {};
    const paymentMap: Record<string, number> = {};

    for (const b of bookings) {
      switch (b.bookingStatus) {
        case 'confirmed':   confirmedCount++;  break;
        case 'checked_in':  checkedInCount++;  break;
        case 'pending':     pendingCount++;     break;
        case 'cancelled':   cancelledCount++;   break;
        case 'no_show':     noShowCount++;      break;
      }
      if (b.paymentStatus === 'awaiting') awaitingPayment++;

      // Channel source
      const ch = b.channelSource || 'direct';
      channelMap[ch] = (channelMap[ch] || 0) + 1;

      // Payment status
      const ps = b.paymentStatus || 'awaiting';
      paymentMap[ps] = (paymentMap[ps] || 0) + 1;
    }

    const occupancyRate = totalRooms > 0 ? Math.round((checkedInCount / totalRooms) * 100) : 0;
    const pendingActions = confirmedCount + awaitingPayment;

    // --- Channel labels ---
    const channelLabels: Record<string, string> = {
      direct: 'Trực tiếp', ota: 'OTA', agent: 'Đại lý', corporate: 'Doanh nghiệp',
    };
    const bookings_by_channel = Object.entries(channelMap).map(([k, v]) => ({
      name: channelLabels[k] || k, value: v,
    }));

    // --- Payment labels ---
    const paymentLabels: Record<string, string> = {
      awaiting: 'Chờ TT', partial: 'Một phần', paid: 'Đã TT', refunded: 'Hoàn tiền',
    };
    const bookings_by_payment = Object.entries(paymentMap).map(([k, v]) => ({
      name: paymentLabels[k] || k, value: v,
    }));

    // --- 7-day trend ---
    const inByDate: Record<string, number>  = {};
    const outByDate: Record<string, number> = {};
    for (const b of trendInBks)  { const d = b.checkInDate?.split(' ')[0]  || ''; if (d) inByDate[d]  = (inByDate[d]  || 0) + 1; }
    for (const b of trendOutBks) { const d = b.checkOutDate?.split(' ')[0] || ''; if (d) outByDate[d] = (outByDate[d] || 0) + 1; }

    const trend_7days = last7.map(iso => ({
      date:       formatDate(iso),
      check_ins:  inByDate[iso]  || 0,
      check_outs: outByDate[iso] || 0,
    }));

    const summary: DashboardSummary = {
      kpi: {
        total_hotels:    totalHotels,
        total_bookings:  totalBookings,
        total_customers: totalCustomers,
        total_rooms:     totalRooms,
        occupancy_rate:  occupancyRate,
        pending_actions: pendingActions,
      },
      today: { check_ins: todayCheckIns, check_outs: todayCheckOuts },
      bookings_by_status: {
        confirmed:  confirmedCount,
        checked_in: checkedInCount,
        pending:    pendingCount,
        cancelled:  cancelledCount,
        no_show:    noShowCount,
      },
      bookings_by_channel,
      bookings_by_payment,
      trend_7days,
      generated_at: new Date().toISOString(),
    };

    return { data: summary };
  },
};
