import axios from "axios";

export const dataProvider = (apiUrl) => ({
  getList: async ({ resource, pagination, filters, sorters }) => {
    // Implement your data fetching logic here when connecting to a real API
    // const { data, headers } = await axios.get(`${apiUrl}/${resource}`);
    return {
      data: [],
      total: 0,
    };
  },
  getOne: async ({ resource, id }) => {
    return {
      data: {},
    };
  },
  create: async ({ resource, variables }) => {
    return {
      data: {},
    };
  },
  update: async ({ resource, id, variables }) => {
    return {
      data: {},
    };
  },
  deleteOne: async ({ resource, id }) => {
    return {
      data: {},
    };
  },
  getApiUrl: () => apiUrl,
});
