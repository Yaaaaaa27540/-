import React, { useState, useEffect } from 'react';
import { Card, Button, message, Empty, Row, Col, Tag, Modal } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { bookService } from '../services';
import { useAuth } from '../contexts/AuthContext';

const { confirm } = Modal;

const MyBooks = () => {
  const [myBooks, setMyBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    loadMyBooks();
  }, []);

  const loadMyBooks = async () => {
    try {
      setLoading(true);
      // 在实际项目中，这里会调用获取用户书籍的 API
      // 现在我们先从 localStorage 获取用户发布的书籍
      const userBooks = JSON.parse(localStorage.getItem('userBooks') || '[]');
      setMyBooks(userBooks);
    } catch (error) {
      message.error('加载书籍失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBook = (bookId) => {
    confirm({
      title: '确认删除',
      content: '确定要删除这本书籍吗？此操作不可恢复。',
      okText: '确认',
      cancelText: '取消',
      onOk() {
        const updatedBooks = myBooks.filter(book => book.id !== bookId);
        setMyBooks(updatedBooks);
        localStorage.setItem('userBooks', JSON.stringify(updatedBooks));
        message.success('书籍删除成功');
      }
    });
  };

  const handleMarkAsSold = (bookId) => {
    const updatedBooks = myBooks.map(book =>
      book.id === bookId ? { ...book, status: 'sold' } : book
    );
    setMyBooks(updatedBooks);
    localStorage.setItem('userBooks', JSON.stringify(updatedBooks));
    message.success('已标记为已售出');
  };

  const getConditionInfo = (condition) => {
    const conditions = {
      new: { text: '全新', color: 'green' },
      good: { text: '良好', color: 'blue' },
      normal: { text: '一般', color: 'orange' },
      poor: { text: '较差', color: 'red' }
    };
    return conditions[condition] || conditions.normal;
  };

  const getStatusInfo = (status) => {
    const statuses = {
      available: { text: '在售', color: 'green' },
      sold: { text: '已售出', color: 'red' },
      inactive: { text: '已下架', color: 'gray' }
    };
    return statuses[status] || statuses.available;
  };

  return (
    <div className="my-books-page">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2>我发布的书籍</h2>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/sell')}
          >
            发布新书
          </Button>
        </div>

        {myBooks.length > 0 ? (
          <Row gutter={[16, 16]}>
            {myBooks.map(book => {
              const conditionInfo = getConditionInfo(book.condition);
              const statusInfo = getStatusInfo(book.status);

              return (
                <Col xs={24} md={12} lg={8} key={book.id}>
                  <Card
                    hoverable
                    cover={
                      <div
                        style={{
                          height: '200px',
                          background: '#f5f5f5',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#999'
                        }}
                      >
                        <div>
                          <EyeOutlined style={{ fontSize: '32px' }} />
                          <div>书籍图片</div>
                        </div>
                      </div>
                    }
                    actions={[
                      <Button
                        type="link"
                        icon={<EditOutlined />}
                        onClick={() => message.info('编辑功能开发中')}
                      >
                        编辑
                      </Button>,
                      book.status === 'available' ? (
                        <Button
                          type="link"
                          onClick={() => handleMarkAsSold(book.id)}
                        >
                          标记已售
                        </Button>
                      ) : (
                        <Button
                          type="link"
                          onClick={() => message.info('重新上架功能开发中')}
                        >
                          重新上架
                        </Button>
                      ),
                      <Button
                        type="link"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDeleteBook(book.id)}
                      >
                        删除
                      </Button>
                    ]}
                  >
                    <Card.Meta
                      title={
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <span style={{ flex: 1, marginRight: '8px' }}>{book.title}</span>
                          <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
                        </div>
                      }
                      description={
                        <div>
                          <div style={{ marginBottom: '8px' }}>
                            {book.author && <span>{book.author}</span>}
                            {book.course && <span> · {book.course}</span>}
                          </div>
                          <div style={{ marginBottom: '8px' }}>
                            <Tag color={conditionInfo.color}>{conditionInfo.text}</Tag>
                            <span style={{ marginLeft: '8px' }}>
                              价格: <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>¥{book.price}</span>
                            </span>
                          </div>
                          <div style={{ color: '#999', fontSize: '12px' }}>
                            发布时间: {new Date(book.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      }
                    />
                  </Card>
                </Col>
              );
            })}
          </Row>
        ) : (
          <Card>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <div>
                  <h3>您还没有发布任何书籍</h3>
                  <p>点击"发布新书"开始发布您的第一本书籍</p>
                </div>
              }
            >
              <Button type="primary" onClick={() => navigate('/sell')}>
                发布新书
              </Button>
            </Empty>
          </Card>
        )}
      </div>
    </div>
  );
};

export default MyBooks;