import axios from 'axios';

const BC_API_KEY = 'dev-internal-key';
const BC_TOKEN_KEY = 'iot_bc_token';

const iotBCClient = axios.create({
  baseURL: '/iot-bc',
  headers: {
    'Content-Type': 'application/json',
    'x-internal-api-key': BC_API_KEY,
  },
  timeout: 8000,
});

iotBCClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(BC_TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

iotBCClient.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(err),
);

export async function loginBackendCore(): Promise<void> {
  try {
    const res = await axios.post(
      '/iot-bc/auth/login',
      { email: 'admin@hotel.com', password: 'secret' },
      { headers: { 'x-internal-api-key': BC_API_KEY } },
    );
    const token = res.data?.data?.access_token;
    if (token) localStorage.setItem(BC_TOKEN_KEY, token);
  } catch {
    // backend-core chưa available — bỏ qua, các query sẽ retry sau
  }
}

export default iotBCClient;
