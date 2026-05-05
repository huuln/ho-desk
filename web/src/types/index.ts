// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    timestamp: string;
    path?: string;
    version?: string;
  };
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{
      field: string;
      message: string;
    }>;
  };
}

export interface PaginatedData<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

// Auth types
export interface UserHotelAccess {
  hotelId: string;
  hotelName?: string;
  role: string;
  canEdit: boolean;
  canDelete: boolean;
  canSync: boolean;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: string;
  hotelIds: string[];
  hotelAccess?: UserHotelAccess[];
  // Computed for compatibility
  roles: string[];
  permissions: string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    hotelIds: string[];
  };
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

// Floor types
export interface Floor {
  id: number;
  ebotHotelId: number;
  floorNumber: number;
  floorName?: string | null;
  description?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

// Hotel types
export interface Hotel {
  id: number;
  hotelCode: string;
  hotelName: string;
  shortHotels: string;
  hotelNameEn?: string;
  hotelNameVi?: string;
  address?: string;
  city?: string;
  country?: string;
  phone?: string;
  email?: string;
  website?: string;
  starRating?: number;
  status: 'active' | 'inactive' | 'maintenance';
  checkInTime?: string;
  checkOutTime?: string;
  currency?: string;
  timezone?: string;
  description?: string;
  recommendations?: string;
  // PMS integration fields
  sourcePmsId?: number;      // PMS hotel ID (used by FAQs, Services)
  sourceHotelId?: string;    // External hotel ID in source PMS
  sourcePms?: string;        // PMS type (qloapps, onepms, etc.)
  hotelGroupId?: number;
  // Auto payment config
  autoPaymentRequest?: boolean;
  autoPaymentMethod?: 'vietqr' | 'payoo';
  defaultDepositPercentage?: number;
  autoPaymentDelaySeconds?: number;
  // Auto cancel config
  autoCancelUnpaidEnabled?: boolean;
  autoCancelTimeoutMinutes?: number;
  // F&B / Spa external config
  isFnbExternal?: boolean;
  isSpaExternal?: boolean;
  fnbOrderUrl?: string;
  spaOrderUrl?: string;
  floors?: Floor[];
  createdAt: string;
  updatedAt: string;
}

// Booking types
export type BookingStatus = 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled' | 'no_show';
export type PaymentStatus = 'awaiting' | 'partial' | 'paid' | 'refunded';
export type ChannelSource = 'direct' | 'ota' | 'agent' | 'corporate';

// Embedded customer info in booking response
export interface BookingCustomer {
  id: number;
  customerCode: string | null;
  fullName: string;
  firstname: string;
  lastname: string;
  email: string | null;
  phone: string | null;
  nationality: string | null;
  idNumber: string | null;
  idVerified: boolean;
}

export interface Booking {
  id: number;
  bookingReference: string;
  ebotHotelId: number;
  ebotCustomerId: number;
  bookingDate: string;
  checkInDate: string;
  checkOutDate: string;
  numNights: number;
  numRooms: number;
  numAdults: number;
  numChildren: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  // Payment fields
  totalAmount: string;
  totalPaid: string;
  totalRemaining: string;
  roomCharges: string;
  serviceCharges: string;
  taxAmount: string;
  discountAmount?: string;
  depositAmount: string;
  depositPaid: boolean;
  autoPaymentStatus?: 'not_sent' | 'scheduled' | 'sent' | 'failed';
  autoPaymentSentAt?: string;
  autoPaymentError?: string;
  refundAmount?: string;
  currency: string;
  specialRequests?: string;
  internalNotes?: string;
  channelSource?: ChannelSource;
  channelName?: string;
  actualCheckIn?: string;
  actualCheckOut?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
  allowed_actions?: {
    can_cancel: boolean;
    can_check_in: boolean;
    can_check_out: boolean;
  };
  // Embedded customer info (from API v1.7.0+)
  customer?: BookingCustomer | null;
}

// Customer types
export interface Customer {
  id: number;
  customerCode?: string;
  firstname: string;
  lastname: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  nationality?: string;
  idType?: string;
  idNumber?: string;
  idVerified?: boolean;
  address?: string;
  city?: string;
  country?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Room types
export type RoomStatus = 'available' | 'occupied' | 'maintenance' | 'cleaning';

export interface Room {
  id: number;
  roomNumber: string;
  roomName?: string | null;
  ebotRoomTypeId: number;
  ebotHotelId: number;
  floor?: number | null;
  floorId?: number | null;
  floorName?: string | null;
  building?: string | null;
  status: RoomStatus;
  isActive: boolean;
  isSmoking?: boolean;
  isAccessible?: boolean;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RoomTypeImage {
  id: number;
  ebotRoomTypeId: number;
  url: string;
  title?: string;
  isPrimary: boolean;
  sortOrder: number;
  source?: string;
  metadata?: {
    width?: number;
    height?: number;
    format?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface RoomType {
  id: number;
  ebotHotelId: number;
  roomTypeCode: string;
  roomTypeName: string;
  roomTypeNameEn?: string;
  roomTypeNameVi?: string;
  description?: string;
  basePrice: string;
  currency?: string;
  maxOccupancy: number;
  maxAdults: number;
  maxChildren?: number;
  bedType?: string;
  roomSize?: number;
  roomSizeUnit?: string;
  amenities?: string[];
  status: string;
  images?: RoomTypeImage[];
  createdAt: string;
  updatedAt: string;
}

// Extended Room with RoomType info
export interface RoomWithType extends Room {
  roomType?: RoomType;
}

// Service Image types
export interface ServiceImage {
  id: number;
  ebotServiceId: number;
  url: string;
  title?: string;
  isPrimary: boolean;
  sortOrder: number;
  source?: string;
  metadata?: {
    width?: number;
    height?: number;
    format?: string;
  };
  createdAt: string;
  updatedAt: string;
}

// Service types
export interface Service {
  id: number;
  serviceCode: string;
  serviceName: string;
  serviceNameEn?: string;
  serviceNameVi?: string;
  description?: string;
  category?: string;
  basePrice: string;
  currency?: string;
  unit?: string;
  isActive: boolean;
  images?: ServiceImage[];
  createdAt: string;
  updatedAt: string;
}

// Booking Service types (services attached to a booking)
export interface BookingService {
  id: number;
  ebotBookingId: number;
  ebotBookingDetailId: number | null;
  ebotServiceId: number;
  serviceDate: string | null;
  serviceTime: string | null;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  notes: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  service?: {
    id: number;
    serviceCode: string;
    serviceName: string;
    serviceNameEn: string | null;
    serviceNameVi: string | null;
    serviceCategory: string | null;
    unit: string | null;
  };
}

export interface BookingServicesSummary {
  count: number;
  totalCharges: number;
}

// Booking Room types (rooms attached to a booking)
export interface BookingRoom {
  id: number;
  ebotBookingId: number;
  ebotRoomTypeId: number;
  ebotRoomId: number | null;
  checkInDate: string;
  checkOutDate: string;
  numAdults: number;
  numChildren: number;
  basePricePerNight: string;
  totalRoomPrice: string;
  roomStatus: string;
  createdAt: string | null;
  updatedAt: string | null;
  roomType?: {
    id: number;
    roomTypeCode: string;
    roomTypeName: string;
    description: string | null;
    maxAdults: number;
    maxChildren: number;
    bedType: string | null;
  };
  room?: {
    id: number;
    roomNumber: string;
    roomName: string | null;
    floor: number | null;
    building: string | null;
  } | null;
}

export interface BookingRoomsSummary {
  count: number;
  totalCharges: number;
}

// Booking Payment types
export interface BookingPayment {
  id: number;
  ebotBookingId: number;
  paymentDate: string;
  paymentMethod: string;
  paymentType: string;
  amount: string;
  currency: string;
  transactionId: string | null;
  paymentStatus: string;
  paymentGateway: string | null;
  notes: string | null;
  sourcePaymentId: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface BookingPaymentsSummary {
  count: number;
  totalPaid: number;
  byStatus: Array<{
    status: string;
    count: number;
    total: number;
  }>;
}

// Special Request types (chatbot special requests for a booking)
export interface SpecialRequest {
  id: number;
  ebotBookingId: number;
  requestType: string | null;
  content: string;
  status: string | null;
  handledBy: string | null;
  handledAt: string | null;
  notes: string | null;
  platformUserId: string | null;
  channel: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

// Housekeeping Request types (chatbot housekeeping requests for a booking)
export interface HousekeepingRequest {
  id: number;
  ebotBookingId: number;
  requestType: string;
  requestedAt: string;
  requestedVia: string;
  dndUntilTime: string | null;
  status: string;
  notes: string | null;
  completedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

// Bill Issue types (chatbot bill issues for a booking)
export interface BillIssue {
  id: number;
  ebotBookingId: number;
  reportedByChannelId: number | null;
  issueType: string;
  description: string;
  reportedAt: string;
  status: string;
  assignedTo: string | null;
  resolutionNotes: string | null;
  resolvedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

// FAQ types - matches eBot FaqResponseDto
export interface FAQ {
  id: number;
  hotelId: number | null;  // eBot uses hotelId (not ebotHotelId)
  question: string | null;
  answer: string | null;
  keywordSearch: string | null;
  langId: number | null;
  active: boolean | null;  // eBot uses active (not isActive)
  dateAdd: string | null;
  dateUpd: string | null;
}

// Recommendation types - matches eBot RecommendationResponseDto
export interface Recommendation {
  id: number;
  ebotHotelId: number;
  category: string;
  name: string;
  description: string | null;
  address: string | null;
  distanceKm: number | null;
  rating: number | null;
  priceRange: string | null;
  openingHours: string | null;
  phone: string | null;
  website: string | null;
  googleMapsUrl: string | null;
  imageUrl: string | null;
  isActive: boolean;
  displayOrder: number;
  createdAt: string | null;
  updatedAt: string | null;
}

// Audit log types - matches eBot AuditLogResponseDto
export interface AuditLog {
  id: number;
  actorType: string;
  actorId: string | null;
  actorName: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  hotelId: number | null;
  channel: string | null;
  channelUid: string | null;
  oldValue: Record<string, unknown> | null;
  newValue: Record<string, unknown> | null;
  metadata: Record<string, unknown> | null;
  requestId: string | null;
  ipAddress: string | null;
  status: string;
  errorMessage: string | null;
  createdAt: string | null;
}

export interface AuditLogStats {
  action: string;
  entityType: string;
  count: number;
}

// System types
export interface IntegrationConnection {
  id: number;
  name: string;
  type: 'ebot' | 'pms' | 'ota' | 'webhook';
  baseUrl?: string;
  status: 'active' | 'inactive' | 'error';
  createdAt: string;
  updatedAt: string;
}

// Dashboard types
export interface DashboardSummary {
  kpi: {
    total_hotels: number;
    total_bookings: number;
    total_customers: number;
    total_rooms: number;
    occupancy_rate: number;       // % = checked_in / total_rooms * 100
    pending_actions: number;      // confirmed + awaiting payment
  };
  today: {
    check_ins: number;
    check_outs: number;
  };
  bookings_by_status: {
    confirmed: number;
    checked_in: number;
    pending: number;
    cancelled: number;
    no_show: number;
  };
  bookings_by_channel: {
    name: string;
    value: number;
  }[];
  bookings_by_payment: {
    name: string;
    value: number;
  }[];
  trend_7days: {
    date: string;       // "18/04"
    check_ins: number;
    check_outs: number;
  }[];
  generated_at: string;
}

// OA Channel types (Official Account / Messaging Channels)
export type OaPlatform = 'zalo' | 'facebook' | 'telegram' | 'whatsapp' | 'line' | 'webchat';

export interface OaChannel {
  id: number;
  oaId: string;
  oaName: string;
  platform: OaPlatform;
  isActive: boolean;
  hotelsCount: number;
  lastSyncedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface OaChannelDetail extends OaChannel {
  hotels: OaChannelHotel[];
  configJson: Record<string, unknown> | null;
}

export interface OaChannelHotel {
  hotelId: number;
  hotelName: string;
  hotelCode: string;
  city: string | null;
  status: string;
  isDefault: boolean;
  displayOrder: number;
  hotelAlias: string | null;
}

export interface HotelOaChannel {
  oaChannelId: number;
  oaId: string;
  oaName: string;
  platform: OaPlatform;
  isDefault: boolean;
  displayOrder: number;
  hotelAlias: string | null;
  isActive: boolean;
}

// PMS System types
export interface PmsSystem {
  id: number;
  pmsCode: string;
  pmsName: string;
  pmsVersion: string | null;
  adapterClass: string;
  isActive: boolean;
  hotelsCount: number;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface PaymentMethodBankInfo {
  bankBin: string;
  accountNumber: string;
  accountName: string;
  bankName?: string;
}

export interface PaymentMethod {
  id: number;
  ebotHotelId: number | null;
  sourcePaymentMethodId: string;
  name: string;
  type: string | null;
  bankInfo: PaymentMethodBankInfo | null;
  isActive: boolean;
  sortOrder: number;
  syncedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface Promotion {
  id: number;
  ebotHotelId: number | null;
  promotionCode: string;
  promotionName: string;
  discountType: string;
  discountValue: string;
  minNights: number | null;
  minAmount: string | null;
  maxDiscount: string | null;
  startDate: string;
  endDate: string;
  applicableDays: string | null;
  applicableRoomTypes: string | null;
  isActive: boolean;
  description: string | null;
  usageLimit: number | null;
  usageCount: number | null;
  createdAt: string | null;
  updatedAt: string | null;
  hotelName?: string;
}
