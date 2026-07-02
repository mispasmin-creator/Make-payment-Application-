import axios from 'axios';
import { mockDb } from './mockDb';

// Get backend URL from environment variables
let SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL || '';

// Allow runtime override of script URL (stored in localStorage) for convenience
const savedUrl = localStorage.getItem('pms_google_script_url');
if (savedUrl) {
  SCRIPT_URL = savedUrl;
}

const getIsMock = () => {
  return !SCRIPT_URL;
};

export const api = {
  isMock: getIsMock,
  getScriptUrl: () => SCRIPT_URL,
  setScriptUrl: (url) => {
    if (url) {
      localStorage.setItem('pms_google_script_url', url);
      SCRIPT_URL = url;
    } else {
      localStorage.removeItem('pms_google_script_url');
      SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL || '';
    }
  },

  getAllData: async () => {
    if (getIsMock()) {
      return mockDb.getAllData();
    }
    try {
      const response = await axios.get(SCRIPT_URL);
      if (response.data && response.data.success) {
        return response.data;
      }
      throw new Error(response.data?.error || "Fetch failed");
    } catch (e) {
      console.warn("API Error, falling back to mock database:", e);
      return mockDb.getAllData();
    }
  },

  login: async (username, password) => {
    if (getIsMock()) {
      return mockDb.login(username, password);
    }
    try {
      // Use text/plain to avoid CORS preflight options check which Apps Script doesn't handle well
      const response = await axios.post(SCRIPT_URL, {
        action: 'login',
        username,
        password
      }, {
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }
      });
      return response.data;
    } catch (e) {
      console.warn("API Error, falling back to mock login:", e);
      return mockDb.login(username, password);
    }
  },

  createPayment: async (data) => {
    if (getIsMock()) {
      return mockDb.createPayment(data);
    }
    try {
      const response = await axios.post(SCRIPT_URL, {
        action: 'createPayment',
        data
      }, {
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }
      });
      return response.data;
    } catch (e) {
      console.warn("API Error, falling back to mock createPayment:", e);
      return mockDb.createPayment(data);
    }
  },

  updatePayment: async (id, data, username, role) => {
    if (getIsMock()) {
      return mockDb.updatePayment(id, data);
    }
    try {
      const response = await axios.post(SCRIPT_URL, {
        action: 'updatePayment',
        id,
        data,
        username,
        role
      }, {
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }
      });
      return response.data;
    } catch (e) {
      console.warn("API Error, falling back to mock updatePayment:", e);
      return mockDb.updatePayment(id, data);
    }
  },

  deletePayment: async (id) => {
    if (getIsMock()) {
      return mockDb.deletePayment(id);
    }
    try {
      const response = await axios.post(SCRIPT_URL, {
        action: 'deletePayment',
        id
      }, {
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }
      });
      return response.data;
    } catch (e) {
      console.warn("API Error, falling back to mock deletePayment:", e);
      return mockDb.deletePayment(id);
    }
  },

  // Vendor CRUD
  createVendor: async (data) => {
    if (getIsMock()) return mockDb.createVendor(data);
    try {
      const response = await axios.post(SCRIPT_URL, { action: 'createVendor', data }, { headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
      return response.data;
    } catch (e) {
      console.warn("API Error, falling back to mock:", e);
      return mockDb.createVendor(data);
    }
  },
  
  updateVendor: async (id, data) => {
    if (getIsMock()) return mockDb.updateVendor(id, data);
    try {
      const response = await axios.post(SCRIPT_URL, { action: 'updateVendor', id, data }, { headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
      return response.data;
    } catch (e) {
      console.warn("API Error, falling back to mock:", e);
      return mockDb.updateVendor(id, data);
    }
  },

  deleteVendor: async (id) => {
    if (getIsMock()) return mockDb.deleteVendor(id);
    try {
      const response = await axios.post(SCRIPT_URL, { action: 'deleteVendor', id }, { headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
      return response.data;
    } catch (e) {
      console.warn("API Error, falling back to mock:", e);
      return mockDb.deleteVendor(id);
    }
  },

  // FMS CRUD
  createFms: async (data) => {
    if (getIsMock()) return mockDb.createFms(data);
    try {
      const response = await axios.post(SCRIPT_URL, { action: 'createFms', data }, { headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
      return response.data;
    } catch (e) {
      console.warn("API Error, falling back to mock:", e);
      return mockDb.createFms(data);
    }
  },
  
  updateFms: async (id, data) => {
    if (getIsMock()) return mockDb.updateFms(id, data);
    try {
      const response = await axios.post(SCRIPT_URL, { action: 'updateFms', id, data }, { headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
      return response.data;
    } catch (e) {
      console.warn("API Error, falling back to mock:", e);
      return mockDb.updateFms(id, data);
    }
  },

  deleteFms: async (id) => {
    if (getIsMock()) return mockDb.deleteFms(id);
    try {
      const response = await axios.post(SCRIPT_URL, { action: 'deleteFms', id }, { headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
      return response.data;
    } catch (e) {
      console.warn("API Error, falling back to mock:", e);
      return mockDb.deleteFms(id);
    }
  },

  // User CRUD
  createUser: async (data) => {
    if (getIsMock()) return mockDb.createUser(data);
    try {
      const response = await axios.post(SCRIPT_URL, { action: 'createUser', data }, { headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
      return response.data;
    } catch (e) {
      console.warn("API Error, falling back to mock:", e);
      return mockDb.createUser(data);
    }
  },
  
  updateUser: async (id, data) => {
    if (getIsMock()) return mockDb.updateUser(id, data);
    try {
      const response = await axios.post(SCRIPT_URL, { action: 'updateUser', id, data }, { headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
      return response.data;
    } catch (e) {
      console.warn("API Error, falling back to mock:", e);
      return mockDb.updateUser(id, data);
    }
  },

  deleteUser: async (id) => {
    if (getIsMock()) return mockDb.deleteUser(id);
    try {
      const response = await axios.post(SCRIPT_URL, { action: 'deleteUser', id }, { headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
      return response.data;
    } catch (e) {
      console.warn("API Error, falling back to mock:", e);
      return mockDb.deleteUser(id);
    }
  }
};
