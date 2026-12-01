const Product = require('../models/Product');
const Category = require('../models/Category');

// @desc    Lấy danh sách sản phẩm với bộ lọc, tìm kiếm, sắp xếp và phân trang
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      brand,
      gender,
      color,
      size,
      collection,
      minPrice,
      maxPrice,
      availability,
      tag,
      sort = 'newest',
      page = 1,
      limit = 12
    } = req.query;

    const query = { isActive: true };

    // Search query
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
        { 'variants.sku': { $regex: search, $options: 'i' } }
      ];
    }

    // Category filter
    if (category) {
      const catObj = await Category.findOne({ slug: category });
      if (catObj) {
        query.category = catObj._id;
      } else if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = category;
      }
    }

    // Collection filter
    if (collection) {
      query.collectionName = { $regex: collection, $options: 'i' };
    }

    // Brand filter
    if (brand) {
      query.brand = { $regex: brand, $options: 'i' };
    }

    // Gender filter (unisex items appear in both men and women, or strictly unisex)
    if (gender && gender !== 'all') {
      if (gender === 'unisex') {
        query.gender = 'unisex';
      } else {
        query.gender = { $in: [gender, 'unisex'] };
      }
    }

    // Tag filter
    if (tag) {
      query.tags = tag;
    }

    // Price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Variant Filters (Color & Size & Stock)
    if (color || size || availability) {
      const elemMatch = {};
      if (color) {
        elemMatch.colorName = { $regex: color, $options: 'i' };
      }
      if (size) {
        elemMatch.size = size;
      }
      if (availability === 'in_stock') {
        elemMatch.stock = { $gt: 0 };
      } else if (availability === 'low_stock') {
        elemMatch.stock = { $gt: 0, $lte: 5 };
      }
      query.variants = { $elemMatch: elemMatch };
    }

    // Sorting
    let sortOption = { createdAt: -1 };
    switch (sort) {
      case 'price_asc':
        sortOption = { price: 1 };
        break;
      case 'price_desc':
        sortOption = { price: -1 };
        break;
      case 'best_seller':
        sortOption = { totalSold: -1 };
        break;
      case 'rating':
        sortOption = { rating: -1 };
        break;
      case 'featured':
        sortOption = { isFeatured: -1, createdAt: -1 };
        break;
      case 'newest':
      default:
        sortOption = { createdAt: -1 };
        break;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    // Get aggregated filter metadata (brands, categories)
    const distinctBrands = await Product.distinct('brand', { isActive: true });

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      count: products.length,
      brands: distinctBrands,
      products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy chi tiết sản phẩm theo slug hoặc id
// @route   GET /api/products/:slugOrId
// @access  Public
const getProductBySlug = async (req, res, next) => {
  try {
    const { slugOrId } = req.params;
    let product;

    if (slugOrId.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(slugOrId).populate('category', 'name slug');
    } else {
      product = await Product.findOne({ slug: slugOrId }).populate('category', 'name slug');
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm.'
      });
    }

    // Calculate total stock across variants
    const totalStock = product.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
    const totalReserved = product.variants.reduce((sum, v) => sum + (v.reservedStock || 0), 0);

    // Fetch related products in the same category
    const relatedProducts = await Product.find({
      category: product.category._id,
      _id: { $ne: product._id },
      isActive: true
    })
      .limit(4)
      .select('name slug price originalPrice images brand rating totalSold');

    res.json({
      success: true,
      product,
      inventorySummary: {
        totalStock,
        totalReserved,
        availableStock: Math.max(0, totalStock - totalReserved)
      },
      relatedProducts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Lấy toàn bộ sản phẩm (kể cả sản phẩm bị ẩn)
// @route   GET /api/products/admin/all
// @access  Private/Staff
const getAllProductsAdmin = async (req, res, next) => {
  try {
    const { search, category, status, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { 'variants.sku': { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = category;
    }

    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Tạo sản phẩm mới kèm các biến thể
// @route   POST /api/products
// @access  Private/Staff
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      slug,
      category,
      brand,
      collectionName,
      gender,
      shortDescription,
      description,
      details,
      price,
      originalPrice,
      images,
      variants,
      tags,
      isFeatured,
      isNewArrival,
      isBestSeller,
      isActive
    } = req.body;

    if (!name || !price || !category) {
      return res.status(400).json({
        success: false,
        message: 'Tên, giá và danh mục sản phẩm là bắt buộc.'
      });
    }

    const finalSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const existingProduct = await Product.findOne({ slug: finalSlug });
    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: 'Slug sản phẩm đã tồn tại. Vui lòng chọn slug khác.'
      });
    }

    const product = await Product.create({
      name,
      slug: finalSlug,
      category,
      brand: brand || 'Atelier Couture',
      collectionName: collectionName || 'BST Thu Đông 2024',
      gender: gender || 'women',
      shortDescription: shortDescription || '',
      description: description || '',
      details: details || {},
      price,
      originalPrice: originalPrice || price,
      images: images && images.length ? images : [{ url: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800', isPrimary: true }],
      variants: variants || [],
      tags: tags || [],
      isFeatured: Boolean(isFeatured),
      isNewArrival: Boolean(isNewArrival),
      isBestSeller: Boolean(isBestSeller),
      isActive: isActive !== undefined ? isActive : true
    });

    res.status(201).json({
      success: true,
      message: 'Tạo sản phẩm mới thành công.',
      product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Cập nhật sản phẩm
// @route   PUT /api/products/:id
// @access  Private/Staff
const updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm cần cập nhật.'
      });
    }

    // Check slug collision
    if (req.body.slug && req.body.slug !== product.slug) {
      const slugExists = await Product.findOne({ slug: req.body.slug, _id: { $ne: product._id } });
      if (slugExists) {
        return res.status(400).json({
          success: false,
          message: 'Slug sản phẩm đã tồn tại.'
        });
      }
    }

    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('category', 'name slug');

    res.json({
      success: true,
      message: 'Cập nhật thông tin sản phẩm thành công.',
      product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Xóa sản phẩm hoặc ẩn sản phẩm
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm.'
      });
    }

    // Permanent delete
    await product.deleteOne();

    res.json({
      success: true,
      message: 'Đã xóa sản phẩm khỏi hệ thống thành công.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Bật/tắt trạng thái hiển thị của sản phẩm
// @route   PATCH /api/products/:id/toggle-status
// @access  Private/Staff
const toggleProductStatus = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm.'
      });
    }

    product.isActive = !product.isActive;
    await product.save();

    res.json({
      success: true,
      message: product.isActive ? 'Đã hiển thị sản phẩm trên cửa hàng.' : 'Đã ẩn sản phẩm khỏi cửa hàng.',
      isActive: product.isActive
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductBySlug,
  getAllProductsAdmin,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductStatus
};
