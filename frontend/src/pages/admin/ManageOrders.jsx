import { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import formatCurrency from '../../utils/formatCurrency';
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '../../utils/constants';
import ConfirmModal from '../../components/common/ConfirmModal';
import toast from 'react-hot-toast';

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const params = filterStatus ? `?status=${filterStatus}&limit=50` : '?limit=50';
      const response = await axiosInstance.get(`/orders/admin/all${params}`);
      setOrders(response.data.data.orders);
    } catch  {
      toast.error('Gagal memuat pesanan.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [filterStatus]);

  const getNextStatuses = (currentStatus) => {
    const transitions = {
      pending: ['processing', 'cancelled'],
      processing: ['shipped', 'cancelled'],
      shipped: ['delivered'],
      delivered: [],
      cancelled: [],
    };
    return transitions[currentStatus] || [];
  };

  const handleOpenUpdate = (order) => {
    setSelectedOrder(order);
    setNewStatus('');
    setTrackingNumber(order.tracking_number || '');
  };

  const handleUpdateStatus = async () => {
    if (!newStatus) {
      toast.error('Pilih status baru.');
      return;
    }

    if (newStatus === 'shipped' && !trackingNumber.trim()) {
      toast.error('Nomor resi wajib diisi untuk status "Dikirim".');
      return;
    }

    setIsUpdating(true);
    try {
      await axiosInstance.patch(`/orders/${selectedOrder.id}/status`, {
        status: newStatus,
        tracking_number: trackingNumber.trim() || null,
      });

      toast.success(`Order #${selectedOrder.id} berhasil diupdate! ✅`);
      setSelectedOrder(null);
      fetchOrders();
    } catch (error) {
      const message = error.response?.data?.message || 'Gagal update status.';
      toast.error(message);
    } finally {
      setIsUpdating(false);
    }
  };

  // FIX Admin #3: Soft delete order (admin)
  const handleDeleteOrder = async () => {
    try {
      await axiosInstance.delete(`/orders/${orderToDelete.id}/hide-admin`);
      toast.success(`Order #${orderToDelete.id} dihapus dari daftar.`);
      setOrders((prev) => prev.filter((o) => o.id !== orderToDelete.id));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal menghapus pesanan.');
    }
    setOrderToDelete(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Kelola Pesanan</h1>
          <p className="text-gray-500 mt-1">{orders.length} pesanan</p>
        </div>

        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          className="input-field w-auto cursor-pointer">
          <option value="">Semua Status</option>
          {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      {/* Modal Update Status */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Update Order #{selectedOrder.id}</h2>

            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-1">Status Saat Ini:</p>
              <span className={`text-sm px-3 py-1 rounded-full font-medium ${ORDER_STATUS_COLORS[selectedOrder.status]}`}>
                {ORDER_STATUS_LABELS[selectedOrder.status]}
              </span>
            </div>

            <div className="mb-4">
              <label className="label">Status Baru</label>
              <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}
                className="input-field cursor-pointer">
                <option value="">-- Pilih Status --</option>
                {getNextStatuses(selectedOrder.status).map((s) => (
                  <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
                ))}
              </select>
            </div>

            {(newStatus === 'shipped' || selectedOrder.status === 'shipped') && (
              <div className="mb-4">
                <label className="label">Nomor Resi</label>
                <input type="text" value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="JNE1234567890" className="input-field" />
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={handleUpdateStatus} disabled={isUpdating} className="btn-primary flex-1">
                {isUpdating ? 'Mengupdate...' : 'Update Status'}
              </button>
              <button onClick={() => setSelectedOrder(null)} className="btn-secondary">Batal</button>
            </div>
          </div>
        </div>
      )}

      {/* Tabel Order */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <span className="text-6xl block mb-4">📋</span>
          <h2 className="text-xl font-semibold text-gray-900">Belum ada pesanan</h2>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full bg-white rounded-xl shadow-sm border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Order</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Customer</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-gray-500">Total</th>
                <th className="text-center px-4 py-3 text-sm font-medium text-gray-500">Status</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Resi</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Tanggal</th>
                <th className="text-center px-4 py-3 text-sm font-medium text-gray-500">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">#{order.id}</td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-gray-900">{order.user_name}</p>
                    <p className="text-xs text-gray-500">{order.user_email}</p>
                  </td>
                  <td className="px-4 py-3 text-right font-medium">{formatCurrency(order.total_amount)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{order.tracking_number || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center gap-2">
                      {getNextStatuses(order.status).length > 0 ? (
                        <button onClick={() => handleOpenUpdate(order)}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium cursor-pointer">
                          Update
                        </button>
                      ) : null}
                      {/* FIX Admin #3: Tombol hapus untuk order selesai/batal */}
                      {(order.status === 'delivered' || order.status === 'cancelled') && (
                        <button onClick={() => setOrderToDelete(order)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium cursor-pointer">
                          Hapus
                        </button>
                      )}
                      {getNextStatuses(order.status).length === 0 &&
                        order.status !== 'delivered' && order.status !== 'cancelled' && (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* FIX Admin #3: Modal konfirmasi hapus order — MODERN */}
      <ConfirmModal
        isOpen={!!orderToDelete}
        title="Hapus Pesanan?"
        message={`Order #${orderToDelete?.id} akan dihapus dari daftar. Data tetap tersimpan di database untuk keperluan pembukuan.`}
        confirmText="Ya, Hapus"
        variant="warning"
        onConfirm={handleDeleteOrder}
        onCancel={() => setOrderToDelete(null)}
      />
    </div>
  );
};

export default ManageOrders;