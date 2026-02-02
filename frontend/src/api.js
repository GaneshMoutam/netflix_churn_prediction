import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const getInsights = async () => {
  const response = await api.get('/insights');
  return response.data;
};

export const predictSingle = async (userData) => {
  const response = await api.post('/predict', userData);
  return response.data;
};

export const predictBatch = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post('/predict_batch', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export default api;
