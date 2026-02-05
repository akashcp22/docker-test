import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  FaSearch, 
  FaEdit, 
  FaTrash, 
  FaEye, 
  FaPlus, 
} from "react-icons/fa";
import { Calendar } from "lucide-react"; 

// ✅ API imports
import { getTasks, addTask, getUsers, deleteTask, updateTask } from "../api/taskApi"; 

/* ---------------- HELPERS ---------------- */

const shiftWeek = (dateStr, weeks) => {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + weeks * 7);
  return date.toISOString().split("T")[0];
};

// Helper to parse date string to local date (ignore timezone)
const parseLocalDate = (dateStr) => {
  const str = dateStr.split('T')[0]; // Get just YYYY-MM-DD part
  const [year, month, day] = str.split('-').map(Number);
  return new Date(year, month - 1, day); // Create local date
};

// Helper to get week start (Sunday) from any date
const getWeekStart = (dateStr) => {
  const date = parseLocalDate(dateStr);
  const start = new Date(date);
  start.setDate(date.getDate() - date.getDay());
  const year = start.getFullYear();
  const month = String(start.getMonth() + 1).padStart(2, '0');
  const day = String(start.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Check if two dates are in the same week
const isSameWeek = (date1Str, date2Str) => {
  if (!date1Str || !date2Str) return false;
  
  const d1 = parseLocalDate(date1Str);
  const d2 = parseLocalDate(date2Str);
  
  // Create NEW date objects to avoid mutation
  const start1 = new Date(d1);
  start1.setDate(d1.getDate() - d1.getDay());
  
  const start2 = new Date(d2);
  start2.setDate(d2.getDate() - d2.getDay());
  
  return start1.getTime() === start2.getTime();
};

/* ---------------- COMPONENT ---------------- */

export default function BAReports() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [entries, setEntries] = useState(10);
  const [showModal, setShowModal] = useState(false);
  
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  const [form, setForm] = useState({
    employee: "",
    assignedTasks: "",
    completedTasks: "",
    pendingTasks: "",
    remark: "",
  });

  /* ---------------- FETCH DATA ---------------- */
  
  const fetchTasks = async () => {
    try {
      const weekStartStr = getWeekStart(selectedDate);
      console.log("📊 Fetching tasks for week starting:", weekStartStr);

      const res = await getTasks(weekStartStr);
      
      const data = res.data || res;
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch tasks error", err);
      setTasks([]);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await getUsers();
      const data = res.data || res;
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch users error", err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [selectedDate]);

  useEffect(() => {
    fetchUsers();
  }, []);

  /* ---------------- HANDLERS ---------------- */
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this report?")) {
      try {
        await deleteTask(id);
        fetchTasks();
      } catch (err) {
        alert(err.response?.data?.message || "Failed to delete");
      }
    }
  };

  const handleEditClick = (task) => {
    setIsEditing(true);
    setCurrentId(task._id);
    setForm({
      employee: task.employee?._id || "",
      assignedTasks: task.assignedTasks,
      completedTasks: task.completedTasks,
      pendingTasks: task.pendingTasks,
      remark: task.remark || "",
    });
    setShowModal(true);
  };

  const handleViewClick = (task) => {
    const userId = task.employee?._id;
    if (userId) {
      navigate(`/ba-reports/${userId}`);
    } else {
      console.error("Employee ID not found");
    }
  };

  const handleSave = async () => {
    if(!form.employee || form.assignedTasks === "" || form.completedTasks === "") {
        alert("Please fill in required fields");
        return;
    }

    try {
      // 1. Get the Sunday of the CURRENTLY selected week in the UI
      const currentSelectedWeekStart = getWeekStart(selectedDate);
      
      // 2. Calculate the PREVIOUS week's Sunday
      const dateObj = new Date(currentSelectedWeekStart);
      dateObj.setDate(dateObj.getDate() - 7); // Subtract 7 days
      
      // 3. Format it as YYYY-MM-DD
      const previousWeekStart = dateObj.toISOString().split('T')[0];
      
      console.log(`UI Date: ${currentSelectedWeekStart} -> Saving as: ${previousWeekStart}`);

      const payload = {
        employee: form.employee,
        assignedTasks: Number(form.assignedTasks),
        completedTasks: Number(form.completedTasks),
        pendingTasks: Number(form.pendingTasks),
        remark: form.remark,
        weekStart: previousWeekStart  // ✅ SENDING PREVIOUS WEEK
      };

      if (isEditing) {
        // Note: For editing, we usually want to keep the ORIGINAL date, 
        // not shift it back again. 
        // If you want to allow changing dates on edit, use payload.weekStart.
        // If not, you might want to remove weekStart from payload during edit.
        await updateTask(currentId, payload);
      } else {
        await addTask(payload);
      }

      closeModal();
      
      // Auto-switch the view to the previous week so the user sees the new report
      setSelectedDate(previousWeekStart); 
      // No need to call fetchTasks() here - the useEffect will trigger it when selectedDate changes
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to save report.");
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setIsEditing(false);
    setCurrentId(null);
    setForm({
      employee: "",
      assignedTasks: "",
      completedTasks: "",
      pendingTasks: "",
      remark: "",
    });
  };

  /* ---------------- FILTER LOGIC ---------------- */
  
  const filteredTasks = tasks
    .filter((t) => {
      // Only filter by search term - week filtering is already done by the API
      const term = search.toLowerCase();
      const empName = t.employee?.name?.toLowerCase() || "";
      const baName = t.ba?.name?.toLowerCase() || "";
      return empName.includes(term) || baName.includes(term);
    })
    .slice(0, entries);

  const getInitials = (name) => {
    if (!name) return "?";
    return name.charAt(0).toUpperCase();
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen font-sans text-slate-900">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">BA Daily Reports</h1>
          <p className="text-sm text-slate-500 mt-1">Track daily task progress and performance points.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="mt-4 sm:mt-0 flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all shadow-lg hover:shadow-xl"
        >
          <FaPlus />
          New Report
        </button>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Controls Toolbar */}
        <div className="p-5 border-b border-slate-100 bg-white flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          
          {/* 1. Search Bar */}
          <div className="relative w-full xl:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="text-slate-400 text-sm" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 sm:text-sm transition"
              placeholder="Search employee or BA..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* 2. WEEK FILTER */}
          <div className="flex items-center justify-center gap-3 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
            <button 
                onClick={() => setSelectedDate((d) => shiftWeek(d, -1))} 
                className="cursor-pointer text-slate-500 hover:text-purple-600 transition"
            >
                ◀
            </button>
            <label className="flex items-center gap-2 text-slate-600 text-sm font-medium cursor-pointer">
              <Calendar className="w-4 h-4 text-purple-600" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="outline-none bg-transparent text-sm font-semibold text-slate-700 cursor-pointer"
              />
            </label>
            <button 
                onClick={() => setSelectedDate((d) => shiftWeek(d, 1))} 
                className="cursor-pointer text-slate-500 hover:text-purple-600 transition"
            >
                ▶
            </button>
          </div>

          {/* 3. Rows Selector */}
          <div className="flex items-center text-sm text-slate-600">
            <span>Show</span>
            <select
              value={entries}
              onChange={(e) => setEntries(Number(e.target.value))}
              className="mx-2 block w-16 p-1.5 text-sm border-slate-200 bg-slate-50 rounded-md focus:ring-purple-500 focus:border-purple-500"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "Date",
                  "Employee",
                  "Reported By (BA)",
                  "Assigned",
                  "Completed",
                  "Pending",
                  "Points",
                  "Actions",
                ].map((h) => (
                  <th key={h} className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="bg-white divide-y divide-slate-200">
              {filteredTasks.map((task) => (
                <tr key={task._id} className="hover:bg-slate-50 transition-colors duration-200">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {new Date(task.weekStart || task.createdAt).toLocaleDateString()}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-9 w-9">
                        <div className="h-9 w-9 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold text-sm">
                          {getInitials(task.employee?.name)}
                        </div>
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-slate-900">{task.employee?.name}</div>
                        <div className="text-xs text-slate-500">{task.employee?.designation}</div>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {task.ba?.name}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-700">
                    {task.assignedTasks}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-emerald-600">
                    {task.completedTasks}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-rose-600">
                    {task.pendingTasks}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
                      {task.points} pts
                    </span>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => handleViewClick(task)}
                        className="text-slate-400 hover:text-cyan-600 transition-colors"
                        title="View Details"
                      >
                        <FaEye size={18} />
                      </button>
                      <button 
                        onClick={() => handleEditClick(task)}
                        className="text-slate-400 hover:text-amber-500 transition-colors"
                        title="Edit Report"
                      >
                        <FaEdit size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(task._id)}
                        className="text-slate-400 hover:text-red-500 transition-colors"
                        title="Delete Report"
                      >
                        <FaTrash size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredTasks.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-6 py-10 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center">
                      <div className="bg-slate-100 p-3 rounded-full mb-3">
                        <FaSearch className="text-slate-400" />
                      </div>
                      <p>No reports found for this week/search.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg transform transition-all scale-100">
            <h3 className="text-xl font-bold text-slate-800 mb-6 border-b pb-4">
              {isEditing ? "Update Report" : "Create New Report"}
              <div className="text-sm font-normal text-slate-500 mt-1">
                 For week starting: <span className="font-semibold text-purple-600">{getWeekStart(selectedDate)}</span>
              </div>
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Employee</label>
                <select
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                  value={form.employee}
                  onChange={(e) => setForm({ ...form, employee: e.target.value })}
                  disabled={isEditing}
                >
                  <option value="">-- Choose Employee --</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>{u.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Assigned</label>
                  <input
                    type="number"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
                    value={form.assignedTasks}
                    onChange={(e) => setForm({ ...form, assignedTasks: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Completed</label>
                  <input
                    type="number"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={form.completedTasks}
                    onChange={(e) => setForm({ ...form, completedTasks: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Pending</label>
                  <input
                    type="number"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-rose-500 outline-none"
                    value={form.pendingTasks}
                    onChange={(e) => setForm({ ...form, pendingTasks: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Remarks / Notes</label>
                <textarea
                  placeholder="Enter any additional details..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 outline-none resize-none"
                  rows="3"
                  value={form.remark}
                  onChange={(e) => setForm({ ...form, remark: e.target.value })}
                />
              </div>
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <button
                onClick={closeModal}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 shadow-md transition"
              >
                {isEditing ? "Update Report" : "Save Report"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}