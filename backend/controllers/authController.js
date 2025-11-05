const User = require('../models/User');
const jwt = require('jsonwebtoken');

// 生成JWT token
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
};

// 发送token响应
const createSendToken = (user, statusCode, res) => {
  const token = signToken(user._id);

  // 移除密码字段
  user.password = undefined;

  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      user
    }
  });
};

// 用户注册
exports.register = async (req, res) => {
  try {
    const { username, email, password, campus, contactInfo } = req.body;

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

    // 创建新用户
    const newUser = await User.create({
      username,
      email,
      password,
      campus,
      contactInfo
    });

    createSendToken(newUser, 201, res);
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

// 用户登录
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 检查邮箱和密码是否存在
    if (!email || !password) {
      return res.status(400).json({
        status: 'fail',
        message: '请提供邮箱和密码'
      });
    }

    // 检查用户是否存在且密码正确
    const user = await User.findOne({ email }).select('+password');
    
    if (!user || !(await user.correctPassword(password, user.password))) {
      return res.status(401).json({
        status: 'fail',
        message: '邮箱或密码错误'
      });
    }

    createSendToken(user, 200, res);
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

// 获取当前用户信息
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    res.status(200).json({
      status: 'success',
      data: {
        user
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

// 更新用户信息
exports.updateMe = async (req, res) => {
  try {
    // 过滤不允许更新的字段
    const filteredBody = { ...req.body };
    const restrictedFields = ['password', 'role'];
    restrictedFields.forEach(field => delete filteredBody[field]);

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      filteredBody,
      {
        new: true,
        runValidators: true
      }
    );

    res.status(200).json({
      status: 'success',
      data: {
        user: updatedUser
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};