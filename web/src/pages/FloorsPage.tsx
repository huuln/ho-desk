import React, { useState, useMemo } from 'react';
import {
  Button, Space, Modal, Form, Input, InputNumber, Select,
  message, Popconfirm, Typography, Alert, Spin, Empty, Tooltip, Badge,
} from 'antd';
import {
  EditOutlined, DeleteOutlined, PlusOutlined, ApartmentOutlined,
  HomeOutlined, SwapOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { floorsApi, CreateFloorPayload, UpdateFloorPayload } from '../api/floors';
import { roomsApi, roomTypesApi } from '../api/rooms';
import { Floor, Room, RoomType } from '../types';
import { useHotel } from '../contexts/HotelContext';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader } from '../components/common';

const { Text } = Typography;
const { TextArea } = Input;

// ── Room status mini-badge ────────────────────────────────────────────────────
const STATUS_COLORS: Record<string, { bg: string; dot: string; label: string }> = {
  active:      { bg: '#f3f4f6', dot: '#9ca3af', label: 'Trống'    },
  maintenance: { bg: '#fee2e2', dot: '#ef4444', label: 'Bảo trì'  },
  inactive:    { bg: '#f9fafb', dot: '#d1d5db', label: 'Không dùng' },
};
const getStatusCfg = (s?: string) => STATUS_COLORS[s || 'active'] || STATUS_COLORS['active'];

