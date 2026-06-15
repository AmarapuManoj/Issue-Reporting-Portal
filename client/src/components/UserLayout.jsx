import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    LayoutDashboard,
    ClipboardList,
    User,
    LogOut,
    Menu,
    X,
} from "lucide-react";

function UserLayout({ children }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [portalName, setPortalName] = useState(localStorage.getItem("portalName") || "Issue Reporting Portal");
    const [logoSrc, setLogoSrc] = useState(
        (() => {
            const portalLogo = localStorage.getItem("portalLogo");
            return (portalLogo && portalLogo !== "null" && portalLogo !== "undefined") ? portalLogo : "/favicon.svg";
        })()
    );

    useEffect(() => {
        fetch("http://localhost:5000/api/email-settings")
            .then((res) => res.json())
            .then((data) => {
                if (data.portalLogo) {
                    localStorage.setItem("portalLogo", data.portalLogo);
                    setLogoSrc(data.portalLogo);
                }
                if (data.portalName) {
                    localStorage.setItem("portalName", data.portalName);
                    setPortalName(data.portalName);
                }
            })
            .catch(() => {});
    }, []);

    const userName = localStorage.getItem("userName") || "User";
    const userRole = localStorage.getItem("role") === "admin" ? "Administrator" : "Employee";
    const initials = userName
        .split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase();

    const handleLogout = () => {
        const role = localStorage.getItem("role");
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

    const isActive = (path) => {
        if (path === "/dashboard") {
            return location.pathname === "/dashboard";
        }
        return location.pathname.startsWith(path);
    };

    return (
        <div className="min-h-screen bg-gray-100 flex relative">
            {isSidebarOpen && (
                <div 
                    onClick={() => setIsSidebarOpen(false)} 
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                />
            )}

            <aside className={`fixed left-0 top-0 z-40 w-64 h-screen text-white flex flex-col transition-transform duration-300 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 bg-slate-900`}>
                <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <img
                            src={logoSrc}
                            alt="Portal Logo"
                            className="h-10 w-10 object-contain rounded flex-shrink-0"
                        />
                        <div className="min-w-0">
                            <div className="text-xl font-bold truncate">
                                {portalName}
                            </div>
                            <p className="text-xs text-slate-400 truncate">
                                Employee Portal
                            </p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setIsSidebarOpen(false)} 
                        className="lg:hidden text-slate-400 hover:text-white ml-2 flex-shrink-0"
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </button>
                </div>
                <nav aria-label="Employee Sidebar Navigation" className="flex-1 p-4 space-y-2 overflow-y-auto">
                    <button
                        onClick={() => {
                            navigate("/dashboard");
                            setIsSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive("/dashboard") ? "bg-blue-600 text-white font-semibold" : "hover:bg-slate-800 text-slate-300 hover:text-white"}`}
                    >
                        <LayoutDashboard size={18} />
                        Dashboard
                    </button>
                    <button
                        onClick={() => {
                            navigate("/create");
                            setIsSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive("/create") ? "bg-blue-600 text-white font-semibold" : "hover:bg-slate-800 text-slate-300 hover:text-white"}`}
                    >
                        <ClipboardList size={18} />
                        Create Issue
                    </button>
                    <button
                        onClick={() => {
                            navigate("/issues");
                            setIsSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive("/issues") || isActive("/issue") ? "bg-blue-600 text-white font-semibold" : "hover:bg-slate-800 text-slate-300 hover:text-white"}`}
                    >
                        <ClipboardList size={18} />
                        Issues
                    </button>
                    <button
                        onClick={() => {
                            navigate("/profile");
                            setIsSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive("/profile") ? "bg-blue-600 text-white font-semibold" : "hover:bg-slate-800 text-slate-300 hover:text-white"}`}
                    >
                        <User size={18} />
                        Profile
                    </button>
                </nav>
                <div className="p-4 border-t border-slate-700">
                    <button
                        onClick={handleLogout}
                        className="w-full bg-red-500 hover:bg-red-600 py-3 rounded-lg text-white font-semibold flex items-center justify-center gap-2"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            <div className="flex-1 flex flex-col min-w-0 lg:ml-64">
                <header className="fixed top-0 left-0 lg:left-64 right-0 bg-white shadow-sm px-4 sm:px-8 py-4 flex justify-between items-center z-20">
                    <div className="flex items-center gap-3 min-w-0">
                        <button 
                            onClick={() => setIsSidebarOpen(true)} 
                            className="lg:hidden text-slate-600 hover:text-slate-800 flex-shrink-0"
                            aria-label="Open sidebar"
                        >
                            <Menu size={24} />
                        </button>
                        <h2 className="font-semibold text-base sm:text-xl text-blue-600 truncate">
                            {portalName}
                        </h2>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                        <div className="hidden sm:block text-right">
                            <p className="font-semibold text-sm sm:text-base text-slate-800 truncate max-w-[120px] sm:max-w-none">
                                {userName}
                            </p>
                            <p className="text-[10px] sm:text-xs text-slate-500 capitalize">
                                {userRole}
                            </p>
                        </div>
                        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                            {initials}
                        </div>
                    </div>
                </header>
                <main className="flex-1 px-4 pb-4 sm:px-8 sm:pb-8 pt-24 min-h-screen">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default UserLayout;
