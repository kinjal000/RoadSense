import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Navigation links configuration
const NAV_LINKS = [
  { path: '/map', label: 'Live Map', icon: '🗺️' },
  { path: '/incidents', label: 'Incidents', icon: '⚠️' },
  { path: '/history', label: 'History', icon: '📊' },
  { path: '/roads', label: 'Roads', icon: '🛣️' },
];

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();

  // Check if link is active
  const isActive = (path) => location.pathname === path;

  // Logout and redirect
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/map" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-500 rounded-none flex items-center justify-center shadow-lg shadow-orange-200">
              <span className="text-white text-xl">🚦</span>
            </div>
            <div>
              <span className="font-display font-bold text-xl text-slate-800">RoadSense</span>
              <span className="hidden sm:block text-xs text-slate-500">Traffic Management</span>
            </div>
          </Link>

          {/* Navigation Links (only when logged in) */}
          {user && (
            <div className="flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-2 rounded-none text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                    isActive(link.path)
                      ? 'bg-orange-50 text-orange-600'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                >
                  <span>{link.icon}</span>
                  <span className="hidden md:inline">{link.label}</span>
                </Link>
              ))}
            </div>
          )}

          {/* User Menu */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                {/* Role Badge */}
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-none">
                  <div className={`w-2 h-2 rounded-none ${isAdmin() ? 'bg-purple-500' : 'bg-green-500'}`}></div>
                  <span className="text-sm text-slate-600">{isAdmin() ? 'Admin' : 'Driver'}</span>
                </div>
                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-none transition-all"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 bg-orange-500 text-white text-sm font-medium rounded-none hover:bg-orange-600 transition-all"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
