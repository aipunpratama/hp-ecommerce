import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { APP_NAME } from '../utils/constants';

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Selamat Datang di <span className="text-blue-600">{APP_NAME}</span> 📱
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Temukan smartphone terbaik dengan harga kompetitif.
        </p>

        {isAuthenticated ? (
          <div className="mt-6 p-4 bg-blue-50 rounded-xl inline-block">
            <p className="text-blue-700">👋 Halo, <strong>{user?.name}</strong>! Siap belanja hari ini?</p>
          </div>
        ) : (
          <div className="mt-8 flex justify-center gap-4">
            <Link to="/register" className="btn-primary">Mulai Belanja</Link>
            <Link to="/login" className="btn-secondary">Masuk</Link>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-6 mt-12">
        {[
          { icon: '🔒', title: 'Transaksi Aman', desc: 'Sistem keamanan berlapis.' },
          { icon: '🚚', title: 'Pengiriman Cepat', desc: 'Tracking real-time.' },
          { icon: '💎', title: 'Produk Original', desc: 'Garansi resmi distributor.' },
        ].map((f) => (
          <div key={f.title} className="card text-center">
            <span className="text-4xl mb-3 block">{f.icon}</span>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{f.title}</h3>
            <p className="text-gray-500 text-sm">{f.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 text-center p-8 bg-yellow-50 rounded-xl border border-yellow-200">
        <p className="text-yellow-700 font-medium">🚧 Halaman produk akan ditampilkan di tahap selanjutnya.</p>
      </div>
    </div>
  );
};

export default Home;