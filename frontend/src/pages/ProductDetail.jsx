import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import useAuth from '../hooks/useAuth';
import formatCurrency from '../utils/formatCurrency';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);

  const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  useEffect(() => {
    const fetchProduct = async () => {
      setIsLoading(true);
      try {
        const response = await axiosInstance.get(`/products/${id}`);
        setProduct(response.data.data.product);
      } catch (error) {
        if (error.response?.status === 404) {
          toast.error('Produk tidak ditemukan.');
          navigate('/', { replace: true });
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Silakan login terlebih dahulu.');
      navigate('/login');
      return;
    }

    setIsAddingToCart(true);
    try {
      await axiosInstance.post('/cart', { product_id: product.id, quantity: 1 });
      toast.success(`${product.name} ditambahkan ke keranjang! 🛒`);
      window.dispatchEvent(new Event('cart:updated'));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal menambahkan ke keranjang.');
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      toast.error('Silakan login terlebih dahulu.');
      navigate('/login');
      return;
    }

    setIsBuyingNow(true);
    try {
      await axiosInstance.post('/cart', { product_id: product.id, quantity: 1 });
      window.dispatchEvent(new Event('cart:updated'));
      navigate('/checkout');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal memproses pembelian.');
    } finally {
      setIsBuyingNow(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="mb-6 text-sm">
        <Link to="/" className="text-blue-600 hover:text-blue-700">Produk</Link>
        <span className="text-gray-400 mx-2">/</span>
        <span className="text-gray-500">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Gambar — object-contain agar full terlihat */}
        <div className="card">
          <div className="w-full h-80 md:h-96 bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center">
            {product.image_url ? (
              <img src={`${API_URL}${product.image_url}`} alt={product.name}
                className="max-w-full max-h-full object-contain" />
            ) : (
              <span className="text-8xl text-gray-400">📱</span>
            )}
          </div>
        </div>

        <div>
          <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
            {product.brand}
          </span>
          <h1 className="text-3xl font-bold text-gray-900 mt-3">{product.name}</h1>
          <p className="text-3xl font-bold text-blue-600 mt-4">{formatCurrency(product.price)}</p>

          <div className="mt-6 space-y-3">
            <h3 className="font-semibold text-gray-900">Spesifikasi</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'RAM', value: product.ram },
                { label: 'Storage', value: product.storage },
                { label: 'Brand', value: product.brand },
                { label: 'Stok', value: product.stock > 0 ? `${product.stock} unit` : 'Habis' },
              ].map((spec) => (
                <div key={spec.label} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">{spec.label}</p>
                  <p className="font-medium text-gray-900">{spec.value}</p>
                </div>
              ))}
            </div>
          </div>

          {product.description && (
            <div className="mt-6">
              <h3 className="font-semibold text-gray-900 mb-2">Deskripsi</h3>
              <p className="text-gray-600 leading-relaxed">{product.description}</p>
            </div>
          )}

          {/* Tombol Aksi — Tampilkan berdasarkan role */}
          <div className="mt-8 space-y-3">

            {/* Admin: hanya bisa lihat, tidak bisa beli */}
            {isAdmin ? (
              <div className="p-4 bg-orange-50 rounded-lg border border-orange-200 text-center">
                <p className="text-orange-700 text-sm font-medium">
                  ⚙️ Anda login sebagai Admin. Fitur pembelian hanya untuk Customer.
                </p>
                <Link to="/admin/products" className="text-sm text-orange-600 hover:text-orange-800 mt-2 inline-block font-medium">
                  → Kelola Produk
                </Link>
              </div>
            ) : product.stock > 0 ? (
              <>
                {/* Customer: Beli Langsung */}
                <button onClick={handleBuyNow} disabled={isBuyingNow}
                  className="w-full font-semibold py-3 px-6 rounded-lg transition-all duration-200
                           bg-green-600 hover:bg-green-700 text-white
                           focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2
                           disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
                  {isBuyingNow ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Memproses...
                    </span>
                  ) : '⚡ Beli Langsung'}
                </button>

                {/* Customer: Tambah ke Keranjang */}
                <button onClick={handleAddToCart} disabled={isAddingToCart}
                  className="btn-secondary w-full">
                  {isAddingToCart ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
                      Menambahkan...
                    </span>
                  ) : '🛒 Tambah ke Keranjang'}
                </button>
              </>
            ) : (
              <button disabled className="btn-primary w-full opacity-50 cursor-not-allowed">
                Stok Habis
              </button>
            )}

            <Link to="/" className="btn-secondary w-full text-center block">
              ← Kembali ke Katalog
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;