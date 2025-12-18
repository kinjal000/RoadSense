// Traffic color based on speed thresholds
// Green: ≥40 km/h (smooth), Yellow: 20-39 km/h (moderate), Red: <20 km/h (heavy)
function getTrafficColor(speed) {
  const s = speed ?? 0;
  if (s >= 40) return { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200', dot: 'bg-green-500' };
  if (s >= 20) return { bg: 'bg-yellow-100', text: 'text-yellow-600', border: 'border-yellow-200', dot: 'bg-yellow-500' };
  return { bg: 'bg-red-100', text: 'text-red-600', border: 'border-red-200', dot: 'bg-red-500' };
}

// Status label from speed
function getStatusLabel(speed) {
  const s = speed ?? 0;
  if (s >= 40) return 'Smooth';
  if (s >= 20) return 'Moderate';
  return 'Heavy';
}

// Road Card - displays single road with speed and status
function RoadCard({ road }) {
  const speed = road.currentSpeed ?? 0;
  const color = getTrafficColor(speed);

  return (
    <div className={`card p-4 border-l-4 ${color.border} hover:shadow-lg transition-shadow`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Road Name (A → B format) */}
          <h3 className="font-semibold text-slate-800 mb-1">{road.name}</h3>

          {/* Speed Display */}
          <div className="flex items-center gap-3 mt-2">
            <span className={`text-2xl font-bold ${color.text}`}>
              {speed}<span className="text-sm font-normal ml-1">km/h</span>
            </span>
            <span className={`px-2.5 py-1 rounded-none text-xs font-semibold ${color.bg} ${color.text}`}>
              {getStatusLabel(speed)}
            </span>
          </div>
        </div>

        {/* Status indicator bar */}
        <div className={`w-1.5 h-12 rounded-none ${color.dot}`}></div>
      </div>

      {/* Timestamp */}
      {road.createdAt && (
        <p className="text-xs text-slate-400 mt-2">
          Added: {new Date(road.createdAt).toLocaleString()}
        </p>
      )}
    </div>
  );
}

export default RoadCard;
