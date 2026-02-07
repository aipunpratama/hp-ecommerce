import { useState } from 'react';
import { Link } from 'react-router-dom';
import formatCurrency from '../../utils/formatCurrency';

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  const handleQuantityChange = async (newQuantity) => {
    if (newQuantity < 1 || newQuantity > item.product_stock) return;
    setIsUpdating(true);
    try {
      await onUpdateQuantity(item.id, newQuantity);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemove = async () => {
    setIsUpdating(true);
    try {
      await onRemove(item.id);
    } finally {
      setIsUpdating(false);
    }
  };

  const subtotal = item.quantity * parseFloat(item.product_price);

  return (
    <div className={`card mb-4 ${isUpdating ? 'opacity-50' : ''}`}>
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Gambar */}
        <Link to={`/products/${item.product_id}`} className="w-full sm:w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
          {item.product_image_url ? (
            <img src={`${API_URL}${item.product_image_url}`} alt={item.product_name}
              className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl">📱</div>
          )}
        </Link>

        {/* Info */}
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <div>
              <Link to={`/products/${item.product_id}`}
                className="font-semibold text-gray-900 hover:text-blue-600">
                {item.product_name}
              </Link>
              <p className="text-sm text-gray-500 mt-1">{item.product_brand} · {item.product_ram} · {item.product_storage}</p>
              <p className="text-sm text-blue-600 font-medium mt-1">{formatCurrency(item.product_price)}</p>
            </div>

            {/* Hapus */}
            <button onClick={handleRemove} disabled={isUpdating}
              className="text-red-500 hover:text-red-700 text-sm font-medium cursor-pointer">
              Hapus
            </button>
          </div>

          {/* Quantity & Subtotal */}
          <div className="flex justify-between items-center mt-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleQuantityChange(item.quantity - 1)}
                disabled={isUpdating || item.quantity <= 1}
                className="w-8 h-8 rounded-lg border border-gray-300 flex items-center justify-center
                         hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                −
              </button>
              <span className="w-10 text-center font-medium">{item.quantity}</span>
              <button
                onClick={() => handleQuantityChange(item.quantity + 1)}
                disabled={isUpdating || item.quantity >= item.product_stock}
                className="w-8 h-8 rounded-lg border border-gray-300 flex items-center justify-center
                         hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                +
              </button>
              <span className="text-xs text-gray-400 ml-2">Stok: {item.product_stock}</span>
            </div>

            <p className="font-bold text-gray-900">{formatCurrency(subtotal)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;