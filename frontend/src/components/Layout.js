import React from 'react';
import { Outlet } from 'react-router-dom';
import { Layout, FloatButton } from 'antd';
import { VerticalAlignTopOutlined } from '@ant-design/icons';
import Header from './Header';
import Footer from './Footer';
import './Layout.css';

const { Content } = Layout;

const AppLayout = () => {
  return (
    <Layout className="app-layout">
      <Header />
      <Content className="app-content">
        <div className="content-wrapper">
          <Outlet />
        </div>
      </Content>
      <Footer />
      <FloatButton.BackTop icon={<VerticalAlignTopOutlined />} />
    </Layout>
  );
};

export default AppLayout;