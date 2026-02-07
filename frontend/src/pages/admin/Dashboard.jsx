import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import useAuth from '../../hooks/useAuth';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalCustomers: 0,
    ordersByStatus: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  // FIX #1: Fetch stats real dari API
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axiosInstance.get('/orders/admin/stats');
        setStats(response.data.data);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Format ordersByStatus ke object
  const statusCounts = {};
  stats.ordersByStatus.forEach((item) => {
    statusCounts[item.status] = item.count;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Selamat datang, {user?.name}</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* FIX #1: Stats cards — data real dari API */}
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { label: 'Total Produk', value: stats.totalProducts, icon: '📦', color: 'bg-blue-50 text-blue-700' },
              { label: 'Total Pesanan', value: stats.totalOrders, icon: '📋', color: 'bg-green-50 text-green-700' },
              { label: 'Total Customer', value: stats.totalCustomers, icon: '👥', color: 'bg-purple-50 text-purple-700' },
            ].map((stat) => (
              <div key={stat.label} className="card">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${stat.color}`}>{stat.icon}</div>
                  <div>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order status breakdown */}
          {stats.ordersByStatus.length > 0 && (
            <div className="card mt-6">
              <h3 className="font-semibold text-gray-900 mb-4">Status Pesanan</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  { key: 'pending', label: 'Menunggu', color: 'bg-yellow-50 text-yellow-700' },
                  { key: 'processing', label: 'Diproses', color: 'bg-blue-50 text-blue-700' },
                  { key: 'shipped', label: 'Dikirim', color: 'bg-purple-50 text-purple-700' },
                  { key: 'delivered', label: 'Selesai', color: 'bg-green-50 text-green-700' },
                  { key: 'cancelled', label: 'Dibatalkan', color: 'bg-red-50 text-red-700' },
                ].map((s) => (
                  <div key={s.key} className={`rounded-lg p-3 ${s.color}`}>
                    <p className="text-xs opacity-75">{s.label}</p>
                    <p className="text-xl font-bold">{statusCounts[s.key] || 0}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FIX #2: Quick Links — Kelola Pesanan sudah aktif */}
          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <Link to="/admin/products" className="card hover:shadow-md transition-shadow group">
              <div className="flex items-center gap-4">
                <span className="text-3xl">📦</span>
                <div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-blue-600">Kelola Produk</h3>
                  <p className="text-sm text-gray-500">Tambah, edit, atau hapus produk HP</p>
                </div>
              </div>
            </Link>
            <Link to="/admin/orders" className="card hover:shadow-md transition-shadow group">
              <div className="flex items-center gap-4">
                <span className="text-3xl">📋</span>
                <div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-blue-600">Kelola Pesanan</h3>
                  <p className="text-sm text-gray-500">Update status dan input nomor resi</p>
                </div>
              </div>
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;