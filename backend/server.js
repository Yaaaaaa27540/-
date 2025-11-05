const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 确保上传目录存在
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// 连接 MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('✅ MongoDB 连接成功'))
  .catch(err => console.error('❌ MongoDB 连接失败:', err));

// 用户模型
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  campus: { type: String, required: true },
  avatar: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// 书籍模型
const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String },
  isbn: { type: String },
  major: { type: String, required: true },
  course: { type: String },
  originalPrice: { type: Number, required: true },
  price: { type: Number, required: true },
  condition: { type: String, required: true },
  description: { type: String },
  contact: { type: String, required: true },
  tradeMethods: [{ type: String }],
  images: [{ url: String, filename: String }],
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, default: 'available' },
  views: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const Book = mongoose.model('Book', bookSchema);

// 添加示例数据
const initializeData = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      const demoUser = new User({
        username: 'demo',
        email: 'demo@campus.com',
        password: '$2a$12$LQv3c1yqBzwSxHmYI8bZe.Z6lcLpB.fRlIcJOx.XrU.UiLZQjqQVe', // demo123
        campus: '主校区'
      });
      await demoUser.save();
      console.log('✅ 示例用户创建成功');
    }

    const bookCount = await Book.countDocuments();
    if (bookCount === 0) {
      const demoUser = await User.findOne({ username: 'demo' });
      const demoBooks = [
        {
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
          seller: demoUser._id,
          images: []
        },
        {
          title: '高等数学（第七版）上册',
          author: '同济大学数学系',
          isbn: '9787040396631',
          major: 'science',
          course: '高等数学',
          originalPrice: 45.0,
          price: 15.0,
          condition: 'normal',
          description: '有少量划线，不影响使用',
          contact: 'tel: 13800138000',
          tradeMethods: ['face-to-face', 'delivery'],
          seller: demoUser._id,
          images: []
        }
      ];
      await Book.insertMany(demoBooks);
      console.log('✅ 示例书籍创建成功');
    }
  } catch (error) {
    console.error('初始化数据错误:', error);
  }
};

// 简单认证中间件
const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ status: 'fail', message: '请先登录' });
    }

    // 简化验证 - 实际项目应该使用 JWT
    const user = await User.findOne({});
    if (!user) {
      return res.status(401).json({ status: 'fail', message: '用户不存在' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ status: 'fail', message: '认证失败' });
  }
};

// 路由
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, campus } = req.body;

    // 检查用户是否已存在
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      return res.status(400).json({
        status: 'fail',
        message: '用户名或邮箱已被注册'
      });
    }

    // 创建用户（密码未加密，仅用于演示）
    const user = new User({ username, email, password, campus });
    await user.save();

    res.status(201).json({
      status: 'success',
      token: 'demo_token',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          campus: user.campus
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || user.password !== password) {
      return res.status(401).json({
        status: 'fail',
        message: '邮箱或密码错误'
      });
    }

    res.status(200).json({
      status: 'success',
      token: 'demo_token',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          campus: user.campus
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
});

app.get('/api/books', async (req, res) => {
  try {
    const books = await Book.find({ status: 'available' })
      .populate('seller', 'username campus')
      .sort({ createdAt: -1 });

    res.json({
      status: 'success',
      data: { books },
      total: books.length
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
});

app.post('/api/books', auth, async (req, res) => {
  try {
    const bookData = {
      ...req.body,
      seller: req.user._id
    };

    const book = new Book(bookData);
    await book.save();
    await book.populate('seller', 'username campus');

    res.status(201).json({
      status: 'success',
      data: { book }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
});

app.get('/api/books/stats', async (req, res) => {
  try {
    const total = await Book.countDocuments({ status: 'available' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayBooks = await Book.countDocuments({
      status: 'available',
      createdAt: { $gte: today }
    });

    const sold = await Book.countDocuments({ status: 'sold' });

    res.json({
      status: 'success',
      data: { total, today: todayBooks, sold }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: '服务器运行正常',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? '已连接' : '未连接'
  });
});

// 初始化数据并启动服务器
initializeData().then(() => {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 后端服务器运行在 http://localhost:${PORT}`);
    console.log(`📊 健康检查: http://localhost:${PORT}/api/health`);
    console.log(`🗄️  MongoDB: ${mongoose.connection.readyState === 1 ? '已连接' : '未连接'}`);
  });
});