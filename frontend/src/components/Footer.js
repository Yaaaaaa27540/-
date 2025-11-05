import React from 'react';
import { Layout } from 'antd';

const { Footer: AntFooter } = Layout;

const Footer = () => {
  return (
    <AntFooter style={{ 
      textAlign: 'center', 
      background: '#f0f2f5',
      borderTop: '1px solid #d9d9d9',
      marginTop: '40px'
    }}>
      校园二手书交易平台 ©2024 Created by 校园团队
    </AntFooter>
  );
};

export default Footer;