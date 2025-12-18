import axios from 'axios';

// Backend API base URL
const API_URL = 'http://localhost:4000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ============ ROADS API ============

// Get all roads (filtered by role)
export const getAllRoads = async (role = 'driver') => {
  const res = await api.get(`/roads?role=${role}`);
  return res.data;
};

// Create a new road
export const createRoad = async (roadData) => {
  const res = await api.post('/roads', roadData);
  return res.data;
};

// Get single road by ID
export const getRoadById = async (id) => {
  const res = await api.get(`/roads/${id}`);
  return res.data;
};

// Update road
export const updateRoad = async (id, roadData) => {
  const res = await api.put(`/roads/${id}`, roadData);
  return res.data;
};

// Delete road
export const deleteRoad = async (id) => {
  const res = await api.delete(`/roads/${id}`);
  return res.data;
};

// ============ INCIDENTS API ============

// Get all incidents (filtered by role)
export const getAllIncidents = async (role = 'driver') => {
  const res = await api.get(`/incidents?role=${role}`);
  return res.data;
};

// Create a new incident
export const createIncident = async (incidentData) => {
  const res = await api.post('/incidents', incidentData);
  return res.data;
};

// Get single incident by ID
export const getIncidentById = async (id) => {
  const res = await api.get(`/incidents/${id}`);
  return res.data;
};

// Update incident
export const updateIncident = async (id, incidentData) => {
  const res = await api.put(`/incidents/${id}`, incidentData);
  return res.data;
};

// Delete incident
export const deleteIncident = async (id) => {
  const res = await api.delete(`/incidents/${id}`);
  return res.data;
};

export default api;
