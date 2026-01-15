import React from 'react';
import { Tag } from 'antd';
import { useTranslation } from 'react-i18next';

interface StatusBadgeProps {
  status: string;
  type?: 'booking' | 'payment' | 'room' | 'hotel' | 'sync' | 'default';
}

const statusColors: Record<string, Record<string, string>> = {
  booking: {
    pending: 'orange',
    confirmed: 'blue',
    checked_in: 'green',
    checked_out: 'default',
    cancelled: 'red',
    no_show: 'volcano',
  },
  payment: {
    awaiting: 'orange',
    partial: 'blue',
    paid: 'green',
    refunded: 'purple',
  },
  room: {
    available: 'green',
    occupied: 'blue',
    maintenance: 'orange',
    cleaning: 'cyan',
  },
  hotel: {
    active: 'green',
    inactive: 'default',
    maintenance: 'orange',
  },
  sync: {
    synced: 'green',
    pending_check: 'blue',
    deleted_on_pms: 'red',
    from_chatbot: 'orange',
  },
  default: {
    active: 'green',
    inactive: 'default',
    true: 'green',
    false: 'default',
  },
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type = 'default' }) => {
  const { t } = useTranslation();

  const color = statusColors[type]?.[status] || statusColors.default[status] || 'default';

  // Get translated label from i18n
  const getLabel = (): string => {
    if (type !== 'default') {
      const translationKey = `status.${type}.${status}`;
      const translated = t(translationKey, { defaultValue: '' });
      if (translated && translated !== translationKey) {
        return translated;
      }
    }
    // Fallback to status value with formatting
    return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return <Tag color={color}>{getLabel()}</Tag>;
};

export default StatusBadge;
