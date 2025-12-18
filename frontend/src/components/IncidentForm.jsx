import { useState } from 'react';
import { createIncident } from '../services/api';

// Available incident types
const INCIDENT_TYPES = [
  { value: 'ACCIDENT', label: 'Accident', icon: '🚗' },
  { value: 'SLOW', label: 'Heavy Traffic', icon: '🐢' },
  { value: 'BLOCK', label: 'Road Block', icon: '🚧' },
  { value: 'CONSTRUCTION', label: 'Construction', icon: '🏗️' },
  { value: 'WEATHER', label: 'Weather Issue', icon: '🌧️' },
  { value: 'BREAKDOWN', label: 'Vehicle Breakdown', icon: '🔧' },
  { value: 'OTHER', label: 'Other', icon: '⚠️' },
];

// Incident Form - allows users to report new incidents
function IncidentForm({ onIncidentCreated }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ fromLocation: '', toLocation: '', type: '', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Submit incident report
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.fromLocation || !formData.toLocation || !formData.type) {
      setError('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // Create incident with human-readable location
      const incidentData = {
        type: formData.type,
        description: formData.description,
        location: {
          from: formData.fromLocation,
          to: formData.toLocation,
          displayName: `${formData.fromLocation} → ${formData.toLocation}`
        }
      };

      const newIncident = await createIncident(incidentData);

      // Reset form and show success
      setSuccess(true);
      setFormData({ fromLocation: '', toLocation: '', type: '', description: '' });
      setShowForm(false);

      if (onIncidentCreated) onIncidentCreated(newIncident);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      // Show detailed error message
      let errorMessage = 'Failed to report incident. Please try again.';
      
      if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
        errorMessage = 'Cannot connect to server. Make sure backend is running on port 4000.';
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      console.error('Incident submission error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <span className="text-2xl">⚠️</span>
          Report Incident
        </h2>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-orange-500 text-white font-medium rounded-none hover:bg-orange-600 transition-all"
          >
            + New Report
          </button>
        )}
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-none text-green-700 flex items-center gap-2">
          <span>✓</span> Incident reported successfully!
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-none text-red-700 flex items-center gap-2">
          <span>⚠</span> {error}
        </div>
      )}

      {/* Incident Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Location A → B */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <span className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-none bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold">A</span>
                  From Location *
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
                  To Location *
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

          {/* Incident Type Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Incident Type *</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {INCIDENT_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, type: type.value }))}
                  className={`p-3 rounded-none border-2 text-left transition-all ${
                    formData.type === type.value
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="text-xl">{type.icon}</span>
                  <p className="text-sm font-medium text-slate-700 mt-1">{type.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Description (Optional)</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief description of the incident..."
              rows={3}
              className="w-full px-4 py-3 border border-slate-200 rounded-none text-slate-700 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 resize-none"
            />
          </div>

          {/* Preview */}
          {formData.fromLocation && formData.toLocation && (
            <div className="bg-slate-50 rounded-none p-4">
              <p className="text-sm text-slate-600">
                <span className="font-medium">Location:</span> {formData.fromLocation} → {formData.toLocation}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3 bg-orange-500 text-white font-semibold rounded-none hover:bg-orange-600 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (<><span className="animate-spin">⏳</span> Submitting...</>) : 'Submit Report'}
            </button>
            <button
              type="button"
              onClick={() => { setShowForm(false); setError(null); }}
              className="px-6 py-3 border border-slate-200 text-slate-600 font-medium rounded-none hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Default message */}
      {!showForm && !success && (
        <p className="text-slate-500 text-sm">Click "New Report" to report a traffic incident in your area.</p>
      )}
    </div>
  );
}

export default IncidentForm;
