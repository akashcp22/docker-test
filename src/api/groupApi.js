import axios from "axios";

const API = axios.create({
 baseURL: "https://leader.salaryslip.co/api",});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// --- Groups ---
export const getGroups = () => API.get("/groups");
export const createGroup = (data) => API.post("/groups", data);
export const updateGroup = (id, data) => API.put(`/groups/${id}`, data);
export const deleteGroup = (id) => API.delete(`/groups/${id}`);

// --- Members Management ---
export const addUserToGroup = (groupId, userId) => 
  API.post(`/groups/${groupId}/add-user`, { userId });

export const removeUserFromGroup = (groupId, userId) => 
  API.post(`/groups/${groupId}/remove-user`, { userId });

// --- Users (Needed for the dropdown) ---
// Ensure you have a route like GET /api/users in your backend
export const getUsers = () => API.get("/users");