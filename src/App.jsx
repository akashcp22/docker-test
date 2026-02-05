import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./layouts/Layout";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Groups from "./pages/Groups";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectRoutes";
import BAReports from "./pages/BAReports";
import IndividualReport from "./pages/IndividualReport";


export default function App() {
  return (
    <BrowserRouter basename="/admin">
      <Routes>
        {/* 🔓 Public route */}
        <Route path="/login" element={<Login />} />

        {/* 🔐 Protected routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          {/* Default child route: Redirects /admin/ to /admin/dashboard */}
          <Route index element={<Navigate to="dashboard" replace />} />
          
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="users" element={<Users />} />
          <Route path="groups" element={<Groups />} />
          <Route path="ba-reports" element={<BAReports />} />
          <Route path="ba-reports/:id" element={<IndividualReport />} />
        </Route>

        {/* ❌ REMOVED: The duplicate Route path="/" was redundant here. 
            The catch-all below handles redirects for unknown routes. */}

        {/* Catch-all → redirect to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}