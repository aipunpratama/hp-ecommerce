import { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';

const ProductFilter = ({ filters, onFilterChange }) => {
  const [brands, setBrands] = useState([]);
  const [searchInput, setSearchInput] = useState(filters.search || '');

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await axiosInstance.get('/products/brands');
        setBrands(response.data.data.brands);
      } catch (error) {
        console.error('Failed to fetch brands:', error);
      }
    };
    fetchBrands();
  }, []);

  const handleChange = (field, value) => {
    onFilterChange({ ...filters, [field]: value, page: 1 });
  };

  // FIX #1: Harga tidak boleh minus
  const handlePriceChange = (field, value) => {
    const numValue = value === '' ? '' : Math.max(0, Number(value));
    onFilterChange({ ...filters, [field]: numValue === 0 && value === '' ? '' : numValue, page: 1 });
  };

  // FIX #2: Search hanya saat tekan Enter
  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      onFilterChange({ ...filters, search: searchInput, page: 1 });
    }
  };

  const handleSearchClick = () => {
    onFilterChange({ ...filters, search: searchInput, page: 1 });
  };

  const handleReset = () => {
    onFilterChange({
      search: '',
      brand: '',
      min_price: '',
      max_price: '',
      sort_by: 'created_at',
      sort_order: 'desc',
      page: 1,
    });
  };

  return (
    <div className="card mb-6">
      <div className="flex flex-wrap gap-4">

        {/* Search — ENTER to search */}
        <div className="flex-1 min-w-50">
          <label className="label">Cari Produk</label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ketik nama HP lalu tekan Enter..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              className="input-field flex-1"
            />
            <button onClick={handleSearchClick} className="btn-primary py-2! px-4!">
              🔍
            </button>
          </div>
        </div>

        {/* Brand */}
        <div className="w-full sm:w-auto min-w-37.5">
          <label className="label">Brand</label>
          <select value={filters.brand} onChange={(e) => handleChange('brand', e.target.value)}
            className="input-field cursor-pointer">
            <option value="">Semua Brand</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>{brand}</option>
            ))}
          </select>
        </div>

        {/* Min Price — TIDAK BISA MINUS */}
        <div className="w-full sm:w-auto min-w-35">
          <label className="label">Harga Min</label>
          <input
            type="number"
            placeholder="0"
            min="0"
            value={filters.min_price}
            onChange={(e) => handlePriceChange('min_price', e.target.value)}
            onBlur={(e) => { if (Number(e.target.value) < 0) handlePriceChange('min_price', '0'); }}
            className="input-field"
          />
        </div>

        {/* Max Price — TIDAK BISA MINUS */}
        <div className="w-full sm:w-auto min-w-35">
          <label className="label">Harga Max</label>
          <input
            type="number"
            placeholder="50000000"
            min="0"
            value={filters.max_price}
            onChange={(e) => handlePriceChange('max_price', e.target.value)}
            onBlur={(e) => { if (Number(e.target.value) < 0) handlePriceChange('max_price', '0'); }}
            className="input-field"
          />
        </div>

        {/* Sort */}
        <div className="w-full sm:w-auto min-w-40">
          <label className="label">Urutkan</label>
          <select
            value={`${filters.sort_by}-${filters.sort_order}`}
            onChange={(e) => {
              const [sort_by, sort_order] = e.target.value.split('-');
              onFilterChange({ ...filters, sort_by, sort_order, page: 1 });
            }}
            className="input-field cursor-pointer"
          >
            <option value="created_at-desc">Terbaru</option>
            <option value="created_at-asc">Terlama</option>
            <option value="price-asc">Harga Terendah</option>
            <option value="price-desc">Harga Tertinggi</option>
            <option value="name-asc">Nama A-Z</option>
            <option value="name-desc">Nama Z-A</option>
          </select>
        </div>

        {/* Reset */}
        <div className="flex items-end">
          <button onClick={handleReset} className="btn-secondary py-2.5!">Reset</button>
        </div>
      </div>
    </div>
  );
};

export default ProductFilter;