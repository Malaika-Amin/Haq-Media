import Article from '../models/Article.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import { validationResult } from 'express-validator';

// @desc    Get all articles with pagination and filters
// @route   GET /api/articles
// @access  Public
export const getArticles = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      tag,
      author,
      status = 'published',
      search,
      sort = '-publishDate',
      featured,
      trending
    } = req.query;

    // Build query
    const query = {};
    
    // Only show published articles for non-admin users
    if (req.user?.role !== 'admin') {
      query.status = 'published';
    } else if (status) {
      query.status = status;
    }

    // Filter by category
    if (category) {
      query.categories = { $in: [category] };
    }

    // Filter by tag
    if (tag) {
      query.tags = { $in: [tag] };
    }

    // Filter by author
    if (author) {
      query.author = author;
    }

    // Filter by featured status
    if (featured !== undefined) {
      query.featured = featured === 'true';
    }

    // Filter by trending status
    if (trending !== undefined) {
      query.trending = trending === 'true';
    }

    // Search functionality
    if (search) {
      query.$text = { $search: search };
    }

    // Calculate pagination
    const pageNumber = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNumber - 1) * pageSize;

    // Execute query with population
    const articles = await Article.find(query)
      .populate('author', 'username avatar bio')
      .populate('categories', 'name slug color')
      .populate('comments', 'author content createdAt')
      .sort(sort)
      .skip(skip)
      .limit(pageSize)
      .lean();

    // Get total count for pagination
    const total = await Article.countDocuments(query);
    const totalPages = Math.ceil(total / pageSize);

    res.json({
      success: true,
      data: {
        articles,
        pagination: {
          currentPage: pageNumber,
          totalPages,
          totalArticles: total,
          hasNextPage: pageNumber < totalPages,
          hasPrevPage: pageNumber > 1
        }
      }
    });

  } catch (error) {
    console.error('Get articles error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching articles'
    });
  }
};

// @desc    Get single article by slug
// @route   GET /api/articles/:slug
// @access  Public
export const getArticleBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const article = await Article.findOne({ slug })
      .populate('author', 'username avatar bio socialLinks')
      .populate('categories', 'name slug color')
      .populate({
        path: 'comments',
        populate: {
          path: 'author',
          select: 'username avatar'
        },
        match: { isApproved: true, parent: null },
        options: { sort: { createdAt: -1 } }
      });

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Check if user can view this article
    if (article.status !== 'published' && 
        (!req.user || (req.user._id.toString() !== article.author._id.toString() && req.user.role !== 'admin'))) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Increment view count (only for published articles)
    if (article.status === 'published') {
      await Article.findByIdAndUpdate(article._id, { $inc: { views: 1 } });
      article.views += 1;
    }

    // Get related articles
    const relatedArticles = await Article.find({
      _id: { $ne: article._id },
      status: 'published',
      categories: { $in: article.categories.map(cat => cat._id) }
    })
    .populate('author', 'username avatar')
    .populate('categories', 'name slug color')
    .limit(4)
    .sort('-publishDate');

    res.json({
      success: true,
      data: {
        article,
        relatedArticles
      }
    });

  } catch (error) {
    console.error('Get article error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching article'
    });
  }
};

// @desc    Create new article
// @route   POST /api/articles
// @access  Private (Author+)
export const createArticle = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const articleData = {
      ...req.body,
      author: req.user._id
    };

    // If user is not admin/editor, set status to draft
    if (!['admin', 'editor'].includes(req.user.role)) {
      articleData.status = 'draft';
    }

    const article = await Article.create(articleData);
    
    await article.populate('author', 'username avatar');
    await article.populate('categories', 'name slug color');

    res.status(201).json({
      success: true,
      message: 'Article created successfully',
      data: { article }
    });

  } catch (error) {
    console.error('Create article error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating article'
    });
  }
};

// @desc    Update article
// @route   PUT /api/articles/:id
// @access  Private (Author of article or Admin/Editor)
export const updateArticle = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const article = await Article.findById(id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Check permissions
    const isAuthor = article.author.toString() === req.user._id.toString();
    const isAdminOrEditor = ['admin', 'editor'].includes(req.user.role);

    if (!isAuthor && !isAdminOrEditor) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // If user is author but not admin/editor, they can't change status to published
    const updateData = { ...req.body };
    if (!isAdminOrEditor && updateData.status === 'published') {
      delete updateData.status;
    }

    const updatedArticle = await Article.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )
    .populate('author', 'username avatar')
    .populate('categories', 'name slug color');

    res.json({
      success: true,
      message: 'Article updated successfully',
      data: { article: updatedArticle }
    });

  } catch (error) {
    console.error('Update article error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating article'
    });
  }
};

// @desc    Delete article
// @route   DELETE /api/articles/:id
// @access  Private (Author of article or Admin)
export const deleteArticle = async (req, res) => {
  try {
    const { id } = req.params;
    const article = await Article.findById(id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Check permissions
    const isAuthor = article.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    await Article.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Article deleted successfully'
    });

  } catch (error) {
    console.error('Delete article error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting article'
    });
  }
};

// @desc    Like/Unlike article
// @route   POST /api/articles/:id/like
// @access  Private
export const likeArticle = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const article = await Article.findById(id);
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    const hasLiked = article.likedBy.includes(userId);

    if (hasLiked) {
      // Unlike
      article.likedBy.pull(userId);
      article.likes = Math.max(0, article.likes - 1);
    } else {
      // Like
      article.likedBy.push(userId);
      article.likes += 1;
    }

    await article.save();

    res.json({
      success: true,
      message: hasLiked ? 'Article unliked' : 'Article liked',
      data: {
        likes: article.likes,
        hasLiked: !hasLiked
      }
    });

  } catch (error) {
    console.error('Like article error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error processing like'
    });
  }
};

// @desc    Get trending articles
// @route   GET /api/articles/trending
// @access  Public
export const getTrendingArticles = async (req, res) => {
  try {
    const { limit = 5 } = req.query;

    const articles = await Article.find({
      status: 'published',
      publishDate: {
        $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
      }
    })
    .populate('author', 'username avatar')
    .populate('categories', 'name slug color')
    .sort('-views -likes')
    .limit(parseInt(limit));

    res.json({
      success: true,
      data: { articles }
    });

  } catch (error) {
    console.error('Get trending articles error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching trending articles'
    });
  }
};

// @desc    Get featured articles
// @route   GET /api/articles/featured
// @access  Public
export const getFeaturedArticles = async (req, res) => {
  try {
    const { limit = 3 } = req.query;

    const articles = await Article.find({
      status: 'published',
      featured: true
    })
    .populate('author', 'username avatar')
    .populate('categories', 'name slug color')
    .sort('-publishDate')
    .limit(parseInt(limit));

    res.json({
      success: true,
      data: { articles }
    });

  } catch (error) {
    console.error('Get featured articles error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching featured articles'
    });
  }
};