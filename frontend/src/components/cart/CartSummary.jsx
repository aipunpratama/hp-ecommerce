import { Link } from 'react-router-dom';
import formatCurrency from '../../utils/formatCurrency';

const CartSummary = ({ total, itemCount, onClearCart, isClearingCart }) => {
  return (
    <div className="card sticky top-20">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Ringkasan Belanja</h3>

      <div className="space-y-3 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Total Item</span>
          <span className="text-gray-900 font-medium">{itemCount} produk</span>
        </div>
        <hr className="border-gray-200" />
        <div className="flex justify-between">
          <span className="font-medium text-gray-900">Total Harga</span>
          <span className="text-xl font-bold text-blue-600">{formatCurrency(total)}</span>
        </div>
      </div>

      <Link to="/checkout" className="btn-primary w-full text-center block mb-3">
        Checkout
      </Link>

      <button
        onClick={onClearCart}
        disabled={isClearingCart}
        className="btn-secondary w-full text-sm"
      >
        {isClearingCart ? 'Mengosongkan...' : 'Kosongkan Keranjang'}
      </button>
    </div>
  );
};

export default CartSummary;