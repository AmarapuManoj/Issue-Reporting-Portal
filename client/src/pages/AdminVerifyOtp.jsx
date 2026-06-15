import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import useSEO from "../services/useSEO";

function AdminVerifyOtp() {
    useSEO({
        title: "Verify Admin Login",
        description: "Verify your admin identity by entering the one-time password code sent to your email address."
    });

    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [cooldown, setCooldown] = useState(0);
    const [isSending, setIsSending] = useState(false);
    const sentRef = useRef(false);

    useEffect(() => {
        if (location.state && location.state.email) {
            const emailAddress = location.state.email;
            setEmail(emailAddress);
            if (!sentRef.current) {
                sentRef.current = true;
                toast.success("Verification code sent successfully");
                sendInitialOtp(emailAddress);
            }
        } else {
            navigate("/admin");
        }
    }, [location, navigate]);

    const sendInitialOtp = async (emailAddress) => {
        try {
            await api.post("/auth/send-otp", { email: emailAddress });
        } catch (error) {
            toast.error("Failed to send verification code");
        }
    };

    useEffect(() => {
        if (cooldown > 0) {
            const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [cooldown]);

    const handleVerify = async () => {
        if (!otp || otp.length !== 6) {
            toast.error("Please enter a valid 6-digit code");
            return;
        }
        try {
            const res = await api.post("/auth/verify-otp", {
                email,
                otp,
            });
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("userName", res.data.user.name);
            localStorage.setItem("userEmail", res.data.user.email);
            localStorage.setItem("userId", res.data.user.id);
            localStorage.setItem("role", res.data.user.role);
            toast.success("Admin Login Successful");
            navigate("/admin-dashboard");
        } catch (error) {
            toast.error(error.response?.data?.message || "Invalid or Expired Code");
        }
    };

    const handleResend = async () => {
        if (cooldown > 0 || isSending) return;
        setIsSending(true);
        toast.success("Verification code resent successfully");
        setCooldown(30);
        try {
            await api.post("/auth/resend-otp", { email });
        } catch (error) {
            toast.error("Failed to resend verification code");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <main className="min-h-screen bg-gray-100 flex justify-center items-center px-4">
            <div className="bg-white p-6 sm:p-10 rounded-xl shadow-md w-full max-w-md">
                <div className="relative">
                    <h1 className="text-3xl sm:text-4xl font-bold text-center mb-2 text-slate-900">
                        Verify Admin Login
                    </h1>
                    <p className="text-center text-gray-500 mb-8">
                        Enter the verification code sent to your email
                    </p>
                    <div className="mb-6">
                        <label htmlFor="otp-input" className="block text-sm font-semibold text-slate-700 mb-2 text-center">
                            Verification Code
                        </label>
                        <input
                            id="otp-input"
                            type="text"
                            placeholder="6-Digit Code"
                            maxLength={6}
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                            className="w-full text-center border p-4 rounded text-2xl font-bold tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                    <button
                        onClick={handleVerify}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition font-semibold"
                    >
                        Verify OTP
                    </button>
                    <div className="text-center mt-6">
                        <button
                            onClick={handleResend}
                            disabled={cooldown > 0 || isSending}
                            className={`text-sm font-semibold transition ${
                                (cooldown > 0 || isSending)
                                    ? "text-gray-400 cursor-not-allowed"
                                    : "text-blue-600 hover:text-blue-800"
                            }`}
                        >
                            {cooldown > 0 ? `Resend Code in ${cooldown}s` : "Resend OTP"}
                        </button>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default AdminVerifyOtp;
