export const dataProvider = (apiUrl = "/api") => ({
  getList: async () => ({
    data: [],
    total: 0,
  }),
  getOne: async () => ({
    data: {},
  }),
  create: async () => ({
    data: {},
  }),
  update: async () => ({
    data: {},
  }),
  deleteOne: async () => ({
    data: {},
  }),
  getApiUrl: () => apiUrl,
});
