import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import ProductCard from '../../components/storefront/ProductCard';
import { DEMO_PRODUCTS } from '../../utils/demoData';

const ProductDetailPage = () => {
  const { slugOrId } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  // Trạng thái đánh giá
  const [reviews, setReviews] = useState([]);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Tab chi tiết đang mở
  const [activeTab, setActiveTab] = useState('details');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/products/${slugOrId}`);
        if (res.success && res.product) {
          setProduct(res.product);
          setRelatedProducts(res.relatedProducts || []);

          if (res.product.variants && res.product.variants.length > 0) {
            const firstAvailable = res.product.variants.find(v => v.stock > 0) || res.product.variants[0];
            setSelectedVariant(firstAvailable);
          }
        } else {
          // Dữ liệu sản phẩm demo dự phòng
          const found = DEMO_PRODUCTS.find(p => p.slug === slugOrId || p._id === slugOrId) || DEMO_PRODUCTS[0];
          setProduct(found);
          setRelatedProducts(DEMO_PRODUCTS.filter(p => p.slug !== found.slug).slice(0, 4));
          if (found.variants && found.variants.length > 0) {
            setSelectedVariant(found.variants[0]);
          }
        }
      } catch (err) {
        // Dùng sản phẩm mẫu dự phòng khi mất kết nối API
        const found = DEMO_PRODUCTS.find(p => p.slug === slugOrId || p._id === slugOrId) || DEMO_PRODUCTS[0];
        setProduct(found);
        setRelatedProducts(DEMO_PRODUCTS.filter(p => p.slug !== found.slug).slice(0, 4));
        if (found.variants && found.variants.length > 0) {
          setSelectedVariant(found.variants[0]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slugOrId]);

  // Tải danh sách đánh giá
  useEffect(() => {
    if (product?._id) {
      api.get(`/reviews/product/${product._id}`)
        .then(res => {
          if (res.success) setReviews(res.reviews || []);
        })
        .catch(err => console.warn('Reviews fetch failed:', err.message));
    }
  }, [product]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="inline-block w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 font-label-caps text-body-sm uppercase text-outline">Đang tải chi tiết thiết kế Atelier...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-headline-md text-headline-md text-on-surface">Không tìm thấy sản phẩm</h2>
        <p className="text-body-sm text-on-surface-variant">Sản phẩm này có thể đã ngừng kinh doanh hoặc thay đổi đường dẫn.</p>
        <Link to="/catalog" className="btn-atelier-primary">Về Danh Sách Sản Phẩm</Link>
      </div>
    );
  }

  const availableStock = selectedVariant
    ? Math.max(0, selectedVariant.stock - (selectedVariant.reservedStock || 0))
    : 0;

  const isOutOfStock = availableStock === 0;

  const handleAddToCart = async () => {
    if (!selectedVariant || isOutOfStock) return;
    const res = await addToCart({
      product,
      variant: selectedVariant,
      quantity
    });
    if (res.success) {
      setActionMessage({ type: 'success', text: 'Đã thêm thiết kế vào giỏ hàng Atelier.' });
      setTimeout(() => setActionMessage(null), 4000);
    } else {
      setActionMessage({ type: 'error', text: res.message });
      setTimeout(() => setActionMessage(null), 4000);
    }
  };

  const handleBuyNow = async () => {
    if (!selectedVariant || isOutOfStock) return;
    await addToCart({
      product,
      variant: selectedVariant,
      quantity
    });
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setActionMessage({ type: 'error', text: 'Vui lòng đăng nhập để gửi đánh giá.' });
      return;
    }
    if (!newComment.trim()) return;

    try {
      setSubmittingReview(true);
      const res = await api.post('/reviews', {
        productId: product._id,
        rating: newRating,
        comment: newComment
      });

      if (res.success) {
        setReviews([res.review, ...reviews]);
        setNewComment('');
        setActionMessage({ type: 'success', text: 'Cảm ơn quý khách đã gửi đánh giá.' });
      }
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message });
    } finally {
      setSubmittingReview(false);
    }
  };

  const images = product.images && product.images.length > 0
    ? product.images
    : [{ url: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800' }];

  // Lọc danh sách màu sắc và kích cỡ từ các biến thể
  const distinctColors = Array.from(new Set(product.variants.map(v => v.colorName)))
    .map(name => product.variants.find(v => v.colorName === name));

  const availableSizesForColor = product.variants
    .filter(v => selectedVariant && v.colorName === selectedVariant.colorName);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Thông báo nổi */}
      {actionMessage && (
        <div
          className={`fixed top-24 right-6 z-50 px-5 py-3 rounded shadow-xl font-label-caps text-body-sm uppercase flex items-center gap-2 animate-slide-down ${
            actionMessage.type === 'success'
              ? 'bg-primary text-on-primary border border-secondary'
              : 'bg-error text-on-error'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">
            {actionMessage.type === 'success' ? 'check_circle' : 'error'}
          </span>
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* Đường dẫn điều hướng */}
      <nav className="flex items-center gap-2 text-[11px] font-label-caps uppercase tracking-widest text-on-surface-variant">
        <Link to="/" className="hover:text-on-surface">Trang Chủ</Link>
        <span>/</span>
        <Link to="/catalog" className="hover:text-on-surface">Sản Phẩm</Link>
        <span>/</span>
        {product.category && (
          <>
            <Link to={`/catalog?category=${product.category.slug}`} className="hover:text-on-surface">
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-secondary font-semibold truncate max-w-[200px]">{product.name}</span>
      </nav>

      {/* Lưới hiển thị sản phẩm chính (7 cột ảnh + 5 cột thông tin) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Trái: Thư viện ảnh sản phẩm (7 cột) */}
        <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4">
          {/* Danh sách ảnh thu nhỏ */}
          <div className="flex md:flex-col gap-3 overflow-x-auto md:w-24 flex-shrink-0">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedImageIndex(idx)}
                className={`relative aspect-[3/4] w-20 md:w-full overflow-hidden border bg-surface-container transition-all ${
                  selectedImageIndex === idx
                    ? 'border-primary ring-2 ring-primary ring-offset-1'
                    : 'border-surface-container-high opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img.url} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          {/* Ảnh chính kích thước lớn */}
          <div className="flex-1 aspect-[4/5] overflow-hidden bg-surface-container border border-surface-container relative group">
            <img
              src={images[selectedImageIndex]?.url || images[0].url}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </div>
        </div>

        {/* Phải: Tùy chọn & Thao tác sản phẩm (5 cột) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2 border-b border-surface-container-high pb-4">
            <span className="font-label-caps text-label-caps uppercase text-secondary font-bold tracking-widest">
              {product.brand || 'ATELIER COUTURE'} • {product.collectionName}
            </span>
            <h1 className="font-editorial-serif text-3xl sm:text-4xl text-on-surface leading-tight">
              {product.name}
            </h1>

            {/* Tóm tắt điểm đánh giá & nhận xét */}
            <div className="flex items-center gap-3 pt-1 text-body-sm">
              <div className="flex items-center text-secondary">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="material-symbols-outlined text-[18px]">
                    {i < Math.floor(product.rating || 5) ? 'star' : 'star_half'}
                  </span>
                ))}
              </div>
              <span className="font-label-numeric font-bold text-on-surface">{product.rating || '5.0'}</span>
              <span className="text-outline">•</span>
              <a href="#reviews" className="text-outline-variant hover:text-on-surface underline">
                {product.reviewCount || reviews.length} lượt đánh giá
              </a>
            </div>

            {/* Giá bán */}
            <div className="flex items-baseline gap-3 pt-3">
              <span className="font-headline-lg text-headline-lg font-bold text-on-surface">
                {formatCurrency(selectedVariant ? selectedVariant.price : product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-body-lg font-label-numeric text-outline line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>
          </div>

          {/* Mô tả ngắn */}
          {product.shortDescription && (
            <p className="text-body-md text-on-surface-variant leading-relaxed">
              {product.shortDescription}
            </p>
          )}

          {/* Chọn phối màu (ô vuông) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-[11px] uppercase tracking-wider text-on-surface font-semibold">
                Phối Màu: <strong className="text-secondary">{selectedVariant?.colorName}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              {distinctColors.map((v) => (
                <button
                  key={v.colorName}
                  type="button"
                  onClick={() => {
                    const match = product.variants.find(item => item.colorName === v.colorName && item.size === selectedVariant?.size)
                      || product.variants.find(item => item.colorName === v.colorName);
                    if (match) setSelectedVariant(match);
                  }}
                  className={`w-7 h-7 rounded-none border transition-all ${
                    selectedVariant?.colorName === v.colorName
                      ? 'border-primary ring-2 ring-primary ring-offset-2'
                      : 'border-surface-container-high hover:border-outline'
                  }`}
                  style={{ backgroundColor: v.colorHex || '#111111' }}
                  title={v.colorName}
                />
              ))}
            </div>
          </div>

          {/* Chọn kích cỡ */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-[11px] uppercase tracking-wider text-on-surface font-semibold">
                Kích Thước: <strong className="text-secondary">Size {selectedVariant?.size}</strong>
              </span>
              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(true)}
                className="text-[11px] font-label-caps text-secondary underline hover:text-on-surface"
              >
                Bảng Hướng Dẫn Size
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {availableSizesForColor.map((v) => {
                const isSelected = selectedVariant?.sku === v.sku;
                const isVariantEmpty = v.stock === 0;

                return (
                  <button
                    key={v.sku}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    disabled={isVariantEmpty}
                    className={`px-4 py-2 text-xs font-label-caps font-semibold rounded border transition-colors ${
                      isSelected
                        ? 'bg-primary text-on-primary border-primary'
                        : isVariantEmpty
                        ? 'bg-surface-container text-outline border-surface-container line-through cursor-not-allowed opacity-50'
                        : 'bg-surface-container text-on-surface border-transparent hover:border-outline'
                    }`}
                  >
                    Size {v.size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Trạng thái tồn kho thực tế khớp với logic backend Stitch */}
          <div className="p-3 bg-surface-container-low rounded border border-surface-container text-body-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isOutOfStock
                    ? 'bg-error'
                    : availableStock <= 5
                    ? 'bg-secondary animate-pulse'
                    : 'bg-primary'
                }`}
              />
              <span className="text-on-surface">
                {isOutOfStock ? (
                  <strong className="text-error">Tạm hết hàng trong kho</strong>
                ) : availableStock <= 5 ? (
                  <>Sắp hết: <strong className="text-secondary font-semibold">Chỉ còn {availableStock} chiếc khả dụng</strong></>
                ) : (
                  <>Tình trạng: <strong className="text-on-surface font-semibold">Còn {availableStock} chiếc trong kho</strong></>
                )}
              </span>
            </div>
            <span className="text-[11px] text-outline font-label-numeric font-medium">
              Mã sản phẩm: {selectedVariant?.sku}
            </span>
          </div>

          {/* Bộ chọn số lượng & Nút thao tác */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-surface-container-high rounded bg-surface-container-lowest">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-2 text-on-surface hover:bg-surface-container text-base"
                >
                  −
                </button>
                <span className="px-4 py-2 font-label-numeric font-bold text-on-surface">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
                  disabled={quantity >= availableStock}
                  className="px-3 py-2 text-on-surface hover:bg-surface-container text-base disabled:opacity-30"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="flex-1 btn-atelier-primary py-3.5 text-center disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
                <span>Thêm Vào Giỏ Hàng</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className="w-full btn-atelier-outline py-3 text-center disabled:opacity-40"
            >
              Mua Ngay - Thanh Toán Nhanh
            </button>
          </div>

          {/* Cam kết giá trị dịch vụ */}
          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-surface-container text-center text-body-sm text-on-surface-variant">
            <div className="p-2 bg-surface-container-low rounded">
              <span className="material-symbols-outlined text-secondary block mb-1">local_shipping</span>
              <span className="text-[11px] font-label-caps block">Free Ship từ 2Tr</span>
            </div>
            <div className="p-2 bg-surface-container-low rounded">
              <span className="material-symbols-outlined text-secondary block mb-1">sync_alt</span>
              <span className="text-[11px] font-label-caps block">Đổi trả 7 ngày</span>
            </div>
            <div className="p-2 bg-surface-container-low rounded">
              <span className="material-symbols-outlined text-secondary block mb-1">verified</span>
              <span className="text-[11px] font-label-caps block">May đo Atelier</span>
            </div>
          </div>
        </div>
      </div>

      {/* Các tab thông tin chi tiết trang phục */}
      <section className="bg-surface-container-lowest p-6 sm:p-8 border border-surface-container rounded space-y-6">
        <div className="flex border-b border-surface-container overflow-x-auto gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('details')}
            className={`pb-3 font-label-caps text-body-sm uppercase tracking-wider transition-colors relative whitespace-nowrap ${
              activeTab === 'details'
                ? 'text-primary font-bold border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Chất Liệu & Chi Tiết May Đo
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('description')}
            className={`pb-3 font-label-caps text-body-sm uppercase tracking-wider transition-colors relative whitespace-nowrap ${
              activeTab === 'description'
                ? 'text-primary font-bold border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Cảm Hứng Thiết Kế
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('shipping')}
            className={`pb-3 font-label-caps text-body-sm uppercase tracking-wider transition-colors relative whitespace-nowrap ${
              activeTab === 'shipping'
                ? 'text-primary font-bold border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Vận Chuyển & Bảo Hành
          </button>
        </div>

        {activeTab === 'details' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-body-sm text-on-surface leading-relaxed">
            <div className="space-y-3">
              <p><strong>• Thành phần sợi:</strong> {product.details?.material || 'Len dệt cao cấp, lót lụa tơ tằm'}</p>
              <p><strong>• Phom dáng thiết kế:</strong> {product.details?.fit || 'Phom may đo chuẩn Haute Couture'}</p>
            </div>
            <div className="space-y-3">
              <p><strong>• Phương pháp bảo quản:</strong> {product.details?.care || 'Chỉ giặt khô chuyên dụng'}</p>
              <p><strong>• Xuất xứ chế tác:</strong> {product.details?.origin || 'Atelier Workshop Việt Nam'}</p>
            </div>
          </div>
        )}

        {activeTab === 'description' && (
          <div className="text-body-md text-on-surface-variant leading-relaxed max-w-3xl space-y-4">
            <p>{product.description || 'Mỗi thiết kế của Atelier đều là sự đúc kết giữa nghệ thuật thủ công tinh xảo và tính ứng dụng thời thượng.'}</p>
          </div>
        )}

        {activeTab === 'shipping' && (
          <div className="text-body-sm text-on-surface-variant space-y-2 max-w-3xl">
            <p>• Giao hàng hỏa tốc trong 2-4 giờ tại nội thành TP.HCM và Hà Nội.</p>
            <p>• Miễn phí giao hàng tiêu chuẩn toàn quốc cho đơn từ 2.000.000₫.</p>
            <p>• Hỗ trợ chỉnh sửa số đo tại Boutique Atelier trong vòng 30 ngày kể từ ngày nhận hàng.</p>
          </div>
        )}
      </section>

      {/* Khu vực đánh giá của khách hàng */}
      <section id="reviews" className="bg-surface-container-lowest p-6 sm:p-8 border border-surface-container rounded space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surface-container">
          <div>
            <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block">
              Trải Nghiệm Khách Hàng
            </span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
              Đánh Giá & Cảm Nhận Thực Tế ({reviews.length})
            </h3>
          </div>
        </div>

        {/* Danh sách đánh giá */}
        <div className="space-y-6 divide-y divide-surface-container">
          {reviews.length === 0 ? (
            <p className="text-body-sm text-on-surface-variant py-4">Chưa có đánh giá nào cho thiết kế này. Hãy là người đầu tiên chia sẻ cảm nhận!</p>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="pt-6 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-body-md text-on-surface">{rev.userName}</span>
                    <span className="px-2 py-0.5 rounded bg-surface-container text-secondary text-[10px] font-label-caps uppercase">
                      Đã mua hàng
                    </span>
                  </div>
                  <span className="text-[12px] text-outline font-label-numeric">{formatDate(rev.createdAt, false)}</span>
                </div>
                <div className="flex items-center text-secondary">
                  {[...Array(rev.rating)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined text-[16px]">star</span>
                  ))}
                </div>
                <p className="text-body-md text-on-surface-variant">{rev.comment}</p>
                {rev.reply && rev.reply.text && (
                  <div className="mt-3 p-3 bg-surface-container-low rounded border-l-2 border-secondary space-y-1">
                    <span className="font-label-caps text-[11px] uppercase text-secondary font-bold block">
                      Phản hồi từ Atelier Concierge:
                    </span>
                    <p className="text-body-sm text-on-surface">{rev.reply.text}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Biểu mẫu gửi đánh giá */}
        <form onSubmit={handleReviewSubmit} className="pt-6 border-t border-surface-container space-y-4">
          <h4 className="font-headline-sm text-body-lg font-semibold text-on-surface">
            Gửi Đánh Giá Của Bạn
          </h4>
          <div className="flex items-center gap-2">
            <span className="text-body-sm text-on-surface">Số sao:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setNewRating(star)}
                className={`p-1 ${star <= newRating ? 'text-secondary' : 'text-outline-variant'}`}
              >
                <span className="material-symbols-outlined text-[24px]">star</span>
              </button>
            ))}
          </div>

          <div>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Chia sẻ cảm nhận về phom dáng, chất liệu và trải nghiệm mặc..."
              rows={3}
              required
              className="w-full bg-surface-container p-3 text-body-sm text-on-surface rounded border border-transparent focus:border-outline focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submittingReview}
            className="btn-atelier-primary"
          >
            {submittingReview ? 'Đang gửi...' : 'Gửi Đánh Giá'}
          </button>
        </form>
      </section>

      {/* Sản phẩm liên quan */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <div className="pb-3 border-b border-surface-container">
            <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block">
              Gợi Ý Phối Đồ
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface font-semibold">
              Các Thiết Kế Cùng Phong Cách
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Cửa sổ hướng dẫn chọn size */}
      {isSizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest max-w-lg w-full p-6 sm:p-8 rounded shadow-2xl border border-surface-container-high space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-surface-container">
              <h3 className="font-headline-sm text-headline-sm uppercase font-semibold text-on-surface">
                Bảng Thông Số Size Atelier
              </h3>
              <button onClick={() => setIsSizeGuideOpen(false)} className="text-outline hover:text-on-surface">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="overflow-x-auto text-body-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container font-label-caps text-on-surface">
                    <th className="p-2">Size</th>
                    <th className="p-2">Ngực (cm)</th>
                    <th className="p-2">Eo (cm)</th>
                    <th className="p-2">Mông (cm)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container font-label-numeric">
                  <tr><td className="p-2 font-bold">XS</td><td className="p-2">80 - 82</td><td className="p-2">60 - 62</td><td className="p-2">86 - 88</td></tr>
                  <tr><td className="p-2 font-bold">S</td><td className="p-2">84 - 86</td><td className="p-2">64 - 66</td><td className="p-2">90 - 92</td></tr>
                  <tr><td className="p-2 font-bold">M</td><td className="p-2">88 - 90</td><td className="p-2">68 - 70</td><td className="p-2">94 - 96</td></tr>
                  <tr><td className="p-2 font-bold">L</td><td className="p-2">92 - 94</td><td className="p-2">72 - 74</td><td className="p-2">98 - 100</td></tr>
                  <tr><td className="p-2 font-bold">XL</td><td className="p-2">96 - 98</td><td className="p-2">76 - 78</td><td className="p-2">102 - 104</td></tr>
                </tbody>
              </table>
            </div>
            <p className="text-[12px] text-outline">
              * Nếu số đo của quý khách nằm ở khoảng giữa hai size, chuyên viên may đo Atelier khuyên chọn size lớn hơn để giữ trọn sự phóng khoáng của phom dáng.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetailPage;
