import axios from "axios";

const API_URL = "https://leader.salaryslip.co/api/users"; // base URL

// Get all users
export const getUsers = () => axios.get(API_URL, {
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
});

// Add new user
export const addUser = (data) => axios.post(`${API_URL}/add`, data, {
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
});

// Update user
export const editUser = (id, data) => axios.put(`${API_URL}/${id}`, data, {
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
});

// Delete user
export const deleteUser = (id) => axios.delete(`${API_URL}/${id}`, {
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
});
