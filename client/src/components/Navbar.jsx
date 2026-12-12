import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-green-600 tracking-tight">
          🏘️ Neighborhood Share
        </Link>

        {user ? (
          <div className="flex items-center gap-4">
            <Link
              to="/items"
              className="text-sm text-gray-600 hover:text-green-600 font-medium transition-colors"
            >
              Browse
            </Link>
            <Link
              to="/dashboard"
              className="text-sm text-gray-600 hover:text-green-600 font-medium transition-colors"
            >
              Dashboard
            </Link>
            <Link
              to="/add-item"
              className="btn-primary text-sm py-1.5 px-3"
            >
              + Add Item
            </Link>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Hi, {user.name}</span>
              <button
                onClick={handleLogout}
                className="text-sm text-red-500 hover:text-red-600 font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary text-sm py-1.5 px-3">
              Login
            </Link>
            <Link to="/register" className="btn-primary text-sm py-1.5 px-3">
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
