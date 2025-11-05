import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu, Button, Dropdown, Avatar, Space, message } from 'antd';
import {
  HomeOutlined,
  BookOutlined,
  PlusOutlined,
  UserOutlined,
  LoginOutlined,
  LogoutOutlined,
  UserSwitchOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import './Header.css';

const { Header: AntHeader } = Layout;

const AppHeader = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    message.success('已成功退出登录');
    navigate('/');
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心'
    },
    {
      key: 'my-books',
      icon: <BookOutlined />,
      label: '我的书籍',
      onClick: () => navigate('/my-books')
    },
    {
      type: 'divider'
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout
    }
  ];

  const navItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: '首页'
    },
    {
      key: '/browse',
      icon: <BookOutlined />,
      label: '浏览书籍'
    },
    {
      key: '/sell',
      icon: <PlusOutlined />,
      label: '我要卖书'
    }
  ];

  return (
    <AntHeader className="app-header">
      <div className="header-content">
        <div className="logo">
          <Link to="/">
            <h1>校园二手书交易平台</h1>
          </Link>
        </div>

        <Menu
          mode="horizontal"
          selectedKeys={[location.pathname]}
          items={navItems}
          className="nav-menu"
          onClick={({ key }) => navigate(key)}
        />

        <div className="user-actions">
          {isAuthenticated ? (
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => navigate('/sell')}
              >
                发布书籍
              </Button>
              <Dropdown
                menu={{ items: userMenuItems }}
                placement="bottomRight"
                arrow
              >
                <Space className="user-info">
                  <Avatar
                    size="small"
                    icon={<UserOutlined />}
                    src={user?.avatar}
                  />
                  <span>{user?.username}</span>
                </Space>
              </Dropdown>
            </Space>
          ) : (
            <Space>
              <Button
                icon={<LoginOutlined />}
                onClick={() => navigate('/login')}
              >
                登录
              </Button>
              <Button
                type="primary"
                icon={<UserSwitchOutlined />}
                onClick={() => navigate('/register')}
              >
                注册
              </Button>
            </Space>
          )}
        </div>
      </div>
    </AntHeader>
  );
};

export default AppHeader;