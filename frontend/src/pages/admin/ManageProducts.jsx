import { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import formatCurrency from '../../utils/formatCurrency';
import ConfirmModal from '../../components/common/ConfirmModal';
import toast from 'react-hot-toast';

const ManageProducts = () => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  const emptyForm = {
    name: '', brand: '', description: '', price: '', stock: '', ram: '', storage: '',
  };
  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.get('/products?limit=50');
      setProducts(response.data.data.products);
    } catch  {
      toast.error('Gagal memuat produk.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const validateForm = () => {
    const e = {};
    if (!formData.name.trim()) e.name = 'Nama wajib diisi.';
    if (!formData.brand.trim()) e.brand = 'Brand wajib diisi.';
    if (!formData.price || parseFloat(formData.price) < 0) e.price = 'Harga tidak valid.';
    if (!formData.stock && formData.stock !== 0) e.stock = 'Stok wajib diisi.';
    if (parseInt(formData.stock, 10) < 0) e.stock = 'Stok tidak boleh negatif.';
    if (!formData.ram.trim()) e.ram = 'RAM wajib diisi.';
    if (!formData.storage.trim()) e.storage = 'Storage wajib diisi.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (ev) => {
    const { name, value } = ev.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleImageChange = (ev) => {
    const file = ev.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Ukuran file maksimal 2MB.');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setFormData(emptyForm);
    setImageFile(null);
    setImagePreview(null);
    setErrors({});
    setShowForm(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      brand: product.brand,
      description: product.description || '',
      price: product.price.toString(),
      stock: product.stock.toString(),
      ram: product.ram,
      storage: product.storage,
    });
    setImageFile(null);
    setImagePreview(product.image_url ? `${API_URL}${product.image_url}` : null);
    setErrors({});
    setShowForm(true);
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const data = new FormData();
      data.append('name', formData.name.trim());
      data.append('brand', formData.brand.trim());
      data.append('description', formData.description.trim());
      data.append('price', parseFloat(formData.price));
      data.append('stock', parseInt(formData.stock, 10));
      data.append('ram', formData.ram.trim());
      data.append('storage', formData.storage.trim());
      if (imageFile) data.append('image', imageFile);

      if (editingProduct) {
        await axiosInstance.put(`/products/${editingProduct.id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Produk berhasil diupdate! ✅');
      } else {
        await axiosInstance.post('/products', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Produk berhasil ditambahkan! ✅');
      }

      setShowForm(false);
      fetchProducts();
    } catch (error) {
      const message = error.response?.data?.message || 'Gagal menyimpan produk.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // FIX Admin #4: Hapus pakai modal modern (bukan window.confirm)
  const handleDelete = async () => {
    try {
      await axiosInstance.delete(`/products/${productToDelete.id}`);
      toast.success('Produk berhasil dihapus.');
      fetchProducts();
    } catch (error) {
      const message = error.response?.data?.message || 'Gagal menghapus produk.';
      toast.error(message);
    }
    setProductToDelete(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Kelola Produk</h1>
          <p className="text-gray-500 mt-1">{products.length} produk terdaftar</p>
        </div>
        <button onClick={handleAdd} className="btn-primary">+ Tambah Produk</button>
      </div>

      {/* FORM MODAL */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-2xl cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="label">Nama Produk</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange}
                    placeholder="iPhone 15 Pro Max" className={`input-field ${errors.name ? 'input-error' : ''}`} />
                  {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="label">Brand</label>
                  <input type="text" name="brand" value={formData.brand} onChange={handleChange}
                    placeholder="Apple" className={`input-field ${errors.brand ? 'input-error' : ''}`} />
                  {errors.brand && <p className="text-red-500 text-sm mt-1">{errors.brand}</p>}
                </div>

                <div>
                  <label className="label">Harga (Rp)</label>
                  <input type="number" name="price" value={formData.price} onChange={handleChange}
                    placeholder="15000000" className={`input-field ${errors.price ? 'input-error' : ''}`} />
                  {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
                </div>

                <div>
                  <label className="label">Stok</label>
                  <input type="number" name="stock" value={formData.stock} onChange={handleChange}
                    placeholder="10" className={`input-field ${errors.stock ? 'input-error' : ''}`} />
                  {errors.stock && <p className="text-red-500 text-sm mt-1">{errors.stock}</p>}
                </div>

                <div>
                  <label className="label">RAM</label>
                  <input type="text" name="ram" value={formData.ram} onChange={handleChange}
                    placeholder="8GB" className={`input-field ${errors.ram ? 'input-error' : ''}`} />
                  {errors.ram && <p className="text-red-500 text-sm mt-1">{errors.ram}</p>}
                </div>

                <div>
                  <label className="label">Storage</label>
                  <input type="text" name="storage" value={formData.storage} onChange={handleChange}
                    placeholder="256GB" className={`input-field ${errors.storage ? 'input-error' : ''}`} />
                  {errors.storage && <p className="text-red-500 text-sm mt-1">{errors.storage}</p>}
                </div>

                <div>
                  <label className="label">Gambar Produk</label>
                  <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4
                             file:rounded-lg file:border-0 file:text-sm file:font-semibold
                             file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 file:cursor-pointer" />
                  <p className="text-xs text-gray-400 mt-1">Max 2MB (JPG, PNG, WebP)</p>
                </div>

                <div className="md:col-span-2">
                  <label className="label">Deskripsi</label>
                  <textarea name="description" value={formData.description} onChange={handleChange}
                    rows="3" placeholder="Deskripsi produk..." className="input-field" />
                </div>

                {imagePreview && (
                  <div className="md:col-span-2">
                    <label className="label">Preview</label>
                    <img src={imagePreview} alt="Preview" className="w-32 h-32 object-contain rounded-lg border bg-gray-50" />
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button type="submit" className="btn-primary flex-1" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Menyimpan...
                    </span>
                  ) : editingProduct ? 'Update Produk' : 'Simpan Produk'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Batal</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TABEL PRODUK */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full bg-white rounded-xl shadow-sm border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Produk</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Brand</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Spek</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-gray-500">Harga</th>
                <th className="text-center px-4 py-3 text-sm font-medium text-gray-500">Stok</th>
                <th className="text-center px-4 py-3 text-sm font-medium text-gray-500">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {product.image_url ? (
                          <img src={`${API_URL}${product.image_url}`} alt="" className="max-w-full max-h-full object-contain" />
                        ) : (
                          <span className="text-xl">📱</span>
                        )}
                      </div>
                      <span className="font-medium text-gray-900 text-sm">{product.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{product.brand}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{product.ram} / {product.storage}</td>
                  <td className="px-4 py-3 text-sm font-medium text-right">{formatCurrency(product.price)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      product.stock > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}>{product.stock}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => handleEdit(product)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium cursor-pointer">Edit</button>
                      <button onClick={() => setProductToDelete(product)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium cursor-pointer">Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* FIX Admin #4: Modal konfirmasi hapus produk — MODERN */}
      <ConfirmModal
        isOpen={!!productToDelete}
        title="Hapus Produk?"
        message={`Produk "${productToDelete?.name}" akan dihapus secara permanen. Tindakan ini tidak bisa dibatalkan.`}
        confirmText="Ya, Hapus"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
};

export default ManageProducts;