const mockAxios = {
  get: () => Promise.resolve({ data: { success: true, data: [] } }),
  post: () => Promise.resolve({ data: { success: true, data: {} } }),
  put: () => Promise.resolve({ data: { success: true, data: {} } }),
  patch: () => Promise.resolve({ data: { success: true, data: {} } }),
  delete: () => Promise.resolve({ data: { success: true, data: {} } }),
  create: () => mockAxios,
  interceptors: {
    request: { use: () => {} },
    response: { use: () => {} },
  },
};

export default mockAxios;
