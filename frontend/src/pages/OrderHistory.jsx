import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import formatCurrency from '../utils/formatCurrency';
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '../utils/constants';
import ConfirmModal from '../components/common/ConfirmModal';
import toast from 'react-hot-toast';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [orderToDelete, setOrderToDelete] = useState(null);

  const fetchOrders = async () => {
    try {
      const response = await axiosInstance.get('/orders');
      setOrders(response.data.data.orders);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  // FIX #3: Soft delete order
  const handleDeleteOrder = async () => {
    try {
      await axiosInstance.delete(`/orders/${orderToDelete.id}/hide`);
      toast.success('Pesanan dihapus dari daftar.');
      setOrders((prev) => prev.filter((o) => o.id !== orderToDelete.id));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal menghapus pesanan.');
    }
    setOrderToDelete(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <span className="text-6xl block mb-4">📋</span>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Belum Ada Pesanan</h1>
        <p className="text-gray-500 mb-6">Kamu belum pernah melakukan pemesanan.</p>
        <Link to="/" className="btn-primary">Mulai Belanja</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Pesanan Saya</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="card">
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              <Link to={`/orders/${order.id}`} className="flex-1 hover:opacity-80">
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-bold text-gray-900">Order #{order.id}</span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${ORDER_STATUS_COLORS[order.status] || 'bg-gray-100'}`}>
                    {ORDER_STATUS_LABELS[order.status] || order.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500">
                  {new Date(order.created_at).toLocaleDateString('id-ID', {
                    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
                  })}
                </p>
                {order.tracking_number && (
                  <p className="text-sm text-gray-600 mt-1">📦 Resi: {order.tracking_number}</p>
                )}
              </Link>

              <div className="text-right flex flex-col items-end gap-2">
                <p className="text-lg font-bold text-blue-600">{formatCurrency(order.total_amount)}</p>
                <div className="flex gap-2">
                  <Link to={`/orders/${order.id}`} className="text-sm text-blue-500 hover:text-blue-700">Detail →</Link>
                  {/* FIX #3: Tombol hapus hanya untuk order selesai/batal */}
                  {(order.status === 'delivered' || order.status === 'cancelled') && (
                    <button
                      onClick={(e) => { e.preventDefault(); setOrderToDelete(order); }}
                      className="text-sm text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal konfirmasi hapus */}
      <ConfirmModal
        isOpen={!!orderToDelete}
        title="Hapus Pesanan?"
        message={`Pesanan #${orderToDelete?.id} akan dihapus dari daftar kamu. Data tetap tersimpan di sistem.`}
        confirmText="Ya, Hapus"
        variant="warning"
        onConfirm={handleDeleteOrder}
        onCancel={() => setOrderToDelete(null)}
      />
    </div>
  );
};

export default OrderHistory;