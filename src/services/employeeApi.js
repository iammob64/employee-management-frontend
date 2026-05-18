import axios from 'axios';

const BASE_URL = 'https://employee-management-backend-vitf.onrender.com/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

const employeeApi = {
  getAll:  ()             => api.get('/employees'),
  getById: (id)           => api.get(`/employees/${id}`),
  create:  (data)         => api.post('/employees', data),
  update:  (id, data)     => api.put(`/employees/${id}`, data),
  delete:  (id)           => api.delete(`/employees/${id}`),
  search:  (keyword)      => api.get(`/employees/search?keyword=${keyword}`),
};

export default employeeApi;
