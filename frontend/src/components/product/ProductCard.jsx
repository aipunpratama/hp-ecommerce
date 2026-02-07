import { Link } from 'react-router-dom';
import formatCurrency from '../../utils/formatCurrency';

const ProductCard = ({ product }) => {
  const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  return (
    <Link to={`/products/${product.id}`} className="card hover:shadow-md transition-shadow group">
      {/* FIX #5: object-contain agar gambar full terlihat, tidak terpotong */}
      <div className="w-full h-48 bg-gray-50 rounded-lg mb-4 overflow-hidden flex items-center justify-center">
        {product.image_url ? (
          <img
            src={`${API_URL}${product.image_url}`}
            alt={product.name}
            className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <span className="text-5xl text-gray-400">📱</span>
        )}
      </div>

      <div>
        <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
          {product.brand}
        </span>
        <h3 className="text-lg font-semibold text-gray-900 mt-2 group-hover:text-blue-600 transition-colors">
          {product.name}
        </h3>

        <div className="flex gap-2 mt-2">
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">{product.ram} RAM</span>
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">{product.storage}</span>
        </div>

        <div className="flex justify-between items-center mt-4">
          <p className="text-lg font-bold text-blue-600">{formatCurrency(product.price)}</p>
          {product.stock > 0 ? (
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">Stok: {product.stock}</span>
          ) : (
            <span className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full">Habis</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;