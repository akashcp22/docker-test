import axios from "axios";

const API = axios.create({
  baseURL: "https://leader.salaryslip.co/api",
});

/**
 * 🔐 Admin Login
 * POST /api/auth/admin/login
 */
export const adminLogin = (data) =>
  API.post("/auth/admin/login", data);
