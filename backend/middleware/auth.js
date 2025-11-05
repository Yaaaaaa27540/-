const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 保护路由 - 验证JWT token
exports.protect = async (req, res, next) => {
  try {
    let token;

    // 从header获取token
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        status: 'fail',
        message: '您还没有登录，请先登录'
      });
    }

    // 验证token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 检查用户是否存在
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return res.status(401).json({
        status: 'fail',
        message: '用户不存在'
      });
    }

    // 检查用户是否修改过密码（token签发之后）
    if (currentUser.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        status: 'fail',
        message: '用户最近修改过密码，请重新登录'
      });
    }

    req.user = currentUser;
    next();
  } catch (error) {
    return res.status(401).json({
      status: 'fail',
      message: '登录已过期，请重新登录'
    });
  }
};

// 限制角色（可选功能）
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'fail',
        message: '没有权限执行此操作'
      });
    }
    next();
  };
};