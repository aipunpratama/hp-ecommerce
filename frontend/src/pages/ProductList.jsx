import { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axiosInstance';
import ProductCard from '../components/product/ProductCard';
import ProductFilter from '../components/product/ProductFilter';
import Pagination from '../components/product/Pagination';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    brand: '',
    min_price: '',
    max_price: '',
    sort_by: 'created_at',
    sort_order: 'desc',
    page: 1,
  });

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.brand) params.brand = filters.brand;
      if (filters.min_price !== '') params.min_price = filters.min_price;
      if (filters.max_price !== '') params.max_price = filters.max_price;
      params.sort_by = filters.sort_by;
      params.sort_order = filters.sort_order;
      params.page = filters.page;
      params.limit = 12;

      const response = await axiosInstance.get('/products', { params });
      setProducts(response.data.data.products);
      setPagination(response.data.data.pagination);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  // Fetch saat filter berubah (TANPA debounce — search hanya trigger saat Enter)
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handlePageChange = (newPage) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Katalog Smartphone</h1>
        <p className="text-gray-500 mt-1">Temukan HP impianmu</p>
      </div>

      <ProductFilter filters={filters} onFilterChange={handleFilterChange} />

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-500">Memuat produk...</p>
          </div>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <span className="text-6xl block mb-4">📱</span>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Produk tidak ditemukan</h2>
          <p className="text-gray-500">Coba ubah filter atau kata pencarian kamu.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={handlePageChange} />
        </>
      )}
    </div>
  );
};

export default ProductList;