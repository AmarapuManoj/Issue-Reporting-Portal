import { useEffect, useState } from "react";
import api from "../services/api";
import AdminLayout from "../components/AdminLayout";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { Pencil, Trash2 } from "lucide-react";
import useSEO from "../services/useSEO";

function AdminEmployees() {
    useSEO({
        title: "Manage Employees",
        description: "Admin area to browse, edit, and delete employee profiles and permissions."
    });
    const [employees, setEmployees] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [showModal, setShowModal] = useState(false);
    useEffect(() => {
        fetchEmployees();
    }, []);
    const fetchEmployees = async () => {
        const res = await api.get("/auth/employees");
        setEmployees(res.data);
    };
    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: "Delete Employee?",
            text:
                "This action cannot be undone.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
            confirmButtonText:
                "Delete",
        });
        if (!result.isConfirmed) return;
        try {
            await api.delete(
                `/auth/employee/${id}`
            );
            toast.success(
                "Employee Deleted"
            );
            fetchEmployees();
        } catch (error) {
            toast.error(
                "Delete Failed"
            );
        }
    };
    const handleEdit = (employee) => {
        setSelectedEmployee(employee);
        setShowModal(true);
    };
    const saveEmployee =
        async () => {
            try {
                await api.put(
                    `/auth/employee/${selectedEmployee._id}`,
                    selectedEmployee
                );
                toast.success(
                    "Employee Updated"
                );
                setShowModal(false);
                fetchEmployees();
            } catch (error) {
                toast.error(
                    "Update Failed"
                );
            }
        };
    return (
        <AdminLayout>
            <h1 className="text-3xl font-bold mb-6">
                Employees
            </h1>
            <div className="hidden md:block bg-white rounded-xl shadow">
                <table className="w-full">
                    <thead>
                        <tr className="border-b bg-gray-50">
                            <th className="p-4 text-left">Name</th>
                            <th className="p-4 text-left">Email</th>
                            <th className="p-4 text-left">Role</th>
                            <th className="p-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {employees.map((emp) => (
                            <tr
                                key={emp._id}
                                className="border-b"
                            >
                                <td className="p-4">
                                    {emp.name}
                                </td>
                                <td className="p-4">
                                    {emp.email}
                                </td>
                                <td className="p-4">
                                    <span
                                        className={`px-3 py-1 rounded-full text-sm ${emp.role === "admin"
                                            ? "bg-red-100 text-red-700"
                                            : "bg-blue-100 text-blue-700"
                                            }`}
                                    >
                                        {emp.role}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <div className="flex justify-center gap-4">
                                        <button
                                            onClick={() => handleEdit(emp)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg"
                                            aria-label={`Edit ${emp.name}`}
                                        >
                                            <Pencil size={18} />
                                        </button>
                                        <button
                                            onClick={() =>
                                                handleDelete(emp._id)
                                            }
                                            className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg"
                                            aria-label={`Delete ${emp.name}`}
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
                {employees.map((emp) => (
                    <div key={emp._id} className="bg-white p-5 rounded-xl shadow border border-gray-100">
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="font-bold text-slate-800 text-lg">
                                {emp.name}
                            </h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                emp.role === "admin" 
                                    ? "bg-red-100 text-red-700" 
                                    : "bg-blue-100 text-blue-700"
                            }`}>
                                {emp.role}
                            </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-4">{emp.email}</p>
                        <div className="flex gap-3 pt-2 border-t border-gray-100">
                            <button
                                onClick={() => handleEdit(emp)}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition"
                                aria-label={`Edit ${emp.name}`}
                            >
                                <Pencil size={16} /> Edit
                            </button>
                            <button
                                onClick={() => handleDelete(emp._id)}
                                className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg flex items-center justify-center transition"
                                aria-label={`Delete ${emp.name}`}
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            {showModal && (
                <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-xl w-full max-w-md mx-4">
                        <h2 className="text-2xl font-bold mb-5">
                            Edit Employee
                        </h2>
                        <div className="mb-4">
                            <label htmlFor="edit-employee-name" className="block text-sm font-semibold text-slate-700 mb-2">
                                Employee Name
                            </label>
                            <input
                                id="edit-employee-name"
                                type="text"
                                value={
                                    selectedEmployee?.name
                                }
                                onChange={(e) =>
                                    setSelectedEmployee({
                                        ...selectedEmployee,
                                        name:
                                            e.target.value,
                                    })
                                }
                                className="w-full border rounded-lg p-3"
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label htmlFor="edit-employee-email" className="block text-sm font-semibold text-slate-700 mb-2">
                                Employee Email
                            </label>
                            <input
                                id="edit-employee-email"
                                type="email"
                                value={
                                    selectedEmployee?.email
                                }
                                onChange={(e) =>
                                    setSelectedEmployee({
                                        ...selectedEmployee,
                                        email:
                                            e.target.value,
                                    })
                                }
                                className="w-full border rounded-lg p-3"
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label htmlFor="edit-employee-role" className="block text-sm font-semibold text-slate-700 mb-2">
                                Employee Role
                            </label>
                            <select
                                id="edit-employee-role"
                                value={
                                    selectedEmployee?.role
                                }
                                onChange={(e) =>
                                    setSelectedEmployee({
                                        ...selectedEmployee,
                                        role:
                                            e.target.value,
                                    })
                                }
                                className="w-full border rounded-lg p-3 text-slate-800"
                            >
                            <option value="user">
                                User
                            </option>
                            <option value="admin">
                                Admin
                            </option>
                        </select>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() =>
                                    setShowModal(false)
                                }
                                className="bg-gray-300 px-5 py-2 rounded-lg"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={saveEmployee}
                                className="bg-blue-600 text-white px-5 py-2 rounded-lg"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}

export default AdminEmployees;