import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Card, Row, Col, Input, Select, Button, Space, Alert, Spin, Empty, message, Tooltip, Tag } from 'antd';
import { BankOutlined, DownloadOutlined, PrinterOutlined, QrcodeOutlined, SearchOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import { roomsApi, roomTypesApi } from '../api/rooms';
import { oaChannelsApi, HotelOaChannel, OaPlatform } from '../api/oaChannels';
import { useHotel } from '../contexts/HotelContext';
import { PageHeader } from '../components/common';
import { Room, RoomType } from '../types';

const QR_SIZE = 250;

// Platform config: colors, URL builder, label
const platformConfig: Record<OaPlatform, { label: string; color: string; hex: string; buildUrl: (oaId: string) => string }> = {
  zalo: {
    label: 'Zalo',
    color: 'blue',
    hex: '#0068FF',
    buildUrl: (oaId) => `https://zalo.me/${oaId}`,
  },
  facebook: {
    label: 'Facebook',
    color: 'geekblue',
    hex: '#1877F2',
    buildUrl: (oaId) => `https://m.me/${oaId}`,
  },
  telegram: {
    label: 'Telegram',
    color: 'cyan',
    hex: '#26A5E4',
    buildUrl: (oaId) => `https://t.me/${oaId}`,
  },
  whatsapp: {
    label: 'WhatsApp',
    color: 'green',
    hex: '#25D366',
    buildUrl: (oaId) => `https://wa.me/${oaId}`,
  },
  line: {
    label: 'LINE',
    color: 'lime',
    hex: '#06C755',
    buildUrl: (oaId) => `https://line.me/R/oaMessage/@${oaId}`,
  },
  webchat: {
    label: 'Web Chat',
    color: 'purple',
    hex: '#722ED1',
    buildUrl: (oaId) => oaId, // oaId is the full URL for webchat
  },
};

const RoomQrCodesPage: React.FC = () => {
  const { t } = useTranslation();
  const { selectedHotelId, hotels } = useHotel();
  const selectedHotel = hotels.find(h => h.id === selectedHotelId);

  // Channel selection
  const [selectedChannelId, setSelectedChannelId] = useState<number | undefined>();

  // Filters
  const [searchText, setSearchText] = useState('');
  const [filterRoomType, setFilterRoomType] = useState<number | undefined>();
  const [filterFloor, setFilterFloor] = useState<string | undefined>();

  // QR cache: `${channelId}_${roomId}` -> dataURL
  const [qrCache, setQrCache] = useState<Record<string, string>>({});
  const [generating, setGenerating] = useState(false);

  // Fetch rooms (max limit=100 per API validation)
  const { data: roomsData, isLoading: roomsLoading } = useQuery({
    queryKey: ['rooms', selectedHotelId, 'qrcodes'],
    queryFn: () => roomsApi.list({ hotelId: selectedHotelId || undefined, limit: 100 }),
    enabled: !!selectedHotelId,
  });

  // Fetch room types
  const { data: roomTypesData } = useQuery({
    queryKey: ['roomTypes', selectedHotelId],
    queryFn: () => roomTypesApi.list({ ebot_hotel_id: selectedHotelId || undefined, limit: 100 }),
    enabled: !!selectedHotelId,
  });

  // Fetch OA channels for this hotel
  const { data: oaData } = useQuery({
    queryKey: ['oaChannels', selectedHotelId, 'forQR'],
    queryFn: () => oaChannelsApi.getOasByHotel(selectedHotelId!),
    enabled: !!selectedHotelId,
  });

  // Available channels for this hotel
  const channels = useMemo(() => {
    return (oaData?.data || []).filter(ch => ch.isActive);
  }, [oaData]);

  // Auto-select first channel when data loads or hotel changes
  useEffect(() => {
    if (channels.length > 0 && !channels.find(ch => ch.oaChannelId === selectedChannelId)) {
      setSelectedChannelId(channels[0].oaChannelId);
    }
  }, [channels]); // eslint-disable-line

  // Clear QR cache when hotel changes
  useEffect(() => {
    setQrCache({});
    setSelectedChannelId(undefined);
  }, [selectedHotelId]);

  // Selected channel object
  const selectedChannel = useMemo(() => {
    return channels.find(ch => ch.oaChannelId === selectedChannelId);
  }, [channels, selectedChannelId]);

  // Build room type map
  const roomTypeMap = useMemo(() => {
    const map = new Map<number, RoomType>();
    roomTypesData?.data.items.forEach(rt => map.set(rt.id, rt));
    return map;
  }, [roomTypesData]);

  // Get all unique floors
  const floors = useMemo(() => {
    const floorSet = new Set<string>();
    roomsData?.data.items.forEach(room => {
      if (room.floor !== null && room.floor !== undefined) {
        floorSet.add(String(room.floor));
      }
    });
    return Array.from(floorSet).sort((a, b) => Number(a) - Number(b));
  }, [roomsData]);

  // Filtered rooms
  const filteredRooms = useMemo(() => {
    let rooms = roomsData?.data.items || [];
    if (searchText) {
      const s = searchText.toLowerCase();
      rooms = rooms.filter(r => r.roomNumber.toLowerCase().includes(s));
    }
    if (filterRoomType) {
      rooms = rooms.filter(r => r.ebotRoomTypeId === filterRoomType);
    }
    if (filterFloor !== undefined) {
      rooms = rooms.filter(r => String(r.floor) === filterFloor);
    }
    return rooms.sort((a, b) => a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true }));
  }, [roomsData, searchText, filterRoomType, filterFloor]);

  // Build QR URL for a channel
  const buildQrUrl = useCallback((channel: HotelOaChannel) => {
    const config = platformConfig[channel.platform];
    return config.buildUrl(channel.oaId);
  }, []);

  // Cache key for a room + channel
  const cacheKey = useCallback((roomId: number) => {
    return `${selectedChannelId}_${roomId}`;
  }, [selectedChannelId]);

  // Get QR color for selected platform
  const qrColor = useMemo(() => {
    if (!selectedChannel) return '#000000';
    return platformConfig[selectedChannel.platform].hex;
  }, [selectedChannel]);

  // Generate QR for a single room
  const generateQr = useCallback(async (room: Room): Promise<string> => {
    const key = cacheKey(room.id);
    if (qrCache[key]) return qrCache[key];
    if (!selectedChannel) return '';
    const url = buildQrUrl(selectedChannel);
    const dataUrl = await QRCode.toDataURL(url, {
      width: QR_SIZE,
      margin: 2,
      color: { dark: qrColor, light: '#ffffff' },
      errorCorrectionLevel: 'M',
    });
    setQrCache(prev => ({ ...prev, [key]: dataUrl }));
    return dataUrl;
  }, [qrCache, buildQrUrl, selectedChannel, cacheKey, qrColor]);

  // Generate all QR codes
  const generateAllQr = useCallback(async () => {
    if (!selectedChannel) return;
    setGenerating(true);
    try {
      const newCache: Record<string, string> = {};
      const url = buildQrUrl(selectedChannel);
      for (const room of filteredRooms) {
        const key = cacheKey(room.id);
        if (qrCache[key]) {
          newCache[key] = qrCache[key];
        } else {
          newCache[key] = await QRCode.toDataURL(url, {
            width: QR_SIZE,
            margin: 2,
            color: { dark: qrColor, light: '#ffffff' },
            errorCorrectionLevel: 'M',
          });
        }
      }
      setQrCache(prev => ({ ...prev, ...newCache }));
      message.success(t('qrcodes.qrGenerated', { count: filteredRooms.length }));
    } catch (err) {
      message.error('Failed to generate QR codes');
    }
    setGenerating(false);
  }, [filteredRooms, qrCache, buildQrUrl, selectedChannel, cacheKey, qrColor, t]);

  // Auto-generate QR on mount / filter change / channel change
  useEffect(() => {
    if (filteredRooms.length > 0 && filteredRooms.length <= 100 && selectedChannel) {
      const missing = filteredRooms.filter(r => !qrCache[cacheKey(r.id)]);
      if (missing.length > 0) {
        generateAllQr();
      }
    }
  }, [filteredRooms.length, selectedHotelId, selectedChannelId]); // eslint-disable-line

  // Download single QR as PNG
  const downloadPng = useCallback(async (room: Room) => {
    const dataUrl = await generateQr(room);
    if (!dataUrl) return;
    const platformLabel = selectedChannel ? platformConfig[selectedChannel.platform].label : 'QR';
    const link = document.createElement('a');
    link.download = `QR_${platformLabel}_${selectedHotel?.hotelCode || 'hotel'}_Room_${room.roomNumber}.png`;
    link.href = dataUrl;
    link.click();
  }, [generateQr, selectedHotel, selectedChannel]);

  // Download all QR as PDF (2 columns x 3 rows = 6 per page)
  const downloadPdf = useCallback(async () => {
    if (filteredRooms.length === 0 || !selectedChannel) return;
    setGenerating(true);
    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 15;
      const cols = 2;
      const rows = 3;
      const cellWidth = (pageWidth - margin * 2) / cols;
      const cellHeight = (pageHeight - margin * 2 - 20) / rows;
      const qrSize = Math.min(cellWidth - 10, cellHeight - 25);

      const hotelName = selectedHotel?.hotelName || 'Hotel';
      const hotelCode = selectedHotel?.hotelCode || '';
      const platformLabel = platformConfig[selectedChannel.platform].label;
      const url = buildQrUrl(selectedChannel);

      for (let i = 0; i < filteredRooms.length; i++) {
        const room = filteredRooms[i];
        const pageIndex = Math.floor(i / (cols * rows));
        const posInPage = i % (cols * rows);
        const col = posInPage % cols;
        const row = Math.floor(posInPage / cols);

        if (posInPage === 0 && i > 0) {
          doc.addPage();
        }

        // Header on each page
        if (posInPage === 0) {
          doc.setFontSize(14);
          doc.setFont('helvetica', 'bold');
          doc.text(hotelName, pageWidth / 2, margin + 5, { align: 'center' });
          doc.setFontSize(10);
          doc.setFont('helvetica', 'normal');
          doc.text(`Room QR Codes - ${platformLabel}`, pageWidth / 2, margin + 12, { align: 'center' });

          // Footer
          const totalPages = Math.ceil(filteredRooms.length / (cols * rows));
          doc.setFontSize(8);
          doc.text(`Page ${pageIndex + 1} / ${totalPages}`, pageWidth / 2, pageHeight - 8, { align: 'center' });
        }

        const x = margin + col * cellWidth;
        const y = margin + 20 + row * cellHeight;

        // Generate QR
        const key = cacheKey(room.id);
        let qrDataUrl = qrCache[key];
        if (!qrDataUrl) {
          qrDataUrl = await QRCode.toDataURL(url, {
            width: 400,
            margin: 2,
            color: { dark: qrColor, light: '#ffffff' },
            errorCorrectionLevel: 'M',
          });
        }

        // Draw QR image centered in cell
        const qrX = x + (cellWidth - qrSize) / 2;
        doc.addImage(qrDataUrl, 'PNG', qrX, y, qrSize, qrSize);

        // Room info below QR
        const textY = y + qrSize + 5;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(`Room ${room.roomNumber}`, x + cellWidth / 2, textY, { align: 'center' });

        const roomType = roomTypeMap.get(room.ebotRoomTypeId);
        if (roomType) {
          doc.setFontSize(8);
          doc.setFont('helvetica', 'normal');
          doc.text(roomType.roomTypeName, x + cellWidth / 2, textY + 5, { align: 'center' });
        }

        if (room.floor !== null && room.floor !== undefined) {
          doc.setFontSize(7);
          doc.text(`Floor ${room.floor}`, x + cellWidth / 2, textY + 9, { align: 'center' });
        }
      }

      doc.save(`QR_${platformLabel}_${hotelCode || 'hotel'}.pdf`);
      message.success(t('qrcodes.pdfDownloaded'));
    } catch (err) {
      message.error('Failed to generate PDF');
      console.error(err);
    }
    setGenerating(false);
  }, [filteredRooms, qrCache, buildQrUrl, selectedHotel, roomTypeMap, selectedChannel, cacheKey, qrColor, t]);

  // Print all
  const printAll = useCallback(() => {
    if (!selectedChannel) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      message.error('Please allow popups');
      return;
    }

    const hotelName = selectedHotel?.hotelName || 'Hotel';
    const platformLabel = platformConfig[selectedChannel.platform].label;
    const platformHex = platformConfig[selectedChannel.platform].hex;
    let html = `
      <!DOCTYPE html>
      <html><head>
        <title>QR Codes - ${hotelName} - ${platformLabel}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; }
          h1 { text-align: center; margin: 10mm 0 2mm; font-size: 18px; }
          h2 { text-align: center; margin: 0 0 5mm; font-size: 13px; color: ${platformHex}; }
          .grid { display: flex; flex-wrap: wrap; padding: 5mm 10mm; }
          .card { width: 33.33%; padding: 5mm; text-align: center; page-break-inside: avoid; }
          .card img { width: 50mm; height: 50mm; }
          .room-number { font-size: 16px; font-weight: bold; margin-top: 3mm; }
          .room-type { font-size: 11px; color: #666; }
          .floor { font-size: 10px; color: #999; }
          .platform { font-size: 10px; color: ${platformHex}; font-weight: bold; margin-top: 1mm; }
          @media print {
            .card { width: 33.33%; }
          }
        </style>
      </head><body>
        <h1>${hotelName}</h1>
        <h2>${platformLabel} QR Codes</h2>
        <div class="grid">
    `;

    for (const room of filteredRooms) {
      const qr = qrCache[cacheKey(room.id)];
      if (!qr) continue;
      const roomType = roomTypeMap.get(room.ebotRoomTypeId);
      html += `
        <div class="card">
          <img src="${qr}" alt="QR ${room.roomNumber}" />
          <div class="room-number">Room ${room.roomNumber}</div>
          <div class="room-type">${roomType?.roomTypeName || ''}</div>
          ${room.floor !== null && room.floor !== undefined ? `<div class="floor">Floor ${room.floor}</div>` : ''}
        </div>
      `;
    }

    html += `</div></body></html>`;
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.onload = () => {
      printWindow.print();
    };
  }, [filteredRooms, qrCache, roomTypeMap, selectedHotel, selectedChannel, cacheKey]);

  // =====================
  // RENDER
  // =====================

  if (!selectedHotelId) {
    return (
      <>
        <PageHeader
          title={t('qrcodes.title')}
          subtitle={t('qrcodes.subtitle')}
        />
        <Alert
          message={t('qrcodes.noHotelSelected')}
          description={t('qrcodes.noHotelSelectedDesc')}
          type="warning"
          showIcon
          icon={<BankOutlined />}
          style={{ marginTop: 16 }}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={t('qrcodes.title')}
        subtitle={`${selectedHotel?.hotelName || ''} - ${filteredRooms.length} ${t('qrcodes.rooms')}`}
      />

      {/* Channel selector */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 8, fontSize: 13, color: '#888' }}>{t('qrcodes.selectChannel')}</div>
        {channels.length > 0 ? (
          <Space direction="vertical" style={{ width: '100%' }}>
            <Select
              value={selectedChannelId}
              onChange={(val: number) => setSelectedChannelId(val)}
              style={{ width: 400 }}
              options={channels.map(ch => {
                const config = platformConfig[ch.platform];
                return {
                  value: ch.oaChannelId,
                  label: `${config.label} - ${ch.hotelAlias || ch.oaName}`,
                };
              })}
              optionRender={(option) => {
                const ch = channels.find(c => c.oaChannelId === option.value);
                if (!ch) return option.label;
                const config = platformConfig[ch.platform];
                return (
                  <Space>
                    <Tag color={config.color} style={{ margin: 0 }}>{config.label}</Tag>
                    <span>{ch.hotelAlias || ch.oaName}</span>
                  </Space>
                );
              }}
            />
            {selectedChannel && (
              <div style={{ fontSize: 12, color: '#888' }}>
                {t('qrcodes.qrUrl')}: <code style={{ color: platformConfig[selectedChannel.platform].hex }}>{buildQrUrl(selectedChannel)}</code>
              </div>
            )}
          </Space>
        ) : (
          <Alert
            message={t('qrcodes.noChannels')}
            description={t('qrcodes.noChannelsDesc')}
            type="info"
            showIcon
          />
        )}
      </div>

      {/* Toolbar */}
      <div style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
        <Space wrap>
          <Input
            placeholder={t('qrcodes.searchRoom')}
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            allowClear
            style={{ width: 200 }}
          />
          <Select
            placeholder={t('qrcodes.filterRoomType')}
            value={filterRoomType}
            onChange={setFilterRoomType}
            allowClear
            style={{ width: 200 }}
            options={roomTypesData?.data.items.map(rt => ({
              value: rt.id,
              label: `${rt.roomTypeName} (${rt.roomTypeCode})`,
            })) || []}
          />
          <Select
            placeholder={t('qrcodes.filterFloor')}
            value={filterFloor}
            onChange={setFilterFloor}
            allowClear
            style={{ width: 120 }}
            options={floors.map(f => ({ value: f, label: `${t('qrcodes.floor')} ${f}` }))}
          />
        </Space>

        <Space wrap>
          <Button
            icon={<QrcodeOutlined />}
            onClick={generateAllQr}
            loading={generating}
            disabled={!selectedChannel}
          >
            {t('qrcodes.generateAll')}
          </Button>
          <Button
            icon={<DownloadOutlined />}
            onClick={downloadPdf}
            loading={generating}
            disabled={filteredRooms.length === 0 || !selectedChannel}
          >
            {t('qrcodes.downloadPdf')}
          </Button>
          <Button
            icon={<PrinterOutlined />}
            onClick={printAll}
            disabled={Object.keys(qrCache).length === 0 || !selectedChannel}
          >
            {t('qrcodes.printAll')}
          </Button>
        </Space>
      </div>

      {/* Grid */}
      {roomsLoading ? (
        <div style={{ textAlign: 'center', padding: 60 }}><Spin size="large" /></div>
      ) : filteredRooms.length === 0 ? (
        <Empty description={t('qrcodes.noRooms')} />
      ) : (
        <Row gutter={[16, 16]}>
          {filteredRooms.map(room => {
            const roomType = roomTypeMap.get(room.ebotRoomTypeId);
            const qrDataUrl = qrCache[cacheKey(room.id)];
            return (
              <Col key={room.id} xs={24} sm={12} md={8} lg={6} xl={4}>
                <Card
                  hoverable
                  size="small"
                  styles={{ body: { padding: 12, textAlign: 'center' } }}
                  actions={[
                    <Tooltip title={t('qrcodes.downloadPng')} key="download">
                      <DownloadOutlined onClick={() => downloadPng(room)} />
                    </Tooltip>,
                  ]}
                >
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`QR ${room.roomNumber}`}
                      style={{ width: '100%', maxWidth: 180, height: 'auto' }}
                    />
                  ) : (
                    <div style={{
                      width: '100%',
                      paddingTop: '100%',
                      position: 'relative',
                      background: '#f5f5f5',
                      borderRadius: 4,
                    }}>
                      <QrcodeOutlined style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        fontSize: 40,
                        color: '#d9d9d9',
                      }} />
                    </div>
                  )}
                  <div style={{ marginTop: 8 }}>
                    <div style={{ fontSize: 16, fontWeight: 'bold' }}>{room.roomNumber}</div>
                    {roomType && (
                      <div style={{ fontSize: 12, color: '#888' }}>{roomType.roomTypeName}</div>
                    )}
                    {room.floor !== null && room.floor !== undefined && (
                      <div style={{ fontSize: 11, color: '#aaa' }}>{t('qrcodes.floor')} {room.floor}</div>
                    )}
                    {selectedChannel && (
                      <Tag
                        color={platformConfig[selectedChannel.platform].color}
                        style={{ marginTop: 4, fontSize: 10 }}
                      >
                        {platformConfig[selectedChannel.platform].label}
                      </Tag>
                    )}
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}
    </>
  );
};

export default RoomQrCodesPage;
