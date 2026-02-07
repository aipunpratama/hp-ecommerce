import { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axiosInstance';
import useAuth from './useAuth';

const useCart = () => {
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch cart dari API
  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      setCartTotal(0);
      setCartCount(0);
      return;
    }

    setIsLoading(true);
    try {
      const response = await axiosInstance.get('/cart');
      const { items, total, item_count } = response.data.data;
      setCartItems(items);
      setCartTotal(total);
      setCartCount(item_count);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  // Fetch cart saat login status berubah
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Tambah ke keranjang
  const addToCart = async (productId, quantity = 1) => {
    const response = await axiosInstance.post('/cart', {
      product_id: productId,
      quantity,
    });
    const { items, total, item_count } = response.data.data;
    setCartItems(items);
    setCartTotal(total);
    setCartCount(item_count);
    return response.data;
  };

  // Update quantity
  const updateQuantity = async (cartItemId, quantity) => {
    const response = await axiosInstance.put(`/cart/${cartItemId}`, { quantity });
    const { items, total, item_count } = response.data.data;
    setCartItems(items);
    setCartTotal(total);
    setCartCount(item_count);
    return response.data;
  };

  // Hapus item
  const removeItem = async (cartItemId) => {
    const response = await axiosInstance.delete(`/cart/${cartItemId}`);
    const { items, total, item_count } = response.data.data;
    setCartItems(items);
    setCartTotal(total);
    setCartCount(item_count);
    return response.data;
  };

  // Kosongkan keranjang
  const clearCart = async () => {
    const response = await axiosInstance.delete('/cart/clear');
    setCartItems([]);
    setCartTotal(0);
    setCartCount(0);
    return response.data;
  };

  return {
    cartItems,
    cartTotal,
    cartCount,
    isLoading,
    fetchCart,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
  };
};

export default useCart;