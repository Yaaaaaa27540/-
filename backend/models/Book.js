const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, '书籍标题是必填项'],
    trim: true,
    maxlength: [100, '标题不能超过100个字符']
  },
  author: {
    type: String,
    trim: true,
    maxlength: [50, '作者名不能超过50个字符']
  },
  isbn: {
    type: String,
    trim: true
  },
  major: {
    type: String,
    required: [true, '专业分类是必填项'],
    enum: {
      values: ['computer', 'business', 'engineering', 'science', 'arts', 'other'],
      message: '专业分类必须是: computer, business, engineering, science, arts, other'
    }
  },
  course: {
    type: String,
    trim: true,
    maxlength: [50, '课程名不能超过50个字符']
  },
  originalPrice: {
    type: Number,
    required: [true, '原价是必填项'],
    min: [0, '原价不能为负数']
  },
  price: {
    type: Number,
    required: [true, '售价是必填项'],
    min: [0, '售价不能为负数'],
    validate: {
      validator: function(value) {
        return value < this.originalPrice;
      },
      message: '售价应该低于原价'
    }
  },
  condition: {
    type: String,
    required: [true, '成色是必填项'],
    enum: {
      values: ['new', 'good', 'normal', 'poor'],
      message: '成色必须是: new, good, normal, poor'
    }
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, '描述不能超过1000个字符']
  },
  contact: {
    type: String,
    required: [true, '联系方式是必填项'],
    trim: true
  },
  tradeMethods: [{
    type: String,
    enum: ['face-to-face', 'delivery']
  }],
  images: [{
    url: String,
    filename: String,
    thumbnailUrl: String
  }],
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, '卖家信息是必填项']
  },
  status: {
    type: String,
    enum: ['available', 'sold', 'inactive'],
    default: 'available'
  },
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  location: {
    campus: String,
    building: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// 虚拟字段：喜欢数
bookSchema.virtual('likesCount').get(function() {
  return this.likes.length;
});

// 索引优化
bookSchema.index({ title: 'text', author: 'text', course: 'text', description: 'text' });
bookSchema.index({ major: 1, status: 1 });
bookSchema.index({ seller: 1, status: 1 });
bookSchema.index({ price: 1 });
bookSchema.index({ createdAt: -1 });
bookSchema.index({ 'location.campus': 1 });

// 查询中间件：自动填充卖家信息
bookSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'seller',
    select: 'username avatar rating campus'
  });
  next();
});

module.exports = mongoose.model('Book', bookSchema);