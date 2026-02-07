import { useContext } from 'react';
import { AuthContext } from '../context/authContextValue';

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus dipakai di dalam <AuthProvider>');
  }
  return context;
};

export default useAuth;