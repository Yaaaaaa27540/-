import React from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Register = () => {
  const navigate = useNavigate();
  const { register, loading } = useAuth();

  const onFinish = async (values) => {
    try {
      await register(values);
      message.success('注册成功！');
      navigate('/');
    } catch (error) {
      message.error(error.message);
    }
  };

  return (
    <div style={{ padding: '100px 20px', background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: 400, margin: '0 auto' }}>
        <Card title="用户注册">
          <Form name="register" onFinish={onFinish} autoComplete="off">
            <Form.Item
              name="username"
              rules={[{ required: true, message: '请输入用户名!' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="用户名" />
            </Form.Item>

            <Form.Item
              name="email"
              rules={[{ required: true, message: '请输入邮箱!' }]}
            >
              <Input prefix={<MailOutlined />} placeholder="邮箱" />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码!' }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="密码" />
            </Form.Item>

            <Form.Item
              name="campus"
              rules={[{ required: true, message: '请输入校区!' }]}
            >
              <Input placeholder="所在校区" />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                style={{ width: '100%' }}
              >
                注册
              </Button>
            </Form.Item>

            <div style={{ textAlign: 'center' }}>
              <Button type="link" onClick={() => navigate('/login')}>
                已有账号？立即登录
              </Button>
            </div>
          </Form>
        </Card>
      </div>
    </div>
  );
};

export default Register;