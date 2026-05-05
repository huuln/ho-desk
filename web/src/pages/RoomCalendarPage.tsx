import React, { useState, useMemo } from 'react';
import { Button, Select, Space, Tooltip, Spin, Empty, theme, Tag } from 'antd';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { roomsApi, RoomAvailabilityItem, RoomAvailabilityBooking } from '../api/rooms';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader } from '../components/common';

const DAYS_IN_VIEW = 14;

const STATUS_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  confirmed:   { bg: '#1890ff', border: '#096dd9', text: '#fff' },
  checked_in:  { bg: '#52c41a', border: '#389e0d', text: '#fff' },
  checked_out: { bg: '#8c8c8c', border: '#595959', text: '#fff' },
  cancelled:   { bg: '#ff4d4f', border: '#cf1322', text: '#fff' },
  pending:     { bg: '#faad14', border: '#d48806', text: '#fff' },
  no_show:     { bg: '#722ed1', border: '#531dab', text: '#fff' },
};

const RoomCalendarPage: React.FC = () => {
  const { t } = useTranslation();
  const { selectedHotelId } = useHotel();
  const navigate = useNavigate();
  const { token: themeToken } = theme.useToken();

  const [startDate, setStartDate] = useState(() => dayjs().startOf('day'));
  const [roomTypeFilter, setRoomTypeFilter] = useState<number | undefined>(undefined);

  const endDate = startDate.add(DAYS_IN_VIEW - 1, 'day');

  // Generate array of dates for the header
  const dates = useMemo(() => {
    const arr: dayjs.Dayjs[] = [];
    for (let i = 0; i < DAYS_IN_VIEW; i++) {
      arr.push(startDate.add(i, 'day'));
    }
    return arr;
  }, [startDate]);

  // Fetch room availability
  const { data: availability, isLoading } = useQuery({
    queryKey: ['room-availability', selectedHotelId, startDate.format('YYYY-MM-DD'), endDate.format('YYYY-MM-DD'), roomTypeFilter],
    queryFn: () => roomsApi.getAvailability({
      startDate: startDate.format('YYYY-MM-DD'),
      endDate: endDate.format('YYYY-MM-DD'),
      ebotHotelId: selectedHotelId!,
      ebotRoomTypeId: roomTypeFilter,
    }),
    enabled: !!selectedHotelId,
    refetchInterval: 60000,
  });

  const rooms = availability?.data?.rooms || [];

  // Extract unique room types for filter
  const roomTypes = useMemo(() => {
    const map = new Map<number, string>();
    rooms.forEach((item: RoomAvailabilityItem) => {
      if (!map.has(item.room.roomTypeId)) {
        map.set(item.room.roomTypeId, item.room.roomTypeName);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ value: id, label: name }));
  }, [rooms]);

  // Summary stats
  const totalRooms = rooms.length;
  const occupiedRooms = rooms.filter((r: RoomAvailabilityItem) => r.bookings.length > 0).length;
  const availableRooms = totalRooms - occupiedRooms;

  // Navigation handlers
  const goToday = () => setStartDate(dayjs().startOf('day'));
  const goPrev = () => setStartDate(s => s.subtract(7, 'day'));
  const goNext = () => setStartDate(s => s.add(7, 'day'));

  // Calculate booking bar position and width
  const getBookingStyle = (booking: RoomAvailabilityBooking) => {
    const ciDate = dayjs(booking.checkInDate);
    const coDate = dayjs(booking.checkOutDate);

    // Clamp to visible range
    const visibleStart = ciDate.isBefore(startDate) ? startDate : ciDate;
    const visibleEnd = coDate.isAfter(endDate.add(1, 'day')) ? endDate.add(1, 'day') : coDate;

    const startOffset = visibleStart.diff(startDate, 'day');
    const duration = visibleEnd.diff(visibleStart, 'day');

    if (duration <= 0) return null;

    const leftPercent = (startOffset / DAYS_IN_VIEW) * 100;
    const widthPercent = (duration / DAYS_IN_VIEW) * 100;

    const colors = STATUS_COLORS[booking.bookingStatus] || STATUS_COLORS.pending;

    return {
      position: 'absolute' as const,
      left: `${leftPercent}%`,
      width: `${widthPercent}%`,
      top: 4,
      bottom: 4,
      backgroundColor: colors.bg,
      borderLeft: ciDate.isBefore(startDate) ? 'none' : `3px solid ${colors.border}`,
      borderRadius: `${ciDate.isBefore(startDate) ? 0 : 4}px ${coDate.isAfter(endDate.add(1, 'day')) ? 0 : 4}px ${coDate.isAfter(endDate.add(1, 'day')) ? 0 : 4}px ${ciDate.isBefore(startDate) ? 0 : 4}px`,
      color: colors.text,
      fontSize: 11,
      padding: '2px 6px',
      overflow: 'hidden' as const,
      whiteSpace: 'nowrap' as const,
      textOverflow: 'ellipsis' as const,
      cursor: 'pointer',
      zIndex: 2,
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
    };
  };

  const handleBookingClick = (booking: RoomAvailabilityBooking) => {
    navigate(`/bookings?search=${booking.bookingReference}`);
  };

  // No hotel selected
  if (!selectedHotelId) {
    return (
      <div style={{ padding: 24 }}>
        <PageHeader title={t('roomCalendar.title')} />
        <Empty description={t('roomCalendar.noRooms')} style={{ marginTop: 60 }} />
      </div>
    );
  }

  const isToday = (date: dayjs.Dayjs) => date.isSame(dayjs(), 'day');
  const isWeekend = (date: dayjs.Dayjs) => date.day() === 0 || date.day() === 6;

  return (
    <div style={{ padding: 24 }}>
      <PageHeader title={t('roomCalendar.title')} />

      {/* Controls */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        flexWrap: 'wrap',
        gap: 8,
      }}>
        <Space wrap>
          <Space.Compact>
            <Button icon={<LeftOutlined />} onClick={goPrev} />
            <Button onClick={goToday}>{t('roomCalendar.today')}</Button>
            <Button icon={<RightOutlined />} onClick={goNext} />
          </Space.Compact>
          <span style={{ fontWeight: 500, fontSize: 14, color: themeToken.colorTextSecondary }}>
            {startDate.format('DD/MM')} - {endDate.format('DD/MM/YYYY')}
          </span>
        </Space>

        <Space wrap>
          <Select
            value={roomTypeFilter}
            onChange={setRoomTypeFilter}
            placeholder={t('roomCalendar.allRoomTypes')}
            allowClear
            style={{ minWidth: 160 }}
            options={roomTypes}
          />
          {!isLoading && (
            <Space size={12}>
              <Tag>{totalRooms} {t('roomCalendar.rooms')}</Tag>
              <Tag color="green">{availableRooms} {t('roomCalendar.available')}</Tag>
              <Tag color="red">{occupiedRooms} {t('roomCalendar.occupied')}</Tag>
            </Space>
          )}
        </Space>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
        {Object.entries(STATUS_COLORS).map(([status, colors]) => (
          <span key={status} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: themeToken.colorTextSecondary }}>
            <span style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: colors.bg, display: 'inline-block' }} />
            {t(`bookings.${status === 'checked_in' ? 'checkedIn' : status === 'checked_out' ? 'checkedOut' : status === 'no_show' ? 'cancelled' : status}`)}
          </span>
        ))}
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <Spin size="large" />
        </div>
      ) : rooms.length === 0 ? (
        <Empty description={t('roomCalendar.noRooms')} style={{ marginTop: 60 }} />
      ) : (
        <div style={{
          border: `1px solid ${themeToken.colorBorderSecondary}`,
          borderRadius: 8,
          overflow: 'auto',
        }}>
          {/* Header row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: `120px repeat(${DAYS_IN_VIEW}, 1fr)`,
            borderBottom: `1px solid ${themeToken.colorBorderSecondary}`,
            position: 'sticky',
            top: 0,
            zIndex: 10,
            backgroundColor: themeToken.colorBgElevated,
          }}>
            {/* Room column header */}
            <div style={{
              padding: '8px 12px',
              fontWeight: 600,
              fontSize: 12,
              borderRight: `1px solid ${themeToken.colorBorderSecondary}`,
              position: 'sticky',
              left: 0,
              zIndex: 11,
              backgroundColor: themeToken.colorBgElevated,
              display: 'flex',
              alignItems: 'center',
            }}>
              {t('bookings.room')}
            </div>
            {/* Date column headers */}
            {dates.map((date) => (
              <div
                key={date.format('YYYY-MM-DD')}
                style={{
                  padding: '4px 4px',
                  textAlign: 'center',
                  borderRight: `1px solid ${themeToken.colorBorderSecondary}`,
                  backgroundColor: isToday(date)
                    ? themeToken.colorPrimaryBg
                    : isWeekend(date)
                      ? `${themeToken.colorBgTextHover}`
                      : undefined,
                }}
              >
                <div style={{ fontSize: 10, color: themeToken.colorTextSecondary, textTransform: 'uppercase' }}>
                  {date.format('ddd')}
                </div>
                <div style={{
                  fontSize: 14,
                  fontWeight: isToday(date) ? 700 : 400,
                  color: isToday(date) ? themeToken.colorPrimary : undefined,
                }}>
                  {date.format('DD')}
                </div>
                <div style={{ fontSize: 10, color: themeToken.colorTextSecondary }}>
                  {date.format('MM')}
                </div>
              </div>
            ))}
          </div>

          {/* Room rows */}
          {rooms.map((item: RoomAvailabilityItem) => (
            <div
              key={item.room.id}
              style={{
                display: 'grid',
                gridTemplateColumns: `120px repeat(${DAYS_IN_VIEW}, 1fr)`,
                borderBottom: `1px solid ${themeToken.colorBorderSecondary}`,
                minHeight: 44,
              }}
            >
              {/* Room label */}
              <div style={{
                padding: '6px 12px',
                borderRight: `1px solid ${themeToken.colorBorderSecondary}`,
                position: 'sticky',
                left: 0,
                zIndex: 5,
                backgroundColor: themeToken.colorBgContainer,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{item.room.roomNumber}</div>
                <div style={{ fontSize: 10, color: themeToken.colorTextSecondary }}>{item.room.roomTypeCode}</div>
              </div>

              {/* Timeline cells */}
              <div style={{
                gridColumn: `2 / span ${DAYS_IN_VIEW}`,
                position: 'relative',
                display: 'grid',
                gridTemplateColumns: `repeat(${DAYS_IN_VIEW}, 1fr)`,
              }}>
                {/* Day cell backgrounds */}
                {dates.map((date) => (
                  <div
                    key={date.format('YYYY-MM-DD')}
                    style={{
                      borderRight: `1px solid ${themeToken.colorBorderSecondary}`,
                      backgroundColor: isToday(date)
                        ? `${themeToken.colorPrimaryBg}40`
                        : isWeekend(date)
                          ? `${themeToken.colorBgTextHover}40`
                          : undefined,
                    }}
                  />
                ))}

                {/* Booking bars */}
                {item.bookings.map((booking: RoomAvailabilityBooking) => {
                  const style = getBookingStyle(booking);
                  if (!style) return null;
                  return (
                    <Tooltip
                      key={booking.id}
                      title={
                        <div>
                          <div style={{ fontWeight: 600 }}>{booking.customerName}</div>
                          <div>{booking.bookingReference}</div>
                          <div>{dayjs(booking.checkInDate).format('DD/MM')} → {dayjs(booking.checkOutDate).format('DD/MM')}</div>
                          <div>{booking.numAdults} {t('bookings.adults')}{booking.numChildren > 0 ? ` + ${booking.numChildren} ${t('bookings.children')}` : ''}</div>
                          <Tag color={STATUS_COLORS[booking.bookingStatus]?.bg} style={{ marginTop: 4 }}>
                            {t(`bookings.${booking.bookingStatus === 'checked_in' ? 'checkedIn' : booking.bookingStatus === 'checked_out' ? 'checkedOut' : booking.bookingStatus}`)}
                          </Tag>
                        </div>
                      }
                    >
                      <div style={style} onClick={() => handleBookingClick(booking)}>
                        <span style={{ fontWeight: 600 }}>{booking.customerName}</span>
                        <span style={{ opacity: 0.8 }}>• {booking.bookingReference}</span>
                      </div>
                    </Tooltip>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RoomCalendarPage;
