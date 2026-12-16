import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], subtotal: 0, totalItems: 0 });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [coupon, setCoupon] = useState(null);

  // Tải giỏ hàng khi khởi tạo hoặc khi trạng thái đăng nhập thay đổi
  const fetchCart = async () => {
    try {
      setLoading(true);
      const res = await api.get('/cart');
      if (res.success && res.cart) {
        setCart(res.cart);
      }
    } catch (err) {
      console.warn('Could not load cart from API:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const addToCart = async ({ product, variant, quantity = 1 }) => {
    try {
      setLoading(true);
      const res = await api.post('/cart/add', {
        productId: product._id,
        sku: variant.sku,
        colorName: variant.colorName,
        size: variant.size,
        quantity
      });

      await fetchCart();
      setIsCartOpen(true);
      return { success: true, message: res.message };
    } catch (err) {
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (sku, quantity) => {
    try {
      setLoading(true);
      await api.put('/cart/update', { sku, quantity });
      await fetchCart();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (sku) => {
    try {
      setLoading(true);
      await api.delete(`/cart/item/${sku}`);
      await fetchCart();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    try {
      setLoading(true);
      await api.delete('/cart/clear');
      setCart({ items: [], subtotal: 0, totalItems: 0 });
      setCoupon(null);
    } catch (err) {
      console.warn('Clear cart failed:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const applyCoupon = async (code) => {
    try {
      const res = await api.post('/coupons/validate', {
        code,
        subtotal: cart.subtotal
      });
      if (res.success && res.coupon) {
        setCoupon(res.coupon);
        return { success: true, message: res.message, coupon: res.coupon };
      }
      return { success: false, message: 'Mã không hợp lệ' };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
  };

  // Tính toán giá trị đơn hàng
  const subtotal = cart.subtotal || 0;
  const shippingFee = subtotal >= 2000000 || subtotal === 0 ? 0 : 35000;
  const discountAmount = coupon ? coupon.discountAmount || 0 : 0;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartOpen,
        openCart,
        closeCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        loading,
        coupon,
        applyCoupon,
        removeCoupon,
        subtotal,
        shippingFee,
        discountAmount,
        totalAmount,
        fetchCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
