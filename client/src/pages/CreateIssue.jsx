import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import UserLayout from "../components/UserLayout";
import useSEO from "../services/useSEO";

function CreateIssue() {
  useSEO({
    title: "Create Issue",
    description: "Submit a new operational issue or technical request for tracking and resolution."
  });

  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [relatedTo, setRelatedTo] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "Medium",
  });
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };
  useEffect(() => {
    fetchEmployees();
  }, []);
  const fetchEmployees = async () => {
    try {
      const res = await api.get("/auth/employees");
      setEmployees(res.data);
    } catch (error) {
      console.error(error);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const issueData = {
        ...formData,
        relatedTo,
        raisedBy: localStorage.getItem("userId"),
      };
      await api.post("/issues", issueData);
      toast.success("Issue Created Successfully");
      navigate("/issues");
    } catch (error) {
      console.error(error);
      toast.error("Failed to create issue");
    }
  };
  return (
    <UserLayout>
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 sm:p-8 mb-6 sm:mb-8">
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-4xl font-bold text-slate-800">
              Create New Issue
            </h1>
            <p className="text-sm sm:text-base text-gray-500 mt-2">
              Submit a new issue for tracking and resolution.
            </p>
          </div>
          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            <div>
              <label htmlFor="issue-title" className="block text-sm font-medium text-gray-700 mb-2">
                Issue Title
              </label>
              <input
                id="issue-title"
                type="text"
                name="title"
                placeholder="Enter issue title"
                value={formData.title}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 pr-10 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="mb-6">
              <label htmlFor="issue-related" className="block text-sm font-medium text-gray-700 mb-2">
                Related To
              </label>
              <select
                id="issue-related"
                value={relatedTo}
                onChange={(e) =>
                  setRelatedTo(e.target.value)
                }
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
              >
                <option value="">
                  Select Employee
                </option>
                {employees
                  .filter(
                    (emp) =>
                      emp.email !==
                      localStorage.getItem(
                        "userEmail"
                      )
                  )
                  .map((emp) => (
                    <option
                      key={emp._id}
                      value={emp.name}
                    >
                      {emp.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label htmlFor="issue-description" className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                id="issue-description"
                name="description"
                placeholder="Describe the issue in detail"
                value={formData.description}
                onChange={handleChange}
                rows="6"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label htmlFor="issue-priority" className="block text-sm font-medium text-gray-700 mb-2">
                Priority
              </label>
              <select
                id="issue-priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <button
                type="submit"
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition"
              >
                Submit Issue
              </button>
              <button
                type="button"
                onClick={() => navigate("/issues")}
                className="w-full sm:w-auto bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-lg transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
        <div className="mb-6 sm:mb-8">
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-slate-800 hover:bg-slate-900 text-white px-5 py-2 rounded-lg transition"
          >
            Back to Dashboard </button> </div>
      </div>
    </UserLayout>
  );
}

export default CreateIssue;
