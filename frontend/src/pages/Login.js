import React from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const onFinish = async (values) => {
    try {
      await login(values.email, values.password);
      message.success('登录成功！');
      navigate('/');
    } catch (error) {
      message.error(error.message);
    }
  };

  return (
    <div style={{ padding: '100px 20px', background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: 400, margin: '0 auto' }}>
        <Card title="用户登录">
          <Form name="login" onFinish={onFinish} autoComplete="off">
            <Form.Item
              name="email"
              rules={[{ required: true, message: '请输入邮箱!' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="邮箱" />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码!' }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="密码" />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                style={{ width: '100%' }}
              >
                登录
              </Button>
            </Form.Item>

            <div style={{ textAlign: 'center' }}>
              <p>测试账户：demo@campus.com / demo123</p>
              <Button type="link" onClick={() => navigate('/register')}>
                还没有账号？立即注册
              </Button>
            </div>
          </Form>
        </Card>
      </div>
    </div>
  );
};

export default Login;