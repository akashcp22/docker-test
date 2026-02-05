import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Briefcase,
  Users,
  CheckCircle,
  Clock,
  AlertCircle,
  Calendar,
} from "lucide-react";
// ✅ API Imports
import { getUsers } from "../api/userApi"; 
import { getTasks } from "../api/taskApi";

/* ---------------- HELPERS ---------------- */

// Shift date by weeks (+1 / -1)
const shiftWeek = (dateStr, weeks) => {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + weeks * 7);
  return date.toISOString().split("T")[0];
};

// Check if two dates fall in the same week
const isSameWeek = (date1Str, date2Str) => {
  if (!date1Str || !date2Str) return false;
  const d1 = new Date(date1Str);
  const d2 = new Date(date2Str);
  
  const start1 = new Date(d1.setDate(d1.getDate() - d1.getDay())).setHours(0,0,0,0);
  const start2 = new Date(d2.setDate(d2.getDate() - d2.getDay())).setHours(0,0,0,0);
  
  return start1 === start2;
};

/* ---------------- COMPONENT ---------------- */

export default function MemberDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportsCache, setReportsCache] = useState([]); 

  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  /* -------- Helper to calculate stats from your Task API -------- */
  const calculateStats = (reports, userId, date) => {
    // Finds the report where employee._id matches and the week matches
    const weeklyReport = reports.find((r) => 
      String(r.employee?._id) === String(userId) && 
      isSameWeek(r.weekStart, date)
    );

    if (weeklyReport) {
      return {
        totalPoints: weeklyReport.points || 0,
        assignedTasks: weeklyReport.assignedTasks || 0,
        completedTasks: weeklyReport.completedTasks || 0,
        pendingTasks: weeklyReport.pendingTasks || 0,
      };
    }

    // Default return if no data found for that week
    return {
      totalPoints: 0,
      assignedTasks: 0,
      completedTasks: 0,
      pendingTasks: 0,
    };
  };

  /* -------- Fetch User + Individual Reports -------- */
  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      try {
        const [userRes, taskRes] = await Promise.all([
          getUsers(),
          getTasks(),
        ]);

        const allUsers = userRes.data;
        const allReports = taskRes.data;

        setReportsCache(allReports);

        const foundUser = allUsers.find(
          (u) => String(u._id) === String(id)
        );

        if (!foundUser) {
          setReportData(null);
          return;
        }

        const calculatedStats = calculateStats(allReports, id, selectedDate);

        setReportData({
          ...foundUser,
          stats: calculatedStats,
        });
      } catch (err) {
        console.error("Error fetching report details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [id]);

  /* -------- Update stats when date changes -------- */
  useEffect(() => {
    if (reportsCache.length > 0 && reportData) {
      const newStats = calculateStats(reportsCache, id, selectedDate);
      setReportData(prev => ({ ...prev, stats: newStats }));
    }
  }, [selectedDate]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-gray-50">
        <h2 className="text-xl font-semibold text-gray-800">Report Not Found</h2>
        <button onClick={() => navigate(-1)} className="mt-4 text-indigo-600 hover:underline">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <button
            onClick={() => navigate(-1)}
            className="group flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Back to Leadership Board</span>
          </button>

          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl border border-gray-200 shadow-sm">
            <button onClick={() => setSelectedDate((d) => shiftWeek(d, -1))} className="cursor-pointer hover:text-indigo-600 transition">◀</button>
            <label className="flex items-center gap-2 text-gray-500 text-sm font-medium cursor-pointer">
              <Calendar className="w-4 h-4 text-indigo-600" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="outline-none bg-transparent text-sm font-semibold text-gray-700 cursor-pointer"
              />
            </label>
            <button onClick={() => setSelectedDate((d) => shiftWeek(d, 1))} className="cursor-pointer hover:text-indigo-600 transition">▶</button>
          </div>
        </div>

        {/* INDIVIDUAL REPORT PROFILE CARD */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden mb-6"
        >
          <div className="bg-red-500 h-32 relative">
            <div className="absolute -bottom-12 left-8">
              <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-lg">
                <div className="w-full h-full rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700 text-3xl font-bold">
                  {reportData.name ? reportData.name.charAt(0).toUpperCase() : "?"}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-16 pb-8 px-8 flex flex-col md:flex-row justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{reportData.name}</h1>
              <div className="flex flex-wrap gap-4 mt-2">
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <Briefcase className="w-4 h-4" /> {reportData.designation || "No Designation"}
                </div>
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <Users className="w-4 h-4" /> Role: <span className="font-semibold text-gray-700">{reportData.role || "User"}</span>
                </div>
              </div>
            </div>

            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl px-6 py-3 text-center">
              <p className="text-indigo-600 text-xs font-bold uppercase">Weekly Points</p>
              <p className="text-3xl font-black text-indigo-700">
                {reportData.stats.totalPoints} <span className="text-sm font-normal"> pts</span>
              </p>
            </div>
          </div>
        </motion.div>

        {/* STATS TILES */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <StatCard 
            label="Tasks Completed" 
            value={reportData.stats.completedTasks} 
            icon={<CheckCircle className="text-green-600" />} 
            bgColor="bg-green-50" 
          />
          <StatCard 
            label="Total Assigned" 
            value={reportData.stats.assignedTasks} 
            icon={<Clock className="text-blue-600" />} 
            bgColor="bg-blue-50" 
          />
          <StatCard 
            label="Pending Work" 
            value={reportData.stats.pendingTasks} 
            icon={<AlertCircle className="text-orange-600" />} 
            bgColor="bg-orange-50" 
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, bgColor }) {
  return (
    <div className="p-6 rounded-3xl border border-gray-100 shadow-sm bg-white">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-2xl ${bgColor}`}>{icon}</div>
      </div>
      <p className="text-gray-500 text-sm font-medium">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}