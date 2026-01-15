import React from 'react';
import { Result, Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const UnauthorizedPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Result
      status="403"
      title={t('unauthorized.title')}
      subTitle={t('unauthorized.subtitle')}
      extra={
        <Button type="primary" onClick={() => navigate('/dashboard')}>
          {t('unauthorized.backToDashboard')}
        </Button>
      }
    />
  );
};

export default UnauthorizedPage;
