import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { Eye, EyeOff } from "lucide-react";
import axios from "axios";
import useSEO from "../services/useSEO";

function Login() {
    useSEO({
        title: "Admin Login",
        description: "Access the Administrator Console for the Issue Reporting Portal. Log in with admin credentials."
    });

    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const handleLogin = async () => {
        try {
            const res = await axios.post(
                "http://localhost:5000/api/auth/login",
                {
                    email,
                    password,
                }
            );
            if (res.data.twoFactorRequired) {
                navigate("/admin/verify-otp", { state: { email: res.data.email } });
                return;
            }
            if (res.data.user.role !== "admin") {
                toast.error(
                    "Access Denied. Admins Only."
                );
                return;
            }
            localStorage.setItem(
                "token",
                res.data.token
            );
            localStorage.setItem(
                "userName",
                res.data.user.name
            );
            localStorage.setItem(
                "userEmail",
                res.data.user.email
            );
            localStorage.setItem(
                "userId",
                res.data.user.id
            );
            localStorage.setItem(
                "role",
                res.data.user.role
            );
            toast.success(
                "Admin Login Successful"
            );

            navigate("/admin-dashboard");
        } catch (error) {
            toast.error(
                "Invalid Email or Password"
            );
        }
    };
    return (
        <main className="min-h-screen bg-gray-100 flex justify-center items-center px-4">
            <div className="bg-white p-6 sm:p-10 rounded-xl shadow-md w-full max-w-md">
                <div className="relative">
                    <h1 className="text-3xl sm:text-4xl font-bold text-center mb-2 text-slate-900">
                        Admin Login
                    </h1>
                    <p className="text-center text-gray-500 mb-8">
                        Sign in to continue
                    </p>
                    <div className="mb-4">
                        <label htmlFor="admin-login-email" className="block text-sm font-semibold text-slate-700 mb-2">
                            Email Address
                        </label>
                        <input
                            id="admin-login-email"
                            type="email"
                            placeholder="Email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            className="w-full border p-3 rounded"
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="admin-login-password" className="block text-sm font-semibold text-slate-700 mb-2">
                            Password
                        </label>
                        <div className="relative">
                            <input
                                id="admin-login-password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full border p-3 rounded"
                                required
                            />
                            <button
                                type="button"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? (
                                    <EyeOff size={20} />
                                ) : (
                                    <Eye size={20} />
                                )}
                            </button>
                        </div>
                    </div>
                    <button
                        onClick={handleLogin}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition font-semibold"
                    >
                        Login
                    </button>
                </div>
            </div>
        </main>
    );
}

export default Login;