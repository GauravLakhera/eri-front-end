import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

console.log('API Base URL:', API_URL);

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Request with token:', config.url);
    } else {
      console.log('Request without token:', config.url);
    }
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('API Success:', response.config.url, response.status);
    return response;
  },
  (error) => {
    console.error('API Error:', error.config?.url, error.response?.status);
    
    // Only redirect to login on 401 if not already on login page
    if (error.response?.status === 401) {
      const isLoginPage = window.location.pathname.includes('login');
      if (!isLoginPage) {
        console.log('401 error, clearing auth and redirecting to login');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: async (email: string, password: string) => {
    try {
      return await api.post('/auth/login', { email, password });
    } catch (error: any) {
      console.error('Login error:', error);
      throw error;
    }
  },
  logout: () => api.post('/auth/logout'),
  getCurrentUser: () => api.get('/auth/me'),
};

// Rest of the APIs remain the same...
export const taxpayersApi = {
  create: (data: any) => api.post('/taxpayers', data),
  getAll: (page = 1, pageSize = 20) =>
    api.get(`/taxpayers?page=${page}&pageSize=${pageSize}`),
  getById: (id: string) => api.get(`/taxpayers/${id}`),
  startLinkage: (id: string) => api.post(`/taxpayers/${id}/linkage/start`),
  verifyLinkage: (id: string, otp: string) =>
    api.post(`/taxpayers/${id}/linkage/verify`, { otp }),
  startPrefill: (id: string, assessmentYear: string) =>
    api.post(`/taxpayers/${id}/prefill/start`, { assessmentYear }),
  fetchPrefill: (id: string, assessmentYear: string, otp: string) =>
    api.post(`/taxpayers/${id}/prefill/fetch`, { assessmentYear, otp }),
  getLatestPrefill: (id: string, assessmentYear: string) =>
    api.get(`/taxpayers/${id}/prefill/latest?assessmentYear=${assessmentYear}`),
};

export const returnsApi = {
  create: (data: any) => api.post('/returns', data),
  getAll: (page = 1, pageSize = 20) =>
    api.get(`/returns?page=${page}&pageSize=${pageSize}`),
  getById: (id: string) => api.get(`/returns/${id}`),
  saveDraft: (id: string, localData: any, notes?: string) =>
    api.put(`/returns/${id}/draft`, { localData, notes }),
  buildPayload: (id: string) => api.post(`/returns/${id}/buildPayload`),
  validate: (id: string) => api.post(`/returns/${id}/validate`),
  submit: (id: string) => api.post(`/returns/${id}/submit`),
  setVerificationMode: (id: string, mode: string) =>
    api.post(`/returns/${id}/verification/mode`, { mode }),
  generateEvc: (id: string, evcMode: string) =>
    api.post(`/returns/${id}/verification/evc/generate`, { evcMode }),
  verifyEvc: (id: string, otp: string) =>
    api.post(`/returns/${id}/verification/evc/verify`, { otp }),
  downloadAck: (id: string) => api.post(`/returns/${id}/ack/download`),
  getAckUrl: (id: string) => api.get(`/returns/${id}/ack/url`),
};

export const auditApi = {
  getEriCalls: (filters: any, page = 1, pageSize = 50) => {
    const params = new URLSearchParams({
      page: page.toString(),
      pageSize: pageSize.toString(),
      ...filters,
    });
    return api.get(`/audit/eri-calls?${params.toString()}`);
  },
};

export const clientsApi = {
  create: (data: any) => api.post('/clients', data),
  getAll: () => api.get('/clients'),
  getById: (id: string) => api.get(`/clients/${id}`),
};

export const usersApi = {
  create: (data: any) => api.post('/users', data),
  getAll: () => api.get('/users'),
  getById: (id: string) => api.get(`/users/${id}`),
};