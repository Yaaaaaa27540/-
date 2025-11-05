const Book = require('../models/Book');
const APIFeatures = require('../utils/apiFeatures');

// 获取所有书籍（支持搜索、筛选、分页、排序）
exports.getAllBooks = async (req, res) => {
  try {
    const features = new APIFeatures(Book.find(), req.query)
      .filter()
      .search()
      .sort()
      .limitFields()
      .paginate();

    const books = await features.query;
    const total = await Book.countDocuments(features.filterQuery);

    res.status(200).json({
      status: 'success',
      results: books.length,
      data: {
        books,
        total,
        page: parseInt(req.query.page) || 1,
        pages: Math.ceil(total / (parseInt(req.query.limit) || 12))
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

// 获取单个书籍详情
exports.getBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        status: 'fail',
        message: '未找到该书籍'
      });
    }

    // 增加浏览次数
    book.views += 1;
    await book.save();

    res.status(200).json({
      status: 'success',
      data: {
        book
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

// 创建新书籍
exports.createBook = async (req, res) => {
  try {
    const bookData = {
      ...req.body,
      seller: req.user.id
    };

    // 处理图片数据
    if (req.files && req.files.length > 0) {
      bookData.images = req.files.map(file => ({
        url: `/uploads/${file.filename}`,
        filename: file.filename
      }));
    }

    const book = await Book.create(bookData);

    res.status(201).json({
      status: 'success',
      data: {
        book
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

// 更新书籍信息
exports.updateBook = async (req, res) => {
  try {
    let book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        status: 'fail',
        message: '未找到该书籍'
      });
    }

    // 检查权限
    if (book.seller._id.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'fail',
        message: '您没有权限修改此书籍'
      });
    }

    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    res.status(200).json({
      status: 'success',
      data: {
        book: updatedBook
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

// 删除书籍
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        status: 'fail',
        message: '未找到该书籍'
      });
    }

    // 检查权限
    if (book.seller._id.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'fail',
        message: '您没有权限删除此书籍'
      });
    }

    await Book.findByIdAndDelete(req.params.id);

    res.status(204).json({
      status: 'success',
      data: null
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

// 获取用户发布的书籍
exports.getUserBooks = async (req, res) => {
  try {
    const books = await Book.find({ seller: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      results: books.length,
      data: {
        books
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

// 标记书籍为已售
exports.markAsSold = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        status: 'fail',
        message: '未找到该书籍'
      });
    }

    // 检查权限
    if (book.seller._id.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'fail',
        message: '您没有权限操作此书籍'
      });
    }

    book.status = 'sold';
    await book.save();

    res.status(200).json({
      status: 'success',
      data: {
        book
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

// 下架书籍
exports.deactivateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        status: 'fail',
        message: '未找到该书籍'
      });
    }

    // 检查权限
    if (book.seller._id.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'fail',
        message: '您没有权限操作此书籍'
      });
    }

    book.status = 'inactive';
    await book.save();

    res.status(200).json({
      status: 'success',
      data: {
        book
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

// 重新上架书籍
exports.reactivateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        status: 'fail',
        message: '未找到该书籍'
      });
    }

    // 检查权限
    if (book.seller._id.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'fail',
        message: '您没有权限操作此书籍'
      });
    }

    book.status = 'available';
    await book.save();

    res.status(200).json({
      status: 'success',
      data: {
        book
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

// 获取平台统计
exports.getStats = async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments({ status: 'available' });
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayBooks = await Book.countDocuments({
      status: 'available',
      createdAt: { $gte: today }
    });
    
    const soldBooks = await Book.countDocuments({ status: 'sold' });

    res.status(200).json({
      status: 'success',
      data: {
        total: totalBooks,
        today: todayBooks,
        sold: soldBooks
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};