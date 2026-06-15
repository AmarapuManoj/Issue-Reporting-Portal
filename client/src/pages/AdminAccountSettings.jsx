import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import AdminLayout from "../components/AdminLayout";
import api from "../services/api";
import useSEO from "../services/useSEO";

function AdminAccount() {
    useSEO({
        title: "Admin Account Settings",
        description: "Configure your administrator profile, update passwords, and manage two-factor authentication."
    });
    const [fullName, setFullName] = useState(
        localStorage.getItem("userName") || ""
    );
    const [email, setEmail] = useState(
        localStorage.getItem("userEmail") || ""
    );
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
    const [tempTwoFactorEnabled, setTempTwoFactorEnabled] = useState(false);
    const [role, setRole] = useState(localStorage.getItem("role") || "");

    const userId = localStorage.getItem("userId");

    useEffect(() => {
        if (userId) {
            fetchProfile();
        }
    }, [userId]);

    const fetchProfile = async () => {
        try {
            const res = await api.get(`/auth/profile/${userId}`);
            setFullName(res.data.name);
            setEmail(res.data.email);
            setTwoFactorEnabled(res.data.adminTwoFactorEnabled || false);
            setTempTwoFactorEnabled(res.data.adminTwoFactorEnabled || false);
            setRole(res.data.role || "");
        } catch (error) {
            toast.error("Failed to load profile settings");
        }
    };

    const handleProfileUpdate = async () => {
        try {
            const res = await api.put(`/auth/profile/${userId}`, {
                name: fullName,
                email: email,
            });
            localStorage.setItem("userName", res.data.name);
            localStorage.setItem("userEmail", res.data.email);
            toast.success("Profile Updated Successfully");
        } catch (error) {
            toast.error("Failed to update profile");
        }
    };

    const handlePasswordUpdate = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            toast.error("All password fields are required");
            return;
        }
        if (newPassword !== confirmPassword) {
            toast.error("Passwords Do Not Match");
            return;
        }
        try {
            await api.put(`/auth/change-password/${userId}`, {
                currentPassword,
                newPassword,
            });
            toast.success("Password Updated Successfully");
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (error) {
            toast.error(error.response?.data?.message || "Password update failed");
        }
    };

    const handleToggleLocal = () => {
        setTempTwoFactorEnabled(!tempTwoFactorEnabled);
    };

    const handleSave2FA = async () => {
        if (role !== "admin") return;
        try {
            await api.put(`/auth/profile/${userId}`, {
                adminTwoFactorEnabled: tempTwoFactorEnabled,
            });
            setTwoFactorEnabled(tempTwoFactorEnabled);
            toast.success("2FA settings saved successfully");
        } catch (error) {
            toast.error("Failed to update 2FA setting");
        }
    };

    return (
        <AdminLayout>
            <h1 className="text-3xl sm:text-4xl font-bold mb-8">
                Admin Settings
            </h1>

            <div className="bg-white rounded-xl shadow p-6 sm:p-8 mb-8">
                <h2 className="text-2xl font-semibold mb-6">
                    Administrator Profile
                </h2>

                <div className="space-y-4">
                    <div className="mb-4">
                        <label htmlFor="admin-profile-name" className="block text-sm font-semibold text-slate-700 mb-2">
                            Administrator Name
                        </label>
                        <input
                            id="admin-profile-name"
                            value={fullName}
                            onChange={(e) =>
                                setFullName(e.target.value)
                            }
                            className="w-full border rounded-lg p-3"
                            placeholder="Full Name"
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="admin-profile-email" className="block text-sm font-semibold text-slate-700 mb-2">
                            Administrator Email
                        </label>
                        <input
                            id="admin-profile-email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            className="w-full border rounded-lg p-3"
                            placeholder="Email"
                            required
                        />
                    </div>

                    <button
                        onClick={handleProfileUpdate}
                        className="w-full sm:w-auto bg-green-600 text-white px-6 py-3 rounded-lg font-semibold"
                    >
                        Update Profile
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow p-6 sm:p-8 mb-8">
                <h2 className="text-2xl font-semibold mb-6">
                    Security Settings
                </h2>

                <div className="space-y-4">
                    <div className="mb-4">
                        <label htmlFor="admin-current-password" className="block text-sm font-semibold text-slate-700 mb-2">
                            Current Password
                        </label>
                        <input
                            id="admin-current-password"
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="w-full border rounded-lg p-3"
                            placeholder="Current Password"
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="admin-new-password" className="block text-sm font-semibold text-slate-700 mb-2">
                            New Password
                        </label>
                        <input
                            id="admin-new-password"
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full border rounded-lg p-3"
                            placeholder="New Password"
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="admin-confirm-password" className="block text-sm font-semibold text-slate-700 mb-2">
                            Confirm Password
                        </label>
                        <input
                            id="admin-confirm-password"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full border rounded-lg p-3"
                            placeholder="Confirm Password"
                        />
                    </div>

                    <button
                        onClick={handlePasswordUpdate}
                        className="w-full sm:w-auto bg-red-600 text-white px-6 py-3 rounded-lg font-semibold"
                    >
                        Change Password
                    </button>
                </div>
            </div>

            {role === "admin" && (
                <div className="bg-white rounded-xl shadow p-6 sm:p-8 mb-8">
                    <h2 className="text-2xl font-semibold mb-2">
                        Two-Factor Authentication (2FA)
                    </h2>
                    <p className="text-sm text-slate-500 mb-6">
                        Enable an additional email verification step for administrator login security.
                    </p>

                    <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-slate-50 rounded-lg border border-slate-100 gap-4">
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-slate-800 text-base">
                                    Enable OTP verification for Admin Login
                                </p>
                                <p className="text-sm text-slate-500 mt-1">
                                    Forces a 6-digit code via email on every login attempt.
                                </p>
                            </div>
                            <div className="flex-shrink-0">
                                <button
                                    onClick={handleToggleLocal}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none ${
                                        tempTwoFactorEnabled ? "bg-blue-600" : "bg-gray-200"
                                    }`}
                                    aria-label="Toggle Two Factor Authentication"
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                                            tempTwoFactorEnabled ? "translate-x-6" : "translate-x-1"
                                        }`}
                                    />
                                </button>
                            </div>
                        </div>

                        <button
                            onClick={handleSave2FA}
                            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition font-semibold"
                        >
                            Save Changes
                        </button>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl shadow p-6 sm:p-8">
                <h2 className="text-2xl font-semibold mb-6">
                    System Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                        <p className="text-gray-500">
                            Version
                        </p>
                        <p className="font-semibold">
                            v1.0.0
                        </p>
                    </div>

                    <div>
                        <p className="text-gray-500">
                            Server Status
                        </p>
                        <p className="font-semibold text-green-600">
                            Online
                        </p>
                    </div>

                    <div>
                        <p className="text-gray-500">
                            Database
                        </p>
                        <p className="font-semibold text-green-600">
                            Connected
                        </p>
                    </div>

                    <div>
                        <p className="text-gray-500">
                            Environment
                        </p>
                        <p className="font-semibold">
                            Production
                        </p>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}

export default AdminAccount;