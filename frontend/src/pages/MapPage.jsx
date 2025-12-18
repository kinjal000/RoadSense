import { useEffect, useState, useRef } from 'react';
import TrafficMap from '../components/TrafficMap';
import RoadCard from '../components/RoadCard';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import { getAllRoads } from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';

function MapPage() {
  const { user } = useAuth();
  const [roads, setRoads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  const userRole = user?.role || 'driver';

  // Fetch all roads from API
  const fetchRoads = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllRoads(userRole);
      // Sort by newest first
      const sorted = data.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      if (mountedRef.current) setRoads(sorted);
    } catch (err) {
      if (mountedRef.current) setError('Failed to load traffic data. Make sure backend is running on port 4000.');
      console.error(err);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    fetchRoads();

    const socket = getSocket();

    // Real-time speed update handler
    const handleSpeedUpdate = (update) => {
      if (!mountedRef.current) return;
      const speed = update.newSpeed ?? update.speed;
      setRoads(prev => prev.map(road =>
        road._id === update.roadId
          ? { ...road, currentSpeed: speed, congestionLevel: update.congestionLevel || road.congestionLevel }
          : road
      ));
    };

    // Road CRUD event handlers
    const handleRoadCreated = (newRoad) => mountedRef.current && setRoads(prev => [newRoad, ...prev]);
    const handleRoadUpdated = (updated) => mountedRef.current && setRoads(prev => prev.map(r => r._id === updated._id ? updated : r));
    const handleRoadDeleted = ({ _id }) => mountedRef.current && setRoads(prev => prev.filter(r => r._id !== _id));

    // Subscribe to socket events
    socket.on('speedUpdate', handleSpeedUpdate);
    socket.on('roadCreated', handleRoadCreated);
    socket.on('roadUpdated', handleRoadUpdated);
    socket.on('roadDeleted', handleRoadDeleted);

    // Cleanup
    return () => {
      mountedRef.current = false;
      socket.off('speedUpdate', handleSpeedUpdate);
      socket.off('roadCreated', handleRoadCreated);
      socket.off('roadUpdated', handleRoadUpdated);
      socket.off('roadDeleted', handleRoadDeleted);
    };
  }, [userRole]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loading message="Loading traffic data..." />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <ErrorMessage message={error} onRetry={fetchRoads} />
      </div>
    );
  }

  // Calculate stats
  const avgSpeed = roads.length ? Math.round(roads.reduce((sum, r) => sum + (r.currentSpeed || 0), 0) / roads.length) : 0;
  const smoothCount = roads.filter(r => (r.currentSpeed || 0) >= 40).length;
  const congestedCount = roads.filter(r => (r.currentSpeed || 0) < 20).length;

  return (
    <div className="p-6 max-w-7xl mx-auto fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-display font-bold text-slate-800 mb-2">Live Traffic Map</h1>
        <p className="text-slate-500">Real-time traffic conditions • Updates every 2 seconds</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Section */}
        <div className="lg:col-span-2 h-[600px] relative">
          <TrafficMap roads={roads} />
        </div>

        {/* Roads List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-800">Road Segments</h2>
            <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-none">{roads.length} roads</span>
          </div>

          {roads.length === 0 ? (
            <div className="card p-8 text-center">
              <span className="text-4xl mb-4 block">🛣️</span>
              <p className="text-slate-500">No roads available. Add some roads to monitor.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
              {roads.map((road, i) => (
                <div key={road._id} className="slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                  <RoadCard road={road} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Stats Bar */}
      {roads.length > 0 && (
        <div className="mt-6 card p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-sm text-slate-500 uppercase tracking-wider mb-1">Total Roads</p>
              <p className="text-3xl font-bold text-orange-500">{roads.length}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500 uppercase tracking-wider mb-1">Avg Speed</p>
              <p className="text-3xl font-bold text-slate-700">{avgSpeed}<span className="text-sm font-normal ml-1 text-slate-400">km/h</span></p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500 uppercase tracking-wider mb-1">Smooth</p>
              <p className="text-3xl font-bold text-green-600">{smoothCount}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500 uppercase tracking-wider mb-1">Congested</p>
              <p className="text-3xl font-bold text-red-600">{congestedCount}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MapPage;
