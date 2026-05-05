import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message, Alert, Divider, Tag, Space } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { AxiosError } from 'axios';
import { ApiError } from '../types';
import { LanguageSwitcher } from '../components/common';

const { Title, Text } = Typography;

// Demo accounts for testing (actual accounts in database)
const DEMO_ACCOUNTS = [
  { email: 'root@ebot.vn', password: 'password123', role: 'Super Admin', color: 'red', access: 'All hotels' },
  { email: 'admin@ebot.vn', password: 'password123', role: 'Super Admin', color: 'volcano', access: 'Hotels: 22, 27, 28' },
  { email: 'moc01@gmail.com.vn', password: 'elcom@123', role: 'User', color: 'purple', access: 'MOC Test' },
  { email: 'elcom@ebot.vn', password: 'password123', role: 'Hotel Manager', color: 'blue', access: 'Hotel: 22' },
  { email: 'redsands@ebot.vn', password: 'Redsands@123', role: 'Hotel Manager', color: 'green', access: 'Redsands Mũi Né' },
];

interface LoginForm {
  email: string;
  password: string;
}

const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form] = Form.useForm();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  const onFinish = async (values: LoginForm) => {
    setLoading(true);
    setError(null);
    try {
      await login(values.email, values.password);
      message.success(t('auth.loginSuccess'));
      navigate(from, { replace: true });
    } catch (err) {
      const axiosError = err as AxiosError<ApiError>;
      const errorMessage = axiosError.response?.data?.error?.message || t('auth.loginError');
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      position: 'relative',
    }}>
      {/* Language switcher in top right */}
      <div style={{ position: 'absolute', top: 16, right: 16 }}>
        <LanguageSwitcher />
      </div>

      <Card style={{ width: 400, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Title level={2} style={{ marginBottom: 8 }}>HO Desk</Title>
          <Text type="secondary">Hotel Operations Admin</Text>
        </div>

        {error && (
          <Alert
            message={error}
            type="error"
            showIcon
            style={{ marginBottom: 24 }}
            closable
            onClose={() => setError(null)}
          />
        )}

        <Form
          form={form}
          name="login"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="email"
            rules={[
              { required: true, message: t('auth.emailRequired') },
              { type: 'email', message: t('auth.emailInvalid') },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder={t('auth.email')}
              autoComplete="email"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: t('auth.passwordRequired') }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder={t('auth.password')}
              autoComplete="current-password"
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              {t('auth.signIn')}
            </Button>
          </Form.Item>
        </Form>

        <Divider style={{ margin: '16px 0' }}>
          <Text type="secondary" style={{ fontSize: 12 }}>{t('auth.demoAccounts')}</Text>
        </Divider>

        <Space direction="vertical" style={{ width: '100%' }} size="small">
          {DEMO_ACCOUNTS.map((account) => (
            <div
              key={account.email}
              onClick={() => {
                form.setFieldsValue({ email: account.email, password: account.password });
                message.info(t('auth.filledCredentials', { role: account.role }));
              }}
              style={{
                padding: '8px 12px',
                border: '1px solid #f0f0f0',
                borderRadius: 6,
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#1890ff';
                e.currentTarget.style.background = '#f6f9ff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#f0f0f0';
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, fontSize: 13 }}>{account.email}</div>
                <div style={{ color: '#999', fontSize: 11 }}>
                  {account.password} • {account.access}
                </div>
              </div>
              <Tag color={account.color} style={{ marginLeft: 8 }}>{account.role}</Tag>
            </div>
          ))}
        </Space>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Text type="secondary" style={{ fontSize: 11 }}>
            {t('auth.demoAccountsHint')}
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
