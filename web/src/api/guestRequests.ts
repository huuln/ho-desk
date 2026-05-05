import apiClient from './client';

export interface GuestRequest {
  id: number;
  type: 'special' | 'housekeeping' | 'bill_issue' | 'invoice';
  ebotBookingId: number;
  bookingReference: string;
  guestName: string;
  requestType: string;
  content: string;
  status: string;
  channel?: string;
  handledBy?: string;
  notes?: string;
  createdAt: string;
}

interface GuestRequestsResponse {
  success: boolean;
  data: {
    specials: any[];
    housekeepings: any[];
    billIssues: any[];
    invoiceRequests: any[];
  };
}

function normalizeRequests(data: GuestRequestsResponse['data']): GuestRequest[] {
  const result: GuestRequest[] = [];

  for (const r of data.specials || []) {
    result.push({
      id: r.id,
      type: 'special',
      ebotBookingId: r.ebotBookingId,
      bookingReference: r.bookingReference || '-',
      guestName: r.guestName || '-',
      requestType: r.requestType || 'general',
      content: r.content || '',
      status: r.status || 'pending',
      channel: r.channel,
      handledBy: r.handledBy,
      notes: r.notes,
      createdAt: r.createdAt,
    });
  }

  for (const r of data.housekeepings || []) {
    result.push({
      id: r.id,
      type: 'housekeeping',
      ebotBookingId: r.ebotBookingId,
      bookingReference: r.bookingReference || '-',
      guestName: r.guestName || '-',
      requestType: r.requestType || 'cleaning',
      content: r.notes || r.requestType || '',
      status: r.status || 'pending',
      channel: r.requestedVia,
      notes: r.notes,
      createdAt: r.createdAt || r.requestedAt,
    });
  }

  for (const r of data.billIssues || []) {
    result.push({
      id: r.id,
      type: 'bill_issue',
      ebotBookingId: r.ebotBookingId,
      bookingReference: r.bookingReference || '-',
      guestName: r.guestName || '-',
      requestType: r.issueType || 'billing',
      content: r.description || '',
      status: r.status || 'pending',
      handledBy: r.assignedTo,
      notes: r.resolutionNotes,
      createdAt: r.createdAt || r.reportedAt,
    });
  }

  for (const r of data.invoiceRequests || []) {
    const parts = [r.companyName, r.taxCode].filter(Boolean);
    result.push({
      id: r.id,
      type: 'invoice',
      ebotBookingId: r.ebotBookingId,
      bookingReference: r.bookingReference || '-',
      guestName: r.guestName || '-',
      requestType: 'invoice',
      content: parts.length ? parts.join(' - ') : (r.invoiceEmail || 'Yêu cầu xuất hóa đơn'),
      status: r.status || 'pending',
      channel: r.requestedVia,
      notes: [r.companyAddress, r.invoiceEmail].filter(Boolean).join(', '),
      createdAt: r.createdAt,
    });
  }

  // Sort by createdAt desc
  result.sort((a, b) => {
    const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return db - da;
  });

  return result;
}

export const guestRequestsApi = {
  async list(hotelId: number, status?: string): Promise<GuestRequest[]> {
    const params = new URLSearchParams();
    params.append('ebotHotelId', String(hotelId));
    if (status) params.append('status', status);

    const response = await apiClient.get<GuestRequestsResponse>(
      `/bookings/guest-requests?${params}`,
    );
    return normalizeRequests(response.data.data);
  },

  async updateStatus(
    type: 'special' | 'housekeeping' | 'bill_issue' | 'invoice',
    id: number,
    data: { status: string; handledBy?: string; notes?: string; assignedTo?: string; resolutionNotes?: string },
  ): Promise<void> {
    const typeMap: Record<string, string> = {
      special: 'special',
      housekeeping: 'housekeeping',
      bill_issue: 'bill-issue',
      invoice: 'invoice',
    };
    await apiClient.patch(
      `/bookings/guest-requests/${typeMap[type]}/${id}/status`,
      data,
    );
  },
};

export default guestRequestsApi;
