import { NavLink } from "react-router-dom";
import {
  FaTachometerAlt,
  FaUsers,
  FaLayerGroup,
  FaSignOutAlt,
} from "react-icons/fa";

export default function Sidebar() {
  
  // ✅ Robust Logout Function
  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      // 1. Clear everything from storage
      localStorage.clear(); 
      sessionStorage.clear();

      // 2. Force a hard redirect to the login page
      // This is more reliable than navigate() for clearing internal state
      window.location.href = "/admin/login"; 
    }
  };

  return (
    <aside className="flex h-screen w-64 flex-col bg-gradient-to-b from-slate-800 to-slate-900 px-5 py-6 text-white">
      {/* Logo */}
      <div className="mb-10 text-2xl font-bold">
        <span className="text-blue-400">Leadership</span>{" "}
        <span className="text-yellow-400">Board</span>
      </div>

      {/* Menu */}
      <nav className="flex flex-col gap-2">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-4 py-2 ${
              isActive ? "bg-slate-700" : "text-slate-300 hover:bg-slate-700"
            }`
          }
        >
          <FaTachometerAlt />
          Dashboard
        </NavLink>

        <NavLink
          to="/users"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-4 py-2 ${
              isActive ? "bg-slate-700" : "text-slate-300 hover:bg-slate-700"
            }`
          }
        >
          <FaUsers />
          Users
        </NavLink>

        <NavLink
          to="/groups"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-4 py-2 ${
              isActive ? "bg-slate-700" : "text-slate-300 hover:bg-slate-700"
            }`
          }
        >
          <FaLayerGroup />
          Groups
        </NavLink>

        <NavLink
          to="/ba-reports"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-4 py-2 ${
              isActive ? "bg-slate-700" : "text-slate-300 hover:bg-slate-700"
            }`
          }
        >
          <FaLayerGroup />
          BA Reports
        </NavLink>
      </nav>

      {/* Account */}
      <div className="mt-auto">
        <p className="mb-2 px-4 text-xs font-semibold text-slate-400">
          ACCOUNT
        </p>

        <button 
          onClick={handleLogout} // ✅ Attached handler
          className="flex w-full items-center gap-3 rounded-lg px-4 py-2 text-slate-300 transition-colors duration-200 hover:bg-red-500 hover:text-white"
        >
          <FaSignOutAlt />
          Logout
        </button>
      </div>
    </aside>
  );
}