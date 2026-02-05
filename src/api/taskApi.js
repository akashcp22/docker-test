import axios from "axios";

const API = axios.create({
  baseURL: "https://leader.salaryslip.co/api", 
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// ✅ UPDATED: Accept weekStart as a parameter
export const getTasks = (weekStart) => API.get("/tasks", {
  params: { weekStart } // This sends: /tasks?weekStart=2026-01-11
});

export const addTask = (data) => API.post("/tasks/add", data);

// User Exports
export const getUsers = () => API.get("/users");

export const getSingleTask = (id) => API.get(`/tasks/${id}`);
export const updateTask = (id, data) => API.put(`/tasks/${id}`, data);
export const deleteTask = (id) => API.delete(`/tasks/${id}`);