import React from 'react';
import { useParams } from 'react-router-dom';
import { Card, Tag, Button, Image, Row, Col, Divider, message } from 'antd';
import { EnvironmentOutlined, PhoneOutlined, WechatOutlined } from '@ant-design/icons';

const BookDetail = () => {
    const { id } = useParams();

    // 模拟书籍数据
    const book = {
        id: 1,
        title: '软件工程（第4版）',
        author: '齐治昌 谭庆平 宁洪',
        isbn: '9787040501234',
        major: 'computer',
        course: '软件工程',
        originalPrice: 59.8,
        price: 25.0,
        condition: 'good',
        description: '软件工程课程教材，有少量笔记，保存完好',
        contact: 'wx: student123',
        tradeMethods: ['face-to-face'],
        seller: { username: 'demo', campus: '主校区' },
        images: [],
        createdAt: '2024-01-01'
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

    const handleContact = () => {
        message.info(`联系方式：${book.contact}`);
    };

    return (
        <div className="book-detail-page">
            <div className="container">
                <Card>
                    <Row gutter={24}>
                        <Col xs={24} md={12}>
                            <div className="book-images">
                                <div className="no-image-large">
                                    <div>书籍图片</div>
                                    <div style={{ fontSize: '14px', color: '#999', marginTop: '8px' }}>
                                        暂无图片
                                    </div>
                                </div>
                            </div>
                        </Col>

                        <Col xs={24} md={12}>
                            <div className="book-info">
                                <h1>{book.title}</h1>
                                <div className="book-meta">
                                    {book.author && <div>作者：{book.author}</div>}
                                    {book.isbn && <div>ISBN：{book.isbn}</div>}
                                </div>

                                <Divider />

                                <div className="price-section">
                                    <div className="original-price">原价：¥{book.originalPrice}</div>
                                    <div className="current-price">现价：¥{book.price}</div>
                                    <div className="discount">
                                        节省：¥{(book.originalPrice - book.price).toFixed(2)}
                                        ({(1 - book.price / book.originalPrice).toFixed(1)}%)
                                    </div>
                                </div>

                                <Divider />

                                <div className="details">
                                    <Row gutter={16}>
                                        <Col span={12}>
                                            <strong>适用专业：</strong>
                                            <Tag color="blue">{getMajorName(book.major)}</Tag>
                                        </Col>
                                        <Col span={12}>
                                            <strong>相关课程：</strong>
                                            {book.course || '未指定'}
                                        </Col>
                                    </Row>

                                    <div style={{ marginTop: '16px' }}>
                                        <strong>书籍成色：</strong>
                                        <Tag color={conditionInfo.color}>{conditionInfo.text}</Tag>
                                    </div>

                                    <div style={{ marginTop: '16px' }}>
                                        <strong>交易方式：</strong>
                                        {book.tradeMethods?.map(method => (
                                            <Tag key={method} style={{ marginLeft: '8px' }}>
                                                {method === 'face-to-face' ? '当面交易' : '快递'}
                                            </Tag>
                                        ))}
                                    </div>

                                    {book.seller && (
                                        <div style={{ marginTop: '16px' }}>
                                            <strong>发布者：</strong>
                                            {book.seller.username}
                                            {book.seller.campus && (
                                                <span style={{ marginLeft: '8px', color: '#666' }}>
                                                    <EnvironmentOutlined /> {book.seller.campus}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <Divider />

                                <div className="contact-section">
                                    <Button
                                        type="primary"
                                        size="large"
                                        icon={<WechatOutlined />}
                                        onClick={handleContact}
                                        style={{ width: '100%', marginBottom: '12px' }}
                                    >
                                        联系卖家
                                    </Button>
                                    <div style={{ textAlign: 'center', color: '#666', fontSize: '12px' }}>
                                        点击查看联系方式
                                    </div>
                                </div>
                            </div>
                        </Col>
                    </Row>

                    <Divider />

                    <div className="book-description">
                        <h3>书籍描述</h3>
                        <div style={{
                            background: '#f9f9f9',
                            padding: '16px',
                            borderRadius: '6px',
                            lineHeight: '1.6'
                        }}>
                            {book.description || '暂无详细描述'}
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default BookDetail;