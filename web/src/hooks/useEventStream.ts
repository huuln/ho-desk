import { useEffect, useRef, useCallback, useState } from 'react';

// Event types from backend SSE
export type EventType =
  | 'booking.created'
  | 'booking.updated'
  | 'booking.cancelled'
  | 'booking.checked_in'
  | 'booking.checked_out'
  | 'payment.completed'
  | 'booking.linked'
  | 'booking.unlinked'
  | 'heartbeat';

export interface SSEEventData {
  event_type: EventType;
  event_id: string;
  hotel_id: number;
  timestamp: string;
  data: {
    booking_reference?: string;
    ebot_booking_id?: number;
    customer_name?: string;
    total_amount?: string;
    amount?: number;
    [key: string]: unknown;
  };
}

interface UseEventStreamOptions {
  hotelId?: number | null;
  onBookingCreated?: (data: SSEEventData) => void;
  onBookingUpdated?: (data: SSEEventData) => void;
  onPaymentCompleted?: (data: SSEEventData) => void;
  onBookingLinked?: (data: SSEEventData) => void;
  onBookingUnlinked?: (data: SSEEventData) => void;
  onAnyEvent?: (data: SSEEventData) => void;
  enabled?: boolean;
}

// Token storage key (must match api/client.ts)
const ACCESS_TOKEN_KEY = 'access_token';

// SSE endpoint URL
// Use VITE_SSE_URL if set, otherwise derive from current hostname
// This allows SSE to work when accessing from different IPs (not just localhost)
const getSSEBaseUrl = () => {
  // If explicit SSE URL is configured, use it
  if (import.meta.env.VITE_SSE_URL) {
    return import.meta.env.VITE_SSE_URL;
  }

  // In development, use same hostname as frontend but port 3000 (backend port)
  if (import.meta.env.DEV) {
    const hostname = window.location.hostname; // e.g., "172.16.10.123" or "localhost"
    return `http://${hostname}:3000/api/v1`;
  }

  // In production, use relative URL (same origin)
  return import.meta.env.VITE_API_BASE_URL || '/api/v1';
};

