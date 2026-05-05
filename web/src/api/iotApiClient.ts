import axios from 'axios';

// SmartHotel IoT backend — proxied through nginx at /iot/v1 → localhost:6001/api/v1
const iotApiClient = axios.create({
  baseURL: '/iot/v1',
  headers: { 'Content-Type': 'application/json' },
  timeout: 8000,
});

iotApiClient.interceptors.request.use((config) => {
  // Ưu tiên iot_token (từ IoT Dashboard login), fallback access_token (eBot)
  const token = localStorage.getItem('iot_token') || localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

iotApiClient.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(err),
);

export default iotApiClient;
