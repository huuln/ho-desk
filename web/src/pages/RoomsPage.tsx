import React, { useState, useMemo } from 'react';
import {
  Table, Space, Button, Modal, Form, Input, Select,
  message, Popconfirm, Alert, Image, Avatar, Tag, Tooltip, Segmented,
  Typography, Spin, Empty,
} from 'antd';
import {
  EditOutlined, DeleteOutlined, BankOutlined, PictureOutlined,
  TableOutlined, AppstoreOutlined, ToolOutlined, CheckCircleOutlined, MinusCircleOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { roomsApi, roomTypesApi, RoomFilters } from '../api/rooms';
import { floorsApi } from '../api/floors';
import { Room, RoomType, Floor } from '../types';
import { useHotel } from '../contexts/HotelContext';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader, StatusBadge } from '../components/common';
import RoomControlDrawer from '../components/RoomControlDrawer';
import iotApiClient from '../api/iotApiClient';
import type { ColumnsType } from 'antd/es/table';

// ── IoT room type ──────────────────────────────────────────────────────────────
interface IotRoom {
  id: number;
  roomNumber: string;
  status?: string;
  booking?: { guestName?: string; checkIn?: string; checkOut?: string };
}
function extractArr(d: any): any[] {
  if (!d) return [];
  if (Array.isArray(d)) return d;
  if (Array.isArray(d.data))  return d.data;
  if (Array.isArray(d.rooms)) return d.rooms;
  return [];
}

const { Text } = Typography;

const PLACEHOLDER_IMAGE = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA4MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iNjAiIGZpbGw9IiNGMEYwRjAiLz48cGF0aCBkPSJNMzIgMjRIMjhDMjYuODk1NCAyNCAyNiAyNC44OTU0IDI2IDI2VjM0QzI2IDM1LjEwNDYgMjYuODk1NCAzNiAyOCAzNkg1MkM1My4xMDQ2IDM2IDU0IDM1LjEwNDYgNTQgMzRWMjZDNTQgMjQuODk1NCA1My4xMDQ2IDI0IDUyIDI0SDQ4IiBzdHJva2U9IiNCRkJGQkYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGNpcmNsZSBjeD0iNDAiIGN5PSIyNCIgcj0iNCIgc3Ryb2tlPSIjQkZCRkJGIiBzdHJva2Utd2lkdGg9IjIiLz48L3N2Zz4=';

// ── Status config (IoT dashboard style) ──────────────────────────────────────
const STATUS_CONFIG: Record<string, { topColor: string; dotColor: string; textColor: string; bgBadge: string; label: string }> = {
  checkin:     { topColor: '#3b82f6', dotColor: '#3b82f6', textColor: '#1d4ed8', bgBadge: '#dbeafe', label: 'Có khách'   },
  reserved:    { topColor: '#f59e0b', dotColor: '#f59e0b', textColor: '#b45309', bgBadge: '#fef3c7', label: 'Đã đặt'     },
  vacant:      { topColor: '#9ca3af', dotColor: '#9ca3af', textColor: '#6b7280', bgBadge: '#f3f4f6', label: 'Trống'      },
  maintenance: { topColor: '#ef4444', dotColor: '#ef4444', textColor: '#b91c1c', bgBadge: '#fee2e2', label: 'Bảo trì'    },
  inactive:    { topColor: '#d1d5db', dotColor: '#d1d5db', textColor: '#9ca3af', bgBadge: '#f9fafb', label: 'Không dùng' },
};

// Legend entries for footer
const LEGEND_ENTRIES = [
  { key: 'checkin',     dot: '#3b82f6', label: 'Có khách (CI)' },
  { key: 'reserved',    dot: '#f59e0b', label: 'Đã đặt'        },
  { key: 'vacant',      dot: '#9ca3af', label: 'Trống'         },
  { key: 'maintenance', dot: '#ef4444', label: 'Bảo trì'       },
];

function getDisplayKey(room: Room, iotRoom?: IotRoom): string {
  if (room.status === 'maintenance') return 'maintenance';
  if (room.status === 'cleaning')    return 'maintenance';
  return iotRoom?.status || 'vacant';
}
const getStatusCfg = (key: string) => STATUS_CONFIG[key] || STATUS_CONFIG['inactive'];

