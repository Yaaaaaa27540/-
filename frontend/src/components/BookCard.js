import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Tag, Rate, Image } from 'antd';
import {
  EyeOutlined,
  HeartOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
import './BookCard.css';

const { Meta } = Card;

const BookCard = ({ book }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/books/${book._id}`);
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

  const getMajorName = (major) => {
    const majors = {
      computer: '计算机',
      business: '经管',
      engineering: '工科',
      science: '理科',
      arts: '文科',
      other: '其他'
    };
    return majors[major] || '其他';
  };

  const conditionInfo = getConditionInfo(book.condition);

  return (
    <Card
      className="book-card"
      hoverable
      onClick={handleClick}
      cover={
        book.images && book.images.length > 0 ? (
          <Image
            alt={book.title}
            src={book.images[0].url}
            height={200}
            style={{ objectFit: 'cover' }}
            placeholder={
              <div className="image-placeholder">
                <EyeOutlined />
                <div>加载中...</div>
              </div>
            }
          />
        ) : (
          <div className="no-image">
            <EyeOutlined />
            <div>暂无图片</div>
          </div>
        )
      }
      actions={[
        <div key="views">
          <EyeOutlined /> {book.views || 0}
        </div>,
        <div key="likes">
          <HeartOutlined /> {book.likesCount || 0}
        </div>
      ]}
    >
      <Meta
        title={
          <div className="book-title">
            {book.title}
          </div>
        }
        description={
          <div className="book-info">
            <div className="book-meta">
              {book.author && <span>{book.author}</span>}
              {book.course && <span>· {book.course}</span>}
            </div>
            
            <div className="price-section">
              <span className="original-price">¥{book.originalPrice}</span>
              <span className="current-price">¥{book.price}</span>
              <span className="discount">
                省{((book.originalPrice - book.price) / book.originalPrice * 100).toFixed(0)}%
              </span>
            </div>

            <div className="tags">
              <Tag color={conditionInfo.color}>{conditionInfo.text}</Tag>
              <Tag>{getMajorName(book.major)}</Tag>
            </div>

            {book.seller && (
              <div className="seller-info">
                <Rate 
                  disabled 
                  defaultValue={book.seller.rating} 
                  size="small" 
                />
                <span className="seller-name">{book.seller.username}</span>
                {book.seller.campus && (
                  <div className="campus">
                    <EnvironmentOutlined /> {book.seller.campus}
                  </div>
                )}
              </div>
            )}
          </div>
        }
      />
    </Card>
  );
};

export default BookCard;