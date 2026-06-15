import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import UserLayout from "../components/UserLayout";
import useSEO from "../services/useSEO";

function Dashboard() {
  useSEO({
    title: "Dashboard",
    description: "Welcome to your employee dashboard. Track your reported issues, submit new reports, and view resolution statuses."
  });

  const navigate = useNavigate();
  const userName =
    localStorage.getItem("userName") || "User";
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    progress: 0,
    resolved: 0,
  });
  const [recentIssues, setRecentIssues] = useState([]);
  useEffect(() => {
    fetchStats();
  }, []);
  const fetchStats = async () => {
    try {
      const res = await api.get("/issues");
      const issues = res.data;
      setStats({
        total: issues.length,
        open: issues.filter(
          (i) => i.status === "Open"
        ).length,
        progress: issues.filter(
          (i) => i.status === "In Progress"
        ).length,
        resolved: issues.filter(
          (i) => i.status === "Resolved"
        ).length,
      });
      setRecentIssues(
        issues.slice(-5).reverse()
      );
    } catch (err) {
      console.error(err);
    }
  };
  return (
    <UserLayout>
      <div className="mb-8 sm:mb-12">
        <p className="text-slate-800 font-extrabold uppercase tracking-[0.15em] mb-4">
          Dashboard Overview
        </p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-tight">
          Welcome Back, {userName}
        </h1>
        <p className="text-base sm:text-lg text-gray-600 mt-3 sm:mt-5 max-w-2xl">
          Monitor and manage reported issues, track workflow
          progress and oversee resolution activities efficiently.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 sm:mb-12">
        <div
          onClick={() => navigate("/create")}
          className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer"
        >
          <h2 className="text-xl sm:text-2xl font-bold text-emerald-600 mb-3">
            Create Issue
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Report a new issue and begin tracking its
            resolution workflow.
          </p>
        </div>
        <div
          onClick={() => navigate("/issues")}
          className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer"
        >
          <h2 className="text-xl sm:text-2xl font-bold text-indigo-800 mb-3">
            View Issues
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Browse, manage and monitor all reported
            issues across the platform.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 sm:mb-12">
        <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
          <h2 className="text-xs uppercase tracking-widest text-gray-500 font-semibold">
            Total Issues
          </h2>
          <div className="text-3xl sm:text-5xl font-bold text-slate-900 mt-4">
            {stats.total}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
          <h2 className="text-xs uppercase tracking-widest text-gray-500 font-semibold">
            Open
          </h2>
          <div className="text-3xl sm:text-5xl font-bold text-blue-600 mt-4">
            {stats.open}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
          <h2 className="text-xs uppercase tracking-widest text-gray-500 font-semibold">
            In Progress
          </h2>
          <div className="text-3xl sm:text-5xl font-bold text-orange-500 mt-4">
            {stats.progress}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
          <h2 className="text-xs uppercase tracking-widest text-gray-500 font-semibold">
            Resolved
          </h2>
          <div className="text-3xl sm:text-5xl font-bold text-green-600 mt-4">
            {stats.resolved}
          </div>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-3xl shadow-sm p-6 sm:p-8">
        <p className="uppercase tracking-widest text-slate-500 text-sm font-semibold">
          Recent Issues
        </p>
        <h2 className="text-2xl sm:text-4xl font-bold mt-2 mb-8">
          Your Latest Reports
        </h2>
        <div className="space-y-4">
          {recentIssues.length > 0 ? (
            recentIssues.map((issue) => (
              <div
                key={issue._id}
                className="flex justify-between items-center border-b pb-3 gap-4 min-w-0"
              >
                <span className="font-medium truncate flex-1">
                  {issue.title}
                </span>
                <span
                  className={`font-semibold flex-shrink-0 ${issue.status === "Resolved"
                    ? "text-green-600"
                    : issue.status === "Open"
                      ? "text-blue-600"
                      : "text-orange-500"
                    }`}
                >
                  {issue.status}
                </span>
              </div>
            ))
          ) : (
            <p className="text-slate-500">
              No issues reported yet.
            </p>
          )}
        </div>
      </div>
    </UserLayout>
  );
}

export default Dashboard;