// ── Room card — IoT dashboard style ──────────────────────────────────────────
interface RoomCardProps {
  room: Room;
  typeName: string;
  iotRoom?: IotRoom;
  onControl: (r: Room) => void;
  onEdit: (r: Room) => void;
  canEdit: boolean;
}
const RoomCard: React.FC<RoomCardProps> = ({ room, typeName, iotRoom, onControl, onEdit, canEdit }) => {
  const key       = getDisplayKey(room, iotRoom);
  const cfg       = getStatusCfg(key);
  const isCI      = key === 'checkin';
  const guestName = iotRoom?.booking?.guestName;
  const checkOut  = iotRoom?.booking?.checkOut?.slice(0, 10);

  return (
    <Tooltip
      title={
        <div style={{ fontSize: 12, lineHeight: 1.6 }}>
          <div style={{ fontWeight: 700 }}>P.{room.roomNumber}</div>
          <div style={{ color: '#cbd5e1' }}>{typeName}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.dotColor, display: 'inline-block' }} />
            <span>{cfg.label}</span>
          </div>
          {guestName && <div style={{ color: '#7dd3fc', marginTop: 2 }}>👤 {guestName}</div>}
          {checkOut  && <div style={{ color: '#94a3b8', fontSize: 10 }}>CO: {checkOut}</div>}
          <div style={{ color: '#64748b', fontSize: 10, marginTop: 4 }}>Click để điều khiển IoT</div>
        </div>
      }
      placement="top"
    >
      <div
        onClick={() => onControl(room)}
        style={{
          width: 108,
          background: '#fff',
          borderRadius: 8,
          border: '1px solid #e5e7eb',
          borderTop: `3px solid ${cfg.topColor}`,
          padding: '8px 10px 7px',
          cursor: 'pointer',
          transition: 'all 0.18s',
          boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          position: 'relative',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-1px)';
          (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 16px rgba(0,0,0,0.10)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLDivElement).style.transform = '';
          (e.currentTarget as HTMLDivElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.07)';
        }}
      >
        {/* Row 1: Room number + Status badge */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#111827', lineHeight: 1 }}>
            {room.roomNumber}
          </span>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 3,
            background: cfg.bgBadge, borderRadius: 10,
            padding: '1px 6px', fontSize: 9, fontWeight: 600, color: cfg.textColor,
            flexShrink: 0, marginLeft: 4,
          }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: cfg.dotColor, display: 'inline-block',
              boxShadow: isCI ? `0 0 0 2px ${cfg.dotColor}44` : 'none',
            }} />
            {cfg.label}
          </span>
        </div>

        {/* Row 2: Room type */}
        <div style={{
          fontSize: 10, color: '#9ca3af',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {typeName}
        </div>

        {/* Row 3: Guest name (if checkin/reserved) */}
        {(isCI || key === 'reserved') && (
          <div style={{
            fontSize: 10, color: cfg.textColor, fontWeight: 500,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            borderTop: '1px solid #f3f4f6', paddingTop: 3,
          }}>
            {guestName
              ? `👤 ${guestName}`
              : isCI ? '🏠 Đang lưu trú' : '📋 Chờ nhận phòng'}
          </div>
        )}

        {/* Row 4: Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <ThunderboltOutlined style={{ fontSize: 10, color: '#4468f2', opacity: 0.5 }} />
          {canEdit && (
            <div
              onClick={e => { e.stopPropagation(); onEdit(room); }}
              style={{ color: '#9ca3af', cursor: 'pointer', padding: '1px 3px', fontSize: 11 }}
              title="Chỉnh sửa"
            >
              <EditOutlined />
            </div>
          )}
        </div>
      </div>
    </Tooltip>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────────
const RoomsPage: React.FC = () => {
  const [filters, setFilters] = useState<RoomFilters>({});
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [filterTypeId, setFilterTypeId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  // IoT control drawer
  const [controlRoom, setControlRoom] = useState<Room | null>(null);
  const [controlOpen, setControlOpen] = useState(false);
  const [form] = Form.useForm();
  const { selectedHotelId, hotels } = useHotel();
  const { hasPermission, canEditHotel, canDeleteHotel } = useAuth();
  const { t } = useTranslation();

  const canEdit   = canEditHotel(selectedHotelId);
  const canDelete = canDeleteHotel(selectedHotelId);
  const queryClient = useQueryClient();
  const selectedHotel = hotels.find(h => h.id === selectedHotelId);

  // IoT rooms — để lấy booking status
  const { data: iotRoomsRaw } = useQuery({
    queryKey: ['iot-rooms', selectedHotelId],
    queryFn: () => iotApiClient.get('/rooms', { params: { hotelId: selectedHotelId } }).then(r => r.data),
    enabled: !!selectedHotelId,
    staleTime: 60 * 1000,
    retry: false,
  });
  const iotByNumber = useMemo(() => {
    const m = new Map<string, IotRoom>();
    extractArr(iotRoomsRaw).forEach((r: IotRoom) => m.set(r.roomNumber, r));
    return m;
  }, [iotRoomsRaw]);

  // Fetch rooms — shared query for both views
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['rooms', selectedHotelId, filters],
    queryFn: () => roomsApi.list({
      ...filters,
      hotelId: selectedHotelId || undefined,
      ...(viewMode === 'grid' ? { limit: 100 } : {}),
    }),
    enabled: !!selectedHotelId,
  });

  const { data: roomTypesData } = useQuery({
    queryKey: ['roomTypes', selectedHotelId],
    queryFn: () => roomTypesApi.list({ ebot_hotel_id: selectedHotelId || undefined, limit: 100 }),
    enabled: !!selectedHotelId,
  });

  const { data: floorsData = [] } = useQuery({
    queryKey: ['floors', selectedHotelId],
    queryFn: () => floorsApi.list({ ebotHotelId: selectedHotelId || undefined }),
    enabled: !!selectedHotelId,
    staleTime: 5 * 60 * 1000,
  });

  const floorMap = useMemo(() => {
    const m = new Map<number, Floor>();
    floorsData.forEach(f => m.set(f.id, f));
    return m;
  }, [floorsData]);

  const roomTypeMap = useMemo(() => {
    const map = new Map<number, RoomType>();
    roomTypesData?.data.items.forEach(rt => map.set(rt.id, rt));
    return map;
  }, [roomTypesData]);

  const getRoomTypeImage = (roomTypeId: number): string | null => {
    const roomType = roomTypeMap.get(roomTypeId);
    if (!roomType?.images?.length) return null;
    const primaryImage = roomType.images.find(img => img.isPrimary) || roomType.images[0];
    return primaryImage?.url || null;
  };

  // ── Filtered rooms for grid ───────────────────────────────────────────────
  const allRooms = data?.data.items || [];
  const filteredRooms = useMemo(() => {
    return allRooms.filter(r => {
      if (filterTypeId && r.ebotRoomTypeId !== filterTypeId) return false;
      if (filterStatus && r.status !== filterStatus) return false;
      return true;
    });
  }, [allRooms, filterTypeId, filterStatus]);

  // ── Group by floor (descending) ───────────────────────────────────────────
  const floorGroups = useMemo(() => {
    const map = new Map<string, { floorNum: number; floorLabel: string; rooms: Room[] }>();
    filteredRooms.forEach(r => {
      let floorNum: number;
      let floorLabel: string;
      if (r.floorId && floorMap.has(r.floorId)) {
        const f = floorMap.get(r.floorId)!;
        floorNum = f.floorNumber;
        floorLabel = f.floorName
          ? `Tầng ${f.floorNumber} — ${f.floorName}`
          : `Tầng ${f.floorNumber}`;
      } else {
        floorNum = Number(r.floor) || 0;
        floorLabel = `Tầng ${floorNum}`;
      }
      const key = String(floorNum);
      if (!map.has(key)) map.set(key, { floorNum, floorLabel, rooms: [] });
      map.get(key)!.rooms.push(r);
    });
    map.forEach(({ rooms }) => rooms.sort((a, b) =>
      a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true })
    ));
    return Array.from(map.values()).sort((a, b) => b.floorNum - a.floorNum);
  }, [filteredRooms, floorMap]);

  // ── Status summary (dùng display key, có IoT) ────────────────────────────
  const statusCount = useMemo(() => {
    const cnt: Record<string, number> = {};
    allRooms.forEach(r => {
      const key = getDisplayKey(r, iotByNumber.get(r.roomNumber));
      cnt[key] = (cnt[key] || 0) + 1;
    });
    return cnt;
  }, [allRooms, iotByNumber]);

  // ── Mutations ─────────────────────────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: (data: Partial<Room>) => roomsApi.create({ ...data, ebotHotelId: selectedHotelId || undefined }),
    onSuccess: () => { message.success(t('rooms.createSuccess')); queryClient.invalidateQueries({ queryKey: ['rooms'] }); handleCloseModal(); },
    onError: () => message.error(t('rooms.createError')),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Room> }) => roomsApi.update(id, data),
    onSuccess: () => { message.success(t('rooms.updateSuccess')); queryClient.invalidateQueries({ queryKey: ['rooms'] }); handleCloseModal(); },
    onError: () => message.error(t('rooms.updateError')),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => roomsApi.updateStatus(id, status),
    onSuccess: () => { message.success(t('rooms.statusUpdated')); queryClient.invalidateQueries({ queryKey: ['rooms'] }); },
    onError: () => message.error(t('rooms.statusUpdateError')),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => roomsApi.delete(id),
    onSuccess: () => { message.success(t('rooms.deleteSuccess')); queryClient.invalidateQueries({ queryKey: ['rooms'] }); },
    onError: () => message.error(t('rooms.deleteError')),
  });

  const handleOpenModal = (room?: Room) => {
    setEditingRoom(room || null);
    form.setFieldsValue(room || {});
    if (!room) form.resetFields();
    setIsModalOpen(true);
  };

  const handleCloseModal = () => { setIsModalOpen(false); setEditingRoom(null); form.resetFields(); };
  const handleSubmit = (values: Partial<Room>) => {
    if (editingRoom) updateMutation.mutate({ id: editingRoom.id, data: values });
    else createMutation.mutate(values);
  };

  // ── Table columns ─────────────────────────────────────────────────────────
  const columns: ColumnsType<Room> = [
    {
      title: t('rooms.image'), key: 'image', width: 80,
      render: (_, record) => {
        const imageUrl = getRoomTypeImage(record.ebotRoomTypeId);
        return imageUrl
          ? <Image src={imageUrl} alt={record.roomNumber} width={60} height={45} style={{ objectFit: 'cover', borderRadius: 4 }} fallback={PLACEHOLDER_IMAGE} preview={{ mask: <PictureOutlined /> }} />
          : <Avatar shape="square" size={45} icon={<PictureOutlined />} style={{ backgroundColor: '#f0f0f0', color: '#bfbfbf' }} />;
      },
    },
    {
      title: t('rooms.roomNumber'), dataIndex: 'roomNumber', key: 'roomNumber',
      sorter: (a, b) => a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true }),
    },
    {
      title: t('rooms.roomType'), key: 'roomType',
      filters: roomTypesData?.data.items.map(rt => ({ text: rt.roomTypeName, value: rt.id })) || [],
      onFilter: (value, record) => record.ebotRoomTypeId === value,
      render: (_, record) => {
        const roomType = roomTypeMap.get(record.ebotRoomTypeId);
        return <Tag color="blue" style={{ margin: 0 }}>{roomType?.roomTypeName || `#${record.ebotRoomTypeId}`}</Tag>;
      },
    },
    {
      title: t('rooms.floor'), key: 'floor',
      sorter: (a, b) => {
        const fa = a.floorId ? (floorMap.get(a.floorId)?.floorNumber ?? 0) : 0;
        const fb = b.floorId ? (floorMap.get(b.floorId)?.floorNumber ?? 0) : 0;
        return fa - fb;
      },
      defaultSortOrder: 'ascend',
      render: (_, record) => {
        if (record.floorId && floorMap.has(record.floorId)) {
          const f = floorMap.get(record.floorId)!;
          const label = f.floorName ? `Tầng ${f.floorNumber} — ${f.floorName}` : `Tầng ${f.floorNumber}`;
          return <Tag color="geekblue" style={{ margin: 0 }}>{label}</Tag>;
        }
        return <Tag color="default" style={{ margin: 0 }}>—</Tag>;
      },
    },
    {
      title: t('common.status'), dataIndex: 'status', key: 'status',
      render: (status: string) => <StatusBadge status={status} type="room" />,
    },
    {
      title: t('common.actions'), key: 'actions', width: 200,
      render: (_, record) => (
        <Space>
          {hasPermission('rooms.update_status') && canEdit && (
            <Select size="small" value={record.status} style={{ width: 120 }}
              onChange={(status) => updateStatusMutation.mutate({ id: record.id, status })}
              options={[
                { value: 'active', label: t('status.room.active') },
                { value: 'inactive', label: t('status.room.inactive') },
                { value: 'maintenance', label: t('status.room.maintenance') },
              ]}
            />
          )}
          {hasPermission('rooms.update') && canEdit && (
            <Button type="text" icon={<EditOutlined />} onClick={() => handleOpenModal(record)} />
          )}
          {hasPermission('rooms.delete') && canDelete && (
            <Popconfirm title={t('rooms.deleteConfirm')} onConfirm={() => deleteMutation.mutate(record.id)}>
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  if (!selectedHotelId) {
    return (
      <>
        <PageHeader title={t('rooms.title')} subtitle={t('rooms.subtitle')} />
        <Alert message={t('rooms.hotelSelectionRequired')} description={t('rooms.hotelSelectionDescription')} type="warning" showIcon icon={<BankOutlined />} style={{ marginTop: 16 }} />
      </>
    );
  }

  const totalRooms = data?.data.total || 0;

  return (
    <>
      <PageHeader
        title={t('rooms.title')}
        subtitle={`${selectedHotel?.hotelName || ''} · ${totalRooms} ${t('rooms.roomsCount')}`}
        actionLabel={hasPermission('rooms.create') && canEdit ? t('rooms.addRoom') : undefined}
        onAction={hasPermission('rooms.create') && canEdit ? () => handleOpenModal() : undefined}
      />

      {/* ── Toolbar ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        {/* View toggle */}
        <Segmented
          value={viewMode}
          onChange={(v) => setViewMode(v as 'grid' | 'table')}
          options={[
            { value: 'grid',  icon: <AppstoreOutlined />, label: 'Sơ đồ phòng' },
            { value: 'table', icon: <TableOutlined />,    label: 'Danh sách'   },
          ]}
        />

        {/* Filter: Room type */}
        <Select
          allowClear
          placeholder="Lọc loại phòng"
          style={{ width: 180 }}
          value={filterTypeId}
          onChange={(v) => { setFilterTypeId(v ?? null); setFilters(f => ({ ...f, ebotRoomTypeId: v })); }}
          options={roomTypesData?.data.items.map(rt => ({ value: rt.id, label: rt.roomTypeName })) || []}
        />

        {/* Filter: Status */}
        <Select
          allowClear
          placeholder="Lọc trạng thái"
          style={{ width: 150 }}
          value={filterStatus}
          onChange={(v) => { setFilterStatus(v ?? null); setFilters(f => ({ ...f, status: v })); }}
          options={[
            { value: 'active',      label: <Space size={4}><CheckCircleOutlined style={{ color: '#52c41a' }} />Hoạt động</Space>  },
            { value: 'maintenance', label: <Space size={4}><ToolOutlined style={{ color: '#fa8c16' }} />Bảo trì</Space>          },
            { value: 'inactive',    label: <Space size={4}><MinusCircleOutlined style={{ color: '#bfbfbf' }} />Không dùng</Space> },
          ]}
        />

        {/* Status summary pills (IoT dashboard style) */}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {LEGEND_ENTRIES.map(({ key, dot, label }) => {
            const cnt = statusCount[key] || 0;
            if (!cnt && key !== 'checkin') return null;
            return (
              <div key={key} style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: getStatusCfg(key).bgBadge,
                border: `1px solid ${dot}30`,
                borderRadius: 20, padding: '4px 12px',
              }}>
                <span style={{
                  width: 8, height: 8, borderRadius: '50%', background: dot,
                  display: 'inline-block', flexShrink: 0,
                }} />
                <Text style={{ fontSize: 12, color: getStatusCfg(key).textColor }}>{label}</Text>
                <Text strong style={{ fontSize: 12, color: getStatusCfg(key).textColor }}>{cnt}</Text>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Grid / Floor plan view ── */}
      {viewMode === 'grid' && (
        <div style={{ minHeight: 200 }}>
          {isError ? (
            <Alert
              message="Lỗi tải dữ liệu phòng"
              description={(error as any)?.response?.data?.message || (error as any)?.message || 'Không thể kết nối đến server. Vui lòng thử lại.'}
              type="error"
              showIcon
              style={{ marginTop: 16 }}
            />
          ) : isLoading ? (
            <div style={{ textAlign: 'center', padding: 60 }}><Spin size="large" /></div>
          ) : floorGroups.length === 0 ? (
            <Empty description="Khách sạn này chưa có phòng nào" style={{ marginTop: 40 }} />
          ) : (
            floorGroups.map(({ floorNum, floorLabel, rooms }) => {
              const floorCI  = rooms.filter(r => getDisplayKey(r, iotByNumber.get(r.roomNumber)) === 'checkin').length;
              const floorRes = rooms.filter(r => getDisplayKey(r, iotByNumber.get(r.roomNumber)) === 'reserved').length;
              return (
                <div key={floorNum} style={{ marginBottom: 16 }}>
                  {/* Floor header — IoT dashboard style */}
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    marginBottom: 8, paddingBottom: 6,
                    borderBottom: '1px solid #f0f0f0',
                  }}>
                    <div style={{
                      background: '#1677ff', color: '#fff',
                      borderRadius: 6, padding: '3px 12px',
                      fontSize: 13, fontWeight: 700,
                    }}>
                      {floorLabel}
                    </div>
                    <Text type="secondary" style={{ fontSize: 12 }}>{rooms.length} phòng</Text>
                    {floorCI > 0 && (
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                        background: '#dbeafe', borderRadius: 10, padding: '2px 8px',
                        fontSize: 11, color: '#1d4ed8', fontWeight: 600,
                      }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#3b82f6', display: 'inline-block' }} />
                        {floorCI} CI
                      </span>
                    )}
                    {floorRes > 0 && (
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                        background: '#fef3c7', borderRadius: 10, padding: '2px 8px',
                        fontSize: 11, color: '#b45309', fontWeight: 600,
                      }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }} />
                        {floorRes} đặt
                      </span>
                    )}
                  </div>

                  {/* Room cards */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {rooms.map(room => (
                      <RoomCard
                        key={room.id}
                        room={room}
                        iotRoom={iotByNumber.get(room.roomNumber)}
                        typeName={roomTypeMap.get(room.ebotRoomTypeId)?.roomTypeName || `#${room.ebotRoomTypeId}`}
                        onControl={r => { setControlRoom(r); setControlOpen(true); }}
                        onEdit={handleOpenModal}
                        canEdit={canEdit && hasPermission('rooms.update')}
                      />
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ── Table view ── */}
      {viewMode === 'table' && (
        <Table
          columns={columns}
          dataSource={filteredRooms}
          rowKey="id"
          loading={isLoading}
          pagination={{
            total: data?.data.total,
            pageSize: data?.data.limit,
            current: data?.data.page,
            onChange: (page, pageSize) => setFilters(f => ({ ...f, page, limit: pageSize })),
          }}
        />
      )}

      {/* ── Legend (grid mode) ── */}
      {viewMode === 'grid' && !isLoading && (
        <div style={{ marginTop: 12, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <Text type="secondary" style={{ fontSize: 11 }}>Chú thích:</Text>
          {LEGEND_ENTRIES.map(({ key, dot, label }) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{ width: 16, height: 3, borderRadius: 2, background: dot }} />
              <Text type="secondary" style={{ fontSize: 11 }}>{label}</Text>
            </div>
          ))}
          {canEdit && <Text type="secondary" style={{ fontSize: 11, marginLeft: 4 }}>· Click vào phòng để điều khiển IoT</Text>}
        </div>
      )}

      {/* ── IoT Control Drawer ── */}
      <RoomControlDrawer
        room={controlRoom}
        open={controlOpen}
        onClose={() => { setControlOpen(false); setControlRoom(null); }}
        hotelId={selectedHotelId}
      />

      {/* ── Edit Modal ── */}
      <Modal
        title={editingRoom ? t('rooms.editRoom') : t('rooms.createRoom')}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="roomNumber" label={t('rooms.roomNumber')} rules={[{ required: true, message: t('validation.required') }]}>
            <Input placeholder={t('rooms.roomNumberPlaceholder')} />
          </Form.Item>
          <Form.Item name="ebotRoomTypeId" label={t('rooms.roomType')} rules={[{ required: true, message: t('validation.required') }]}>
            <Select
              placeholder={t('rooms.selectRoomType')}
              showSearch optionFilterProp="label"
              options={roomTypesData?.data.items.map(rt => ({ value: rt.id, label: `${rt.roomTypeName} (${rt.roomTypeCode})` })) || []}
            />
          </Form.Item>
          <Form.Item name="floorId" label="Tầng">
            <Select
              allowClear
              placeholder={floorsData.length === 0 ? 'Chưa có tầng — vào trang Sơ đồ tầng để tạo' : 'Chọn tầng...'}
              disabled={floorsData.length === 0}
              options={[...floorsData]
                .sort((a, b) => b.floorNumber - a.floorNumber)
                .map(f => ({
                  value: f.id,
                  label: f.floorName ? `Tầng ${f.floorNumber} — ${f.floorName}` : `Tầng ${f.floorNumber}`,
                }))}
            />
          </Form.Item>
          <Form.Item name="status" label={t('common.status')} initialValue="active">
            <Select options={[
              { value: 'active',      label: t('status.room.active') },
              { value: 'inactive',    label: t('status.room.inactive') },
              { value: 'maintenance', label: t('status.room.maintenance') },
            ]} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={handleCloseModal}>{t('common.cancel')}</Button>
              <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
                {editingRoom ? t('common.update') : t('common.create')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default RoomsPage;
