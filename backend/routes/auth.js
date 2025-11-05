const express = require('express');
const {
  register,
  login,
  getMe,
  updateMe
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

// 所有以下路由需要认证
router.use(protect);

router.get('/me', getMe);
router.patch('/update-me', updateMe);

module.exports = router;