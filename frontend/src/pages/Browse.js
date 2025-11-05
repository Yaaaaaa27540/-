import React from 'react';
import { Row, Col } from 'antd';
import BookCard from '../components/BookCard';

const Browse = () => {
  return (
    <div className="browse-page">
      <div className="container">
        <h2>所有书籍</h2>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8} lg={6}>
            <BookCard book={{
              id: 1,
              title: '软件工程教材示例',
              author: '示例作者',
              originalPrice: 50,
              price: 25,
              condition: 'good',
              major: 'computer',
              seller: { username: 'demo' }
            }} />
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default Browse;