import React from 'react';
import { Dropdown, Button } from 'antd';
import { GlobalOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import type { MenuProps } from 'antd';

const LanguageSwitcher: React.FC = () => {
  const { i18n, t } = useTranslation();

  const currentLanguage = i18n.language;

  const items: MenuProps['items'] = [
    {
      key: 'vi',
      label: (
        <span style={{ fontWeight: currentLanguage === 'vi' ? 'bold' : 'normal' }}>
          🇻🇳 {t('language.vietnamese')}
        </span>
      ),
    },
    {
      key: 'en',
      label: (
        <span style={{ fontWeight: currentLanguage === 'en' ? 'bold' : 'normal' }}>
          🇬🇧 {t('language.english')}
        </span>
      ),
    },
  ];

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    i18n.changeLanguage(key);
  };

  return (
    <Dropdown
      menu={{ items, onClick: handleMenuClick }}
      placement="bottomRight"
      trigger={['click']}
    >
      <Button type="text" icon={<GlobalOutlined />}>
        {currentLanguage === 'vi' ? '🇻🇳 VI' : '🇬🇧 EN'}
      </Button>
    </Dropdown>
  );
};

export default LanguageSwitcher;
