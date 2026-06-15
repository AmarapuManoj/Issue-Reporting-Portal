import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Eye, EyeOff } from "lucide-react";
import UserLayout from "../components/UserLayout";
import api from "../services/api";
import useSEO from "../services/useSEO";

function Profile() {
    useSEO({
        title: "User Profile",
        description: "View and edit your employee profile details, credentials, and account settings."
    });
    const navigate = useNavigate();
    const userName = localStorage.getItem("userName")
    const userEmail = localStorage.getItem("userEmail")
    if (!localStorage.getItem("token")) {
        return null;
    }
    const [editingName, setEditingName] = useState(false);
    const [editingEmail, setEditingEmail] = useState(false);
    const [name, setName] = useState(userName);
    const [email, setEmail] = useState(userEmail);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const initials = userName
        .split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase();
    const handleLogout = () => {
        const role =
            localStorage.getItem("role");
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("userName");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("role");
        if (role === "admin") {
            navigate("/admin", {
                replace: true,
            });
        } else {
            navigate("/login", {
                replace: true,
            });
        }
        window.location.reload();
    };
    const saveProfile = async () => {
        try {
            const userId =
                localStorage.getItem("userId");
            const res = await api.put(
                `/auth/profile/${userId}`,
                {
                    name,
                    email,
                }
            );
            localStorage.setItem(
                "userName",
                res.data.name
            );
            localStorage.setItem(
                "userEmail",
                res.data.email
            );
            toast.success("Profile updated successfully");
            setEditingName(false);
            setEditingEmail(false);
        } catch (error) {
            console.error(error);
            toast.error("Failed to update profile");
        }
    };
    const updatePassword = async () => {
        try {

            if (
                newPassword !==
                confirmPassword
            ) {
                toast.error(
                    "Passwords do not match"
                );
                return;
            }
            const userId =
                localStorage.getItem(
                    "userId"
                );
            await api.put(
                `/auth/change-password/${userId}`,
                {
                    currentPassword,
                    newPassword,
                }
            );
            toast.success(
                "Password updated successfully"
            );
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setShowPasswordForm(
                false
            );
        } catch (error) {
            toast.error(
                error.response?.data
                    ?.message ||
                "Failed to update password"
            );
        }
    };
    return (
        <UserLayout>
            <div className="max-w-5xl mx-auto">
                <div className="mb-6 sm:mb-10">
                    <p className="text-xs sm:text-sm font-semibold tracking-[0.25em] text-slate-500 uppercase mb-4">
                        Profile Settings
                    </p>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-4">
                        Manage Your Profile
                    </h1>
                    <p className="text-base sm:text-xl text-slate-600 leading-relaxed">
                        View and manage your personal account information.
                    </p>
                </div>
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-10 mb-6 sm:mb-8">
                    <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-blue-500 text-white flex items-center justify-center text-2xl sm:text-3xl font-bold flex-shrink-0">
                            {initials}
                        </div>
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                                {userName}
                            </h2>
                            <p className="text-base sm:text-lg text-slate-500 mt-1 sm:mt-2">
                                {userEmail}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-10">
                    <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-6 sm:mb-8">
                        Personal Information
                    </h3>
                    <div className="space-y-6 sm:space-y-8">
                        <div>
                            <label htmlFor="profile-name" className="block text-sm font-semibold text-slate-600 mb-3 uppercase tracking-wide">
                                Full Name
                            </label>
                            <div className="flex flex-col sm:grid sm:grid-cols-[1fr_90px] gap-3 sm:gap-4">
                                <input
                                    id="profile-name"
                                    type="text"
                                    value={name}
                                    onChange={(e) =>
                                        setName(e.target.value)
                                    }
                                    readOnly={!editingName}
                                    className="flex-1 border border-gray-200 rounded-2xl px-5 py-4 bg-slate-50 text-slate-700 w-full"
                                />
                                <button
                                    onClick={() => {
                                        if (editingName) {
                                            saveProfile();
                                        }
                                        setEditingName(!editingName);
                                    }}
                                    className="w-full sm:w-[90px] h-[55px] bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition flex-shrink-0"
                                >
                                    {editingName ? "Save" : "Edit"}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="profile-email" className="block text-sm font-semibold text-slate-600 mb-3 uppercase tracking-wide">
                                Email Address
                            </label>
                            <div className="flex flex-col sm:grid sm:grid-cols-[1fr_90px] gap-3 sm:gap-4">
                                <input
                                    id="profile-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    readOnly={!editingEmail}
                                    className="flex-1 border border-gray-200 rounded-2xl px-5 py-4 bg-slate-50 text-slate-700 w-full"
                                />
                                <button
                                    onClick={() => {
                                        if (editingEmail) {
                                            saveProfile();
                                        }
                                        setEditingEmail(!editingEmail);
                                    }}
                                    className="w-full sm:w-[90px] h-[55px] bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition flex-shrink-0"
                                >
                                    {editingEmail ? "Save" : "Edit"}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="profile-password-display" className="block text-sm font-semibold text-slate-600 mb-3 uppercase tracking-wide">
                                Password
                            </label>
                            <div className="flex flex-col sm:grid sm:grid-cols-[1fr_90px] gap-3 sm:gap-4">
                                <input
                                    id="profile-password-display"
                                    type="password"
                                    value="************"
                                    readOnly
                                    className="flex-1 border border-gray-200 rounded-2xl px-5 py-4 bg-slate-50 text-slate-700 w-full"
                                />
                                <button
                                    onClick={() =>
                                        setShowPasswordForm(
                                            !showPasswordForm
                                        )
                                    }
                                    className="w-full sm:w-[94px] h-[55px] bg-blue-600 hover:bg-blue-700 text-white rounded-2xl transition flex-shrink-0"
                                >
                                    Change
                                </button>
                            </div>
                            {showPasswordForm && (
                                <div className="mt-6 bg-slate-50 border border-slate-200 rounded-2xl p-6">
                                    <h3 className="font-semibold text-slate-800 mb-5">
                                        Change Password
                                    </h3>
                                    <div className="space-y-4">
                                        <div className="relative">
                                            <input
                                                id="current-password"
                                                type={
                                                    showCurrentPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                placeholder="Current Password"
                                                value={currentPassword}
                                                onChange={(e) =>
                                                    setCurrentPassword(
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12"
                                                aria-label="Current Password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowCurrentPassword(
                                                        !showCurrentPassword
                                                     )
                                                }
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                                                aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                                            >
                                                {showCurrentPassword ? (
                                                    <EyeOff size={20} />
                                                ) : (
                                                    <Eye size={20} />
                                                )}
                                            </button>
                                        </div>
                                        <div className="relative">
                                            <input
                                                id="new-password"
                                                type={
                                                    showNewPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                placeholder="New Password"
                                                value={newPassword}
                                                onChange={(e) =>
                                                    setNewPassword(
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12"
                                                aria-label="New Password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowNewPassword(
                                                        !showNewPassword
                                                     )
                                                }
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                                                aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                                            >
                                                {showNewPassword ? (
                                                    <EyeOff size={20} />
                                                ) : (
                                                    <Eye size={20} />
                                                )}
                                            </button>
                                        </div>
                                        <div className="relative">
                                            <input
                                                id="confirm-password"
                                                type={
                                                    showConfirmPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                placeholder="Confirm New Password"
                                                value={confirmPassword}
                                                onChange={(e) =>
                                                    setConfirmPassword(
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12"
                                                aria-label="Confirm New Password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowConfirmPassword(
                                                        !showConfirmPassword
                                                     )
                                                }
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                                                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                                            >
                                                {showConfirmPassword ? (
                                                    <EyeOff size={20} />
                                                ) : (
                                                    <Eye size={20} />
                                                )}
                                            </button>
                                        </div>
                                        <div className="flex justify-end gap-3 pt-2">
                                            <button
                                                onClick={() =>
                                                    setShowPasswordForm(false)
                                                }
                                                className="px-5 py-3 bg-gray-200 rounded-xl"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={updatePassword}
                                                className="px-5 py-3 bg-blue-600 text-white rounded-xl"
                                            >
                                                Update Password
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between mt-8 sm:mt-12">
                        <button
                            onClick={() => navigate("/dashboard")}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-8 py-4 rounded-2xl transition font-medium w-full sm:w-auto text-center"
                        >
                            Back to Dashboard
                        </button>
                        <button
                            onClick={handleLogout}
                            className="bg-red-500 hover:bg-red-600 text-white px-8 py-4 rounded-2xl transition font-medium w-full sm:w-auto text-center"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}

export default Profile;