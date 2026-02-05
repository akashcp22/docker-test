import { useEffect, useState } from "react";
import { FaEdit, FaTrash, FaSearch, FaUserPlus } from "react-icons/fa";
import { getUsers, addUser, editUser, deleteUser } from "../api/userApi";
import { jwtDecode } from "jwt-decode";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Auth & Token Logic
  const token = localStorage.getItem("token");
  let isAdmin = false;

  if (token) {
    try {
      const decoded = jwtDecode(token);
      isAdmin = decoded.designation === "Admin" || decoded.role === "Admin";
    } catch (err) {
      console.error("Invalid token", err);
    }
  }

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    designation: "Developer",
    role: "user",
  });

  const fetchUsers = async () => {
    try {
      const res = await getUsers();
      setUsers(res.data);
    } catch (error) {
      console.error("Failed to fetch users", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((user) => {
    const term = searchTerm.toLowerCase();
    return (
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term) ||
      user.designation.toLowerCase().includes(term) ||
      user.role.toLowerCase().includes(term)
    );
  });

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteUser(id);
        fetchUsers();
      } catch (error) {
        alert(error.response?.data?.message || "Failed to delete user");
      }
    }
  };

  const handleEditClick = (user) => {
    setEditData(user);
    setForm({
      name: user.name,
      email: user.email,
      password: "", // Leave empty for optional password update
      designation: user.designation,
      role: user.role,
    });
    setShowModal(true);
  };

  const handleAddClick = () => {
    setEditData(null);
    setForm({
      name: "",
      email: "",
      password: "",
      designation: "Developer",
      role: "user",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!form.name || !form.email) {
      alert("Name and email are required");
      return;
    }

    try {
      if (editData) {
        // For editing: only send fields that are filled
        const updatePayload = {};
        
        if (form.name && form.name.trim()) updatePayload.name = form.name.trim();
        if (form.email && form.email.trim()) updatePayload.email = form.email.trim();
        if (form.designation) updatePayload.designation = form.designation;
        if (form.role) updatePayload.role = form.role;
        
        // Only include password if user entered one
        if (form.password && form.password.trim() !== "") {
          updatePayload.password = form.password.trim();
        }
        
        console.log("Sending update payload:", updatePayload);
        await editUser(editData._id, updatePayload);
      } else {
        // For adding: password is required
        if (!form.password || form.password.trim() === "") {
          alert("Password is required for new users");
          return;
        }
        
        const addPayload = {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password.trim(),
          designation: form.designation,
          role: form.role,
        };
        
        console.log("Sending add payload:", addPayload);
        await addUser(addPayload);
      }
      
      fetchUsers();
      setShowModal(false);
      setForm({
        name: "",
        email: "",
        password: "",
        designation: "Developer",
        role: "user",
      });
    } catch (error) {
      console.error("Operation error:", error);
      
      // More detailed error reporting
      if (error.response?.data?.errors) {
        alert("Validation errors:\n" + error.response.data.errors.join("\n"));
      } else if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert("Operation failed: " + (error.message || "Unknown error"));
      }
    }
  };

  // --- Helper for Badge Styles ---
  const getBadgeStyle = (type, value) => {
    const baseStyle = "inline-flex items-center justify-center w-24 py-1 text-xs font-semibold rounded-full";
    
    // Define colors for Roles
    if (type === "role") {
      if (value === "Admin") return `${baseStyle} bg-rose-100 text-rose-700`;
      if (value === "BA") return `${baseStyle} bg-purple-100 text-purple-700`;
      return `${baseStyle} bg-blue-100 text-blue-700`;
    }

    // Define colors for Designations
    if (type === "designation") {
      if (value === "Admin") return `${baseStyle} bg-gray-100 text-gray-700`;
      if (value === "BA") return `${baseStyle} bg-orange-100 text-orange-700`;
      return `${baseStyle} bg-indigo-100 text-indigo-700`;
    }
    return baseStyle;
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen text-slate-500">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mr-2"></div>
      Loading users...
    </div>
  );

  return (
    <div className="p-6 bg-slate-50 min-h-screen font-sans text-slate-900">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Team Members</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your team and their permissions here.</p>
        </div>
        
        {isAdmin && (
          <button
            onClick={handleAddClick}
            className="mt-4 sm:mt-0 flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all shadow-lg hover:shadow-xl"
          >
            <FaUserPlus />
            Add Member
          </button>
        )}
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Controls Toolbar */}
        <div className="p-5 border-b border-slate-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          
          {/* Search Bar */}
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="text-slate-400 text-sm" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-150 ease-in-out"
              placeholder="Search by name, role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Rows Selector */}
          <div className="flex items-center text-sm text-slate-600">
            <span>Show</span>
            <select className="mx-2 block w-16 p-1.5 text-sm border-slate-200 bg-slate-50 rounded-md focus:ring-blue-500 focus:border-blue-500">
              <option>10</option>
              <option>25</option>
              <option>50</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "Name",
                  "Designation",
                  "Role",
                  "Status / Email",
                  "Created",
                  "Actions",
                ].map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredUsers.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50 transition-colors duration-200">
                  
                  {/* Name Column with Avatar */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-slate-900">{u.name}</div>
                      </div>
                    </div>
                  </td>

                  {/* Designation Badge (Fixed Width) */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={getBadgeStyle("designation", u.designation)}>
                      {u.designation}
                    </span>
                  </td>

                  {/* Role Badge (Fixed Width) */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={getBadgeStyle("role", u.role)}>
                      {u.role}
                    </span>
                  </td>

                  {/* Email */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {u.email}
                  </td>

                  {/* Date */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {new Date(u.createdAt).toLocaleDateString("en-US", {
                      year: 'numeric', month: 'short', day: 'numeric'
                    })}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center gap-3">
                      {isAdmin ? (
                        <>
                          <button
                            onClick={() => handleEditClick(u)}
                            className="text-slate-400 hover:text-indigo-600 transition-colors"
                            title="Edit"
                          >
                            <FaEdit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(u._id)}
                            className="text-slate-400 hover:text-red-600 transition-colors"
                            title="Delete"
                          >
                            <FaTrash size={16} />
                          </button>
                        </>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Read-only</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center">
                      <FaSearch className="text-slate-300 text-4xl mb-3" />
                      <p>No matching members found.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between">
          <span className="text-sm text-slate-600">
            Showing <span className="font-semibold text-slate-900">{filteredUsers.length > 0 ? 1 : 0}</span> to <span className="font-semibold text-slate-900">{filteredUsers.length}</span> of {filteredUsers.length} entries
          </span>
          <div className="flex gap-2">
            <button className="px-3 py-1 border border-slate-300 rounded-md text-sm bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50">Previous</button>
            <button className="px-3 py-1 border border-slate-300 rounded-md text-sm bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>

      {/* Modal - Styled Cleaner */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md transform transition-all scale-100">
            <h2 className="text-xl font-bold text-slate-800 mb-6 border-b pb-4">
              {editData ? "Edit Member" : "Add New Member"}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Password {editData && <span className="text-xs text-slate-500">(leave blank to keep current)</span>}
                </label>
                <input
                  type="password"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required={!editData}
                  placeholder={editData ? "Enter new password (optional)" : "Enter password"}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Designation</label>
                  <select
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  >
                    <option>Developer</option>
                    <option>BA</option>
                    <option>Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                  <select
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  >
                    <option value="user">User</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition shadow-md"
                >
                  {editData ? "Save Changes" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}