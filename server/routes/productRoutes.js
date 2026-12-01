const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductBySlug,
  getAllProductsAdmin,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductStatus
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getProducts);
router.get('/admin/all', protect, authorize('admin', 'staff'), getAllProductsAdmin);
router.get('/:slugOrId', getProductBySlug);
router.post('/', protect, authorize('admin', 'staff'), createProduct);
router.put('/:id', protect, authorize('admin', 'staff'), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);
router.patch('/:id/toggle-status', protect, authorize('admin', 'staff'), toggleProductStatus);

module.exports = router;
