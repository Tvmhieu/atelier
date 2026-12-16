import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [isHovered, setIsHovered] = useState(false);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [isAdding, setIsAdding] = useState(false);

  if (!product) return null;

  const currentVariant = product.variants && product.variants.length > 0
    ? product.variants[selectedVariantIndex]
    : null;

  // Ảnh chính và ảnh phụ hiển thị khi rê chuột
  const primaryImage = (product.images && product.images[0]?.url) || 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800';
  const secondaryImage = (product.images && product.images[1]?.url) || primaryImage;

  const isOutOfStock = product.variants && product.variants.every(v => v.stock === 0);
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock || !currentVariant) return;

    setIsAdding(true);
    await addToCart({
      product,
      variant: currentVariant,
      quantity: 1
    });
    setIsAdding(false);
  };

  return (
    <div
      className="group relative flex flex-col bg-surface-container-lowest border border-surface-container rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Khung ảnh tỷ lệ cố định 4:5 */}
      <Link
        to={`/product/${product.slug || product._id}`}
        className="relative block w-full aspect-[4/5] overflow-hidden bg-surface-container rounded-t-2xl"
      >
        <img
          src={isHovered ? secondaryImage : primaryImage}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          loading="lazy"
        />

        {/* Nhãn trạng thái đặt ở góc trên bên trái */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {isOutOfStock ? (
            <span className="border border-on-surface/20 bg-surface-container-lowest/90 text-on-surface-variant px-2.5 py-0.5 rounded-full text-[10px] font-label-caps uppercase tracking-wider">
              TẠM HẾT HÀNG
            </span>
          ) : (
            <>
              {product.isNewArrival && (
                <span className="bg-primary text-on-primary px-2.5 py-0.5 rounded-full text-[10px] font-label-caps uppercase tracking-wider">
                  BST MỚI
                </span>
              )}
              {hasDiscount && (
                <span className="bg-[#C5A880] text-primary px-2.5 py-0.5 rounded-full text-[10px] font-label-caps uppercase font-bold tracking-wider">
                  SALE
                </span>
              )}
              {product.isBestSeller && !product.isNewArrival && (
                <span className="bg-surface-container text-on-surface px-2.5 py-0.5 rounded-full text-[10px] font-label-caps uppercase tracking-wider">
                  BÁN CHẠY
                </span>
              )}
            </>
          )}
        </div>

        {/* Chọn nhanh kích cỡ & thêm vào giỏ khi rê chuột */}
        {!isOutOfStock && product.variants && product.variants.length > 0 && (
          <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-all duration-300 z-10 space-y-1.5 translate-y-1 group-hover:translate-y-0">
            {/* Các nút chọn nhanh kích cỡ */}
            <div className="flex items-center justify-center gap-1 bg-surface-container-lowest/95 backdrop-blur-md py-1.5 px-2.5 border border-surface-container rounded-xl shadow-sm">
              <span className="text-[9px] font-label-caps text-outline uppercase mr-1">SIZE:</span>
              {Array.from(new Set(product.variants.map((v) => v.size))).map((size) => {
                const isSelected = currentVariant?.size === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const matchIdx = product.variants.findIndex((v) => v.size === size);
                      if (matchIdx !== -1) setSelectedVariantIndex(matchIdx);
                    }}
                    className={`min-w-[24px] h-[22px] px-1.5 rounded-lg text-[10px] font-label-numeric font-semibold transition-colors flex items-center justify-center ${
                      isSelected
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            {/* Nút thêm nhanh vào giỏ */}
            <button
              onClick={handleQuickAdd}
              disabled={isAdding}
              className="w-full py-2 bg-primary text-on-primary hover:bg-secondary rounded-xl font-label-caps text-[10px] uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 shadow-md"
            >
              <span className="material-symbols-outlined text-[15px]">
                {isAdding ? 'hourglass_top' : 'add_shopping_cart'}
              </span>
              <span>
                {isAdding ? 'Đang thêm...' : `Thêm Giỏ Hàng (${currentVariant?.size || 'M'})`}
              </span>
            </button>
          </div>
        )}
      </Link>

      {/* Khung thông tin sản phẩm */}
      <div className="p-4 flex flex-col flex-1 justify-between space-y-2">
        <div>
          {/* Tên thương hiệu kiểu chữ in hoa màu vàng đồng */}
          <span className="block font-label-caps text-[10px] text-secondary uppercase tracking-widest font-semibold">
            {product.brand || 'ATELIER COUTURE'}
          </span>

          {/* Tên sản phẩm */}
          <Link
            to={`/product/${product.slug || product._id}`}
            className="block font-medium text-on-surface text-body-md hover:text-secondary transition-colors mt-0.5 line-clamp-1"
          >
            {product.name}
          </Link>
        </div>

        {/* Ô chọn màu (hình vuông 20px theo đặc tả Stitch) */}
        {product.variants && product.variants.length > 0 && (
          <div className="flex items-center gap-1.5 py-1">
            {product.variants.slice(0, 4).map((variant, index) => (
              <button
                key={variant.sku}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedVariantIndex(index);
                }}
                className={`w-5 h-5 rounded-none border transition-all ${
                  selectedVariantIndex === index
                    ? 'border-primary ring-1 ring-primary ring-offset-1'
                    : 'border-surface-container-high hover:border-outline'
                }`}
                style={{ backgroundColor: variant.colorHex || '#111111' }}
                title={`${variant.colorName} - Size ${variant.size}`}
              />
            ))}
            {product.variants.length > 4 && (
              <span className="text-[10px] text-on-surface-variant font-label-numeric ml-1">
                +{product.variants.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Giá bán */}
        <div className="flex items-baseline gap-2 pt-1 border-t border-surface-container">
          <span className="font-label-numeric font-bold text-on-surface text-[15px]">
            {formatCurrency(currentVariant ? currentVariant.price : product.price)}
          </span>
          {hasDiscount && (
            <span className="text-[12px] font-label-numeric text-outline line-through">
              {formatCurrency(product.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
