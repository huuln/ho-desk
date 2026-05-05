import React, { useState, useEffect } from 'react';
import { Table, Switch, Button, Tag, Card, Space, Tooltip, message, Typography, Select, InputNumber } from 'antd';
import { PlayCircleOutlined, ReloadOutlined, ClockCircleOutlined, FieldTimeOutlined, SaveOutlined, SettingOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { schedulersApi, type SchedulerJob } from '../api/schedulers';
import { hotelsApi } from '../api/hotels';
import { PageHeader } from '../components/common';
import type { ColumnsType } from 'antd/es/table';

const { Text } = Typography;

const SyncRoomRatesConfigPanel: React.FC = () => {
  const { t } = useTranslation();
  const [hotelId, setHotelId] = useState<number>(0);
  const [intervalMinutes, setIntervalMinutes] = useState<number>(60);

  const { data: config, isLoading: configLoading } = useQuery({
    queryKey: ['sync-room-rates-config'],
    queryFn: schedulersApi.getSyncRoomRatesConfig,
  });

  const { data: hotelsData, isLoading: hotelsLoading } = useQuery({
    queryKey: ['hotels-for-sync', { limit: 100, status: 'active' }],
    queryFn: () => hotelsApi.list({ limit: 100, status: 'active' }),
  });

  useEffect(() => {
    if (config) {
      setHotelId(config.hotelId || 0);
      setIntervalMinutes(config.intervalMinutes || 60);
    }
  }, [config]);

  const saveMutation = useMutation({
    mutationFn: () => {
      const hotel = hotelsData?.data?.items?.find((h) => h.id === hotelId);
      return schedulersApi.updateSyncRoomRatesConfig({
        hotelId,
        hotelName: hotel?.hotelName,
        intervalMinutes,
      });
    },
    onSuccess: () => {
      message.success(t('schedulers.configSaved'));
    },
    onError: () => {
      message.error(t('schedulers.configSaveError'));
    },
  });

  const hotels = hotelsData?.data?.items || [];

  return (
    <Card
      title={
        <Space>
          <SettingOutlined />
          {t('schedulers.syncRoomRatesConfig')}
        </Space>
      }
      style={{ marginBottom: 16 }}
      size="small"
      loading={configLoading}
    >
      <Space wrap size={16} align="end">
        <div>
          <div style={{ marginBottom: 4 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>{t('schedulers.selectHotel')}</Text>
          </div>
          <Select
            value={hotelId || undefined}
            onChange={(val) => setHotelId(val)}
            placeholder={t('schedulers.selectHotel')}
            loading={hotelsLoading}
            style={{ width: 300 }}
            showSearch
            optionFilterProp="label"
            options={hotels.map((h) => ({
              value: h.id,
              label: `${h.hotelName} (${h.hotelCode})`,
            }))}
          />
        </div>
        <div>
          <div style={{ marginBottom: 4 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>{t('schedulers.intervalMinutes')}</Text>
          </div>
          <InputNumber
            value={intervalMinutes}
            onChange={(val) => setIntervalMinutes(val || 60)}
            min={1}
            max={1440}
            addonAfter="min"
            style={{ width: 140 }}
          />
        </div>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          onClick={() => saveMutation.mutate()}
          loading={saveMutation.isPending}
          disabled={!hotelId || hotelId <= 0}
        >
          {t('schedulers.saveConfig')}
        </Button>
      </Space>
      {config && config.laravelUrl && (
        <div style={{ marginTop: 8 }}>
          <Text type="secondary" style={{ fontSize: 11 }}>
            {t('schedulers.laravelUrl')}: <Text code style={{ fontSize: 11 }}>{config.laravelUrl}</Text>
          </Text>
        </div>
      )}
    </Card>
  );
};

const SchedulersPage: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['schedulers'],
    queryFn: schedulersApi.getAll,
    refetchInterval: 15000, // Auto-refresh every 15s
  });

  const toggleMutation = useMutation({
    mutationFn: ({ key, enabled }: { key: string; enabled: boolean }) =>
      schedulersApi.toggleEnabled(key, enabled),
    onSuccess: (_, { enabled }) => {
      message.success(enabled ? t('schedulers.enabled') : t('schedulers.disabled'));
      queryClient.invalidateQueries({ queryKey: ['schedulers'] });
    },
    onError: () => message.error(t('schedulers.toggleError')),
  });

  const triggerMutation = useMutation({
    mutationFn: (key: string) => schedulersApi.trigger(key),
    onSuccess: (result) => {
      if (result.success) {
        message.success(t('schedulers.triggerSuccess'));
      } else {
        message.warning(result.detail || t('schedulers.triggerFailed'));
      }
      queryClient.invalidateQueries({ queryKey: ['schedulers'] });
    },
    onError: () => message.error(t('schedulers.triggerError')),
  });

  const formatDateTime = (dateStr: string | null) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleString('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
  };

  // Check if sync-room-rates job exists
  const hasSyncRoomRatesJob = jobs?.some((j) => j.jobKey === 'sync-room-rates');

  const columns: ColumnsType<SchedulerJob> = [
    {
      title: t('schedulers.jobName'),
      dataIndex: 'jobName',
      key: 'jobName',
      render: (name: string, record) => (
        <div>
          <div style={{ fontWeight: 500 }}>{name}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>{record.description}</Text>
          <div><Text code style={{ fontSize: 11 }}>{record.jobKey}</Text></div>
        </div>
      ),
    },
    {
      title: t('schedulers.interval'),
      dataIndex: 'intervalDisplay',
      key: 'intervalDisplay',
      width: 130,
      render: (val: string, record) => {
        if (record.jobType === 'timer') {
          const activeTimers = Number((record.extraInfo as Record<string, unknown>)?.activeTimers ?? 0);
          return (
            <Tooltip title={t('schedulers.timerDescription')}>
              <Tag icon={<FieldTimeOutlined />} color="purple">
                {activeTimers} {t('schedulers.activeTimers')}
              </Tag>
            </Tooltip>
          );
        }
        return <Tag icon={<ClockCircleOutlined />}>{val}</Tag>;
      },
    },
    {
      title: t('schedulers.status'),
      key: 'status',
      width: 120,
      render: (_, record) => (
        <Space direction="vertical" size={4}>
          <Switch
            checked={record.enabled}
            onChange={(checked) => toggleMutation.mutate({ key: record.jobKey, enabled: checked })}
            loading={toggleMutation.isPending}
            checkedChildren={t('common.active')}
            unCheckedChildren={t('common.inactive')}
          />
          {record.enabled && record.jobType === 'interval' && (
            <Tag color={record.isRunning ? 'green' : 'orange'}>
              {record.isRunning ? t('schedulers.running') : t('schedulers.stopped')}
            </Tag>
          )}
          {record.enabled && record.jobType === 'timer' && (
            <Tag color="blue">{t('schedulers.listening')}</Tag>
          )}
        </Space>
      ),
    },
    {
      title: t('schedulers.lastRun'),
      key: 'lastRun',
      width: 200,
      render: (_, record) => (
        <div>
          <div>{formatDateTime(record.lastRunAt)}</div>
          {record.lastResult && (
            <Tag
              color={record.lastResult === 'success' ? 'green' : record.lastResult === 'error' ? 'red' : 'default'}
              style={{ marginTop: 4 }}
            >
              {record.lastResult}
            </Tag>
          )}
          {record.lastDurationMs != null && (
            <Text type="secondary" style={{ fontSize: 12, marginLeft: 4 }}>
              {record.lastDurationMs}ms
            </Text>
          )}
        </div>
      ),
    },
    {
      title: t('schedulers.stats'),
      key: 'stats',
      width: 150,
      render: (_, record) => (
        <Space direction="vertical" size={2}>
          <Text style={{ fontSize: 12 }}>
            {t('schedulers.totalRuns')}: <strong>{record.totalRuns}</strong>
          </Text>
          <Space size={8}>
            <Text type="success" style={{ fontSize: 12 }}>{record.successCount}</Text>
            <Text type="danger" style={{ fontSize: 12 }}>{record.errorCount}</Text>
          </Space>
        </Space>
      ),
    },
    {
      title: t('schedulers.extraInfo'),
      key: 'extraInfo',
      width: 160,
      render: (_, record) => {
        if (!record.extraInfo) return '-';
        return (
          <Space direction="vertical" size={2}>
            {Object.entries(record.extraInfo).map(([k, v]) => (
              <Text key={k} style={{ fontSize: 12 }}>
                {k}: <strong>{String(v)}</strong>
              </Text>
            ))}
          </Space>
        );
      },
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Tooltip title={t('schedulers.triggerNow')}>
          <Button
            type="primary"
            ghost
            icon={<PlayCircleOutlined />}
            onClick={() => triggerMutation.mutate(record.jobKey)}
            loading={triggerMutation.isPending}
            disabled={!record.enabled}
            size="small"
          >
            {t('schedulers.run')}
          </Button>
        </Tooltip>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={t('schedulers.title')}
        subtitle={t('schedulers.subtitle')}
      />

      {hasSyncRoomRatesJob && <SyncRoomRatesConfigPanel />}

      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => queryClient.invalidateQueries({ queryKey: ['schedulers'] })}
          >
            {t('common.refresh')}
          </Button>
        </div>
        <Table
          columns={columns}
          dataSource={jobs || []}
          rowKey="jobKey"
          loading={isLoading}
          pagination={false}
          scroll={{ x: 900 }}
        />
      </Card>
    </>
  );
};

export default SchedulersPage;
