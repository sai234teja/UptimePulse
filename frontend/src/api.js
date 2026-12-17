import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

export const getMonitors = () => API.get('/monitors');
export const createMonitor = (data) => API.post('/monitors', data);
export const deleteMonitor = (id) => API.delete(`/monitors/${id}`);
export const triggerCheck = (id) => API.post(`/monitors/${id}/check`);
export const getIncidents = () => API.get('/incidents');

export default API;