export function useEventStream(options: UseEventStreamOptions) {
  const {
    hotelId,
    onBookingCreated,
    onBookingUpdated,
    onPaymentCompleted,
    onBookingLinked,
    onBookingUnlinked,
    onAnyEvent,
    enabled = true,
  } = options;

  const [isConnected, setIsConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = useCallback(() => {
    // Get token from localStorage
    const token = localStorage.getItem(ACCESS_TOKEN_KEY);

    // Don't connect if disabled or no token
    if (!enabled || !token) {
      return;
    }

    // Close existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      setIsConnected(false);
    }

    // Build URL with query params
    // SSE needs full URL for direct connection (bypass Vite proxy in dev)
    const sseBaseUrl = getSSEBaseUrl();
    const sseUrl = sseBaseUrl.startsWith('http')
      ? `${sseBaseUrl}/events/stream`
      : `${window.location.origin}${sseBaseUrl}/events/stream`;

    const url = new URL(sseUrl);
    if (hotelId) {
      url.searchParams.set('hotelId', String(hotelId));
    }
    // Pass token as query param since EventSource doesn't support headers
    url.searchParams.set('token', token);

    console.log('[SSE] Connecting to:', url.toString().replace(token, '***'));

    const es = new EventSource(url.toString());

    es.onopen = () => {
      console.log('[SSE] Connected successfully');
      setIsConnected(true);
      reconnectAttempts.current = 0; // Reset reconnect attempts on success
    };

    // Helper function to handle SSE event data
    const handleEventData = (event: MessageEvent, eventType?: string) => {
      try {
        // Parse the event data - may be nested JSON string
        let parsedData = JSON.parse(event.data);

        // If parsedData.data is a string, it's nested JSON - parse it again
        if (typeof parsedData.data === 'string') {
          parsedData = JSON.parse(parsedData.data);
        }

        const data: SSEEventData = parsedData;

        // Use event_type from data if eventType param is undefined
        const resolvedType = eventType || data.event_type;

        // Skip heartbeat logs
        if (resolvedType !== 'heartbeat') {
          console.log('[SSE] Received event:', resolvedType, 'ref:', data.data?.booking_reference, 'hotel:', data.hotel_id);
        }

        // Call onAnyEvent for all events
        onAnyEvent?.(data);

        switch (resolvedType) {
          case 'booking.created':
            console.log('[SSE] Booking created:', data.data?.booking_reference);
            onBookingCreated?.(data);
            break;

          case 'booking.updated':
          case 'booking.cancelled':
          case 'booking.checked_in':
          case 'booking.checked_out':
          case 'booking.checkin':  // Alternative event name from backend
          case 'booking.checkout': // Alternative event name from backend
            console.log('[SSE] Booking updated:', resolvedType, data.data?.booking_reference);
            onBookingUpdated?.(data);
            break;

          case 'payment.completed':
            console.log('[SSE] Payment completed:', data.data?.booking_reference);
            onPaymentCompleted?.(data);
            break;

          case 'booking.linked':
            console.log('[SSE] Booking linked:', data.data?.booking_reference, data.data?.channel);
            onBookingLinked?.(data);
            break;

          case 'booking.unlinked':
            console.log('[SSE] Booking unlinked:', data.data?.booking_reference, data.data?.channel);
            onBookingUnlinked?.(data);
            break;

          case 'heartbeat':
            // Keep-alive signal, ignore
            break;

          default:
            console.log('[SSE] Unknown event type:', resolvedType, 'data:', data);
        }
      } catch (err) {
        console.error('[SSE] Failed to parse event:', err, 'raw:', event.data);
      }
    };

    // Listen for named events (backend sends events with type field)
    const eventTypes = [
      'booking.created',
      'booking.updated',
      'booking.cancelled',
      'booking.checked_in',
      'booking.checked_out',
      'booking.checkin',
      'booking.checkout',
      'payment.completed',
      'booking.linked',
      'booking.unlinked',
      'heartbeat',
    ];

    eventTypes.forEach((eventType) => {
      es.addEventListener(eventType, (event) => {
        handleEventData(event as MessageEvent, eventType);
      });
    });

    // Also listen to default message event (fallback for unnamed events)
    es.onmessage = (event) => {
      try {
        const data: SSEEventData = JSON.parse(event.data);
        handleEventData(event, data.event_type);
      } catch (err) {
        console.error('[SSE] Failed to parse default message:', err);
      }
    };

    es.onerror = () => {
      console.error('[SSE] Connection error');
      es.close();
      setIsConnected(false);

      // Reconnect with exponential backoff
      if (reconnectAttempts.current < maxReconnectAttempts) {
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
        console.log(`[SSE] Reconnecting in ${delay}ms (attempt ${reconnectAttempts.current + 1}/${maxReconnectAttempts})`);

        reconnectTimeoutRef.current = setTimeout(() => {
          reconnectAttempts.current++;
          connect();
        }, delay);
      } else {
        console.error('[SSE] Max reconnect attempts reached');
      }
    };

    eventSourceRef.current = es;
  }, [hotelId, enabled, onBookingCreated, onBookingUpdated, onPaymentCompleted, onBookingLinked, onBookingUnlinked, onAnyEvent]);

  // Connect on mount and when dependencies change
  useEffect(() => {
    connect();

    return () => {
      // Cleanup on unmount
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (eventSourceRef.current) {
        console.log('[SSE] Disconnecting');
        eventSourceRef.current.close();
      }
    };
  }, [connect]);

  // Disconnect when tab is hidden, reconnect when visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Tab hidden - disconnect to save resources
        if (eventSourceRef.current) {
          console.log('[SSE] Tab hidden, disconnecting');
          eventSourceRef.current.close();
          eventSourceRef.current = null;
          setIsConnected(false);
        }
      } else {
        // Tab visible - reconnect
        console.log('[SSE] Tab visible, reconnecting');
        reconnectAttempts.current = 0;
        connect();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [connect]);

  return {
    isConnected,
    reconnect: () => {
      reconnectAttempts.current = 0;
      connect();
    },
  };
}
