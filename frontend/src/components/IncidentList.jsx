// Incident type icons mapping
const INCIDENT_ICONS = {
  ACCIDENT: '🚗', BLOCK: '🚧', SLOW: '🐢', CONSTRUCTION: '🏗️',
  WEATHER: '🌧️', BREAKDOWN: '🔧', POLICE: '👮', OTHER: '⚠️',
};

// Incident type labels mapping
const INCIDENT_LABELS = {
  ACCIDENT: 'Accident', BLOCK: 'Road Block', SLOW: 'Heavy Traffic', CONSTRUCTION: 'Construction',
  WEATHER: 'Weather Issue', BREAKDOWN: 'Breakdown', POLICE: 'Police Activity', OTHER: 'Other',
};

// Status color configuration
const STATUS_COLORS = {
  OPEN: { bg: 'bg-red-50', text: 'text-red-600', label: 'Open' },
  CLEARED: { bg: 'bg-green-50', text: 'text-green-600', label: 'Cleared' },
  VERIFIED: { bg: 'bg-blue-50', text: 'text-blue-600', label: 'Verified' },
};

// Format relative time (e.g., "5m ago", "2h ago")
function formatTime(dateString) {
  const diff = Date.now() - new Date(dateString);
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return new Date(dateString).toLocaleDateString();
}

// Get human-readable location display
function getLocationDisplay(incident) {
  if (incident.location?.from && incident.location?.to) {
    return `${incident.location.from} → ${incident.location.to}`;
  }
  return incident.location?.displayName || 'Location reported';
}

// Single Incident Card
function IncidentCard({ incident, isNew, onClear, onDelete, canDelete }) {
  const statusColor = STATUS_COLORS[incident.status] || STATUS_COLORS.OPEN;
  const isOpen = incident.status === 'OPEN';

  return (
    <div className={`card p-4 transition-all ${isNew ? 'ring-2 ring-orange-400 bg-orange-50/30' : ''}`}>
      {/* Location Header */}
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-none bg-slate-100 flex items-center justify-center flex-shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-800 text-base leading-tight">{getLocationDisplay(incident)}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{formatTime(incident.createdAt)}</p>
        </div>
        {/* Status Badge */}
        <span className={`px-2.5 py-1 rounded-none text-xs font-semibold ${statusColor.bg} ${statusColor.text}`}>
          {statusColor.label}
        </span>
      </div>

      {/* Incident Type */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">{INCIDENT_ICONS[incident.type] || '⚠️'}</span>
        <span className="text-sm font-medium text-slate-700">{INCIDENT_LABELS[incident.type] || incident.type}</span>
      </div>

      {/* Description */}
      {incident.description && <p className="text-sm text-slate-500 mb-3">{incident.description}</p>}

      {/* Action Buttons */}
      <div className="pt-3 border-t border-slate-100 flex gap-2">
        {isOpen && onClear && (
          <button
            onClick={() => onClear(incident._id)}
            className="flex-1 py-2 px-3 text-sm bg-green-50 text-green-600 rounded-none hover:bg-green-100 transition-all flex items-center justify-center gap-1"
          >
            <span>✓</span> Clear
          </button>
        )}
        {canDelete && onDelete && (
          <button
            onClick={() => onDelete(incident._id)}
            className="py-2 px-3 text-sm bg-red-50 text-red-600 rounded-none hover:bg-red-100 transition-all flex items-center justify-center gap-1"
          >
            <span>🗑</span> Delete
          </button>
        )}
      </div>
    </div>
  );
}

// Incident List - displays all incidents
function IncidentList({ incidents, newIncidentIds = [], canDelete = false, onClear, onDelete }) {
  // Empty state
  if (incidents.length === 0) {
    return (
      <div className="card p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-none bg-green-100 flex items-center justify-center">
          <span className="text-3xl">✓</span>
        </div>
        <h3 className="text-xl font-semibold text-slate-800 mb-2">All Clear!</h3>
        <p className="text-slate-500">No recent incidents reported. Roads are clear.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <span>📋</span> Recent Incidents
        </h2>
        <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-none">{incidents.length} total</span>
      </div>

      {/* Incident Cards */}
      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
        {incidents.map((incident, index) => (
          <div key={incident._id} className="fade-in" style={{ animationDelay: `${index * 50}ms` }}>
            <IncidentCard
              incident={incident}
              isNew={newIncidentIds.includes(incident._id)}
              canDelete={canDelete}
              onClear={onClear}
              onDelete={onDelete}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default IncidentList;
