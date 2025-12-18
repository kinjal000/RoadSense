import { useEffect, useState, useRef } from 'react';
import IncidentForm from '../components/IncidentForm';
import IncidentList from '../components/IncidentList';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import { getAllIncidents, updateIncident, deleteIncident } from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';

function IncidentsPage() {
  const { user, isAdmin } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newIncidentIds, setNewIncidentIds] = useState([]);
  const mountedRef = useRef(true);

  const canDelete = isAdmin();
  const userRole = user?.role || 'driver';

  // Fetch all incidents
  const fetchIncidents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllIncidents(userRole);
      const sorted = data.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      if (mountedRef.current) setIncidents(sorted);
    } catch (err) {
      if (mountedRef.current) setError('Failed to load incidents. Make sure backend is running.');
      console.error(err);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    fetchIncidents();

    const refreshInterval = setInterval(fetchIncidents, 60000);
    const socket = getSocket();

    // Real-time event handlers
    const handleCreated = (incident) => {
      if (!mountedRef.current) return;
      setIncidents(prev => [incident, ...prev]);
      setNewIncidentIds(prev => [...prev, incident._id]);
      setTimeout(() => {
        if (mountedRef.current) setNewIncidentIds(prev => prev.filter(id => id !== incident._id));
      }, 5000);
    };
    const handleUpdated = (updated) => mountedRef.current && setIncidents(prev => prev.map(i => i._id === updated._id ? updated : i));
    const handleDeleted = ({ _id }) => mountedRef.current && setIncidents(prev => prev.filter(i => i._id !== _id));

    socket.on('incidentCreated', handleCreated);
    socket.on('incidentUpdated', handleUpdated);
    socket.on('incidentDeleted', handleDeleted);

    return () => {
      mountedRef.current = false;
      socket.off('incidentCreated', handleCreated);
      socket.off('incidentUpdated', handleUpdated);
      socket.off('incidentDeleted', handleDeleted);
      clearInterval(refreshInterval);
    };
  }, [userRole]);

  // Callback when incident is created via form
  const handleIncidentCreated = (newIncident) => console.log('Incident created:', newIncident);

  // Clear incident (change status to CLEARED)
  const handleClear = async (id) => {
    try {
      const updated = await updateIncident(id, { status: 'CLEARED' });
      if (mountedRef.current) setIncidents(prev => prev.map(i => i._id === updated._id ? updated : i));
    } catch (err) {
      console.error('Failed to clear incident:', err);
    }
  };

  // Delete incident (admin only)
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this incident?')) return;
    try {
      await deleteIncident(id);
      if (mountedRef.current) setIncidents(prev => prev.filter(i => i._id !== id));
    } catch (err) {
      console.error('Failed to delete incident:', err);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loading message="Loading incidents..." />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <ErrorMessage message={error} onRetry={fetchIncidents} />
      </div>
    );
  }

  // Calculate stats
  const openCount = incidents.filter(i => i.status === 'OPEN').length;
  const clearedCount = incidents.filter(i => i.status === 'CLEARED').length;

  return (
    <div className="p-6 max-w-7xl mx-auto fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-display font-bold text-slate-800 mb-2">Incident Management</h1>
        <p className="text-slate-500">Report and track traffic incidents in real-time</p>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card p-4 text-center">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Total</p>
          <p className="text-2xl font-bold text-orange-500">{incidents.length}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Open</p>
          <p className="text-2xl font-bold text-red-600">{openCount}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Cleared</p>
          <p className="text-2xl font-bold text-green-600">{clearedCount}</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="slide-up">
          <IncidentForm onIncidentCreated={handleIncidentCreated} />
        </div>
        <div className="slide-up" style={{ animationDelay: '100ms' }}>
          <IncidentList
            incidents={incidents}
            newIncidentIds={newIncidentIds}
            canDelete={canDelete}
            onClear={handleClear}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </div>
  );
}

export default IncidentsPage;
