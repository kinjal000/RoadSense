import { useEffect, useState, useRef } from 'react';
import TrafficChart from '../components/TrafficChart';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import { getAllRoads } from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';

function HistoryPage() {
  const { user } = useAuth();
  const [roads, setRoads] = useState([]);
  const [selectedRoad, setSelectedRoad] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const roadsRef = useRef([]);

  const userRole = user?.role || 'driver';

  useEffect(() => {
    // Fetch roads
    const fetchRoads = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getAllRoads(userRole);
        const sorted = data.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

        setRoads(sorted);
        roadsRef.current = sorted;
        if (sorted.length > 0) setSelectedRoad(sorted[0]);
      } catch (err) {
        setError('Failed to load roads. Make sure backend is running.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchRoads();

    const socket = getSocket();

    // Real-time speed update - also updates history
    const handleSpeedUpdate = ({ roadId, newSpeed, speed, timestamp, congestionLevel }) => {
      const actualSpeed = newSpeed || speed;
      const ts = timestamp || new Date().toISOString();

      setRoads(prev => {
        const updated = prev.map(road => {
          if (road._id === roadId) {
            return {
              ...road,
              currentSpeed: actualSpeed,
              congestionLevel: congestionLevel || road.congestionLevel,
              history: road.history ? [...road.history, { speed: actualSpeed, timestamp: ts }] : [{ speed: actualSpeed, timestamp: ts }]
            };
          }
          return road;
        });
        roadsRef.current = updated;
        return updated;
      });

      // Update selected road if it matches
      setSelectedRoad(prev => {
        if (prev && prev._id === roadId) {
          return {
            ...prev,
            currentSpeed: actualSpeed,
            congestionLevel: congestionLevel || prev.congestionLevel,
            history: prev.history ? [...prev.history, { speed: actualSpeed, timestamp: ts }] : [{ speed: actualSpeed, timestamp: ts }]
          };
        }
        return prev;
      });
    };

    socket.on('speedUpdate', handleSpeedUpdate);
    return () => socket.off('speedUpdate', handleSpeedUpdate);
  }, [userRole]);

  // Select road with latest data
  const handleSelectRoad = (road) => {
    const latest = roadsRef.current.find(r => r._id === road._id) || road;
    setSelectedRoad(latest);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loading message="Loading traffic history..." />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <ErrorMessage message={error} />
      </div>
    );
  }

  // Current speed and color for selected road
  const currentSpeed = selectedRoad?.currentSpeed ?? 0;
  const speedColor = currentSpeed >= 40 ? 'text-green-600' : currentSpeed >= 20 ? 'text-yellow-600' : 'text-red-600';
  const congestionLevel = selectedRoad?.congestionLevel || (currentSpeed >= 40 ? 'GREEN' : currentSpeed >= 20 ? 'YELLOW' : 'RED');

  return (
    <div className="p-6 max-w-7xl mx-auto fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-display font-bold text-slate-800 mb-2">Traffic History</h1>
        <p className="text-slate-500">View historical speed data and traffic patterns</p>
      </div>

      {/* Road Selection Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-6">
        {roads.map((road) => {
          const roadSpeed = road.currentSpeed ?? 0;
          const isSelected = selectedRoad?._id === road._id;

          return (
            <button
              key={road._id}
              onClick={() => handleSelectRoad(road)}
              className={`p-3 rounded-none text-left transition-all ${
                isSelected
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-200 scale-105'
                  : 'bg-white text-slate-700 hover:bg-slate-50 shadow-md border border-slate-100'
              }`}
            >
              {/* Speed indicator bar */}
              <div className={`w-full h-1.5 rounded-none mb-2 ${
                roadSpeed >= 40 ? 'bg-green-500' : roadSpeed >= 20 ? 'bg-yellow-500' : 'bg-red-500'
              } ${isSelected ? 'opacity-80' : ''}`}></div>

              <p className={`text-xs font-medium truncate ${isSelected ? 'text-white/90' : 'text-slate-500'}`}>{road.name}</p>
              <p className={`text-sm font-bold ${
                isSelected ? 'text-white' : roadSpeed >= 40 ? 'text-green-600' : roadSpeed >= 20 ? 'text-yellow-600' : 'text-red-600'
              }`}>{roadSpeed} km/h</p>
            </button>
          );
        })}
      </div>

      {/* Selected Road History */}
      {selectedRoad && (
        <div className="slide-up">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">{selectedRoad.name}</h2>
              <p className="text-slate-500 text-sm">Speed history (recent data)</p>
            </div>

            <div className="flex items-center gap-4 mt-4 md:mt-0">
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-500">Current Speed:</span>
                <span className={`text-2xl font-bold ${speedColor}`}>{currentSpeed} km/h</span>
              </div>
              <div className={`px-3 py-1.5 rounded-none text-xs font-semibold ${
                currentSpeed >= 40 ? 'bg-green-100 text-green-600' : currentSpeed >= 20 ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'
              }`}>{congestionLevel}</div>
            </div>
          </div>

          {/* Chart */}
          <div className="card p-6">
            <TrafficChart road={selectedRoad} />
          </div>

          {/* Data Points Count */}
          {selectedRoad.history && (
            <div className="mt-4 text-center text-sm text-slate-500">{selectedRoad.history.length} data points available</div>
          )}
        </div>
      )}

      {/* Empty State */}
      {roads.length === 0 && (
        <div className="card p-12 text-center">
          <span className="text-5xl mb-6 block">📊</span>
          <h3 className="text-xl font-semibold text-slate-800 mb-2">No History Available</h3>
          <p className="text-slate-500">Traffic history will appear here once data is collected.</p>
        </div>
      )}
    </div>
  );
}

export default HistoryPage;
