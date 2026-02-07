import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import axiosInstance from '../api/axiosInstance';
import toast from 'react-hot-toast';
import { APP_NAME } from '../utils/constants';

const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getPasswordStrength = (password) => {
    let s = 0;
    if (password.length >= 8) s++;
    if (/[a-z]/.test(password)) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/\d/.test(password)) s++;
    if (/[@$!%*?&]/.test(password)) s++;
    return s;
  };

  const passwordStrength = getPasswordStrength(formData.password);
  const strengthLabels = ['', 'Sangat Lemah', 'Lemah', 'Cukup', 'Kuat', 'Sangat Kuat'];
  const strengthColors = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];

  const validateForm = () => {
    const e = {};
    if (!formData.name.trim()) e.name = 'Nama wajib diisi.';
    else if (formData.name.trim().length < 3) e.name = 'Nama minimal 3 karakter.';
    if (!formData.email.trim()) e.email = 'Email wajib diisi.';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) e.email = 'Format email tidak valid.';
    if (!formData.password) e.password = 'Password wajib diisi.';
    else if (formData.password.length < 8) e.password = 'Password minimal 8 karakter.';
    else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/.test(formData.password))
      e.password = 'Password harus ada huruf besar, kecil, angka, dan simbol.';
    if (!formData.confirmPassword) e.confirmPassword = 'Konfirmasi password wajib diisi.';
    else if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Password tidak cocok.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (ev) => {
    const { name, value } = ev.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const response = await axiosInstance.post('/auth/register', {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      const { user, accessToken, refreshToken } = response.data.data;
      login({ user, accessToken, refreshToken });
      toast.success('Registrasi berhasil! 🎉');
      navigate('/', { replace: true });
    } catch (error) {
      const message = error.response?.data?.message || 'Registrasi gagal.';
      toast.error(message);
      if (error.response?.data?.errors) {
        const se = {};
        error.response.data.errors.forEach((err) => { se[err.field] = err.message; });
        setErrors(se);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <span className="text-3xl">📱</span>
            <span className="text-2xl font-bold text-blue-600">{APP_NAME}</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Buat Akun Baru</h1>
          <p className="text-gray-500 mt-1">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">Masuk di sini</Link>
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} noValidate>
            {/* Nama */}
            <div className="mb-4">
              <label htmlFor="name" className="label">Nama Lengkap</label>
              <input type="text" id="name" name="name" value={formData.name} onChange={handleChange}
                placeholder="Masukkan nama lengkap" className={`input-field ${errors.name ? 'input-error' : ''}`} disabled={isSubmitting} />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
            </div>

            {/* Email */}
            <div className="mb-4">
              <label htmlFor="email" className="label">Email</label>
              <input type="email" id="email" name="email" value={formData.email} onChange={handleChange}
                placeholder="contoh@email.com" className={`input-field ${errors.email ? 'input-error' : ''}`} disabled={isSubmitting} />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div className="mb-4">
              <label htmlFor="password" className="label">Password</label>
              <input type="password" id="password" name="password" value={formData.password} onChange={handleChange}
                placeholder="Minimal 8 karakter" className={`input-field ${errors.password ? 'input-error' : ''}`} disabled={isSubmitting} />
              {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}

              {formData.password && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1,2,3,4,5].map((level) => (
                      <div key={level} className={`h-1.5 flex-1 rounded-full transition-colors ${
                        level <= passwordStrength ? strengthColors[passwordStrength] : 'bg-gray-200'
                      }`} />
                    ))}
                  </div>
                  <p className="text-xs text-gray-500">Kekuatan: {strengthLabels[passwordStrength]}</p>
                </div>
              )}

              <div className="mt-2 space-y-1">
                {[
                  { test: formData.password.length >= 8, label: 'Minimal 8 karakter' },
                  { test: /[A-Z]/.test(formData.password), label: 'Huruf besar (A-Z)' },
                  { test: /[a-z]/.test(formData.password), label: 'Huruf kecil (a-z)' },
                  { test: /\d/.test(formData.password), label: 'Angka (0-9)' },
                  { test: /[@$!%*?&]/.test(formData.password), label: 'Simbol (@$!%*?&)' },
                ].map(({ test, label }) => (
                  <p key={label} className={`text-xs flex items-center gap-1 ${test ? 'text-green-600' : 'text-gray-400'}`}>
                    <span>{test ? '✅' : '○'}</span> {label}
                  </p>
                ))}
              </div>
            </div>

            {/* Konfirmasi Password */}
            <div className="mb-6">
              <label htmlFor="confirmPassword" className="label">Konfirmasi Password</label>
              <input type="password" id="confirmPassword" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                placeholder="Ulangi password" className={`input-field ${errors.confirmPassword ? 'input-error' : ''}`} disabled={isSubmitting} />
              {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
            </div>

            <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Mendaftar...
                </span>
              ) : 'Daftar Sekarang'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;