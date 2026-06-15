import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import UserLayout from "../components/UserLayout";
import useSEO from "../services/useSEO";

function IssueList() {
  useSEO({
    title: "Issues List",
    description: "Browse and filter the complete database of reported operational issues."
  });

  const [issues, setIssues] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const navigate = useNavigate();
  useEffect(() => {
    fetchIssues();
  }, []);
  const fetchIssues = async () => {
    try {
      const res = await api.get("/issues");
      setIssues(res.data);
    }
    catch (error) {
      console.error(error);
    }
  };
  const filteredIssues = issues.filter((issue) => {
    const matchesSearch =
      issue.title
        .toLowerCase()
        .includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "All" ||
      issue.status === statusFilter;
    const matchesPriority =
      priorityFilter === "All" ||
      issue.priority === priorityFilter;
    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority
    );
  });
  const getPriorityColor = (priority) => {
    switch (priority) {
      case "High":
        return "bg-red-100 text-red-700";
      case "Medium":
        return "bg-yellow-100 text-yellow-700";
      case "Low":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };
  const getStatusColor = (status) => {
    switch (status) {
      case "Open":
        return "bg-blue-100 text-blue-700";
      case "In Progress":
        return "bg-orange-100 text-orange-700";
      case "Resolved":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };
  return (
    <UserLayout>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800">
            Issue Tracker </h1>
          <p className="text-gray-500 mt-2">
            View and manage all reported issues.
          </p>
        </div>
        <button
          onClick={() => navigate("/dashboard")}
          className="mt-4 md:mt-0 bg-slate-800 hover:bg-slate-900 text-white px-5 py-2 rounded-lg transition"
        >
          Back to Dashboard
        </button>
      </div>
      <div className="flex flex-col sm:flex-row flex-wrap gap-4 mb-8">
        <input
          id="search-issues"
          type="text"
          placeholder="Search issues..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-80 border border-gray-300 rounded-lg px-4 py-3"
          aria-label="Search issues by title"
        />
        <select
          id="filter-status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value)
          }
          className="w-full sm:w-auto border border-gray-300 rounded-lg px-4 py-3"
          aria-label="Filter issues by status"
        >
          <option>All</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Resolved</option>
        </select>
        <select
          id="filter-priority"
          value={priorityFilter}
          onChange={(e) =>
            setPriorityFilter(e.target.value)
          }
          className="w-full sm:w-auto border border-gray-300 rounded-lg px-4 py-3"
          aria-label="Filter issues by priority"
        >
          <option>All</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
          <option>Critical</option>
        </select>
        <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-3 bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm sm:ml-auto">
          <span className="text-sm font-medium text-slate-500">
            Total Issues :
          </span>
          <span className="text-xl font-bold text-slate-900">
            {filteredIssues.length}
          </span>
        </div>
      </div>
      {issues.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
          <h2 className="text-xl font-semibold">
            No Issues Found
          </h2>
          <p className="text-gray-500 mt-2">
            Create a new issue to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredIssues.map((issue) => (
            <div
              key={issue._id}
              onClick={() =>
                navigate(`/issue/${issue._id}`)
              }
              className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
            >
              <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl sm:text-2xl font-semibold text-slate-800 break-words">
                    {issue.title}
                  </h2>
                  <p className="text-gray-600 mt-3 break-words">
                    {issue.description}
                  </p>
                </div>
                <div className="flex flex-col items-start md:items-end gap-2 w-full md:w-auto">
                  <div className="flex flex-wrap gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(
                        issue.priority
                      )}`}
                    >
                      {issue.priority} Priority
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                        issue.status
                      )}`}
                    >
                      {issue.status}
                    </span>
                  </div>
                  <div className="text-sm text-slate-700">
                    <span className="semibold">
                      Reported By:
                    </span>{" "}
                    {issue.raisedBy?.name || "Unknown"}
                  </div>
                  <div className="text-xs text-gray-400">
                    Created:
                    {" "}
                    {new Date(
                      issue.createdAt
                    ).toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-400">
                    Updated:{" "}
                    {new Date(
                      issue.updatedAt
                    ).toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="mt-5 text-sm text-gray-400">
                Click to view details →
              </div>
            </div>
          ))}
        </div>
      )}
    </UserLayout>
  );
}

export default IssueList;
