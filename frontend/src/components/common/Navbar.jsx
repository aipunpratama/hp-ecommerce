import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import axiosInstance from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { APP_NAME } from '../../utils/constants';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout, refreshToken } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const fetchCartCount = useCallback(async () => {
    // Admin tidak punya cart
    if (!isAuthenticated || isAdmin) {
      setCartCount(0);
      return;
    }
    try {
      const response = await axiosInstance.get('/cart');
      setCartCount(response.data.data.item_count);
    } catch (error) {
      console.error('Failed to fetch cart count:', error);
    }
  }, [isAuthenticated, isAdmin]);

  useEffect(() => { fetchCartCount(); }, [fetchCartCount]);

  useEffect(() => {
    const handleCartUpdate = () => fetchCartCount();
    window.addEventListener('cart:updated', handleCartUpdate);
    return () => window.removeEventListener('cart:updated', handleCartUpdate);
  }, [fetchCartCount]);

  const handleLogout = async () => {
    try {
      await axiosInstance.post('/auth/logout', { refreshToken });
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      logout();
      setCartCount(0);
      toast.success('Logout berhasil');
      navigate('/login');
      setIsMobileMenuOpen(false);
    }
  };

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          <Link to="/" className="flex items-center gap-2" onClick={closeMobileMenu}>
            <span className="text-2xl">📱</span>
            <span className="text-xl font-bold text-blue-600">{APP_NAME}</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-600 hover:text-blue-600 font-medium">Produk</Link>

            {isAuthenticated ? (
              <>
                {/* Customer only: Keranjang & Pesanan */}
                {!isAdmin && (
                  <>
                    <Link to="/cart" className="text-gray-600 hover:text-blue-600 font-medium relative">
                      🛒 Keranjang
                      {cartCount > 0 && (
                        <span className="absolute -top-2 -right-4 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                          {cartCount}
                        </span>
                      )}
                    </Link>
                    <Link to="/orders" className="text-gray-600 hover:text-blue-600 font-medium">Pesanan</Link>
                  </>
                )}

                {/* Admin only: Dashboard, Produk, Pesanan */}
                {isAdmin && (
                  <div className="flex items-center gap-4">
                    <Link to="/admin/dashboard" className="text-orange-600 hover:text-orange-700 font-medium">⚙️ Dashboard</Link>
                    <Link to="/admin/products" className="text-orange-600 hover:text-orange-700 font-medium">📦 Produk</Link>
                    <Link to="/admin/orders" className="text-orange-600 hover:text-orange-700 font-medium">📋 Pesanan</Link>
                  </div>
                )}

                <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                  <div className="text-sm">
                    <p className="font-medium text-gray-700">{user?.name}</p>
                    <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
                  </div>
                  <button onClick={handleLogout} className="text-sm text-red-500 hover:text-red-700 font-medium cursor-pointer">Logout</button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="btn-secondary !py-2 !px-4 text-sm">Masuk</Link>
                <Link to="/register" className="btn-primary !py-2 !px-4 text-sm">Daftar</Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden p-2 rounded-lg hover:bg-gray-100 cursor-pointer"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMobileMenuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden pb-4 border-t border-gray-100 mt-2 pt-4 space-y-2">
            <Link to="/" onClick={closeMobileMenu} className="block py-2 px-3 rounded-lg text-gray-600 hover:bg-gray-50">Produk</Link>
            {isAuthenticated ? (
              <>
                {/* Customer only */}
                {!isAdmin && (
                  <>
                    <Link to="/cart" onClick={closeMobileMenu} className="block py-2 px-3 rounded-lg text-gray-600 hover:bg-gray-50">
                      🛒 Keranjang {cartCount > 0 && `(${cartCount})`}
                    </Link>
                    <Link to="/orders" onClick={closeMobileMenu} className="block py-2 px-3 rounded-lg text-gray-600 hover:bg-gray-50">Pesanan</Link>
                  </>
                )}

                {/* Admin only */}
                {isAdmin && (
                  <>
                    <Link to="/admin/dashboard" onClick={closeMobileMenu} className="block py-2 px-3 rounded-lg text-orange-600 hover:bg-orange-50">⚙️ Dashboard</Link>
                    <Link to="/admin/products" onClick={closeMobileMenu} className="block py-2 px-3 rounded-lg text-orange-600 hover:bg-orange-50">📦 Kelola Produk</Link>
                    <Link to="/admin/orders" onClick={closeMobileMenu} className="block py-2 px-3 rounded-lg text-orange-600 hover:bg-orange-50">📋 Kelola Pesanan</Link>
                  </>
                )}

                <div className="pt-2 border-t border-gray-100">
                  <p className="px-3 text-sm text-gray-500">Halo, {user?.name}</p>
                  <button onClick={handleLogout} className="w-full text-left py-2 px-3 rounded-lg text-red-500 hover:bg-red-50 mt-1 cursor-pointer">Logout</button>
                </div>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link to="/login" onClick={closeMobileMenu} className="btn-secondary !py-2 flex-1 text-center text-sm">Masuk</Link>
                <Link to="/register" onClick={closeMobileMenu} className="btn-primary !py-2 flex-1 text-center text-sm">Daftar</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;