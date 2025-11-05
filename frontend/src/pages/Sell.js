import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, InputNumber, Select, Button, Upload, message, Card, Row, Col, Divider } from 'antd';
import { InboxOutlined, SaveOutlined } from '@ant-design/icons';
import { bookService } from '../services';
import { useAuth } from '../contexts/AuthContext';
import './Sell.css';

const { Option } = Select;
const { TextArea } = Input;
const { Dragger } = Upload;

const Sell = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  const handleSubmit = async (values) => {
    if (images.length === 0) {
      message.warning('请至少上传一张书籍图片');
      return;
    }

    setLoading(true);
    try {
      const bookData = {
        ...values,
        tradeMethods: values.tradeMethods || ['face-to-face'],
        images: images.map(file => file.originFileObj || file),
        id: Date.now(), // 生成唯一ID
        createdAt: new Date().toISOString(),
        status: 'available',
        seller: user
      };

      // 保存到后端 API
      await bookService.createBook(bookData);

      // 同时保存到 localStorage 用于在"我的书籍"中显示
      const userBooks = JSON.parse(localStorage.getItem('userBooks') || '[]');
      userBooks.push(bookData);
      localStorage.setItem('userBooks', JSON.stringify(userBooks));

      message.success('书籍发布成功！');
      form.resetFields();
      setImages([]);
      navigate('/my-books');
    } catch (error) {
      message.error(error.response?.data?.message || '发布失败');
    } finally {
      setLoading(false);
    }
  };
  const uploadProps = {
    listType: 'picture',
    fileList: images,
    onChange: ({ fileList }) => setImages(fileList),
    beforeUpload: (file) => {
      const isImage = file.type.startsWith('image/');
      if (!isImage) {
        message.error('只能上传图片文件！');
        return false;
      }

      const isLt5M = file.size / 1024 / 1024 < 5;
      if (!isLt5M) {
        message.error('图片必须小于5MB！');
        return false;
      }

      return false; // 手动上传
    },
    multiple: true,
    maxCount: 5
  };

  const conditionOptions = [
    { value: 'new', label: '全新', desc: '未使用过，如新书' },
    { value: 'good', label: '良好', desc: '有少量使用痕迹，无笔记' },
    { value: 'normal', label: '一般', desc: '有使用痕迹，少量笔记' },
    { value: 'poor', label: '较差', desc: '有明显使用痕迹' }
  ];

  return (
    <div className="sell-page">
      <div className="container">
        <Card title="发布书籍信息" className="sell-form-card">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{
              condition: 'good',
              tradeMethods: ['face-to-face']
            }}
          >
            <Row gutter={16}>
              <Col xs={24} lg={12}>
                {/* 基本信息 */}
                <Divider orientation="left">基本信息</Divider>

                <Form.Item
                  name="title"
                  label="书籍名称"
                  rules={[{ required: true, message: '请输入书籍名称' }]}
                >
                  <Input placeholder="请输入书籍完整名称" />
                </Form.Item>

                <Form.Item name="author" label="作者">
                  <Input placeholder="请输入作者姓名" />
                </Form.Item>

                <Form.Item name="isbn" label="ISBN">
                  <Input placeholder="请输入ISBN号（可选）" />
                </Form.Item>

                <Row gutter={8}>
                  <Col span={12}>
                    <Form.Item
                      name="major"
                      label="适用专业"
                      rules={[{ required: true, message: '请选择专业' }]}
                    >
                      <Select placeholder="选择专业">
                        <Option value="computer">计算机</Option>
                        <Option value="business">经管</Option>
                        <Option value="engineering">工科</Option>
                        <Option value="science">理科</Option>
                        <Option value="arts">文科</Option>
                        <Option value="other">其他</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="course" label="相关课程">
                      <Input placeholder="如：软件工程" />
                    </Form.Item>
                  </Col>
                </Row>

                {/* 价格信息 */}
                <Divider orientation="left">价格信息</Divider>

                <Row gutter={8}>
                  <Col span={12}>
                    <Form.Item
                      name="originalPrice"
                      label="原价"
                      rules={[{ required: true, message: '请输入原价' }]}
                    >
                      <InputNumber
                        placeholder="0.00"
                        min={0}
                        step={0.01}
                        style={{ width: '100%' }}
                        formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        parser={value => value.replace(/¥\s?|(,*)/g, '')}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="price"
                      label="售价"
                      rules={[{ required: true, message: '请输入售价' }]}
                    >
                      <InputNumber
                        placeholder="0.00"
                        min={0}
                        step={0.01}
                        style={{ width: '100%' }}
                        formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        parser={value => value.replace(/¥\s?|(,*)/g, '')}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>

              <Col xs={24} lg={12}>
                {/* 图片上传 */}
                <Divider orientation="left">书籍图片</Divider>

                <Form.Item
                  label="书籍图片"
                  required
                  tooltip="最多上传5张图片，支持JPG、PNG格式，每张图片不超过5MB"
                >
                  <Dragger {...uploadProps}>
                    <p className="ant-upload-drag-icon">
                      <InboxOutlined />
                    </p>
                    <p className="ant-upload-text">点击或拖拽图片到这里</p>
                    <p className="ant-upload-hint">
                      支持单个或批量上传，最多5张图片
                    </p>
                  </Dragger>
                </Form.Item>

                {/* 其他信息 */}
                <Divider orientation="left">其他信息</Divider>

                <Form.Item
                  name="condition"
                  label="书籍成色"
                  rules={[{ required: true, message: '请选择成色' }]}
                >
                  <Select placeholder="选择成色">
                    {conditionOptions.map(option => (
                      <Option key={option.value} value={option.value}>
                        <div>
                          <strong>{option.label}</strong>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {option.desc}
                          </div>
                        </div>
                      </Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item
                  name="contact"
                  label="联系方式"
                  rules={[{ required: true, message: '请输入联系方式' }]}
                  tooltip="建议填写微信或手机号，方便买家联系"
                >
                  <Input placeholder="微信/手机号" />
                </Form.Item>

                <Form.Item name="tradeMethods" label="交易方式">
                  <Select mode="multiple" placeholder="选择交易方式">
                    <Option value="face-to-face">当面交易</Option>
                    <Option value="delivery">快递</Option>
                  </Select>
                </Form.Item>

                <Form.Item name="description" label="书籍描述">
                  <TextArea
                    rows={4}
                    placeholder="描述书籍的使用情况、笔记情况、是否有划痕等..."
                    showCount
                    maxLength={1000}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Divider />

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={loading}
                icon={<SaveOutlined />}
                style={{ width: '100%' }}
              >
                发布书籍
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </div>
    </div>
  );
};

export default Sell;