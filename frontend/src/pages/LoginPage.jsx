import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!email || !password) throw new Error('Please enter email and password');

      // Auto-detect role from email (admin keyword = admin role)
      const role = email.toLowerCase().includes('admin') ? 'admin' : 'driver';
      login(email, password, role);
      navigate('/map');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Quick demo login
  const handleDemoLogin = (role) => {
    const email = role === 'admin' ? 'admin@roadsense.com' : 'driver@roadsense.com';
    login(email, 'demo123', role);
    navigate('/map');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-orange-500 to-amber-500 rounded-none flex items-center justify-center shadow-lg shadow-orange-200 mb-4">
            <span className="text-3xl">🚦</span>
          </div>
          <h1 className="text-3xl font-display font-bold text-slate-800">RoadSense</h1>
          <p className="text-slate-500 mt-1">Traffic Management System</p>
        </div>

        {/* Login Card */}
        <div className="card p-8">
          <h2 className="text-xl font-bold text-slate-800 mb-6 text-center">Welcome Back</h2>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-none text-red-700 text-sm">{error}</div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-4 py-3 border border-slate-200 rounded-none text-slate-700 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-3 border border-slate-200 rounded-none text-slate-700 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-none shadow-lg shadow-orange-200 hover:shadow-orange-300 transition-all disabled:opacity-50"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          {/* Demo Login Buttons */}
          <div className="mt-6 pt-6 border-t border-slate-200">
            <p className="text-sm text-slate-500 text-center mb-4">Quick Demo Access</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleDemoLogin('driver')}
                className="py-3 px-4 bg-green-50 text-green-700 font-medium rounded-none hover:bg-green-100 transition-all border border-green-200"
              >
                Driver
              </button>
              <button
                onClick={() => handleDemoLogin('admin')}
                className="py-3 px-4 bg-purple-50 text-purple-700 font-medium rounded-none hover:bg-purple-100 transition-all border border-purple-200"
              >
                Admin
              </button>
            </div>
          </div>

          {/* Register Link */}
          <p className="text-center text-sm text-slate-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-orange-600 font-medium hover:underline">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
