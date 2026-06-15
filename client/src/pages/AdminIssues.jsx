import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import api from "../services/api";
import AdminLayout from "../components/AdminLayout";
import useSEO from "../services/useSEO";

function AdminIssues() {
    useSEO({
        title: "Manage Issues",
        description: "Admin panel to review, assign, update status, and manage reported issues."
    });
    const [issues, setIssues] = useState([]);
    const navigate = useNavigate();
    useEffect(() => {
        fetchIssues();
    }, []);
    const fetchIssues = async () => {
        try {
            const res = await api.get("/issues");
            setIssues(res.data);
        } catch (error) {
            console.error(error);
        }
    };
    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: "Delete Issue?",
            text: "Are you sure you want to delete this issue?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#dc2626",
            cancelButtonColor: "#6b7280",
        });
        if (!result.isConfirmed) return;
        try {
            await api.delete(`/issues/${id}`);
            toast.success(
                "Issue deleted successfully"
            );
            fetchIssues();
        } catch (error) {
            toast.error(
                "Failed to delete issue"
            );
        }
    };
    return (
        <AdminLayout>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-4xl font-bold text-slate-800">
                        Issue Management
                    </h1>
                    <p className="text-gray-500 mt-2">
                        Manage and assign reported issues.
                    </p>
                </div>
            </div>
            <div className="hidden md:block bg-white rounded-xl shadow overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-100">
                        <tr>
                            <th className="p-4 text-left">
                                Title
                            </th>
                            <th className="p-4 text-left">
                                Raised By
                            </th>
                            <th className="p-4 text-left">
                                Assigned To
                            </th>
                            <th className="p-4 text-left">
                                Status
                            </th>
                            <th className="p-4 text-left">
                                Action
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {issues.map((issue) => (
                            <tr
                                key={issue._id}
                                className="border-b"
                            >
                                <td className="p-4">
                                    {issue.title}
                                </td>
                                <td className="p-4">
                                    {issue.raisedBy?.name || "-"}
                                </td>
                                <td className="p-4">
                                    {issue.assignedTo?.name ||
                                        "Not Assigned"}
                                </td>
                                <td className="p-4">
                                    {issue.status}
                                </td>
                                <td className="p-4">
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() =>
                                                navigate(`/admin-issue/${issue._id}`)
                                            }
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
                                        >
                                            Manage
                                        </button>
                                        <button
                                            onClick={() =>
                                                handleDelete(issue._id)
                                            }
                                            className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg"
                                            aria-label={`Delete issue ${issue.title}`}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="block md:hidden space-y-4">
                {issues.map((issue) => (
                    <div key={issue._id} className="bg-white p-5 rounded-xl shadow border border-gray-100">
                        <div className="flex justify-between items-start gap-2 mb-3">
                            <h3 className="font-bold text-slate-800 text-base leading-tight">
                                {issue.title}
                            </h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                issue.status === "Resolved" 
                                    ? "bg-green-100 text-green-700" 
                                    : issue.status === "Open" 
                                        ? "bg-blue-100 text-blue-700" 
                                        : "bg-orange-100 text-orange-700"
                            }`}>
                                {issue.status}
                            </span>
                        </div>
                        <div className="space-y-1 text-sm text-gray-600 mb-4">
                            <p><span className="font-semibold text-slate-700">Raised By:</span> {issue.raisedBy?.name || "-"}</p>
                            <p><span className="font-semibold text-slate-700">Assigned To:</span> {issue.assignedTo?.name || "Not Assigned"}</p>
                        </div>
                        <div className="flex gap-3 pt-2 border-t border-gray-100">
                            <button
                                onClick={() => navigate(`/admin-issue/${issue._id}`)}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium text-sm transition"
                            >
                                Manage
                            </button>
                            <button
                                onClick={() => handleDelete(issue._id)}
                                className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg flex items-center justify-center transition"
                                aria-label={`Delete issue ${issue.title}`}
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </AdminLayout>
    );
}

export default AdminIssues;