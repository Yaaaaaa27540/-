const express = require('express');
const {
  getAllBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
  getUserBooks,
  markAsSold,
  deactivateBook,
  reactivateBook,
  getStats
} = require('../controllers/bookController');
const { protect } = require('../middleware/auth');
const { upload, handleUploadErrors } = require('../middleware/upload');

const router = express.Router();

// 公开路由
router.get('/', getAllBooks);
router.get('/stats', getStats);
router.get('/:id', getBook);

// 需要认证的路由
router.use(protect);

router.get('/user/my-books', getUserBooks);
router.post('/', upload.array('images', 5), handleUploadErrors, createBook);
router.patch('/:id', updateBook);
router.delete('/:id', deleteBook);
router.patch('/:id/sold', markAsSold);
router.patch('/:id/deactivate', deactivateBook);
router.patch('/:id/reactivate', reactivateBook);

module.exports = router;