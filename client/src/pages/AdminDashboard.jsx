import { useEffect, useState } from "react";
import {
    LayoutDashboard,
    AlertCircle,
    Clock3,
    CheckCircle,
    Users,
    Settings,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import AdminLayout from "../components/AdminLayout";
import useSEO from "../services/useSEO";

function AdminDashboard() {
    useSEO({
        title: "Admin Dashboard",
        description: "Overview dashboard for portal administration. Monitor stats and check recent activities."
    });

    const navigate = useNavigate();
    const [issues, setIssues] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        open: 0,
        progress: 0,
        resolved: 0,
    });
    useEffect(() => {
        fetchStats();
    }, []);
    const fetchStats = async () => {
        try {
            const issueRes = await api.get("/issues");
            const employeeRes =
                await api.get("/auth/employees");
            const issueData = issueRes.data;
            setIssues(issueData);
            setEmployees(employeeRes.data);
            setStats({
                total: issueData.length,
                open: issueData.filter(
                    (i) => i.status === "Open"
                ).length,
                progress: issueData.filter(
                    (i) => i.status === "In Progress"
                ).length,
                resolved: issueData.filter(
                    (i) => i.status === "Resolved"
                ).length,
            });
        } catch (error) {
            console.error(error);
        }
    };
    return (
        <AdminLayout>
            <h1 className="text-2xl sm:text-4xl font-bold mb-6">
                Admin Dashboard
            </h1>
            <section className="bg-white rounded-xl shadow p-6 mb-6">
                <h2 className="text-xl sm:text-2xl font-bold">
                    Welcome Back,{" "}
                    {localStorage.getItem("userName")}
                </h2>
                <p className="text-sm sm:text-base text-slate-500 mt-2">
                    Monitor employees, track issues and
                    manage system operations efficiently.
                </p>
            </section>
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" aria-label="Statistics">
                <div className="bg-white rounded-xl p-6 shadow">
                    <h3 className="text-slate-600">Total Issues</h3>
                    <p className="text-3xl sm:text-4xl font-bold mt-2">
                        {stats.total}
                    </p>
                </div>
                <div className="bg-white rounded-xl p-6 shadow">
                    <h3 className="text-slate-600">Open</h3>
                    <p className="text-3xl sm:text-4xl font-bold text-blue-600 mt-2">
                        {stats.open}
                    </p>
                </div>
                <div className="bg-white rounded-xl p-6 shadow">
                    <h3 className="text-slate-600">In Progress</h3>
                    <p className="text-3xl sm:text-4xl font-bold text-orange-500 mt-2">
                        {stats.progress}
                    </p>
                </div>
                <div className="bg-white rounded-xl p-6 shadow">
                    <h3 className="text-slate-600">Resolved</h3>
                    <p className="text-3xl sm:text-4xl font-bold text-green-600 mt-2">
                        {stats.resolved}
                    </p>
                </div>
            </section>
            <section className="bg-white rounded-xl shadow p-6 mt-8">
                <h2 className="text-xl font-bold mb-4">
                    Recent Issues
                </h2>
                <div className="space-y-3">
                    {issues
                        .slice(0, 5)
                        .map((issue) => (
                            <div
                                key={issue._id}
                                className="flex justify-between border-b pb-3 gap-4 min-w-0"
                            >
                                <span className="truncate flex-1">
                                    {issue.title}
                                </span>
                                <span className="text-slate-500 flex-shrink-0">
                                    {issue.status}
                                </span>
                            </div>
                        ))}
                </div>
            </section>
            <div className="bg-white rounded-xl shadow p-6 mt-8">
                <h2 className="text-xl font-bold mb-4">
                    Quick Actions
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <button
                        onClick={() =>
                            navigate(
                                "/admin-employees"
                            )
                        }
                        className="bg-blue-600 text-white py-3 rounded-lg"
                    >
                        Manage Employees
                    </button>
                    <button
                        onClick={() =>
                            navigate("/admin-issues")
                        }
                        className="bg-green-600 text-white py-3 rounded-lg"
                    >
                        Manage Issues
                    </button>
                    <button
                        onClick={() =>
                            navigate(
                                "/admin-settings"
                            )
                        }
                        className="bg-slate-800 text-white py-3 rounded-lg"
                    >
                        Settings
                    </button>
                </div>
            </div>
        </AdminLayout>
    );
}

export default AdminDashboard;