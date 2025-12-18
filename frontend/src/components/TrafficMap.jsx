import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// ============ MAP CONFIGURATION ============

// Available map tile layers
const MAP_LAYERS = {
  light: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    name: 'Light'
  },
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors',
    name: 'Dark'
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri',
    name: 'Satellite'
  }
};

// ============ TRAFFIC COLOR LOGIC ============
// Green: ≥40 km/h | Yellow: 20-39 km/h | Red: <20 km/h

function getTrafficColor(speed) {
  if (speed >= 40) return '#16a34a'; // Green
  if (speed >= 20) return '#ca8a04'; // Yellow
  return '#dc2626'; // Red
}

function getStatusLabel(speed) {
  if (speed >= 40) return 'Smooth Traffic';
  if (speed >= 20) return 'Moderate Traffic';
  return 'Heavy Congestion';
}

// ============ MAP SUBCOMPONENTS ============

// Fits map bounds to roads on initial load only
function InitialBounds({ roads, hasInitialized, setHasInitialized }) {
  const map = useMap();

  useEffect(() => {
    if (!hasInitialized && roads.length > 0) {
      const allCoords = roads.flatMap(road => road.coordinates);
      if (allCoords.length > 0) {
        map.fitBounds(allCoords, { padding: [50, 50] });
        setHasInitialized(true);
      }
    }
  }, [roads, hasInitialized, setHasInitialized, map]);

  return null;
}

// Location search control
function SearchControl() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchedPlace, setSearchedPlace] = useState(null);
  const map = useMap();

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`
      );
      const data = await res.json();

      if (data.length > 0) {
        const { lat, lon, display_name } = data[0];
        map.setView([parseFloat(lat), parseFloat(lon)], 14, { animate: true, duration: 1 });
        setSearchedPlace(display_name.split(',')[0]);
        setQuery(display_name.split(',')[0]);
      }
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-[90%] max-w-md z-[1001]">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Search location (e.g., Panvel, Mumbai)..."
          className="w-full px-4 py-3 pl-10 pr-16 bg-white border border-slate-200 rounded-none text-slate-700 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 shadow-lg"
        />
        <svg xmlns="http://www.w3.org/2000/svg" className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/>
          <path d="m21 21-4.35-4.35"/>
        </svg>
        <button
          onClick={handleSearch}
          disabled={loading}
          className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-orange-500 text-white text-sm font-medium rounded-none hover:bg-orange-600 transition-colors disabled:opacity-50"
        >
          {loading ? '...' : 'Go'}
        </button>
      </div>
      {searchedPlace && (
        <div className="mt-2 text-xs text-slate-600 bg-white px-3 py-2 rounded-none shadow text-center">
          📍 Showing: <strong>{searchedPlace}</strong>
        </div>
      )}
    </div>
  );
}

// Layer switcher control
function LayerControl({ activeLayer, onLayerChange }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="absolute top-4 right-4 z-[1000]">
      <div className="bg-white rounded-none shadow-lg border border-slate-200 overflow-hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-2 w-full hover:bg-slate-50 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12 2 2 7 12 12 22 7 12 2"/>
            <polyline points="2 17 12 22 22 17"/>
            <polyline points="2 12 12 17 22 12"/>
          </svg>
          <span className="text-sm font-medium text-slate-700 hidden sm:inline">Layers</span>
          <svg xmlns="http://www.w3.org/2000/svg" className={`w-3 h-3 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>

        {isOpen && (
          <div className="border-t border-slate-100">
            {Object.entries(MAP_LAYERS).map(([key, layer]) => (
              <button
                key={key}
                onClick={() => { onLayerChange(key); setIsOpen(false); }}
                className={`flex items-center gap-2 px-3 py-2 w-full text-left text-sm transition-colors ${
                  activeLayer === key ? 'bg-orange-50 text-orange-600' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-none border-2 ${
                  activeLayer === key ? 'border-orange-500 bg-orange-500' : 'border-slate-300'
                }`}></span>
                {layer.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============ MAIN COMPONENT ============

function TrafficMap({ roads }) {
  const [activeLayer, setActiveLayer] = useState('light');
  const [hasInitialized, setHasInitialized] = useState(false);

  const defaultCenter = [19.076, 72.877]; // Mumbai
  const currentLayer = MAP_LAYERS[activeLayer];

  return (
    <div className="h-full w-full rounded-none overflow-hidden shadow-xl border border-slate-200 relative">
      <MapContainer center={defaultCenter} zoom={13} className="h-full w-full" scrollWheelZoom={true}>
        <TileLayer key={activeLayer} attribution={currentLayer.attribution} url={currentLayer.url} />
        <InitialBounds roads={roads} hasInitialized={hasInitialized} setHasInitialized={setHasInitialized} />
        <SearchControl />

        {/* Road polylines with traffic colors */}
        {roads.map((road) => (
          <Polyline
            key={road._id}
            positions={road.coordinates}
            pathOptions={{
              color: getTrafficColor(road.currentSpeed),
              weight: 6,
              opacity: 0.9,
              lineCap: 'square',
              lineJoin: 'miter',
            }}
            eventHandlers={{
              mouseover: (e) => e.target.setStyle({ weight: 10, opacity: 1 }),
              mouseout: (e) => e.target.setStyle({ weight: 6, opacity: 0.9 }),
            }}
          >
            <Popup>
              <div className="p-2 min-w-[200px]">
                <h3 className="font-bold text-lg mb-3 text-slate-800">{road.name}</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Speed:</span>
                    <span className="font-bold text-lg" style={{ color: getTrafficColor(road.currentSpeed) }}>
                      {road.currentSpeed} km/h
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Status:</span>
                    <span
                      className="px-2 py-1 rounded-none text-xs font-semibold"
                      style={{
                        backgroundColor: `${getTrafficColor(road.currentSpeed)}20`,
                        color: getTrafficColor(road.currentSpeed)
                      }}
                    >
                      {getStatusLabel(road.currentSpeed)}
                    </span>
                  </div>
                </div>
              </div>
            </Popup>
          </Polyline>
        ))}
      </MapContainer>

      {/* Layer Control */}
      <LayerControl activeLayer={activeLayer} onLayerChange={setActiveLayer} />

      {/* Traffic Legend */}
      <div className="absolute bottom-6 left-6 bg-white rounded-none p-4 z-[1000] shadow-lg border border-slate-200">
        <h4 className="text-sm font-semibold text-slate-700 mb-3">Traffic Legend</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-2 rounded-none bg-green-600"></div>
            <span className="text-xs text-slate-500">Smooth (≥40 km/h)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-2 rounded-none bg-yellow-600"></div>
            <span className="text-xs text-slate-500">Moderate (20-39 km/h)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-2 rounded-none bg-red-600"></div>
            <span className="text-xs text-slate-500">Heavy (&lt;20 km/h)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TrafficMap;
