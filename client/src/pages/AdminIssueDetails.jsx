import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import AdminLayout from "../components/AdminLayout";
import useSEO from "../services/useSEO";

function IssueDetails() {
    useSEO({
        title: "Admin Issue Details",
        description: "View and edit issue details, comments history, assignment, and resolution status."
    });

    const { id } = useParams();
    const navigate = useNavigate();

    const getRoleFromToken = () => {
        const token = localStorage.getItem("token");
        if (!token) return null;
        try {
            const base64Url = token.split(".")[1];
            const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
            const jsonPayload = decodeURIComponent(
                atob(base64)
                    .split("")
                    .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                    .join("")
            );
            return JSON.parse(jsonPayload).role;
        } catch (e) {
            return null;
        }
    };

    const tokenRole = getRoleFromToken();
    const storedRole = localStorage.getItem("role");
    const role = (tokenRole || storedRole || "").toLowerCase().trim();

    const [issue, setIssue] = useState(null);
    const [comment, setComment] = useState("");
    const [users, setUsers] = useState([]);
    const [assignedTo, setAssignedTo] = useState("");
    const fetchIssue = async () => {
        try {
            const res = await api.get(`/issues/${id}`);
            setIssue(res.data);
            if (res.data.assignedTo) {
                setAssignedTo(res.data.assignedTo._id || res.data.assignedTo);
            }
        } catch (err) {
            console.error(err);
        }
    };
    useEffect(() => {
        fetchIssue();
        if (role === "admin") {
            fetchUsers();
        }
    }, [role]);
    const fetchUsers = async () => {
        try {
            const res = await api.get(
                "/auth/employees"
            );
            const currentUser =
                localStorage.getItem("userId");
            const filtered =
                res.data.filter(
                    (u) => u._id !== currentUser
                );
            setUsers(filtered);
        } catch (err) {

            console.error(err);
        }
    };
    if (!issue) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-[70vh]">
                    <h1 className="text-2xl font-semibold text-gray-600">
                        Loading Issue...
                    </h1>
                </div>
            </AdminLayout>
        );
    }
    const getPriorityColor = (priority) => {
        switch (priority) {
            case "High":
                return "bg-red-100 text-red-700";
            case "Medium":
                return "bg-yellow-100 text-yellow-700";
            case "Low":
                return "bg-green-100 text-green-700";
            case "Critical":
                return "bg-red-200 text-red-800";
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
        <AdminLayout>
            <div className="max-w-6xl mx-auto px-4 py-6 sm:p-8">
                <div className="mb-6">
                    <button
                        onClick={() => navigate("/admin-issues")}
                        className="bg-slate-800 hover:bg-slate-900 text-white px-5 py-2 rounded-lg transition"
                    >
                        Back to Issues </button> </div>
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 sm:p-8">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-6">
                        <div className="min-w-0 flex-1">
                            <h1 className="text-2xl sm:text-4xl font-bold text-slate-800 break-words">
                                {issue.title}
                            </h1>
                            <p className="mt-4 text-gray-600 leading-relaxed">
                                {issue.description}
                            </p>
                            <div className="mt-4 text-sm text-gray-600 space-y-1">
                                <p>
                                    <span className="font-semibold">
                                        Raised By:
                                    </span>{" "}
                                    {issue.raisedBy?.name || "Unknown"}
                                </p>
                                <p>
                                    <span className="font-semibold">
                                        Assigned To:
                                    </span>{" "}
                                    {issue.assignedTo?.name || "Not Assigned"}
                                </p>
                            </div>
                        </div>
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
                    </div>
                    {role === "admin" ? (
                        <div className="border-t pt-6">
                            <h2 className="text-xl font-semibold mb-4">
                                Update Status
                            </h2>
                            <select
                                id="update-status-admin"
                                value={issue.status}
                                onChange={async (e) => {
                                    try {
                                        const res = await api.put(
                                            `/issues/${id}`,
                                            {
                                                status: e.target.value,
                                            }
                                        );
                                        setIssue(res.data);
                                        toast.success("Status Updated");
                                    } catch (err) {
                                        console.error(err);
                                    }
                                }}
                                className="w-full sm:w-auto border border-gray-300 rounded-lg px-4 py-2 text-slate-800"
                                aria-label="Update status"
                            >
                                <option>Open</option>
                                <option>In Progress</option>
                                <option>Resolved</option>
                            </select>
                            <div className="mt-8">
                                <h2 className="text-xl font-semibold mb-4">
                                    Assign Employee
                                </h2>
                                <div className="flex flex-col gap-2">
                                    <div className="flex flex-col sm:flex-row gap-3">
                                        <select
                                            id="assign-employee-admin"
                                            value={assignedTo}
                                            onChange={(e) =>
                                                setAssignedTo(e.target.value)
                                            }
                                            className="w-full sm:w-auto border border-gray-300 rounded-lg px-4 py-2 text-slate-800"
                                            aria-label="Assign employee"
                                        >
                                            <option value="">
                                                Select Employee
                                            </option>
                                            {users.length === 0 ? (
                                                <option disabled>No employees available</option>
                                            ) : (
                                                users.map((user) => (
                                                    <option
                                                        key={user._id}
                                                        value={user._id}
                                                    >
                                                        {user.name}
                                                    </option>
                                                ))
                                            )}
                                        </select>
                                    <button
                                        onClick={async () => {
                                            try {
                                                const res =
                                                    await api.put(
                                                        `/issues/${id}/assign`,
                                                        {
                                                            assignedTo,
                                                        }
                                                    );
                                                setIssue(res.data);
                                                toast.success(
                                                    "Employee Assigned Successfully"
                                                );
                                            } catch (error) {
                                                console.error(error);
                                                toast.error(
                                                    "Assignment Failed"
                                                );
                                            }
                                        }}
                                        className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg"
                                    >
                                        Assign
                                    </button>
                                </div>
                                {users.length === 0 && (
                                    <p className="text-xs text-red-500 mt-1">
                                        No employees found in system to assign.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                        <div className="border-t pt-6">
                            <h2 className="text-xl font-semibold mb-4">
                                Current Status
                            </h2>
                            <span
                                className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(
                                    issue.status
                                )}`}
                            >
                                {issue.status}
                            </span>
                        </div>
                    )}
                    <div className="border-t mt-8 pt-8">
                        <h2 className="text-2xl font-semibold mb-5">
                            Comments
                        </h2>
                        <div className="flex flex-col sm:flex-row gap-3 mb-5">
                            <input
                                id="comment-input-admin"
                                type="text"
                                placeholder="Add a comment..."
                                value={comment}
                                onChange={(e) =>
                                    setComment(e.target.value)
                                }
                                className="border border-gray-300 rounded-lg px-4 py-3 flex-1 w-full"
                                aria-label="Add a comment"
                            />
                            <button
                                onClick={async () => {
                                    try {
                                        const res = await api.post(
                                            `/issues/${id}/comment`,
                                            {
                                                text: comment,
                                            }
                                        );
                                        setIssue(res.data);
                                        setComment("");
                                        toast.success("Comment Added");
                                    }
                                    catch (err) {
                                        console.error(err);
                                    }
                                }}
                                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg transition"
                            >
                                Add Comment
                            </button>
                        </div>
                        {issue.comments.length === 0 ? (
                            <div className="bg-gray-50 p-4 rounded-lg text-gray-500">
                                No comments yet
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {issue.comments.map(
                                    (comment, index) => (
                                        <div
                                            key={index}
                                            className="bg-gray-50 border border-gray-200 p-4 rounded-lg break-words"
                                        >
                                            {comment.text}
                                        </div>
                                    )
                                )}
                            </div>
                        )}
                    </div>
                    <div className="border-t mt-8 pt-8">
                        <h2 className="text-2xl font-semibold mb-5">
                            Resolution History
                        </h2>
                        {issue.history.length === 0 ? (
                            <div className="bg-gray-50 p-4 rounded-lg text-gray-500">
                                No history available
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {issue.history.map(
                                    (item, index) => (
                                        <div
                                            key={index}
                                            className="bg-gray-50 border border-gray-200 p-4 rounded-lg break-words"
                                        >
                                            {item.action}
                                        </div>
                                    )
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}

export default IssueDetails;
