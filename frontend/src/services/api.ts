import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

export const rfpApi = {
  create: (request: string) => api.post('/rfps', { request }),
  findAll: () => api.get('/rfps'),
  findOne: (id: string) => api.get(`/rfps/${id}`),
  send: (id: string, vendorIds: string[]) => api.post(`/rfps/${id}/send`, { vendorIds }),
};

export const vendorApi = {
  create: (data: any) => api.post('/vendors', data),
  findAll: () => api.get('/vendors'),
  findOne: (id: string) => api.get(`/vendors/${id}`),
  update: (id: string, data: any) => api.patch(`/vendors/${id}`, data),
  delete: (id: string) => api.delete(`/vendors/${id}`),
};

export const proposalApi = {
  create: (data: any) => api.post('/proposals', data),
  findAll: () => api.get('/proposals'),
  findOne: (id: string) => api.get(`/proposals/${id}`),
  findByRfpId: (rfpId: string) => api.get(`/proposals/rfp/${rfpId}`),
  checkEmails: () => api.post('/proposals/check-emails'),
  compare: (rfpId: string) => api.get(`/proposals/compare/${rfpId}`),
};

export default api;
