import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import formatCurrency from '../utils/formatCurrency';
import toast from 'react-hot-toast';

const Checkout = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shippingAddress, setShippingAddress] = useState('');
  const [addressError, setAddressError] = useState('');

  const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  // Ambil data cart
  useEffect(() => {
    const fetchCart = async () => {
      try {
        const response = await axiosInstance.get('/cart');
        const { items, total } = response.data.data;

        if (items.length === 0) {
          toast.error('Keranjang kosong.');
          navigate('/cart', { replace: true });
          return;
        }

        setCartItems(items);
        setCartTotal(total);
      } catch {
        toast.error('Gagal memuat data keranjang.');
        navigate('/cart', { replace: true });
      } finally {
        setIsLoading(false);
      }
    };
    fetchCart();
  }, [navigate]);

  // Submit checkout
  const handleCheckout = async (e) => {
    e.preventDefault();

    if (shippingAddress.trim().length < 10) {
      setAddressError('Alamat pengiriman minimal 10 karakter.');
      return;
    }
    setAddressError('');

    setIsSubmitting(true);
    try {
      const response = await axiosInstance.post('/orders/checkout', {
        shipping_address: shippingAddress.trim(),
      });

      const { order } = response.data.data;

      toast.success(`Checkout berhasil! Order #${order.id} 🎉`);

      // Beritahu navbar untuk update cart count
      window.dispatchEvent(new Event('cart:updated'));

      // Redirect ke order detail
      navigate(`/orders/${order.id}`, { replace: true });
    } catch (error) {
      const message = error.response?.data?.message || 'Checkout gagal.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Checkout</h1>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Form Alamat */}
        <div className="lg:col-span-3">
          <div className="card">
            <h2 className="text-lg font-bold text-gray-900 mb-4">📍 Alamat Pengiriman</h2>
            <form onSubmit={handleCheckout} noValidate>
              <textarea
                value={shippingAddress}
                onChange={(e) => {
                  setShippingAddress(e.target.value);
                  if (addressError) setAddressError('');
                }}
                placeholder="Masukkan alamat lengkap: nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota, kode pos..."
                rows="4"
                className={`input-field ${addressError ? 'input-error' : ''}`}
                disabled={isSubmitting}
              />
              {addressError && <p className="text-red-500 text-sm mt-1">{addressError}</p>}

              <button type="submit" className="btn-primary w-full mt-4" disabled={isSubmitting}>
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Memproses Pesanan...
                  </span>
                ) : `Bayar ${formatCurrency(cartTotal)}`}
              </button>
            </form>
          </div>
        </div>

        {/* Ringkasan Order */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-lg font-bold text-gray-900 mb-4">🛒 Ringkasan Pesanan</h2>

            <div className="space-y-3 max-h-80 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="w-14 h-14 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    {item.product_image_url ? (
                      <img src={`${API_URL}${item.product_image_url}`} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-lg">📱</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{item.product_name}</p>
                    <p className="text-xs text-gray-500">{item.quantity}x {formatCurrency(item.product_price)}</p>
                  </div>
                  <p className="text-sm font-medium text-gray-900 flex-shrink-0">
                    {formatCurrency(item.quantity * parseFloat(item.product_price))}
                  </p>
                </div>
              ))}
            </div>

            <hr className="my-4 border-gray-200" />

            <div className="flex justify-between">
              <span className="font-bold text-gray-900">Total</span>
              <span className="text-xl font-bold text-blue-600">{formatCurrency(cartTotal)}</span>
            </div>

            <Link to="/cart" className="block text-center text-sm text-blue-600 hover:text-blue-700 mt-3">
              ← Kembali ke Keranjang
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;