import { useEffect, useState, useRef } from 'react';
import { getAllRoads, createRoad, updateRoad, deleteRoad } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../services/socket';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

// Traffic color based on speed
function getTrafficColor(speed) {
  const s = speed ?? 0;
  if (s >= 40) return { bg: 'bg-green-100', text: 'text-green-600', dot: 'bg-green-500' };
  if (s >= 20) return { bg: 'bg-yellow-100', text: 'text-yellow-600', dot: 'bg-yellow-500' };
  return { bg: 'bg-red-100', text: 'text-red-600', dot: 'bg-red-500' };
}

function RoadsPage() {
  const { user, isAdmin } = useAuth();
  const [roads, setRoads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingRoad, setEditingRoad] = useState(null);
  const [formData, setFormData] = useState({ fromLocation: '', toLocation: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const mountedRef = useRef(true);

  const canManage = isAdmin();
  const userRole = user?.role || 'driver';

  // Fetch roads from API
  const fetchRoads = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllRoads(userRole);
      const sorted = data.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      if (mountedRef.current) setRoads(sorted);
    } catch (err) {
      if (mountedRef.current) setError('Failed to load roads');
      console.error(err);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    fetchRoads();

    const socket = getSocket();

    // Real-time handlers
    const handleSpeedUpdate = (update) => {
      if (!mountedRef.current) return;
      const speed = update.newSpeed ?? update.speed;
      setRoads(prev => prev.map(r => r._id === update.roadId ? { ...r, currentSpeed: speed, congestionLevel: update.congestionLevel || r.congestionLevel } : r));
    };
    const handleCreated = (road) => mountedRef.current && setRoads(prev => [road, ...prev]);
    const handleUpdated = (road) => mountedRef.current && setRoads(prev => prev.map(r => r._id === road._id ? road : r));
    const handleDeleted = ({ _id }) => mountedRef.current && setRoads(prev => prev.filter(r => r._id !== _id));

    socket.on('speedUpdate', handleSpeedUpdate);
    socket.on('roadCreated', handleCreated);
    socket.on('roadUpdated', handleUpdated);
    socket.on('roadDeleted', handleDeleted);

    const interval = setInterval(fetchRoads, 60000);

    return () => {
      mountedRef.current = false;
      socket.off('speedUpdate', handleSpeedUpdate);
      socket.off('roadCreated', handleCreated);
      socket.off('roadUpdated', handleUpdated);
      socket.off('roadDeleted', handleDeleted);
      clearInterval(interval);
    };
  }, [userRole]);

  // Form handlers
  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const generateName = () => `${formData.fromLocation} → ${formData.toLocation}`;
  const resetForm = () => { setFormData({ fromLocation: '', toLocation: '' }); setEditingRoad(null); setShowForm(false); };

  // Edit road
  const handleEdit = (road) => {
    setEditingRoad(road);
    const parts = road.name.split(' → ');
    setFormData({ fromLocation: parts[0] || road.name, toLocation: parts[1] || '' });
    setShowForm(true);
  };

  // Delete road
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this road segment?')) return;
    try {
      await deleteRoad(id);
      setRoads(prev => prev.filter(r => r._id !== id));
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError('Failed to delete road');
    }
  };

  // Submit form (create or update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fromLocation || !formData.toLocation) { setError('Please enter both locations'); return; }

    setSubmitting(true);
    setError(null);

    try {
      if (editingRoad) {
        // Update existing
        const updated = await updateRoad(editingRoad._id, { name: generateName() });
        setRoads(prev => prev.map(r => r._id === updated._id ? updated : r));
      } else {
        // Create new with random coordinates around Mumbai
        const baseLat = 19.0 + Math.random() * 0.2;
        const baseLng = 72.8 + Math.random() * 0.1;
        const newRoad = await createRoad({
          name: generateName(),
          coordinates: [[baseLat, baseLng], [baseLat + 0.002, baseLng + 0.002], [baseLat + 0.004, baseLng + 0.003]],
          createdBy: user?.email || 'anonymous',
        });
        setRoads(prev => [newRoad, ...prev]);
      }
      resetForm();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(editingRoad ? 'Failed to update road' : 'Failed to create road');
    } finally {
      setSubmitting(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loading message="Loading roads..." />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-800 mb-2">Road Segments</h1>
          <p className="text-slate-500">View and manage road segments</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(!showForm); }}
          className="px-5 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-none shadow-lg shadow-orange-200 hover:shadow-orange-300 transition-all flex items-center gap-2"
        >
          {showForm && !editingRoad ? 'Cancel' : '+ Add Road'}
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-none text-green-700 flex items-center gap-2">
          <span>✓</span> {editingRoad ? 'Road updated successfully!' : 'Road added successfully!'}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-none text-red-700 flex items-center gap-2">
          <span>⚠</span> {error}
        </div>
      )}

      {/* Add/Edit Form */}
      {showForm && (
        <div className="card p-6 mb-6 slide-up">
          <h2 className="text-lg font-bold text-slate-800 mb-4">{editingRoad ? 'Edit Road Segment' : 'Add New Road Segment'}</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <span className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-none bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold">A</span>
                    From Location
                  </span>
                </label>
                <input
                  type="text"
                  name="fromLocation"
                  value={formData.fromLocation}
                  onChange={handleChange}
                  placeholder="e.g., Panvel, Marine Drive"
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-none text-slate-700 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <span className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-none bg-red-100 text-red-600 flex items-center justify-center text-xs font-bold">B</span>
                    To Location
                  </span>
                </label>
                <input
                  type="text"
                  name="toLocation"
                  value={formData.toLocation}
                  onChange={handleChange}
                  placeholder="e.g., Kharghar, Churchgate"
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-none text-slate-700 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </div>

            {/* Preview */}
            {formData.fromLocation && formData.toLocation && (
              <div className="bg-slate-50 rounded-none p-4">
                <p className="text-sm text-slate-600"><span className="font-medium">Road Name:</span> {generateName()}</p>
              </div>
            )}

            <div className="flex gap-3">
              <button type="submit" disabled={submitting} className="flex-1 py-3 bg-orange-500 text-white font-semibold rounded-none hover:bg-orange-600 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                {submitting ? 'Saving...' : editingRoad ? 'Update Road' : 'Add Road'}
              </button>
              <button type="button" onClick={resetForm} className="px-6 py-3 border border-slate-200 text-slate-600 font-medium rounded-none hover:bg-slate-50 transition-all">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Roads count */}
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-slate-500">{roads.length} road segment{roads.length !== 1 ? 's' : ''}</span>
        <span className="text-xs text-slate-400">Newest first</span>
      </div>

      {/* Roads Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {roads.map((road, i) => {
          const speed = road.currentSpeed ?? 0;
          const color = getTrafficColor(speed);
          return (
            <div key={road._id} className="card p-5 fade-in hover:shadow-lg transition-shadow" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-none bg-orange-100 flex items-center justify-center">
                  <span className="text-xl">🛣️</span>
                </div>
                <span className={`px-2.5 py-1 rounded-none text-xs font-semibold ${color.bg} ${color.text}`}>
                  {road.congestionLevel || 'GREEN'}
                </span>
              </div>

              <h3 className="font-semibold text-slate-800 mb-2">{road.name}</h3>

              <div className="flex items-center justify-between text-sm mb-3">
                <span className="text-slate-500">Current Speed</span>
                <span className={`font-bold text-lg ${color.text}`}>{speed} km/h</span>
              </div>

              {road.createdAt && (
                <div className="text-xs text-slate-400 mb-3">Added: {new Date(road.createdAt).toLocaleString()}</div>
              )}

              <div className="pt-3 border-t border-slate-100 flex gap-2">
                <button onClick={() => handleEdit(road)} className="flex-1 py-2 px-3 text-sm bg-slate-100 text-slate-600 rounded-none hover:bg-slate-200 transition-all flex items-center justify-center gap-1">
                  Edit
                </button>
                {canManage && (
                  <button onClick={() => handleDelete(road._id)} className="py-2 px-3 text-sm bg-red-50 text-red-600 rounded-none hover:bg-red-100 transition-all flex items-center justify-center gap-1">
                    Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {roads.length === 0 && !loading && (
        <div className="card p-8 text-center">
          <span className="text-5xl mb-4 block">🛣️</span>
          <h3 className="text-xl font-semibold text-slate-700 mb-2">No Roads</h3>
          <p className="text-slate-500 mb-4">Add your first road segment to start monitoring.</p>
          <button onClick={() => setShowForm(true)} className="px-5 py-2.5 bg-orange-500 text-white font-medium rounded-none hover:bg-orange-600 transition-all">
            Add First Road
          </button>
        </div>
      )}
    </div>
  );
}

export default RoadsPage;
