import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refresh_token');
                const response = await axios.post('/api/auth/refresh/', {
                    refresh: refreshToken,
                });

                const { access } = response.data;
                localStorage.setItem('access_token', access);

                originalRequest.headers.Authorization = `Bearer ${access}`;
                return api(originalRequest);
            } catch (refreshError) {
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;

// Auth API
export const authAPI = {
    login: (credentials) => api.post('/auth/login/', credentials),
    me: () => api.get('/auth/me/'),
};

// Brands API
export const brandsAPI = {
    list: (params) => api.get('/brands/', { params }),
    get: (id) => api.get(`/brands/${id}/`),
    create: (data) => api.post('/brands/', data),
    update: (id, data) => api.put(`/brands/${id}/`, data),
    delete: (id) => api.delete(`/brands/${id}/`),
};

// Categories API
export const categoriesAPI = {
    list: (params) => api.get('/categories/', { params }),
    get: (id) => api.get(`/categories/${id}/`),
    create: (data) => api.post('/categories/', data),
    update: (id, data) => api.put(`/categories/${id}/`, data),
    delete: (id) => api.delete(`/categories/${id}/`),
};

// Products API
export const productsAPI = {
    list: (params) => api.get('/products/', { params }),
    get: (id) => api.get(`/products/${id}/`),
    create: (data) => api.post('/products/', data),
    update: (id, data) => api.put(`/products/${id}/`, data),
    delete: (id) => api.delete(`/products/${id}/`),
    search: (query) => api.get('/products/search/', { params: { q: query } }),
    uploadImage: (id, formData) => api.post(`/products/${id}/upload_image/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }),
    addColor: (id, color) => api.post(`/products/${id}/add_color/`, { color }),
};

// Currency API
export const currencyAPI = {
    getRate: () => api.get('/currency/rate/'),
    updateRate: (rate) => api.put('/currency/rate/update/', { aed_to_toman: rate }),
};

// PDF API
export const pdfAPI = {
    generate: (data) => api.post('/pdf/generate/', data, { responseType: 'blob' }),
    generateAsync: (data) => api.post('/pdf/generate/async/', data),
};
