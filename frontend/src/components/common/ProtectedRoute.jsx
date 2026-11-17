import { Outlet } from 'react-router-dom';
import { useAuth } from '../../providers/AuthProvider';

const ProtectedRoute = () => {
  const { loading } = useAuth();

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Đang tải dữ liệu...</div>;
  }

  return <Outlet />;
};

export default ProtectedRoute;
