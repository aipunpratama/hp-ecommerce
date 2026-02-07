import { useState } from 'react';
import { Link } from 'react-router-dom';
import useCart from '../hooks/useCart';
import CartItem from '../components/cart/CartItem';
import CartSummary from '../components/cart/CartSummary';
import ConfirmModal from '../components/common/ConfirmModal';
import toast from 'react-hot-toast';

const Cart = () => {
  const { cartItems, cartTotal, cartCount, isLoading, updateQuantity, removeItem, clearCart } = useCart();
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleUpdateQuantity = async (cartItemId, quantity) => {
    try {
      await updateQuantity(cartItemId, quantity);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal update keranjang.');
    }
  };

  const handleRemove = async (cartItemId) => {
    try {
      await removeItem(cartItemId);
      toast.success('Item dihapus dari keranjang.');
      window.dispatchEvent(new Event('cart:updated'));
    } catch  {
      toast.error('Gagal menghapus item.');
    }
  };

  const handleClearCart = async () => {
    try {
      await clearCart();
      toast.success('Keranjang berhasil dikosongkan.');
      window.dispatchEvent(new Event('cart:updated'));
    } catch {
      toast.error('Gagal mengosongkan keranjang.');
    }
    setShowClearConfirm(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <span className="text-6xl block mb-4">🛒</span>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Keranjang Kosong</h1>
        <p className="text-gray-500 mb-6">Belum ada produk di keranjang kamu.</p>
        <Link to="/" className="btn-primary">Mulai Belanja</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Keranjang Belanja 🛒</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {cartItems.map((item) => (
            <CartItem key={item.id} item={item} onUpdateQuantity={handleUpdateQuantity} onRemove={handleRemove} />
          ))}
        </div>
        <div>
          <CartSummary total={cartTotal} itemCount={cartCount}
            onClearCart={() => setShowClearConfirm(true)} isClearingCart={false} />
        </div>
      </div>

      {/* FIX #6: Modal konfirmasi modern */}
      <ConfirmModal
        isOpen={showClearConfirm}
        title="Kosongkan Keranjang?"
        message="Semua produk di keranjang kamu akan dihapus. Tindakan ini tidak bisa dibatalkan."
        confirmText="Ya, Kosongkan"
        variant="danger"
        onConfirm={handleClearCart}
        onCancel={() => setShowClearConfirm(false)}
      />
    </div>
  );
};

export default Cart;