// ── Room card in floor plan ───────────────────────────────────────────────────
interface RoomCardProps {
  room: Room;
  typeName: string;
  onAssign: (room: Room) => void;
  canEdit: boolean;
}
const RoomCard: React.FC<RoomCardProps> = ({ room, typeName, onAssign, canEdit }) => {
  const cfg = getStatusCfg(room.status);
  return (
    <Tooltip
      title={
        <div style={{ fontSize: 12, lineHeight: 1.7 }}>
          <div style={{ fontWeight: 700 }}>Phòng {room.roomNumber}</div>
          <div style={{ color: '#cbd5e1' }}>{typeName}</div>
          {canEdit && <div style={{ color: '#7dd3fc', marginTop: 4 }}>Click để chuyển tầng</div>}
        </div>
      }
      placement="top"
    >
      <div
        onClick={() => canEdit && onAssign(room)}
        style={{
          width: 96,
          background: cfg.bg,
          borderRadius: 8,
          border: '1px solid #e5e7eb',
          borderLeft: `3px solid ${cfg.dot}`,
          padding: '8px 10px',
          cursor: canEdit ? 'pointer' : 'default',
          transition: 'all 0.15s',
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
        }}
        onMouseEnter={e => {
          if (!canEdit) return;
          (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)';
          (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLDivElement).style.boxShadow = '';
          (e.currentTarget as HTMLDivElement).style.transform = '';
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text strong style={{ fontSize: 14, lineHeight: 1 }}>{room.roomNumber}</Text>
          {canEdit && <SwapOutlined style={{ fontSize: 10, color: '#9ca3af' }} />}
        </div>
        <div style={{
          fontSize: 9, color: '#9ca3af',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {typeName}
        </div>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 3,
          fontSize: 9, color: cfg.dot, fontWeight: 600,
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: cfg.dot, display: 'inline-block' }} />
          {cfg.label}
        </div>
      </div>
    </Tooltip>
  );
};

// ── Floor section ─────────────────────────────────────────────────────────────
interface FloorSectionProps {
  floor: Floor | null;
  rooms: Room[];
  roomTypeMap: Map<number, RoomType>;
  onEditFloor?: (f: Floor) => void;
  onDeleteFloor?: (f: Floor) => void;
  onAssignRoom: (room: Room) => void;
  canEdit: boolean;
  canDelete: boolean;
  isUnassigned?: boolean;
}
const FloorSection: React.FC<FloorSectionProps> = ({
  floor, rooms, roomTypeMap, onEditFloor, onDeleteFloor,
  onAssignRoom, canEdit, canDelete, isUnassigned,
}) => {
  const activeCount = rooms.filter(r => (r.status as string) === 'active').length;
  const maintCount  = rooms.filter(r => (r.status as string) === 'maintenance').length;

  const headerBg     = isUnassigned ? '#f9fafb' : '#1677ff';
  const headerColor  = isUnassigned ? '#6b7280' : '#fff';
  const borderColor  = isUnassigned ? '#e5e7eb' : '#1677ff20';

  const floorTitle = floor
    ? (floor.floorName ? `Tầng ${floor.floorNumber} — ${floor.floorName}` : `Tầng ${floor.floorNumber}`)
    : 'Chưa gán tầng';

  return (
    <div style={{
      border: `1px solid ${borderColor}`,
      borderRadius: 10,
      overflow: 'hidden',
      marginBottom: 16,
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    }}>
      {/* Header */}
      <div style={{
        background: headerBg,
        padding: '10px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <Space size={10} align="center">
          <div style={{
            background: isUnassigned ? '#e5e7eb' : '#fff2',
            borderRadius: 6, padding: '2px 10px',
            fontSize: 13, fontWeight: 700, color: headerColor,
          }}>
            {floorTitle}
          </div>
          <Text style={{ fontSize: 12, color: isUnassigned ? '#9ca3af' : '#ffffffcc' }}>
            {rooms.length} phòng
          </Text>
          {activeCount > 0 && (
            <span style={{
              background: isUnassigned ? '#dcfce7' : '#fff2',
              color: isUnassigned ? '#16a34a' : '#d1fae5',
              borderRadius: 10, padding: '1px 8px', fontSize: 11, fontWeight: 600,
            }}>
              {activeCount} hoạt động
            </span>
          )}
          {maintCount > 0 && (
            <span style={{
              background: isUnassigned ? '#fee2e2' : '#fff2',
              color: isUnassigned ? '#b91c1c' : '#fecaca',
              borderRadius: 10, padding: '1px 8px', fontSize: 11, fontWeight: 600,
            }}>
              {maintCount} bảo trì
            </span>
          )}
          {floor?.description && (
            <Text style={{ fontSize: 11, color: isUnassigned ? '#9ca3af' : '#ffffffaa', fontStyle: 'italic' }}>
              {floor.description}
            </Text>
          )}
        </Space>
        {floor && (
          <Space size={4}>
            {canEdit && (
              <Button
                size="small" type="text"
                icon={<EditOutlined />}
                onClick={() => onEditFloor?.(floor)}
                style={{ color: isUnassigned ? '#6b7280' : '#ffffffcc' }}
                title="Sửa tầng"
              />
            )}
            {canDelete && (
              <Popconfirm
                title="Xóa tầng này?"
                description="Các phòng thuộc tầng này sẽ không còn gán tầng."
                onConfirm={() => onDeleteFloor?.(floor)}
                okText="Xóa" cancelText="Hủy" okButtonProps={{ danger: true }}
              >
                <Button
                  size="small" type="text" danger
                  icon={<DeleteOutlined />}
                  style={{ color: isUnassigned ? undefined : '#fca5a5' }}
                  title="Xóa tầng"
                />
              </Popconfirm>
            )}
          </Space>
        )}
      </div>

      {/* Room grid */}
      <div style={{ padding: '12px 16px', background: '#fff', minHeight: 60 }}>
        {rooms.length === 0 ? (
          <Text type="secondary" style={{ fontSize: 12, fontStyle: 'italic' }}>
            {isUnassigned ? 'Tất cả phòng đã được gán tầng' : 'Tầng này chưa có phòng nào'}
          </Text>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {rooms.map(room => (
              <RoomCard
                key={room.id}
                room={room}
                typeName={roomTypeMap.get(room.ebotRoomTypeId)?.roomTypeName || `#${room.ebotRoomTypeId}`}
                onAssign={onAssignRoom}
                canEdit={canEdit}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────────
const FloorsPage: React.FC = () => {
  const { selectedHotelId } = useHotel();
  const { canEditHotel, canDeleteHotel } = useAuth();
  const canEdit   = canEditHotel(selectedHotelId);
  const canDelete = canDeleteHotel(selectedHotelId);
  const queryClient = useQueryClient();

  // Modal: add/edit floor
  const [isFloorModalOpen, setIsFloorModalOpen]   = useState(false);
  const [editingFloor, setEditingFloor]             = useState<Floor | null>(null);
  const [floorForm] = Form.useForm();

  // Modal: assign room to floor
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [assigningRoom, setAssigningRoom]           = useState<Room | null>(null);
  const [assignFloorId, setAssignFloorId]           = useState<number | null>(null);

  // ── Data ─────────────────────────────────────────────────────────────────
  const { data: floors = [], isLoading: floorsLoading } = useQuery({
    queryKey: ['floors', selectedHotelId],
    queryFn: () => floorsApi.list({ ebotHotelId: selectedHotelId || undefined }),
    enabled: !!selectedHotelId,
  });

  const { data: roomsData, isLoading: roomsLoading } = useQuery({
    queryKey: ['floor-plan-rooms', selectedHotelId],
    queryFn: () => roomsApi.list({ hotelId: selectedHotelId || undefined, limit: 100 }),
    enabled: !!selectedHotelId,
    staleTime: 0,
  });

  const { data: roomTypesData } = useQuery({
    queryKey: ['roomTypes', selectedHotelId],
    queryFn: () => roomTypesApi.list({ ebot_hotel_id: selectedHotelId || undefined, limit: 100 }),
    enabled: !!selectedHotelId,
  });

  const roomTypeMap = useMemo(() => {
    const m = new Map<number, RoomType>();
    roomTypesData?.data?.items?.forEach(rt => m.set(rt.id, rt));
    return m;
  }, [roomTypesData]);

  // Group rooms by floorId
  const roomsByFloor = useMemo(() => {
    const allRooms: Room[] = roomsData?.data?.items || [];
    const m = new Map<number | null, Room[]>();
    m.set(null, []); // unassigned bucket
    floors.forEach(f => m.set(f.id, []));
    allRooms.forEach(r => {
      const key = (r.floorId && m.has(r.floorId)) ? r.floorId : null;
      m.get(key)!.push(r);
    });
    // sort rooms within each floor by room number
    m.forEach(rooms => rooms.sort((a, b) =>
      a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true })
    ));
    return m;
  }, [roomsData, floors]);

  const totalRooms = roomsData?.data?.items?.length ?? 0;

  // Floors sorted descending
  const sortedFloors = useMemo(
    () => [...floors].sort((a, b) => b.floorNumber - a.floorNumber),
    [floors],
  );

  // ── Floor mutations ───────────────────────────────────────────────────────
  const createFloorMutation = useMutation({
    mutationFn: (payload: CreateFloorPayload) => floorsApi.create(payload),
    onSuccess: () => {
      message.success('Tạo tầng thành công');
      setIsFloorModalOpen(false);
      floorForm.resetFields();
      queryClient.invalidateQueries({ queryKey: ['floors'] });
    },
    onError: (err: any) => {
      message.error(err.response?.data?.error?.message || 'Tạo tầng thất bại');
    },
  });

  const updateFloorMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateFloorPayload }) =>
      floorsApi.update(id, payload),
    onSuccess: () => {
      message.success('Cập nhật tầng thành công');
      setIsFloorModalOpen(false);
      floorForm.resetFields();
      setEditingFloor(null);
      queryClient.invalidateQueries({ queryKey: ['floors'] });
    },
    onError: (err: any) => {
      message.error(err.response?.data?.error?.message || 'Cập nhật thất bại');
    },
  });

  const deleteFloorMutation = useMutation({
    mutationFn: (id: number) => floorsApi.delete(id),
    onSuccess: () => {
      message.success('Xóa tầng thành công');
      queryClient.invalidateQueries({ queryKey: ['floors'] });
      queryClient.invalidateQueries({ queryKey: ['floor-plan-rooms'] });
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
    },
    onError: (err: any) => {
      message.error(err.response?.data?.error?.message || 'Xóa tầng thất bại');
    },
  });

  // ── Room assign mutation ──────────────────────────────────────────────────
  const assignRoomMutation = useMutation({
    mutationFn: ({ roomId, floorId }: { roomId: number; floorId: number | null }) =>
      roomsApi.update(roomId, { floorId } as any),
    onSuccess: () => {
      message.success('Đã cập nhật tầng cho phòng');
      setIsAssignModalOpen(false);
      setAssigningRoom(null);
      queryClient.invalidateQueries({ queryKey: ['floor-plan-rooms'] });
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
    },
    onError: (err: any) => {
      message.error(err.response?.data?.error?.message || 'Cập nhật thất bại');
    },
  });

  // ── Handlers ──────────────────────────────────────────────────────────────
  const openCreateFloor = () => {
    setEditingFloor(null);
    floorForm.resetFields();
    setIsFloorModalOpen(true);
  };

  const openEditFloor = (floor: Floor) => {
    setEditingFloor(floor);
    floorForm.setFieldsValue({
      floorNumber: floor.floorNumber,
      floorName: floor.floorName ?? '',
      description: floor.description ?? '',
    });
    setIsFloorModalOpen(true);
  };

  const handleFloorSubmit = async () => {
    try {
      const values = await floorForm.validateFields();
      if (editingFloor) {
        updateFloorMutation.mutate({
          id: editingFloor.id,
          payload: {
            floorNumber: values.floorNumber,
            floorName: values.floorName || null,
            description: values.description || null,
          },
        });
      } else {
        createFloorMutation.mutate({
          ebotHotelId: selectedHotelId!,
          floorNumber: values.floorNumber,
          floorName: values.floorName || undefined,
          description: values.description || undefined,
        });
      }
    } catch {
      // antd validation
    }
  };

  const openAssignRoom = (room: Room) => {
    setAssigningRoom(room);
    setAssignFloorId(room.floorId ?? null);
    setIsAssignModalOpen(true);
  };

  const handleAssignConfirm = () => {
    if (!assigningRoom) return;
    assignRoomMutation.mutate({ roomId: assigningRoom.id, floorId: assignFloorId });
  };

  // ── Render ────────────────────────────────────────────────────────────────
  if (!selectedHotelId) {
    return (
      <div>
        <PageHeader title="Sơ đồ tầng" subtitle="Quản lý tầng và phân bổ phòng" />
        <Alert message="Vui lòng chọn khách sạn để xem sơ đồ tầng." type="info" showIcon />
      </div>
    );
  }

  const isLoading = floorsLoading || roomsLoading;
  const unassignedRooms = roomsByFloor.get(null) || [];

  return (
    <div>
      <PageHeader
        title="Sơ đồ tầng"
        subtitle={`${sortedFloors.length} tầng · ${totalRooms} phòng`}
        actionLabel={canEdit ? 'Thêm tầng' : undefined}
        onAction={canEdit ? openCreateFloor : undefined}
      />

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 60 }}><Spin size="large" /></div>
      ) : sortedFloors.length === 0 && totalRooms === 0 ? (
        <Empty
          image={<ApartmentOutlined style={{ fontSize: 48, color: '#d1d5db' }} />}
          description={
            <Space direction="vertical" size={4} style={{ textAlign: 'center' }}>
              <Text>Chưa có tầng nào được tạo</Text>
              {canEdit && (
                <Button type="primary" icon={<PlusOutlined />} onClick={openCreateFloor}>
                  Tạo tầng đầu tiên
                </Button>
              )}
            </Space>
          }
        />
      ) : (
        <>
          {/* Summary bar */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            {sortedFloors.map(f => {
              const cnt = (roomsByFloor.get(f.id) || []).length;
              return (
                <div
                  key={f.id}
                  onClick={() => {
                    document.getElementById(`floor-${f.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  style={{
                    background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 20,
                    padding: '4px 14px', fontSize: 12, fontWeight: 600, color: '#1d4ed8',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = '#dbeafe'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = '#eff6ff'; }}
                  title={`Nhảy tới ${f.floorName || `Tầng ${f.floorNumber}`}`}
                >
                  <HomeOutlined style={{ fontSize: 11 }} />
                  {f.floorName || `Tầng ${f.floorNumber}`}
                  <Badge count={cnt} showZero
                    style={{ backgroundColor: cnt > 0 ? '#1677ff' : '#d9d9d9', fontSize: 10 }}
                  />
                </div>
              );
            })}
            {unassignedRooms.length > 0 && (
              <div
                onClick={() => document.getElementById('floor-unassigned')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                style={{
                  background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 20,
                  padding: '4px 14px', fontSize: 12, color: '#6b7280', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.15s',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = '#f3f4f6'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = '#f9fafb'; }}
              >
                Chưa gán
                <Badge count={unassignedRooms.length} style={{ backgroundColor: '#9ca3af', fontSize: 10 }} />
              </div>
            )}
          </div>

          {/* Floor sections — top floor first */}
          {sortedFloors.map(floor => (
            <div id={`floor-${floor.id}`} key={floor.id}>
              <FloorSection
                floor={floor}
                rooms={roomsByFloor.get(floor.id) || []}
                roomTypeMap={roomTypeMap}
                onEditFloor={openEditFloor}
                onDeleteFloor={f => deleteFloorMutation.mutate(f.id)}
                onAssignRoom={openAssignRoom}
                canEdit={canEdit}
                canDelete={canDelete}
              />
            </div>
          ))}

          {/* Unassigned rooms */}
          {(unassignedRooms.length > 0 || sortedFloors.length === 0) && (
            <div id="floor-unassigned">
              <FloorSection
                floor={null}
                rooms={unassignedRooms}
                roomTypeMap={roomTypeMap}
                onAssignRoom={openAssignRoom}
                canEdit={canEdit}
                canDelete={false}
                isUnassigned
              />
            </div>
          )}
        </>
      )}

      {/* ── Modal: Add / Edit floor ── */}
      <Modal
        title={editingFloor ? 'Chỉnh sửa tầng' : 'Thêm tầng mới'}
        open={isFloorModalOpen}
        onOk={handleFloorSubmit}
        onCancel={() => { setIsFloorModalOpen(false); floorForm.resetFields(); setEditingFloor(null); }}
        confirmLoading={createFloorMutation.isPending || updateFloorMutation.isPending}
        okText={editingFloor ? 'Cập nhật' : 'Tạo'}
        cancelText="Hủy"
        width={460}
      >
        <Form form={floorForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="floorNumber"
            label="Số tầng"
            rules={[{ required: true, message: 'Vui lòng nhập số tầng' }]}
          >
            <InputNumber
              min={-10} max={200}
              style={{ width: '100%' }}
              placeholder="Ví dụ: 1, 2, -1 (tầng hầm), 0 (tầng trệt)"
            />
          </Form.Item>
          <Form.Item name="floorName" label="Tên tầng (tuỳ chọn)">
            <Input placeholder="Ví dụ: Tầng trệt, Lobby, Penthouse..." maxLength={100} />
          </Form.Item>
          <Form.Item name="description" label="Mô tả (tuỳ chọn)">
            <TextArea rows={2} maxLength={500} placeholder="Mô tả ngắn về tầng..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* ── Modal: Assign room to floor ── */}
      <Modal
        title={
          <Space>
            <SwapOutlined />
            <span>Chuyển phòng {assigningRoom?.roomNumber} sang tầng</span>
          </Space>
        }
        open={isAssignModalOpen}
        onOk={handleAssignConfirm}
        onCancel={() => { setIsAssignModalOpen(false); setAssigningRoom(null); }}
        confirmLoading={assignRoomMutation.isPending}
        okText="Xác nhận"
        cancelText="Hủy"
        width={400}
      >
        <div style={{ marginTop: 16 }}>
          {assigningRoom && (
            <div style={{ marginBottom: 12, padding: '8px 12px', background: '#f8fafc', borderRadius: 6, fontSize: 13 }}>
              <Text type="secondary">Hiện tại: </Text>
              <Text strong>
                {assigningRoom.floorId
                  ? (floors.find(f => f.id === assigningRoom.floorId)
                    ? (() => { const f = floors.find(ff => ff.id === assigningRoom.floorId)!; return f.floorName ? `Tầng ${f.floorNumber} — ${f.floorName}` : `Tầng ${f.floorNumber}`; })()
                    : `Tầng ${assigningRoom.floor}`)
                  : 'Chưa gán tầng'}
              </Text>
            </div>
          )}
          <Select
            style={{ width: '100%' }}
            placeholder="Chọn tầng mới..."
            allowClear
            value={assignFloorId}
            onChange={v => setAssignFloorId(v ?? null)}
            options={sortedFloors.map(f => ({
              value: f.id,
              label: f.floorName ? `Tầng ${f.floorNumber} — ${f.floorName}` : `Tầng ${f.floorNumber}`,
            }))}
          />
          {floors.length === 0 && (
            <Alert
              style={{ marginTop: 12 }}
              type="warning"
              message="Chưa có tầng nào. Hãy tạo tầng trước."
              showIcon
            />
          )}
        </div>
      </Modal>
    </div>
  );
};

export default FloorsPage;
