import React from 'react';
import { Typography, Space, Button, Breadcrumb } from 'antd';
import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';

const { Title } = Typography;

interface BreadcrumbItem {
  title: string;
  path?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  showBack?: boolean;
  actionLabel?: string;
  onAction?: () => void;
  extra?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  breadcrumbs,
  showBack = false,
  actionLabel,
  onAction,
  extra,
}) => {
  const navigate = useNavigate();

  return (
    <div style={{ marginBottom: 24 }}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <Breadcrumb
          style={{ marginBottom: 16 }}
          items={breadcrumbs.map((item, index) => ({
            key: index,
            title: item.path ? <Link to={item.path}>{item.title}</Link> : item.title,
          }))}
        />
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
        <Space direction="vertical" size={0}>
          <Space>
            {showBack && (
              <Button
                type="text"
                icon={<ArrowLeftOutlined />}
                onClick={() => navigate(-1)}
                style={{ marginLeft: -8 }}
              />
            )}
            <Title level={3} style={{ margin: 0 }}>{title}</Title>
          </Space>
          {subtitle && (
            <Typography.Text type="secondary">{subtitle}</Typography.Text>
          )}
        </Space>
        <Space>
          {extra}
          {actionLabel && onAction && (
            <Button type="primary" icon={<PlusOutlined />} onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </Space>
      </div>
    </div>
  );
};

export default PageHeader;
