const Category = require('../models/Category');
const Product = require('../models/Product');

// @desc    Lấy danh sách tất cả danh mục
// @route   GET /api/categories — Lấy danh sách danh mục
// @access  Công khai
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ order: 1, name: 1 });

    // Đếm số lượng sản phẩm theo từng danh mục
    const categoriesWithCount = await Promise.all(
      categories.map(async (cat) => {
        const productCount = await Product.countDocuments({ category: cat._id, isActive: true });
        return {
          ...cat.toObject(),
          productCount
        };
      })
    );

    res.json({
      success: true,
      count: categoriesWithCount.length,
      categories: categoriesWithCount
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy chi tiết danh mục theo slug
// @route   GET /api/categories/:slug — Lấy chi tiết danh mục theo slug
// @access  Công khai
const getCategoryBySlug = async (req, res, next) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug });
    if (!category) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục.' });
    }

    const products = await Product.find({ category: category._id, isActive: true })
      .limit(20)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      category,
      products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Tạo danh mục mới
// @route   POST /api/categories — Tạo danh mục mới
// @access  Nội bộ / Nhân viên
const createCategory = async (req, res, next) => {
  try {
    const { name, slug, description, image, bannerImage, order, isActive } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Tên danh mục là bắt buộc.' });
    }

    const finalSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const existing = await Category.findOne({ slug: finalSlug });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Danh mục với slug này đã tồn tại.' });
    }

    const category = await Category.create({
      name,
      slug: finalSlug,
      description: description || '',
      image: image || '',
      bannerImage: bannerImage || '',
      order: Number(order) || 0,
      isActive: isActive !== undefined ? isActive : true
    });

    res.status(201).json({
      success: true,
      message: 'Tạo danh mục thành công.',
      category
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Cập nhật danh mục
// @route   PUT /api/categories/:id — Cập nhật danh mục
// @access  Nội bộ / Nhân viên
const updateCategory = async (req, res, next) => {
  try {
    let category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục.' });
    }

    category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      message: 'Cập nhật danh mục thành công.',
      category
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Xóa danh mục
// @route   DELETE /api/categories/:id — Xóa danh mục
// @access  Nội bộ / Quản trị
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục.' });
    }

    // Kiểm tra xem có sản phẩm nào đang thuộc danh mục này không
    const productsCount = await Product.countDocuments({ category: category._id });
    if (productsCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Không thể xóa danh mục này vì có ${productsCount} sản phẩm đang trực thuộc. Hãy chuyển sản phẩm sang danh mục khác trước.`
      });
    }

    await category.deleteOne();

    res.json({
      success: true,
      message: 'Đã xóa danh mục thành công.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory
};
