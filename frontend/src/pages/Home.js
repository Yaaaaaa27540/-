import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Statistic, Input, Button, message, Spin } from 'antd';
import { SearchOutlined, BookOutlined, RiseOutlined, DollarOutlined } from '@ant-design/icons';
import { bookService } from '../services';
import BookCard from '../components/BookCard';
import './Home.css';

const { Search } = Input;

const Home = () => {
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [stats, setStats] = useState({ total: 0, today: 0, sold: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    try {
      const [booksResponse, statsResponse] = await Promise.all([
        bookService.getAllBooks(),
        bookService.getStats()
      ]);

      setFeaturedBooks(booksResponse.data.books || []);
      setStats(statsResponse.data || { total: 0, today: 0, sold: 0 });
    } catch (error) {
      console.error('加载首页数据失败:', error);
      // 设置默认数据以防API调用失败
      setFeaturedBooks([]);
      setStats({ total: 0, today: 0, sold: 0 });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="home-page">
      {/* 搜索区域 */}
      <section className="search-section">
        <div className="container">
          <div className="search-box">
            <h2>找到你需要的教材</h2>
            <p>让知识流动，让资源循环</p>
            <Search
              placeholder="搜索教材名称、课程、作者或ISBN..."
              enterButton={<Button type="primary" icon={<SearchOutlined />}>搜索</Button>}
              size="large"
              onSearch={(value) => message.info(`搜索: ${value}`)}
            />
          </div>
        </div>
      </section>

      {/* 数据统计 */}
      <section className="stats-section">
        <div className="container">
          <Row gutter={16}>
            <Col xs={8} sm={8}>
              <Card>
                <Statistic
                  title="在线书籍"
                  value={stats.total}
                  prefix={<BookOutlined />}
                />
              </Card>
            </Col>
            <Col xs={8} sm={8}>
              <Card>
                <Statistic
                  title="今日上新"
                  value={stats.today}
                  prefix={<RiseOutlined />}
                />
              </Card>
            </Col>
            <Col xs={8} sm={8}>
              <Card>
                <Statistic
                  title="成功交易"
                  value={stats.sold}
                  prefix={<DollarOutlined />}
                />
              </Card>
            </Col>
          </Row>
        </div>
      </section>

      {/* 推荐书籍 */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2>最新上架</h2>
            <Link to="/browse">
              <Button type="link">查看全部</Button>
            </Link>
          </div>

          {featuredBooks.length > 0 ? (
            <Row gutter={[16, 16]}>
              {featuredBooks.map(book => (
                <Col xs={24} sm={12} md={8} lg={6} key={book.id || book._id}>
                  <BookCard book={book} />
                </Col>
              ))}
            </Row>
          ) : (
            <Card className="empty-state">
              <div className="empty-content">
                <BookOutlined style={{ fontSize: 48, color: '#ccc' }} />
                <h3>暂无书籍</h3>
                <p>快去发布你的第一本书籍吧！</p>
                <Link to="/sell">
                  <Button type="primary" size="large">
                    发布书籍
                  </Button>
                </Link>
              </div>
            </Card>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;